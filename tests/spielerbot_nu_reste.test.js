// Gerettete Bot-Verbesserungen aus dem abgebrochenen Paket NU (15.12.).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { liesFenster, neuerFensterSpieler, widerspricht } from '../tools/spielerbot/fenster.mjs';

const element = (innerText) => ({ innerText, checkVisibility: () => true,
  getBoundingClientRect: () => ({ top: 100, bottom: 140, left: 100, right: 900 }), childNodes: [] });
function tafel(titel, text) {
  const h1 = element(titel), absatz = element(text);
  const panel = { ...element(titel + ' ' + text), classList: { contains: k => k === 'message' },
    querySelector: () => null,
    querySelectorAll: sel => sel === 'h1,h2,h3' ? [h1] : sel === '.text' ? [absatz] : [] };
  const root = { querySelector: () => null, querySelectorAll: sel => sel.includes('.layer > .panel') ? [panel] : [] };
  const document = { querySelector: () => root, querySelectorAll: () => [], activeElement: null };
  return { evaluate: fn => fn({ document, innerWidth: 1280, innerHeight: 720, getComputedStyle: () => ({}) }) };
}

test('Die Kapitelkarte nach Fall 9 belegt das Ende von Kapitel 1, spätere Kapitel nicht', async () => {
  const s = await liesFenster(tafel('Ende von Kapitel 1: Kettlegate', 'Der Nachtzug fährt in ein paar Stunden.'));
  assert.equal(s.art, 'text');
  assert.match(s.kapitel1Beleg, /^Ende von Kapitel 1: Kettlegate · Der Nachtzug/);
  assert.equal(s.kapitel3Beleg, null);
  for (const titel of ['Ende von Kapitel 3: Dunscar', 'Ende von Kapitel 2: Wexmoor', 'Kapitel 1', 'Ende von Kapitel 10']) {
    assert.equal((await liesFenster(tafel(titel, 'Text'))).kapitel1Beleg, null, titel);
  }
});

test('Widerspruch zu einer gelesenen Bestätigung erkennen, „nicht“ dreht die Aussage', () => {
  const belege = ['Bestätigt: Ada ist tot, sie ertrank im Kanal.'];
  assert.equal(widerspricht('Ada lebt noch.', '', belege), true);
  assert.equal(widerspricht('Ada ist tot.', '', belege), false);
  assert.equal(widerspricht('Ada lebt nicht mehr.', '', belege), false);
  assert.equal(widerspricht('Sie lebt noch.', 'Was ist mit Ada?', belege), true);
  assert.equal(widerspricht('Sie lebt noch.', 'Was ist mit Rook?', belege), false);
  assert.equal(widerspricht('Bram lebt noch.', '', belege), false);
});

function gespraech(ui, ziel, fragen, sprecher = 'Holt') {
  const tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  return ui.schritt(page, { art: 'dialog', notizen: [], ziel, sprecher, name: sprecher,
    knoepfe: fragen.map((text, i) => ({ wahl: true, taste: String(i + 1), text })) }).then(() => tasten);
}

test('Ein Neuling sagt Holt an der Tür nicht „Nein, ich bin schon geübt“', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel1_done' });
  assert.deepEqual(await gespraech(ui, 'Kettlegate erkunden', ['Nein, ich bin schon geübt.', 'Ja, gern.']), ['2']);
});

test('Bei sonst gleichen Antworten nicht die widersprüchliche zuerst wählen', async () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const ui = neuerFensterSpieler(seed);
    // Bestätigung im Buch gelesen: Ada ist tot.
    const page = { keyboard: { down: async () => {}, up: async () => {} }, waitForTimeout: async () => {} };
    await ui.schritt(page, { art: 'buch', notizen: ['Bestätigt: Ada ist tot.'], ziel: '', knoepfe: [] });
    const tasten = await gespraech(ui, 'Bericht erstatten', ['Ada lebt noch.', 'Ada ist tot.'], 'Moll');
    assert.deepEqual(tasten, ['2'], 'Seed ' + seed);
  }
});
