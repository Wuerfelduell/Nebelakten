// Playtest-Notizen (Seb 2026-11-29): beim Testen per Taste N, Pausenmenü oder Handy-Knopf eine kurze Notiz festhalten.
// Jede Notiz bekommt automatisch den Spielzusammenhang (Ort, Kapitel, Pfad/Sequenz beider Spieler, Schwierigkeit, Uhrzeit,
// letzter Kampf) und auf Wunsch ein kleines Bildschirmfoto. Gespeichert wird im Browser (localStorage), exportiert als
// Markdown oder JSON und, wenn ein Konto angemeldet ist, in die Supabase-Tabelle nebelakten_playtest_notes hochgeladen
// (docs/supabase/nebelakten_playtest.sql). Ändert keine Spielwerte.
//
// Dieser Teil ist reine Logik ohne DOM (tests/playtest.test.js); die Oberfläche steht in src/ui/PlaytestUi.js.
import { KAPITEL_NAMEN } from './Statistik.js';
import { SEASON_NAMES } from './Wetter.js';

export const PT_STORE_KEY = 'nebelakten-playtest';
export const PT_KATEGORIEN = ['fehler', 'balance', 'text', 'idee'];
export const PT_KAT_NAMEN = { fehler: 'Fehler', balance: 'Balance', text: 'Text', idee: 'Idee' };
export const PT_MAX_TEXT = 2000;
/** Nur die jüngsten Notizen behalten ihr Bildschirmfoto, damit der Browser-Speicher (auch für Spielstände) nicht vollläuft. */
export const PT_MAX_FOTOS = 30;
export const PT_MAX_NOTIZEN = 500;
/** Taste der Aktion p1_note (core/Keymap.js), belegbar. */
export const PT_KEY = 'KeyN';

const p2 = (n) => String(n).padStart(2, '0');

/** Laufendes Kapitel aus den Flags kapitel<n>_done: das erste noch offene (nach Kapitel 7: 7). */
export function ptKapitel(flags) {
  for (let n = 1; n <= 7; n++) if (!flags?.has?.(`kapitel${n}_done`)) return n;
  return 7;
}

/** Pfad und Sequenz eines Spielers als kleines Objekt (null = noch kein Pfad). */
function pfadInfo(state, pw) {
  if (!pw?.id) return null;
  const def = state.pathwayDef?.(pw.id);
  const seqName = def?.seqs?.[pw.seq]?.name ?? null;
  return { id: pw.id, name: def?.name ?? pw.id, seq: pw.seq ?? null, seqName };
}

/**
 * Spielzusammenhang für eine Notiz. state: GameState, opts: { scene, slot, online, split, lang, touch, build, now }.
 * Alles optional abgefragt, damit eine Notiz auch im Hauptmenü oder mitten im Kampf nicht scheitert.
 */
export function ptKontext(state, { scene = null, slot = null, online = null, split = false, lang = 'de', touch = false, build = null, now = new Date() } = {}) {
  const s = state ?? {};
  const map = s.map ?? null;
  const mapDef = map ? s.content?.maps?.[map] : null;
  const kapitel = ptKapitel(s.flags);
  // Im Koop-Tausch (acting = 2) stehen die Werte von Spieler 2 in state, die von Spieler 1 in state.p2
  const tausch = s.acting === 2;
  const pw1 = tausch ? s.p2?.pathway : s.pathway;
  const pw2 = tausch ? s.pathway : s.p2?.pathway;
  const koop = !!s.hasP2?.();
  let uhr = null;
  try {
    const u = s.uhrzeit?.();
    if (u) uhr = { zeit: `${p2(u.h)}:${p2(u.m)}`, jahreszeit: s.season?.() ?? null, tag: s.seasonDay?.() ?? null, wetter: s.nebelnacht?.() ? 'nebelnacht' : s.wetter?.() ?? null, nacht: !!s.isNight?.() };
  } catch { /* Uhr noch nicht bereit */ }
  const pl = scene?.player;
  const k = s.letzterKampf;
  // Story-Einstieg A/B (core/Einstieg.js): Variante + Marken auch in jeder hochgeladenen Notiz, nicht nur im Playtest-Paket
  let einstieg = null;
  try {
    const e = s.statistik?.()?.einstieg;
    if (e) einstieg = { variante: e.variante ?? null, marken: { ...(e.marken ?? {}) }, fall2Begonnen: e.marken?.fall2 != null };
  } catch { /* Statistik noch nicht bereit */ }
  return {
    ort: mapDef?.name ?? map ?? null,
    karte: map,
    position: pl && Number.isFinite(pl.x) ? { x: Math.round(pl.x), y: Math.round(pl.y) } : null,
    kapitel,
    kapitelName: KAPITEL_NAMEN[kapitel] ?? null,
    spieler1: { pfad: pfadInfo(s, pw1), leben: tausch ? s.p2?.hp ?? null : s.hp ?? null, maxLeben: tausch ? s.p2?.maxHp ?? null : s.maxHp ?? null },
    spieler2: koop ? { pfad: pfadInfo(s, pw2), leben: tausch ? s.hp ?? null : s.p2?.hp ?? null, maxLeben: tausch ? s.maxHp ?? null : s.p2?.maxHp ?? null } : null,
    koop: koop ? (online ? 'online' : split ? 'splitscreen' : 'lokal') : 'allein',
    schwierigkeit: s.grad?.() ?? null,
    geld: Number.isFinite(s.money) ? s.money : null,
    spieluhr: uhr,
    uhrzeit: now.toISOString(),
    letzterKampf: k ? { ...k, vorSek: Math.max(0, Math.round((now.getTime() - (k.zeit ?? now.getTime())) / 1000)) } : null,
    spielstand: slot,
    einstieg,
    testmodus: !!s.testmodus,
    sprache: lang,
    geraet: touch ? 'touch' : 'tastatur',
    build,
  };
}

/** Kurze, eindeutige Kennung je Notiz (für den Upload ohne Doppelte). */
export function ptId(now = Date.now(), rnd = Math.random) {
  return `${now.toString(36)}-${Math.floor(rnd() * 36 ** 6).toString(36).padStart(6, '0')}`;
}

// Vom Spiel erzeugte Bildschirmfotos und ältere Rasterbilder aus dem lokalen Speicher.
const fotoUrl = (v) => typeof v === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v) ? v : null;

/** Neue Notiz. Text wird gekürzt, Kategorie auf die bekannten begrenzt. */
export function ptNeu({ kategorie, text, kontext, foto = null, konto = null, now = new Date() }) {
  return {
    id: ptId(now.getTime()),
    kategorie: PT_KATEGORIEN.includes(kategorie) ? kategorie : 'fehler',
    text: String(text ?? '').trim().slice(0, PT_MAX_TEXT),
    kontext: kontext ?? {},
    foto: fotoUrl(foto),
    erstellt: now.toISOString(),
    hochgeladen: false,
    ...(konto ? { konto } : {}),
  };
}

/** Liste aufräumen: gültige Einträge, neueste zuerst, höchstens PT_MAX_NOTIZEN, Fotos nur bei den jüngsten PT_MAX_FOTOS. */
export function ptAufraeumen(list) {
  const ok = (Array.isArray(list) ? list : []).filter((n) => n && typeof n.id === 'string' && typeof n.text === 'string' && n.text);
  ok.sort((a, b) => String(b.erstellt).localeCompare(String(a.erstellt)));
  return ok.slice(0, PT_MAX_NOTIZEN).map((n, i) => ({
    ...n,
    kategorie: PT_KATEGORIEN.includes(n.kategorie) ? n.kategorie : 'fehler',
    foto: i < PT_MAX_FOTOS ? fotoUrl(n.foto) : null,
    ...(i >= PT_MAX_FOTOS && n.foto ? { fotoEntfernt: true } : {}),
  }));
}

export function ptBrowserSpeicher() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function ptLaden(store = ptBrowserSpeicher()) {
  try { return ptAufraeumen(JSON.parse(store?.getItem(PT_STORE_KEY) ?? '[]')); } catch { return []; }
}

/** Speichern; ist der Speicher voll, fallen zuerst die ältesten Fotos weg. Gibt false zurück, wenn gar nichts ging. */
export function ptSpeichern(list, store = ptBrowserSpeicher()) {
  if (!store) return false;
  let l = ptAufraeumen(list);
  for (let tries = 0; tries < 40; tries++) {
    try { store?.setItem(PT_STORE_KEY, JSON.stringify(l)); return true; } catch { /* voll */ }
    const i = l.map((n) => !!n.foto).lastIndexOf(true);
    if (i < 0) break;
    l = l.map((n, j) => (j === i ? { ...n, foto: null, fotoEntfernt: true } : n));
  }
  return false;
}

/** Dateiname für den Export: nebelakten-notizen-JJJJMMTT-hhmm.<ext> (Ortszeit). */
export function ptDateiname(ext, d = new Date()) {
  return `nebelakten-notizen-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.${ext}`;
}

/** Kurzer Zusammenhang in einer Zeile (Liste im Spiel und Markdown). */
export function ptKurz(k) {
  if (!k) return '';
  const sp = (x) => (x?.pfad ? `${x.pfad.name} Seq ${x.pfad.seq}` : 'kein Pfad');
  const teile = [k.ort, k.kapitel ? `Kapitel ${k.kapitel}` : null, `P1: ${sp(k.spieler1)}`, k.spieler2 ? `P2: ${sp(k.spieler2)}` : null, k.schwierigkeit];
  return teile.filter(Boolean).join(' · ');
}

const ortszeit = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso ?? '') : `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

/** Markdown-Export (Fotos als Hinweis, nicht eingebettet: die gibt es im JSON-Export). */
export function ptMarkdown(list) {
  const l = ptAufraeumen(list);
  const out = ['# Playtest-Notizen', '', `${l.length === 1 ? '1 Notiz' : `${l.length} Notizen`}, exportiert ${ortszeit(new Date().toISOString())}`, ''];
  for (const kat of PT_KATEGORIEN) {
    const teil = l.filter((n) => n.kategorie === kat);
    if (!teil.length) continue;
    out.push(`## ${PT_KAT_NAMEN[kat]} (${teil.length})`, '');
    for (const n of teil) {
      const k = n.kontext ?? {};
      out.push(`### ${ortszeit(n.erstellt)} · ${k.ort ?? '?'}`, '', n.text.replace(/\r/g, ''), '');
      out.push(`- Zusammenhang: ${ptKurz(k)}`);
      if (k.spieluhr) out.push(`- Spieluhr: ${k.spieluhr.zeit}, ${SEASON_NAMES[k.spieluhr.jahreszeit] ?? k.spieluhr.jahreszeit ?? ''} Tag ${k.spieluhr.tag ?? '?'}, ${k.spieluhr.wetter ?? ''}`);
      if (k.letzterKampf) out.push(`- Letzter Kampf: ${k.letzterKampf.gegner ?? '?'} (${k.letzterKampf.ausgang ?? '?'}, ${k.letzterKampf.runden ?? '?'} Runden, vor ${k.letzterKampf.vorSek ?? '?'} s)`);
      if (k.koop && k.koop !== 'allein') out.push(`- Koop: ${k.koop}`);
      if (k.karte) out.push(`- Karte: ${k.karte}${k.position ? ` (${k.position.x}, ${k.position.y})` : ''}`);
      if (k.build) out.push(`- Stand: ${k.build}`);
      if (n.foto) out.push('- Bildschirmfoto: im JSON-Export');
      out.push('');
    }
  }
  return out.join('\n');
}

/** Die lokale Kontozuordnung gehört weder in die Exportdatei noch ins Testpaket. */
export function ptExportNotizen(list) {
  return ptAufraeumen(list).map(({ konto, ...notiz }) => notiz);
}

/** Alte Notizen und ohne Konto erstellte Notizen bleiben bis zum manuellen Upload auf dem Gerät. */
export function ptOffen(list, konto, manuell = false) {
  if (!konto) return [];
  return list.filter((n) => !n.hochgeladen && (n.konto === konto || (manuell && n.konto == null)));
}

export function ptJson(list) {
  return JSON.stringify({ art: 'nebelakten-playtest', version: 1, exportiert: new Date().toISOString(), notizen: ptExportNotizen(list) }, null, 2);
}

/** Zeile für die Supabase-Tabelle nebelakten_playtest_notes. */
export function ptZeile(n, userId) {
  return {
    user_id: userId,
    client_id: n.id,
    kategorie: n.kategorie,
    text: n.text,
    kontext: n.kontext ?? {},
    screenshot: n.foto && n.foto.startsWith('data:image/jpeg;base64,') && n.foto.length < 400000 ? n.foto : null,
    client_created_at: n.erstellt,
  };
}
