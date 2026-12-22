// Edge Function „nebelakten-turn“: gibt dem Online-Koop kurzlebige TURN-Zugänge (Umleitung bei strengem NAT).
// Der Metered-Schlüssel steht NUR hier als Secret (METERED_SECRET_KEY), nie im Spielcode. Zugänge gelten 24 Stunden und
// werden rechtzeitig erneuert; je Anschluss höchstens 20 Abrufe pro Stunde (SQL: nebelakten_turn_* in haertung2).
// Einstellungen: Verify JWT AUS (auch Gäste ohne Konto brauchen die Umleitung).
import { createClient } from 'npm:@supabase/supabase-js@2';

const METERED_APP = Deno.env.get('METERED_APP') ?? 'wuerfelduell';
const GILT_SEKUNDEN = 24 * 60 * 60;
const ERLAUBT = [/^https:\/\/wuerfelduell\.github\.io$/, /^app:\/\/nebelakten$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

function kopf(origin: string | null): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (origin && ERLAUBT.some((r) => r.test(origin))) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'apikey, authorization, x-client-info, content-type';
  }
  return h;
}

const antwort = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), { status, headers: kopf(origin) });

async function neuerZugang(): Promise<unknown[] | null> {
  const secret = Deno.env.get('METERED_SECRET_KEY');
  if (!secret) return null;
  const basis = `https://${METERED_APP}.metered.live/api/v1/turn`;
  const r = await fetch(`${basis}/credential?secretKey=${encodeURIComponent(secret)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiryInSeconds: GILT_SEKUNDEN, label: 'nebelakten-auto' }),
  });
  if (!r.ok) return null;
  const zugang = await r.json();
  if (!zugang?.apiKey) return null;
  // Fertige ICE-Liste für genau diesen Zugang (Metered liefert die passenden Adressen dazu).
  const l = await fetch(`${basis}/credentials?apiKey=${encodeURIComponent(zugang.apiKey)}`);
  if (!l.ok) return null;
  const liste = await l.json();
  return Array.isArray(liste) ? liste.filter((s) => [].concat(s?.urls ?? []).some((u: string) => /^turns?:/.test(u))) : null;
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: kopf(origin) });
  if (req.method !== 'GET') return antwort({ error: 'method' }, 405, origin);
  // Browser schicken immer einen Origin; fremde Seiten bekommen nichts.
  if (origin && !ERLAUBT.some((r) => r.test(origin))) return antwort({ error: 'origin' }, 403, origin);

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
  const darf = await db.rpc('nebelakten_turn_darf', { p_ip: ip });
  if (darf.error) return antwort({ error: 'db' }, 503, origin);
  if (darf.data !== true) return antwort({ error: 'zu_viele' }, 429, origin);

  const stand = await db.rpc('nebelakten_turn_aktuell');
  if (stand.error) return antwort({ error: 'db' }, 503, origin);
  let ice = stand.data?.ice ?? null;
  if (stand.data?.neu_noetig) {
    try {
      const neu = await neuerZugang();
      if (neu?.length) {
        await db.rpc('nebelakten_turn_speichern', { p_ice: neu, p_gilt_sekunden: GILT_SEKUNDEN });
        if (!ice) ice = neu; // allererster Zugang: sofort ausgeben, Metered verteilt ihn binnen ~2 Minuten
      }
    } catch { /* ohne neuen Zugang geht es mit dem alten weiter */ }
  }
  return antwort(Array.isArray(ice) ? ice : [], 200, origin);
});
