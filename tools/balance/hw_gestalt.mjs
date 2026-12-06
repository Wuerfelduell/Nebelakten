// node tools/balance/hw_gestalt.mjs [--seeds 1,2,3,4] [--boss hs2_starling] [--pfad eisen]
// Einzelausgaben: --kalibrierung, --einzel oder --alltagsvergleich (Alltagsausrüstung vor/nach Umschalten).
import assert from 'node:assert/strict';
import { GameState } from '../../src/core/GameState.js';
import { Combat, isPrecise, skillBars } from '../../src/core/Combat.js';
import { STURZ_FLAGS } from '../../src/data/aufstieg.js';
import { loadContent, seeded, SKILLED, SKILLED_HIT } from '../../tests/helpers.js';

const content = loadContent();
const pfade = Object.keys(content.pathways);
assert.equal(pfade.length, 10);
const argument = key => process.argv.includes(key) ? process.argv[process.argv.indexOf(key) + 1] : undefined;
const seeds = (argument('--seeds') ?? '1,2,3,4').split(',').map(Number);
assert.ok(seeds.length && seeds.every(Number.isSafeInteger) && new Set(seeds).size === seeds.length);
const zepter = 'cwz_verbranntes_zepter';
const stab = 'vi_waffe_richterstab';
const kleidung = ['cwz_setzerzylinder', 'cwz_aschemantel', 'cwz_glutsiegel'];
const artefakte = ['cwz_kronsplitter', 'cwz_sturzherz'];
const offensiv = ['dsz_direktorenmantel', 'dsz_stellwerkkrone', 'cwz_glutsiegel'];
const weitere = ['dsz_siebenkrone', 'vi_art_der_erste_durchschlag', 'dsz_lohnherz'];
const alltag = ['dsz_nebelpanzer', 'dsz_stollenhelm', 'dsz_lohnherz'];
const profile = {
  W:  { waffe: zepter, kit: [...kleidung, ...artefakte] },
  G:  { form: true, kit: kleidung },
  GA: { form: true, kit: [...kleidung, ...artefakte] },
  WG: { form: true, waffe: zepter, kit: [...kleidung, ...artefakte] },
  A:  { form: true, waffe: stab, kit: alltag },
  O:  { waffe: zepter, kit: [...offensiv, ...artefakte, ...weitere], fuenf: true },
  OG: { form: true, waffe: zepter, kit: [...offensiv, ...artefakte, ...weitere], fuenf: true },
};
const orte = {
  dan_hueter_boss: 'ds_schlackengrube', k4s_wetherby: 'cw_druckkammer',
  k5s_sammler: 'bh_verteilanlage', hs2_starling: 'hs_himmelsstadt2',
  hs2_starling_gestalt: 'hs_himmelsstadt2', ismay_koenigin: 'vm_leuchtbank',
};
const bosse = [
  [4, 'k4s_wetherby'], [3, 'k5s_sammler'], [2, 'hs2_starling'],
  [2, 'hs2_starling_gestalt'], [2, 'ismay_koenigin'], [1, 'ismay_koenigin'],
];

function figur(s, pfad, seq, {waffe, kit, form, fuenf}) {
  s.pathway = {id: pfad, seq, digestion: 60};
  if (seq <= 2) s.flags.add('weltwandel_' + pfad);
  if (pfad === 'sq_moor' && seq <= 4) {
    s.pathway.seq = 5;
    s.wins = 50; // Beispielhafter Dunscar-Spielstand bei der Zersetzung; geht in den Relikt-Seed ein.
    for (const id of ['dsz_spiegel', 'dsz_lohnbuch', 'dsz_rohrpost', 'dsz_weichenuhr', 'dsz_signalzunge']) {
      s.addItem(id);
      assert.ok(s.decayItem(id).ok, id);
    }
    assert.ok(s.isArtifactActive('s4mo_relikt'));
    s.pathway.seq = seq;
    s.pathway.digestion = 60;
    s.setUnruhe(0);
  }
  if (waffe) {
    s.addItem(waffe);
    assert.ok(s.equip(waffe), waffe);
  } else if (s.weapon) {
    s.removeItem(s.weapon, s.itemCount(s.weapon));
    assert.equal(s.weapon, null);
  }
  for (const id of kit) {
    if (fuenf && pfad === 'sq_moor' && id === 'dsz_lohnherz') continue;
    s.addItem(id);
    if (s.item(id).kind === 'gear') assert.ok(s.wear(id), id);
    else assert.ok(s.isArtifactActive(id), id);
  }
  if (fuenf) assert.equal(s.activeArtifacts().length, 5);
  s.addItem('tonikum', 3);
  s.addItem('verband', 3);
  s.updateMaxHp();
  s.hp = s.maxHp;
  s.composure = s.maxComposure();
  if (form) assert.ok(s.toggleForm().active);
}

function start(gegner, seed, bau, map = orte[gegner]) {
  const s = new GameState(content);
  s.rng = seeded(seed);
  assert.ok(content.maps[map] && content.encounters[gegner], gegner);
  s.map = map;
  if (gegner !== 'dan_hueter_boss') for (const flag of STURZ_FLAGS) s.flags.add(flag);
  if (gegner === 'hs2_starling_gestalt') s.addItem('starling_fahrschein');
  bau(s);
  return new Combat(s, gegner);
}

// Ein offensiver Spieler wählt nach sofortigem Schaden, ggf. neuem Brand, je Kosten.
// Die Bewertung bestimmt nur die Wahl. Treffer, Abwehr, DOT, Kosten und Rundengrenze rechnet das Spiel.
function spielerzug(c, timing) {
  c.focusAim();
  const s = c.state;
  c.on(c.actor, () => {
    const heilung = ['tonikum', 'verband'].find(id => s.itemCount(id));
    if (s.hp < s.maxHp / 2 && heilung && c.canUseItem()) c.useItemNow(heilung);
    function anwenden(sk) {
      const takte = Array.from({length: skillBars(sk)}, () => timing.perfekt ? 'perfect' : SKILLED_HIT(timing.schlag++, isPrecise(sk)));
      c.useSkill(sk.id, takte);
    }
    const w = s.weaponStats();
    const faktor = c.occultFactor() * s.passive('dmg_mult');
    function wert(sk) {
      const heilig = sk.holy && c.enemy.occult ? 2 : 1;
      const waffenbonus = c.enemy.occult ? w.occult ?? 1 : 1;
      const grund = sk.flat ? sk.flat * heilig : (sk.mult ?? 0) * w.atk * waffenbonus;
      const treffer = grund * sk.hits * faktor * (isPrecise(sk) ? 0.7 : 1);
      const brand = sk.burn && !c.burn ? sk.burn[0] * sk.burn[1] : 0;
      return (treffer + brand) / Math.sqrt(sk.cost);
    }
    for (let i = 0; i < 8 && !c.outcome; i++) {
      if (c.maxRoundDmg && c.roundDmg >= Math.round(c.enemy.maxHp * c.maxRoundDmg)) break;
      const skills = c.skillsNow().filter(sk => sk.cost > 0 && sk.usable && (sk.hits || sk.burn));
      const best = skills.reduce((a, b) => !a || wert(b) > wert(a) ? b : a, null);
      if (!best) break;
      anwenden(best);
    }
    if (!c.outcome) anwenden(c.skillsNow().find(sk => sk.id === 'attack'));
  });
}

function gegnerzug(c, timing) {
  do {
    const atk = c.nextEnemyAttack();
    if (!atk) continue;
    const paraden = new Set(atk.targets);
    for (const _ of atk.hits) for (const n of atk.targets) {
      if (c.outcome || c.fighters[n].down) continue;
      const eingabe = SKILLED(timing.abwehr++);
      const r = c.resolveHit(atk, atk.unparryable && eingabe === 'parry' ? 'dodge' : eingabe, n);
      if (r.result !== 'parry') paraden.delete(n);
    }
    c.endEnemyTurn();
    for (const n of paraden) if (!c.outcome && !c.fighters[n].down) c.riposte(n);
  } while (!c.outcome && c.moreStrikes());
}

function kampf(c, perfekt) {
  assert.equal(c.foes.length, 1);
  const zielLP = c.enemy.maxHp;
  const cap = c.maxRoundDmg ? Math.round(zielLP * c.maxRoundDmg) : null;
  const timing = {schlag: 0, abwehr: 0, perfekt};
  const hinterhalt = c.ambush();
  let ersteRunde = 0;
  while (!c.outcome && c.round <= 80) {
    if (!(hinterhalt && c.round === 1)) {
      do { spielerzug(c, timing); } while (c.passTurn());
    }
    if (!c.outcome) gegnerzug(c, timing);
    if (c.round === 1) ersteRunde = zielLP - Math.max(0, c.enemy.hp);
    if (!c.outcome) c.endRound(); // erhöht den Rundenzähler vor Blutung, Relikt und Brand
  }
  assert.ok(c.outcome, 'Rundenlimit erreicht: ' + c.id);
  return {dpr: (zielLP - Math.max(0, c.enemy.hp)) / c.round, ersteRunde, runden:c.round, sieg: c.outcome === 'won', zielLP, cap};
}

function messen(gegner, bau, perfekt = false) {
  const daten = seeds.map(seed => {
    const c = start(gegner, seed, bau);
    const {state: s} = c;
    const profil = {hp:s.maxHp, nerven:s.composure, schutz:s.passive('damage_taken'), multiplikator:s.passive('dmg_mult')};
    return {...profil, ...kampf(c, perfekt)};
  });
  const {hp, nerven, schutz, multiplikator, zielLP, cap} = daten[0];
  const mittel = key => daten.reduce((sum, d) => sum + d[key], 0) / daten.length;
  return {dpr:Math.round(mittel('dpr')), ersteRunde:Math.round(mittel('ersteRunde')), r:mittel('runden'), siege:daten.filter(d => d.sieg).length,
    n:daten.length, hp, nerven, schutz:+schutz.toFixed(3), mult:+multiplikator.toFixed(4), zielLP, cap};
}

function kalibrierung() {
  for (const gegner of ['dan_hueter_boss', 'k4s_wetherby']) {
    for (const stufe of ['waffen', 'ausgeruestet', 'vorbereitet', 'zirkel']) {
      const result = messen(gegner, s => {
        s.addP2();
        const gut = stufe !== 'waffen';
        const k1 = gut ? ['dsz_direktorenmantel', 'dsz_stellwerkkrone', 'dsz_bankkette', 'dsz_lohnherz'] : [];
        const k2 = gut ? ['dsz_stollenhelm', 'dsz_nebelpanzer'] : [];
        if (stufe === 'zirkel') k2.push('dsz_siebenkrone', 'richterhammer');
        figur(s, 'schluessel', 5, {waffe:'dsz_schichtglocke', kit:k1});
        s.withPlayer(2, () => {
          figur(s, 'eisen', 5, {waffe:'dsz_ofenhammer', kit:k2});
          if (['vorbereitet', 'zirkel'].includes(stufe)) {
            for (const id of ['waffenpflege', 'wachstand']) assert.ok(s.useTalent(id).ok, id);
          }
        });
      });
      console.log(JSON.stringify({kalibrierung:true, gegner, stufe, ...result}));
    }
  }
  // Ein zweites, offensives Dunscar-Paar. Beide können sämtliche Stücke gleichzeitig besitzen.
  const gegner = 'dan_hueter_boss';
  for (const perfekt of [false, true]) {
    const result = messen(gegner, s => {
      s.addP2();
      figur(s, 'schluessel', 5, {
        waffe: 'dsz_schichtglocke',
        kit: ['dsz_direktorenmantel', 'dsz_stellwerkkrone', 'dsz_bankkette', 'dsz_lohnherz', 'dsz_signalzunge', 'dsz_spiegel'],
      });
      s.withPlayer(2, () => {
        figur(s, 'eisen', 5, {
          waffe: 'dsz_ofenkette',
          kit: ['dsz_stollenhelm', 'dsz_nebelpanzer', 'dsz_salzrosenkranz', 'dsz_siebenkrone', 'dsz_signallinse', 'dsz_augenamulett'],
        });
        for (const id of ['waffenpflege', 'wachstand']) assert.ok(s.useTalent(id).ok, id);
      });
    }, perfekt);
    console.log(JSON.stringify({kalibrierung:true, gegner, stufe:'offensiv', takt:perfekt ? 'perfect' : 'geuebt', ...result}));
  }
}

function einzel() {
  for (const form of [false, true]) {
    const c = start('k4s_wetherby', 1, s => figur(s, 'eisen', 4, {waffe:zepter, kit:[], form}));
    const {hits, low, high, master} = c.previewSkill('nietenfaust');
    console.log(JSON.stringify({einzel:'nietenfaust', form, atk:c.state.weaponStats().atk, hits, low, high, master}));
  }
}

if (process.argv.includes('--vorbosse')) vorbosse();
else if (process.argv.includes('--kalibrierung')) kalibrierung();
else if (process.argv.includes('--einzel')) einzel();
else {
  const filter = argument('--boss');
  const pfadFilter = argument('--pfad');
  if (filter) assert.ok(bosse.some(([, id]) => id === filter), filter);
  if (pfadFilter) assert.ok(pfade.includes(pfadFilter), pfadFilter);
  for (const [seq, gegner] of bosse) {
    if (filter && filter !== gegner) continue;
    for (const pfad of pfade) {
      if (pfadFilter && pfad !== pfadFilter) continue;
      const result = {};
      const auswahl = process.argv.includes('--alltagsvergleich') ? {A0: {...profile.A, form:false}, A:profile.A} : profile;
      for (const [id, profil] of Object.entries(auswahl)) result[id] = messen(gegner, s => figur(s, pfad, seq, profil));
      console.log(JSON.stringify({seq, gegner, pfad, ...result}));
    }
  }
  if (!filter && !pfadFilter && !process.argv.includes('--alltagsvergleich')) { kalibrierung(); einzel(); }
}

// --vorbosse: höchster sofortiger LP-Verlust des anvisierten Anführers durch eine
// bezahlbare Aktion, alle Treffer „gut“. Begleiter, Folgerunden und Folgekampf getrennt.
function vorbosse() {
  const stationen = [
    [4, 'k4s_erntehelfer', 'cw_sortiergrube'],
    [3, 'k6_schaffner2', 'cw_kronenarchiv'],
    [2, 'hs2_engel_1', 'hs_himmelsstadt2'], [2, 'hs2_engel_2', 'hs_himmelsstadt2'],
    [2, 'hs2_engel_3', 'hs_himmelsstadt2'], [2, 'wrackmutter', 'vm_wrackfeld'],
    [2, 'leuchtfeuerwaechter', 'vm_leuchtbank'], [2, 'pegelherrin', 'vm_registerkeller'],
    [2, 'pegelherrin_register', 'vm_registerkeller'],
  ];
  for (const [seq, gegner, map] of stationen) for (const pfad of pfade) {
    const result = {};
    for (const form of [false, true]) {
      const c = start(gegner, 1, s => {
        if (content.maps[map].city === 'varrowmouth') s.flags.add('gezeit_ebbe');
        if (gegner === 'pegelherrin_register') s.flags.add('won_pegelherrin');
        figur(s, pfad, seq, {...profile.A, form});
      }, map);
      assert.equal(c.ambush(), false, gegner);
      assert.equal(c.state.awes(gegner), false, gegner);
      c.focusAim();
      const parent = c.enemy;
      const treffer = c.skills().filter(sk => sk.usable && sk.hits > 0).map(sk => ({
        id: sk.id, schaden: Math.min(parent.hp, c.previewSkill(sk.id).low),
      })).sort((a, b) => b.schaden - a.schaden);
      result[form ? 'A' : 'A0'] = { ...treffer[0], lp:parent.maxHp, ziele:c.foes.map(f => f.id),
        deckel:c.maxRoundDmg ? Math.round(parent.maxHp * c.maxRoundDmg) : null };
    }
    console.log(JSON.stringify({seq, gegner, pfad, ...result}));
  }
}
