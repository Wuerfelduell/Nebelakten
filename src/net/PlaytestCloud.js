// Playtest-Notizen hochladen (Tabelle public.nebelakten_playtest_notes, Migration docs/supabase/nebelakten_playtest.sql).
// Nur mit angemeldetem Konto (Cloud.js). Doppelte gibt es nicht: (user_id, client_id) ist eindeutig, schon Hochgeladenes
// wird beim erneuten Senden übersprungen.
import { client, currentUser } from './Cloud.js';
import { ptOffen, ptZeile } from '../core/Playtest.js';

const TABLE = 'nebelakten_playtest_notes';

export const ptKonto = () => currentUser()?.id ?? null;

/**
 * Lädt alle noch nicht hochgeladenen Notizen hoch (in Paketen zu 20). Gibt die Kennungen der hochgeladenen zurück.
 * Wirft bei fehlender Anmeldung oder Serverfehler (Tabelle fehlt → error.code 42P01 / PGRST205).
 */
export async function ptHochladen(notizen, konto = ptKonto(), { manuell = false } = {}) {
  const u = currentUser();
  if (!konto || !u || u.id !== konto) throw Object.assign(new Error('nicht angemeldet'), { code: 'not_signed_in' });
  const offen = ptOffen(notizen, konto, manuell);
  const sb = await client();
  const ok = [];
  for (let i = 0; i < offen.length; i += 20) {
    const teil = offen.slice(i, i + 20);
    const { error } = await sb.from(TABLE).upsert(teil.map((n) => ptZeile(n, konto)), { onConflict: 'user_id,client_id', ignoreDuplicates: true });
    if (error) throw error;
    ok.push(...teil.map((n) => n.id));
  }
  return ok;
}

/** Kurzer Satz zu einem Upload-Fehler (EN im Wörterbuch). */
export function ptFehlerText(err) {
  const code = String(err?.code ?? '');
  const m = String(err?.message ?? '').toLowerCase();
  if (code === 'not_signed_in') return 'Nicht angemeldet. Melde dich im Hauptmenü unter Konto & Cloud an.';
  if (code === '42P01' || code === 'PGRST205' || m.includes('does not exist') || m.includes('could not find the table')) return 'Die Tabelle für Notizen fehlt noch in Supabase.';
  if (m.includes('fetch') || m.includes('network') || m.includes('timeout')) return 'Keine Verbindung zum Server.';
  return 'Hochladen fehlgeschlagen.';
}
