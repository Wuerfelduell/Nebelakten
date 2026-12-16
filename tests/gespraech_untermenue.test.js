// Seb 16.12.: Zunder hatte so viele Antworten, dass die Liste scrollte und Antwort 10+ nicht per Taste ging.
// Zunder sortiert Wissensfragen und Akten-Hinweise in Untermenüs; überall sonst blättert „Weitere Fragen …“.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { UiDialog, MAX_ANTWORTEN, WEITERE_FRAGEN, VORIGE_FRAGEN } from '../src/ui/UiDialog.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const EN = Object.assign({}, ...readdirSync(new URL('../src/i18n/en/', import.meta.url)).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8'))));

function gespraech(s, npc) {
  const ui = Object.create(UiDialog.prototype);
  Object.assign(ui, { state: s, actor: 1, as: (fn) => fn(), sfx() {}, music: null, scene: null, close() {},
    open() { return { querySelectorAll: () => [], querySelector: () => null }; } });
  ui.openDialogue(npc);
  const antworten = () => ui.dialogue?.choices.map((c) => c.text) ?? [];
  const waehle = (t) => { const i = ui.dialogue.choices.findIndex((c) => c.text === t); assert.ok(i >= 0, `Antwort fehlt: ${t} (da: ${antworten().join(' | ')})`); ui.choose(i); };
  return { ui, antworten, waehle };
}

const zunderMitte = () => {
  const s = new GameState(content);
  for (const f of ['k2_zunder_free', 'k2_hideout', 'k2_akt1_done', 'k2_akt2_done', 'k2_akt3_done', 'sk_freigegeben']) s.flags.add(f);
  s.quests.k2_akt4 = 'active';
  s.addClue('wx_zunder_oil'); s.addClue('wx_zunder_paper'); // beide gibt es in Akt I (Ankunft, Leuchtturm-Frage)
  return s;
};

test('Zunder: Akten-Hinweise und Wissensfragen liegen in Untermenüs, neue Spuren-Fragen bleiben oben', () => {
  const s = zunderMitte();
  const z = gespraech(s, { ...content.npcs.zunder, id: 'zunder' });
  const oben = z.antworten();
  assert.ok(oben.length <= MAX_ANTWORTEN && !oben.includes(WEITERE_FRAGEN), oben.join(' | '));
  assert.ok(!oben.some((t) => t.startsWith('Was steckt hinter')), 'Hinweise nicht mehr oben');
  assert.ok(oben.includes('Gibt es hier Leute wie mich? Pfadgänger ohne Zirkel?'), 'Zirkel-Weg ungefragt oben');
  assert.ok(oben.includes('Die wandernden Kulte.'), 'Kulte ungefragt oben');
  z.waehle('Was weißt du über die anderen Akten hier?');
  assert.equal(z.antworten().filter((t) => t.startsWith('Was steckt hinter')).length, 4);
  z.waehle('Zurück.');
  z.waehle('Ich hab ein paar Fragen zu Wexmoor.');
  assert.ok(!z.antworten().includes('Gibt es hier Leute wie mich? Pfadgänger ohne Zirkel?'), 'noch nicht gefragt: nur oben');
  z.waehle('Erzähl mir von Wexmoor.');
  z.waehle('Noch was anderes.');
  assert.ok(z.antworten().includes('Die Grauspäher. Worauf muss ich achten?'), 'zurück ins Untermenü');
  assert.ok(z.antworten().includes('Was ist mit dem Leuchtturm?'), 'Leuchtturm-Frage nach der Spur im Untermenü');
  z.waehle("Das war's fürs Erste.");
  z.waehle('Gibt es hier Leute wie mich? Pfadgänger ohne Zirkel?');
  z.waehle('Danke.');
  assert.ok(!z.antworten().includes('Gibt es hier Leute wie mich? Pfadgänger ohne Zirkel?'), 'gefragt: wandert ins Untermenü');
  z.waehle('Ich hab ein paar Fragen zu Wexmoor.');
  assert.ok(z.antworten().includes('Gibt es hier Leute wie mich? Pfadgänger ohne Zirkel?'));
});

test('Zunder: in keinem Kapitel-2-Abschnitt mehr als neun Antworten oben', () => {
  const schritte = [[], ['k2_hideout'], ['k2_zunder_free', 'k2_akt1_done'], ['k2_akt2_done'], ['k2_akt3_done'], ['k2_akt4_done', 'k2_akt4_talk'], ['koop_aktiv', 'sk_freigegeben']];
  const s = new GameState(content);
  for (const f of schritte.flat()) {
    s.flags.add(f);
    if (f === 'k2_zunder_free') { s.addClue('wx_zunder_oil'); s.addClue('wx_zunder_paper'); } // aus Akt I
    if (f === 'k2_hideout') s.visitNode('zunder', 'einzel'); // wer das Versteck kennt, hat meist schon nach Einzelgängern gefragt
    const z = gespraech(s, { ...content.npcs.zunder, id: 'zunder' });
    assert.ok(!z.antworten().includes(WEITERE_FRAGEN), `nach ${f}: ${z.antworten().join(' | ')}`);
  }
});

test('Zunder: die Leuchtturm-Spur für Akt I steht oben, solange sie fehlt', () => {
  const s = new GameState(content);
  const z = gespraech(s, { ...content.npcs.zunder, id: 'zunder' });
  z.waehle('Was ist mit dem Leuchtturm?');
  assert.ok(s.hasClue('wx_zunder_oil'));
});

test('Zunder: Akten-Untermenü verschwindet, wenn alle Akten angefangen sind', () => {
  const s = zunderMitte();
  for (const q of ['k2a_tinte', 'k2a_bittere_mittel', 'k2a_hafenrecht', 'k2a_letztes_bild']) s.quests[q] = 'active';
  const z = gespraech(s, { ...content.npcs.zunder, id: 'zunder' });
  assert.ok(!z.antworten().includes('Was weißt du über die anderen Akten hier?'));
});

test('Mehr als neun Antworten: Seiten mit „Weitere Fragen …“, keine Antwort geht verloren', () => {
  const s = new GameState(content);
  const tree = { start: 'start', nodes: { start: { text: 'Hallo.', choices: [...Array.from({ length: 15 }, (_, i) => ({ text: `Frage ${i + 1}`, next: 'start' })), { text: 'Tschüss.' }] } } };
  content.dialogues.__probe = tree;
  try {
    const z = gespraech(s, { name: 'Probe', dialogue: '__probe' });
    const gesehen = new Set();
    let seite = z.antworten();
    assert.ok(seite.length <= MAX_ANTWORTEN && seite.includes(WEITERE_FRAGEN) && seite.includes('Tschüss.'));
    seite.forEach((t) => gesehen.add(t));
    z.waehle(WEITERE_FRAGEN);
    seite = z.antworten();
    assert.ok(seite.length <= MAX_ANTWORTEN && seite.includes(WEITERE_FRAGEN) && seite.includes(VORIGE_FRAGEN));
    seite.forEach((t) => gesehen.add(t));
    z.waehle(WEITERE_FRAGEN);
    z.antworten().forEach((t) => gesehen.add(t));
    for (let i = 1; i <= 15; i++) assert.ok(gesehen.has(`Frage ${i}`), `Frage ${i}`);
    z.waehle(VORIGE_FRAGEN); z.waehle(VORIGE_FRAGEN);
    assert.ok(z.antworten().includes('Tschüss.'));
    z.waehle('Frage 1');
    assert.ok(z.antworten().includes('Frage 1'), 'nach einer Antwort wieder Seite 1');
  } finally { delete content.dialogues.__probe; }
});

test('Neue Texte sind übersetzt', () => {
  for (const t of [WEITERE_FRAGEN, VORIGE_FRAGEN, 'Ich hab ein paar Fragen zu Wexmoor.', 'Was weißt du über die anderen Akten hier?',
    content.dialogues.zunder.nodes.fragen.text, content.dialogues.zunder.nodes.akten.text, 'Das war\'s fürs Erste.', 'Zurück.']) assert.ok(EN[t], t);
});

test('Hedda: eigener Pfad oben, alle zehn Pfade im Untermenü', () => {
  const s = new GameState(content);
  s.flags.add('k3_arrived');
  const h = gespraech(s, { ...content.npcs.k3_weichenstellerin, id: 'k3_weichenstellerin' });
  const oben = h.antworten();
  assert.ok(oben.length <= MAX_ANTWORTEN, oben.join(' | '));
  assert.ok(!oben.some((t) => t.startsWith('Über den Pfad')), 'ohne Pfad keine Pfadfrage oben');
  h.waehle('Erzähl mir von den anderen Pfaden.');
  const pfade = new Set(h.antworten().filter((t) => t.startsWith('Über den Pfad')));
  h.waehle(WEITERE_FRAGEN);
  h.antworten().filter((t) => t.startsWith('Über den Pfad')).forEach((t) => pfade.add(t));
  assert.equal(pfade.size, 10);
  assert.ok(EN['Erzähl mir von den anderen Pfaden.'] && EN[content.dialogues.k3p_hedda.nodes.k3p_pfade.text]);
});
