import { gueltigeTeile } from './UiTeile.js';
import { MAX_AUSGLEICH, MAX_HOSTBILD, MAX_ZUSCHLAG } from './gastKampfTiming.js';

// Geordneter Koop-Kanal: Gastbefehle passen in ein Paket, nur das Host-Bild braucht Fragmente.
const CHUNK = 16000;
const MAX_PARTS = 512;
const INPUT_BURST = 96;
const INPUTS_PER_SECOND = 72;
const GAME_KEY = /^(?:Key[A-Z]|Digit[0-9]|Numpad(?:[0-9]|Enter|Add|Decimal|Subtract)|Arrow(?:Up|Down|Left|Right)|Enter|Escape|Tab|Space|Backspace|Delete|Home|End|PageUp|PageDown|Pad(?:A|B|X|Y|LT|LB|RB|Start|Back|Up|Down|Left|Right))$/;
const NUMPAD_KEYS = new Set(['Enter', 'Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Insert', 'Delete', 'Clear']);

const fields = Object.fromEntries(Object.entries({
  k: ['code', 'd', 'key', 'scope', 'nr', 'bildalter', 'bildRtp'], c: ['path', 'rev', 'fx', 'fy', 'bildalter', 'bildRtp'], v: ['path', 'rev', 'value', 'submit'],
  ut: ['i', 'base', 'rev', 'teile'], teilbereit: [], vollstand: [],
  us: ['base', 'rev', 'cls', 'scope', 'teile'], spiegelbereit: [],
  ui: ['html', 'cls', 'rev', 'scope'], gast: ['a'], ping: ['ts'], pong: ['ts'], hidden: ['v'], bye: [], rj: ['s'],
  timing: ['ausgleich', 'zuschlag'], zeitbereit: [], rtpbereit: [], sichtbild: ['bildRtp'], hostzeit: ['ms'],
  part: ['id', 'n', 'i', 's'],
}).map(([type, keys]) => [type, new Set(['t', ...(type === 'part' ? [] : ['seq']), ...keys])]));

const fraction = v => v === undefined || (Number.isFinite(v) && v >= 0 && v <= 1);
const scope = v => typeof v === 'string' && v.length <= 512;
const revision = v => Number.isSafeInteger(v) && v >= 1;
const path = v => Array.isArray(v) && v.length > 0 && v.length <= 64 &&
  v.every(i => Number.isInteger(i) && i >= 0 && i < 65536);

function hasKnownFields(m) {
  return !!m && typeof m === 'object' && typeof m.t === 'string' && Object.hasOwn(fields, m.t) &&
    Object.keys(m).every(key => fields[m.t].has(key));
}

function validMessage(m, source) {
  if (!hasKnownFields(m)) return false;
  if (source === 'ping' && m.t !== 'ping' && m.t !== 'pong') return false;
  if (source === 'taste' && (m.t !== 'k' || !revision(m.nr))) return false;
  if (source === 'raumende') return m.t === 'bye';
  const fromHost = source === 'host';
  const legacy = source === 'altgast';
  if (m.bildalter !== undefined && ((source !== 'gast' && source !== 'taste') || !Number.isInteger(m.bildalter) ||
      m.bildalter < 0 || m.bildalter > MAX_AUSGLEICH)) return false;
  if (m.bildRtp !== undefined && ((source !== 'gast' && source !== 'taste') || !Number.isInteger(m.bildRtp) ||
      m.bildRtp < 0 || m.bildRtp > 0xffffffff)) return false;
  switch (m.t) {
    case 'ping':
    case 'pong': return Number.isFinite(m.ts) && m.ts >= 0 && m.ts <= Number.MAX_SAFE_INTEGER;
    case 'teilbereit':
    case 'spiegelbereit':
    case 'vollstand': return source === 'gast';
    case 'zeitbereit':
    case 'rtpbereit': return fromHost;
    case 'sichtbild': return source === 'gast' && m.bildRtp !== undefined;
    case 'hostzeit': return fromHost && Number.isInteger(m.ms) && m.ms >= 0 && m.ms <= MAX_HOSTBILD;
    case 'timing': return source === 'gast' && Number.isInteger(m.ausgleich) && m.ausgleich >= 0 &&
      m.ausgleich <= MAX_AUSGLEICH && Number.isInteger(m.zuschlag) && m.zuschlag >= 0 && m.zuschlag <= MAX_ZUSCHLAG;
    case 'ut': return fromHost && revision(m.base) && revision(m.rev) && m.rev > m.base &&
      Number.isInteger(m.i) && m.i >= 0 && m.i < 65536 && gueltigeTeile(m.teile);
    case 'us': return fromHost && revision(m.base) && revision(m.rev) && m.rev > m.base &&
      typeof m.cls === 'string' && m.cls.length <= 1024 && scope(m.scope) && gueltigeTeile(m.teile);
    case 'bye': return true;
    case 'hidden': return typeof m.v === 'boolean';
    case 'ui': return fromHost && typeof m.html === 'string' && typeof m.cls === 'string' && m.cls.length <= 1024 &&
      revision(m.rev) && scope(m.scope);
    case 'gast': return fromHost && (m.a === 'optionen' || m.a === 'leave');
    case 'rj': return fromHost && typeof m.s === 'string' && /^[0-9a-f]{32}$/.test(m.s);
    case 'k': return !fromHost && typeof m.code === 'string' && GAME_KEY.test(m.code) &&
      (m.nr === undefined || !legacy && revision(m.nr)) &&
      (typeof m.d === 'boolean' || m.d === 0 || m.d === 1) &&
      ((legacy || !m.d) && m.scope === undefined || scope(m.scope)) &&
      (m.key == null || typeof m.key === 'string' && (m.key.length === 1 || m.key === m.code ||
        (m.code.startsWith('Numpad') && NUMPAD_KEYS.has(m.key))));
    case 'c': return !fromHost && path(m.path) && (legacy ? m.rev === undefined : revision(m.rev)) &&
      fraction(m.fx) && fraction(m.fy);
    case 'v': return !fromHost && path(m.path) && (legacy ? m.rev === undefined : revision(m.rev)) &&
      typeof m.value === 'string' && (m.submit === undefined || typeof m.submit === 'boolean');
    default: return false;
  }
}

export function wireChannel(dc, onMsg, { source = 'host', releaseKeys = () => {}, clock = () => performance.now() } = {}) {
  const guestInput = source !== 'host';
  let sent = 0, received = 0, nextId = 0;
  let parts = null;
  let tokens = INPUT_BURST, previous = clock(), throttled = false;
  const deliver = m => {
    if (!validMessage(m, source)) return;
    if (source === 'altgast') {
      if (Object.hasOwn(m, 'seq')) return;
    } else {
      if (!Number.isSafeInteger(m.seq) || m.seq <= received) return;
      received = m.seq;
    }
    onMsg(m);
  };
  dc.onmessage = ({ data }) => {
    if (guestInput) {
      const current = clock();
      tokens = Math.min(INPUT_BURST, tokens + Math.max(0, current - previous) * INPUTS_PER_SECOND / 1000);
      previous = current;
      if (tokens < 1) {
        if (!throttled) releaseKeys(); // auch ein verlorenes keyup darf keine Taste festhalten
        throttled = true;
        return;
      }
      throttled = false;
      tokens--;
    }
    // Ein Teil kann in der JSON-Hülle durch Escaping bis auf das Sechsfache wachsen.
    if (typeof data !== 'string' || data.length > (guestInput ? 4096 : 6 * CHUNK + 512)) return;
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (m?.t !== 'part') {
      if (data.length <= CHUNK) deliver(m);
      return;
    }
    if (guestInput || !hasKnownFields(m) || typeof m.id !== 'string' || m.id.length > 32 ||
        !Number.isInteger(m.n) || m.n < 2 || m.n > MAX_PARTS || !Number.isInteger(m.i) ||
        m.i < 0 || m.i >= m.n || typeof m.s !== 'string' || m.s.length > CHUNK) return;
    // send() verschickt die Teile hintereinander. Es ist nur eine Oberfläche gleichzeitig nötig.
    if (m.i === 0) parts = { id: m.id, n: m.n, values: [] };
    if (!parts || m.id !== parts.id || m.n !== parts.n || m.i !== parts.values.length) return;
    parts.values.push(m.s);
    if (parts.values.length < parts.n) return;
    const complete = parts;
    parts = null;
    try { m = JSON.parse(complete.values.join('')); } catch { return; }
    if (m?.t === 'ui') deliver(m);
  };
  return m => {
    if (dc.readyState !== 'open') return false;
    try {
      const s = JSON.stringify({ ...m, seq: ++sent });
      if (s.length <= CHUNK) { dc.send(s); return true; }
      const n = Math.ceil(s.length / CHUNK);
      if (n > MAX_PARTS) return false;
      const id = (++nextId).toString(36);
      for (let i = 0; i < n; i++) dc.send(JSON.stringify({ t: 'part', id, i, n, s: s.slice(i * CHUNK, (i + 1) * CHUNK) }));
      return true;
    } catch { return false; }
  };
}
