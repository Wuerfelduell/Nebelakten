// Chronik (Seb 2026-11-29): sammelt aus dem Spielstand die eigene Geschichte. Rein lesend, ohne Phaser testbar.
//
// Nichts davon wird extra gespeichert: Kapitel kommen aus den Flags kapitel<n>_done und der Stadt der Karte, Fälle aus
// state.endings, Entscheidungen aus den besuchten Gesprächsknoten (core/QuestBuch.js), Aufstiege aus der Statistik je
// Kapitel (seqVon/seqBis) und der heutigen Sequenz, Begleiter aus Vertrauen, Einzelgänger-Status und Beziehungen,
// der Rivale aus state.rivalen. Deshalb zeigen auch alte Spielstände ihre Chronik (dann eben ohne Kapitelzahlen).
import { KAPITEL_FLAGS, KAPITEL_NAMEN } from './Statistik.js';
import { gruppeAusFall, aktuelleGruppe, questZusammenfassung, entscheidungsIndex, ersterAbsatz } from './QuestBuch.js';
import { COMPANIONS } from './Bonds.js';
import { rivaleName } from '../data/rivale.js';
import { WENDE_FAELLE, BEGLEITER_KAPITEL, KAPITEL_BILD } from '../data/chronik.js';

const kapAusGruppe = (g) => (g && /^k\d$/.test(g) ? Number(g.slice(1)) : null);

/** Pfad von Spieler n (der jeweils andere steht immer in state.p2). */
function pfadVon(state, n) {
  const ich = state.acting === 2 ? 2 : 1;
  return n === ich ? state.pathway : state.p2?.pathway;
}

/** Spielername (leer = „Spieler n“ bzw. im Einzelspiel „Du“). */
function nameVon(state, n, koop) {
  const name = state.playerNames?.[n - 1];
  return name || (koop ? `Spieler ${n}` : 'Du');
}

/** Stufenleiter des Pfades: Sequenz 9 bis zur heutigen, nach einem Pfadwechsel die oberen Stufen vom alten Pfad. */
function pfadLeiter(state, pw) {
  if (!pw?.id || !Number.isFinite(pw.seq)) return [];
  const out = [];
  for (let s = 9; s >= pw.seq; s--) {
    const pid = pw.wechsel?.von && s > pw.wechsel.ab ? pw.wechsel.von : pw.id;
    const p = state.content.pathways?.[pid];
    out.push({ seq: s, name: p?.seqs?.[s]?.name ?? '', pfad: p?.name ?? '' });
  }
  return out;
}

function spielerInfo(state, n, koop) {
  const pw = pfadVon(state, n);
  const p = pw?.id ? state.content.pathways?.[pw.id] : null;
  const r = state.rivalen?.[n === 2 ? 'p2' : 'p1'];
  const rivaleBekannt = r?.pid && (r.getroffen || ['verbuendet', 'erledigt', 'fort'].includes(r.status));
  return {
    n,
    name: nameVon(state, n, koop),
    pfad: p ? { id: pw.id, name: p.name, seq: pw.seq, seqName: p.seqs?.[pw.seq]?.name ?? '', wechselVon: pw.wechsel?.von ? state.content.pathways?.[pw.wechsel.von]?.name ?? null : null, leiter: pfadLeiter(state, pw) } : null,
    rivale: rivaleBekannt ? {
      name: rivaleName(r.pid, n),
      pfad: state.content.pathways?.[r.pid]?.name ?? '',
      seq: Number.isFinite(r.seq) ? r.seq : null,
      status: ['verbuendet', 'erledigt', 'fort'].includes(r.status) ? r.status : 'rivale',
      siege: Number.isFinite(r.siege) ? r.siege : 0,
      niederlagen: Number.isFinite(r.niederlagen) ? r.niederlagen : 0,
    } : null,
  };
}

/** Höchstes erreichtes Kapitel: beendete Kapitel + 1, die Stadt der Karte und Kapitel mit gelösten Fällen. */
function kapitelBis(state) {
  const fertig = KAPITEL_FLAGS.filter(([, f]) => state.flags.has(f)).map(([n]) => n);
  const fallKap = Object.keys(state.endings ?? {}).map((c) => kapAusGruppe(gruppeAusFall(c))).filter(Boolean);
  const hier = kapAusGruppe(aktuelleGruppe(state)) ?? 1;
  const bis = Math.max(hier, ...fallKap, ...fertig.map((n) => Math.min(7, n + 1)));
  return { bis: Math.min(7, bis), fertig: new Set(fertig) };
}

/** Entscheidungen zu einer Fallakte: die Antworten an Gabelungen ihrer Aufträge (höchstens max). */
function wahlenZuFall(state, caseId, endId, max = 3) {
  const out = [];
  // Die Antwort, die zum erreichten Ende geführt hat (falls ein Gespräch es auslöst), zuerst
  const seen = state.seenNodes instanceof Set ? state.seenNodes : new Set(state.seenNodes ?? []);
  const zumEnde = [];
  for (const list of entscheidungsIndex(state.content).values()) for (const e of list) if (endId && e.ending === endId && !zumEnde.some((z) => z.text === e.text)) zumEnde.push(e);
  const gewaehlt = zumEnde.find((e) => seen.has(e.key)) ?? (zumEnde.length === 1 ? zumEnde[0] : null);
  if (gewaehlt) out.push(gewaehlt.text);
  for (const [qid, q] of Object.entries(state.content.quests ?? {})) {
    if (q.case !== caseId || !state.quests?.[qid]) continue;
    for (const t of questZusammenfassung(state, qid, { max: 6 }).entscheidungen) if (!out.includes(t)) out.push(t);
  }
  return out.slice(0, max);
}

/** Sequenzwechsel eines Spielers in einem Kapitel als Eintrag (oder null). */
function aufstiegEintrag(state, n, von, bis, koop) {
  if (bis == null || von === bis || (von != null && bis > von)) return null;
  const pw = pfadVon(state, n);
  const pid = pw?.wechsel?.von && bis > pw.wechsel.ab ? pw.wechsel.von : pw?.id;
  const p = pid ? state.content.pathways?.[pid] : null;
  const wer = koop ? nameVon(state, n, koop) : null;
  return { art: von == null ? 'pfad' : 'aufstieg', spieler: n, wer, von: von ?? null, bis, titel: p?.seqs?.[bis]?.name ?? '', pfad: p?.name ?? '' };
}

function kapitelEintraege(state, n, koop) {
  const out = [];
  const cases = Array.isArray(state.content.cases) ? state.content.cases : [];
  for (const c of cases) {
    const endId = state.endings?.[c.id];
    if (!endId || kapAusGruppe(gruppeAusFall(c.id)) !== n) continue;
    const end = state.content.endings?.[endId];
    out.push({ art: WENDE_FAELLE.includes(c.id) ? 'wende' : 'fall', fall: c.id, ende: endId, titel: c.title ?? c.id, text: end?.title ?? '', zusammenfassung: end?.text ? ersterAbsatz(end.text, 200) : '', endeText: end?.text ?? '', wahl: wahlenZuFall(state, c.id, endId) });
  }
  // Aufstiege: eingefroren im Kapitelrückblick, im laufenden Kapitel bis heute
  const st = state.statDaten ?? null;
  const k = st?.kapitel?.[n];
  const laufend = !k && st?.lauf && kapitelBis(state).bis === n ? st.lauf : null;
  for (const p of [1, 2]) {
    if (p === 2 && !koop && !k?.sp?.[2]) continue;
    // Im laufenden Kapitel ohne Kampf fehlt der Startwert: dann gilt die Sequenz am Ende des Kapitels davor
    const vorher = st?.kapitel?.[n - 1]?.sp?.[p];
    const z = k?.sp?.[p] ?? laufend?.sp?.[p] ?? (laufend && vorher?.seqBis !== undefined ? { seqVon: vorher.seqBis } : null);
    if (!z || z.seqVon === undefined) continue;
    const bis = k ? z.seqBis : (pfadVon(state, p)?.id ? pfadVon(state, p).seq : null);
    const e = aufstiegEintrag(state, p, z.seqVon, bis, koop || !!k?.sp?.[2]);
    if (e) out.push(e);
  }
  for (const [id, kap] of Object.entries(BEGLEITER_KAPITEL)) {
    if (kap !== n || !begleiterBekannt(state, id)) continue;
    out.push({ art: 'begleiter', id, titel: state.content.npcs?.[id]?.name ?? id, wert: state.bonds?.[id] ?? 0 });
  }
  if (n === 7 && state.flags.has('k6_seq1_verzicht')) out.push({ art: 'verzicht' });
  return out;
}

const begleiterBekannt = (state, id) => Object.prototype.hasOwnProperty.call(state.bonds ?? {}, id) || (state.relations?.[id] ?? 0) !== 0;

/** Begleiter und Bekannte: Gefährten (Vertrauen), Einzelgänger mit Freund/Feind-Status, die engsten Beziehungen. */
function begleiterListe(state) {
  const out = [];
  for (const id of COMPANIONS) {
    if (!begleiterBekannt(state, id)) continue;
    out.push({ id, art: 'gefaehrte', name: state.content.npcs?.[id]?.name ?? id, wert: state.bonds?.[id] ?? 0 });
  }
  for (const [id, l] of Object.entries(state.content.loners?.list ?? {})) {
    const status = state.flags.has(`${id}_freund`) ? 'freund' : state.flags.has(`${id}_feind`) ? 'feind' : null;
    if (status) out.push({ id, art: 'einzelgaenger', name: l.name ?? id, status, pfad: state.content.pathways?.[l.pathway]?.name ?? '' });
  }
  const schon = new Set(out.map((b) => b.id));
  const freunde = Object.entries(state.relations ?? {})
    .filter(([id, v]) => v > 0 && !schon.has(id) && state.content.npcs?.[id] && (state.mood?.(id) ?? 'freundlich') === 'freundlich')
    .sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([id, v]) => ({ id, art: 'freund', name: state.content.npcs[id].name, wert: v }));
  return [...out, ...freunde];
}

function zahlen(state) {
  const g = state.statistikGesamt?.() ?? { zeit: 0, sp: {}, faelle: 0, neben: 0, seit: true };
  const sp = Object.values(g.sp ?? {});
  const sum = (k) => sp.reduce((a, z) => a + (z?.[k] ?? 0), 0);
  const stark = sp.reduce((a, z) => ((z?.schlag ?? 0) > (a?.schlag ?? 0) ? z : a), null);
  const erf = state.erfolgeStand?.();
  return {
    zeit: g.zeit ?? 0,
    faelle: g.faelle ?? 0,
    neben: g.neben ?? 0,
    kaempfe: sum('kaempfe'),
    siege: sum('siege'),
    schlag: stark?.schlag ?? 0,
    schlagGegner: stark?.schlagGegner ?? null,
    schaden: sum('schaden'),
    erfolge: erf && erf.alle ? { n: erf.slot, alle: erf.alle } : null,
    seit: !!g.seit,
  };
}

/** Bild eines Kapitels: Schlussbild des Wendepunkts (wenn es eins gibt), sonst die Kapitelkarte. */
function kapitelBild(eintraege, n) {
  const w = [...eintraege].reverse().find((e) => e.art === 'wende' || e.art === 'fall');
  return { szene: KAPITEL_BILD[n] ?? null, ende: w ? { id: w.ende, fall: w.fall } : null };
}

/**
 * Alle Daten der Chronik.
 * { titel, koop, ende, spieler: [...], kapitel: [{ n, name, fertig, laufend, zeit, siege, bild, eintraege }], begleiter, zahlen }
 */
export function chronikDaten(state) {
  state.checkStatistik?.();
  const koop = !!(state.hasP2?.() || state.p2);
  const { bis, fertig } = kapitelBis(state);
  const st = state.statDaten ?? null;
  const kapitel = [];
  const leer = !Object.keys(state.endings ?? {}).length && !fertig.size;
  for (let n = 1; n <= bis; n++) {
    const eintraege = kapitelEintraege(state, n, koop);
    const k = st?.kapitel?.[n];
    kapitel.push({
      n,
      name: KAPITEL_NAMEN[n] ?? '',
      fertig: fertig.has(n),
      laufend: !fertig.has(n) && n === bis,
      zeit: k ? k.zeit : null,
      siege: k ? Object.values(k.sp ?? {}).reduce((a, z) => a + (z?.siege ?? 0), 0) : null,
      bild: kapitelBild(eintraege, n),
      eintraege,
    });
  }
  return {
    titel: state.content.title ?? 'Nebelakten',
    koop,
    leer,
    ende: state.endings?.kapitel6 ?? null,
    spielEnde: state.flags.has('kapitel7_done'),
    spieler: (koop ? [1, 2] : [1]).map((n) => spielerInfo(state, n, koop)),
    kapitel,
    begleiter: begleiterListe(state),
    zahlen: zahlen(state),
  };
}
