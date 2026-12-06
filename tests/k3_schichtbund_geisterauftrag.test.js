// Dunscar: Die Ankunft nimmt dich gleich in den Schichtbund auf (k3h_aufnahme_done, treffen_schichtbund).
// Dora darf danach den Auftrag „Der eigene Span“ nicht mehr starten: Agathes Abschluss ist dann ausgeblendet, der Auftrag
// bliebe bis zum nächsten Laden offen im Notizbuch stehen (Fehlerliste K2, docs/playtest/fehlerliste-absturz-spielstand.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent, talk } from './helpers.js';

const content = loadContent();

test('Nach der Ankunft in Dunscar startet Dora keinen Aufnahme-Auftrag mehr', () => {
  const s = new GameState(content);
  for (const f of ['kapitel2_done', 'k3_arrived', 'treffen_schichtbund', 'k3h_aufnahme_done']) s.flags.add(f);
  assert.throws(() => talk(s, 'tm_ds_kerbholz', [{ next: 'aufnahme' }]), /keine verfügbare Option/);
  assert.notEqual(s.quests.k3h_aufnahme, 'active');
});

test('Ohne Aufnahme (alter Weg) bleibt Doras Frage erreichbar', () => {
  const s = new GameState(content);
  s.flags.add('kapitel2_done');
  talk(s, 'tm_ds_kerbholz', [{ next: 'aufnahme' }]);
  assert.equal(s.quests.k3h_aufnahme, 'active');
});
