// Realistische Balance-Simulation für Kettlegate (Kapitel 1, Fälle 1 bis 9).
//
// Spielt jeden Kampf mit der echten Spiellogik (GameState + Combat, wie im Spiel ohne Grafik). Nachgebaut ist nur
// der Mensch an der Tastatur: wann er drückt (Takt der Angriffe, Ausweichen, Parieren) und was er wählt.
//   - Abwehr: Druckzeit um den Einschlag normalverteilt (Streuung je Spielertyp), schwerer bei tückischen Ringen,
//     Kombo-Takten und Nachsetzern, leichter bei Aufladeschlägen und verlangsamten Gegnern. Bewertet mit judgeDefense
//     und den echten Fenstern (Ausweichen, Parieren, Elite-Parade, Artefakte mit dodge_window).
//   - Angriff: Druck auf dem Taktbalken normalverteilt, bewertet mit judgeTiming und den Balkenmaßen aus Combat.QTE.
//   - Zugwahl: bewertet jede bezahlbare Fertigkeit nach erwartetem Nutzen (Schaden, Betäuben, Verwirren, Schutz,
//     Heilung, Schwachstelle, Brand, Schwächen, Fokus ...), spart Konzentration für große Fertigkeiten, hält Nerven
//     fürs Ausweichen zurück, heilt mit Gegenständen, wirft Bannsalz/Lampenöl/Blitzpulver.
// Die Schätzungen der Zugwahl sind nur Entscheidungshilfe; jeder Schaden, jede Heilung und jeder Zustand kommt aus Combat.js.
//
// node tools/sim/kettlegate.mjs [--seeds 40] [--profil normal|anfaenger|geuebt|alle] [--fall 4,5] [--pfad laterne,eisen]
//   [--only felix_fight] [--koop gleich|paare|aus] [--ausruestung typisch|knapp|stark] [--grad leicht|normal|schwer|albtraum] [--json out.json] [--md bericht.md]
import { writeFileSync } from 'node:fs';
import { GameState } from '../../src/core/GameState.js';
import {
  Combat, isPrecise, skillBars, judgeDefense, judgeTiming, isPerfectGrade, QTE, MEISTER_WINDOW, PRECISE_WINDOW,
  GRADE_MULT, PRECISE_GRADE_MULT, WEAK_MULT, ENEMY_DMG_MULT, TAKT, AOE_DMG_MULT,
} from '../../src/core/Combat.js';
import { gewoehnMult } from '../../src/core/Gewoehnung.js';
import { loadContent, seeded } from '../../tests/helpers.js';

const content = loadContent();
/** Schalter für einzelne Annahmen (main setzt sie aus der Befehlszeile). weak: Schwachstelle aus den Ermittlungen bekannt. */
export const OPT = { weak: true, grad: 'normal' }; // grad: Schwierigkeitsgrad (core/Schwierigkeit.js)
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

// ---------------------------------------------------------------------------------------------------------------
// Spielertypen. sdDef/sdAtk: Streuung des Drucks in ms. parry: Anteil der Schläge, die er parieren will (sonst ausweichen).
// read: Chance, einen nicht parierbaren Schlag als solchen zu erkennen. healAt: heilt unter diesem Lebensanteil.
// plan: spart Konzentration für große Fertigkeiten und nutzt Zustände gezielt. sloppy: Chance je Aktion auf einen Zufallszug.
export const PROFILE = {
  normal: { name: 'Normal', sdDef: 100, sdAtk: 70, parry: 0.45, read: 0.9, healAt: 0.45, plan: true, sloppy: 0.05, nerveReserve: 15 },
  geuebt: { name: 'Geübt', sdDef: 60, sdAtk: 45, parry: 0.5, read: 1, healAt: 0.45, plan: true, sloppy: 0, nerveReserve: 15 },
};
// Wie tückisch eine Ringkurve ist (Faktor auf die Streuung). Annahme, mit Seb abzustimmen.
const CURVE_HARD = { linear: 1, schnell_langsam: 1.12, langsam_schnell: 1.22, stocken: 1.2, finte: 1.35, letzte_pause: 1.25, spaeter_start: 1.12, doppelfinte: 1.45, pulsieren: 1.12, ruck: 1.18, ausholen: 1.3 };

// ---------------------------------------------------------------------------------------------------------------
// Fälle und Ausrüstung. „typisch“ folgt den Erwartungen in Spieldaten und Tests (Sequenz, Waffe je Fall, Ansehen →
// Asservaten-Ausleihe), „knapp“ ist ein Spieler, der kaum einkauft, „stark“ einer, der gezielt aufrüstet.
// Fall 1 bis 3: noch kein Pfad, daher nur einmal (ohne Pfad) simuliert.
export const FAELLE = [
  { fall: '1–3', seq: null, story: ['ash_warden', 'choir_zealots', 'rook_fight'], neben: ['fog_hound', 'archive_rats', 'silas_fight', 'mirror_shade', 'grubenkampf', 'rost_schlaeger', 'rost_werfer', 'rost_schmied', 'rost_vater', 'schleier_seherin', 'schleier_mutter'], gebiete: [] }, // Sekten: ab Spielbeginn offen, Tests rechnen ohne Pfad
  { fall: '4', seq: 9, story: ['gasgeist', 'felix_fight'], neben: ['kanalkroete', 'uhrwerkwaechter', 'maskenspieler', 'schlachtergehilfe', 'gesangbuchgeist'], gebiete: ['marsch', 'katakomben'] },
  { fall: '5', seq: 8, story: ['chorwaechter', 'stimmenfresser', 'bronzeengel'], neben: [], gebiete: ['katakomben', 'pestgassen'] },
  { fall: '6', seq: 8, story: ['schattenabzug', 'negativ_geist', 'silberbad_schleim', 'pratt_fight', 'dreizehnter_gast'], neben: ['kg_schlotgeist', 'kg_kanalrettung', 'kg_rattenschwarm', 'kg_kopfgeld_siegelbrecher', 'kg_kopfgeld_schichtdieb', 'kg_kopfgeld_pfandvogt'], gebiete: ['pestgassen'] },
  { fall: '7', seq: 7, story: ['ertrunkener', 'pfandeintreiber'], neben: [], gebiete: ['kraterwald'] },
  { fall: '8', seq: 7, story: ['traumfaden', 'miss_wren'], neben: [], gebiete: ['kraterwald'] },
  { fall: '9', seq: 7, story: ['sternlicht', 'starling_fight'], neben: [], gebiete: [] },
];
// Ausrüstung je Fall: Waffe, Kleidung, Asservaten-Artefakte (Ausleihe nach Ansehen), Verbrauchsgüter.
// Seb (2026-11-29): immer 10 Heiltränke dabei, Schadens-Items nutzt niemand, mit Ruhetee trägt man ab Seq 7 drei Artefakte.
const TRAENKE = { tonikum: 10 };
// Seb (2026-11-29): Zirkelwaffen Ritualdolch und Bannglocke (die Sim nimmt je Gegner die stärkere), immer Schadens-Artefakte.
// Asservaten nach Ansehen (1/2/3 Stück): Richterhammer (+4 Angriff), Rahmenloser Spiegel (+50 % gegen Okkultes), Augenbinde (+15 % gegen Okkultes).
const ZIRKEL = ['zirkel_ritualdolch', 'zirkel_bannglocke'];
const AUSRUESTUNG = {
  typisch: {
    '1–3': { weapon: ['schlagstock'], gear: ['mantel_wolle'], arts: [], items: TRAENKE },
    4: { weapon: ZIRKEL, gear: ['mantel_gewachst', 'hut_schutzbrille'], arts: ['richterhammer'], items: TRAENKE },
    5: { weapon: ZIRKEL, gear: ['mantel_leder', 'hut_schutzbrille'], arts: ['richterhammer', 'rahmenloser_spiegel'], items: TRAENKE },
    6: { weapon: ZIRKEL, gear: ['mantel_leder', 'hut_schutzbrille'], arts: ['richterhammer', 'rahmenloser_spiegel'], items: TRAENKE },
    7: { weapon: ZIRKEL, gear: ['mantel_leder', 'hut_helm'], arts: ['richterhammer', 'rahmenloser_spiegel', 'augenbinde_odile'], items: TRAENKE },
    8: { weapon: ZIRKEL, gear: ['mantel_leder', 'hut_helm'], arts: ['richterhammer', 'rahmenloser_spiegel', 'augenbinde_odile'], items: TRAENKE },
    9: { weapon: ZIRKEL, gear: ['mantel_leder', 'hut_helm'], arts: ['richterhammer', 'rahmenloser_spiegel', 'augenbinde_odile'], items: TRAENKE },
  },
};
AUSRUESTUNG.ohne_artefakte = Object.fromEntries(Object.entries(AUSRUESTUNG.typisch).map(([k, v]) => [k, { ...v, arts: [] }]));
// Sequenz je Fall: planmäßig (Spieldaten/Tests) oder schnell (eine Stufe voraus, wie Sebs erster Run mit Seq 6 in Kettlegate)
export const VERLAUF = { planmaessig: { 4: 9, 5: 8, 6: 8, 7: 7, 8: 7, 9: 7 }, schnell: { 4: 8, 5: 7, 6: 7, 7: 6, 8: 6, 9: 6 } };

// ---------------------------------------------------------------------------------------------------------------
// Zufall und Takt
function gauss(rng) {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/** Bewertung eines Angriffsdrucks auf dem echten Taktbalken. */
function pressBar(rng, P, sk, i) {
  const dur = QTE.dur[i === 0 ? 0 : 1];
  const win = sk.window || 1;
  const zone = { center: 0.5, meister: QTE.perfect * MEISTER_WINDOW, perfect: QTE.perfect * (isPrecise(sk) ? PRECISE_WINDOW : 1) * win, good: QTE.good * win };
  return judgeTiming(0.5 + (gauss(rng) * P.sdAtk) / dur, zone);
}

/** Wahrscheinlichkeiten der Bewertungen (Monte Carlo, für die Zugwahl). */
const gradeCache = new Map();
function gradeProbs(P, sk) {
  const key = `${P.name}|${isPrecise(sk)}|${sk.window || 1}`;
  if (!gradeCache.has(key)) {
    const r = seeded(99);
    const n = { meister: 0, perfect: 0, good: 0, miss: 0 };
    for (let k = 0; k < 4000; k++) n[pressBar(r, P, sk, 1)] += 1;
    for (const g of Object.keys(n)) n[g] /= 4000;
    gradeCache.set(key, n);
  }
  return gradeCache.get(key);
}

/** Ein Abwehrdruck auf Schlag i der Attacke atk durch Spieler n. */
function defend(c, rng, P, atk, i, n, stats) {
  const ring = atk.rings?.[i] ?? { curve: 'linear', lead: 750 };
  let sd = P.sdDef * (CURVE_HARD[ring.curve] ?? 1.2);
  if (ring.lead < 420) sd *= 1.15; // kurzer Vorlauf
  if (i > 0 && atk.rhythm && atk.rhythm !== 'gleich') sd *= 1.08; // Kombo-Takt
  if (atk.followup && i === atk.hits.length - 1) sd *= 1.3; // Nachsetzer kommt überraschend
  if (atk.charged && i === 0) sd *= 0.6; // langer, gut lesbarer Ring
  if (atk.slowed) sd *= 0.85;
  if (atk.readable) sd *= 0.9;
  const s = c.state;
  const knowsUnparryable = atk.unparryable && rng() < P.read;
  const dodgeCost = c.on(n, () => c.dodgeCost());
  const nerves = c.on(n, () => s.composure);
  let kind = rng() < P.parry ? 'parry' : 'dodge';
  if (knowsUnparryable) kind = 'dodge';
  else if (kind === 'dodge' && nerves < dodgeCost && !atk.unparryable) kind = 'parry'; // erschöpft: lieber parieren
  const dodgeWin = c.on(n, () => s.passive('dodge_window')) * c.gradFaktor('dodge');
  const res = judgeDefense(kind, gauss(rng) * sd, dodgeWin, c.parryWindow());
  stats.def[res === 'miss' ? 'miss' : kind] += 1;
  return res;
}

// ---------------------------------------------------------------------------------------------------------------
// Zugwahl
const avgAttack = (enc) => {
  const list = enc.attacks.filter((a) => !a.action && a.hits?.length);
  return list.reduce((sum, a) => sum + a.damage * a.hits.length, 0) / Math.max(1, list.length);
};

/** Erwarteter Schaden einer Fertigkeit gegen das aktuelle Ziel (in c.on(actor) aufrufen). */
function expDamage(c, sk, P) {
  if (!sk.hits) return 0;
  const s = c.state;
  const probs = gradeProbs(P, sk);
  const gm = isPrecise(sk) ? PRECISE_GRADE_MULT : GRADE_MULT;
  const focused = c.focused;
  let per = 0;
  for (const [g0, p] of Object.entries(probs)) {
    let g = g0;
    if (focused) g = { miss: 'good', good: 'perfect', perfect: 'perfect', meister: 'meister' }[g];
    if (sk.sure && g === 'miss') g = 'good';
    let d;
    if (sk.flat) {
      const holy = sk.holy || sk.id === 'ward';
      d = sk.flat * gm[g] * (c.enemy.occult && holy ? 2 : 1) * (c.weak ? WEAK_MULT : 1) * c.occultFactor() * s.passive('dmg_mult');
    } else d = c.hitDamage(sk.mult, g, gm);
    per += p * d;
  }
  per *= c.wardMult();
  if (c.armor && !sk.pierce) per = Math.max(1, per - c.armor);
  let total = per * sk.hits;
  const targets = sk.aoe ? c.livingFoes().length : 1;
  if (sk.aoe) total *= AOE_DMG_MULT * targets;
  const pct = c.gewoehnung(sk.id);
  if (pct) total *= 1 - pct / 100;
  if (c.maxRoundDmg) total = Math.min(total, Math.max(0, Math.round(c.enemy.maxHp * c.maxRoundDmg) - c.roundDmg) + (sk.aoe ? per * (targets - 1) : 0));
  return Math.min(total, c.enemy.hp + 5);
}

function skillValue(c, sk, P, mem, n) {
  const s = c.state;
  const E = mem.incoming; // erwarteter Schaden des nächsten Gegnerzugs an diesem Spieler
  const allE = E * c.standing().length;
  const hpFrac = s.hp / s.maxHp;
  const dmg = expDamage(c, sk, P);
  let v = dmg;
  const done = c.enemy.hp - dmg <= 0;
  const p = gradeProbs(P, sk);
  const pPerf = p.perfect + p.meister;
  const roundsLeft = Math.max(1, Math.min(8, c.enemy.hp / Math.max(1, mem.myDps)));
  const stopped = c.stunned || c.confused;
  if (!done) {
    if (sk.stun && !c.unshakable() && !stopped) v += (isPrecise(sk) ? pPerf : 1) * allE * 1.1;
    if (sk.confuse && !c.unshakable() && !stopped && !(c.confuseLock > 0)) v += (sk.hits ? 1 - p.miss : 1) * (allE + avgAttack(c.enc) * ENEMY_DMG_MULT * 0.5);
    if (sk.bury && !c.unshakable() && !stopped && !(c.buryLock > 0)) v += allE;
    if (sk.weak && !c.weak) v += mem.myDps * 0.5 * roundsLeft * (c.duo ? 1.6 : 1);
    if (sk.burn && (!c.burn || c.burn.damage < sk.burn[0])) v += sk.burn[0] * Math.min(sk.burn[1], roundsLeft) * (sk.aoe ? c.livingFoes().length * AOE_DMG_MULT : 1);
    if (sk.extend_burn && c.burn) v += c.burn.damage * sk.extend_burn * 0.8;
    if (sk.weaken && !c.weakened) v += (1 - sk.weaken[0]) * allE * Math.min(sk.weaken[1], roundsLeft);
    if (sk.slow && !c.slowed) v += 0.12 * E;
    if (sk.read && !c.readNext) v += 0.08 * E;
    if (sk.armor_break && c.armor) v += Math.min(c.armor, sk.armor_break) * 2 * roundsLeft;
    if (sk.guard_break && c.enemyGuard) v += c.enemyGuard;
  }
  if (sk.evade && !c.evading) v += E * 0.9;
  if (sk.shield) { const amt = c.skillShield(sk.shield); v += Math.min(amt, Math.max(0, E * 1.2 - c.shield)); }
  if (sk.shield_all) { const amt = c.skillShield(sk.shield_all); v += Math.min(amt, Math.max(0, E * 1.2 - c.shield)) * c.standing().length; }
  const missing = s.maxHp - s.hp;
  const urgency = hpFrac < 0.35 ? 1.6 : hpFrac < 0.6 ? 1 : 0.4;
  if (sk.heal) {
    const amt = c.skillHeal(sk.heal);
    const partner = c.partnerOf();
    let best = Math.min(amt, missing) * urgency;
    if (partner && c.canChooseHealTarget(sk.id)) {
      const pm = c.on(partner, () => [s.maxHp - s.hp, s.hp / s.maxHp]);
      const pv = Math.min(amt, pm[0]) * (pm[1] < 0.35 ? 1.6 : pm[1] < 0.6 ? 1 : 0.4);
      if (pv > best) { best = pv; mem.healTarget = partner; } else mem.healTarget = null;
    }
    v += best;
  }
  if (sk.heal_all) v += Math.min(c.skillHeal(sk.heal_all), missing) * urgency * c.standing().length * 0.8;
  if (sk.drain) v += Math.min(dmg * sk.drain, missing) * urgency;
  if (sk.ap_gain) v += sk.ap_gain * mem.valuePerAp * 0.8;
  if (sk.nerves_gain) v += s.composure < 30 ? sk.nerves_gain * 0.6 : s.composure < 60 ? sk.nerves_gain * 0.2 : 0;
  if (sk.focus) v += mem.myDps * 0.25;
  if (sk.cleanse && c.bleed) v += c.bleed.damage * c.bleed.rounds;
  return v;
}

/** Ein Zug von Spieler n: Gegenstand, Fertigkeiten, zum Schluss der einfache Angriff. */
function playerTurn(c, n, P, rng, mem, stats) {
  const s = c.state;
  const press = (sk) => Array.from({ length: skillBars(sk) }, (_, i) => pressBar(rng, P, sk, i));
  // Gegenstand (einer je Runde, beendet den Zug nicht)
  c.on(n, () => {
    if (!c.canUseItem()) return;
    const hpFrac = s.hp / s.maxHp;
    const heal = ['tonikum', 'verband', 'gewuerzwein'].filter((i) => s.itemCount(i));
    const want = s.maxHp - s.hp;
    if (hpFrac < P.healAt && heal.length) {
      const pick = heal.sort((a, b) => Math.abs((content.items[a].heal ?? 0) - want) - Math.abs((content.items[b].heal ?? 0) - want))[0];
      if (c.useItemNow(pick)) { stats.items[pick] = (stats.items[pick] ?? 0) + 1; return; }
    }
    if (s.composure < 15 && s.itemCount('riechsalz') && c.useItemNow('riechsalz')) { stats.items.riechsalz = (stats.items.riechsalz ?? 0) + 1; return; }
  });
  if (c.outcome) return;
  // Fertigkeiten, solange sie sich lohnen
  for (let guard = 0; guard < 8 && !c.outcome; guard++) {
    const opts = c.skills().filter((sk) => sk.usable && sk.id !== 'attack' && sk.cost > 0 && !sk.forbidden);
    if (!opts.length) break;
    const pick = c.on(n, () => {
      const reserve = P.nerveReserve;
      const ok = opts.filter((sk) => s.composure - sk.composure >= reserve || sk.nerves_gain);
      if (!ok.length) return null;
      if (rng() < P.sloppy) return { sk: ok[Math.floor(rng() * ok.length)], v: 1 };
      const scored = ok.map((sk) => ({ sk, v: skillValue(c, sk, P, mem, n) })).sort((a, b) => b.v - a.v);
      const best = scored[0];
      if (!best || best.v < 1) return null;
      if (P.plan) {
        // Sparen: lohnt eine teurere Fertigkeit je Konzentration deutlich mehr und ist nächste Runde bezahlbar?
        const all = c.skillsNow().filter((sk) => sk.id !== 'attack' && sk.cost > best.sk.cost && !sk.forbidden && sk.cost <= c.apMax && s.composure - sk.composure >= reserve);
        const big = all.map((sk) => ({ sk, v: skillValue(c, { ...sk, usable: true }, P, mem, n) })).sort((a, b) => b.v / b.sk.cost - a.v / a.sk.cost)[0];
        const apNext = c.ap + 1;
        if (big && big.v / big.sk.cost > 1.4 * (best.v / best.sk.cost) && apNext >= big.sk.cost && c.ap < big.sk.cost && c.enemy.hp > best.v * 1.5) return null;
      }
      return best;
    });
    if (!pick) break;
    if (mem.healTarget) c.healTarget = mem.healTarget;
    mem.healTarget = null;
    const r = c.useSkill(pick.sk.id, press(pick.sk));
    stats.skills[pick.sk.id] = (stats.skills[pick.sk.id] ?? 0) + 1;
    mem.dealt += r?.total ?? 0;
  }
  if (!c.outcome) {
    const r = c.useSkill('attack', press({ id: 'attack', hits: 1, mult: 1 }));
    mem.dealt += r?.total ?? 0;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Aufbau und ein Kampf
function equip(s, pid, seq, kit) {
  for (const w of kit.weapon) s.addItem(w);
  s.equip(kit.weapon[0]);
  for (const g of kit.gear) { s.addItem(g); s.wear(g); }
  for (const a of kit.arts) s.addItem(a);
  for (const [i, k] of Object.entries(kit.items)) s.addItem(i, k);
  if (pid) s.pathway = { id: pid, seq, digestion: 50 };
  s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
}

/** Vor dem Kampf die stärkere Waffe gegen diesen Gegner in die Hand nehmen (okkult: Okkult-Faktor zählt mit). */
function pickWeapons(s, enc) {
  const one = () => {
    const ws = Object.keys(s.inventory ?? {}).filter((id) => content.items[id]?.kind === 'weapon' && s.itemCount(id));
    const val = (id) => { const w = content.items[id]; return w.atk * (enc.occult && w.occult ? (w.occult === true ? 1.5 : w.occult) : 1); };
    const best = ws.sort((a, b) => val(b) - val(a))[0];
    if (best && best !== s.weapon) s.equip(best);
  };
  one();
  if (s.hasP2?.()) s.withPlayer(2, one);
}

export function party(pids, seq, kit) {
  const s = new GameState(content);
  s.setGrad(OPT.grad);
  equip(s, pids[0], seq, kit);
  if (pids.length > 1) { s.addP2(); s.withPlayer(2, () => equip(s, pids[1], seq, kit)); }
  return s;
}

/**
 * Spielt einen Kampf (und angehängte Folgekämpfe wie Starlings zweite Phase) bis zum Ende.
 * opts (tools/sim/protokoll_vergleich.mjs): chain = Folgephasen mitspielen, pack = Begleiter der ersten Phase,
 * waffenwahl = vor dem Kampf die stärkste Waffe nehmen (sonst bleibt die Waffe aus dem Protokoll).
 */
export function play(s, encId, P, seed, stats, { chain = true, pack = [], waffenwahl = true } = {}) {
  const rng = seeded(seed);
  let id = encId;
  let rounds = 0;
  // Pfadgestalt (Seb 2026-12-07): im Kampf einmal je Kampf, höchstens 4 Runden. Wer sie zu Beginn trägt, nimmt sie in jeder
  // weiteren Phase (eigener Kampf) gleich wieder an, sobald das geht.
  const gestalt = Object.fromEntries([1, 2].map((n) => [n, (n === 1 || !!s.hasP2?.()) && !!s.withPlayer(n, () => s.formActive?.(), { quiet: true })]));
  for (let phase = 0; phase < 3; phase++) {
    TAKT.seed = seed * 7 + phase;
    s.rng = seeded(seed * 13 + phase);
    if (waffenwahl) pickWeapons(s, content.encounters[id]);
    const c = new Combat(s, id, phase === 0 && pack.length ? { pack } : {});
    c.rng = seeded(seed * 31 + phase);
    if (OPT.weak && c.enc.weak_if) c.weak = true; // Schwachstelle aus den Ermittlungen bekannt
    const mems = Object.fromEntries(Object.keys(c.fighters).map((n) => [n, { incoming: avgAttack(c.enc) * ENEMY_DMG_MULT * (c.dmgMult ?? 1) * 0.45, myDps: 10, valuePerAp: 4, dealt: 0, taken: 0, turns: 0 }]));
    const enemyPhase = () => {
      do {
        const before = Object.fromEntries(c.standing().map((n) => [n, c.on(n, () => s.hp)]));
        const atk = c.nextEnemyAttack();
        if (atk) {
          for (const n of atk.targets) {
            if (c.outcome || c.fighters[n].down) continue;
            const res = atk.hits.map((_, i) => defend(c, rng, P, atk, i, n, stats));
            for (const r of res) { c.resolveHit(atk, r, n); if (c.outcome || c.fighters[n].down) break; }
            if (!c.outcome && !c.fighters[n].down && res.every((r) => r === 'parry')) c.riposte(n);
          }
          c.endEnemyTurn();
        }
        for (const n of Object.keys(before)) {
          const lost = Math.max(0, before[n] - c.on(+n, () => s.hp));
          const m = mems[n];
          m.taken += lost;
          m.incoming = m.incoming * 0.6 + lost * 0.4;
        }
      } while (!c.outcome && c.moreStrikes());
    };
    if (c.ambush()) { enemyPhase(); if (!c.outcome) c.endRound(); }
    while (!c.outcome && c.round <= 40) {
      c.startTurn?.();
      for (const n of [1, 2]) {
        if (!c.fighters[n] || c.fighters[n].down || c.outcome) continue;
        c.actor = n;
        if (gestalt[n] && c.canForm?.(n)) c.useForm();
        c.focusAim();
        const m = mems[n];
        const hp0 = c.enemy.hp;
        playerTurn(c, n, P, rng, m, stats);
        m.turns += 1;
        m.myDps = m.myDps * 0.5 + Math.max(1, hp0 - c.enemy.hp) * 0.5;
      }
      if (c.outcome) break;
      enemyPhase();
      if (c.outcome) break;
      c.endRound();
    }
    rounds += c.round;
    const outcome = c.outcome ?? 'timeout';
    const next = chain && outcome === 'won' ? content.encounters[id].on_win?.combat : null;
    if (stats.log) stats.log.push(`--- ${id} (Runde ${c.round}, ${outcome})`, ...c.log);
    c.finish({ noLoot: true });
    if (!next) {
      const hp = Object.keys(c.fighters).map((n) => c.on(+n, () => s.hp / s.maxHp));
      return { won: outcome === 'won', outcome, rounds, hp: Math.min(...hp) };
    }
    id = next; // Folgephase ohne Pause: Leben und Gegenstände bleiben, wie sie sind
  }
  return { won: false, outcome: 'chain', rounds, hp: 0 };
}

// ---------------------------------------------------------------------------------------------------------------
// Durchlauf
const zoneEncs = (z) => {
  const ids = Object.entries(content.encounters).filter(([, e]) => e.zone === z && !e.practice && !e.benannt).map(([id]) => id);
  return [ids.find((id) => !content.encounters[id].elite && !content.encounters[id].boss), ids.find((id) => content.encounters[id].elite), ids.find((id) => content.encounters[id].boss)].filter(Boolean);
};

function stat(pids, seq, kit, enc, P, seeds) {
  const stats = { def: { dodge: 0, parry: 0, miss: 0 }, skills: {}, items: {} };
  const runs = seeds.map((sd) => {
    try { return play(party(pids, seq, kit), enc, P, sd, stats); } catch (e) { return { err: e.stack.split('\n').slice(0, 3).join(' | ') }; }
  });
  const err = runs.find((r) => r.err);
  if (err) return { err: err.err };
  const won = runs.filter((r) => r.won);
  const win = won.length / runs.length;
  return {
    win, rounds: won.length ? won.reduce((a, r) => a + r.rounds, 0) / won.length : null,
    hp: won.length ? won.reduce((a, r) => a + r.hp, 0) / won.length : 0,
    deaths: win > 0 ? 1 / win - 1 : null, hitsPerFight: stats.def.miss / runs.length / pids.length,
    potions: Object.values(stats.items).reduce((a, n) => a + n, 0) / runs.length / pids.length, skills: stats.skills,
  };
}

const main = async () => {
  const seeds = Array.from({ length: +arg('--seeds', 40) }, (_, i) => i + 1);
  const profArg = arg('--profil', 'alle');
  const profs = profArg === 'alle' ? Object.keys(PROFILE) : profArg.split(',');
  const kitName = arg('--ausruestung', 'typisch');
  const verlaeufe = (arg('--verlauf', 'planmaessig,schnell')).split(',');
  const onlyFall = arg('--fall')?.split(',');
  const onlyEnc = arg('--only')?.split(',');
  const pfade = arg('--pfad')?.split(',') ?? Object.keys(content.pathways);
  const koop = arg('--koop', 'paare');
  OPT.weak = arg('--schwachstelle', 'ja') !== 'nein';
  OPT.grad = arg('--grad', 'normal');
  if (arg('--traenke')) TRAENKE.tonikum = +arg('--traenke');
  const out = arg('--json');
  const par = +arg('--parallel', 1);
  if (par > 1) {
    // Pfade auf mehrere Prozesse verteilen, Ergebnisse zusammenführen (Fall 1–3 ohne Pfad rechnet nur der erste)
    const { spawn } = await import('node:child_process');
    const { tmpdir } = await import('node:os');
    const parts = Array.from({ length: par }, (_, i) => pfade.filter((_, k) => k % par === i)).filter((l) => l.length);
    const base = process.argv.slice(2).filter((a, i, all) => !['--parallel', '--json', '--pfad'].includes(a) && !['--parallel', '--json', '--pfad'].includes(all[i - 1]));
    const files = await Promise.all(parts.map((list, i) => new Promise((res, rej) => {
      const f = `${tmpdir()}/kettlegate_${process.pid}_${i}.json`;
      const ch = spawn(process.execPath, [process.argv[1], ...base, '--pfad', list.join(','), '--json', f, ...(i ? ['--ohne-start'] : [])], { stdio: ['ignore', 'inherit', 'inherit'] });
      ch.on('exit', (code) => (code ? rej(new Error(`Teil ${i}: ${code}`)) : res(f)));
    })));
    const { readFileSync } = await import('node:fs');
    const rows = files.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')));
    if (out) writeFileSync(out, JSON.stringify(rows, null, 1));
    return rows;
  }
  const rows = [];
  for (const verlauf of verlaeufe) for (const F of FAELLE) {
    if (onlyFall && !onlyFall.includes(F.fall)) continue;
    if (!F.seq_null && F.fall === '1–3' && (process.argv.includes('--ohne-start') || verlauf !== verlaeufe[0])) continue; // ohne Pfad: nur einmal
    const seq = F.fall === '1–3' ? null : VERLAUF[verlauf][F.fall];
    const kit = AUSRUESTUNG[kitName][F.fall];
    const encs = [...F.story.map((e) => ({ e, art: 'Story' })), ...F.neben.map((e) => ({ e, art: 'Neben' })), ...F.gebiete.flatMap((z) => zoneEncs(z).map((e) => ({ e, art: `Gebiet ${z}` })))];
    for (const { e, art } of encs) {
      if (onlyEnc && !onlyEnc.includes(e)) continue;
      if (!content.encounters[e]) { console.error(`fehlt: ${e}`); continue; }
      const enc = content.encounters[e];
      const rang = enc.boss ? 'Boss' : enc.elite ? 'Elite' : 'normal';
      for (const pk of profs) {
        const P = PROFILE[pk];
        const groups = seq ? pfade.map((p) => [p]) : [[null]];
        for (const g of groups) {
          const row = { verlauf: seq ? verlauf : '–', fall: F.fall, seq, art, rang, enc: e, name: enc.name, profil: pk, pfad: g[0] ?? '–', solo: stat(g, seq, kit, e, P, seeds) };
          if (koop === 'gleich') row.koop = stat([g[0], g[0]], seq, kit, e, P, seeds);
          rows.push(row);
          const f = (x) => (x.err ? `ERR ${x.err}` : `${Math.round(x.win * 100)}% ${x.rounds ? x.rounds.toFixed(1) : '-'}R ${Math.round(x.hp * 100)}%LP ${x.hitsPerFight.toFixed(1)}T`);
          console.log(`${row.verlauf} | Fall ${F.fall} | ${art} | ${e} | ${pk} | ${row.pfad} | solo ${f(row.solo)}${row.koop ? ` | koop ${f(row.koop)}` : ''}`);
        }
      }
    }
  }
  // Koop-Paare (Seb: zu zweit spielt nie jeder denselben Pfad): alle Paare verschiedener Pfade
  if (koop === 'paare') for (const verlauf of verlaeufe) for (const F of FAELLE) {
    if (onlyFall && !onlyFall.includes(F.fall)) continue;
    const seq = F.fall === '1–3' ? null : VERLAUF[verlauf][F.fall];
    if (!seq && (process.argv.includes('--ohne-start') || verlauf !== verlaeufe[0])) continue;
    const kit = AUSRUESTUNG[kitName][F.fall];
    const encs = [...F.story.map((e) => ({ e, art: 'Story' })), ...F.neben.map((e) => ({ e, art: 'Neben' })), ...F.gebiete.flatMap((z) => zoneEncs(z).map((e) => ({ e, art: `Gebiet ${z}` })))];
    const all = Object.keys(content.pathways);
    const pairs = seq ? pfade.flatMap((a) => all.filter((b) => all.indexOf(b) > all.indexOf(a)).map((b) => [a, b])) : [[null, null]];
    for (const { e, art } of encs) {
      if (onlyEnc && !onlyEnc.includes(e)) continue;
      const enc = content.encounters[e];
      if (!enc) continue;
      const rang = enc.boss ? 'Boss' : enc.elite ? 'Elite' : 'normal';
      for (const pk of profs) for (const pr of pairs) {
        const row = { verlauf: seq ? verlauf : '–', fall: F.fall, seq, art, rang, enc: e, name: enc.name, profil: pk, paar: pr, koop: stat(pr, seq, kit, e, PROFILE[pk], seeds) };
        rows.push(row);
        console.log(`${row.verlauf} | Fall ${F.fall} | ${art} | ${e} | ${pk} | ${pr.join('+')} | koop ${Math.round(row.koop.win * 100)}% ${row.koop.rounds?.toFixed(1) ?? '-'}R`);
      }
    }
  }
  if (out) writeFileSync(out, JSON.stringify(rows, null, 1));
  return rows;
};

if (import.meta.url === `file://${process.argv[1]}`) main();
