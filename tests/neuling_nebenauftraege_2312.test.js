// Neulings-Durchlauf Nebenaufträge K1–K3 (23.12.): Ein Bot nimmt jeden Nebenauftrag an, sobald das Spiel ihn anbietet, und folgt
// dann nur noch dem Wegweiser. Hier die Stellen, an denen der Pfeil festhing oder auf etwas Unsichtbares zeigte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const stand = (quest, flags = [], map = 'revier', quests = {}) => {
  const s = new GameState(content);
  for (const f of flags) s.flags.add(f);
  Object.assign(s.quests, quests);
  s.quests[quest] = 'active';
  s.map = map;
  s.track?.(quest);
  return s;
};
const ziel = (s, q) => { const t = questTarget(s, q); return t && [t.map, t.id]; };

test('Nebelhund: Ohne Kit (Taschendieb-Auftrag nie gehabt oder vorbei) zeigt der Pfeil auf den Hund, nicht auf eine unsichtbare Kit', () => {
  const s = stand('fog_hound', ['case_01_closed'], 'ashgrove');
  const t = questTarget(s, 'fog_hound');
  assert.equal(t.step, 'Stell dich dem Ding am Ostende des Kanals');
  assert.equal(t.map, 'ashgrove');
  s.quests.pickpocket = 'active';
  assert.deepEqual(ziel(s, 'fog_hound'), ['ashgrove', 'kit'], 'mit Kit vor Ort bleibt sie der optionale Tipp');
});

test('Orsolya und Jasper in Haft: Der Pfeil führt zum Besuch im Revier statt an ihren leeren Platz', () => {
  const s = stand('kg_kartenlegerin', ['case_06_closed', 'kg_kartenbrett_gelesen', 'kg_bleiliste_gelesen'], 'nachtmarkt', { case_06: 'done' });
  s.addItem('kg_bleiorakel'); // gibt das Kartenbrett zusammen mit dem Merker
  assert.deepEqual(ziel(s, 'kg_kartenlegerin'), ['nachtmarkt', 'wahrsagerin']);
  s.flags.add('seer_arrested');
  assert.deepEqual(ziel(s, 'kg_kartenlegerin'), ['revier', 'kg_orsolya_besuch']);
  const j = stand('kg_rattenkoenig', ['briefed_08', 'kg_rattennest_gelesen', 'kg_rattenkoenig_geloest', 'case_08_closed', 'piper_arrested'], 'ashgrove');
  assert.deepEqual(ziel(j, 'kg_rattenkoenig'), ['revier', 'kg_jasper_besuch']);
});

test('Zunders Mutter: Ziel ist die verborgene Zeile „Fenn“ (Geistsicht), nicht die Namenswand, die nichts dazu sagt', () => {
  const s = stand('k2_s_fenn', ['k2_arrived'], 'wx_leuchtturm');
  const t = questTarget(s, 'k2_s_fenn');
  assert.equal(t.id, 'fenn');
  assert.equal(t.name, 'Die Namenswand');
  assert.ok(content.maps.wx_leuchtturm.interactables.find((i) => i.id === 'fenn').hidden);
});

test('Drei Ecken Vorsprung: Gespräch abgebrochen, bevor ein Weg gewählt war → zurück zur Straßenszene, danach zu den Spuren', () => {
  const s = stand('kgl_q_tasche', ['kgl_ev_tasche_start'], 'altmarkt');
  assert.deepEqual(ziel(s, 'kgl_q_tasche'), ['altmarkt', 'kgl_ev_tasche']);
  s.flags.add('kgl_ev_tasche_route');
  assert.deepEqual(ziel(s, 'kgl_q_tasche'), ['ashgrove', 'kgl_ev_tasche_hinweis1']);
});

test('Krabbe: Fundstück gekauft → Notizbuch, Reiter Inventar; sonst zu Krabbe, wo er in diesem Akt sitzt', () => {
  const s = stand('k2v_krabbe', ['k2_arrived', 'k2v_krabbe_suche'], 'wx_salzmarkt', { k2_akt5: 'active' });
  assert.deepEqual(ziel(s, 'k2v_krabbe'), ['wx_bojenhafen', 'wxn_krabbe'], 'Akt V: zweite Krabbe-Figur im Bojenhafen');
  s.quests.k2_akt5 = 'done'; s.quests.k2_akt2 = 'active';
  assert.deepEqual(ziel(s, 'k2v_krabbe'), ['wx_salzwatt', 'wxn_krabbe']);
  s.addItem('k2v_drucksplitter');
  const t = questTarget(s, 'k2v_krabbe');
  assert.equal(t.notebook, 'Im Notizbuch unter „Inventar“ ein Fundstück untersuchen');
  assert.equal(t.reiter, 'items');
});

test('Liefergesuche: Mit leeren Taschen zeigt der Pfeil aufs Gebiet mit der Beute, mit genug davon zum Auftraggeber', () => {
  const s = stand('k2_s_kit', ['k2_arrived', 'k2_akt2_done'], 'wx_bojenhafen');
  let t = questTarget(s, 'k2_s_kit');
  assert.equal(t.map, 'wx_salzwatt');
  assert.equal(t.beute, 'salzkristall');
  assert.equal(t.id, null);
  s.addItem('salzkristall', 3);
  assert.deepEqual(ziel(s, 'k2_s_kit'), ['wx_bojenhafen', 'kit']);
  const r = stand('nba_rattenschwaenze', ['briefed_01'], 'altmarkt');
  t = questTarget(r, 'nba_rattenschwaenze');
  assert.equal(t.beute, 'rattenschwanz');
  assert.equal(content.maps[t.map].city ?? 'kettlegate', 'kettlegate', 'Ratten in Kettlegate, nicht im Moor von Wexmoor');
});

test('Akten mit Belegen an anderen Schauplätzen: Pfeil verlässt die Station, wenn sie selbst nichts Fehlendes mehr hergibt', () => {
  // Nachtzug 4/5: Lagerabschrift liegt im Schwellenring, die Station im Lohnbüro wartet nur noch darauf
  const s = stand('k3z_akt4', ['k3_arrived', 'k3z_akt3_done'], 'ds_lohnbuero');
  assert.deepEqual(ziel(s, 'k3z_akt4'), ['ds_lohnbuero', 'k3a_41_station'], 'erst zur Station, die gibt zwei Belege selbst');
  s.addClue('k3a_41_c1'); s.addClue('k3a_41_c2');
  const t = questTarget(s, 'k3z_akt4');
  assert.equal(t.map, 'ds_schwellenring');
  assert.equal(t.vague, true);
  s.addClue('k3a_41_c3');
  // Nachtzug-Enden 23.12.: Mit der Abschrift lässt sich der Schluss schon ziehen (im Spiel geprüft), dann nennt der Pfeil das Notizbuch
  const t2 = questTarget(s, 'k3z_akt4');
  assert.ok(t2.notebook || (t2.map === 'ds_lohnbuero' && t2.id === 'k3a_41_station'), JSON.stringify(t2));
});

test('Englisch: neue Wegweiser-Sätze stehen im Wörterbuch', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/nebenauftraege_neuling_2312.json', import.meta.url)));
  for (const k of ['Im Notizbuch unter „Inventar“ ein Fundstück untersuchen', 'Für „{name}“ fehlt noch ein Beleg von einem anderen Schauplatz.']) assert.ok(en[k], k);
  const k1 = JSON.parse(readFileSync(new URL('../src/i18n/en/kapitel1_basis.json', import.meta.url)));
  assert.ok(k1['Optional: Frag Kit in Ashgrove, was im Nebel lauert']);
});

test('Hesters Medaillon: Nach Fall 2 (Hester gerettet oder verloren) lässt es sich bei Ivy noch abgeben', () => {
  const d = JSON.parse(readFileSync(new URL('../src/data/dialogues/ebba.json', import.meta.url), 'utf8'));
  const ivy = d.ivy ?? d.dialogues?.ivy ?? Object.values(d).find(x => x?.nodes?.after_good);
  const nodes = ivy.nodes ?? ivy;
  for (const [von, nach] of [['after_good', 'returned_good'], ['after_bad', 'returned_bad']]) {
    const wahl = nodes[von].choices.find(c => c.next === nach);
    assert.ok(wahl, `${von} bietet die Abgabe an`);
    assert.deepEqual(wahl.requires_clues, ['medallion']);
    const fx = JSON.stringify(nodes[nach]);
    assert.match(fx, /medallion_returned/);
    assert.match(fx, /"complete_quests?":\[?"medallion"/);
  }
});
