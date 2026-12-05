// Online-Koop: Treffpunkt im Supabase-Projekt von Würfelduell (Diceduel). Nur Realtime-Broadcast, keine Tabellen.
// Der Schlüssel ist der öffentliche „publishable key“: Er ist für den Browser gedacht und darf im Code stehen.
// Geheime Schlüssel (service_role / secret) gehören NIE hierher.
export const SUPABASE_URL = 'https://gwjmemntmldzkynyxnvd.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_FQ6oHTqpoDACjw3XeFAUoQ_hDB-jm-t';
/** Eigenes Präfix, damit sich die Kanäle nicht mit denen von Würfelduell kreuzen. */
export const CHANNEL_PREFIX = 'nebelakten-koop-';
/** Öffentliche STUN-Server: helfen beiden Rechnern, den direkten Weg durch den Router zu finden. */
const STUN_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];
/**
 * TURN-Server (Umleitung, wenn kein direkter Weg geht: strenges NAT, Mobilfunk, Firmen-/Schulnetz). Fest eingetragen, z. B.
 * { urls: ['turn:turn.example.org:3478', 'turns:turn.example.org:443?transport=tcp'], username: '…', credential: '…' }.
 */
const TURN_SERVERS = [];
/**
 * Abruf-Adresse für TURN-Zugänge, die der Anbieter selbst ausstellt (empfohlen, siehe docs/online-koop.md):
 * Metered „Open Relay“, kostenlos 20 GB im Monat: 'https://<app>.metered.live/api/v1/turn/credentials?apiKey=<API-Key>'.
 * Der apiKey dort ist laut Metered für den Browser gedacht (nicht der „secretKey“!). Antwort: Liste von ICE-Servern.
 * Leer = keine Umleitung, nur direkte Verbindungen.
 */
export const TURN_CREDENTIALS_URL = 'https://wuerfelduell.metered.live/api/v1/turn/credentials?apiKey=4f1589e898194e39f08f6e2fa8529206b0b3';

const ls = (k) => { try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; } };
const listOf = (v) => (Array.isArray(v) ? v : [v]).filter((s) => s && s.urls);

/** Zum Ausprobieren ohne Code-Änderung: localStorage 'nebelakten_turn' = JSON-Eintrag oder Liste. */
function localTurn() {
  try { const raw = ls('nebelakten_turn'); return raw ? listOf(JSON.parse(raw)) : []; } catch { return []; }
}
/** Abruf-Adresse: localStorage 'nebelakten_turn_url' geht vor der eingebauten. */
const credUrl = () => ls('nebelakten_turn_url') || TURN_CREDENTIALS_URL;

/** Nur Umleitung erlauben (Test: so lässt sich der TURN-Weg erzwingen). localStorage 'nebelakten_relay' = '1'. */
export const relayOnly = () => ls('nebelakten_relay') === '1';

/** Browser prüfen ICE-URLs und Zugangsdaten beim Anlegen der Verbindung. Ein beschädigter
 * optionaler TURN-Eintrag darf den Aufbau mit den eingebauten STUN-Servern nicht unterbrechen. */
export function createPeer(servers) {
  const iceTransportPolicy = relayOnly() ? 'relay' : 'all';
  try { return new RTCPeerConnection({ iceServers: servers, iceTransportPolicy }); }
  catch (error) {
    if (!['SyntaxError', 'TypeError', 'InvalidAccessError', 'NotSupportedError'].includes(error?.name)) throw error;
    return new RTCPeerConnection({ iceServers: STUN_SERVERS, iceTransportPolicy });
  }
}

/** Alter, fester Satz (ohne abgerufene Zugänge). */
export const ICE_SERVERS = [...STUN_SERVERS, ...TURN_SERVERS, ...localTurn()];

let cache = null; // { at, list }
const CACHE_MS = 10 * 60 * 1000;
const FETCH_MS = 4000;

/**
 * Alle ICE-Server für eine neue Verbindung: STUN + feste TURN + abgerufene TURN-Zugänge. Schlägt der Abruf fehl (offline,
 * Anbieter weg, Kontingent leer), geht es ohne Umleitung weiter: Direkte Verbindungen klappen dann trotzdem.
 * fetchFn nur für Tests.
 */
export async function iceServers(fetchFn = globalThis.fetch) {
  const base = [...STUN_SERVERS, ...TURN_SERVERS, ...localTurn()];
  const url = credUrl();
  if (!url || !fetchFn) return base;
  if (cache && cache.url === url && Date.now() - cache.at < CACHE_MS) return [...base, ...cache.list];
  try {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => ctl?.abort(), FETCH_MS);
    const res = await fetchFn(url, { signal: ctl?.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`http ${res.status}`);
    const body = await res.json();
    // Metered: Liste; andere Anbieter: { iceServers: [...] } oder ein einzelner Eintrag
    const list = listOf(Array.isArray(body) ? body : body?.iceServers ?? body).filter((s) => [].concat(s.urls).some((u) => /^turns?:/.test(u)));
    cache = { at: Date.now(), url, list };
    return [...base, ...list];
  } catch {
    return base;
  }
}

/** Gibt es überhaupt eine Umleitung (für verständliche Fehlermeldungen)? */
export function hasTurn() {
  return TURN_SERVERS.length > 0 || localTurn().length > 0 || !!credUrl();
}

/** Nur Tests: Zwischenspeicher leeren. */
export function resetIceCache() { cache = null; }
