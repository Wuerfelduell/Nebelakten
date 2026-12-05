import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fehlerMelder } from '../src/ui/Spielfehler.js';
import { ptLaden, ptNeu, ptSpeichern } from '../src/core/Playtest.js';
import { ptmAusUrl } from '../src/core/PlaytestModus.js';

const kontext = { ort: 'Am Kanal', karte: 'kg_kanal', kapitel: 2 };
const zeit = new Date(2026, 10, 30, 13, 45, 20).getTime();
function aufbau() {
  const daten = new Map();
  const store = { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, v) };
  const absatz = {}, neu = new EventTarget();
  const dialog = {
    open: false, anzahl: 0,
    querySelector: (s) => s === 'p' ? absatz : neu,
    showModal() { this.open = true; this.anzahl++; },
  };
  const win = Object.assign(new EventTarget(), { localStorage: store });
  const optionen = { win, dialog, kontextJetzt: () => kontext, letzterStand: () => zeit };
  return { store, absatz, dialog, optionen };
}

test('Fehlerfang behält die jüngsten 20 Fehler mit Fundstelle und Spielort und zeigt nur eine Meldung', () => {
  const { store, absatz, dialog, optionen } = aufbau();
  store.setItem('nebelakten-spielfehler', '{');
  const melden = fehlerMelder(optionen);
  for (let i = 0; i < 21; i++) melden('error', new Error(`Fehler ${i}`), 'spiel.js:4:8');
  const liste = JSON.parse(store.getItem('nebelakten-spielfehler'));
  assert.equal(liste.length, 20);
  assert.equal(liste.at(-1).meldung, 'Fehler 1');
  const { meldung, quelle, ort, karte, kapitel } = liste[0];
  assert.deepEqual({ meldung, quelle, ort, karte, kapitel }, { meldung: 'Fehler 20', quelle: 'spiel.js:4:8', ...kontext });
  assert.match(absatz.textContent, /13:45/);
  assert.equal(dialog.anzahl, 1);
  assert.deepEqual(ptLaden(store), []);
});

test('Playtest-Link ergänzt eine Fehlernotiz auch für einen Promise-Fehler ohne Error-Objekt', () => {
  const { store, optionen, absatz } = aufbau();
  ptmAusUrl('?playtest=1', store);
  const alt = ptNeu({ kategorie: 'idee', text: 'Meine Notiz', kontext });
  ptSpeichern([alt], store);
  const melden = fehlerMelder({ ...optionen, letzterStand: () => null });
  melden('unhandledrejection', 'Laden fehlgeschlagen');
  const notizen = ptLaden(store);
  assert.equal(notizen.length, 2);
  assert.ok(notizen.some((n) => n.id === alt.id));
  const notiz = notizen.find((n) => n.kategorie === 'fehler');
  assert.equal(notiz.text, 'Laden fehlgeschlagen');
  assert.deepEqual(notiz.kontext, kontext);
  assert.equal(JSON.parse(store.getItem('nebelakten-spielfehler'))[0].art, 'unhandledrejection');
  assert.equal(absatz.textContent, 'Die letzte Speicherzeit ist unbekannt.');
});

test('Weitere Fehler aktualisieren die Speicherzeit im bereits offenen Dialog', () => {
  const { optionen, absatz, dialog } = aufbau();
  let gespeichert = null;
  const melden = fehlerMelder({ ...optionen, letzterStand: () => gespeichert });
  melden('error', 'Erster Fehler');
  assert.equal(absatz.textContent, 'Die letzte Speicherzeit ist unbekannt.');
  gespeichert = zeit;
  melden('error', 'Zweiter Fehler');
  assert.match(absatz.textContent, /13:45/);
  assert.equal(dialog.anzahl, 1);
});

test('Gesperrter Speicher, kaputter Kontext und Folgefehler im Dialog lösen keine Fehlerschleife aus', () => {
  const { optionen, dialog } = aufbau();
  const wirft = () => { throw new Error('gesperrt'); };
  Object.defineProperty(optionen.win, 'localStorage', { get: wirft });
  const melden = fehlerMelder({ ...optionen, kontextJetzt: wirft });
  dialog.showModal = () => { dialog.anzahl++; melden('error', 'Folgefehler'); wirft(); };
  melden('error', 'Erster Fehler');
  melden('error', 'Nächster Fehler');
  assert.equal(dialog.anzahl, 2);
});

test('Harmlose Browsermeldungen öffnen keinen Fehlerdialog', async () => {
  const { harmloserFehler } = await import('../src/ui/Spielfehler.js');
  assert.equal(harmloserFehler('ResizeObserver loop completed with undelivered notifications.'), true);
  assert.equal(harmloserFehler('Script error.', ''), true);
  assert.equal(harmloserFehler(new Error('x'), 'chrome-extension://abc/inject.js:1:1'), true);
  assert.equal(harmloserFehler(new TypeError('Cannot read properties of undefined'), 'main.js:1:1'), false);
});

test('Fehlerdialog speichert bei defekter Szene ohne state und zeigt den wirklichen Dateinamen', async () => {
  const { berichtSpeichern } = await import('../src/ui/FehlerberichtUi.js');
  const { optionen, dialog } = aufbau();
  const knopf = new EventTarget();
  const status = {};
  const name = 'nebelakten-fehlerbericht-20261205-1200.json';
  let inhalt;
  optionen.win.nebelDesktop = { fehlerberichtSpeichern: async text => { inhalt = JSON.parse(text); return name; } };
  const elemente = { '[data-fehlerbericht]': knopf, '[data-berichtmeldung]': status, '[data-berichtstand]': { checked: false }, p: {} };
  dialog.querySelector = s => elemente[s];
  const defekt = () => { throw Error('Szene fehlt'); };
  fehlerMelder({ ...optionen, kontextJetzt: defekt, berichtSpeichern: mitSpielstand => berichtSpeichern({
    win: optionen.win, mitSpielstand, leseUi: defekt, leseRenderer: defekt, leseKontext: defekt,
  }) })('error', 'Karte fehlt');
  knopf.dispatchEvent(new Event('click'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(inhalt.fehler[0].meldung, 'Karte fehlt');
  assert.equal(inhalt.kontext.karte, null);
  assert.ok(!('spielstand' in inhalt));
  assert.equal(knopf.disabled, false);
  assert.ok(status.textContent.startsWith(name));
  assert.match(status.textContent, /Häng die Datei/);
});
