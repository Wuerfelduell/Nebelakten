import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { wireSounds, worldSound, pfadSkillKlaenge } from '../src/core/sounds.js';
import { titleKey } from '../src/ui/TitleMenu.js';
import { UiKampf } from '../src/ui/UiKampf.js';
import { Ui } from '../src/ui/Ui.js';

function wired() {
  const events = new Map(), dom = new Map(), played = [];
  const state = { on: (id, fn) => events.set(id, fn) };
  wireSounds(state, { play: (id, opts) => played.push({ id, opts }) }, { addEventListener: (id, fn) => dom.set(id, fn) });
  return { events, dom, played };
}
const ids = (f) => f.played.map((s) => s.id);

test('Inventargebrauch klingt erst nach Verbrauch; abgelehnte Aktionen klingen als Fehler', () => {
  const f = wired();
  const item = { name: 'Fenwicks Tonikum', kind: 'consumable', heal: 25 };
  let count = 1;
  const state = {
    item: () => item, itemCount: () => count, hp: 100, maxHp: 100,
    kahnFoodHelps: () => false, removeItem: () => count--,
    applyConsumable: () => ['+25 Leben'], kahnItemBonus: () => [],
    emit: (ev, data) => f.events.get(ev)?.(data),
    sfx: (id) => f.events.get('sfx')({ id }),
  };
  assert.equal(GameState.prototype.useItem.call(state, 'tonikum'), 'Du bist unverletzt.');
  assert.equal(count, 1);
  assert.deepEqual(ids(f), ['ui_fehler']);
  f.played.length = 0;
  state.hp = 50;
  assert.equal(GameState.prototype.useItem.call(state, 'tonikum'), 'Fenwicks Tonikum: +25 Leben');
  assert.equal(count, 0);
  assert.deepEqual(ids(f), ['trank']);
  f.played.length = 0;
  assert.equal(GameState.prototype.useItem.call(state, 'tonikum'), null);
  assert.deepEqual(ids(f), ['ui_fehler']);
  assert.equal(worldSound('use', { id: 'verband', item }), 'verband');
  assert.equal(worldSound('use', { id: 'riechsalz', item: { composure: 40 } }), 'nerven');
});

test('Enter im Hauptmenü spielt denselben einzelnen Klick wie die Maus', () => {
  const f = wired();
  const button = { matches: () => false, click: () => f.dom.get('click')({ target: { closest: () => button } }) };
  const ui = { layer: { querySelectorAll: () => [button] }, titleSel: 0, sfx: (id) => f.played.push({ id }) };
  assert.equal(titleKey(ui, 'enter'), true);
  assert.deepEqual(ids(f), ['ui_klick']);
  button.disabled = true;
  f.played.length = 0;
  f.dom.get('click')({ target: { closest: () => button } });
  assert.deepEqual(ids(f), []);
});

test('Hover innerhalb desselben Knopfes wiederholt den Ton nicht; Touch bleibt still', () => {
  const f = wired();
  const child = {};
  const button = { contains: (node) => node === child };
  const event = { pointerType: 'mouse', target: { closest: () => button }, relatedTarget: null };
  f.dom.get('pointerover')(event);
  f.dom.get('pointerover')({ ...event, relatedTarget: child });
  f.dom.get('pointerover')({ ...event, pointerType: 'touch' });
  assert.deepEqual(ids(f), ['ui_hover']);
});

test('Explizite Lautstärke 0 bleibt auf dem Weg von state.sfx zu Audio.play erhalten', () => {
  const f = wired();
  f.events.get('sfx')({ id: 'ui_klick', volume: 0 });
  assert.equal(f.played[0].opts.volume, 0);
});

test('Kampfmenü meldet Öffnen, Zurück, Bestätigen und gesperrte Aktionen', () => {
  const played = [], menus = [], chosen = [];
  const ui = {
    combatMenuOpen: { entries: [{ sub: 'skills' }, { back: true }, { act: { type: 'skill', id: 'attack' } }, { disabled: true, act: { type: 'skill' } }] },
    combatScene: { combat: {}, choose: (act) => chosen.push(act) },
    sfx: (id) => played.push(id), combatMenu: (sub) => menus.push(sub),
  };
  for (let i = 0; i < 4; i++) UiKampf.prototype.combatPick.call(ui, i);
  assert.deepEqual(played, ['ui_oeffnen', 'ui_schliessen', 'ui_bestaetigen', 'ui_fehler']);
  assert.deepEqual(menus, ['skills', 'main']);
  assert.deepEqual(chosen, [{ type: 'skill', id: 'attack' }]);
  ui.combatScene.combat.rules = { potionOnly: true };
  UiKampf.prototype.combatPick.call(ui, 3);
  assert.equal(played.at(-1), 's4ke_angriff_verboten');
});

test('Speichermarke meldet Erfolg und Fehler ohne doppelten Ton beim Wiederherstellen', () => {
  const played = [];
  const el = { classList: { toggle() {}, remove() {}, add() {} }, offsetWidth: 0 };
  const ui = { root: { querySelector: () => el }, sfx: (id) => played.push(id) };
  try {
    Ui.prototype.saveMark.call(ui, 'ok');
    Ui.prototype.saveMark.call(ui, 'ok');
    Ui.prototype.saveMark.call(ui, 'fail');
    Ui.prototype.saveMark.call(ui, 'fail');
    Ui.prototype.saveMark.call(ui, 'ok');
    assert.deepEqual(played, ['ui_speichern', 'ui_fehler', 'ui_speichern']);
  } finally { clearTimeout(ui.saveMarkTimer); }
});

test('Schutz und Nerven ohne Pfad bekommen einen Klang, Heilung bleibt bei ihrem Trefferklang', () => {
  assert.deepEqual(pfadSkillKlaenge({ hits: 0, shield: 10 }), ['buff']);
  assert.deepEqual(pfadSkillKlaenge({ hits: 0, nerves_gain: 10 }), ['nerven']);
  assert.deepEqual(pfadSkillKlaenge({ hits: 0, heal: 10 }), []);
  assert.deepEqual(pfadSkillKlaenge({ hits: 0, composure: 10 }), []); // Kosten sind keine Wirkung.
});

test('Neuer Zielwechselklang liegt in beiden Formaten vor; Generator und Manifest stimmen überein', () => {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const manifest = JSON.parse(read('public/audio/manifest-sfx.json'));
  assert.equal(manifest.sounds.ui_ziel.volume, .28);
  for (const format of manifest.formats) assert.ok(existsSync(new URL(`../public/${manifest.base}ui_ziel.${format}`, import.meta.url)));
  const gen = read('tools/audio/sfx/generate_sfx2.py');
  const sfx2 = JSON.parse(read('public/audio/manifest-sfx2.json'));
  for (const id of ['ui_fest_banner', 'ui_ende_hell', 'beziehung_hoch', 'beziehung_runter', 'koop_beitritt', 'koop_rufen_zu_zweit']) {
    const line = gen.split('\n').find((l) => l.startsWith(`add('${id}',`));
    assert.equal(Number(line.match(/volume=([\d.]+)/)[1]), sfx2.sounds[id].volume, id);
  }
});
