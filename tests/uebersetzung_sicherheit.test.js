import { test } from 'node:test';
import assert from 'node:assert/strict';

test('Lokale Übersetzungen bleiben Text im Gastmenü, ungültige Cache-Werte werden verworfen', async () => {
  const store = globalThis.localStorage;
  const doc = globalThis.document;
  try {
    const cache = { 'Deine Optionen': '<i>A & B</i>', 'Lautstärke': { text: 'unlesbar' } };
    globalThis.localStorage = { getItem(key) {
      if (key === 'nebelakten-lang') return 'en';
      if (key === 'nebelakten-mt-en') return JSON.stringify(cache);
      return null;
    } };
    globalThis.document = { createElement: () => ({ querySelectorAll: () => [] }), addEventListener() {} };
    const { openGastOptionen } = await import('../src/net/GastOptionen.js');
    const { el } = openGastOptionen({ appendChild() {} });
    assert.match(el.innerHTML, /<h3>&lt;i&gt;A &amp; B&lt;\/i&gt;<\/h3>/);
    assert.match(el.innerHTML, /<span>Lautstärke<\/span>/);
  } finally {
    if (store === undefined) delete globalThis.localStorage; else globalThis.localStorage = store;
    if (doc === undefined) delete globalThis.document; else globalThis.document = doc;
  }
});

test('Startsprache: ohne Wahl Englisch, gespeicherte Wahl und alte Spielstände behalten Deutsch, Prüfwerkzeuge deutsch', async () => {
  const { startSprache } = await import('../src/core/I18n.js');
  const mk = (o) => ({ getItem: (k) => (k in o ? o[k] : null), get length() { return Object.keys(o).length; }, key: (i) => Object.keys(o)[i] });
  assert.equal(startSprache(mk({}), {}), 'en');
  assert.equal(startSprache(mk({ 'nebelakten-lang': 'de' }), {}), 'de');
  assert.equal(startSprache(mk({ 'nebelakten-lang': 'en' }), { webdriver: true }), 'en');
  assert.equal(startSprache(mk({ 'nebelakten-save': '{}' }), {}), 'de');
  assert.equal(startSprache(mk({ 'nebelakten-auto-1': '{}' }), {}), 'de');
  assert.equal(startSprache(mk({}), { webdriver: true }), 'de');
});
