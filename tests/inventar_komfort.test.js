// Inventar-Komfort (2026-11-29): Sortieren, „neu“-Markierung, Bedarfs-Filter, Mehrfach-Verkauf mit Bestätigung.
// Preise und Ankaufsdeckel bleiben unangetastet: der Mehrfach-Verkauf läuft Stück für Stück über state.sell().
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { INV_SORTS, cleanInvNeu } from '../src/core/InvKomfort.js';
import { Ui } from '../src/ui/Ui.js';
import { UiHandel } from '../src/ui/UiHandel.js';
import { loadContent, uiSource } from './helpers.js';

const content = loadContent();
const MERCHANT = 'crane';

test('Sortierungen: Art, Neu, Wert, Gewicht, Name', () => {
  assert.deepEqual(INV_SORTS.map((o) => o.id), ['art', 'neu', 'wert', 'gewicht', 'name']);
  const s = new GameState(content);
  s.addItem('taschentuch', 1);
  s.addItem('glasauge', 3);
  s.addItem('leuchtmoos', 2);
  const ids = (mode) => s.sortInvItems(s.items(), mode).map((it) => it.id);
  assert.equal(ids('neu')[0], 'leuchtmoos', 'zuletzt bekommen steht oben');
  const wert = ids('wert');
  const v = (id) => s.invUnitValue(id) * s.itemCount(id);
  for (let i = 1; i < wert.length; i++) assert.ok(v(wert[i - 1]) >= v(wert[i]), 'Wert absteigend (ganzer Stapel)');
  const gw = ids('gewicht');
  const w = (id) => s.itemWeight(id) * s.itemCount(id);
  for (let i = 1; i < gw.length; i++) assert.ok(w(gw[i - 1]) >= w(gw[i]), 'Gewicht absteigend');
  const names = s.sortInvItems(s.items(), 'name').map((it) => it.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'de')));
  assert.equal(ids('art')[0], 'spazierstock', 'nach Art: Waffen zuerst');
});

test('„neu“: markiert bis zur Durchsicht, je Spieler, übersteht Speichern', () => {
  const s = new GameState(content);
  assert.equal(s.newItemCount(), 0, 'Startausrüstung ist nicht neu');
  s.addItem('glasauge');
  assert.ok(s.isItemNew('glasauge'));
  s.markItemsSeen();
  assert.ok(!s.isItemNew('glasauge'));
  s.addItem('glasauge');
  assert.ok(s.isItemNew('glasauge'), 'neuer Zugang desselben Stücks ist wieder neu');

  s.addP2();
  s.withPlayer(2, () => s.addItem('taschenspiegel'), { quiet: true });
  assert.ok(!s.isItemNew('taschenspiegel'), 'Spieler 1 hat es nicht');
  assert.ok(s.withPlayer(2, () => s.isItemNew('taschenspiegel'), { quiet: true }));
  s.withPlayer(2, () => s.markItemsSeen(), { quiet: true });
  assert.ok(s.isItemNew('glasauge'), 'Durchsicht von Spieler 2 lässt Spieler 1 unberührt');

  const data = JSON.parse(JSON.stringify(s.serialize()));
  const t = new GameState(content);
  t.load(data);
  assert.ok(t.isItemNew('glasauge'));
  assert.ok(!t.withPlayer(2, () => t.isItemNew('taschenspiegel'), { quiet: true }));
});

test('Alte Spielstände ohne invNeu laden sauber', () => {
  assert.deepEqual(cleanInvNeu(undefined), { n: 0, got: {}, seen: 0 });
  assert.deepEqual(cleanInvNeu({ n: 5, seen: 9, got: { a: 3, b: 7, c: 2 } }, { a: 1, c: 0 }), { n: 5, got: { a: 3 }, seen: 5 });
});

test('Bedarfs-Filter: benötigte Pfad-Zutaten erkennen, auch die des Partners', () => {
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 9, digestion: 0 };
  s.addItem('leuchtmoos');
  s.addItem('glasauge');
  assert.ok(s.invNeeded('leuchtmoos'));
  assert.ok(!s.invNeeded('glasauge'));
  s.addP2();
  s.withPlayer(2, () => { s.pathway = { id: 'laterne', seq: 9, digestion: 0 }; }, { quiet: true });
  s.pathway = null;
  assert.ok(s.invNeeded('leuchtmoos'), 'Spieler 2 braucht es');
});

test('verkaufWarnung zählt beim Mehrfach-Verkauf den ganzen Stapel', () => {
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 9, digestion: 0 };
  const need = s.pfadBedarf().get('leuchtmoos').need;
  s.addItem('leuchtmoos', need + 1);
  assert.equal(s.verkaufWarnung('leuchtmoos').length, 0, 'eins zu viel: Einzelverkauf ohne Warnung');
  assert.ok(s.verkaufWarnung('leuchtmoos', need + 1).length, 'alles weg: Warnung');
});

/** Ui-Händler ohne DOM: nur die Logik des Mehrfach-Verkaufs. */
function fakeUi(s) {
  const ui = Object.create(UiHandel.prototype);
  Object.assign(ui, {
    state: s, actor: 1, shop: { id: MERCHANT, mode: 'sell' }, opened: [],
    as(fn, n = this.actor) { return s.withPlayer(n, fn); },
    openShop(id, mode, fb = '') { this.shop = { id, mode }; this.opened.push(fb); },
    forgetScroll() {}, sfx() {},
  });
  return ui;
}

test('Mehrfach-Verkauf: erst Bestätigung, dann Stück für Stück zum normalen Preis', () => {
  const s = new GameState(content);
  s.addItem('glasauge', 3);
  s.addItem('taschentuch', 2);
  const expected = 3 * s.sellPrice('glasauge') + 2 * s.sellPrice('taschentuch');
  const ui = fakeUi(s);
  const sel = ui.sellSelection(MERCHANT);
  sel.ids.add('glasauge');
  sel.ids.add('taschentuch');
  const money = s.money;
  ui.sellSelected();
  assert.equal(s.itemCount('glasauge'), 3, 'ohne Bestätigung passiert nichts');
  ui.sellMultiAsk(true);
  assert.ok(ui.sellConfirmOpen());
  ui.sellSelected();
  assert.equal(s.itemCount('glasauge'), 0);
  assert.equal(s.itemCount('taschentuch'), 0);
  assert.equal(s.money - money, expected, 'genau die Einzelpreise, kein Aufschlag');
  assert.match(ui.opened.at(-1), /Verkauft: 5 Stück/);
  assert.ok(!ui.sellConfirmOpen());
});

test('Mehrfach-Verkauf: geführte Waffe bleibt, Auswahl je Spieler', () => {
  const s = new GameState(content);
  const ui = fakeUi(s);
  assert.equal(ui.sellCount('spazierstock'), s.itemCount('spazierstock') - (s.weapon === 'spazierstock' ? 1 : 0));
  ui.sellSelection(MERCHANT).ids.add('glasauge');
  ui.actor = 2;
  assert.equal(ui.sellSelection(MERCHANT).ids.size, 0, 'Spielerwechsel: neue Auswahl');
});

test('Oberfläche: Sortierknöpfe, Filterfeld mit Tastenschutz, Gamepad-Suche, EN-Texte', async () => {
  const src = uiSource();
  assert.match(src, /data-invsort/);
  assert.match(src, /data-invneed/);
  assert.match(src, /inv-search/);
  const ui = { modal: 'notebook', tab: 'items', notebookTabs: [{ id: 'case_01' }], renderNotebook() {} };
  Ui.prototype.onKey.call(ui, { key: '1', target: { tagName: 'INPUT', type: 'search' }, preventDefault() {}, stopPropagation() {} });
  assert.equal(ui.tab, 'items', 'Tippen im Filterfeld darf keinen Notizbuchreiter wechseln');
  assert.match(src, /querySelector\('\.inv-search'\)/, 'Gamepad X öffnet die Bildschirmtastatur fürs Filterfeld');
  assert.match(src, /sellConfirmOpen\(\)\) \{ if \(confirm\) this\.sellSelected\(\)/, 'E bestätigt, Esc geht zurück');
  assert.ok(!/class="tab[^"]*" data-invsort/.test(src), 'keine .tab-Knöpfe: das Gamepad überspringt Reiter');
  const { readFileSync } = await import('node:fs');
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/inventar_komfort.json', import.meta.url), 'utf8'));
  for (const k of ['Sortieren:', 'Auswahl verkaufen', 'Wirklich verkaufen?', 'Ja, verkaufen', 'Trotzdem verkaufen', '★ benötigt', 'nicht benötigt', 'Verkauft: {0} Stück für {1} Schilling.']) assert.ok(en[k], k);
});
