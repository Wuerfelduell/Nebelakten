// Auftragstagebuch (Seb 2026-11-29: „Quest-Tagebuch übersichtlicher machen“): Gruppierung nach Kapitel und Stadt,
// Filter, Zusammenfassung erledigter Aufträge mit den eigenen Entscheidungen.
//
// Kapitel kommen aus der Fallakte des Auftrags (case_* = Kapitel 1, kapitel2/k2a_* = 2 …), Nebenaufträge (case 'side')
// aus der Stadt, in der sie vergeben werden (Gespräch mit start_quests), sonst aus den Zielorten ihrer Schritte.
// Entscheidungen werden nicht extra mitgeschrieben, sondern aus den besuchten Gesprächsknoten (seenNodes) gelesen:
// So zeigen auch alte Spielstände, wie man sich entschieden hat. Als Entscheidung gilt eine Antwort an einer Gabelung
// (mindestens zwei Antworten, die zu verschiedenen Folgen führen und nicht zur Frage zurückkehren), deren Folge den
// Auftrag betrifft: sie schließt ihn ab, setzt ein Flag, das einer seiner Schritte verlangt, oder löst sein Ende aus.
import { journalQuestVisible } from './journal.js';

/** Gruppen in Spielreihenfolge. `city`: Stadt, nach der Nebenaufträge einsortiert werden. */
export const QUEST_GRUPPEN = [
  { id: 'k1', kap: 1, city: 'kettlegate', name: 'Kettlegate' },
  { id: 'k2', kap: 2, city: 'wexmoor', name: 'Wexmoor' },
  { id: 'k3', kap: 3, city: 'dunscar', name: 'Dunscar' },
  { id: 'k4', kap: 4, city: 'calderwick', name: 'Calderwick' },
  { id: 'k5', kap: 5, city: 'briarholt', name: 'Briarholt' },
  { id: 'k6', kap: 6, city: 'himmel', name: 'Der zweite Aufstieg' },
  { id: 'k7', kap: 7, city: 'varrowmouth', name: 'Varrowmouth' },
  { id: 'sonst', kap: null, city: null, name: 'Unterwegs' },
];
const GRUPPE_BY_ID = Object.fromEntries(QUEST_GRUPPEN.map((g) => [g.id, g]));
const GRUPPE_BY_CITY = Object.fromEntries(QUEST_GRUPPEN.filter((g) => g.city).map((g) => [g.city, g.id]));

/** Statusfilter (←/→ im Notizbuch). */
export const QUEST_FILTER = [
  { id: 'alle', name: 'Alle' },
  { id: 'offen', name: 'Offen' },
  { id: 'haupt', name: 'Hauptfälle' },
  { id: 'neben', name: 'Nebenaufträge' },
  { id: 'erledigt', name: 'Erledigt' },
];

/** Kapitelgruppe aus der Fallakte; null für Nebenfälle. */
export function gruppeAusFall(caseId) {
  const c = String(caseId ?? '');
  if (!c || c === 'side') return null;
  if (/^case_/.test(c)) return 'k1';
  if (/^(kapitel2|k2a_)/.test(c)) return 'k2';
  if (/^(kapitel3|k3_)/.test(c)) return 'k3';
  if (/^(kapitel4|cwa_)/.test(c)) return 'k4';
  if (/^kapitel5/.test(c)) return 'k5';
  if (c === 'kapitel6_aufstieg2') return 'k6';
  if (/^kapitel6/.test(c)) return 'k7'; // Varrowmouth: Fallakte „kapitel6“, im Spiel Kapitel 7 (data/varrowmouth.js)
  return null;
}

const ORDER = Object.keys(GRUPPE_BY_CITY);
const earliest = (cities) => [...cities].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))[0];

const homeCache = new WeakMap();
/** Stadt, in der ein Nebenauftrag vergeben wird (Gespräch oder Objekt mit start_quests), sonst die seiner Zielorte. */
function homeCities(content) {
  if (homeCache.has(content)) return homeCache.get(content);
  const start = new Map();
  const add = (map, id, city) => { if (!map.has(id)) map.set(id, new Set()); map.get(id).add(city); };
  for (const map of Object.values(content.maps ?? {})) {
    const city = map.city ?? 'kettlegate';
    const dialogues = [...(map.npcs ?? []).map((n) => n.dialogue ?? content.npcs?.[n.id]?.dialogue), ...(map.interactables ?? []).map((i) => i.dialogue)];
    for (const id of dialogues) for (const node of Object.values(content.dialogues?.[id]?.nodes ?? {})) for (const q of node.start_quests ?? []) add(start, q, city);
    for (const it of map.interactables ?? []) for (const q of it.effects?.start_quests ?? []) add(start, q, city);
  }
  const out = new Map();
  for (const [id, q] of Object.entries(content.quests ?? {})) {
    if (q.city && GRUPPE_BY_CITY[q.city]) { out.set(id, q.city); continue; }
    if (start.has(id)) { out.set(id, earliest(start.get(id))); continue; }
    const t = new Set();
    for (const step of q.steps ?? []) { const m = content.maps?.[step.target?.map]; if (m) t.add(m.city ?? 'kettlegate'); }
    for (const lead of Array.isArray(q.lead) ? q.lead : [q.lead]) { const m = content.maps?.[lead?.target?.map]; if (m) t.add(m.city ?? 'kettlegate'); }
    if (t.size) out.set(id, earliest(t));
  }
  homeCache.set(content, out);
  return out;
}

/** Gruppe eines Auftrags: Kapitel aus der Fallakte, sonst die Stadt; ohne beides „Unterwegs“. */
export function questGruppe(state, id) {
  const q = state.content.quests?.[id];
  const g = gruppeAusFall(q?.case);
  if (g) return g;
  const city = homeCities(state.content).get(id);
  return GRUPPE_BY_CITY[city] ?? 'sonst';
}

/** Gruppe, in der man gerade spielt (Stadt der aktuellen Karte). */
export function aktuelleGruppe(state) {
  const city = state.content.maps?.[state.map]?.city ?? 'kettlegate';
  return GRUPPE_BY_CITY[city] ?? 'k1';
}

export function gruppeTitel(g) {
  const def = GRUPPE_BY_ID[g] ?? GRUPPE_BY_ID.sonst;
  return def.kap ? { kap: def.kap, name: def.name } : { kap: null, name: def.name };
}

const passt = (state, id, filter) => {
  const st = state.quests[id];
  const kind = state.content.quests[id]?.kind;
  if (filter === 'offen') return st === 'active';
  if (filter === 'erledigt') return st !== 'active';
  if (filter === 'haupt') return kind === 'main';
  if (filter === 'neben') return kind !== 'main';
  return true;
};

/**
 * Sichtbare Aufträge, gruppiert und gefiltert.
 * Ergebnis: { gruppen: [{ id, kap, name, offen: [ids], erledigt: [ids], aktuell }], zaehler: { filterId: n }, kapitel: [gruppenIds mit Aufträgen] }
 * `kapitel`: 'alle' oder eine Gruppen-Id.
 */
export function questUebersicht(state, { filter = 'alle', kapitel = 'alle' } = {}) {
  const ids = Object.keys(state.quests).filter((id) => state.content.quests?.[id] && journalQuestVisible(state, id));
  const hier = aktuelleGruppe(state);
  const byGroup = new Map();
  for (const id of ids) {
    const g = questGruppe(state, id);
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g).push(id);
  }
  const kapitelIds = QUEST_GRUPPEN.map((g) => g.id).filter((g) => byGroup.has(g));
  const inKapitel = (id) => kapitel === 'alle' || questGruppe(state, id) === kapitel;
  const zaehler = Object.fromEntries(QUEST_FILTER.map((f) => [f.id, ids.filter((id) => inKapitel(id) && passt(state, id, f.id)).length]));
  const rank = (id) => (state.tracked === id ? 0 : 1) * 10 + (state.content.quests[id].kind === 'main' ? 0 : 1);
  const gruppen = [];
  for (const g of QUEST_GRUPPEN) {
    if (kapitel !== 'alle' && g.id !== kapitel) continue;
    const list = (byGroup.get(g.id) ?? []).filter((id) => passt(state, id, filter));
    if (!list.length) continue;
    const offen = list.filter((id) => state.quests[id] === 'active').sort((a, b) => rank(a) - rank(b));
    const erledigt = list.filter((id) => state.quests[id] !== 'active');
    gruppen.push({ id: g.id, kap: g.kap, name: g.name, offen, erledigt, aktuell: g.id === hier });
  }
  // Laufende Stadt zuerst, danach die übrigen von neu nach alt (spätere Kapitel oben)
  gruppen.sort((a, b) => (b.aktuell - a.aktuell) || ((b.kap ?? 0) - (a.kap ?? 0)));
  return { gruppen, zaehler, kapitel: kapitelIds, total: ids.length };
}

// --- Entscheidungen -------------------------------------------------------------------------------------------------

const targetsOf = (spec) => (spec == null ? [] : typeof spec === 'string' ? [spec] : Array.isArray(spec) ? spec.map((v) => v?.node).filter(Boolean) : []);
const hatFolge = (n) => !!n && !!(n.sets_flags?.length || n.complete_quests?.length || n.ending || n.honor || n.combat || n.start_quests?.length);

function flagsIn(o, out = new Set()) {
  if (!o || typeof o !== 'object') return out;
  for (const [k, v] of Object.entries(o)) {
    if (/flags$/.test(k) && Array.isArray(v)) v.forEach((f) => out.add(f));
    else if (k === 'requires_n_flags' && Array.isArray(v?.of)) v.of.forEach((f) => out.add(f));
    else if (v && typeof v === 'object') flagsIn(v, out);
  }
  return out;
}

const indexCache = new WeakMap();
/**
 * Alle Gabelungen der Gespräche, die einen Auftrag betreffen: questId → [{ key: 'dialog.knoten', text, ending? }].
 * `key` ist der erste Knoten nach der Antwort; ist er besucht, hat man diese Antwort gewählt.
 */
export function entscheidungsIndex(content) {
  if (indexCache.has(content)) return indexCache.get(content);
  const flagQuests = new Map();
  for (const [id, q] of Object.entries(content.quests ?? {})) {
    for (const f of flagsIn((q.steps ?? []).map((s) => s.done))) {
      if (!flagQuests.has(f)) flagQuests.set(f, new Set());
      flagQuests.get(f).add(id);
    }
  }
  const out = new Map();
  const push = (q, entry) => {
    if (!out.has(q)) out.set(q, []);
    const list = out.get(q);
    if (!list.some((e) => e.key === entry.key && e.text === entry.text)) list.push(entry);
  };
  for (const [did, d] of Object.entries(content.dialogues ?? {})) {
    const nodes = d.nodes ?? {};
    for (const [pid, p] of Object.entries(nodes)) {
      const choices = (p.choices ?? []).filter((c) => c.next && c.text);
      if (choices.length < 2) continue;
      // Folgeknoten einer Antwort: der Knoten selbst und eine kurze lineare Kette (nur ein „Weiter“), höchstens drei Schritte
      const kette = (nid, tiefe = 0, seen = new Set()) => {
        const n = nodes[nid];
        if (!n || seen.has(nid)) return [];
        seen.add(nid);
        const res = [[nid, n]];
        const nc = (n.choices ?? []).filter((c) => c.next);
        if (tiefe < 3 && nc.length === 1) for (const t of targetsOf(nc[0].next)) if (t !== pid) res.push(...kette(t, tiefe + 1, seen));
        return res;
      };
      const zurueck = (nid) => (nodes[nid]?.choices ?? []).some((c) => targetsOf(c.next).includes(pid));
      const zweige = choices.map((c) => ({ c, first: targetsOf(c.next), nodes: targetsOf(c.next).flatMap((t) => kette(t)) }))
        .filter((z) => z.nodes.some(([, n]) => hatFolge(n)) && !z.nodes.some(([nid]) => zurueck(nid)));
      if (zweige.length < 2) continue;
      for (const z of zweige) {
        const quests = new Map(); // questId → ending
        for (const [, n] of z.nodes) {
          for (const q of n.complete_quests ?? []) quests.set(q, quests.get(q) ?? null);
          for (const f of n.sets_flags ?? []) for (const q of flagQuests.get(f) ?? []) quests.set(q, quests.get(q) ?? null);
          if (n.ending) {
            const e = content.endings?.[n.ending];
            for (const q of e?.complete_quests ?? []) quests.set(q, n.ending);
          }
        }
        for (const [q, ending] of quests) for (const key of z.first) push(q, { key: `${did}.${key}`, text: z.c.text, ...(ending ? { ending } : {}) });
      }
    }
  }
  indexCache.set(content, out);
  return out;
}

/** Erster Absatz eines Textes, gekürzt auf etwa `max` Zeichen (am Satzende, wenn möglich). */
export function ersterAbsatz(text, max = 220) {
  const p = String(text ?? '').split(/\n\n/)[0].trim();
  if (p.length <= max) return p;
  const cut = p.slice(0, max);
  const dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return dot > 60 ? cut.slice(0, dot + 1) : `${cut.replace(/\s+\S*$/, '')} …`;
}

/**
 * Zusammenfassung eines erledigten Auftrags: { entscheidungen: [Antworttexte], ende: { title, text } | null }.
 * Höchstens `max` Entscheidungen, in der Reihenfolge der Gespräche.
 */
export function questZusammenfassung(state, id, { max = 5 } = {}) {
  const seen = state.seenNodes instanceof Set ? state.seenNodes : new Set(state.seenNodes ?? []);
  const list = entscheidungsIndex(state.content).get(id) ?? [];
  const entscheidungen = [];
  for (const e of list) if (seen.has(e.key) && !entscheidungen.includes(e.text)) entscheidungen.push(e.text);
  // Ende: das erreichte Ende der Fallakte, wenn es diesen Auftrag abschließt (oder der Auftrag der Hauptauftrag der Akte ist)
  const q = state.content.quests?.[id];
  let ende = null;
  const endId = q ? state.endings?.[q.case] : null;
  const end = endId ? state.content.endings?.[endId] : null;
  if (end && ((end.complete_quests ?? []).includes(id) || (!(end.complete_quests ?? []).length && q.kind === 'main'))) ende = { title: end.title, text: ersterAbsatz(end.text) };
  // Abschluss ohne Abgabe (Seb 22.12.): die Fassung, die zum Stand passt (erledigt bzw. offen geblieben)
  const st = state.quests?.[id];
  const ohne = (st === 'done' || st === 'failed') ? [q?.abschluss_ohne_abgabe ?? []].flat().find((v) => (v.status === 'failed' ? 'failed' : 'done') === st && state.meets(v.wenn)) : null;
  if (!ende && ohne) ende = { title: ohne.title, text: ohne.text };
  return { entscheidungen: entscheidungen.slice(0, max), mehr: Math.max(0, entscheidungen.length - max), ende };
}
