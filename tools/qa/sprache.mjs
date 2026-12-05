// Vom Spiel gebaute Anzeigefelder und das Wörterbuch prüfen. --details gibt alle Fundstellen aus.
import { readFileSync, readdirSync } from 'node:fs';
import { loadContent } from '../../tests/helpers.js';
import { lookup, setDict } from '../../src/core/I18n.js';

const dict = {};
const files = readdirSync('src/i18n/en').filter(f => f.endsWith('.json')).sort();
const findings = new Map();
const details = process.argv.includes('--details');

function report(kind, path, text) {
  if (!findings.has(kind)) findings.set(kind, new Map());
  const rows = findings.get(kind);
  if (!rows.has(text)) rows.set(text, []);
  rows.get(text).push(path);
}

const slot = /\{[\w]+\}/g;
const slots = s => (s.match(slot) ?? []).sort().join(' ');
let entries = 0;
for (const f of files) {
  const part = JSON.parse(readFileSync('src/i18n/en/' + f, 'utf8'));
  for (const [de, en] of Object.entries(part)) {
    entries++;
    if (!de.trim() || !en.trim()) report('Leerer Wörterbucheintrag', f, de);
    if (de === en && /\b(und|auch|wenn|wurde|kannst|nicht|jetzt|du|euch|dein|zum|zur|nach|für)\b/i.test(de))
      report('Unveränderter EN-Eintrag mit deutschem Hinweiswort', f, de);
    if (slots(de) !== slots(en)) report('Ungleiche Platzhalter', f, de);
  }
  Object.assign(dict, part);
}
setDict(dict);
// Erst die simulierte Anzeige nachschlagen. lookup(template) alleine würde nur
// den Originalschlüssel treffen und einen Fehler beim Einsetzen verdecken.
let templates = 0;
const numbers = { player: 2, count: 3, x: 14, y: 28, pct: 13, n: 17 };
for (const de of Object.keys(dict)) {
  if (!slots(de)) continue;
  templates++;
  const example = de.replace(/\{(\w+)\}/g, (_, key) => {
    if (/^\d+$/.test(key)) return String(710 + Number(key));
    return numbers[key] ?? 'Alder';
  });
  const result = lookup(example);
  if (!result || slots(result)) report('Vorlage ohne vollständige Ausgabe', de, example);
}

const c = loadContent();
// Innerhalb eines Satzes bleiben sie/ihre als Erzählpronomen klein. Ein Wort
// direkt vor „Sie/Ihre“ erfasst z. B. „Wenn Sie“, „Reichen Sie“ und „in Ihrem“.
// Nach einem Punkt/Anführungszeichen wird „Sie hielt …“ bewusst nicht markiert.
// Die Treffer sind Kandidaten: Zitate und die Höflichkeitsform im Bericht unterscheiden.
const formal = /\bIhnen\b|\p{L}+\s+(?:Sie|Ihr(?:e|em|en|er|es)?)\b/u;
const unique = new Set();
let fields = 0;
function check(s, path) {
  if (typeof s !== 'string') return;
  fields++;
  if (!s.trim()) { report('Leeres Textfeld', path, s); return; }
  unique.add(s);
  // Wie im DOM je Absatz übersetzen. Wenn der ganze Text nachschlagbar ist,
  // trotzdem seine einzeln dargestellten Zeilen prüfen.
  for (const line of s.split(/\n+/).map(x => x.trim()).filter(Boolean)) {
    if (!/\p{L}{2}/u.test(line)) continue;
    if (formal.test(line)) report('Sie-Kandidat', path, line);
    const en = lookup(line);
    if (en == null) report('Ohne EN-Treffer', path, line);
    if (line.match(slot) || (en ?? '').match(slot)) report('Platzhalter im Datenfeld', path, line);
  }
}

function inspect(record, path, keys) {
  for (const key of keys.split(' ')) check(record?.[key], path + '.' + key);
}
for (const [table, keys] of Object.entries({
  quests: 'title summary', items: 'name desc', facts: 'text', clues: 'name text',
  npcs: 'name role', cases: 'title', deductions: 'name text', endings: 'title text',
  encounters: 'name intro win_text', maps: 'name', newspapers: 'title text kurz', ranks: 'name text',
  pathways: 'name short principle lore digest_hint',
})) {
  for (const [id, row] of Object.entries(c[table])) inspect(row, table + '.' + id, keys);
}
for (const [id, q] of Object.entries(c.quests))
  q.steps?.forEach((step, i) => inspect(step, `quests.${id}.steps.${i}`, 'text'));
for (const [id, e] of Object.entries(c.encounters))
  e.attacks?.forEach((atk, i) => inspect(atk, `encounters.${id}.attacks.${i}`, 'name'));
for (const [id, m] of Object.entries(c.maps))
  m.interactables?.forEach((obj, i) => inspect(obj, `maps.${id}.interactables.${i}`, 'name prompt text title label'));
for (const [id, p] of Object.entries(c.pathways)) {
  for (const [seq, row] of Object.entries(p.seqs ?? {})) {
    inspect(row, `pathways.${id}.seqs.${seq}`, 'name desc');
    inspect(row.skill, `pathways.${id}.seqs.${seq}.skill`, 'name desc');
  }
}
for (const [id, dialog] of Object.entries(c.dialogues)) {
  for (const [key, node] of Object.entries(dialog.nodes ?? {})) {
    const path = `dialogues.${id}.${key}`;
    inspect(node, path, 'speaker text');
    node.choices?.forEach((choice, i) => inspect(choice, path + '.choices.' + i, 'text label'));
  }
}

console.log(`${files.length} Wörterbuchdateien, ${entries} Einträge, ${Object.keys(dict).length} Schlüssel`);
console.log(`${templates} Wörterbuchvorlagen mit eingesetzten Beispielwerten`);
console.log(`${fields} Textfelder, ${unique.size} verschiedene nichtleere Feldwerte`);
for (const [kind, rows] of findings) {
  const count = [...rows.values()].reduce((n, paths) => n + paths.length, 0);
  console.log(`${kind}: ${rows.size} verschiedene Texte an ${count} Stellen`);
  for (const [s, paths] of [...rows].slice(0, details ? undefined : 3))
    console.log(`  ${details ? paths.join(', ') : paths[0]}: ${JSON.stringify(s)}`);
}
if (findings.size) process.exitCode = 1;
