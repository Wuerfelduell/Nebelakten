// Logikfehler K1–K3 (Seb 07.12.: alle Empfehlungen aus dem A/B-Doc): 1B 2A 3B 4A 5B 6A 7A 8B 9B 10A 11B.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lookup, setDict } from '../src/core/I18n.js';
import { zeitungEcho } from '../src/data/zeitungEcho.js';
const UEBERGAENGE = readFileSync(new URL('../src/data/uebergaenge.js', import.meta.url), 'utf8');

const lies = (p) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8'));
const alle = (o, a = []) => { if (typeof o === 'string') a.push(o); else if (o && typeof o === 'object') for (const v of Object.values(o)) alle(v, a); return a; };
const dir = new URL('../src/i18n/en/', import.meta.url);
const dict = {};
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) Object.assign(dict, JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
setDict(dict);

const greta = lies('dialogues/ashgrove.json').greta.nodes;
const wx = lies('wexmoor.json');
const epiloge = lies('packs/k1_finale/epiloge.json');
const c9 = lies('case_09.json').endings;

test('1B: Greta nennt Elias von Anfang an ihren Bruder und dankt nach der Rettung', () => {
  assert.match(greta.start.text, /Er ist mein Bruder/);
  assert.match(greta.erzaehlt.text, /Er ist mein Bruder/);
  assert.doesNotMatch(greta.watch.text, /Meinem Bruder/);
  const dank = greta.after.texte.find((v) => v.requires_flags?.includes('elias_rescued'));
  assert.match(dank.text, /Für meinen Bruder/);
  assert.equal(dank.frueher, false, 'Dank nur beim ersten Besuch');
});

test('2A: Anselms Kassenbuch spricht ihn frei, nur zu spät', () => {
  assert.match(lies('case_02.json').endings.c2_anselm.text, /Es spricht ihn frei\. Da ist es zu spät/);
  const ebba = alle(lies('dialogues/ebba.json')).join('\n');
  assert.doesNotMatch(ebba, /bewies verkaufte Grabbeigaben/);
});

test('3B: Marlowes Abschriften der vier Briefe kommen auf jedem K1-Weg an', () => {
  const hat = (end) => [c9[end].text, ...epiloge.filter((e) => e.ending === end).map((e) => e.text)].some((t) => /Abschriften/.test(t));
  for (const end of ['c9_perfect', 'c9_good', 'c9_early', 'c9_vey']) assert.ok(hat(end), end);
  const fahrt = UEBERGAENGE;
  assert.match(fahrt, /Marlowes Abschriften von Starlings Briefen/);
});

test('4A: Kein Frühzug mehr nach dem Steckbrief „bis Mittag“, sondern der Nachtzug', () => {
  const k1 = alle([epiloge, c9, lies('items.json')]).join('\n');
  assert.doesNotMatch(k1, /Frühzug|Der Zug fährt im Morgengrauen/);
  assert.match(k1, /Nachtzug/);
});

test('5B: Verhafteter Kit wartet trotzdem und greift die Zelle auf', () => {
  for (const end of ['c9_perfect', 'c9_good']) {
    const teile = epiloge.filter((e) => e.ending === end && /Güterbahnhof/.test(e.title));
    const zelle = teile.find((e) => e.requires_flags.includes('kit_arrested'));
    const frei = teile.find((e) => e.hide_if_flags.includes('kit_arrested'));
    assert.match(zelle.text, /Zwei Wochen Zelle/, end);
    assert.doesNotMatch(frei.text, /Zelle/, end);
  }
});

test('6A–9B: Wexmoor sinkt nur bis vor dreißig Jahren, Meer-Ende kehrt zurück, L. erklärt, Vey zweimal da', () => {
  const t = alle(wx).join('\n');
  assert.doesNotMatch(t, /sinkt trotzdem jedes Jahr|Wexmoor steht auf Torf und sinkt|Darum sinkt Wexmoor\./);
  assert.match(wx.case.endings.k2_meer.chapter.text, /Drei Wochen später legt Kits Kahn nachts am Torfstich an/);
  assert.match(t, /L\. für Leuchtfeuer\. Ein Name, den man nicht verliert\./);
  assert.doesNotMatch(UEBERGAENGE, /dem Starling Bericht erstattet/);
  assert.match(t, /Vor zwei Jahren war ich schon einmal hier, eine Nacht lang.*Diesmal bin ich geblieben/);
});

test('10A: Jedes K2-Ende bekommt seine eigene Zeitung', () => {
  const z = zeitungEcho();
  const dunkel = z.find((m) => m.id === 'ze_boss_leuchtfeuer');
  // Prüfung NY: die Meldung wartet auf Brandts Wahl (Sieg kommt vorher). Codex PP S1 (21.12.): „dunkel“ nur beim Moor-Ende,
  // beim Ende rein brennt der Turm mit Öl weiter (Hale) und bekommt eine eigene Meldung
  assert.deepEqual(dunkel.requires_flags, ['won_leuchtfeuer', 'k2_end_moor']);
  assert.ok(z.find((m) => m.id === 'ze_k2_rein').requires_flags.includes('k2_end_rein'));
  assert.ok(z.find((m) => m.id === 'ze_k2_lichtmeister').requires_flags.includes('k2_end_lichtmeister'));
  assert.ok(z.find((m) => m.id === 'ze_k2_meer').requires_flags.includes('k2_end_meer'));
});

test('11B: Pfiff kennt zwei Besuche Starlings', () => {
  const t = alle(lies('packs/k3_akte/dialogues.json')).join('\n');
  assert.match(t, /vor Wochen schon einmal hier, und vor ein paar Tagen wieder/);
});

test('EN: alle geänderten Absätze sind übersetzt', () => {
  const neu = JSON.parse(readFileSync(new URL('logikfehler_0712.json', dir), 'utf8'));
  for (const de of Object.keys(neu)) assert.ok(lookup(de), de.slice(0, 50));
  assert.match(lookup(wx.case.endings.k2_meer.chapter.text) ?? '', /Three weeks later/);
  assert.match(lookup(greta.start.text) ?? '', /He's my brother/);
});
