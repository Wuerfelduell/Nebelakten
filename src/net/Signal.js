// Online-Koop: Treffpunkt (Signalisierung). Host und Gast finden sich über einen Raumcode und tauschen darüber nur den
// Verbindungsaufbau aus (WebRTC-Angebot, Antwort, Netzwege). Das eigentliche Spiel läuft danach direkt zwischen beiden.
//
// Standard: Supabase Realtime (Broadcast-Kanal, keine Tabellen) im Projekt von Würfelduell. Für Tests: ?netlocal=1
// nutzt stattdessen einen BroadcastChannel des Browsers (zwei Tabs auf demselben Rechner).
import { SUPABASE_URL, SUPABASE_KEY, CHANNEL_PREFIX } from './config.js';

export const localSignalRequested = (search) => ['', '1'].includes(new URLSearchParams(search).get('netlocal'));

const shortId = id => typeof id === 'string' && id.length > 0 && id.length <= 64;

function readCandidate(raw) {
  if (!raw || typeof raw.candidate !== 'string' || raw.candidate.length > 4096) return null;
  const { candidate, sdpMid, sdpMLineIndex, usernameFragment } = raw;
  if (sdpMid != null && (typeof sdpMid !== 'string' || sdpMid.length > 256)) return null;
  if (usernameFragment != null && (typeof usernameFragment !== 'string' || usernameFragment.length > 256)) return null;
  if (sdpMLineIndex != null && (!Number.isInteger(sdpMLineIndex) || sdpMLineIndex < 0 || sdpMLineIndex > 65535)) return null;
  return { candidate, sdpMid, sdpMLineIndex, usernameFragment };
}

// Feldliste für beide Treffpunkte. Nur der alte Handshake lässt request/peer weg.
export function readSignal(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const { type, to, from, request, peer } = raw;
  if ([to, from, request, peer].some(id => id != null && !shortId(id))) return null;
  const header = { type, to, from, request, peer };
  switch (type) {
    case 'join':
      // Wiederverbindungsnachweis (vom Host über den verschlüsselten Kanal ausgestellt, siehe OnlineHost.onSignal)
      if (raw.proof != null && !/^[0-9a-f]{32}$/.test(String(raw.proof))) return null;
      return shortId(from) ? (raw.proof != null ? { ...header, proof: raw.proof } : header) : null;
    case 'bye': return shortId(from) ? header : null;
    case 'full': return shortId(to) ? header : null;
    case 'closed': return to === '*' ? header : null;
    case 'offer': case 'answer':
      return (shortId(to) || shortId(from)) && typeof raw.sdp === 'string' && raw.sdp.length > 0 && raw.sdp.length <= 128 * 1024
        ? { ...header, sdp: raw.sdp } : null;
    case 'ice': {
      if (!shortId(to) && !shortId(from)) return null;
      const batch = Array.isArray(raw.cands) ? raw.cands : [raw.cand];
      if (!batch.length || batch.length > 64) return null;
      const cands = Array.from(batch, readCandidate);
      return cands.every(Boolean) ? { ...header, cands } : null;
    }
    default: return null;
  }
}

/**
 * Raum betreten. onMsg(payload) bekommt jede Nachricht der anderen Seite.
 * Rückgabe: { send(payload), close() }. Wirft, wenn der Treffpunkt nicht erreichbar ist.
 */
export async function openSignal(code, onMsg) {
  let budget = 32;
  let previous = Date.now();
  function receive(raw) {
    const current = Date.now();
    budget = Math.min(32, budget + Math.max(0, current - previous) * 0.02);
    previous = current;
    if (budget < 1) return;
    budget--;
    const msg = readSignal(raw);
    if (msg) return onMsg(msg);
  }
  if (localSignalRequested(globalThis.location?.search)) return openLocal(code, receive);
  const { createClient } = await import('@supabase/supabase-js');
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    realtime: { params: { eventsPerSecond: 20 } },
  });
  const ch = sb.channel(`${CHANNEL_PREFIX}${code}`, { config: { broadcast: { self: false, ack: false } } });
  let open = true;
  const close = () => {
    if (!open) return;
    open = false;
    try { Promise.resolve(sb.removeChannel(ch)).catch(() => {}); } catch { /* egal */ }
    try { sb.realtime?.disconnect?.(); } catch { /* egal */ }
  };
  ch.on('broadcast', { event: 'sig' }, ({ payload }) => {
    if (open) Promise.resolve().then(() => { if (open) return receive(payload); }).catch(() => {});
  });
  try { await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), 10000);
    ch.subscribe((status) => {
      if (status === 'SUBSCRIBED') { clearTimeout(timer); resolve(); }
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') { clearTimeout(timer); reject(new Error(status)); }
    });
  }); } catch (e) { close(); throw e; }
  return {
    send: (payload) => {
      if (!open) return;
      try { return Promise.resolve(ch.send({ type: 'broadcast', event: 'sig', payload })).catch(() => {}); } catch { /* offline */ }
    },
    close,
    /** Noch im Kanal? (Nach Handy-Sperre/Hintergrund kann die Leitung zum Treffpunkt weg sein.) */
    alive: () => open && (ch.state === 'joined' || ch.state === 'joining'),
  };
}

function openLocal(code, onMsg) {
  if (typeof window.__lokalesSignal === 'function') {
    let auf = true;
    const empfangen = e => { if (auf && e.detail.code === code) return onMsg(e.detail.m); };
    window.addEventListener('pruef-lokalsignal', empfangen);
    return { send: m => { if (auf) window.__lokalesSignal(code,m).catch(()=>{}); }, alive:()=>auf, close:()=>{auf=false;window.removeEventListener('pruef-lokalsignal',empfangen);} };
  }
  const bc = new BroadcastChannel(`${CHANNEL_PREFIX}${code}`);
  let open = true;
  bc.onmessage = (e) => { if (open) Promise.resolve().then(() => { if (open) return onMsg(e.data); }).catch(() => {}); };
  return { send: (payload) => { if (open) bc.postMessage(payload); }, close: () => { open = false; bc.onmessage = null; bc.close(); }, alive: () => open };
}
