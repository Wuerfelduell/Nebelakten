// Neue-Spieler-Prüfung 06.12.: „Werde stärker: Sequenz N“ (Kapitel 1–3, vor allem das Verdauungs-Tor in Kapitel 3) zeigte im
// Wegweiser auf „Notizbuch → Pfad: Was du für den Aufstieg brauchst“, den Abschnitt gab es aber erst ab Calderwick. Im
// Auftrag-Reiter stand nur ein leeres „➤“, und Marlowes Telegramm sagte „Im Moment liegt nichts an“.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { advice, aktuellesZiel } from '../src/core/Guide.js';
import { aufstiegHinweise } from '../src/data/aufstiegHinweise.js';
import { lookup, setDict } from '../src/core/I18n.js';
import { loadContent } from './helpers.js';

const content = loadContent();

function k3(seq = 6, digestion = 40) {
  const s = new GameState(content);
  for (const f of ['k2_arrived', 'k3_arrived']) s.flags.add(f);
  s.pathway = { id: 'laterne', seq, digestion };
  s.map = 'ds_speisewagen';
  s.startQuest('k3_rache');
  return s;
}

test('Kapitel 3: Wegweiser zeigt aufs Notizbuch, und dort steht etwas (Verdauung zuerst, Kessel in Dunscar)', () => {
  const s = k3();
  assert.match(aktuellesZiel(s).notebook, /Was du für den Aufstieg brauchst/);
  const h = aufstiegHinweise(s);
  assert.deepEqual(h.map((b) => b.seq), [5, 4]);
  assert.equal(h[0].titel, 'Sequenz 5', 'keine Namen künftiger Sequenzen');
  assert.match(h[0].zeilen[0].text, /^Jetzigen Trank ganz verdauen \(40 von 100 %\)$/);
  assert.equal(h[0].zeilen[0].ok, false);
  assert.ok(!h[1].zeilen.some((z) => /verdauen/.test(z.text)), 'Verdauung nur bei der nächsten Sequenz');
  const kessel = h[0].zeilen.find((z) => z.text === 'Brauen am Braukessel');
  assert.match(kessel.wo, /Dunscar/);
  for (const b of h) for (const z of b.zeilen) {
    assert.ok(z.ok || z.wo, `${z.text}: sagt, wo`);
    assert.doesNotMatch(z.wo ?? '', /Witwenterrasse|Pfadvierteln|Gildenkrämer im/, `${z.text}: kein Calderwick vor Kapitel 4`);
  }
});

test('Kapitel 1 und 2: Kessel der eigenen Stadt, keine Calderwick-Orte', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 8, digestion: 100 };
  let h = aufstiegHinweise(s);
  assert.equal(h[0].zeilen[0].ok, true);
  assert.match(h[0].zeilen.find((z) => z.text === 'Brauen am Braukessel').wo, /Nachtmarkt/);
  assert.ok(h.flatMap((b) => b.zeilen).every((z) => !/Pfadviertel|Witwenterrasse/.test(z.wo ?? '')));
  s.flags.add('k2_arrived');
  h = aufstiegHinweise(s);
  assert.match(h[0].zeilen.find((z) => z.text === 'Brauen am Braukessel').wo, /Wexmoor/);
});

test('Marlowe sagt beim Sequenz-Schritt, woran es hängt (Verdauung), ohne Ort und ohne Starling-Spur', () => {
  const zeilen = advice(k3(6, 40), 'marlowe');
  assert.match(zeilen[0], /Werde stärker: Sequenz 5/);
  assert.match(zeilen[0], /40 von 100 %/);
  assert.match(zeilen[0], /Notizbuch unter Pfad/);
  assert.ok(!zeilen.some((z) => /Im Moment liegt nichts an/.test(z)));
  assert.match(advice(k3(6, 100), 'marlowe')[0], /Dein Trank ist verdaut/);
  // Seq 5: Verdauung mit Nachkommastellen, nie „100“ vor dem Ziel
  assert.match(advice(k3(5, 0.35), 'marlowe')[0], /bei 0\.35 von 100 %/);
  assert.match(advice(k3(5, 99.99), 'marlowe')[0], /bei 99\.9 von 100 %/);
});

test('Englisch: neue Zeilen sind übersetzt', () => {
  const dict = {};
  for (const f of fs.readdirSync('src/i18n/en').filter((x) => x.endsWith('.json'))) Object.assign(dict, JSON.parse(fs.readFileSync(`src/i18n/en/${f}`, 'utf8')));
  setDict(dict);
  try {
    const s = k3();
    for (const b of aufstiegHinweise(s)) for (const z of [b.titel, ...b.zeilen.flatMap((x) => [x.text, x.wo].filter(Boolean))]) {
      if (/^Formel:|×|\(\d+\/\d+\)$|^Händler: |^Beute: (?!Elitegegner)|^Ritual/.test(z)) continue; // Gegenstände, Händler- und Beutelisten: wie in Calderwick
      assert.notEqual(lookup(z), null, z);
    }
    for (const satz of ['Erst muss dein jetziger Trank ganz verdaut sein, gerade bist du bei 40 von 100 %.', 'Dein Trank ist verdaut.',
      'Jetzt brauchst du den nächsten: Formel, Zutaten, Kessel, und wo eins verlangt ist, das Ritual.', 'Was ihn verdaut und was du sonst brauchst, steht in deinem Notizbuch unter Pfad.']) {
      assert.notEqual(lookup(satz), null, satz);
    }
  } finally { setDict({}); }
});

test('HUD: auch beim ungefähren „Genauer umsehen“ steht dabei, dass nur die Geistsicht die Spur zeigt (Fall 3, Zellengitter)', async () => {
  const { UiHud } = await import('../src/ui/UiHud.js');
  const s = new GameState(content);
  s.map = 'revier';
  for (const f of ['briefed_01', 'case_01_closed', 'case_02_closed']) s.flags.add(f);
  s.quests.case_01 = 'done';
  s.quests.case_02 = 'done';
  delete s.quests.arrival;
  s.startQuest('case_03');
  s.tracked = 'case_03';
  s.addClue('fenwick_fibres');
  const t = aktuellesZiel(s);
  assert.equal(t.vague, true);
  assert.equal(t.exact?.hidden, true);
  const text = UiHud.prototype.goalText.call({ state: s }, t);
  assert.equal(text, 'Genauer umsehen (Geistsicht, Q) · hier');
  assert.doesNotMatch(text, /Gitter/, 'der Fleck bleibt geheim');
});
