// node tools/balance/hv-tempo.mjs
// Ausgewählte Aufträge und Erst-/Wiederholungssiege. Die Zahlen sind Beiträge zur
// Verdauung bei erfolgreicher Erledigung. Kampfdauer und Siegwahrscheinlichkeit
// sind hier keine Modellgrößen. Für die Quellen der Profile siehe HV_balance_aufstieg_bericht.md.
import { loadContent } from '../../tests/helpers.js';
import { GameState } from '../../src/core/GameState.js';
import { travelDestinations } from '../../src/core/Travel.js';
import { gildeFlag } from '../../src/data/seqHoch.js';
import { BOSS_DIGEST_FIXED, DIGEST_RATE } from '../../src/core/Pathways.js';
import { VERDAU_PROBE_WIN } from '../../src/core/VerdauProbe.js';
import { VIERTEL_VERDAU, viertelArt, nachhallPct } from '../../src/data/seq3Weg.js';
import { AUFGABEN } from '../../src/data/nebenaufgaben.js';
import { JAGDEN, LIEFERUNGEN, SPUR } from '../../src/data/dunscarAnschlag.js';

const content = loadContent();
const sum = (values) => values.reduce((a, b) => a + b, 0);
const qCash = (quests) => sum(quests.map((q) => q.lohn?.geld ?? q.geld));
const digest = (quests) => sum(quests.map((q) =>
  q.lohn ? q.lohn.digest + (q.seiten?.length ?? 0) * (q.lohn.seiteDigest ?? 0) : q.digest));
const bossCount = (gap) => Math.ceil(Math.max(0, gap) / BOSS_DIGEST_FIXED);

// Je ein eigener neuer Trank, gewöhnliche Einzelhandlungen, neutraler Verdauungsbonus.
for (const [pid, action] of [['eisen', 'combat_win'], ['kessel', 'brew']]) {
  const weight = content.pathways[pid].digest[action];
  for (const seq of [9, 8, 7, 6, 5]) {
    const points = weight * DIGEST_RATE[seq];
    console.log(`${pid} Seq ${seq}: ${points.toFixed(3)} je ${action}, ${Math.ceil(100 / points)} allein für 100 %`);
  }
}

const dunscar = AUFGABEN.filter((q) => q.stadt === 'ds');
const regionBosses = Object.entries(content.maps).filter(([id]) => id.startsWith('ds_'))
  .flatMap(([, m]) => m.roamers ?? []).filter((r) => r.boss && r.respawn && !r.kgj);
const regular = [
  ...dunscar.filter((q) => ['hauer', 'lohntueten'].includes(q.id)),
  ...JAGDEN.slice(0, 3), LIEFERUNGEN[0],
];
const full = [...dunscar, ...JAGDEN, ...LIEFERUNGEN];
for (const [name, quests, bosses] of [['Auswahl', regular, 3], ['Vollständig', full, regionBosses.length]]) {
  const fixed = digest(quests) + bosses * BOSS_DIGEST_FIXED;
  console.log(`K3 ${name}: expliziter Lohn ${qCash(quests)} S, Festverdauung ${digest(quests)} + ${bosses} Gebietsbosse × ${BOSS_DIGEST_FIXED} = ${fixed}. Rest ${100 - fixed}, aus dem Bossminimum allein weitere ${bossCount(100 - fixed)} Siege.`);
}
const spur = SPUR.marken.length * SPUR.markeDigest + SPUR.bote.digest + SPUR.hueter.digest;
console.log(`Spur des Alten nach Suchfreigabe: ${spur} nominal, auf Seq 4 noch ${(spur * DIGEST_RATE[4] / DIGEST_RATE[5]).toFixed(1)} Punkte aus Effekten.`);

// Alle angegebenen Kämpfe sind Erstbegegnungen desselben eigenen Viertels.
const guildEncounters = Object.entries(content.encounters)
  .filter(([id]) => id.startsWith('o3_eisen_') && viertelArt(id));
const ordinaryGuild = guildEncounters.filter(([id]) => !/_(herd5|herd6|herz)$/.test(id));
for (const [name, targets, trials] of [['Teilroute', ordinaryGuild, 1], ['Alle, ohne Prüfstein', guildEncounters, 0]]) {
  const points = sum(targets.map(([id, enc]) =>
    VIERTEL_VERDAU.sieg + VIERTEL_VERDAU.erst[viertelArt(id)] + (enc.boss ? BOSS_DIGEST_FIXED : 0)));
  console.log(`K4 ${name}: ${targets.length} Erstsiege, Resonanz + Bossminimum ${points}; mit ${trials} bestandenem Prüfstein: ${points + trials * VERDAU_PROBE_WIN}.`);
}
const sites = content.heimkehr.nachhall.length;
for (const [seq, count] of [[3, sites / 3], [3, sites], [2, 0], [2, sites]]) {
  const points = count * nachhallPct(seq);
  console.log(`Seq ${seq}: ${count} unbenutzte Nachhallorte = ${points} Punkte, danach aus dem Bossminimum allein ${bossCount(100 - points)} Siege.`);
}

// Derselbe Filter wie beim Öffnen der Stadtkarte; die Sichtbarkeit gilt pro Handelndem.
const state = new GameState(content);
state.map = 'cw_gleisfuss';
state.flags.add('k4_arrived');
state.pathway = { id: 'eisen', seq: 4, digestion: 0 };
state.gildeTick();
const visibleDistricts = () => travelDestinations(state, state.map)
  .filter((d) => d.map.startsWith('o3_')).map((d) => d.map).join(', ');
console.log(`Solo Eisen: Nachbargilde bekannt = ${state.flags.has(gildeFlag('sq_waage', 'bekannt'))}, Reiseziele = ${visibleDistricts()}`);
state.addP2();
state.p2.pathway = { id: 'sq_waage', seq: 4, digestion: 0 };
state.gildeTick();
for (const player of [1, 2]) {
  const destinations = state.withPlayer(player, visibleDistricts, { quiet: true });
  console.log(`Koop P${player}: Reiseziele = ${destinations}`);
}
