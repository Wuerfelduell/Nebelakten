// Bericht aus dem Ergebnis von tools/sim/kettlegate.mjs (--json): Auffälligkeiten als Liste, dann Tabellen je Verlauf und Spielertyp.
// node tools/sim/kettlegate_bericht.mjs ergebnis.json > bericht.md
import { readFileSync } from 'node:fs';

const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const PFAD = { laterne: 'Laterne', faden: 'Faden', maske: 'Maske', echo: 'Echo', kessel: 'Kessel', eisen: 'Eisen', schluessel: 'Schlüssel', sq_waage: 'Waage', sq_moor: 'Moor', sq_uhr: 'Uhr', '–': 'ohne Pfad' };
const PROF = { normal: 'Normal', geuebt: 'Geübt' };
const VERL = { '–': 'ohne Pfad', planmaessig: 'planmäßig', schnell: 'schnell' };
const pct = (x) => Math.round(x * 100);
const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const out = [];
const say = (s = '') => out.push(s);
const solo = rows.filter((r) => r.solo && !r.solo.err);
const koop = rows.filter((r) => r.paar && !r.koop.err);
const errs = rows.filter((r) => r.solo?.err || r.koop?.err);
const pfade = [...new Set(solo.map((r) => r.pfad))].filter((p) => p !== '–');
const verl = [...new Set(solo.map((r) => r.verlauf))];
const profs = [...new Set(solo.map((r) => r.profil))];
const ZIEL = 0.5; // Seb: ein normaler Spieler soll einen Boss etwa im zweiten Versuch schaffen

// --- Auffälligkeiten ---------------------------------------------------------------------------------------
const funde = [];
const groupBy = (list, f) => list.reduce((m, r) => m.set(f(r), [...(m.get(f(r)) ?? []), r]), new Map());
for (const [, list] of groupBy(solo.filter((r) => r.profil === 'normal' && r.rang === 'Boss' && r.art === 'Story'), (r) => `${r.verlauf}|${r.enc}`)) {
  const a = avg(list.map((r) => r.solo.win));
  const easy = a > 0.8;
  funde.push({ w: easy ? 2 : 1, text: `${list[0].name} (Fall ${list[0].fall}, ${VERL[list[0].verlauf]}): Normal allein Ø ${pct(a)} % je Versuch${easy ? `, Ziel ~${pct(ZIEL)} %: deutlich zu leicht` : ''}. Schwächste Pfade: ${list.sort((x, y) => x.solo.win - y.solo.win).slice(0, 3).map((r) => `${PFAD[r.pfad]} ${pct(r.solo.win)} %`).join(', ')}.` });
}
for (const [, list] of groupBy(solo.filter((r) => r.profil === 'normal' && r.pfad !== '–'), (r) => `${r.verlauf}|${r.enc}`)) {
  const med = [...list.map((r) => r.solo.win)].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  const weak = list.filter((r) => med - r.solo.win >= 0.25);
  if (weak.length) funde.push({ w: 2, text: `${list[0].name} (Fall ${list[0].fall}, ${VERL[list[0].verlauf]}): Pfad fällt ab: ${weak.map((r) => `${PFAD[r.pfad]} ${pct(r.solo.win)} %`).join(', ')} (Median ${pct(med)} %).` });
}
const bossNormal = solo.filter((r) => r.profil === 'normal' && r.art !== 'Story' && r.rang !== 'Boss');
const nonBossEasy = avg(bossNormal.map((r) => r.solo.win));
funde.push({ w: 1, text: `Alle Nicht-Boss-Kämpfe (Normal, allein): Ø ${pct(nonBossEasy)} % Siegchance.` });
for (const [, list] of groupBy(koop.filter((r) => r.profil === 'normal'), (r) => `${r.verlauf}|${r.enc}`)) {
  const s = solo.filter((r) => r.profil === 'normal' && r.verlauf === list[0].verlauf && r.enc === list[0].enc);
  const ka = avg(list.map((r) => r.koop.win));
  const sa = avg(s.map((r) => r.solo.win));
  if (sa - ka >= 0.1) funde.push({ w: 2, text: `${list[0].name} (${VERL[list[0].verlauf]}): zu zweit schwerer als allein (Koop Ø ${pct(ka)} %, allein Ø ${pct(sa)} %).` });
  const bad = list.filter((r) => r.koop.win < 0.75);
  if (bad.length) funde.push({ w: 1, text: `${list[0].name} (${VERL[list[0].verlauf]}): schwache Koop-Paare: ${bad.sort((a, b) => a.koop.win - b.koop.win).slice(0, 5).map((r) => `${r.paar.map((p) => PFAD[p]).join('+')} ${pct(r.koop.win)} %`).join(', ')}.` });
}
for (const r of errs.slice(0, 5)) funde.push({ w: 3, text: `Simulationsfehler bei ${r.enc}: ${r.solo?.err ?? r.koop?.err}` });

say('# Kettlegate-Balance: Simulation');
say();
say('Zelle = Siegchance je Versuch in % / Ø Runden bei Sieg. Koop = Mittel über alle Paare verschiedener Pfade (schwächstes Paar in Klammern).');
say();
say('## Auffälligkeiten');
say();
for (const f of funde.sort((a, b) => b.w - a.w)) say(`- ${f.text}`);
say();
for (const v of verl) for (const p of profs) {
  const fr = solo.filter((r) => r.verlauf === v && r.profil === p);
  if (!fr.length) continue;
  const ps = v === '–' ? ['–'] : pfade;
  say(`## ${VERL[v]}, Spielertyp ${PROF[p]}`);
  say();
  say(`| Fall | Kampf | Art | ${ps.map((x) => PFAD[x]).join(' | ')} | Koop |`);
  say(`|---|---|---|${ps.map(() => '---').join('|')}|---|`);
  for (const enc of [...new Set(fr.map((r) => r.enc))]) {
    const er = fr.filter((r) => r.enc === enc);
    const kr = koop.filter((r) => r.verlauf === v && r.profil === p && r.enc === enc);
    const kw = kr.map((r) => r.koop.win);
    const kcell = kr.length ? `${pct(avg(kw))} (${pct(Math.min(...kw))})` : '';
    say(`| ${er[0].fall} | ${er[0].name} | ${er[0].art}${er[0].rang !== 'normal' ? ` ${er[0].rang}` : ''} | ${ps.map((x) => { const r = er.find((y) => y.pfad === x); return r ? `${pct(r.solo.win)}/${r.solo.rounds?.toFixed(0) ?? '-'}` : ''; }).join(' | ')} | ${kcell} |`);
  }
  say();
}
console.log(out.join('\n'));
