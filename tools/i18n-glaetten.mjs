#!/usr/bin/env node
/**
 * Vereinheitlicht die englischen Wörterbücher (src/i18n/en/*.json) nach src/i18n/GLOSSAR.md.
 * Nur die englischen Werte werden angefasst, die Schlüssel (deutsch) bleiben gleich. Mehrfach ausführbar.
 *
 *   node tools/i18n-glaetten.mjs [--dry]
 */
import fs from 'fs';
import path from 'path';
import { typoEn } from '../src/core/typografieEn.js';

const dry = process.argv.includes('--dry');
const dir = 'src/i18n/en';
// Diese Wörterbücher erzeugen Skripte aus den Daten (Tests vergleichen sie): dort an der Quelle korrigieren.
// Typografie (Prozent, Anführungszeichen, Apostroph) erledigt core/I18n.js beim Anzeigen für alle Texte.
const ERZEUGT = new Set(['kapitel3_stimmen', 'geruechte', 'chronik', 'vm_hinweise', 'lagerfeuer', 'erfolge', 'varrowmouth_gezeiten', 'heimkehr', 'nebenaufgaben', 'pfadviertel_geschichten', 'pfadviertel_leben', 'rivale', 'seq1_beyonder', 'stadt_leben', 'varrowmouth_einwohner', 'abspann', 'pfadviertel', 'relikt_namen', 'einwohner_geplauder', 'zeitung_echo']);

// Glossar: feste Begriffe (Wert-Ersetzungen, überall)
const RULES = [
  // Geistsicht = Spirit Sight (Eigenname der Fähigkeit)
  [/\b[Ss]pirit[ -][Vv]ision\b/g, 'Spirit Sight'],
  [/\b[Ss]pirit sight\b/g, 'Spirit Sight'],
  // Pfadgestalt = Path Form, Pfadgänger = Pathwalker, Pfad = path (Seb 06.12.2026, Abstand zu LotM)
  [/\b[Mm]ythic(?:al)? [Ff]orm(s?)\b/g, "Path Form$1"],
  [/\bBeyonder(s?)\b/g, "Pathwalker$1"],
  [/\bPathway(s?)\b/g, "Path$1"],
  [/\bpathway(s?)\b/g, "path$1"],
  // Artefakt = artefact (britische Schreibung wie harbour, colour)
  [/\b([Aa])rtifact(s?)\b/g, '$1rtefact$2'],
  // Nerven als Vorrat = nerves
  [/(\b\d+|\{\d\}|\bless|\bmore|additional|max\.?|half|your) nerve\b(?! (?:recovery|cost|thread|coil|shock|abilit|pool|reserve))/g, '$1 nerves'],
  [/\bcosts nerve\b/g, 'costs nerves'],
  [/\bhealth and nerve\b/g, 'health and nerves'],
  [/^Nerve pays for\b/g, 'Nerves pay for'],
  // Einheitlich (EN-Prüfung 20.12.): Night Market als Ortsname, „Sequence 7“ groß, „Mr.“/„Mrs.“ mit Punkt
  [/\b([Tt]he|[Aa]) night market\b/g, '$1 Night Market'],
  [/(?<![A-Za-z])sequence (?=\d)/g, 'Sequence '],
  [/\b(Mrs?) (?=[A-Z][a-z])/g, '$1. '],
  [/\s{2,}(?=\S)/g, (m) => (m.includes('\n') ? m : ' ')],
];

// Einzelfälle: Pfad = path, wo der Spielbegriff gemeint ist; deutsche Titel in Namen
const BY_KEY = {
  'Erst ab Sequenz 6 dieses Pfades.': 'Only from Sequence 6 of this path.',
  'Erst ab Sequenz 7 dieses Pfades.': 'Only from Sequence 7 of this path.',
  'Wir folgen demselben Pfad.': 'We follow the same path.',
  'Und die Zutaten für den zweiten Pfad?': 'And the ingredients for the second path?',
  '„Dein Pfad, dein nächster Schritt.“': '“Your path, your next step.”',
  '„Die Zutat meines Pfads muss ich selbst erwerben.“': '“I have to obtain my path\'s ingredient myself.”',
  '„Zwei Pfade, zwei Prüfungen. Ich nehme euch einzeln ab. Wer wartet, bleibt außerhalb der Anordnung.“': '“Two paths, two trials. I\'ll examine you separately. Whoever waits stays outside the arrangement.”',
  'Du birgst die zu deinem Pfad gehörende Kernzutat. Ob du gekämpft oder die stille Passage genutzt hast, ändert ihren Wert nicht.': 'You recover the core ingredient belonging to your path. Whether you fought or used the silent passage doesn\'t change its value.',
  'Im Fach liegt nur die Kernzutat für deinen eigenen Pfad bereit. Sie wird einmal pro bewältigtem Hüter ausgegeben.': 'The compartment holds only the core ingredient for your own path. It is handed out once per guardian overcome.',
  'Kernzutat für deinen Pfad bergen.': 'Recover the core ingredient for your path.',
  'Pfadbeute bergen': 'Recover path loot',
  'Im Notizbuch unter „Pfad“ kannst du sie wieder einblenden.': 'You can show them again in the notebook under “Path”.',
  'Zurück zu Schwester Odila Wachs': 'Back to Sister Odila Wachs',
  'Zurück zu Meister Arvid Knoll': 'Back to Master Arvid Knoll',
  'Zurück zu Mutter Ysabeau Gips': 'Back to Mother Ysabeau Gips',
  'Zurück zu Kantorin Mirella Ton': 'Back to Cantor Mirella Ton',
  'Zurück zu Mutter Hilde Schöpfer': 'Back to Mother Hilde Schöpfer',
  'Zurück zu Altgeselle Brun Hammerschlag': 'Back to Senior Journeyman Brun Hammerschlag',
  'Zurück zu Pförtnerin Agathe Riegel': 'Back to Gatekeeper Agathe Riegel',
  'Zurück zu Zählmeisterin Hedwig Pfund': 'Back to Tallymistress Hedwig Pfund',
  'Zurück zu Ahnin Wibke Reet': 'Back to Elder Wibke Reet',
  'Zurück zu Küster Benedikt Takt': 'Back to Sexton Benedikt Takt',
  'Die Geistsicht (Q) zeigt versteckte Spuren und die Aura der Pfadgänger. Sie kostet aber Nerven.': 'Spirit Sight (Q) reveals hidden clues and the aura of Pathwalkers. It costs nerves, though.',
  'Die Pfadgestalt (Taste 0) zehrt an den Nerven. Nimm sie an, wenn es darauf ankommt.': 'The Path Form (key 0) drains your nerves. Take it on when it matters.',
  'Unruhe pro Sekunde': 'Unrest per second',
  'Unruhe-Zuwachs': 'Unrest gain',
  'Unruhe klingt ab': 'Unrest fades',
  'Unruhe je Fertigkeit': 'Unrest per skill',
};

const fixValue = (k, v) => {
  if (Object.prototype.hasOwnProperty.call(BY_KEY, k)) return BY_KEY[k];
  return typoEn(fixTerms(v));
};
function fixTerms(v) {
  let s = v;
  for (const [re, to] of RULES) s = s.replace(re, to);
  return s;
}

const LINE = /^(\s*)("(?:[^"\\]|\\.)*")(: )("(?:[^"\\]|\\.)*")(,?)$/;
let changed = 0;
const quellen = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  const erzeugt = ERZEUGT.has(f.replace(/\.json$/, ''));
  const p = path.join(dir, f);
  const lines = fs.readFileSync(p, 'utf8').split('\n');
  let dirty = false;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(LINE);
    if (!m) continue;
    const k = JSON.parse(m[2]);
    const v = JSON.parse(m[4]);
    const nv = fixValue(k, v);
    if (nv !== v && erzeugt) { if (Object.prototype.hasOwnProperty.call(BY_KEY, k) || fixTerms(v) !== v) quellen.push(f + ': ' + v.slice(0, 120)); continue; }
    if (nv !== v) {
      changed++; dirty = true;
      lines[i] = m[1] + m[2] + m[3] + JSON.stringify(nv) + m[5];
    }
  }
  if (dirty && !dry) fs.writeFileSync(p, lines.join('\n'));
}
if (quellen.length) console.log('An der Quelle zu korrigieren (erzeugte Wörterbücher):\n' + quellen.join('\n'));
console.log(`${changed} Werte geändert${dry ? ' (Probelauf)' : ''}`);
