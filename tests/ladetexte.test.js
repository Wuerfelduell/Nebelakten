import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LADE_TIPPS, LADE_ZITATE, LADE_STAEDTE, LADE_ECHOS } from '../src/data/ladetexte.js';
import { LEXIKON_BY_ID } from '../src/data/lexikon.js';
import { ladeKapitel, ladeKontext, ladeTexte, LADE_TEXTE, LADE_STIMMUNG } from '../src/ui/Ladebildschirm.js';

const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/en/ladetexte.json', import.meta.url)));
const enAlle = Object.assign({}, ...fs.readdirSync(new URL('../src/i18n/en/', import.meta.url)).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url)))));
const content = { maps: { start: { city: 'kettlegate' }, wx: { city: 'wexmoor' }, ds: { city: 'dunscar' }, x: { city: 'irgendwo' } } };

test('Kapitel aus den kapitel<n>_done-Flags', () => {
  assert.equal(ladeKapitel([]), 1);
  assert.equal(ladeKapitel(['kapitel1_done']), 2);
  assert.equal(ladeKapitel(new Set(['kapitel1_done', 'kapitel2_done', 'kapitel3_done'])), 4);
  assert.equal(ladeKapitel(['kapitel6_done']), 7);
});

test('Kontext aus rohem Spielstand und ohne Spielstand', () => {
  const k = ladeKontext({ map: 'wx', flags: ['kapitel1_done'], lexikon: { frei: ['kampf', 'pfad'] } }, content);
  assert.equal(k.city, 'wexmoor');
  assert.equal(k.kapitel, 2);
  assert.ok(k.lex.has('kampf') && !k.neu);
  const leer = ladeKontext(null, content);
  assert.ok(leer.neu);
  assert.equal(leer.kapitel, 1);
  assert.equal(ladeKontext({ map: 'x', flags: [] }, content).city, 'kettlegate'); // unbekannte Stadt: Kettlegate
  assert.ok(ladeKontext({ map: 'start' }, content).lex.size === 0); // alter Stand ohne Lexikon
});

test('Tipps nur zu freien Lexikon-Einträgen, keine Vorgriffe', () => {
  for (const t of LADE_TIPPS) if (t.lex) assert.ok(LEXIKON_BY_ID[t.lex], `Lexikon-Eintrag fehlt: ${t.lex}`);
  const neu = ladeTexte(ladeKontext(null));
  assert.ok(neu.tipps.length >= 3);
  assert.ok(!neu.tipps.some((t) => /mythische Gestalt|Ritual|Einzelgänger/.test(t)));
  const spaet = ladeTexte({ lex: new Set(['gestalt', 'rituale']), city: 'calderwick' });
  assert.ok(spaet.tipps.some((t) => t.includes('mythische Gestalt')));
});

test('Zitate: Zielstadt zuerst, keine späteren Städte', () => {
  const r = ladeTexte({ lex: new Set(), city: 'kettlegate' }, 'wexmoor', () => 0.3);
  assert.ok(LADE_ZITATE.wexmoor.some((z) => z.t === r.zitate[0].t));
  const spaetere = ['dunscar', 'calderwick', 'briarholt', 'varrowmouth'].flatMap((c) => LADE_ZITATE[c].map((z) => z.t));
  assert.ok(!r.zitate.some((z) => spaetere.includes(z.t)));
  const anfang = ladeTexte(ladeKontext(null));
  assert.deepEqual(new Set(anfang.zitate.map((z) => z.t)), new Set(LADE_ZITATE.allgemein.map((z) => z.t)));
  for (const c of LADE_STAEDTE) assert.ok(LADE_ZITATE[c]?.length >= 4, c);
});

test('Alle neuen Texte stehen im englischen Wörterbuch', () => {
  const texte = [...LADE_TIPPS.map((x) => x.t), ...[...Object.values(LADE_ZITATE).flat(), ...LADE_ECHOS].flatMap((z) => [z.t, z.von]),
    ...Object.values(LADE_TEXTE).filter((s) => !/^Kapitel$/.test(s)), ...LADE_STIMMUNG, 'Tipp', 'Kapitel {0}'];
  const fehlt = texte.filter((s) => !(s in enAlle));
  assert.deepEqual(fehlt, []);
  for (const [de, e] of Object.entries(en)) assert.ok(e && e !== de, de);
});

test('Echos: erst ab der Spielmitte, nur Erlebtes, auf dem Weg nach Varrowmouth bevorzugt', () => {
  const alle = { flags: new Set(['k3r_gott_gehoert', 'k3a_bergmann_gehoert', 'won_hs2_starling']), gesehen: new Set(['bj_cw_darnell.k4s_thema1', 'bj_cw_darnell.k6_starling_eintrag']), lex: new Set() };
  const echoT = new Set(LADE_ECHOS.map((e) => e.t));
  // vor Kapitel 4: keine Echos
  assert.ok(!ladeTexte({ ...alle, kapitel: 3, city: 'dunscar' }).zitate.some((z) => echoT.has(z.t)));
  // ohne Erlebnis: keine Echos
  assert.ok(!ladeTexte({ lex: new Set(), flags: new Set(), gesehen: new Set(), kapitel: 7, city: 'varrowmouth' }).zitate.some((z) => echoT.has(z.t)));
  // nur das Gehörte
  const nurBergmann = ladeTexte({ lex: new Set(), flags: new Set(['k3a_bergmann_gehoert']), gesehen: new Set(), kapitel: 7, city: 'varrowmouth' });
  assert.ok(nurBergmann.zitate.some((z) => z.t.includes('unter dem Fels')));
  assert.ok(!nurBergmann.zitate.some((z) => z.t.includes('nicht angekommen')));
  // gewichtet: im Mittel stehen die Varrowmouth-Echos weit vorn hinter den Stadtzitaten
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let vorn = 0;
  const n = 200;
  for (let i = 0; i < n; i++) {
    const z = ladeTexte({ ...alle, kapitel: 7, city: 'varrowmouth' }, 'varrowmouth', rnd).zitate.slice(LADE_ZITATE.varrowmouth.length, LADE_ZITATE.varrowmouth.length + 3);
    if (z.some((x) => LADE_ECHOS.some((e) => e.t === x.t && e.ziel.includes('varrowmouth')))) vorn++;
  }
  assert.ok(vorn / n > 0.8, `Varrowmouth-Echo unter den ersten drei: ${vorn}/${n}`);
  // Kontext aus dem Spielstand trägt Flags und gesehene Gesprächsknoten
  const k = ladeKontext({ map: 'ds', flags: ['kapitel3_done', 'k3r_gott_gehoert'], seenNodes: ['bj_cw_darnell.k4s_thema1'] }, content);
  assert.ok(k.flags.has('k3r_gott_gehoert') && k.gesehen.has('bj_cw_darnell.k4s_thema1'));
});

test('Echos: die Quellen gibt es im Spiel', async () => {
  const { loadContent } = await import('./helpers.js');
  const c = loadContent();
  const alles = JSON.stringify(c);
  for (const e of LADE_ECHOS) {
    if (e.gesehen) { const [d, n] = e.gesehen.split('.'); assert.ok(c.dialogues[d]?.nodes?.[n], e.gesehen); }
    if (e.flag) assert.ok(alles.includes(`"${e.flag}"`) || alles.includes(e.flag.replace(/^won_/, '')), e.flag);
  }
});
