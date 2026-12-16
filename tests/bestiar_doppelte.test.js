// Seb 16.12.: „Bestiarium einiges doppelt und dreifach“. Eine Karte je Wesen, Fassungen darunter, nichts geht verloren.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { UiNotizbuch } from '../src/ui/UiNotizbuch.js';
import { setTestAnzeige } from '../src/core/Testmodus.js';
import { bestiarTitelHtml } from '../src/ui/BestiarTitel.js';
import { beastGruppenSchluessel, beastBeuteVereint } from '../src/core/Bestiar.js';
import dictEn from '../src/i18n/en/bestiarium.json' with { type: 'json' };
import { loadContent } from './helpers.js';

const content = loadContent();
const fakeUi = (state = new GameState(content)) => Object.assign(Object.create(UiNotizbuch.prototype), { state });
const alle = (fn) => { setTestAnzeige(() => true); try { return fn(); } finally { setTestAnzeige(null); } };

test('Bestiarium: keine zwei Karten für dasselbe Wesen (Notizbuch, Testmodus zeigt alle)', () => {
  const s = new GameState(content);
  s.testmodus = true;
  const ui = fakeUi(s);
  const ids = ui.knownBeasts();
  const schluessel = ids.map((id) => beastGruppenSchluessel(content.encounters[id].name));
  const doppelt = schluessel.filter((k, i) => schluessel.indexOf(k) !== i);
  assert.deepEqual([...new Set(doppelt)], []);
  const namen = ids.map((id) => content.encounters[id].name);
  assert.equal(new Set(namen).size, namen.length, 'gleicher Name auf zwei Karten');
  // jeder Gegner, der vorher eine Karte hatte, steckt weiter in genau einer Gruppe
  const inGruppen = ui.knownBeastGruppen().flat();
  assert.equal(new Set(inGruppen).size, inGruppen.length);
  assert.ok(inGruppen.length > ids.length + 100, `${inGruppen.length} Fassungen auf ${ids.length} Karten`);
  const html = ui.bestiaryHtml(ids);
  assert.equal((html.match(/<li data-beast=/g) ?? []).length, ids.length);
});

test('Bestiarium: Rivale mit neun Stufen = eine Karte, Siege und Beute aller Stufen zusammen', () => {
  const s = new GameState(content);
  const stufen = Object.keys(content.encounters).filter((id) => /^rivale_laterne_\d+$/.test(id));
  assert.ok(stufen.length >= 3);
  const [a, b, c] = stufen;
  s.bestiar = { [a]: { seen: true, wins: 1 }, [b]: { seen: true, wins: 1 }, [c]: { seen: true, wins: 0 } };
  const ui = fakeUi(s);
  const ids = ui.knownBeasts();
  assert.deepEqual(ids, [a]);
  assert.deepEqual(ui.knownBeastGruppen()[0], [a, b, c]);
  assert.equal(s.bestiarGruppenStufe([a, b, c]).wins, 2);
  const html = ui.bestiaryHtml(ids);
  assert.equal((html.match(/<li data-beast=/g) ?? []).length, 1);
  assert.match(html, /Fassungen/);
  assert.match(html, /2 Siege/);
});

test('Bestiarium: Fundorte, Beute und Schwächen aller Fassungen bleiben erhalten', () => {
  const s = new GameState(content);
  s.testmodus = true;
  const ui = fakeUi(s);
  for (const g of ui.knownBeastGruppen().filter((x) => x.length > 1)) {
    const html = ui.bestiaryHtml([g[0]]);
    for (const id of g) {
      const t = content.loot?.[id];
      for (const d of t?.drops ?? []) {
        const it = content.items[d.item];
        if (!it || d.item.startsWith('formel_') || it.hidden) continue;
        if (it.name && !html.includes(it.name.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`))) assert.fail(`${id}: Beute ${d.item} fehlt auf der Karte von ${g[0]}`);
      }
    }
  }
  const v = beastBeuteVereint([{ drops: [{ item: 'x', chance: 0.2 }], money: [2, 5] }, { drops: [{ item: 'x', chance: 0.6 }, { item: 'y', chance: 0.1 }], money: [10, 20], items: { z: 1 } }]);
  assert.deepEqual(v.drops.map((d) => [d.item, d.chance]), [['x', 0.6], ['y', 0.1]]);
  assert.deepEqual(v.money, [2, 20]);
  assert.ok(v.items.z);
});

test('Bestiarium: alte Spielstände (Einträge je Kampf-Id) bleiben gültig und werden nicht umgeschrieben', () => {
  const s = new GameState(content);
  s.loadBestiar({ bestiar: { hs_engel_1: { seen: true, wins: 1 }, hs2_engel_1: { seen: true, wins: 2 } } });
  assert.equal(s.bestiar.hs_engel_1.wins, 1);
  assert.equal(s.bestiar.hs2_engel_1.wins, 2);
  assert.deepEqual(Object.keys(s.serializeBestiar().bestiar).sort(), ['hs2_engel_1', 'hs_engel_1']);
  const ui = fakeUi(s);
  assert.equal(ui.knownBeasts().length, 1);
  assert.equal(s.bestiarGruppenStufe(ui.knownBeastGruppen()[0]).wins, 3);
});

test('Bestiarium Hauptmenü: eine Karte je Wesen, Großansicht kennt alle Fassungen', () => {
  const html = alle(() => bestiarTitelHtml(fakeUi(), []));
  const namen = [...html.matchAll(/<strong>([^<]*)<\/strong>/g)].map((m) => m[1]);
  assert.equal(new Set(namen).size, namen.length);
  assert.match(html, /data-ids="rivale_laterne_1 rivale_laterne_2/);
});

test('Bestiarium: neue Anzeigetexte haben eine englische Fassung', () => {
  for (const k of ['Fassungen', 'Fassung {0}', '{0} Fassungen', '{0}–{1} Leben']) assert.ok(dictEn[k], k);
});

test('Bestiarium Koop: „Kennt dich“ von P2 erscheint auf der zusammengefassten Karte', async () => {
  const { RUF } = await import('../src/core/Gewoehnung.js');
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 4, digestion: 0 };
  s.addP2();
  s.withPlayer(2, () => { s.pathway = { id: 'laterne', seq: 4, digestion: 0 }; });
  const skill = s.withPlayer(2, () => Object.keys(s.pathwaySkills())[0], { quiet: true });
  assert.ok(skill);
  s.bestiarBegegnet('hs_engel_1');
  for (let i = 0; i < RUF.wins; i++) s.bestiarSieg('hs2_engel_1');
  for (let i = 0; i < RUF.uses + 2; i++) s.bestiarZug('hs2_engel_1', skill);
  const ui = fakeUi(s);
  assert.deepEqual(ui.knownBeastGruppen(), [['hs_engel_1', 'hs2_engel_1']]);
  const html = ui.bestiaryHtml(ui.knownBeasts());
  assert.match(html, /Spieler 2: vorbereitet/);
});
