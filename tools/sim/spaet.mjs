// Spätes Spiel: jeder Pfad, Seq 4 bis 1, solo und zu zweit, gegen Calderwick, Briarholt, Varrowmouth, Pfadviertel und Seq-1-Pfadgänger.
// node tools/sim/spaet.mjs [--seeds 4] [--only enc1,enc2] [--stage cw4,bh3] [--def skilled|expert] [--json out.json]
import { GameState } from '../../src/core/GameState.js';
import { Combat, isPrecise } from '../../src/core/Combat.js';
import { loadContent, seeded, SKILLED, EXPERT, SKILLED_HIT } from '../../tests/helpers.js';

const content = loadContent();
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const SEEDS = Array.from({ length: +(arg('--seeds') ?? 4) }, (_, i) => i + 1);
const ONLY = arg('--only')?.split(',');
const DEF = arg('--def') === 'expert' ? EXPERT : SKILLED;
const STAGE_ONLY = arg('--stage')?.split(',');
const PIDS = arg('--pfad')?.split(',') ?? Object.keys(content.pathways);
const zoneEnc = (z) => { const l = content.zones[z]?.encounters ?? []; return (Array.isArray(l) ? l : Object.keys(l)).map((e) => (typeof e === 'string' ? e : e.id ?? e.encounter)).filter((id) => content.encounters[id] && !/_phase\d|_rest$|_schwarm$/.test(id)); };
const pick = (zones) => zones.flatMap((z) => { const ids = zoneEnc(z); return [ids.find((i) => !content.encounters[i].elite && !content.encounters[i].boss), ids.find((i) => content.encounters[i].boss)].filter(Boolean); });
export const STAGES = [
  { key: 'cw4', seq: 4, weapon: 'vi_waffe_richterstab', encs: [...pick(['cw_alte_setzerei', 'cw_nullfundament']), 'o3_PFAD_verdau', 'o3_PFAD_herd3'] },
  { key: 'cw3', seq: 3, weapon: 'cwz_quittungsdegen', encs: [...pick(['cw_sortiergrube', 'cw_nullfundament']), 'o3_PFAD_herz', 'o3_PFAD_vize', 'k5s_sammler'] },
  { key: 'bh3', seq: 3, weapon: 'cwz_archivlanze', encs: [...pick(['bh_kaltes_palmhaus', 'bh_wurzelkammer']), 'hs2_halbgott_PFAD', 'hs2_heiliger_PFAD'] },
  { key: 'bh2', seq: 2, weapon: 'cwz_gleishammer', encs: [...pick(['bh_wurzelkammer__warm']), 'hs2_heiliger_PFAD', 'hs2_engel_1', 'hs2_engel_3', 'hs2_starling', 's1b_PFAD'] },
  { key: 'vm2', seq: 2, weapon: 'cwz_gleishammer', encs: ['vme_salzkruste', 'vme_pegelknecht', 'vme_pegelknecht_elite'] },
  { key: 'vm1', seq: 1, weapon: 'cwz_verbranntes_zepter', encs: ['vme_pegelknecht', 'vme_pegelknecht_elite', 'hs2_engel_3', 's1b_PFAD'] },
];
function equip(s, pid, seq, weapon) {
  s.addItem(weapon); s.equip(weapon); s.addItem('verband', 3); s.addItem('tonikum', 3);
  s.pathway = { id: pid, seq, digestion: 60 }; s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
}
export function party(pid, seq, weapon, duo, pid2 = pid) {
  const s = new GameState(content);
  equip(s, pid, seq, weapon);
  if (duo) { s.addP2(); s.withPlayer(2, () => equip(s, pid2, seq, weapon)); }
  return s;
}
export function play(s, enc, seed, def = DEF) {
  const c = new Combat(s, enc);
  c.rng = seeded(seed);
  let n = 0, k = 0, dealt = 0;
  const hp0 = c.foes ? c.foes.reduce((a, f) => a + f.enemy.maxHp, 0) : c.enemy.maxHp;
  const hit = (sk, bars) => Array.from({ length: bars }, () => SKILLED_HIT(k++, isPrecise(sk)));
  while (!c.outcome && c.round <= 60) {
    for (const p of [1, 2]) {
      if (!c.fighters[p] || c.fighters[p].down || c.outcome) continue;
      c.actor = p;
      c.on(p, () => { const h = ['tonikum', 'verband'].find((i) => s.itemCount(i)); if (s.hp < s.maxHp * 0.5 && h && c.canUseItem()) c.useItemNow(h); });
      const atk = c.on(p, () => s.weaponStats().atk);
      const score = (x) => (x.flat ?? x.mult * atk) * x.hits * (x.precise ? 0.7 : 1) + (x.burn ? x.burn[0] * x.burn[1] : 0); // erwarteter Schaden (Präzise nur mit gutem Takt voll)
      let guard = 0;
      while (!c.outcome && guard++ < 5) {
        const sk = c.skills().filter((x) => x.usable && x.cost > 0 && x.hits > 0 && !['blind', 'ward'].includes(x.id)).sort((a, b) => score(b) - score(a))[0];
        if (!sk) break;
        c.useSkill(sk.id, hit(sk, sk.hits));
      }
      if (!c.outcome) c.useSkill('attack', hit({ id: 'attack' }, 1));
    }
    if (c.outcome) break;
    do {
      const atk = c.nextEnemyAttack();
      if (atk) {
        for (const p of atk.targets) {
          const rs = atk.hits.map(() => { const r = def(n++); return r === 'parry' && atk.unparryable ? 'dodge' : r; });
          for (const r of rs) { c.resolveHit(atk, r, p); if (c.outcome) break; }
          if (!c.outcome && !c.fighters[p].down && rs.every((r) => r === 'parry')) c.riposte(p);
        }
        c.endEnemyTurn();
      }
    } while (!c.outcome && c.moreStrikes());
    if (!c.outcome) c.endRound();
  }
  const left = c.foes ? c.foes.reduce((a, f) => a + Math.max(0, f.enemy.hp), 0) : Math.max(0, c.enemy.hp);
  return { won: c.outcome === 'won', rounds: c.round, hp0, dpr: (hp0 - left) / Math.max(1, c.round), left: left / hp0 };
}
function stat(pid, st, enc, duo) {
  const r = SEEDS.map((seed) => { try { return play(party(pid, st.seq, st.weapon, duo), enc, seed); } catch (e) { return { err: e.message }; } });
  const err = r.find((x) => x.err); if (err) return { err: err.err };
  const w = r.filter((x) => x.won);
  return { win: w.length / r.length, rounds: w.length ? w.reduce((a, x) => a + x.rounds, 0) / w.length : null, dpr: r.reduce((a, x) => a + x.dpr, 0) / r.length, left: r.reduce((a, x) => a + x.left, 0) / r.length, hp0: r[0].hp0 };
}
const fmt = (x) => (x.err ? `ERR ${x.err.slice(0, 30)}` : x.win ? `${Math.round(x.win * 100)}%/${x.rounds.toFixed(0)}r` : `0%(${Math.round(x.left * 100)}übrig)`);
if (process.argv[1]?.endsWith('spaet.mjs')) {
  const out = [];
  for (const st of STAGES) {
    if (STAGE_ONLY && !STAGE_ONLY.includes(st.key)) continue;
    for (const e0 of st.encs) {
      if (ONLY && !ONLY.some((o) => e0.startsWith(o))) continue;
      for (const duo of [false, true]) {
        const line = { stage: st.key, enc: e0, duo };
        const cells = [];
        for (const pid of PIDS) { const enc = e0.replace('PFAD', pid); if (!content.encounters[enc]) { cells.push(`${pid}:-`); continue; } const x = stat(pid, st, enc, duo); line[pid] = x; cells.push(`${pid}:${fmt(x)}·${Math.round(x.dpr ?? 0)}`); line.hp0 = x.hp0; }
        out.push(line);
        console.log(`${st.key} ${duo ? 'DUO ' : 'solo'} ${e0} [${line.hp0}] | ${cells.join(' ')}`);
      }
    }
  }
  if (arg('--json')) (await import('node:fs')).writeFileSync(arg('--json'), JSON.stringify(out, null, 1));
}
