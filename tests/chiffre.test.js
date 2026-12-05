// Minispiel Geheimschrift (data/chiffren.js, core/Chiffre.js, ui/ChiffreUi.js).
import { worldSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { CHIFFREN, CHIFFRE_FLAG, chiffrenWoerterbuch } from '../src/data/chiffren.js';
import { verschluesseln, entziffern, neueChiffre, drehen, ringWaehlen, geloest, ringe } from '../src/core/Chiffre.js';
import { chiffreHtml, chiffreKey, lohnHtml } from '../src/ui/ChiffreUi.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('Chiffre: verschlüsseln und zurückdrehen, Satzzeichen bleiben, Ringe wechseln je Buchstabe', () => {
  assert.equal(verschluesseln('ABC XYZ.', [3]), 'DEF ABC.');
  assert.equal(entziffern('DEF ABC.', [3]), 'ABC XYZ.');
  assert.equal(verschluesseln('AA A', [1, 2]), 'BC B'); // Leerzeichen zählt nicht als Buchstabe
  assert.deepEqual(ringe('AB C', 2), [0, 1, -1, 0]);
});

test('Chiffre: Daten sind lösbar, Klartext nur A–Z, Schlüssel nie 0, Ringe 1 bis 3', () => {
  const ids = new Set();
  for (const c of CHIFFREN) {
    assert.ok(!ids.has(c.id), c.id); ids.add(c.id);
    assert.ok(c.schluessel.length >= 1 && c.schluessel.length <= 3, c.id);
    for (const k of c.schluessel) assert.ok(Number.isInteger(k) && k > 0 && k < 26, `${c.id}: ${k}`);
    for (const t of c.klar) {
      assert.match(t, /^[A-Z .,']+$/, `${c.id}: nur Großbuchstaben ohne Umlaute`);
      assert.notEqual(verschluesseln(t, c.schluessel), t);
    }
    for (const lang of ['de', 'en']) {
      const r = neueChiffre(c, lang);
      assert.equal(geloest(r), false);
      // Jeden Ring auf seinen Schlüssel drehen, wie ein Spieler mit ← →
      for (let i = 0; i < c.schluessel.length; i++) { r.ring = i; for (let n = 0; n < c.schluessel[i]; n++) drehen(r, 1); }
      assert.equal(geloest(r), true, `${c.id} ${lang}`);
    }
  }
});

test('Chiffre: Zettel liegen auf echten Karten an freien Bodenstellen, Funde sind vorhandene Gegenstände in kleiner Höhe', () => {
  for (const c of CHIFFREN) {
    for (const id of c.karten) {
      const m = content.maps[id];
      assert.ok(m, id);
      const it = m.interactables.filter((x) => x.kind === 'chiffre' && x.chiffre === c.id);
      assert.equal(it.length, 1, `${id}: genau ein Zettel`);
      const [x, y] = it[0].tile;
      const others = [...m.interactables, ...(m.npcs ?? []), ...(m.roamers ?? [])].filter((o) => o !== it[0] && Array.isArray(o.tile));
      assert.ok(!others.some((o) => o.tile[0] === x && o.tile[1] === y), `${id}: Feld besetzt`);
      assert.ok(!/[#IRWDBTCQ~|]/.test(m.rows[y][x]), `${id}: kein Boden (${m.rows[y][x]})`);
    }
    for (const id of Object.keys(c.lohn.items)) assert.ok(content.items[id], `${c.id}: ${id}`);
    assert.ok(Object.values(c.lohn.items).every((n) => n === 1), c.id);
    assert.ok(c.lohn.geld > 0 && c.lohn.geld <= 1000, c.id);
  }
});

test('Chiffre: Fund genau einmal, an den Spieler, der den Zettel aufhebt', () => {
  const s = new GameState(content);
  const c = CHIFFREN[0];
  const geld = s.money;
  const r = s.chiffreLohn(c.id);
  assert.equal(r.first, true);
  assert.ok(s.flags.has(CHIFFRE_FLAG(c.id)));
  assert.ok(s.money > geld);
  for (const [id, n] of Object.entries(c.lohn.items)) assert.equal(s.itemCount(id), n);
  const danach = s.money;
  assert.equal(s.chiffreLohn(c.id).first, false);
  assert.equal(s.money, danach);
  assert.equal(s.chiffrenStand().geloest, 1);
});

test('Chiffre: Fenster mit Ringen, Knöpfen für Touch, Überspringen und unübersetzten Buchstaben', () => {
  const def = CHIFFREN.find((c) => c.schluessel.length === 2);
  const c = neueChiffre(def, 'de');
  const html = chiffreHtml(def, c);
  assert.equal((html.match(/class="ch-ring /g) ?? []).length, 2);
  assert.equal((html.match(/data-dir="-1"/g) ?? []).length, 2);
  assert.match(html, /data-act="skip"/);
  assert.match(html, /data-act="pruefen"/);
  assert.match(html, /ch-geheim" data-no-tr/);
  assert.match(html, /ch-klar" data-no-tr/);
  assert.match(lohnHtml({ item: (id) => content.items[id] }, def.lohn), /Tonikum|Schilling/);
});

test('Chiffre: Tasten drehen, wählen Ring, prüfen und überspringen', () => {
  const def = CHIFFREN.find((c) => c.schluessel.length === 2);
  const opened = [];
  const ui = { chiffre: { def, c: neueChiffre(def, 'de'), wer: 1 }, open: (kind, html) => { opened.push(kind); return { querySelectorAll: () => [], querySelector: () => ({}) }; }, sfx() {}, close() {}, showMessage: (t) => opened.push(t), state: new GameState(content) };
  assert.equal(chiffreKey(ui, 'arrowright'), true);
  assert.equal(ui.chiffre.c.drehung[0], 1);
  chiffreKey(ui, 'arrowdown');
  assert.equal(ui.chiffre.c.ring, 1);
  chiffreKey(ui, 'arrowleft');
  assert.equal(ui.chiffre.c.drehung[1], 25);
  chiffreKey(ui, 'e'); // falsch: bleibt offen
  assert.ok(ui.chiffre);
  assert.equal(chiffreKey(ui, 'q'), false);
  chiffreKey(ui, 'u'); // Überspringen gibt denselben Fund
  assert.equal(ui.chiffre, null);
  assert.ok(ui.state.chiffreGeloest(def.id));
  ringWaehlen({ ring: 0, drehung: [0, 0, 0] }, -1);
});

test('Chiffre: englisches Wörterbuch ist aktuell und Oberfläche ist angeschlossen', () => {
  assert.deepEqual(JSON.parse(read('src/i18n/en/chiffren.json')), chiffrenWoerterbuch());
  assert.match(worldSource(), /case 'chiffre':/);
  assert.match(read('src/ui/Ui.js'), /this\.modal === 'chiffre'\) handled = chiffreKey/);
  assert.match(read('src/ui/MenuPad.js'), /h\.modal === 'chiffre'/);
});
