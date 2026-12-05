// Teilbudgets für konkrete Spielhandlungen. Keine Spielstände, Ausrüstung oder
// Zufallsquellen verändern. Ausführbar mit node tools/balance/hv-oekonomie.mjs.
import { loadContent } from '../../tests/helpers.js';
import { GameState } from '../../src/core/GameState.js';

const content = loadContent();
// Pro Kapitel: einmalige Abschlüsse, exemplarischer wiederholbarer Gegner.
// Die Summe erfasst nur diese Abschlüsse. Zusätzliche Dialogzahlungen, Beute,
// Verkäufe, Preise und Ausgaben stehen außerhalb dieses Teilbudgets.
const routes = [
  ['K1', ['case_01', 'pickpocket', 'lost_file'], 'moorleiche'],
  ['K2', ['k2_akt1', 'k2_akt2', 'k2_akt3', 'k2_akt4', 'k2_akt5', 'k2_s_bojen', 'k2_s_kit'], 'salzgeist'],
  ['K3', ['k3_rache', 'k3_starling', 'k3n_tischgedeck', 'k3n_grabstein_ohne_namen'], 'schichtgaenger'],
  ['K4', ['cwa_akt1', 'cwa_akt2', 'cwa_akt3', 'cwa_akt4'], 'vg_cw_letternlaeufer'],
  ['K5', ['bha_akt1', 'bha_akt2', 'bha_akt3', 'bha_akt4', 'bha_akt5'], 'vg_bh_glasmotte'],
  ['K6', ['k6_aufstieg2'], 'hs2_halbgott_eisen'],
  ['K7', ['k6_akt1', 'k6_akt2', 'k6_akt3', 'k6_akt4', 'k6_akt5'], 'vme_salzkruste'],
];

console.log('Kapitel | Auftragsauszahlung | Gegner | Geld je Sieg | Zusatz bei zehn Siegen (Erwartungswert)');
for (const [chapter, ids, enemy] of routes) {
  const rewards = ids.map((id) => {
    const quest = content.quests[id];
    return quest.reward?.gives_money ?? content.market.quest_money[quest.kind] ?? 0;
  });
  const table = content.loot[enemy];
  if (!table.repeat) throw new Error(`Keine wiederholbare Beute für ${enemy}`);
  const [min, max] = table.money;
  console.log([chapter, rewards.reduce((sum, n) => sum + n, 0), enemy, `${min}–${max}`, 10 * (min + max) / 2].join(' | '));
}

// Tatsächliche Loswahl auf Sequenz 5 im Solospiel. Ein Zyklus ist genau
// eine Runde desselben Zirkels, nicht automatisch ein Tag oder ein Besuch.
const state = new GameState(content);
state.pathway = { id: 'eisen', seq: 5, digestion: 100 };
const wanted = 'formel_eisen_4';
const cycles = 1000;
for (const [id, circle] of Object.entries(content.gatherings.circles)) {
  const members = circle.members.filter((member) => member.offers.some((offer) => offer.item === wanted));
  if (!members.length) continue;
  let matches = 0;
  for (let cycle = 0; cycle < cycles; cycle += 1) {
    if (members.some((member) => state.memberLot(id, cycle, member.id)?.item === wanted)) matches += 1;
  }
  console.log(`${circle.city ?? 'kettlegate'} / ${id}: ${matches}/${cycles} Zyklen mit ${wanted}`);
}

// Beispiel Eisen -> Waage: Tatsächlicher Reiseeintrag und gewichteter
// Calderwicker Fund. Solo, einzelner Gegner, ohne Nebelnacht (luck = 1).
state.pathway = { id: 'eisen', seq: 4, digestion: 100 };
state.flags.add('k4_arrived');
const neighbor = 'sq_waage';
const travel = content.travel.find((entry) => entry.map === `o3_${neighbor}`);
const core = 'sq_zutat_waage_3';
console.log('Eigenes Viertel / Nachbarviertel zugänglich:',
  state.meets(content.travel.find((entry) => entry.map === 'o3_eisen')), state.meets(travel));
for (const enemy of ['vg_cw_letternlaeufer', 'vg_cw_letternlaeufer_elite', 'o3_eisen_herz']) {
  const { chance, pool } = content.loot[enemy].alt;
  const weight = pool.find((entry) => entry.item === core).w;
  const total = pool.reduce((sum, entry) => sum + (entry.w ?? 1), 0);
  console.log(`${enemy}: ${core}, ${(100 * chance * weight / total).toFixed(4)} % pro Beutewurf`);
}

for (const id of ['k3o_vorhauer_beute', 'cwo_kern_3', 'bho_glasgaertner_ersatz']) {
  const dialog = content.dialogues[id];
  const start = dialog.nodes[dialog.start];
  const options = start.choices.map((choice) => choice.next ?? '(Ende)');
  console.log(`${id}, Startknoten ${dialog.start}: ${options.join(', ')}`);
}
