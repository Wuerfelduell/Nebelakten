import test from 'node:test';
import assert from 'node:assert/strict';
import { Ui } from '../src/ui/Ui.js';

test('Der feste Hinweis braucht nur eine DOM-Suche und wechselt die Sichtbarkeit nur bei Bedarf', () => {
  const ui = Object.create(Ui.prototype);
  let suchen = 0, schreibzugriffe = 0, inhalt = 0, hidden = true;
  const el = {
    dataset: {},
    set innerHTML(html) { inhalt++; this.html = html; },
    classList: {
      toggle(klasse, wert) {
        assert.equal(klasse, 'hidden');
        if (hidden !== wert) schreibzugriffe++;
        hidden = wert;
      },
      add() { hidden = true; schreibzugriffe++; },
      remove() { hidden = false; schreibzugriffe++; },
    },
  };
  ui.$ = sel => { assert.equal(sel, '.prompt:not(.prompt2)'); suchen++; return el; };
  ui.state = {};
  for (let i = 0; i < 60; i++) ui.setPrompt(null);
  assert.equal(schreibzugriffe, 0);
  for (let i = 0; i < 60; i++) ui.setPrompt('Sprechen', 'E', 'npc');
  assert.equal(hidden, false);
  assert.match(el.html, /Sprechen/);
  assert.equal(inhalt, 1);
  ui.modal = 'pause';
  ui.setPrompt('Sprechen', 'E', 'npc');
  assert.equal(hidden, true);
  ui.modal = null;
  ui.setPrompt('Sprechen', 'E', 'npc');
  assert.equal(hidden, false);
  assert.equal(inhalt, 1);
  ui.setPrompt('Sprechen', 'Q', 'npc');
  assert.equal(el.dataset.key, 'Q');
  assert.equal(inhalt, 2);
  ui.setPrompt(null);
  assert.equal(hidden, true);
  assert.equal(schreibzugriffe, 4);
  assert.equal(suchen, 1);
});
