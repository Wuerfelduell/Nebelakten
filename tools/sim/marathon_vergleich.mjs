// Vergleich: Sebs Kampf-Marathon-Log (Testmodus, „Log kopieren“ oder „Log herunterladen“) gegen den Bot (tools/sim/marathon.mjs --json).
// node tools/sim/marathon_vergleich.mjs seb.txt|kampfprotokoll.json bot.json [--md vergleich.md]
// Je Kampf: Sebs Versuche (Sieg/Niederlage, Runden, Restleben) neben Siegquote, Ø Runden und Ø Restleben je Bot-Profil.
// Auffällig: Seb verliert, wo der Bot fast immer gewinnt (oder umgekehrt), oder Runden/Restleben weichen stark ab.
import { readFileSync, writeFileSync } from 'node:fs';

const AUSGANG = { Sieg: 'won', Niederlage: 'lost', Flucht: 'fled', entkommen: 'escaped', verschont: 'spared', 'Sofortsieg (Gestalt)': 'sofort', 'übersprungen': 'skip' };

/** Liest Zeilen im Format von marathonLogZeile (core/TestMarathon.js). */
export function logLesen(text) {
  const out = [];
  for (const zeile of String(text).split(/\r?\n/)) {
    const m = /^#(\d+) K(\d) (.+?) \[([^\]]+)\] · Seq (\d) · (.+?)(?: in (\d+) Runden)?(?: \((\d+) Kämpfe\))?(?: · Rest ([^·]+?))?(?: · Versuch (\d+))?\s*$/.exec(zeile.trim());
    if (!m) continue;
    const rest = m[9] ? [...m[9].matchAll(/P(\d) (\d+)\/(\d+)/g)].map((r) => ({ p: +r[1], hp: +r[2], max: +r[3] })) : null;
    out.push({ nr: +m[1], kapitel: +m[2], name: m[3], id: m[4], seq: +m[5], ausgang: AUSGANG[m[6]] ?? m[6], runden: m[7] ? +m[7] : null, rest, restAnteil: rest?.length ? Math.min(...rest.map((r) => r.hp / r.max)) : null, versuch: m[10] ? +m[10] : 1 });
  }
  return out;
}

/**
 * Kampfprotokoll (Pause → Statistik → Kampfprotokoll → Exportieren, core/Kampfprotokoll.js) in Log-Einträge umsetzen.
 * Nur Kämpfe im Testmodus; Restleben = Leben vor dem Aufrappeln (hpEnde) durch Höchstleben, kleinster Wert der Spieler.
 */
export function protokollLesen(daten) {
  const AUS = { won: 'won', lost: 'lost', fled: 'fled', escaped: 'escaped', spared: 'spared' };
  return (daten.kaempfe ?? []).filter((k) => k.testmodus !== false && k.gegner).map((k, i) => {
    const sp = Object.values(k.spieler ?? {});
    const rest = sp.map((p, j) => ({ p: j + 1, hp: Math.max(0, Math.round(p.hpEnde ?? 0)), max: p.maxHp ?? p.lage?.maxHp ?? 1 }));
    return { nr: i + 1, id: k.gegner, name: k.name ?? k.gegner, seq: sp[0]?.seq ?? null, ausgang: AUS[k.ausgang] ?? k.ausgang, runden: k.runden ?? null,
      rest, restAnteil: rest.length ? Math.min(...rest.map((r) => r.hp / r.max)) : null, versuch: 1 };
  });
}

/** Liest Sebs Datei: Marathon-Log (Text) oder exportiertes Kampfprotokoll (JSON). */
export function sebLesen(text) {
  const t = String(text).trim();
  if (t.startsWith('{')) { const d = JSON.parse(t); if (d.art === 'nebelakten-kampfprotokoll') return protokollLesen(d); }
  return logLesen(t);
}

const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)} %`);
const zahl = (x) => (x == null ? '–' : x.toFixed(1));

/** Vergleicht. Ergebnis: { zeilen, auffaellig, summe }. */
export function vergleichen(seb, bot) {
  const je = new Map();
  for (const e of seb) if (e.ausgang !== 'skip') (je.get(e.id) ?? je.set(e.id, []).get(e.id)).push(e);
  const profile = bot.meta?.profile ?? Object.keys(bot.kaempfe?.[0]?.profile ?? {});
  const zeilen = [];
  for (const k of bot.kaempfe) {
    const v = je.get(k.id);
    if (!v) continue;
    const siege = v.filter((x) => x.ausgang === 'won' || x.ausgang === 'sofort');
    const s = { versuche: v.length, siege: siege.length, quote: siege.length / v.length, runden: siege.length ? siege.reduce((a, x) => a + (x.runden ?? 0), 0) / siege.length : null, rest: siege.length ? siege.reduce((a, x) => a + (x.restAnteil ?? 0), 0) / siege.length : null };
    const hinweise = [];
    for (const p of profile) {
      const b = k.profile[p];
      if (!b || b.sieg == null) continue;
      if (s.quote === 0 && b.sieg >= 0.75) hinweise.push(`Seb verliert, Bot ${p} gewinnt ${pct(b.sieg)}`);
      if (s.quote === 1 && b.sieg <= 0.25) hinweise.push(`Seb gewinnt, Bot ${p} nur ${pct(b.sieg)}`);
      if (s.runden && b.runden && (s.runden > b.runden * 1.6 + 1 || b.runden > s.runden * 1.6 + 1)) hinweise.push(`Runden Seb ${zahl(s.runden)} / Bot ${p} ${zahl(b.runden)}`);
      if (s.rest != null && b.rest != null && Math.abs(s.rest - b.rest) >= 0.35) hinweise.push(`Restleben Seb ${pct(s.rest)} / Bot ${p} ${pct(b.rest)}`);
    }
    zeilen.push({ ...k, seb: s, hinweise });
  }
  const summe = { kaempfe: zeilen.length, sebSiegquote: zeilen.length ? zeilen.reduce((a, z) => a + z.seb.quote, 0) / zeilen.length : null };
  for (const p of profile) summe[p] = zeilen.length ? zeilen.reduce((a, z) => a + (z.profile[p]?.sieg ?? 0), 0) / zeilen.length : null;
  return { zeilen, auffaellig: zeilen.filter((z) => z.hinweise.length), summe, profile };
}

export function markdown({ zeilen, auffaellig, summe, profile }, meta = {}) {
  const kopf = `| # | Kampf | Seq | Seb (Siege/Versuche, Ø Runden, Ø Rest) | ${profile.map((p) => `Bot ${p} (Sieg, Runden, Rest)`).join(' | ')} |`;
  const trenner = `|---|---|---|---|${profile.map(() => '---|').join('')}`;
  const zeile = (z) => `| ${z.nr} | ${z.name} \`${z.id}\` | ${z.seq} | ${z.seb.siege}/${z.seb.versuche}, ${zahl(z.seb.runden)}, ${pct(z.seb.rest)} | ${profile.map((p) => { const b = z.profile[p]; return b ? `${pct(b.sieg)}, ${zahl(b.runden)}, ${pct(b.rest)}` : '–'; }).join(' | ')} |`;
  return [
    `# Kampf-Marathon: Seb gegen Bot`,
    '',
    `Bot: Pfad ${meta.pfade?.[1] ?? '?'}${meta.pfade?.[2] ? ` + ${meta.pfade[2]}` : ''}, ${meta.elite ? 'mit' : 'ohne'} Elite, ${meta.seeds ?? '?'} Startwerte je Kampf, Gestalt: ${meta.gestalt ?? '?'}.`,
    `Verglichen: ${summe.kaempfe} Kämpfe. Siegquote Seb ${pct(summe.sebSiegquote)}${profile.map((p) => `, Bot ${p} ${pct(summe[p])}`).join('')}.`,
    '',
    `## Auffällig (${auffaellig.length})`,
    '',
    ...(auffaellig.length ? auffaellig.map((z) => `- #${z.nr} ${z.name} (Seq ${z.seq}): ${z.hinweise.join('; ')}`) : ['- nichts']),
    '',
    '## Alle verglichenen Kämpfe',
    '',
    kopf, trenner, ...zeilen.map(zeile),
    '',
  ].join('\n');
}

const main = () => {
  const [sebDatei, botDatei] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  if (!sebDatei || !botDatei) { console.error('Aufruf: node tools/sim/marathon_vergleich.mjs seb.txt bot.json [--md vergleich.md]'); process.exit(1); }
  const seb = sebLesen(readFileSync(sebDatei, 'utf8'));
  const bot = JSON.parse(readFileSync(botDatei, 'utf8'));
  const md = markdown(vergleichen(seb, bot), bot.meta);
  const i = process.argv.indexOf('--md');
  if (i > 0) writeFileSync(process.argv[i + 1], md);
  console.log(md);
};

if (import.meta.url === `file://${process.argv[1]}`) main();
