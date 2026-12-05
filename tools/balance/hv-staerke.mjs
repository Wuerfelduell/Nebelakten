// Aufruf im Repository: node tools/balance/hv-staerke.mjs
import assert from 'node:assert/strict';
import { GameState } from '../../src/core/GameState.js';
import { loadContent } from '../../tests/helpers.js';
import { OPT, play, PROFILE } from '../sim/kettlegate.mjs';
import { NARBE_FLAG } from '../../src/core/Narbe.js';

const content = loadContent();
const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
OPT.weak = false; // Keine Kenntnisse durch die Simulation hinzufügen.
const earlyGear = ['mantel_leder', 'hut_helm'];
const lateGear = ['vi_mantel_druckerschurz', 'vi_hut_setzerkappe'];
const kits = {
  start: { weapons: ['schlagstock'], gear: [], arts: [] },
  early: { weapons: ['ossuarklinge'], gear: earlyGear, arts: ['richterhammer'] },
  wex: { weapons: ['ossuarklinge'], gear: earlyGear, arts: ['richterhammer', 'rahmenloser_spiegel'] },
  partner: { weapons: ['zirkel_bannglocke'], gear: earlyGear, arts: ['augenbinde_odile'] },
  dun: { weapons: ['k3h_faeustel'], gear: [...earlyGear, 'k3h_kupplungsring'], arts: ['richterhammer', 'rahmenloser_spiegel'] },
  zirkel: { weapons: ['dsz_ofenhammer'], gear: [...earlyGear, 'k3h_kupplungsring'], arts: ['richterhammer', 'rahmenloser_spiegel'] },
  zirkel2: { weapons: ['dsz_schienennagel'], gear: earlyGear, arts: ['augenbinde_odile'] },
  sammler: { weapons: ['dsz_schichtglocke'], gear: ['dsz_stellwerkkrone', 'dsz_direktorenmantel', 'k3h_kupplungsring'], arts: ['richterhammer', 'rahmenloser_spiegel'] },
  spaet: { weapons: ['vi_waffe_setzhaken'], gear: lateGear, arts: ['richterhammer', 'rahmenloser_spiegel'] },
};

function equip(s, pid, seq, kitName, form) {
  const kit = kits[kitName];
  s.pathway = { id: pid, seq, digestion: 50 };
  for (const id of [...kit.weapons, ...kit.gear, ...kit.arts]) {
    assert.ok(content.items[id], id);
    s.addItem(id);
  }
  s.equip(kit.weapons[0]);
  for (const id of kit.gear) assert.ok(s.wear(id), id);
  for (const id of kit.arts) assert.ok(s.activeArtifacts().includes(id), id);
  s.addItem('tonikum', 5);
  s.updateMaxHp();
  s.hp = s.maxHp;
  s.composure = s.maxComposure();
  if (form) {
    // Nach Ruhephase betreten, bevor die weltzeitabhängigen Artefaktflüche wieder anlaufen.
    s.unruhe = 0;
    assert.ok(s.toggleForm().active);
  }
}

function held(seq, kit, form = seq <= 4, partner) {
  const s = new GameState(content);
  equip(s, partner ? 'schluessel' : 'eisen', seq, kit, form);
  if (seq <= 2) s.flags.add('weltwandel_eisen');
  if (partner) {
    s.addP2();
    s.withPlayer(2, () => equip(s, 'eisen', seq, partner, form));
  }
  return s;
}

for (const seq of [9, 8, 7, 6, 5, 4, 3, 2, 1]) {
  const kit = seq === 9 ? 'start' : seq === 8 ? 'early' : seq >= 5 ? 'wex' : seq === 4 ? 'dun' : 'spaet';
  const s = held(seq, kit);
  const def = content.pathways.eisen.seqs[seq];
  const lp = s.maxHp;
  const mult = s.passive('dmg_mult');
  // Ein guter gewöhnlicher Angriff gegen ein neutrales, ungepanzertes Ziel ohne Schwachstelle.
  const hit = Math.round(s.weaponStats().atk * mult);
  const basis = new GameState(content);
  basis.pathway = { id: 'eisen', seq, digestion: 0 };
  console.log('Sequenz', seq, kit, { kernLp: basis.calcMaxHp(), lp, hit, mult, neu: [def.skill?.name, def.skill2?.name, def.talent?.name] });
}

function messen(enc, seq, kit, { form = seq <= 4, partner, profil = 'normal' } = {}) {
  let siege = 0, schaden = 0, runden = 0, startHp, spitze = 0, ersteRunde = 0;
  for (const seed of seeds) {
    const s = held(seq, kit, form, partner);
    const ort = {
      starling_fight: 'sternwarte', k3k_signalbrecher: 'ds_rufschlucht', dan_hueter_boss: 'ds_schlackengrube',
      k4s_wetherby: 'cw_druckkammer', k5s_sammler: 'bh_verteilanlage', hs2_engel_3: 'hs_himmelsstadt2', hs2_starling: 'hs_himmelsstadt2',
      vme_salzkruste: 'vm_wrackfeld', ismay_koenigin: 'vm_leuchtbank',
    }[enc] ?? content.encounters[enc].zone;
    assert.ok(content.maps[ort], String(ort));
    s.map = ort;
    if (kit === 'spaet') {
      s.flags.add(NARBE_FLAG);
      s.flags.add('k4_arrived');
    }
    if (s.awes(enc)) {
      console.log([enc, seq, kit, 'Sofortsieg bei Begegnung'].join('\t'));
      return;
    }
    const phasen = [];
    s.kprotSink = p => phasen.push(p);
    const ergebnis = play(s, enc, PROFILE[profil], seed, { def: { parry: 0, dodge: 0, miss: 0 }, skills: {}, items: {} }, { waffenwahl: false, chain: enc !== 'starling_fight' });
    assert.ok(phasen.length, enc);
    siege += Number(ergebnis.won);
    startHp = phasen[0].gegnerHp;
    const erste = phasen[0].verlauf[0];
    assert.equal(erste.r, 1);
    if (enc === 'dan_hueter_boss') {
      assert.equal(phasen[0].maxRundenSchaden, 0);
      assert.ok(erste.gegnerHp > 0);
      assert.equal(phasen.length, 1);
    }
    ersteRunde += erste.dot + Object.values(erste.schaden).reduce((a, b) => a + b, 0);
    for (const p of phasen) {
      schaden += p.gegnerHp - p.gegnerHpRest; // Effektiver Netto-LP-Verlust einschließlich Gegenangriffen.
      runden += p.runden;
      for (const r of p.verlauf) spitze = Math.max(spitze, r.dot + Object.values(r.schaden).reduce((a, b) => a + b, 0));
    }
  }
  console.log([enc, seq, kit, partner ?? 'solo', form ? 'Gestalt' : 'Mensch', profil, startHp, siege + '/' + seeds.length, (runden / seeds.length).toFixed(1), Math.round(schaden / runden), Math.round(ersteRunde / seeds.length), spitze].join('\t'));
}

console.log('Gegner\tSeq\tKit\tPartner\tForm\tEingabe\tLP Phase 1\tSiege\tRunden\tNetto-LP/Runde\tErste Runde\tSpitzenrunde');
messen('starling_fight', 7, 'wex');
messen('namenlose', 6, 'wex');
messen('leuchtfeuer', 5, 'wex', { partner: 'partner' });
messen('leuchtfeuer', 5, 'wex', { partner: 'partner', profil: 'geuebt' });
messen('k3k_signalbrecher', 5, 'dun', { partner: 'partner' });
messen('dan_hueter_boss', 5, 'dun', { partner: 'partner' });
messen('dan_hueter_boss', 5, 'zirkel', { partner: 'zirkel2', profil: 'geuebt' });
messen('dan_hueter_boss', 5, 'sammler', { partner: 'zirkel2', profil: 'geuebt' });
for (const seq of [5, 4]) messen('k3k_signalbrecher', seq, 'dun');
for (const seq of [4, 3]) messen('vg_cw_boss_bleisammler', seq, 'spaet');
for (const seq of [4, 3]) messen('k4s_wetherby', seq, 'spaet');
for (const seq of [4, 3]) messen('k5s_sammler', seq, 'spaet');
for (const seq of [3, 2]) messen('hs2_engel_3', seq, 'spaet');
messen('hs2_starling', 2, 'spaet');
for (const seq of [2, 1]) messen('vme_salzkruste', seq, 'spaet');
for (const seq of [2, 1]) messen('ismay_koenigin', seq, 'spaet');
