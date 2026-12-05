import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lookup, setDict } from '../src/core/I18n.js';
import { ECHO_STIMMEN } from '../src/core/Proben.js';
import { loadContent } from './helpers.js';
import { UiHandel } from '../src/ui/UiHandel.js';
import { GameState } from '../src/core/GameState.js';
import { advice, einstiegsRat } from '../src/core/Guide.js';
import { whereToFind } from '../src/core/hints.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const en = name => read('src/i18n/en/' + name + '.json');

const dictionary = Object.assign({}, ...readdirSync(new URL('../src/i18n/en/', import.meta.url))
  .filter(f => f.endsWith('.json')).sort().map(f => read('src/i18n/en/' + f)));
const content = loadContent();

test('Anzeigen mit variablen und festen Zahlen behalten die feste Obergrenze', () => {
  setDict({ ...en('ui'), ...en('rivale'), ...en('system_texte') });
  assert.equal(lookup('Rufladung verbraucht: noch 2 von 3'), 'Call charge used: 2 of 3 left');
  assert.equal(lookup('Bogen: 1/3'), 'Story: 1/3');
  assert.equal(lookup('Stufe 2 von 3'), 'Level 2 of 3');
  assert.equal(lookup('Bogen: 1/5'), null);
});

test('Koop-Beute und Lauscher-Warnung setzen ihre benannten Felder auf Englisch ein', () => {
  setDict({ ...en('artefakte_zirkel'), ...en('kapitel3_orte'), Lampenöl: 'Lamp oil',
    '{name} nimmt {item} an sich.': '{name} takes {item}.' });
  assert.equal(lookup('Spieler 2 nimmt Lampenöl aus der Bossbeute an sich.'), 'Player 2 takes Lamp oil from the boss loot.');
  assert.equal(lookup('Hedda übergibt Spieler 1 die Prüfungszutat: Lampenöl.'), 'Hedda hands player 1 the trial ingredient: Lamp oil.');
  assert.equal(lookup('3 Lauscher in Hörweite. Sichere Nische bei (14,28).'), '3 listeners within earshot. Safe niche at (14,28).');
});

test('Marlowes Begrüßung, Holts Training und die Echo-Stimmen duzen den Spieler und haben EN-Text', () => {
  setDict({ ...en('kapitel1_dialoge'), ...en('kampftraining'), ...en('seq5_rituale') });
  const marlowe = read('src/data/dialogues/revier.json').marlowe.nodes.brief_01;
  const holt = read('src/data/encounters.json').holt_training;
  for (const msg of [marlowe.text, holt.intro, holt.win_text, ...Object.values(ECHO_STIMMEN).flat()]) {
    assert.doesNotMatch(msg, /\b(Sie|Ihnen|Ihren)\b/);
    for (const line of msg.split(/\n+/)) assert.ok(lookup(line), line);
  }
});

test('Spielergerichtete Antworten in Ermittlung, Enden und Kämpfen duzen und lassen sich übersetzen', () => {
  setDict(dictionary);
  const c = content;
  const texts = [
    c.endings.c9_early.text, c.encounters.pegelherrin.intro,
    c.dialogues.marlowe.nodes.showdown78.text, c.dialogues.marlowe.nodes.raid.text,
    c.dialogues.holt.nodes.training_start.text, c.dialogues.ysolde.nodes.vey.text,
    c.dialogues.k6_rat_1.nodes.k6_rat_1_antwort3.text, c.dialogues.k6_zoll.nodes.k6_zoll_start.text,
    c.dialogues.marlowe.nodes.hub.choices[1].text, c.dialogues.holt.nodes.start.choices[3].text,
  ];
  for (const msg of texts) {
    // „Sie ist kleiner, als du dachtest“ beschreibt Harrow.
    assert.doesNotMatch(msg, /(?:\bIhnen\b|(?:[Gg]ehen|[Bb]ringen|[Nn]ehmen|[Ll]assen|[Bb]evor|[Hh]aben|[Kk]önnen|[Nn]ennen) Sie\b)/);
    for (const line of msg.split(/\n+/)) assert.ok(lookup(line), line);
  }
});

test('Briefe, Aushänge und Form-Ratgeber behalten ihre Empfänger und verwenden keine förmliche Anrede', () => {
  setDict(dictionary);
  const c = content;
  const texts = [c.clues.wx_vey_turm.text];
  for (const [map, id] of [
    ['atelier', 'lore_belichtungsbrief'], ['ds_arbeiterbogen', 'k3n_lese_11'],
    ['ds_pruefhaus', 'hg_lese_form'], ['cw_archivsaal', 'hg_lese_umriss'], ['bh_labor', 'bhn_lese_21'],
  ]) texts.push(c.maps[map].interactables.find(obj => obj.id === id).text);
  for (const msg of texts) {
    assert.doesNotMatch(msg, /\b(?:Ihnen|Ihren|Ihrer|Bleiben Sie|Falls Sie|Sie wünschen)\b/);
    for (const line of msg.split(/\n+/)) assert.ok(lookup(line), line);
  }
});

test('Die Revier-Auskunft duzt den Spieler und übersetzt die angezeigte Pfadliste', () => {
  setDict({ ...en('ui'), Laterne: 'Lantern', Maske: 'Mask', Eisen: 'Iron' });
  for (const beyonder of [false, true]) {
    let html;
    UiHandel.prototype.openExpert.call({
      state: {
        revierSupply: () => ({ pathways: ['laterne', 'maske', 'eisen'] }),
        content: { pathways: { laterne: { short: 'Laterne' }, maske: { short: 'Maske' }, eisen: { short: 'Eisen' } } },
        revierOffers: () => [], cleanseOffers: () => [], isBeyonder: () => beyonder, pathwayReport: () => '',
      },
      as: run => run(),
      open: (_, text) => { html = text; return { querySelectorAll: () => [], querySelector: () => ({}) }; },
    });
    const lead = html.match(/<p class="lead">([^<]+)<\/p>/)[1];
    assert.doesNotMatch(html, /\b(Sie|Ihr|Ihnen|Ihren)\b/);
    assert.match(lookup(lead) ?? '', /Lantern, Mask, Iron/);
    assert.equal(lookup('Gerade nichts für dich.'), 'Nothing for you right now.');
  }
});

test('Marlowes zusammengesetzter Rat, Fundort und Heilmittel-Hinweis duzen in beiden Sprachausgaben', () => {
  setDict(dictionary);
  const state = new GameState(content);
  state.flags.add('briefed_01');
  state.quests.arrival = 'done';
  state.startQuest('case_01');
  const [pimm] = whereToFind(state, ['pimm_ledger'], { exact: true });
  assert.equal(pimm, 'Sprich mit Miss Pimm (Polizeirevier Kettlegate)');
  assert.match(lookup(pimm), /Talk to Miss Pimm/);
  const lines = advice(state, 'marlowe');
  assert.match(lines.join(' '), /(?:Geh zum Ort|Such gleich hier|Sprich gleich hier)/);
  assert.doesNotMatch(lines.join(' '), /\b(Sie|Ihnen|Ihrem|Ihrer)\b/);
  for (const msg of einstiegsRat(state, [{ map: 'crypt', id: 'warden' }])) {
    assert.doesNotMatch(msg, /\b(Sie|Ihnen|Ihrem|Ihrer)\b/);
    assert.ok(lookup(msg), msg);
  }
});

test('Wexmoor: Festnahme, Antwort an Vey und Lichtmeister-Ende sprechen die richtige Person an', () => {
  const wx = read('src/data/wexmoor.json');
  const end = wx.case.endings.k2_lichtmeister.text;
  const price = wx.encounters.price_wx_fight.intro;
  const texts = [end, price, wx.dialogues.vey_wexmoor.nodes.start.text];
  setDict(en('kapitel2_wexmoor'));
  for (const msg of texts) {
    assert.doesNotMatch(msg, /(?:\bSie haben recht|nicht Sie\b|\bich hab Sie\b|\bNatürlich Sie\b)/i);
    for (const line of msg.split(/\n+/)) assert.ok(lookup(line), line);
  }
  assert.match(end, /Sie geht die Treppe hinunter/, 'Brandt geht als handelnde dritte Person die Treppe hinunter.');
});
