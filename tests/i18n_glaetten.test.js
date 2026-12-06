// Englische Fassung einheitlich (src/i18n/GLOSSAR.md, tools/i18n-glaetten.mjs, core/typografieEn.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { typoEn } from '../src/core/typografieEn.js';

const dir = new URL('../src/i18n/en/', import.meta.url);
const werte = readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => Object.values(JSON.parse(readFileSync(new URL(f, dir), 'utf8'))).map((v) => [f, v]));

test('Typografie: Prozent ohne Leerzeichen, typografische Anführungszeichen, gerader Apostroph', () => {
  assert.equal(typoEn('30 %'), '30%');
  assert.equal(typoEn('{0} % less'), '{0}% less');
  assert.equal(typoEn('He said "stop" and left.'), 'He said “stop” and left.');
  assert.equal(typoEn('"Go," says Hale.'), '“Go,” says Hale.');
  assert.equal(typoEn('don’t'), "don't");
  assert.equal(typoEn('at the The Last Shift tea room'), 'at the Last Shift tea room');
  assert.equal(typoEn('<b class="x">'), '<b class="x">'); // HTML bleibt unberührt
});

test('Glossar: keine abweichenden Begriffe in den englischen Wörterbüchern', () => {
  const verboten = [/\b[Ss]pirit [Vv]ision\b/, /\bspirit sight\b/, /\b[Mm]ythic(?:al)? form\b/, /\bBeyonders?\b/, /\b[Pp]athways?\b/, /\bKings? of Angels\b/, /\b[Aa]rtifacts?\b/, /\bRestlessness\b/];
  const treffer = werte.filter(([, v]) => verboten.some((re) => re.test(v))).map(([f, v]) => `${f}: ${v.slice(0, 80)}`);
  assert.deepEqual(treffer, []);
});

test('keine deutschen Anführungszeichen im Englischen', () => {
  assert.deepEqual(werte.filter(([, v]) => /„/.test(v)).map(([f, v]) => `${f}: ${v.slice(0, 80)}`), []);
});
