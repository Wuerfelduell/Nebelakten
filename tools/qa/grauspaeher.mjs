// Vollständiger Vergleich der Kampfstrategien gegen die Wexmoorer Streife, einschließlich der aktiven zweiten Figur.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { GameState } from '../../src/core/GameState.js';
import { loadContent, fight, EXPERT, SKILLED, SKILLED_HIT } from '../../tests/helpers.js';

export const content = loadContent();
export const ID = 'wx_grauspaeher_fight';
export const PATHS = Object.keys(content.pathways);

/** Ermittler in Wexmoor mit allem, was man haben kann: Ossuarklinge, fünf Tonika, Verbände. */
export function hero(seq, id = 'eisen', weapon = 'ossuarklinge') {
  const s = new GameState(content);
  s.map = 'wx_torfstich';
  s.flags.add('kapitel1_done');
  s.flags.add('k2_arrived');
  s.addItem(weapon);
  s.equip(weapon);
  s.addItem('tonikum', 5);
  s.addItem('verband', 3);
  s.pathway = { id, seq, digestion: 0 };
  s.updateMaxHp();
  s.hp = s.maxHp;
  return s;
}

/** Zwei Spieler, beide gleich gut ausgerüstet, Spieler 2 auf eigenem Pfad. */
export function pair(seq, id1 = 'eisen', id2 = 'laterne') {
  const s = hero(seq, id1);
  s.addP2();
  s.withPlayer(2, () => {
    s.addItem('ossuarklinge');
    s.equip('ossuarklinge');
    s.addItem('tonikum', 5);
    s.addItem('verband', 2);
    s.pathway = { id: id2, seq, digestion: 0 };
    s.updateMaxHp();
    s.hp = s.maxHp;
  });
  return s;
}

// Dokumentierte Siege vor der Halbgottstufe, jeweils mit Kette, EXPERT-Abwehr und SKILLED_HIT.
// Im Duo nimmt Spieler 2 dieselbe Grundfertigkeit oder die eigene Pfadfertigkeit am entsprechenden Listenplatz.
export const bekannteSiege = {
  // Stand 07.12. (Sequenz-Umbau: ältere Fertigkeiten wachsen mit, Streife 800 Leben): neu erzeugt mit node tools/qa/grauspaeher.mjs
  7: { solo: { faden: 'vorahnung', maske: 'doppelgaenger', kessel: 'rauchphiole' }, duo: {} },
  6: { solo: { faden: 'vorahnung', maske: 'doppelgaenger', kessel: 'rauchphiole', schluessel: 'schattenschritt', sq_uhr: 'uhr_stufe_8' }, duo: {} },
  5: {
    solo: { laterne: 'lichtbann', faden: 'vorahnung', maske: 'spiegelschritt', kessel: 'rauchphiole', eisen: 'wuchtschlag', schluessel: 'schattenschritt', sq_uhr: 'uhr_stufe_6' },
    duo: { laterne: 'lichtstoss', maske: 'spiegelbild', kessel: 'lebenselixier', eisen: 'schulterstoss', schluessel: 'schattenhaut' },
  },
};

/** Ohne Auswahl alle Strategien spielen. Der kurze Test kann einen bekannten Sieg gezielt wiederholen. */
export function bestTry(mk, { beispiel, siegBis = 0, statistik } = {}) {
  const party = mk();
  const pfadFertigkeiten = () => Object.keys(party.pathwaySkills());
  const skills = [...pfadFertigkeiten(), 'attack', 'double'];
  const p2Skills = party.hasP2() ? party.withPlayer(2, pfadFertigkeiten, { quiet: true }) : null;
  let best = null;
  for (const [i, skill] of skills.entries()) for (const chain of [false, true]) for (const defend of [EXPERT, SKILLED]) {
    if (beispiel && (skill !== beispiel || !chain || defend !== EXPERT)) continue;
    const s = mk();
    const p2Skill = skill === 'attack' || skill === 'double' ? skill : (p2Skills?.[i] ?? 'attack');
    const { result, combat } = fight(s, ID, {
      defend, attack: SKILLED_HIT, skill: p2Skills ? [skill, p2Skill] : skill, chain,
      maxRounds: 250, healBelow: Math.round(s.maxHp * 0.5),
    });
    const details = `${s.pathway.id} Seq ${s.pathway.seq}, ${skill}, ${chain ? 'Kette' : 'Einzelzug'}, Runde ${combat.round}`;
    // Patt nach 250 Runden (perfekte Deckung, billige alte Fertigkeiten, Seb 07.12.) zählt wie eine Niederlage: man kommt nicht durch
    assert.ok(['won', 'lost'].includes(result.outcome) || combat.round >= 250, `${details}: kein Kampfergebnis`);
    assert.ok(Number.isFinite(combat.enemy.hp) && Number.isFinite(s.hp) && (!p2Skills || Number.isFinite(s.p2.hp)), details);
    if (statistik) {
      statistik.kaempfe++;
      statistik.laengster = Math.max(statistik.laengster, combat.round);
    }
    const r = { won: result.outcome === 'won', round: combat.round, hpLeft: combat.enemy.hp, state: s,
      skill, p2Skill: p2Skills ? p2Skill : null, chain, deckung: defend === EXPERT ? 'EXPERT' : 'SKILLED' };
    if (r.won && r.round <= siegBis) return r;
    if (!best || (r.won && !best.won) || (r.won === best.won && (r.won ? r.round < best.round : r.hpLeft < best.hpLeft))) best = r;
  }
  assert.ok(best, `Keine spielbare Strategie: ${beispiel}`);
  return best;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const statistik = { kaempfe: 0, laengster: 0 };
  for (const seq of [7, 6, 5, 4]) for (const pid of PATHS) for (const modus of ['solo', 'duo']) {
    const partner = pid === 'laterne' ? 'eisen' : 'laterne';
    const mk = () => modus === 'duo' ? pair(seq, pid, partner) : hero(seq, pid);
    const r = bestTry(mk, { statistik });
    console.log(JSON.stringify({ seed: 7, seq, pfad: pid, modus, partner: modus === 'duo' ? partner : null,
      ergebnis: r.won ? 'Sieg' : 'Niederlage', runde: r.round, gegnerLP: r.hpLeft, fertigkeit: r.skill,
      partnerFertigkeit: r.p2Skill, kette: r.chain, deckung: r.deckung }));
    assert.equal(r.won, seq === 4 || !!bekannteSiege[seq][modus][pid], `${pid}, Seq ${seq}, ${modus}`);
    if (seq === 4) assert.ok(r.round <= 30, `${pid}, Seq 4, ${modus}: ${r.round} Runden`);
  }
  console.log(JSON.stringify(statistik));
}
