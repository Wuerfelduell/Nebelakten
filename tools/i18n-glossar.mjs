#!/usr/bin/env node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const en = fileURLToPath(new URL('../src/i18n/en/', import.meta.url));

// Veraltete Bezeichnungen und Zielschreibweisen aus src/i18n/GLOSSAR.md.
const begriffe = [
  [/\bbeyonders?\b/gi, 'Pathwalker'],
  [/\bpathways?\b/gi, 'path'],
  [/\b(?:mythic(?:al)?|true) forms?\b/gi, 'Path Form'],
  [/\bspirit[ -]vision\b/gi, 'Spirit Sight'],
  [/\brestlessness\b/gi, 'unrest'],
];
const schreibweisen = [
  [/\b(?:dis)?color(?:s|ed|ing|ful|less)?\b/gi, 'colour'],
  [/\barmor(?:s|ed|ing|y|ies)?\b/gi, 'armour'],
  [/\bcenter(?:s|ed|ing|piece|pieces)?\b/gi, 'centre'],
  [/\bharbor(?:s|ed|ing)?\b/gi, 'harbour'],
  [/\bfavor(?:s|ed|ing|ite|ites|able|ably)?\b/gi, 'favour'],
  [/\bartifacts?\b/gi, 'artefact'],
  [/\bdefenses?\b/gi, 'defence'],
  [/\btravel(?:ers?|ing|ed)\b/gi, 'traveller / travelling / travelled'],
  [/\bneighbor(?:s|hoods?|ing|ly)?\b/gi, 'neighbour'],
];

// Titel von Musikstücken sind Eigennamen und bleiben in der Schreibweise des Stücks (Sebs Aufnahmen).
const werktitel = new Set(['Candlelit Harbor Tales']);
const namen = new Set(['Rauhfuß', 'Schöpfer', 'Ruß', 'Mörser', 'Würfelduell', 'Lösch', 'Pölz', 'Käthe']);
const deutscheWoerter = /^(?:und|der|die|das|Pfad|Pfadgänger|Pfadgestalt|Geistsicht|Nerven|Unruhe|Konzentration|Kopfgeld|Sequenz|Schwachstelle)$/iu;
const platzhalter = /\$\{[^{}]+\}|\{(?:\d+|[\p{L}_][\p{L}\p{N}_]*)\}|%%|%s/gu;

function tokens(text) {
  return (text.match(platzhalter) ?? []).filter(token => token !== '%%').sort();
}

function englischesDie(deutsch, davor, danach) {
  // Würfel, Prägewerkzeug und „sterben“ teilen sich im Englischen ein Wort.
  if (!davor.trim() && !danach.trim()) return /würfel|matrize|sterben/iu.test(deutsch);
  if (/(?:würfel|matriz|prägung)/iu.test(deutsch)
      && (/\b(?:the|a|weighted|lost|discarded|first|old)\s+$/i.test(davor) || /^\s+under\b/i.test(danach))) return true;
  return /(?:sterb|stirb|tod)/iu.test(deutsch)
    && /\b(?:to|you|people|doesn['’]t|don['’]t|they|I|cannot|can|and|monsters|warden|only)\s+$/i.test(davor);
}

export function pruefeEintrag(deutsch, englisch) {
  const funde = [];
  const erwartet = tokens(deutsch);
  const erhalten = tokens(englisch);
  if (erwartet.length !== erhalten.length || erwartet.some((token, i) => token !== erhalten[i])) {
    funde.push({ art: 'Platzhalter', erwartet, erhalten });
  }
  const text = englisch.replace(platzhalter, ' ');
  for (const [art, regeln] of [['Glossarbegriff', begriffe], ['Schreibweise', schreibweisen]]) {
    for (const [muster, ziel] of regeln) {
      for (const [treffer] of text.matchAll(muster)) funde.push({ art, treffer, ziel });
    }
  }
  for (const [treffer] of text.matchAll(/\b(?:spirit sight|path forms?)\b/gi)) {
    const ziel = treffer.toLowerCase().replace(/\b\w/g, buchstabe => buchstabe.toUpperCase());
    if (treffer !== ziel) funde.push({ art: 'Glossarbegriff', treffer, ziel });
  }
  for (const wort of text.matchAll(/[\p{L}\p{M}\p{N}_]+/gu)) {
    const [treffer] = wort;
    if (!/[äöüß]/iu.test(treffer) && !deutscheWoerter.test(treffer)) continue;
    if (namen.has(treffer) && deutsch.includes(treffer)) continue;
    if (/^die$/i.test(treffer) && englischesDie(deutsch, text.slice(0, wort.index), text.slice(wort.index + 3))) continue;
    funde.push({ art: 'Deutsch', treffer });
  }
  return funde;
}

export function pruefeGlossar(verzeichnis = en) {
  const funde = [];
  for (const datei of readdirSync(verzeichnis).filter(name => name.endsWith('.json')).sort()) {
    const woerterbuch = JSON.parse(readFileSync(join(verzeichnis, datei), 'utf8'));
    for (const [deutsch, englisch] of Object.entries(woerterbuch)) {
      if (deutsch === englisch && werktitel.has(deutsch)) continue;
      for (const fund of pruefeEintrag(deutsch, englisch)) funde.push({ datei, deutsch, englisch, ...fund });
    }
  }
  return funde;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const funde = pruefeGlossar();
  for (const fund of funde) console.log(JSON.stringify(fund));
  console.log(`${funde.length} Funde`);
  process.exitCode = funde.length ? 1 : 0;
}
