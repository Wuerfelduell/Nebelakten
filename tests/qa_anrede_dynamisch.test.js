import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { AUFSICHT } from '../src/core/Aufsicht.js';
import { lookup, setDict } from '../src/core/I18n.js';
import { RUNDEN } from '../src/data/lagerfeuer.js';
import { slSchenkeFuer } from '../src/data/stadtLeben.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const en = name => JSON.parse(readFileSync(new URL(`../src/i18n/en/${name}.json`, import.meta.url), 'utf8'));
setDict(Object.assign({}, ...['system_texte', 'beziehungen', 'lagerfeuer', 'stadt_leben'].map(en)));

function pruefe(text, de, englisch) {
  assert.match(text, de);
  const uebersetzung = lookup(text);
  assert.match(uebersetzung ?? '', englisch);
  assert.doesNotMatch(uebersetzung, /\{[^}]*\}/);
}

test('Bahnaufsicht und Revier-Ausgaben duzen auch in Meldungen mit eingesetztem Gegenstandsnamen', () => {
  const s = new GameState(content);
  s.honor = 36;
  s.quests.case_01 = 'done';
  pruefe(AUFSICHT.text, /Komm mit\./, /Come along/);
  pruefe(s.borrowArtifact('richterhammer').text, /Unterschreib hier/, /Sign here/);
  pruefe(s.takeRevierPotion('faden').text, /will dich nicht vom Pflaster/, /scrape you off the pavement/);
});

test('Geschenke ohne eigene Textvorlage duzen bei Ablehnung und Dank', () => {
  const s = new GameState({ ...content, relations: { ...content.relations, texte: {}, figuren: { holt: { mag_arten: ['trophy'] } } } });
  const dinge = Object.keys(content.items);
  for (const [fit, de, englisch] of [
    ['nein', /Behalt das\./, /Keep it/], ['mag', /vergesse ich dir nicht/, /won't forget/],
  ]) {
    const id = dinge.find(item => s.giftFit('holt', item) === fit && content.items[item].kind !== 'key');
    assert.ok(id);
    s.addItem(id);
    const geschenk = s.giveGift('holt', id);
    assert.equal(geschenk.fit, fit);
    pruefe(geschenk.text, de, englisch);
  }
});

test('Tam spricht am Feuer Einzelne und Gruppen passend an, die Schenkengäste duzen sich', () => {
  const s = new GameState(content);
  const zeilen = (id, koop) => s.feuerZeilen(RUNDEN.find(r => r.id === id).zeilen, koop).map(z => z.text);
  s.endings.varrowmouth = 'k6_ende_uebergeben';
  pruefe(zeilen('k7_ende', false).find(t => t.includes('Nell trägt')), /Sprich mit ihr, bevor du für sie sprichst/, /Talk to her before you talk for her/);
  s.endings.varrowmouth = 'k6_ende_teilen';
  pruefe(zeilen('k7_ende', false).find(t => t.includes('selben Ruder')), /Wechselt euch ab/, /Take turns/);
  pruefe(zeilen('k7_koop', true).at(-1), /glaubt mir/, /believe me/);
  pruefe(slSchenkeFuer('briarholt', 'abend').normal.find(t => t.includes('man hört uns')), /Sprich leiser/, /Speak more quietly/);
});
