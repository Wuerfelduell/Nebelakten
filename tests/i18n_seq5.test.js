// Englisch für Seq-5-Prüfungen, Seq-6-Proben, Braukessel und Zirkel-Versteigerung (src/i18n/en/seq5_rituale.json).
// Die Meldungen werden zur Laufzeit zusammengesetzt (Name der Prüfung, Text, Strafe): Rahmen in core/I18n.js (FRAMES).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lookup, setDict } from '../src/core/I18n.js';
import { loadContent } from './helpers.js';
import { GameState } from '../src/core/GameState.js';

const dict = {};
for (const f of fs.readdirSync('src/i18n/en').filter((x) => x.endsWith('.json'))) Object.assign(dict, JSON.parse(fs.readFileSync(`src/i18n/en/${f}`, 'utf8')));

test('Seq-5-Meldungen: Fehlschlag, Erfolg und Namen werden ganz übersetzt', () => {
  setDict(dict);
  assert.equal(lookup('Die Laternenbestie: misslungen. Die Bestie steht noch. (−10 % Verdauung, +10 Unruhe. Du kannst es noch einmal versuchen.)'),
    'The Lantern Beast: failed. The beast is still standing. (−10 % digestion, +10 unrest. You can try again.)');
  assert.equal(lookup('Die Kampfprüfung: bestanden. 5 Siege in 7 Runden, verwundet und ungeheilt. Das Ritual kann vollzogen werden (Pfad-Tab).'),
    'The Combat Trial: passed. 5 victories in 7 rounds, wounded and unhealed. The ritual can be performed (Pathway tab).');
  assert.equal(lookup('Gesicht genommen: Unbekannte Person'), 'Face taken: Unbekannte Person');
  assert.match(lookup('Die Fadenprobe: misslungen. Der Knoten hält nicht. Das Netz reißt. Richtig wäre gewesen: Der Brief ist gefälscht. (−10 Nerven, +5 Unruhe.) Du kannst es gleich noch einmal versuchen, die Probe fällt dann anders aus.'), /^The Thread Trial: failed\. .*The letter is forged\./);
  assert.equal(lookup('Du hast nichts davon dabei. Rusk zuckt die Schultern.'), "You don't have any of it with you. Rusk shrugs.");
});

test('Alle Schritte und Hinweise der zehn Seq-5-Prüfungen haben Englisch', () => {
  setDict(dict);
  const content = loadContent();
  for (const pid of Object.keys(content.pathways)) {
    const s = new GameState(content);
    s.pathway = { id: pid, seq: 6, digestion: 100 };
    const k = s.seq5Kind();
    for (const t of [s.seq5Name(k), s.seq5Hint(k), ...s.seq5Steps().map((x) => x.text)]) assert.notEqual(lookup(t), null, `${pid}: ${t}`);
  }
});

test('Laufende Zeit- oder Diebstahlprüfung lässt sich abbrechen (kein Absturz)', () => {
  const content = loadContent();
  const s = new GameState(content);
  s.pathway = { id: 'sq_uhr', seq: 6, digestion: 100 };
  s.addItem('uhr_taschen');
  assert.equal(s.startUhr().ok, true);
  assert.equal(s.seq5Cancel().ok, true);
});
