#!/usr/bin/env node
/**
 * Listet deutsche Texte, die im englischen Wörterbuch (src/i18n/en/*.json) noch fehlen.
 *
 *   node tools/i18n-extract.mjs [Pfad ...] [--out datei.json] [--stats] [--exakt] [--roh] [--alle]
 *
 * Standard: prüft mit dem echten lookup() aus core/I18n.js (Rahmen, Vorlagen, Absätze, Zusammensetzungen), übergeht
 * Texte, die selbst englische Wörterbuch-Werte sind (EN-Hälften aus [de,en]-Daten), Daten mit eigenem
 * Wörterbuch-Erzeuger (…Woerterbuch(), deren Test prüft Vollständigkeit), Codex-Notizen in Packs (_info, einbau,
 * mechanics, darstellung …), Code-/HTML-Bruchstücke und englische Zeilen aus zweisprachigem Code (lang === 'en' ? …).
 * --exakt: nur exakter Wörterbuch-Treffer (alte Zählung, meldet ~8.800 meist falsche Lücken). --roh: ohne die Filter.
 *
 * Die Zahl bleibt eine Obergrenze: Bruchstücke aus Vorlagen (`Du hast ${n} …`) setzt erst das Spiel zusammen. Verbindlich
 * sind die Laufzeit-Prüfungen: tools/i18n-inhalt.mjs (gebauter Inhalt), tools/i18n-sichtbar.mjs und
 * tools/i18n-rundgang.mjs (Oberfläche), node tools/durchspiel/browser.mjs --en (ganze Geschichte).
 *
 * Ohne Pfad: ganz src/. Aus JS werden String-Literale gelesen (in Template-Literalen gelten ${…} als Trenner,
 * reine Zahlen-Ausdrücke werden zu {0}, {1} …), aus JSON alle Textwerte. HTML-Tags trennen Textstücke, so wie
 * sie später als Textknoten im DOM stehen. Ausgabe: { "deutscher Text": "" } zum Ausfüllen.
 */
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args.splice(outIdx, 2)[1] : null;
const stats = args.includes('--stats');
const exakt = args.includes('--exakt');
const roh = args.includes('--roh') || exakt;
const targets = args.filter((a) => !a.startsWith('--'));
if (!targets.length) targets.push('src');

const dict = {};
const dictDir = 'src/i18n/en';
if (fs.existsSync(dictDir)) for (const f of fs.readdirSync(dictDir)) if (f.endsWith('.json')) Object.assign(dict, JSON.parse(fs.readFileSync(path.join(dictDir, f), 'utf8')));

const files = [];
const walkDir = (p) => {
  if (fs.statSync(p).isDirectory()) { if (!p.includes('i18n')) fs.readdirSync(p).forEach((f) => walkDir(path.join(p, f))); } else if (/\.(js|json)$/.test(p) && !p.endsWith('I18n.js')) files.push(p);
};
targets.forEach(walkDir);

const GERMANISH = /[A-Za-zÄÖÜäöüß]{2,}/;
const IDLIKE = /^[\w./#:-]+$/; // ids, Pfade, Schlüssel
const found = new Map(); // Text → Datei

function addText(s, file) {
  for (let piece of s.split(/<[^>]*>/)) {
    piece = piece.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim();
    if (!piece || !GERMANISH.test(piece)) continue;
    if (IDLIKE.test(piece) && !/^[A-ZÄÖÜ][a-zäöüß]+$/.test(piece)) continue; // einzelnes großgeschriebenes Wort darf durch
    if (/^[a-z_]+$/.test(piece)) continue;
    if (/^(#|rgba?\(|url\(|\d)/.test(piece) && !/\s[a-zäöü]{3,}/.test(piece)) continue;
    if (!found.has(piece)) found.set(piece, file);
  }
}

function fromJs(src, file) {
  // Kommentare grob entfernen (keine Regex-Literale mit // erwartet)
  src = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  const re = /'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|\$\{(?:[^{}]|\{[^{}]*\})*\}|[^`\\])*)`/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[3] != null) {
      const t = m[3].replace(/\\n/g, '\n');
      let i = 0;
      const numbered = t.replace(/\$\{((?:[^{}]|\{[^{}]*\})*)\}/g, () => `{${i++}}`);
      if (!/<|\{\d+\}.*\{\d+\}/.test(numbered) && i > 0 && i <= 3) addText(numbered, file);
      t.split(/\$\{(?:[^{}]|\{[^{}]*\})*\}/).forEach((p) => addText(p, file));
    } else {
      addText((m[1] ?? m[2]).replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'), file);
    }
  }
}

// Codex-Notizen und Einbauverträge in Packs: nie angezeigt (vgl. tools/i18n-inhalt.mjs)
const NOTIZ = /^(_\w+|cx|einbau|mechanics|darstellung|merkmal|integration|status|ableitung|placement|knowledge_policy|zone_quelle|schaden_ausnahme|beschreibung_einbau|\w+_en)$/;
function fromJson(v, file, key = '') {
  if (!roh && NOTIZ.test(key)) return;
  if (typeof v === 'string') { if (!/^(id|icon|sprite|sheet|map|flag|scene|url|img|type|tile|texture|music|sound|portrait)s?$/.test(key)) addText(v, file); } else if (Array.isArray(v)) v.forEach((x) => fromJson(x, file, key)); else if (v && typeof v === 'object') for (const k in v) fromJson(v[k], file, k);
}

// JSON-Dateien, die kein Modul importiert (Codex-Skizzen wie vorrat_figuren/auftragskeime.json, erfolge/bedingungen.json),
// erscheinen nie im Spiel und zählen nicht als fehlend. --alle nimmt sie trotzdem mit.
const imported = new Set();
const allJs = [];
const walkJs = (p) => { if (fs.statSync(p).isDirectory()) fs.readdirSync(p).forEach((f) => walkJs(path.join(p, f))); else if (p.endsWith('.js')) allJs.push(p); };
walkJs('src');
for (const f of allJs) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+\.json)['"]/g)) imported.add(path.normalize(path.join(path.dirname(f), m[1])));
const unbenutzt = (f) => !args.includes('--alle') && f.endsWith('.json') && f.startsWith(`src${path.sep}data`) && !imported.has(path.normalize(f));

for (const f of files) {
  if (unbenutzt(f)) continue;
  const src = fs.readFileSync(f, 'utf8');
  if (src.startsWith('// i18n: ignorieren')) continue;
  // Daten mit eigenem Wörterbuch-Erzeuger ([de, en]-Paare, export function …Woerterbuch) prüft deren Test
  if (!exakt && /export function \w*Woerterbuch\s*\(/.test(src)) continue;
  if (f.endsWith('.json')) { try { fromJson(JSON.parse(src), f); } catch { /* kaputt */ } } else fromJs(src, f);
}

let lk = null;
if (!exakt) {
  const m = await import('../src/core/I18n.js');
  m.setDict(dict);
  const enVals = new Set(Object.values(dict));
  lk = (s) => enVals.has(s) || m.lookup(s) != null;
}
const missing = {};
let chars = 0;
const perFile = {};
// Code-/HTML-Bruchstücke und englische Zeilen aus zweisprachigem Code (lang === 'en' ? 'English' : 'Deutsch')
const CODE = /class=|data-[a-z]|\$\{|=>|[<>]|;|\bpx\b|\.(?:png|json|js)\b|url\(|\(\)|&&|\|\||==|[a-z][A-Z]\w*\(|^[a-z0-9]+(?:_[a-z0-9{}]+)+_?$|^\{\w+\}$|^[{}\w-]*_\{0\}|\{0\}[\w-]*_|^[\W\d]*$|(.)\1{5}/;
const EN_W = /\b(the|and|you|your|is|are|of|to|with|this|that|it|not|no|now|for|was|has|have|be|on|in|at|by|from|an?)\b/gi;
const DE_W = /\b(der|die|das|und|du|dich|dir|ist|sind|nicht|mit|ein|eine|einen|zu|im|am|vom|zum|auf|für|noch|schon|wird|kein|keine|den|dem|des|sie|er|es|ich|wir|ihr|aus|bei|nach|über|unter)\b|[äöüßÄÖÜ„“]/gi;
const rauschen = (s) => CODE.test(s) || (s.match(EN_W) || []).length > (s.match(DE_W) || []).length;
for (const [s, f] of found) {
  if (Object.prototype.hasOwnProperty.call(dict, s)) continue;
  if (lk && lk(s)) continue;
  if (!roh && rauschen(s)) continue;
  missing[s] = '';
  chars += s.length;
  perFile[f] = (perFile[f] ?? 0) + s.length;
}
if (stats) {
  console.log(`gefunden ${found.size}, übersetzt ${found.size - Object.keys(missing).length}, fehlend ${Object.keys(missing).length} (${chars} Zeichen)`);
  Object.entries(perFile).sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([f, c]) => console.log(String(c).padStart(8), f));
}
if (out) fs.writeFileSync(out, JSON.stringify(missing, null, 1));
else if (!stats) console.log(JSON.stringify(missing, null, 1));
