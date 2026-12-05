// Auftragstagebuch: Gruppen nach Kapitel/Stadt, Filter, Entscheidungs-Zusammenfassung, Tasten, Englisch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Ui } from '../src/ui/Ui.js';
import {
  questGruppe, gruppeAusFall, questUebersicht, questZusammenfassung, entscheidungsIndex, ersterAbsatz, QUEST_GRUPPEN, QUEST_FILTER,
} from '../src/core/QuestBuch.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Jeder Auftrag landet in einem Kapitel, Fallakten bestimmen das Kapitel', () => {
  const s = new GameState(content);
  const ids = new Set(QUEST_GRUPPEN.map((g) => g.id));
  for (const id of Object.keys(content.quests)) {
    const g = questGruppe(s, id);
    assert.ok(ids.has(g), id);
    assert.notEqual(g, 'sonst', `${id} ohne Kapitel/Stadt`);
  }
  assert.equal(gruppeAusFall('case_03'), 'k1');
  assert.equal(gruppeAusFall('k2a_tinte'), 'k2');
  assert.equal(gruppeAusFall('k3_nachtzug'), 'k3');
  assert.equal(gruppeAusFall('cwa_kapitel4'), 'k4');
  assert.equal(gruppeAusFall('kapitel5_kur'), 'k5');
  assert.equal(gruppeAusFall('kapitel6_aufstieg2'), 'k6');
  assert.equal(gruppeAusFall('kapitel6'), 'k7', 'Varrowmouth ist Kapitel 7');
  assert.equal(gruppeAusFall('side'), null);
  // Nebenaufträge nach Stadt
  assert.equal(questGruppe(s, 'pickpocket'), 'k1');
  assert.equal(questGruppe(s, 'nba_schreiber'), 'k2');
});

test('Übersicht: laufende Stadt zuerst, Filter und Zähler', () => {
  const s = new GameState(content);
  s.map = 'wx_bahnhof';
  s.quests.k2_akt1 = 'done';
  s.quests.k2_akt2 = 'active';
  s.quests.k2a_tinte = 'active';
  s.quests.pickpocket = 'done';
  const alle = questUebersicht(s);
  assert.equal(alle.gruppen[0].id, 'k2');
  assert.ok(alle.gruppen[0].aktuell);
  assert.deepEqual(alle.gruppen[0].offen.sort(), ['k2_akt2', 'k2a_tinte']);
  assert.deepEqual(alle.gruppen[0].erledigt, ['k2_akt1']);
  assert.deepEqual(alle.kapitel, ['k1', 'k2']);
  assert.equal(alle.zaehler.alle, 4);
  assert.equal(alle.zaehler.offen, 2);
  assert.equal(alle.zaehler.erledigt, 2);
  assert.equal(alle.zaehler.neben, 1 + (content.quests.k2a_tinte.kind === 'main' ? 0 : 1));
  const offen = questUebersicht(s, { filter: 'offen' });
  assert.deepEqual(offen.gruppen.map((g) => g.id), ['k2']);
  const k1 = questUebersicht(s, { kapitel: 'k1' });
  assert.deepEqual(k1.gruppen.map((g) => g.id), ['k1']);
  assert.equal(k1.zaehler.alle, 1);
  // verfolgter Auftrag steht in seiner Gruppe oben
  s.tracked = 'k2a_tinte';
  assert.equal(questUebersicht(s).gruppen[0].offen[0], 'k2a_tinte');
});

test('Entscheidungen kommen aus besuchten Gabelungen, auch in alten Spielständen', () => {
  const idx = entscheidungsIndex(content);
  assert.ok(idx.size > 100, 'viele Aufträge haben Gabelungen');
  const s = new GameState(content);
  s.quests.pickpocket = 'done';
  assert.deepEqual(questZusammenfassung(s, 'pickpocket').entscheidungen, []);
  s.seenNodes.add('kit.mercy');
  assert.deepEqual(questZusammenfassung(s, 'pickpocket').entscheidungen, ['Gib Greta das Geld zurück. Und halt für mich die Augen offen.']);
  // Fragen, die zur Frage zurückführen, sind keine Entscheidung
  for (const list of idx.values()) for (const e of list) assert.ok(!/^(Schon gut|Danke)/.test(e.text), e.text);
  // Ein gespeicherter und wieder geladener Stand behält die Entscheidung
  const t = new GameState(content);
  t.load(JSON.parse(JSON.stringify(s.serialize())));
  assert.deepEqual(questZusammenfassung(t, 'pickpocket').entscheidungen.length, 1);
});

test('Erreichtes Ende steht als Ausgang beim abgeschlossenen Auftrag', () => {
  const s = new GameState(content);
  s.quests.case_01 = 'done';
  s.endings.case_01 = 'c1_good';
  const z = questZusammenfassung(s, 'case_01');
  assert.ok(z.ende);
  assert.equal(z.ende.title, content.endings.c1_good.title);
  assert.ok(content.endings.c1_good.text.startsWith(z.ende.text.replace(/ …$/, '')));
  assert.ok(ersterAbsatz('a'.repeat(400)).length < 240);
});

function notebook() {
  const ui = Object.create(Ui.prototype);
  ui.state = new GameState(content);
  ui.state.map = 'wx_bahnhof';
  ui.state.quests.k2_akt1 = 'done';
  ui.state.quests.k2_akt2 = 'active';
  ui.state.quests.k2a_tinte = 'active';
  ui.state.quests.pickpocket = 'done';
  ui.state.seenNodes.add('kit.mercy');
  ui.tab = 'quests';
  ui.selected = [];
  ui.forgetScroll = () => {};
  ui.sfx = () => {};
  ui.renders = 0;
  ui.renderNotebook = () => { ui.renders++; ui.html = ui.questsHtml(); };
  return ui;
}

test('Tagebuch-HTML: verfolgter Auftrag oben, Filter, Kapitel, zugeklappte alte Kapitel, Zusammenfassung', () => {
  const ui = notebook();
  ui.state.track('k2a_tinte');
  let html = ui.questsHtml();
  assert.match(html, /class="qtracked"/);
  assert.match(html, /data-qfilter="erledigt"/);
  assert.match(html, /data-qkap="k1"/);
  assert.match(html, /data-qgroup="k1" aria-expanded="false"/, 'altes Kapitel ist zugeklappt');
  assert.doesNotMatch(html, /data-qopen="pickpocket"/);
  // Kapitel 1 aufklappen und Taschendieb-Auftrag öffnen
  ui.questZu = { k1: false };
  ui.questAuf = new Set(['pickpocket']);
  html = ui.questsHtml();
  assert.match(html, /Deine Entscheidungen/);
  assert.match(html, /Gib Greta das Geld zurück/);
  // Filter „Offen“ blendet Erledigtes aus
  ui.questFilter = 'offen';
  html = ui.questsHtml();
  assert.doesNotMatch(html, /data-qopen=/);
  assert.match(html, /data-track="k2_akt2"/);
});

test('Tasten: ←/→ Filter, K Kapitel, ↑/↓ wählen, Enter verfolgt bzw. klappt auf', () => {
  const ui = notebook();
  ui.renderNotebook();
  assert.equal(ui.questKey('arrowright'), true);
  assert.equal(ui.questFilter, QUEST_FILTER[1].id);
  ui.questKey('arrowleft');
  assert.equal(ui.questFilter, 'alle');
  ui.questKey('k');
  assert.equal(ui.questKapitel, 'k1');
  ui.questKey('k');
  assert.equal(ui.questKapitel, 'k2');
  ui.questKey('k');
  assert.equal(ui.questKapitel, 'alle');
  ui.questKey('arrowdown');
  const first = ui.questSel;
  assert.ok(ui.state.quests[first] === 'active');
  ui.questKey('enter');
  assert.equal(ui.state.tracked, first);
  ui.questKey('enter');
  assert.equal(ui.state.tracked, null);
  // bis zum erledigten Auftrag laufen und aufklappen
  while (ui.state.quests[ui.questSel] === 'active') ui.questKey('arrowdown');
  ui.questKey('enter');
  assert.ok(ui.questAuf.has(ui.questSel));
  assert.equal(ui.questKey('x'), false, 'fremde Tasten gehen weiter');
});

test('Englisch: alle neuen Beschriftungen stehen im Wörterbuch', () => {
  const dict = {};
  for (const f of readdirSync(new URL('../src/i18n/en/', import.meta.url))) Object.assign(dict, JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8')));
  const need = [...QUEST_FILTER.map((f) => f.name), ...QUEST_GRUPPEN.filter((g) => !/^[A-Z][a-z]+$/.test(g.name) || g.id === 'sonst').map((g) => g.name),
    'Deine Entscheidungen', 'Ausgang', 'Keine besonderen Entscheidungen festgehalten.', 'Auf der Karte', 'Nicht mehr verfolgen', 'Verfolgt', 'Verfolgen',
    'Wird verfolgt', 'Alle Kapitel', 'Kapitel {0}', 'und {0} weitere', 'Keine Aufträge für diesen Filter.', 'Gerade keine offenen Aufträge.', 'offen', 'erledigt', 'hier'];
  for (const k of need) assert.ok(dict[k], k);
  // Kein Text der neuen Datei ist gleich geblieben
  const qb = JSON.parse(readFileSync(new URL('../src/i18n/en/questbuch.json', import.meta.url), 'utf8'));
  for (const [de, en] of Object.entries(qb)) assert.notEqual(de, en);
});
