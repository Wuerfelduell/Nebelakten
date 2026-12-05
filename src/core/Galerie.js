// Galerie (Seb 2026-11-29): merkt spielstandübergreifend, was man gesehen und gehört hat (Kapitelbilder, Zwischenszenen,
// Traumbilder, Musik, Figuren). Speicher: localStorage `nebelakten_galerie_v1`, wie das Erfolge-Profil auch über gelöschte
// Plätze hinweg. Rein lesend für das Spiel: keine Werte, keine Belohnungen. Ohne Phaser und ohne DOM testbar.
//
// Einträge kommen über galerieMerke(art, id, daten) aus den Stellen, die etwas zeigen (Szenenbild, Schlussbild, Gespräch,
// Zwischenszene, Traum, Musik). galerieNachtragen(state) trägt beim Laden nach, was ein älterer Spielstand schon gesehen hat.

import { texte } from './SpielstandWerte.js';

export const GALERIE_KEY = 'nebelakten_galerie_v1';
export const GALERIE_ARTEN = ['bilder', 'szenen', 'traeume', 'musik', 'figuren'];
/** Höchstzahl gemerkter Träume (die ältesten fallen heraus). */
export const TRAEUME_MAX = 120;

const leer = () => ({ bilder: [], szenen: [], traeume: [], musik: [], figuren: {}, neu: 0 });
const memory = { data: null };

export function galerieProfil() {
  try {
    const raw = globalThis.localStorage?.getItem(GALERIE_KEY);
    if (raw) {
      const p = { ...leer(), ...JSON.parse(raw) };
      for (const k of ['bilder', 'szenen', 'musik']) p[k] = texte(p[k]);
      p.traeume = Array.isArray(p.traeume) ? p.traeume.filter((t) => typeof t?.id === 'string'
        && typeof t.text === 'string' && typeof t.titel === 'string').slice(-TRAEUME_MAX) : [];
      p.figuren = Object.fromEntries(Object.entries(p.figuren ?? {}).filter(([id, f]) => !Object.hasOwn(Object.prototype, id)
        && typeof f?.name === 'string' && typeof f.role === 'string'));
      p.neu = Number.isSafeInteger(p.neu) && p.neu > 0 ? p.neu : 0;
      return p;
    }
  } catch { /* privat, kein Speicher oder kaputt */ }
  return memory.data ? structuredClone(memory.data) : leer();
}

function speichern(p) {
  memory.data = structuredClone(p);
  try { globalThis.localStorage?.setItem(GALERIE_KEY, JSON.stringify(p)); } catch { /* Speicher voll oder gesperrt: egal */ }
}

/** Nur für Tests. */
export function galerieZuruecksetzen() {
  memory.data = null;
  try { globalThis.localStorage?.removeItem(GALERIE_KEY); } catch { /* egal */ }
}

/** Kurzer, stabiler Schlüssel für einen Text (Träume haben keine Ids). */
export function textSchluessel(text) {
  let h = 2166136261;
  for (const ch of String(text ?? '')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(36);
}

/** Wirkungszeilen (Traumklarheit, Albtraum-Schaden) gehören nicht ins Album. */
export const traumOhneWirkung = (text) => String(text ?? '').split('\n\n').filter((z) => !/^(Traumklarheit|Albtraum):/.test(z.trim())).join('\n\n').trim();

// Testmodus (Seb 04.12.2026): Die Galerie zeigt alles, merkt sich aber nichts. Sonst landeten die vom Testmodus
// gesetzten Flags und Enden im echten, spielstandübergreifenden Galerie-Profil. main.js bindet die Quelle an den Spielstand.
let testQuelle = () => false;
export function setGalerieTest(fn) { testQuelle = typeof fn === 'function' ? fn : () => false; }
export const galerieTestansicht = () => { try { return !!testQuelle(); } catch { return false; } };

/**
 * Merkt einen Eintrag. art: bilder | szenen | musik (id) · figuren (id, { name, role }) · traeume (id egal, { titel, text, tafel }).
 * Gibt true zurück, wenn der Eintrag neu war. Fehler (Speicher) bleiben still.
 */
export function galerieMerke(art, id, daten = null, p = null) {
  if (!GALERIE_ARTEN.includes(art)) return false;
  if (!p && galerieTestansicht()) return false; // Testmodus: nichts ins Profil
  const eigen = !p;
  p ??= galerieProfil();
  let neu = false;
  if (art === 'figuren') {
    if (!id) return false;
    if (!p.figuren[id]) { p.figuren[id] = { name: String(daten?.name ?? ''), role: String(daten?.role ?? '') }; neu = true; }
  } else if (art === 'traeume') {
    const text = traumOhneWirkung(daten?.text);
    if (!text) return false;
    const key = textSchluessel(text);
    if (!p.traeume.some((t) => t.id === key)) {
      p.traeume = [...p.traeume, { id: key, titel: String(daten?.titel ?? ''), text, tafel: daten?.tafel ?? null }].slice(-TRAEUME_MAX);
      neu = true;
    }
  } else {
    if (!id || typeof id !== 'string') return false;
    if (!p[art].includes(id)) { p[art] = [...p[art], id]; neu = true; }
  }
  if (neu) { p.neu = (p.neu ?? 0) + 1; if (eigen) speichern(p); }
  return neu;
}

/** Anzahl je Art (für Untertitel). */
export function galerieZahlen(p = galerieProfil()) {
  return { bilder: p.bilder.length, szenen: p.szenen.length, traeume: p.traeume.length, musik: p.musik.length, figuren: Object.keys(p.figuren).length };
}

/** Das Neu-Zeichen verschwindet, sobald die Galerie geöffnet wurde. */
export function galerieGesehen() {
  if (galerieTestansicht()) return;
  const p = galerieProfil();
  if (!p.neu) return;
  p.neu = 0;
  speichern(p);
}

/** Kapitelkarte, die zu einem erledigten Kapitel gehört hat (Ende von Kapitel n kündigt n+1 an, ab 5 die Schlusskarte). */
const KARTEN_NACH_FLAG = { kapitel1_done: 'kapitel2_karte', kapitel2_done: 'kapitel3_karte', kapitel3_done: 'kapitel4_karte', kapitel4_done: 'kapitel5_karte', kapitel5_done: 'kapitel_ende' };

/**
 * Nachtragen aus einem Spielstand (geladen): Zwischenszenen (Flags zw_*), Kapitelkarten, Schlussbilder der Enden.
 * endingBild(id, caseId) liefert die Bild-Id eines Endes (oder null). Gibt true zurück, wenn etwas neu war.
 */
export function galerieNachtragen(state, { endingBild = null } = {}) {
  if (!state || state.testmodus) return false;
  const flags = state.flags instanceof Set ? state.flags : new Set(state.flags ?? []);
  const p = galerieProfil();
  const vorher = JSON.stringify(p);
  const neuVorher = p.neu ?? 0;
  galerieMerke('bilder', 'kapitel1_karte', null, p); // Spielbeginn zeigt immer die erste Karte
  for (const f of flags) {
    if (f.startsWith('zw_')) galerieMerke('szenen', f.slice(3), null, p);
    if (KARTEN_NACH_FLAG[f]) galerieMerke('bilder', KARTEN_NACH_FLAG[f], null, p);
  }
  if (endingBild) {
    for (const [fall, id] of Object.entries(state.endings ?? {})) {
      const b = endingBild(id, fall);
      if (b) galerieMerke('bilder', b, null, p);
    }
  }
  const neu = JSON.stringify(p) !== vorher;
  if (neu) { p.neu = neuVorher; speichern(p); } // still nachgetragen: kein Neu-Zeichen
  return neu;
}
