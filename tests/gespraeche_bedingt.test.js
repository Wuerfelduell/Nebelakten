// Bedingte Gesprächstexte (Seb 2026-12-02): keine wiederholte Begrüßung, „Du schon wieder“ beim nächsten Besuch,
// Antworten abhängig vom bisherigen Gesprächsverlauf (requires_gesehen / hide_if_gesehen).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameState, NOCH_ETWAS } from '../src/core/GameState.js';
import { UiDialog, dialogMenu } from '../src/ui/UiDialog.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const EN = Object.assign({}, ...readdirSync(new URL('../src/i18n/en/', import.meta.url)).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8'))));

/** Kleine Oberfläche ohne DOM: zeigt Gesprächsknoten und merkt sich Text und Antworten. */
function gespraech(s, npcId) {
  const ui = Object.create(UiDialog.prototype);
  Object.assign(ui, {
    state: s, actor: 1, shown: null,
    as: (fn) => fn(), sfx() {}, music: null, scene: null,
    open(_kind, html) { ui.shown = html; return { querySelectorAll: () => [], querySelector: () => null }; },
    close() {},
  });
  const npc = { ...content.npcs[npcId], id: npcId };
  ui.openDialogue(npc);
  const text = () => ui.shown.match(/<div class="text">([\s\S]*?)<\/div>/)[1];
  const antworten = () => ui.dialogue?.choices.map((c) => c.text) ?? [];
  const waehle = (t) => { const i = ui.dialogue.choices.findIndex((c) => c.text === t); assert.ok(i >= 0, `Antwort fehlt: ${t}`); ui.choose(i); };
  return { ui, text, antworten, waehle };
}

test('nodeText: Rückkehr, früheres Gespräch und Varianten in fester Reihenfolge', () => {
  const s = new GameState(content);
  s.random = () => 0;
  const node = { text: 'Hallo, Fremder.', text_wieder: 'Du schon wieder.' };
  assert.equal(s.nodeText(node), 'Hallo, Fremder.');
  assert.equal(s.nodeText(node, { frueher: true }), 'Du schon wieder.');
  assert.equal(s.nodeText(node, { erneut: true }), 'Hallo, Fremder.', 'ohne auto bleibt der Text');
  assert.equal(s.nodeText(node, { erneut: true, auto: true }), NOCH_ETWAS[0]);
  assert.equal(s.nodeText({ ...node, erneut_gleich: true }, { erneut: true, auto: true }), 'Hallo, Fremder.');
  assert.equal(s.nodeText({ ...node, text_erneut: 'Noch was?' }, { erneut: true, auto: true }), 'Noch was?');
  const mitVariante = { ...node, texte: [{ requires_flags: ['x'], text: 'Mit x.' }, { frueher: false, text: 'Erstes Mal.' }] };
  assert.equal(s.nodeText(mitVariante), 'Erstes Mal.');
  assert.equal(s.nodeText(mitVariante, { frueher: true }), 'Du schon wieder.');
  s.flags.add('x');
  assert.equal(s.nodeText(mitVariante, { frueher: true }), 'Mit x.');
});

test('meets: requires_gesehen, requires_any_gesehen, hide_if_gesehen', () => {
  const s = new GameState(content);
  assert.ok(s.meets({ hide_if_gesehen: ['greta.night'] }));
  assert.ok(!s.meets({ requires_gesehen: ['greta.night'] }));
  s.visitNode('greta', 'night');
  assert.ok(s.meets({ requires_gesehen: ['greta.night'] }));
  assert.ok(s.meets({ requires_any_gesehen: ['greta.frost', 'greta.night'] }));
  assert.ok(!s.meets({ requires_gesehen: ['greta.night', 'greta.frost'] }));
  assert.ok(!s.meets({ hide_if_gesehen: ['greta.night'] }));
});

test('Greta begrüßt nur einmal je Gespräch und erkennt dich beim nächsten Mal wieder', () => {
  const s = new GameState(content);
  const g = gespraech(s, 'greta');
  assert.match(g.text(), /du bist der Ermittler/);
  assert.match(g.text(), /zählt die Münzen/, 'Kasse geklaut: „Du wirkst aufgebracht“ hat einen Anlass');
  assert.ok(!g.antworten().includes('Wolltest du nicht einen Stand am Altmarkt?'), 'kein Wissen, das man noch nicht haben kann');
  assert.ok(g.antworten().includes('Wie laufen die Geschäfte?'));
  g.waehle('Was hast du letzte Nacht bemerkt?');
  g.waehle('Noch etwas anderes ...');
  assert.doesNotMatch(g.text(), /du bist der Ermittler/);
  assert.match(g.text(), /Noch was\?/);
  assert.ok(!g.antworten().includes('Was hast du letzte Nacht bemerkt?'));
  g.waehle('Du wirkst aufgebracht.');
  g.waehle('Ich kümmere mich darum.');
  g.waehle('Danke, das war alles.');
  const g2 = gespraech(s, 'greta');
  assert.match(g2.text(), /du schon wieder/);
  assert.doesNotMatch(g2.text(), /zählt die Münzen/, 'nach dem Diebstahl-Gespräch nicht mehr');
});

test('Einstieg mit Fall: Greta erzählt zuerst, danach keine zweite Begrüßung', () => {
  const s = new GameState(content);
  s.flags.add('einstieg_fall');
  const g = gespraech(s, 'greta');
  assert.match(g.text(), /Endlich\. Er ist mein Bruder, und mir glaubt ja keiner/);
  g.waehle('Noch etwas anderes ...');
  assert.doesNotMatch(g.text(), /du bist der Ermittler/);
});

test('Andere Figuren: kurze Rückfrage statt Begrüßung, bekannte Gesichter mit eigenem Gruß', () => {
  const s = new GameState(content);
  const h = gespraech(s, 'holt');
  assert.match(h.text(), /Sergeant Holt, Wachhabender/);
  h.waehle(h.antworten()[0]);
  for (let i = 0; i < 5 && h.ui.dialogue && h.ui.dialogue.choices.length; i++) {
    if (dialogMenu(h.ui.dialogue.tree) === [...h.ui.dialogue.seen].at(-1)) break;
    h.waehle(h.antworten().at(-1));
  }
  if (h.ui.dialogue) assert.doesNotMatch(h.text(), /Sergeant Holt, Wachhabender/);
  const h2 = gespraech(s, 'holt');
  assert.match(h2.text(), /Ah, du\. Was gibt/);
});

test('Gesprächsdaten: text_wieder/text_erneut nur an Knoten mit Text, Verweise auf echte Knoten, alles auf Englisch', () => {
  const keys = new Set();
  for (const [d, t] of Object.entries(content.dialogues)) for (const n of Object.keys(t.nodes ?? {})) keys.add(`${d}.${n}`);
  const pruefe = (o, wo) => {
    for (const k of ['requires_gesehen', 'requires_any_gesehen', 'hide_if_gesehen']) for (const key of o?.[k] ?? []) assert.ok(keys.has(key), `${wo}: ${k} -> ${key} gibt es nicht`);
  };
  let n = 0;
  for (const [d, t] of Object.entries(content.dialogues)) {
    for (const s of Array.isArray(t.start) ? t.start : []) pruefe(s, `${d}.start`);
    for (const [id, node] of Object.entries(t.nodes ?? {})) {
      pruefe(node, `${d}.${id}`);
      for (const v of node.texte ?? []) pruefe(v, `${d}.${id}.texte`);
      for (const c of node.choices ?? []) pruefe(c, `${d}.${id}.choices`);
      for (const k of ['text_wieder', 'text_erneut']) {
        if (!node[k]) continue;
        n++;
        assert.ok(EN[node[k]], `${d}.${id}.${k}: englische Fassung fehlt`);
        assert.doesNotMatch(node[k], /\b(Sie|Ihnen|Ihr)\b(?! [a-zäöü])/, `${d}.${id}.${k}: immer duzen`);
      }
    }
  }
  assert.ok(n >= 40, `nur ${n} Wiedersehens-Texte`);
  for (const l of NOCH_ETWAS) assert.ok(EN[l], `Englisch fehlt: ${l}`);
});
