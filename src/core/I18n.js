/**
 * Sprachwahl Deutsch / Englisch.
 *
 * Das Spiel ist auf Deutsch geschrieben (Code, JSON-Daten). Statt jede Stelle umzubauen, übersetzt diese Schicht
 * den angezeigten Text: Ein MutationObserver ersetzt Textknoten (und title/placeholder) im DOM, Phaser-Texte laufen
 * über setText. Gesucht wird
 *   1. exakt im Wörterbuch (src/i18n/en/*.json, deutscher Satz → englischer Satz),
 *   2. mit Zahlen als Platzhalter („450 Schilling“ → Schlüssel „{0} Schilling“),
 *   3. sonst – wenn der Browser es kann (Chrome: Translator-API, läuft auf dem Gerät) – automatisch übersetzt
 *      und im localStorage zwischengespeichert. Ohne Übersetzer bleibt der deutsche Text stehen.
 * Das Wörterbuch wächst Stück für Stück (tools/i18n-extract.mjs listet, was noch fehlt) und gewinnt immer
 * gegen die automatische Übersetzung.
 *
 * Kontext: Dasselbe deutsche Wort kann je nach Szene anders heißen („Ansehen“ = reputation im Inventar, View in der Galerie).
 * Ein Wörterbuch-Schlüssel „@<kontext> <Text>“ gilt nur in dieser Szene und gewinnt dort vor dem schlichten Schlüssel.
 * Die Szene ergibt sich aus dem nächsten Vorfahren mit data-tr (Ui.open setzt dort die Fensterart, z. B. „abspann“,
 * „chiffre“; einzelne Bereiche wie die Galerie oder der Hinweis „E …“ setzen ihn selbst), bei Phaser-Texten aus .trKontext.
 * Schlichte Schlüssel dürfen über alle Dateien hinweg nur EINE Übersetzung haben (tests/i18n_kontext.test.js).
 */

import { typoEn } from './typografieEn.js';

const LANG_KEY = 'nebelakten-lang';
const MT_KEY = 'nebelakten-mt-en';
const NUM = /\d+(?:[.,]\d+)*/g;

// Wörterbuch: alle JSON-Dateien unter src/i18n/en (i18n/woerterbuch.js). Vite legt es in einen eigenen Baustein, der erst
// geladen wird, wenn Englisch gewählt ist (woerterbuchLaden); bis dahin ist es leer, danach wird alles neu übersetzt.
let DICT = {};
let UPPER = null; // Wörterbuch in Großbuchstaben (upperCase), erst bei Bedarf gebaut
let dictLaden = null;
/** Lädt das englische Wörterbuch (einmal) und zeigt danach alles neu an. Außerhalb von Vite (Node-Tests): bleibt leer. */
export function woerterbuchLaden() {
  dictLaden ??= import('../i18n/woerterbuch.js')
    .then((m) => { setDict(m.default); if (lang === 'en') { retranslateAll(); listeners.forEach((fn) => fn(lang)); } })
    .catch(() => { dictLaden = null; });
  return dictLaden;
}
/** Vor dem Spielstart: bei Englisch auf das Wörterbuch warten (höchstens ms), bei Deutsch sofort. */
export function woerterbuchBereit(ms = 15000) {
  if (lang !== 'en') return Promise.resolve();
  return Promise.race([woerterbuchLaden(), new Promise((r) => setTimeout(r, ms))]);
}

/**
 * Lange Texte stehen im Spiel als einzelne Absätze im DOM (<p> je Absatz, <br> je Zeile). Einträge mit
 * Absätzen werden deshalb zusätzlich Absatz für Absatz (und Zeile für Zeile) eingetragen, wenn die Anzahl passt.
 */
function splitParagraphs(d) {
  const out = { ...d };
  for (const [de, en] of Object.entries(d)) {
    if (de.startsWith('@')) continue; // Kontextschlüssel bleiben ganz
    for (const sep of ['\n\n', '\n']) {
      if (!de.includes(sep)) continue;
      const a = de.split(sep);
      const b = en.split(sep);
      if (a.length !== b.length) continue;
      a.forEach((x, i) => { const k = x.trim(); if (k && !(k in out)) out[k] = b[i].trim(); });
    }
  }
  return out;
}

/** Startsprache: gespeicherte Wahl gilt. Ohne Wahl Englisch (Seb 05.12.), außer es gibt schon deutsche Spielstände
 *  (bisherige Spieler behalten Deutsch) oder ein Prüfwerkzeug steuert den Browser (navigator.webdriver: Tests laufen deutsch).
 *  Gleiche Regel im Inline-Skript von index.html (Ladebildschirm). */
export function startSprache(store, nav) {
  const s = store.getItem(LANG_KEY);
  if (s === 'en' || s === 'de') return s;
  if (nav?.webdriver) return 'de';
  for (let i = 0; i < store.length; i++) if (/^nebelakten-(save|auto-)/.test(store.key(i) || '')) return 'de';
  return 'en';
}

let lang = 'de';
try { lang = startSprache(localStorage, typeof document !== 'undefined' ? globalThis.navigator : { webdriver: true }); } catch { /* kein Speicher */ }
if (lang === 'en' && import.meta.env) woerterbuchLaden();

const listeners = new Set();
// Angezeigte Texte ohne Wörterbuch-Eintrag (Entwicklerhilfe: in der Konsole __i18nMissing() aufrufen)
const MISSES = new Set();
if (typeof window !== 'undefined') window.__i18nMissing = () => JSON.stringify(Object.fromEntries([...MISSES].map((s) => [s, ''])), null, 1);
if (typeof window !== 'undefined') window.__i18nLookup = (s) => lookup(s);

export function getLang() { return lang; }
/** Nur für Tests: eigenes Wörterbuch setzen. */
export function setDict(d) { DICT = splitParagraphs(d); memo = new Map(); TPL = null; UPPER = null; BARE = null; }

export function setLang(l) {
  lang = l === 'en' ? 'en' : 'de';
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* egal */ }
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  if (lang === 'en') { prepareMachine(); if (import.meta.env) woerterbuchLaden(); }
  retranslateAll();
  listeners.forEach((fn) => fn(lang));
}

// --- Nachschlagen ---------------------------------------------------------------

/**
 * Deutsche Zahl in englischer Schreibweise: Dezimalkomma ↔ Tausenderpunkt („0,12“ → „0.12“, „4.000“ → „4,000“).
 * Ein Punkt ohne Dreiergruppe dahinter („146.41“ aus toFixed) ist schon ein Dezimalpunkt und bleibt.
 */
const enZahl = (n) => (n.includes(',') ? n.replace(/[.,]/g, (c) => (c === ',' ? '.' : ',')) : /^\d{1,3}(?:\.\d{3})+$/.test(n) ? n.replaceAll('.', ',') : n);

export { kontextSchluessel } from '../i18n/kontext.js';
const KONTEXT_KEY = /^@[a-z0-9_]+ /;
// Szenen des gerade laufenden Nachschlagens (innen nach außen), damit auch Teile zusammengesetzter Texte sie kennen
let KTX = null;
const hasKey = (k) => Object.prototype.hasOwnProperty.call(DICT, k);

/** Exakter Treffer oder Treffer mit Zahlen-Platzhaltern für genau diesen Schlüsseltext, sonst null. */
function direkt(s, nums, pre = '') {
  if (hasKey(pre + s)) return DICT[pre + s];
  if (!nums) return null;
  let i = 0;
  const hit = DICT[pre + s.replace(NUM, () => `{${i++}}`)];
  return hit == null ? null : hit.replace(/\{(\d+)\}/g, (m, k) => (nums[Number(k)] != null ? enZahl(nums[Number(k)]) : m));
}

/**
 * Wörterbuch-Treffer (exakt oder mit Zahlen-Platzhaltern), sonst null.
 * kontext: Szene(n), innen nach außen („rivale notebook“ oder Liste); ohne Angabe gilt die des äußeren Aufrufs.
 */
export function lookup(s, kontext) {
  if (!s) return null;
  if (kontext === undefined) return lookupIn(s);
  const vorher = KTX;
  KTX = kontext ? (Array.isArray(kontext) ? kontext : String(kontext).split(/\s+/)).filter(Boolean) : null;
  if (KTX && !KTX.length) KTX = null;
  try { return lookupIn(s); } finally { KTX = vorher; }
}
function lookupIn(s) {
  if (!s) return null;
  const nums = s.match(NUM);
  if (KTX) for (const k of KTX) { const hit = direkt(s, nums, `@${k} `); if (hit != null) return hit; }
  return direkt(s, nums) ?? composite(s) ?? upperCase(s, nums) ?? bareTitle(s);
}

// Großgeschriebene Anzeigen (Gegnername im Kampfbanner, CombatScene: enc.name.toUpperCase()) über das Wörterbuch in Großbuchstaben
const IS_UPPER = /^[^a-zäöüß]*[A-ZÄÖÜ]{2}[^a-zäöüß]*$/;
function upperCase(s, nums) {
  if (!IS_UPPER.test(s)) return null;
  if (!UPPER) { UPPER = new Map(); for (const [de, en] of Object.entries(DICT)) { if (KONTEXT_KEY.test(de)) continue; const k = de.toUpperCase(); if (!UPPER.has(k)) UPPER.set(k, en); } }
  let i = 0;
  const key = nums ? s.replace(NUM, () => `{${i++}}`) : s;
  const hit = UPPER.get(s) ?? UPPER.get(key);
  if (hit != null) return hit.replace(/\{(\d+)\}/g, (m, k) => (nums?.[Number(k)] != null ? enZahl(nums[Number(k)]) : m)).toUpperCase();
  return null;
}

/**
 * Falltitel ohne „Fall N: “ (Marlowes Rat: „Es geht um „Die Schlafwandler von St. Brigid“.“, Guide.js):
 * im Wörterbuch steht nur der volle Titel, also aus „Fall N: X“ → „Case N: Y“ das Y nehmen.
 */
let BARE = null;
function bareTitle(s) {
  if (!BARE) {
    BARE = new Map();
    for (const [de, en] of Object.entries(DICT)) {
      const m = de.match(/^Fall \d+: (.+)$/);
      const e = m && en.match(/^Case \d+: (.+)$/);
      if (e && !BARE.has(m[1])) BARE.set(m[1], e[1]);
    }
  }
  return BARE.get(s) ?? null;
}

/**
 * Zusammengesetzte Anzeigen („Neuer Hinweis: <Name>“, „○ Lampenöl ×2 (wird verbraucht)“, „A · 4: B · 3: C“)
 * bestehen aus Teilen, die einzeln im Wörterbuch stehen. Nur wenn ALLE Teile bekannt sind, gibt es einen Treffer.
 */
// Feste Satzanfänge vor einem Namen („freischalten über Inspektorin Marlowe“)
const LEADS = [['freischalten über ', 'unlock via '], ['Ziel: ', 'Goal: '], ['Spur prüfen', 'Check trace'], ['bringt ', 'grants '],
  // Calderwicker Gilden-Rangprüfungen: Eigenschaft der Gilde + Gegnername, dekliniert nach dem Gegner (data/seqHoch.js, adjektiv())
  ...Object.entries({ lichtlos: 'Lightless', verknotet: 'Knotted', gesichtslos: 'Faceless', stumm: 'Mute', kochend: 'Boiling',
    genietet: 'Riveted', verschlossen: 'Locked', gewogen: 'Weighed', faulig: 'Rotting', stehengeblieben: 'Stopped' })
    .flatMap(([de, en]) => ['er', 'e', 'es'].map((end) => [`${de[0].toUpperCase()}${de.slice(1)}${end} `, `${en} `]))];
// Feste Satzrahmen um einen Namen („„X“ lesen“, „X ansehen“, „In X“)
const FRAMES = [
  // Seq-5-Prüfungen (core/Seq5.js) und Seq-6-Proben (core/Proben.js): „<Name>: misslungen. <Text> (−N % Verdauung …)“
  [/^(.+?): misslungen\. ([\s\S]+) \(−(\d+) % Verdauung, \+(\d+) Unruhe\. Du kannst es noch einmal versuchen\.\)$/,
    (a, m) => { const b = lookup(m[2]); return b == null ? null : `${a}: failed. ${b} (−${m[3]} % digestion, +${m[4]} unrest. You can try again.)`; }],
  [/^(.+?): bestanden\. ([\s\S]+) Das Ritual kann vollzogen werden \(Pfad-Tab\)\.$/,
    (a, m) => { const b = lookup(m[2]); return b == null ? null : `${a}: passed. ${b} The ritual can be performed (Path tab).`; }],
  [/^(.+?): misslungen\. ([\s\S]+) \(−(\d+) Nerven, \+(\d+) Unruhe\.\) Du kannst es gleich noch einmal versuchen, die Probe fällt dann anders aus\.$/,
    (a, m) => { const b = lookup(m[2]); return b == null ? null : `${a}: failed. ${b} (−${m[3]} nerves, +${m[4]} unrest.) You can try again right away; the trial will be different next time.`; }],
  // Prüfung OA L14/OB L9 (16.12.): Ritualschritt mit Zähler (core/SeqHoch.js hochSteps) und Folgeschritt (hochAdvance)
  [/^(.+?) \((\d+)\/(\d+)( s)?(?:, (\d+)\/(\d+) Gebiete)?(, steht gerade still)?\)$/,
    (a, m) => `${a} (${m[2]}/${m[3]}${m[4] ?? ''}${m[5] ? `, ${m[5]}/${m[6]} areas` : ''}${m[7] ? ', currently paused' : ''})`],
  [/^Weiter: (.+)\.$/, (a) => `Next: ${a}.`],
  [/^„(.+)“ lesen$/, (a) => `Read “${a}”`],
  [/^(.+) lesen$/, (a) => `Read ${a}`],
  [/^(.+) ansehen$/, (a) => `Look at ${a}`],
  [/^(.+) untersuchen$/, (a) => `Examine ${a}`],
  [/^(.+) aufheben$/, (a) => `Pick up ${a}`],
  [/^Du hältst den Auftrag „(.+)“ getrennt von der Hauptuntersuchung fest\.$/, (a) => `You record the job “${a}” separately from the main investigation.`],
  [/^Die ausgeführte Vereinbarung zu „(.+)“ ist quittiert\.$/, (a) => `The executed agreement on “${a}” is signed off.`],
  [/^(.+) herausfordern$/, (a) => `Challenge ${a}`],
  [/^Mit (.+) sprechen$/, (a) => `Talk to ${a}`],
  [/^(.+) \(Taste (\d+)\)$/, (a, m) => `${a} (key ${m[2]})`],
  [/^(.+) glaubt jetzt an dich\. Ein Gläubiger mehr\.$/, (a) => `${a} now believes in you. One more believer.`],
  [/^(.+) erkennt, wer zurückgekehrt ist, und bricht zusammen\.$/, (a) => `${a} recognises who has returned and collapses.`],
  [/^Fernzug (.+) prüfen$/, (a) => `Check remote pull: ${a}`],
  [/^Fernzug (.+)$/, (a) => `Remote pull: ${a}`],
  [/^(.+) hält inne, als du näherkommst\.$/, (a) => `${a} pauses as you approach.`],
  [/^Der Weg nach (.+) ist warm\.$/, (a) => `The way to ${a} is warm.`],
  [/^Der Weg nach (.+) ist kalt, aber begehbar\.$/, (a) => `The way to ${a} is cold but passable.`],
  [/^(.+) nickt\.$/, (a) => `${a} nods.`],
  [/^(.+) holt weit aus!$/, (a) => `${a} winds up for a massive blow!`],
  [/^(.+) holt weit aus$/, (a) => `${a} winds up`],
  [/^(.+) zählt dir (\d+) Schilling hin und legt etwas Schweres dazu\.$/, (a, m) => `${a} counts out ${m[2]} shillings for you and adds something heavy.`],
  [/^Was ich habe, taugt nur für den (Pfad .+?), und nur, wenn du schon weit bist: ab Sequenz (\d) für die Zutat der (\d), ab Sequenz (\d) für die Zutat der (\d)\.$/, (a, m) => `What I have is only good for the ${a}, and only if you're already far along: from Sequence ${m[2]} for the ingredient of ${m[3]}, from Sequence ${m[4]} for the ingredient of ${m[5]}.`],
  [/^(.+) legt ein kleines Mitbringsel neben die Tasse\.$/, (a) => `${a} places a small gift beside the cup.`],
  [/^(.+) nickt dir zu\.$/, (a) => `${a} nods to you.`],
  [/^(.+) sitzt nicht am Tisch\.$/, (a) => `${a} isn't at the table.`],
  [/^(?:Die|Der) (.+) trifft sich wieder, wenn die Uhr es sagt\.$/, (a) => `The ${a} meets again when the clock says so.`],
  // Stilles Wesen der Nebelseite (data/nebelseite.js): „<Aussehen> Die Stimme ist <Klang>.“
  [/^Die Stimme ist (.+)\.$/, (a) => `The voice is ${a}.`],
  [/^(.+) versperrt nur den inneren Bereich\.$/, (a) => `${a} only blocks the inner area.`],
  [/^(.+) kennt diesen Zug schon \(−(\d+) %\)$/, (a, m) => `${a} already knows this move (−${m[2]} %)`],
  [/^(.+) ist auf deinen Lieblingszug „(.+)“ vorbereitet\.$/, (a, m) => `${a} is prepared for your favourite move “${lookup(m[2]) ?? m[2]}”.`],
  [/^(.+) ist auf „(.+)“ von Spieler (\d) vorbereitet\.$/, (a, m) => `${a} is prepared for player ${m[3]}'s “${lookup(m[2]) ?? m[2]}”.`],
  [/^vorbereitet auf „(.+)“$/, (a) => `prepared for “${a}”`],
  // Zeitungsmeldung (Ui: state.on('newspaper')) und Gegnernamen mit festen Zusätzen
  [/^(.+): „(.+)“ \(Notizbuch → Zeitung\)$/, (a, m) => `${a}: “${lookup(m[2]) ?? m[2]}” (Notebook → Newspaper)`],
  [/^(\d)\. Rangprüfung: (.+)$/, (a, m) => { const b = lookup(m[2]); return b == null ? null : `Rank trial ${m[1]}: ${b}`; }],
  [/^(.+) der langen Nacht$/, (a) => `${a} of the Long Night`],
  [/^(.+) der Glut$/, (a) => `${a} of the Embers`],
  [/^(.+): Phase (\d)$/, (a, m) => `${a}: phase ${m[2]}`],
  [/^(.+) \(Wächter\)$/, (a) => `${a} (guardian)`],
  // Wächter, die aus dem Nebel treten (Seq4.js, Pathways.js, SeqHoch.js), und verschonte Gegner (Combat.js)
  [/^Besiege (?:den |die |das )?(.+)$/, (a) => `Defeat ${a}`],
  [/^Aus dem Nebel tritt (?:der |die |das )?(.+)\.$/, (a) => `Out of the mist steps ${a}.`],
  [/^(.+) bleibt liegen, lebt und schweigt\. Du lässt es dabei\.$/, (a) => `${a} stays down, alive and silent. You leave it at that.`],
  [/^Ein violetter Faden spannt sich von deinem Finger zum Gegner: (.+)\.$/, (a) => `A violet thread stretches from your finger to your foe: ${a}.`],
  [/^Der Trank „(.+)“ brennt sich durch deine Adern, aber dein Körper wehrt sich\.$/, (a) => `The “${a}” potion burns through your veins, but your body resists.`],
  [/^In (.+)$/, (a) => `Enter ${a}`],
  [/^Nach (.+)$/, (a) => `To ${a}`],
];
const SEPS = [' · ', ' — ', ' – ', ': ', ' | ', ', ', '; '];
const NO_WORD = /^[^A-Za-zÄÖÜäöüß]*$/;
let memo = new Map();
let depth = 0;
// „2 K“ (Konzentration) in Kostenzeilen: ein einzelner Buchstabe fällt sonst durch die Wort-Prüfung und bliebe deutsch
const K_COST = /^([+−-]?\d+) K$/;
const part = (x) => (K_COST.test(x) ? x.replace(K_COST, '$1 F') : NO_WORD.test(x) || !/[A-Za-zÄÖÜäöüß]{2,}/.test(x) ? x : lookup(x));
function composite(s) {
  if (depth > 24) return null;
  if (s.length > 800) return depth ? null : fillTemplate(s); // überlange Texte nur über Schablonen (z. B. Korruption mit vielen Namen)
  const mk = KTX ? `${KTX.join(' ')}\u0001${s}` : s; // Teile können je Szene anders heißen
  if (memo.has(mk)) return memo.get(mk);
  if (memo.size > 50000) memo = new Map();
  memo.set(mk, null); // gegen Schleifen
  depth++;
  let out = null;
  try { out = compose(s); } finally { depth--; }
  memo.set(mk, out);
  return out;
}
/**
 * Wörterbuch-Einträge mit benannten Lücken ({name}, {item}, {wunsch}) – z. B. Geschenk-Antworten (core/Relations.js),
 * die erst beim Anzeigen mit Figur, Gegenstand und Wunsch-Arten („Tränke oder Zutaten“) gefüllt werden.
 * Die Lücken werden einzeln nachgeschlagen; unbekannte Namen bleiben stehen.
 */
// Fasserin-Aufträge (core/Artisan.js, fillCr) füllen {zirkel}, {artefakt}, {beutestueck}, {lohn} … erst im Spiel.
const SLOT_SPLIT = /(\{(?:[a-z_]+|\d+)\})/;
const SLOT = /^\{([a-z_]+|\d+)\}$/;
let TPL = null;
function templates() {
  if (TPL) return TPL;
  TPL = [];
  for (const [de, en] of Object.entries(DICT)) {
    if (!SLOT_SPLIT.test(de) || KONTEXT_KEY.test(de)) continue;
    const parts = de.split(SLOT_SPLIT);
    const fixed = parts.filter((p) => !SLOT.test(p));
    // Rein nummerierte Vorlagen bedient lookup direkt, außer feste Ziffern gehören
    // zum Satz („Bogen: {0}/3“). Dort muss nur die Lücke variabel sein.
    if (!/\{[a-z_]+\}/.test(de) && !fixed.some((p) => /\d/.test(p))) continue;
    const slots = [];
    const src = parts.map((p) => {
      const m = p.match(SLOT);
      if (m) { slots.push(m[1]); return /\d/.test(m[1]) ? '(\\d+(?:[.,]\\d+)*)' : '(.+?)'; }
      return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    // längstes festes Stück als schneller Vorfilter
    const anchor = fixed.sort((x, y) => y.length - x.length)[0] ?? '';
    TPL.push([new RegExp(`^${src}$`), slots, en, anchor]);
  }
  // „Spieler {player} nimmt {item} aus der Bossbeute an sich“ vor dem
  // allgemeineren „{name} nimmt {item} an sich“ ausprobieren.
  TPL.sort((a, b) => b[3].length - a[3].length);
  return TPL;
}
const ARTIKEL = /^(?:der|die|das|den|dem|des) (.+)$/;
function hitArtikel(x) {
  const m = x.match(ARTIKEL);
  const a = m ? lookup(m[1]) : null;
  return a == null ? null : `the ${a}`;
}
function fillTemplate(s) {
  for (const [re, slots, en, anchor] of templates()) {
    if (anchor && !s.includes(anchor)) continue;
    const m = s.match(re);
    if (!m) continue;
    const val = {};
    // Eine Lücke, die sich über Zitate oder eine „; “-Liste hinweg gefressen hat und so nicht nachschlagbar ist,
    // passt nicht: dann die nächste Vorlage (oder Satz-/Trenner-Zerlegung) versuchen.
    let gefressen = false;
    slots.forEach((k, i) => {
      const x = m[i + 1];
      if (/\d/.test(k)) { val[k] = enZahl(x); return; }
      if (k === 'wunsch') { val[k] = x.split(' oder ').map((w) => (lookup(w) ?? w).toLowerCase()).join(' or '); return; }
      // Prüfung OA L14/OB L8 (16.12.): „der Grenzwächter des Fadens“ (mitArtikel) – Artikel abtrennen, Namen nachschlagen
      const art = hitArtikel(x);
      const hit = lookup(x) ?? art;
      // Eine Lücke über eine Satzgrenze hinweg („{name} besiegt“ fraß „25 Proben ohne Fehler. Weiter: … besiegt“)
      if (hit == null && /(?:[.!?]|^Weiter:) +[\p{Lu}„]/u.test(x)) gefressen = true;
      // Auch: Lücke beginnt mit einem Aufzählungszeichen („○ Mit dem Schatten 2 Gegner besiegt“ frisst sonst „{name} besiegt“)
      if (hit == null && (/[;„“]/.test(x) || /^[○●◦•✓✔✗✘★☆]\s/u.test(x))) gefressen = true;
      val[k] = hit ?? (x.includes(', ') ? x.split(', ').map((w) => lookup(w) ?? w).join(', ') : x);
    });
    if (gefressen) continue;
    return en.replace(/\{([a-z_]+|\d+)\}/g, (all, k, at) => {
      const v = val[k] ?? all;
      const start = at === 0 || /(?:[“"]|[.!?]\s)\s*$/.test(en.slice(0, at));
      return k === 'wunsch' && start ? v.charAt(0).toUpperCase() + v.slice(1) : v;
    });
  }
  return null;
}
function compose(s) {
  const t = fillTemplate(s);
  if (t != null) return t;
  let m = s.match(/^([^\p{L}\p{N}„“"(\[]+)([\p{L}\p{N}„“"(\[][\s\S]*)$/u); // Zeichen davor („○ “, „✧ +“)
  if (m) { const a = part(m[2]); if (a != null) return m[1] + a; } // sonst weiter: „+10 Pfund Tragkraft. (Im Relikt verstärkt.)“ teilt die Klammer ab
  m = s.match(/^([\s\S]*?\S) ×(\d+)$/); // Menge hinten
  if (m) { const a = part(m[1]); return a == null ? null : `${a} ×${m[2]}`; }
  m = s.match(/^([\s\S]*?[\p{L}\p{N}“”"')])(\s+[^\p{L}\s„“"(][^\p{L}]*)$/u); // Zeichen dahinter („Kalkmarkt →“, „Klopfbruch ⚠3“)
  if (m) { const a = part(m[1]); if (a != null) return a + m[2]; }
  for (const [de, en] of LEADS) if (s.startsWith(de)) { const a = part(s.slice(de.length)); if (a != null) return en + a; }
  for (const [re, fn] of FRAMES) { m = s.match(re); if (m) { const a = part(m[1]); if (a != null) return fn(a, m); } }
  m = s.match(/^([\s\S]*[^.!?…])([.:])$/); // Satzzeichen hinten
  if (m) { const a = lookup(m[1]); if (a != null) return /[.:!?…]$/.test(a) ? a : a + m[2]; }
  m = s.match(/^„([^„“]+)“$/); // ganz in Anführungszeichen
  if (m) { const a = part(m[1]); return a == null ? null : `“${a}”`; }
  // ganz in Anführungszeichen, mit Zitaten darin (Marlowes Rat: „Verknüpfen Sie „A“ mit „B“. Das trägt.“)
  m = s.match(/^„([\s\S]+)“$/);
  if (m && /[„“]/.test(m[1])) { const a = lookup(m[1]); if (a != null) return `“${a}”`; }
  m = s.match(/^([\s\S]*?\S) ([(\[])([^()[\]]+)([)\]])([.:]?)$/); // Klammer hinten
  if (m) { const a = part(m[1]); const b = a == null ? null : part(m[3]); if (b != null) return `${a} ${m[2]}${b}${m[4]}${m[5]}`; }
  // Sätze: „<bekannter Satz>. <bekannter Satz>.“ (z. B. Hinweistext + feste Schlusszeile)
  const cuts = [...s.matchAll(/(?:[.!?…“]|[.!?]\))(\s+)(?=[A-ZÄÖÜ„+−\-\d(]|[a-zäöü])/g)].slice(0, 24);
  for (const c of cuts) {
    const i = c.index + c[0].length - c[1].length;
    const a = part(s.slice(0, i));
    if (a == null) continue;
    const b = part(s.slice(i + c[1].length));
    if (b != null) return `${a} ${b}`;
  }
  for (const sep of SEPS) {
    for (let i = s.indexOf(sep), n = 0; i > 0 && n < 8; i = s.indexOf(sep, i + 1), n++) {
      const a = part(s.slice(0, i)) ?? (sep === ': ' ? lookup(`${s.slice(0, i)}:`)?.replace(/:$/, '') : null);
      if (a == null) continue;
      const b = part(s.slice(i + sep.length));
      if (b != null) return a + sep + b;
    }
  }
  return null;
}

/** Kleinster fehlender Teil eines zusammengesetzten Textes (für die Fehlliste), sonst der Text selbst. */
function missingPart(s, d = 0) {
  if (d > 8) return s;
  const m = s.match(/^[^\p{L}\p{N}„“"(\[]+([\p{L}\p{N}„“"(\[][\s\S]*)$/u);
  if (m) return missingPart(m[1], d + 1);
  for (const c of [...s.matchAll(/[.!?…“](\s+)(?=[A-ZÄÖÜ„+−\-\d]|[a-zäöü])/g)].slice(0, 24)) {
    const a = s.slice(0, c.index + 1);
    const b = s.slice(c.index + 1 + c[1].length);
    if (part(a) != null && part(b) == null) return missingPart(b, d + 1);
    if (part(b) != null && part(a) == null) return missingPart(a, d + 1);
  }
  for (const sep of SEPS) {
    for (let i = s.indexOf(sep), n = 0; i > 0 && n < 8; i = s.indexOf(sep, i + 1), n++) {
      const a = s.slice(0, i);
      const b = s.slice(i + sep.length);
      if (part(a) != null && part(b) == null) return missingPart(b, d + 1);
      if (part(b) != null && part(a) == null) return missingPart(a, d + 1);
    }
  }
  return s;
}

const HAS_WORD = /[A-Za-zÄÖÜäöüß]{2,}/;

/**
 * Text für die aktuelle Sprache. Führende/abschließende Leerzeichen bleiben erhalten.
 * Ohne Treffer: automatischer Übersetzer (asynchron, `onLate` wird danach aufgerufen) oder der Originaltext.
 */
export function tr(s, onLate, kontext, szene) {
  const anzeigen = (t) => post(withNames(t), kontext);
  return anzeigen(trLang(s, onLate && ((t) => onLate(anzeigen(t))), szene));
}

/** Szenen eines DOM-Elements: data-tr aller Vorfahren, innen nach außen (null ohne). */
export function szeneVon(el) {
  let out = null;
  for (let e = el?.closest?.('[data-tr]'); e; e = e.parentElement?.closest('[data-tr]')) (out ??= []).push(...e.dataset.tr.split(/\s+/));
  return out;
}

// --- Nachbearbeitung nach der Übersetzung (z. B. umbelegte Tasten in Sätzen, core/Keymap.js) ---------
let POST = null;
const post = (s, kontext) => (POST && typeof s === 'string' ? POST(s, kontext) : s);
const plain = () => lang !== 'en' && !NAMES[0] && !NAMES[1] && !POST;
/** Funktion, die jeden angezeigten Text nach der Übersetzung umschreibt (null = keine). Zeigt alles neu an. */
export function setTextPost(fn) {
  if (fn === POST) return;
  POST = fn;
  retranslateAll();
}

function trLang(s, onLate, szene) {
  if (lang !== 'en' || typeof s !== 'string') return s;
  if (!HAS_WORD.test(s)) return s.includes('%') ? typoEn(s) : s; // „30 %“ ohne Wort

  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const core = m[2];
  const hit = lookup(core, szene ?? null);
  if (hit != null) return m[1] + typoEn(hit) + m[3];
  // erst nach dem Laden des Wörterbuchs mitschreiben, sonst landet alles vom Start als „fehlt“ in der Liste
  if (dictLaden && Object.keys(DICT).length && MISSES.size < 20000) MISSES.add(missingPart(core));
  const mt = machine(core, onLate && ((t) => onLate(m[1] + typoEn(t) + m[3])));
  return mt != null ? m[1] + typoEn(mt) + m[3] : s;
}

// --- Eigene Spielernamen (Seb: im Inventar umbenennbar, max. 9 Zeichen) ---------
// Statt jede Stelle mit „Spieler 1/2“ umzubauen, ersetzt die Anzeige-Schicht den Text nach der Übersetzung.

export const NAME_MAX = 9;
let NAMES = ['', ''];
const NAME_RE = /\b(?:Spieler|Player|player)\s([12])\b/g;

/** Name für Spieler n (leer = Standard „Spieler n“). */
export function cleanName(v) { return String(v ?? '').replace(/[<>&"\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX); }
export function setPlayerNames(list) {
  const next = [cleanName(list?.[0]), cleanName(list?.[1])];
  if (next[0] === NAMES[0] && next[1] === NAMES[1]) return;
  NAMES = next;
  retranslateAll();
}
function withNames(s) {
  if (typeof s !== 'string' || (!NAMES[0] && !NAMES[1])) return s;
  return s.replace(NAME_RE, (m, n) => NAMES[n - 1] || m);
}

// --- Automatische Übersetzung (Chrome Translator-API) ---------------------------

let translator = null;
let mtCache = {};
let mtDirty = false;
const pending = new Map();
try {
  const saved = JSON.parse(localStorage.getItem(MT_KEY) ?? '{}');
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    mtCache = Object.fromEntries(Object.entries(saved).filter(([, value]) => typeof value === 'string'));
  }
} catch { /* unlesbarer Cache: Übersetzungen bei Bedarf neu aufbauen */ }

/** Gibt es einen Übersetzer im Browser? (für den Hinweis im Menü) */
export function machineAvailable() { return typeof self !== 'undefined' && 'Translator' in self; }

let preparing = null;
function prepareMachine() {
  if (translator || preparing || !machineAvailable()) return preparing;
  preparing = (async () => {
    try {
      const a = await self.Translator.availability({ sourceLanguage: 'de', targetLanguage: 'en' });
      if (a === 'unavailable') return;
      translator = await self.Translator.create({ sourceLanguage: 'de', targetLanguage: 'en' });
      retranslateAll();
    } catch { /* kein Modell / keine Nutzergeste: dann eben ohne */ } finally { preparing = null; }
  })();
  return preparing;
}

function machine(s, onLate) {
  if (Object.prototype.hasOwnProperty.call(mtCache, s)) return mtCache[s];
  if (!translator) return null;
  if (s.length > 4000) return null;
  let p = pending.get(s);
  if (!p) {
    p = translator.translate(s).then((t) => {
      mtCache[s] = t;
      saveCacheSoon();
      return t;
    }).catch(() => null).finally(() => pending.delete(s));
    pending.set(s, p);
  }
  if (onLate) p.then((t) => { if (t != null && lang === 'en') onLate(t); });
  return null;
}

let cacheTimer = null;
function saveCacheSoon() {
  mtDirty = true;
  clearTimeout(cacheTimer);
  cacheTimer = setTimeout(() => {
    if (!mtDirty) return;
    mtDirty = false;
    try { localStorage.setItem(MT_KEY, JSON.stringify(mtCache)); } catch {
      // Speicher voll: Zwischenspeicher halbieren
      const keys = Object.keys(mtCache);
      keys.slice(0, keys.length >> 1).forEach((k) => delete mtCache[k]);
      try { localStorage.setItem(MT_KEY, JSON.stringify(mtCache)); } catch { /* egal */ }
    }
  }, 2000);
}

// --- DOM ------------------------------------------------------------------------

const ORIG = new WeakMap(); // Textknoten → deutscher Originaltext
const SHOWN = new WeakMap(); // Textknoten → zuletzt von uns gesetzter Text
const ATTRS = ['title', 'placeholder', 'aria-label', 'data-tip']; // data-tip: erklärte Zustände im Kampf (ui/kampfAnzeige.js)
const roots = [];
let observer = null;

function skip(node) {
  const p = node.parentElement;
  return !p || p.closest('script, style, textarea, input, [data-no-tr]');
}

function doText(node) {
  const cur = node.nodeValue;
  if (SHOWN.get(node) === cur) return; // unser eigener Text
  ORIG.set(node, cur);
  if (plain() || skip(node)) { SHOWN.delete(node); return; }
  const set = (t) => {
    if (ORIG.get(node) !== cur) return; // inzwischen neuer Text
    SHOWN.set(node, t);
    if (node.nodeValue !== t) node.nodeValue = t;
  };
  const out = tr(cur, set, node.parentElement?.closest('[data-pad-text]')?.dataset, szeneVon(node.parentElement));
  if (out !== cur) set(out);
}

function doAttrs(el) {
  for (const a of ATTRS) {
    if (!el.hasAttribute?.(a) || el.closest?.('[data-no-tr]')) continue;
    const key = `data-de-${a}`;
    const cur = el.getAttribute(a);
    if (el.getAttribute(`data-en-${a}`) === cur) continue;
    el.setAttribute(key, cur);
    if (plain()) continue;
    const out = tr(cur, (t) => { if (el.getAttribute(key) === cur) { el.setAttribute(`data-en-${a}`, t); el.setAttribute(a, t); } }, undefined, szeneVon(el));
    if (out !== cur) { el.setAttribute(`data-en-${a}`, out); el.setAttribute(a, out); }
  }
}

function walk(node) {
  if (node.nodeType === 3) { doText(node); return; }
  if (node.nodeType !== 1) return;
  doAttrs(node);
  const it = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n = it.nextNode();
  while (n) {
    if (n.nodeType === 3) doText(n); else doAttrs(n);
    n = it.nextNode();
  }
}

/** Sofort übersetzen statt erst im MutationObserver (z. B. um die übersetzte Höhe eines Textes zu messen). */
export function translateNow(node) { if (node && typeof document !== 'undefined') walk(node); }

/** Beobachtet die angegebenen Wurzeln und übersetzt jede Änderung. */
export function watchDom(...els) {
  if (typeof MutationObserver === 'undefined') return;
  document.documentElement.lang = lang;
  if (!observer) {
    observer = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    });
  }
  for (const el of els) {
    if (!el || roots.includes(el)) continue;
    roots.push(el);
    observer.observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    walk(el);
  }
  if (lang === 'en') prepareMachine();
}

const phaserTexts = new Set();

/** Alles neu übersetzen (nach Sprachwechsel oder wenn der Übersetzer bereit ist). */
function retranslateAll() {
  if (typeof document === 'undefined') return;
  for (const r of roots) {
    const it = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = it.nextNode();
    while (n) {
      if (n.nodeType === 3) {
        const orig = ORIG.has(n) && SHOWN.get(n) === n.nodeValue ? ORIG.get(n) : n.nodeValue;
        SHOWN.delete(n);
        n.nodeValue = orig; // löst characterData aus → doText übersetzt neu
        doText(n);
      } else {
        for (const a of ATTRS) {
          const de = n.getAttribute(`data-de-${a}`);
          if (de != null && n.getAttribute(a) === n.getAttribute(`data-en-${a}`)) { n.removeAttribute(`data-en-${a}`); n.setAttribute(a, de); }
        }
        doAttrs(n);
      }
      n = it.nextNode();
    }
  }
  for (const t of phaserTexts) {
    if (!t.scene) { phaserTexts.delete(t); continue; }
    t.setText(t.__de ?? t.text);
  }
}

/** Phaser-Texte (Namen über Figuren, Kampfanzeigen) über setText mitübersetzen. */
export function patchPhaser(Phaser) {
  const proto = Phaser?.GameObjects?.Text?.prototype;
  if (!proto || proto.__i18n) return;
  proto.__i18n = true;
  const orig = proto.setText;
  proto.setText = function setText(value) {
    const de = Array.isArray(value) ? value.join('\n') : value == null ? '' : String(value);
    this.__de = de;
    phaserTexts.add(this);
    const out = tr(de, (t) => { if (this.__de === de && this.scene) orig.call(this, t); }, undefined, this.trKontext ?? null);
    return orig.call(this, out);
  };
}
