import { journalQuestVisible } from './journal.js';
// Wegweiser für das Journal: Wohin muss ich für den nächsten Schritt eines Auftrags?
// Die Ziele werden aus den Daten abgeleitet: Welche Person oder welches Objekt gibt den
// fehlenden Hinweis oder setzt die fehlende Markierung? Ein Schritt kann das mit
// `target: { map, id, label? }` auch selbst festlegen.

import { knowledgeGaps, gapText, onlyKnowledgeMissing, nextDeduction, factGap } from './hints.js';
import { verdauText } from '../data/aufstiegHinweise.js';
import { travelDestinations } from './Travel.js';

const indexCache = new WeakMap();

/** Index: Hinweis/Markierung/Gegenstand → Quellen [{ map, id, kind, name, def }]. */
export function guideIndex(content) {
  if (indexCache.has(content)) return indexCache.get(content);
  const idx = { clue: {}, flag: {}, item: {} };
  const add = (type, key, src) => { (idx[type][key] ??= []).push(src); };
  const addEffects = (e, src) => {
    if (!e) return;
    for (const c of e.gives_clues ?? []) add('clue', c, src);
    for (const f of e.sets_flags ?? []) add('flag', f, src);
    for (const i of Object.keys(e.gives_items ?? {})) add('item', i, src);
  };
  // Ein Kampf gibt seinen Sieg und dessen Effekte; eine zweite Phase (`on_win.combat`, Starling → Sternengestalt) zählt
  // zur selben Quelle, ebenso ein Kampf, den ein Gesprächsknoten startet (Rook im Lagerhaus). Prüfung NY S1/S2.
  const addCombat = (encId, src, depth = 0) => {
    const enc = content.encounters?.[encId];
    if (!encId || depth > 4) return;
    add('flag', `won_${encId}`, src);
    addEffects(enc?.on_win, src);
    addEffects(enc?.first_win, src);
    if (enc?.on_win?.combat) addCombat(enc.on_win.combat, src, depth + 1);
  };
  // Gesprächsknoten merken sich, über welchen Knoten sie etwas geben (für die Erklärung, warum eine Figur blockiert);
  // ein Ende wirkt wie ein Knoten mit den Effekten des Endes.
  const walkDialogue = (dlgId, src) => {
    const tree = content.dialogues[dlgId];
    if (!tree) return;
    for (const [nodeId, node] of Object.entries(tree.nodes ?? {})) {
      const at = { ...src, dialogue: dlgId, node: nodeId };
      addEffects(node, at);
      if (typeof node.combat === 'string') addCombat(node.combat, at);
      if (node.ending) addEffects(content.endings?.[node.ending], at);
    }
  };
  for (const [mapId, map] of Object.entries(content.maps)) {
    for (const def of map.npcs ?? []) {
      const npc = content.npcs[def.id];
      if (!npc) continue;
      walkDialogue(def.dialogue ?? npc.dialogue, { map: mapId, id: def.id, kind: 'npc', name: npc.name, def });
    }
    for (const def of map.interactables ?? []) {
      const src = { map: mapId, id: def.id, kind: def.kind ?? 'clue', name: def.title ?? def.prompt ?? def.id, def };
      if (def.clue) add('clue', def.clue, src);
      if (def.done_flag) add('flag', def.done_flag, src);
      addEffects(def.effects, src);
      if (def.kind === 'dialogue') walkDialogue(def.dialogue, src);
      if (def.kind === 'combat') addCombat(def.encounter, src);
    }
    // Gegner auf der Karte (Gefahrengebiete, Stadtgegner, Kopfgeld-Ziele)
    for (const def of map.roamers ?? []) {
      const enc = content.encounters[def.encounter];
      add('flag', `won_${def.encounter}`, { map: mapId, id: def.encounter, kind: 'combat', name: enc?.name ?? def.encounter, def });
    }
  }
  // Fundstücke im Inventar untersuchen (Notizbuch → Gegenstände): eigener Teil, denn diese Quellen liegen auf keiner Karte
  idx.inspect = {};
  for (const [itemId, it] of Object.entries(content.items ?? {})) {
    const tree = it?.inspect && content.dialogues[it.inspect];
    if (!tree) continue;
    for (const [nodeId, node] of Object.entries(tree.nodes ?? {})) for (const f of node.sets_flags ?? []) (idx.inspect[f] ??= []).push({ item: itemId, dialogue: it.inspect, node: nodeId });
  }
  indexCache.set(content, idx);
  return idx;
}

/** Ortsnetz: Türen und Stadtkarte. Liefert für jede Karte die Nachbarn mit dem Objekt, das dorthin führt. */
const graphCache = new WeakMap();
function graph(content) {
  // Das Ortsnetz ändert sich nur, wenn Karten oder Reiseziele dazukommen; die Zielmarkierung fragt alle 0,4 s danach
  let n = 0;
  for (const m of Object.values(content.maps)) n += m.interactables?.length ?? 0;
  const stamp = `${Object.keys(content.maps).length}|${content.travel.length}|${n}`;
  const hit = graphCache.get(content);
  if (hit?.stamp === stamp) return hit.g;
  const g = buildGraph(content);
  graphCache.set(content, { stamp, g });
  return g;
}
function buildGraph(content) {
  const travelMaps = content.travel.map((t) => t.map);
  const g = {};
  for (const [mapId, map] of Object.entries(content.maps)) {
    g[mapId] = [];
    for (const def of map.interactables ?? []) {
      if ((def.kind === 'door' || def.kind === 'nebel') && def.to) g[mapId].push({ to: def.to, via: def.id });
      if (def.kind === 'travel') for (const t of travelMaps) if (t !== mapId) g[mapId].push({ to: t, via: def.id, travel: true });
    }
  }
  return g;
}

/** Erster Schritt von `from` nach `to`: { via, travel } oder null. */
export function nextHop(content, from, to, { ohneReise = false, state = null } = {}) {
  if (from === to) return null;
  if (state) return nextHopIm(state, from, to, { ohneReise });
  const g = graph(content);
  const prev = { [from]: null };
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    for (const e of g[cur] ?? []) {
      if (e.to in prev || !content.maps[e.to] || (ohneReise && e.travel)) continue;
      prev[e.to] = { from: cur, edge: e };
      if (e.to === to) {
        let step = prev[to];
        while (step.from !== from) step = prev[step.from];
        return step.edge;
      }
      queue.push(e.to);
    }
  }
  return null;
}

/**
 * Codex OD NS3/NS4 (16.12.): Weg im aktuellen Spielzustand. Nur sichtbare Türen, Türziele in der passenden Fassung
 * (Briarholt warm/kalt), auf der Stadtkarte nur die angebotenen Bezirke, und Züge (Objekte mit `effects.travel`)
 * als eigene Kanten in andere Städte. Vorher führte der Pfeil im Kreis (warme Tür → kalte Karte) oder zur Stadtkarte,
 * die nur die eigene Stadt anbietet.
 */
function nextHopIm(state, from, to, { ohneReise = false } = {}) {
  const c = state.content;
  const v = (m) => state.variantOf?.(m) ?? m;
  const nachbarn = (mid) => {
    const out = [];
    for (const def of c.maps[mid]?.interactables ?? []) {
      if (def.visible_if && !state.meets(def.visible_if)) continue;
      if ((def.kind === 'door' || def.kind === 'nebel') && def.to) out.push({ to: v(def.to), via: def.id });
      else if (def.kind === 'travel' && !ohneReise) for (const t of travelDestinations(state, mid)) out.push({ to: v(t.map), via: def.id, travel: true });
      const zug = def.effects?.travel?.map;
      if (zug && !ohneReise && (!def.lock || state.meetsLock?.(def.lock))) out.push({ to: v(zug), via: def.id, zug: true });
      // Außenwege in Briarholt und Zugfahrten per Gespräch: Knoten mit `travel`, die gerade erreichbar sind
      const tree = def.kind === 'dialogue' ? c.dialogues[def.dialogue] : null;
      if (tree) for (const [nid, node] of Object.entries(tree.nodes ?? {})) {
        if (node.travel?.map && dialogueGate(state, def.dialogue, nid).length === 0) out.push({ to: v(node.travel.map), via: def.id, zug: true });
      }
    }
    return out;
  };
  const ziel = v(to);
  const prev = { [from]: null };
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    for (const e of nachbarn(cur)) {
      if (e.to in prev || !c.maps[e.to]) continue;
      prev[e.to] = { from: cur, edge: e };
      if (e.to === ziel) {
        let step = prev[ziel];
        while (step.from !== from) step = prev[step.from];
        return step.edge;
      }
      queue.push(e.to);
    }
  }
  // Nichts gefunden (z. B. Ziel noch verborgen): wie bisher auf dem festen Netz
  return nextHop(c, from, to, { ohneReise });
}

/** Anzahl Türen von `from` nach `to` ohne Stadtkarte, null = nicht erreichbar. */
function tuerWeite(content, from, to) {
  if (from === to) return 0;
  const g = graph(content);
  const tiefe = { [from]: 0 };
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    for (const e of g[cur] ?? []) {
      if (e.travel || e.to in tiefe || !content.maps[e.to]) continue;
      tiefe[e.to] = tiefe[cur] + 1;
      if (e.to === to) return tiefe[e.to];
      queue.push(e.to);
    }
  }
  return null;
}

/** Ziel auf der Stadtkarte: der Ort selbst oder der Bezirk, über dessen Tür man hineinkommt. */
export function districtOf(content, mapId, state = null) {
  const travelMaps = [...new Set(content.travel.map((t) => t.map))];
  if (travelMaps.includes(mapId)) return mapId;
  const stadt = (m) => content.maps[m]?.city ?? 'kettlegate';
  // Codex OA S1: nur Bezirke, von denen man ohne weitere Stadtkarte hinkommt (sonst Alte Setzerei → Setzergasse → Stadtkarte → Setzergasse …)
  // und unter ihnen der mit dem kürzesten Weg durch Türen (Gepäckhalle: Gleisfuß, nicht die Alte Setzerei am anderen Ende)
  const weite = new Map(travelMaps.map((t) => [t, tuerWeite(content, t, mapId)]));
  const alle = travelMaps.filter((t) => weite.get(t) != null).sort((a, b) => weite.get(a) - weite.get(b));
  // Bezirke derselben Stadt zuerst (Türen können über Bahnhöfe in andere Städte weiterführen)
  const kandidaten = [...alle.filter((t) => stadt(t) === stadt(mapId)), ...alle.filter((t) => stadt(t) !== stadt(mapId))];
  // Mit Spielstand: ein schon offener Bezirk vor einem gesperrten (Kahn: Torfstich statt gesperrter Torfbrüche, JF 08.12.)
  if (state) return kandidaten.find((t) => !lockedDistrict(state, t)) ?? kandidaten[0] ?? null;
  return kandidaten[0] ?? null;
}

/**
 * Wegweiser zu einer Person: alle Karten, auf denen die Figur stehen kann, mit dem Bezirk auf der Stadtkarte.
 * Eine Figur kann je nach Lage an mehreren Orten sein (Greta am Altmarkt oder in Ashgrove, Kit je nach Auftrag);
 * `now` sagt, ob die Figur dort gerade anzutreffen ist (Sichtbedingung erfüllt), sonst nur unter anderen Umständen.
 * Ergebnis: [{ map, mapName, district, districtName, city, now, locked? }], aktuelle Orte zuerst.
 */
export function personPlaces(state, npcId) {
  const c = state.content;
  const out = [];
  for (const [mapId, map] of Object.entries(c.maps)) {
    const defs = (map.npcs ?? []).filter((n) => n.id === npcId);
    if (!defs.length) continue;
    const now = defs.some((d) => state.meets(d.visible_if));
    const district = districtOf(c, mapId, state);
    const locked = district && district !== state.map ? lockedDistrict(state, district) : null;
    const districtName = c.travel.find((t) => t.map === district)?.name ?? c.maps[district]?.name ?? null;
    out.push({ map: mapId, mapName: map.name ?? mapId, district, districtName, city: map.city ?? 'kettlegate', now, ...(locked ? { locked } : {}) });
  }
  return out.sort((a, b) => Number(b.now) - Number(a.now) || a.mapName.localeCompare(b.mapName));
}

/**
 * Ist der Bezirk auf der Stadtkarte noch gesperrt? Dann { name, how } mit einem Hinweis,
 * wer ihn freischaltet (falls die Daten das verraten), sonst null.
 */
export function lockedDistrict(state, district) {
  const c = state.content;
  // Ein Bezirk kann mehrere Reiseeinträge haben (Wexmoor-Bahnhof: Zug aus Kettlegate und Fahrt innerhalb der Stadt).
  // Offen ist er, sobald einer davon erfüllt ist (JF 08.12.).
  const alle = c.travel.filter((x) => x.map === district);
  if (!alle.length || alle.some((x) => state.meets(x))) return null;
  const t = alle[0];
  const idx = guideIndex(c);
  const missing = (t.requires_flags ?? []).filter((f) => !state.flags.has(f));
  const src = missing.flatMap((f) => idx.flag[f] ?? []).find((x) => x.map !== district);
  const how = src ? `freischalten über ${src.name}` : 'wird im Lauf der Fälle frei';
  return { name: t.name, how };
}

/**
 * Welche Bedingungen stehen auf dem Weg vom Gesprächsanfang zu einem Knoten? Sucht den Pfad mit den wenigsten
 * gerade unerfüllten Bedingungen (Startvarianten, Optionen, Folgevarianten) und gibt diese unerfüllten zurück.
 * So lässt sich erklären, warum Marlowe einen Fall noch nicht abschließt: z. B. `requires_certain` auf dem Weg zum Ende.
 */
export function dialogueGate(state, dialogueId, nodeId, { skipClosed = false } = {}) {
  const tree = state.content.dialogues[dialogueId];
  if (!tree?.nodes?.[nodeId]) return [];
  // skipClosed: Wege über endgültig verborgene Optionen zählen nicht; ist der Knoten so nicht erreichbar, gibt es null
  const cost = (cond) => (skipClosed && closedForGood(state, cond) ? Infinity : state.meets(cond) ? 0 : 1);
  const best = {}; // node → { cost, unmet }
  const queue = [];
  const push = (node, c, unmet) => {
    if (!tree.nodes[node] || (best[node] && best[node].cost <= c)) return;
    best[node] = { cost: c, unmet };
    queue.push(node);
  };
  const starts = Array.isArray(tree.start) ? tree.start : [{ node: tree.start }];
  for (const v of starts) if (cost(v) !== Infinity) push(v.node, cost(v), cost(v) ? [v] : []);
  while (queue.length) {
    queue.sort((a, b) => best[a].cost - best[b].cost);
    const cur = queue.shift();
    const { cost: c0, unmet } = best[cur];
    for (const ch of tree.nodes[cur].choices ?? []) {
      const c1 = c0 + cost(ch);
      if (c1 === Infinity) continue;
      const u1 = cost(ch) ? [...unmet, ch] : unmet;
      if (typeof ch.next === 'string') push(ch.next, c1, u1);
      else if (Array.isArray(ch.next)) for (const v of ch.next) if (cost(v) !== Infinity) push(v.node, c1 + cost(v), cost(v) ? [...u1, v] : u1);
    }
  }
  if (skipClosed && !best[nodeId]) return null;
  return best[nodeId]?.unmet ?? [];
}

/**
 * Ist eine Option für immer verborgen? Flags, Spuren, Schlussfolgerungen und begonnene Aufträge gehen nicht mehr weg,
 * ein abgeschlossener Auftrag wird nicht wieder aktiv. (Gegenstände können verbraucht werden, die zählen nicht.)
 */
const clearableCache = new WeakMap();
/** Flags, die irgendwo wieder gelöscht werden (`clears_flags`): die verbergen nicht endgültig. */
function clearableFlags(content) {
  if (clearableCache.has(content)) return clearableCache.get(content);
  const out = new Set();
  const seen = new Set();
  const walk = (o) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (Array.isArray(o.clears_flags)) o.clears_flags.forEach((f) => out.add(f));
    for (const v of Object.values(o)) walk(v);
  };
  walk(content.dialogues); walk(content.maps); walk(content.encounters); walk(content.endings);
  clearableCache.set(content, out);
  return out;
}

function closedForGood(state, cond) {
  if (!cond || typeof cond !== 'object') return false;
  const any = (list, has) => (list ?? []).some(has);
  const clearable = clearableFlags(state.content);
  return any(cond.hide_if_flags, (f) => state.flags.has(f) && !clearable.has(f))
    || any(cond.hide_if_clues, (x) => state.hasClue(x))
    || any(cond.hide_if_conclusions, (x) => state.hasConclusion(x))
    || any(cond.hide_if_quests, (q) => state.quests[q] !== undefined)
    || any(cond.requires_quests_active, (q) => state.quests[q] === 'done');
}

/**
 * Kann diese Quelle nie mehr etwas hergeben, weil ihr Gesprächsknoten nur über endgültig verborgene Optionen erreichbar ist?
 * Spielerbot NB 14.12.: Nach dem Bericht bei Marlowe zeigte der Pfeil in Fall 4 und 5 weiter auf sie (Ende „zu früh verhaften“),
 * obwohl diese Frage mit `hide_if_flags: case_0X_showdown` verschwunden war und der Weg zum Uhrturm/zur Gießerei führte.
 */
function sourceClosed(state, src) {
  return !!(src?.dialogue && src.node && dialogueGate(state, src.dialogue, src.node, { skipClosed: true }) === null);
}

/**
 * Warum gibt eine Figur den Baustein noch nicht her? Wissenslücken auf dem Weg zum Knoten
 * (fehlende Quellen, offene Verknüpfungen) als [{ text, clues, notebook }], sonst [].
 */
export function sourceBlockers(state, src) {
  if (!src?.dialogue || !src.node) return [];
  const gaps = dialogueGate(state, src.dialogue, src.node).flatMap((cond) => knowledgeGaps(state, cond));
  const seen = new Set();
  return gaps.filter((g) => { const k = g.deduction?.id ?? g.weak.map((w) => w.fact).join('+'); if (seen.has(k)) return false; seen.add(k); return true; })
    .map((g) => ({ text: gapText(g), clues: g.weak.flatMap((w) => w.missing), notebook: g.combinable, gap: g }));
}

/** Fehlende Bausteine eines Schritts als Liste von Quellen-Suchen. */
function needs(state, done) {
  const c = state.content;
  const out = { clues: [], flags: [], items: [], notebook: null };
  for (const id of done.requires_clues ?? []) if (!state.hasClue(id)) out.clues.push(id);
  if (done.requires_any_clues && !done.requires_any_clues.some((id) => state.hasClue(id))) out.clues.push(...done.requires_any_clues);
  for (const f of done.requires_flags ?? []) if (!state.flags.has(f)) out.flags.push(f);
  for (const i of done.requires_items ?? []) if (state.itemCount(i) < 1) out.items.push(i);
  // n von m Merkmalen (Starling-Suche: drei Stimmen): fehlende Merkmale als Quellen anbieten, sonst fiel Marlowe auf Nebenaufträge zurück (JG 08.12.)
  const nf = done.requires_n_flags;
  if (nf && (nf.of ?? []).filter((f) => state.flags.has(f)).length < nf.n) out.flags.push(...new Set((nf.of ?? []).filter((f) => !state.flags.has(f))));
  // Informationen absichern: fehlende Quellen zu einer Information suchen
  const factClues = (f) => Object.entries(c.clues).filter(([id, cl]) => cl.fact === f && !state.hasClue(id)).map(([id]) => id);
  for (const f of done.requires_likely ?? []) if (state.factStatus(f) !== 'likely') out.clues.push(...factClues(f));
  for (const d of [...(done.requires_conclusions ?? []), ...(done.requires_certain ?? [])]) {
    if (!state.hasConclusion(d)) {
      // Erst verknüpfen, wenn beide Informationen eines Paares bekannt sind; sonst fehlen noch Quellen
      const ded = c.deductions.find((x) => x.id === d);
      const known = (f) => !['unknown', 'refuted'].includes(state.factStatus(f));
      const pairs = (ded?.pairs ?? []).filter((p) => !p.some((f) => state.factStatus(f) === 'refuted'));
      if (pairs.some((p) => p.every(known))) { out.notebook ??= 'Im Notizbuch zwei Informationen verknüpfen'; continue; }
      const bestPair = [...pairs].sort((a, b) => b.filter(known).length - a.filter(known).length)[0] ?? [];
      for (const f of bestPair) if (!known(f)) out.clues.push(...factClues(f));
      if (!bestPair.length) out.notebook ??= 'Im Notizbuch zwei Informationen verknüpfen';
      continue;
    }
    if ((done.requires_certain ?? []).includes(d) && !state.isCertain(d)) {
      const ded = c.deductions.find((x) => x.id === d);
      for (const f of (ded?.pairs ?? []).flat()) if (state.factStatus(f) !== 'likely') out.clues.push(...factClues(f));
    }
  }
  return out;
}

/** Ziel mit Ort, Ortsname, Bezirk und Sperrhinweis anreichern. */
function finishTarget(state, base, src) {
  const c = state.content;
  // Codex OA S4: Briarholt hat warme Zwillingskarten. Steht man im warmen Palmhaus, ist das Ziel dort und nicht auf der kalten Karte
  let map = state.variantOf?.(src.map) ?? src.map;
  // Codex OD S4: Am Handrad umgeschaltet, die Karte ist noch die alte Fassung (die Temperaturanzeige gleicht sie an). Der Zwilling
  // hat dieselben Kacheln und Objekte, also bleibt das Ziel hier im Raum statt am Ausgang.
  const basis = (m) => (m?.endsWith('__warm') ? m.slice(0, -6) : m);
  if (state.map && state.map !== map && basis(state.map) === basis(map)) map = state.map;
  // Codex OD NS6: Personen wechseln mit Tageszeit und Akt den Ort. Steht die Figur am festen Ziel gerade nicht,
  // aber woanders, führt der Wegweiser dorthin (Hanna nachts in der Küche, Felix nach Akt I in der Halle).
  if (src.id && c.npcs[src.id]) {
    const da = (m) => (c.maps[m]?.npcs ?? []).some((n) => n.id === src.id && state.meets(n.visible_if));
    if (!da(map)) {
      const sonst = Object.keys(c.maps).find((m) => (state.variantOf?.(m) ?? m) === m && da(m));
      if (sonst) map = sonst;
    }
  }
  const district = districtOf(c, map, state);
  const locked = district && district !== state.map ? lockedDistrict(state, district) : null;
  return {
    ...base, map, id: src.id, name: src.label ?? src.name,
    mapName: c.maps[map]?.name ?? map, district, ...(locked ? { locked } : {}),
  };
}

/** Festes Ziel eines Schritts: aus `ziele` das erste, dessen Objekt oder Figur gerade sichtbar ist, sonst `target`. */
// `bis` an einem festen Ziel: Bedingung, ab der es nichts mehr hergibt (Figuren gelten sonst nie als ausgeschöpft).
// Neulings-Durchlauf K2 22.12.: „Lerne alle sechs Viertel kennen“ zeigte auch nach Zunders Antwort weiter auf Zunder,
// der nur dieselben fünf Namen wiederholt. Mit `bis: { requires_gesehen: ["zunder.tipps"] }` sucht der Wegweiser
// danach das nächste noch unbekannte Viertel.
// `wenn`: das Ziel gilt nur, solange die Bedingung erfüllt ist (Akademie: erst Robe beim Pedell, dann am Kleiderhaken anziehen).
function zielWahl(state, step) {
  const offen = (z) => z && !(z.bis && state.meets(z.bis)) && (!z.wenn || state.meets(z.wenn));
  for (const z of step.ziele ?? []) {
    if (!offen(z)) continue;
    const m = state.content.maps[z.map];
    // Dieselbe Figur kann auf einer Karte mehrfach stehen (Krabbe in Akt I und Akt V im Bojenhafen): eine sichtbare reicht
    if ([...(m?.interactables ?? []), ...(m?.npcs ?? [])].some((x) => x.id === z.id && state.meets(x.visible_if))) return z;
  }
  return offen(step.target) ? step.target : null;
}

/** Festes Ziel ({ map, id, label? }) um den sichtbaren Namen ergänzen. */
function namedTarget(c, target) {
  const def = [...(c.maps[target.map]?.npcs ?? []), ...(c.maps[target.map]?.interactables ?? [])].find((x) => x.id === target.id);
  // Neulings-Durchlauf K3 (22.12.): Ein Label, das nur den Ort nennt („Endbahnhof“, „Gleisfuß“), ergab im HUD „Endbahnhof · hier“.
  // Dann zählt der Name der Person oder des Objekts; der Ort steht ohnehin dahinter.
  const label = target.label && target.label !== c.maps[target.map]?.name ? target.label : null;
  const name = label ?? c.npcs[target.id]?.name ?? def?.prompt ?? target.label ?? target.id;
  return { ...target, label: label ?? undefined, name };
}

/**
 * Ziel für eine offene Spur (GameState.openLeads): ein Auftrag, der noch abgeholt werden muss.
 * Gleiche Form wie questTarget, damit HUD, Journal und Stadtkarte sie genauso zeigen können.
 */
export function leadTarget(state, lead) {
  if (!lead?.target) return null;
  return finishTarget(state, { quest: lead.quest, step: lead.text, lead: true }, namedTarget(state.content, lead.target));
}

/**
 * Türen, die erst mit Wissen erscheinen (requires_facts / requires_clues / requires_any_clues): Ist keine Tür zur Karte sichtbar,
 * gibt es { text, srcs } mit den Quellen des fehlenden Wissens, sonst null. Andere Türsperren (Flags, Ansehen) bleiben wie bisher.
 */
function doorGate(state, mapId) {
  const c = state.content;
  const doorsTo = (ziel) => Object.entries(c.maps).flatMap(([von, m]) => (m.interactables ?? []).filter((x) => x.kind === 'door' && x.to === ziel).map((d) => ({ ...d, von })));
  // Türen aus Räumen, die man nur durch das Ziel selbst erreicht (Traumkeller unter dem Waisenhaus), öffnen keinen Zugang
  const nurDurchZiel = (von) => { if (districtOf(c, von) === von) return false; const rein = doorsTo(von); return rein.length > 0 && rein.every((d) => d.von === mapId); };
  const doors = doorsTo(mapId).filter((d) => !nurDurchZiel(d.von));
  if (!doors.length || doors.some((d) => state.meets(d.visible_if))) return null;
  const v = doors[0].visible_if ?? {};
  const known = (f) => !['unknown', 'refuted'].includes(state.factStatus(f));
  const facts = (v.requires_facts ?? []).filter((f) => !known(f));
  const clues = [...(v.requires_clues ?? []).filter((x) => !state.hasClue(x)),
    ...(v.requires_any_clues && !v.requires_any_clues.some((x) => state.hasClue(x)) ? v.requires_any_clues : [])];
  // Auch Türen, die erst ein Merker öffnet (Waisenhaus St. Brigid erst mit Nan Kettles Fall, briefed_08; frischer Spielerbot
  // 19.12.: Fall 7 schickte „Genauer umsehen · Waisenhaus St. Brigid“ zu einer Tür, die es noch nicht gab)
  const flags = (v.requires_flags ?? []).filter((f) => !state.flags.has(f));
  if (!facts.length && !clues.length && !flags.length) return null;
  const idx = guideIndex(c);
  const factClues = facts.flatMap((f) => Object.entries(c.clues).filter(([, cl]) => cl.fact === f).map(([id]) => id));
  const flagSrcs = flags.flatMap((f) => idx.flag[f] ?? []).filter((x) => x.map !== mapId);
  const srcs = [...[...factClues, ...clues].flatMap((id) => idx.clue[id] ?? []), ...flagSrcs];
  const text = facts.map((f) => c.facts?.[f]?.text ?? f).concat(clues.map((x) => c.clues[x]?.name ?? x)).join(' ');
  return { text, srcs };
}

/** Kann der Spieler für diesen (optionalen) Schritt gerade irgendwo weiterkommen? Notizbuch zählt, gesperrte Quellen nicht. */
function optionalUsable(state, done) {
  const c = state.content;
  const n = needs(state, done);
  if (n.notebook) return true;
  const idx = guideIndex(c);
  const srcs = [...n.clues.flatMap((id) => idx.clue[id] ?? []), ...n.flags.flatMap((id) => idx.flag[id] ?? []), ...n.items.flatMap((id) => idx.item[id] ?? [])];
  return srcs.some((s) => state.meets(s.def?.visible_if) && (!s.def?.lock || state.meetsLock(s.def.lock))
    && (!s.dialogue || !s.node || dialogueGate(state, s.dialogue, s.node).length === 0));
}

/**
 * Ziel für den nächsten offenen Schritt eines Auftrags.
 * Ergebnis: { quest, step, map, id, name, mapName, district, notebook? } oder null.
 */
export function questTarget(state, questId) {
  const c = state.content;
  const q = c.quests[questId];
  if (!q || state.quests[questId] !== 'active' || !journalQuestVisible(state, questId)) return null;
  // `skip_if`: ein Schritt (meist optional), der nicht mehr wichtig ist, sobald die Bedingung gilt (z. B. Fall 9 nach Starlings Sturz)
  // Spielerbot NB 15.12.: Ein optionaler Schritt, hinter dem schon ein späterer Schritt erledigt ist (Bericht bei Marlowe),
  // ist vorbei. Vorher nannten Wegweiser und Reisejournal in Fall 6 nach der Meldung weiter „Optional: Wie bekommen die
  // Gäste ihre Schatten zurück?“ statt „Stell den dreizehnten Gast im Spiegelkabinett“ (ebenso Fall 2, 4 und 5).
  const steps = q.steps ?? [];
  const vorbei = (s, i) => /^Optional/i.test(s.text ?? '') && steps.slice(i + 1).some((l) => state.meets(l.done));
  const open = steps.filter((s, i) => !state.meets(s.done) && !(s.skip_if && [s.skip_if].flat().some((b) => state.meets(b))) && !vorbei(s, i));
  // Ein optionaler Schritt, dessen Quellen gerade alle gesperrt sind (Rang, unsichtbar, Gesprächsbedingung), soll den
  // Wegweiser nicht festhalten: dann zeigt er auf den nächsten Schritt (z. B. „Berichte Marlowe“). Spielerbot 06.12.:
  // Fall 2 zeigte nach dem Kampf in der Krypta auf den verschlossenen Aktenschrank (Ansehen 35) statt auf Marlowe.
  const step = open.find((s, i) => i === open.length - 1 || !/^Optional/i.test(s.text ?? '') || s.target || optionalUsable(state, s.done));
  if (!step) return null;
  const base = { quest: questId, step: step.text };
  const finish = (src) => finishTarget(state, base, src);
  // Codex OA S2: Ein Kapitelschritt, der über Einzelaufträge läuft (Briarholt: „Geh mit Frost den Akten nach“), zeigt auf
  // das Ziel des ersten laufenden Einzelauftrags. Vorher blieb Frost markiert, obwohl er erst nach vier Fährten etwas sagt.
  // `ziel_aus_quests_ab`: erst ab dieser Bedingung (Fall 7 folgt Fall 8 erst, nachdem Marlowe beide Fälle zusammengelegt hat)
  for (const sub of step.ziel_aus_quests_ab && !state.meets(step.ziel_aus_quests_ab) ? [] : step.ziel_aus_quests ?? []) {
    if (sub === questId || state.quests[sub] !== 'active') continue;
    const t = questTarget(state, sub);
    // Neulings-Durchlauf 22.12. (Fall 7 folgt Fall 8): Ist das Ziel des Einzelauftrags das Notizbuch, öffnet J dessen Fall
    const fall = t?.notebook && !t.reiter ? c.quests[sub]?.case : null;
    const nr = fall && fall !== q.case && fall !== 'side' ? c.cases?.find((x) => x.id === fall)?.title?.split(':')[0] : null;
    if (t && nr && t.notebook === 'Im Notizbuch zwei Informationen verknüpfen') return { ...t, quest: questId, step: step.text, notebook: `Im Notizbuch unter „${nr}“ zwei Informationen verknüpfen`, reiter: fall };
    if (t) return { ...t, quest: questId, step: step.text };
  }
  // Festes Ziel, solange es noch etwas hergibt. Tester 14.12. (Bojenhafen): Nach dem Pegelpfahl stand „· hier“ fest,
  // obwohl die Rechnung noch die zweite Information (Lichter) oder das Verknüpfen brauchte. Ist das Ziel ausgeschöpft,
  // sucht der Wegweiser wie bei Schritten ohne festes Ziel; findet er nichts, bleibt das feste Ziel.
  // Codex OE NS4: `ziele` = mehrere mögliche feste Ziele (je nach Ende eine andere Station); das erste sichtbare gewinnt
  const ziel = zielWahl(state, step);
  const fixed = ziel && !targetSpent(state, ziel) ? ziel : null;
  const idx = guideIndex(c);
  // Neulings-Durchlauf Nebenaufträge 23.12. (Krabbe): Fehlt ein Merker, den das Untersuchen eines Fundstücks setzt, das man schon
  // bei sich trägt, geht es im Notizbuch unter „Gegenstände“ weiter, nicht beim Händler, der es verkauft hat.
  for (const f of (step.done?.requires_flags ?? []).filter((x) => !state.flags.has(x))) {
    const u = (idx.inspect[f] ?? []).find((x) => state.itemCount(x.item) > 0);
    if (u) return { ...base, notebook: 'Im Notizbuch unter „Inventar“ ein Fundstück untersuchen', reiter: 'items', because: `„${c.items[u.item]?.name ?? u.item}“ untersuchen` };
  }
  if (fixed) {
    const fv = flagGateVia(state, idx, step.done, fixed);
    if (fv) return finish(fv);
    const fg = festGate(state, idx, step, fixed, base, finish);
    if (fg) return fg;
    // Was festGate nicht abdeckt (mehrere Wege an derselben Station: Nellie, Gallowmere), klärt stationGate
    const sg = stationGate(state, idx, step.done, fixed);
    if (sg?.notebook) return { ...base, notebook: sg.notebook };
    if (sg?.src) return { ...finish(sg.src), because: sg.because, via: namedTarget(c, fixed).name };
    return finish(namedTarget(c, fixed));
  }
  const n = needs(state, step.done);
  const fallback = () => (ziel ? finish(namedTarget(c, ziel)) : null);
  const allSrcs = [
    ...n.clues.flatMap((id) => idx.clue[id] ?? []),
    ...n.flags.flatMap((id) => idx.flag[id] ?? []),
    ...n.items.flatMap((id) => idx.item[id] ?? []),
  ];
  // Endgültig verschlossene Gesprächswege fallen weg, solange es noch andere Quellen gibt
  const openSrcs = allSrcs.filter((s) => !sourceClosed(state, s));
  const srcs = openSrcs.length ? openSrcs : allSrcs;
  const visible = (s) => state.meets(s.def.visible_if);
  // Ein Ende mit schlechtem Ausgang (negatives Ansehen) ist kein Ziel; das beste Ende steht vorn
  const honorOf = (s) => (s.node ? c.endings?.[c.dialogues[s.dialogue]?.nodes?.[s.node]?.ending]?.honor : undefined);
  // Neulings-Durchlauf Enden 22.12. (Fall 9): Der Zellengang gibt die „Ernte“ nur her, wenn Felix, Mews, Wren oder Vey sitzen.
  // Wer sie nicht verhaftet hat, stand vor einem Gang ohne Fragen, während die Briefentwürfe in der Sternwarte offen lagen.
  // Hängt eine Gesprächsstelle an einem Merker, der fehlt, kommen offene Quellen zuerst.
  const flagLocked = (s) => !!(s.dialogue && s.node && dialogueGate(state, s.dialogue, s.node).some((cond) => (cond.requires_flags ?? []).some((f) => !state.flags.has(f))));
  const rank = (s) => (visible(s) ? 0 : 2) + (s.map === state.map ? 0 : 1) + (flagLocked(s) ? 3 : 0) + ((honorOf(s) ?? 0) < 0 ? 10 : 0) - Math.min(9, Math.max(0, honorOf(s) ?? 0)) / 10;
  const sorted = [...srcs].sort((a, b) => rank(a) - rank(b));
  const best = sorted[0];
  // Erscheint die beste Quelle erst nach etwas anderem (Phiolen im Uhrturm erst nach dem Kampf gegen Felix), zeigt der
  // Wegweiser auf das, was sie sichtbar macht, sofern das gerade sichtbar ist (Spielerbot NB 14.12.)
  // Auch über mehrere Stufen: Glocke erst nach Miriam, Miriam erst nach dem bronzenen Engel.
  const unlocker = (src, depth = 0) => {
    if (depth > 3 || !src?.def || visible(src)) return null;
    const missing = (src.def.visible_if?.requires_flags ?? []).filter((f) => !state.flags.has(f));
    const pres = missing.flatMap((f) => idx.flag[f] ?? []).filter((x) => x.def && x !== src && !sourceClosed(state, x)).sort((a, b) => rank(a) - rank(b));
    for (const x of pres) if (visible(x)) return x;
    for (const x of pres) { const y = unlocker(x, depth + 1); if (y) return y; }
    return null;
  };
  const pre = best && unlocker(best);
  if (pre) return finish(pre);
  // Wie beim festen Ziel: Hängt die beste Gesprächsstelle nur noch an einem Merker, den etwas anderes setzt, dorthin.
  // Neulings-Durchlauf K2 22.12.: Im Wachhaus zeigte der Pfeil auf Zunder in der Zelle („Ich hab den Schlüssel.“ fehlt
  // noch), statt auf das Schlüsselbrett im Amtszimmer.
  const gv = best && flagGateVia(state, idx, step.done, best);
  if (gv) return finish(gv);
  if (best) {
    // Blockiert die Figur, weil Wissen fehlt (z. B. „zweite Quelle“)? Dann zeigt der Wegweiser auf die fehlende Quelle.
    const blockers = sourceBlockers(state, best);
    // Fragenkette bei derselben Figur (Jasper Reed: erst „Miss Wren sagt …“, dann „Kanal“, dann „Wohin“): Die fehlenden
    // Bausteine gibt sie selbst her, also schlicht zu ihr, ohne „braucht erst: … 1 von 2 Quellen“ (Hoa-Playtest 09.12.)
    const fromBest = (id) => (idx.clue[id] ?? []).some((x) => x.map === best.map && x.id === best.id);
    // Neulings-Durchlauf 22.12. (Fall 5, Brannock): Verlangt die Frage einen bestimmten Fund („Hier steht „M. V.“ in deinem
    // Auftragsbuch“), zählt nur dieser. Vorher reichte, dass die Figur irgendeinen Fund zur selben Information hergibt, und der
    // Wegweiser blieb bei Brannock stehen, obwohl erst das Auftragsbuch daneben die Frage öffnet.
    const gateClues = dialogueGate(state, best.dialogue, best.node).flatMap((cond) => [
      ...(cond.requires_clues ?? []).filter((x) => !state.hasClue(x)),
      ...(cond.requires_any_clues && !cond.requires_any_clues.some((x) => state.hasClue(x)) ? cond.requires_any_clues : []),
    ]);
    const direkt = gateClues.filter((id) => !fromBest(id));
    if (blockers.length && !direkt.length && blockers.every((b) => !b.notebook && b.clues.length && b.clues.some(fromBest))) return finish(best);
    if (blockers.length) {
      // Geht es auch jetzt schon, nur mit schlechterem Ausgang? Dann sagt der Wegweiser das dazu.
      const easier = sorted.some((s) => s !== best && (honorOf(s) ?? 0) > 0 && !sourceBlockers(state, s).length);
      const shown = blockers.slice(0, 2).map((b) => b.text).join(' ');
      const because = `${best.name} braucht ${easier ? 'für den besten Ausgang ' : ''}erst: ${shown}${blockers.length > 2 ? ` (und ${blockers.length - 2} weitere Lücken, siehe Notizbuch)` : ''}`;
      const clueSrcs = (direkt.length ? direkt : blockers.flatMap((b) => b.clues)).flatMap((id) => idx.clue[id] ?? []).filter((x) => !(x.map === best.map && x.id === best.id));
      const sub = [...clueSrcs].sort((a, b) => rank(a) - rank(b))[0];
      // Nur das Gebiet verraten, nicht den Fleck: ohne `id` gibt es in der Welt keine Markierung, nur den Weg zum Ort
      // Liegt die Quelle hinter einer Tür, die es noch nicht gibt, zeigt der Wegweiser erst auf das, was sie öffnet
      const subGate = sub && sub.map !== state.map ? doorGate(state, sub.map) : null;
      const subVia = subGate && [...subGate.srcs].filter((x) => state.meets(x.def?.visible_if) && (!x.def?.lock || state.meetsLock(x.def.lock))
        && (!x.dialogue || !x.node || dialogueGate(state, x.dialogue, x.node).length === 0)).sort((a, b) => rank(a) - rank(b))[0];
      if (subVia) {
        const t = finish(subVia);
        return { ...t, because, via: best.name,
          exact: { name: t.name, npc: !!c.npcs[subVia.id], hidden: !!subVia.def?.hidden } };
      }
      if (sub) {
        const t = finish(sub);
        // Marlowe nennt den genauen Fleck (exact), der Wegweiser nur das Gebiet
        return { ...t, id: c.npcs[sub.id] ? t.id : null, name: c.npcs[sub.id] ? t.name : 'Genauer umsehen', vague: !c.npcs[sub.id], because, via: best.name,
          exact: { name: t.name, npc: !!c.npcs[sub.id], hidden: !!sub.def?.hidden } };
      }
      if (blockers.some((b) => b.notebook)) {
        // Neulings-Durchlauf 22.12. (Fall 7 → „Miss Wrens Grund“): Liegt das Paar in einem anderen Fall, öffnete J den Reiter des
        // verfolgten Falls, und dort ließ sich nichts verknüpfen. Jetzt nennt der Wegweiser den Fall, und J öffnet dessen Reiter.
        const fall = blockers.find((b) => b.notebook)?.gap?.deduction?.case;
        const anders = fall && fall !== q.case && fall !== 'side' ? c.cases?.find((x) => x.id === fall) : null;
        const nr = anders?.title?.split(':')[0];
        return { ...base, notebook: nr ? `Im Notizbuch unter „${nr}“ zwei Informationen verknüpfen` : 'Im Notizbuch zwei Informationen verknüpfen', ...(nr ? { reiter: fall } : {}), because };
      }
      return { ...finish(best), because };
    }
    // Liegt das Ziel hinter einer Tür, die erst mit Wissen erscheint (Krypta unter St. Ebba: Information „crypt“)?
    // Dann zeigt der Wegweiser erst auf die Quelle dieses Wissens, sonst sucht man eine Tür, die es noch nicht gibt (Spielerbot 06.12.).
    const gate = best.map !== state.map ? doorGate(state, best.map) : null;
    if (gate) {
      const usable = (x) => (!x.def?.lock || state.meetsLock(x.def.lock)) && (!x.dialogue || !x.node || dialogueGate(state, x.dialogue, x.node).length === 0) ? 0 : 5;
      const via = [...gate.srcs].sort((a, b) => rank(a) + usable(a) - rank(b) - usable(b))[0];
      if (via) {
        const t = finish(via);
        return { ...t, because: `Der Zugang zu „${c.maps[best.map]?.name ?? best.map}“ fehlt noch. Erst herausfinden: ${gate.text}`, via: best.name,
          exact: { name: t.name, npc: !!c.npcs[via.id], hidden: !!via.def?.hidden } };
      }
    }
    return finish(best);
  }
  if (n.notebook) return { ...base, notebook: n.notebook };
  return fallback();
}

/**
 * Neulings-Durchlauf Nachtzug 23.12.: Eine Fallstation, deren Abschluss nur noch an einer Verknüpfung hängt (alle Funde
 * gelesen, „Die beiden Fakten verbinden“ erscheint erst mit dem Schluss), zeigte weiter „Das unmögliche Billett · hier“.
 * Die Station selbst sagt nicht, dass das Notizbuch fehlt. Dann nennt der Wegweiser das Notizbuch.
 * Ebenso, wenn der fehlende Fund nur noch woanders liegt (Lohnbüro: die Lagerabschrift im Schwellenring): dann dorthin.
 * Ergebnis: { notebook } oder { src, because } oder null (Station zeigt selbst, was fehlt).
 */
function stationGate(state, idx, done, fixed) {
  const c = state.content;
  const flags = (done?.requires_flags ?? []).filter((f) => !state.flags.has(f));
  // Knoten ohne Gesprächsweg (nur über einen Kampf, endgültig verschlossen) zählen nicht
  const hier = flags.flatMap((f) => idx.flag[f] ?? []).filter((x) => x.map === fixed.map && x.id === fixed.id && x.dialogue && x.node
    && dialogueGate(state, x.dialogue, x.node, { skipClosed: true }) !== null);
  if (!hier.length) return null;
  // Enden zur Wahl (Brandt im Leuchtturm) sind eine Entscheidung des Spielers; dort lenkt der Pfeil nicht auf eine Vorbedingung
  if (hier.some((x) => c.dialogues[x.dialogue]?.nodes?.[x.node]?.ending)) return null;
  // Ein Weg, der schon offen ist, gewinnt (die Station gibt es jetzt her)
  if (hier.some((src) => dialogueGate(state, src.dialogue, src.node).length === 0)) return null;
  // Wege, die an Merkern hängen (Gallowmere: „…_sieg“ erst nach dem Kampf), erklärt die Station selbst oder flagGateVia.
  // Gezählt werden die Wege, denen bloß Wissen fehlt. Mehrere (Nellie: Kanal geheim halten oder warnen) zählen gemeinsam.
  const nurWissen = (cond) => state.meets({ ...cond, requires_conclusions: undefined, requires_certain: undefined, requires_clues: undefined, requires_any_clues: undefined, requires_likely: undefined, next: undefined, node: undefined, text: undefined });
  const wissensWege = hier.filter((src) => dialogueGate(state, src.dialogue, src.node).every(nurWissen));
  const lücken = wissensWege.map((src) => sourceBlockers(state, src));
  if (!lücken.length || lücken.some((b) => !b.length)) return null;
  // Lässt sich für diese Station jetzt etwas verknüpfen, ist das der nächste Schritt (Gallowmere: der Schluss öffnet erst die Wahl
  // zwischen Ausfahrtssignal und Kampf, auch wenn für das Signal noch ein Fund aus dem Klopfbruch fehlt)
  if (lücken.some((bs) => bs.some((b) => b.notebook))) return { notebook: 'Im Notizbuch zwei Informationen verknüpfen' };
  // Gibt es noch einen anderen Weg (Kampf statt Beleg), schickt der Pfeil nicht woandershin
  if (wissensWege.length < hier.length) return null;
  // Gibt die Station einen fehlenden Fund jetzt selbst her? Dann bleibt der Pfeil dort.
  const fehlend = [...new Set(lücken.flat().flatMap((b) => b.clues))];
  const amZiel = (x) => x.map === fixed.map && x.id === fixed.id;
  const jetzt = (x) => state.meets(x.def?.visible_if) && (!x.def?.lock || state.meetsLock(x.def.lock))
    && (!x.dialogue || !x.node || dialogueGate(state, x.dialogue, x.node).length === 0);
  const quellen = fehlend.flatMap((id) => idx.clue[id] ?? []);
  if (!quellen.length || quellen.some((x) => amZiel(x) && jetzt(x))) return null;
  const draußen = quellen.filter((x) => !amZiel(x) && jetzt(x)).sort((a, b) => (a.map === state.map ? 0 : 1) - (b.map === state.map ? 0 : 1))[0];
  if (!draußen) return null;
  const was = lücken[0].map((b) => b.text).slice(0, 2).join(' ');
  return { src: draußen, because: `${namedTarget(c, fixed).name} braucht erst: ${was}` };
}

/**
 * Codex OD NS1 (16.12.): Ein festes Ziel (Fallstation), dessen Abschluss nur noch an einem Merker hängt, den eine andere
 * Figur setzt (Verhör: „Die Belege vorlegen“ bei Felix), führt zu dieser Figur, statt an der Station stehen zu bleiben.
 * Nur wenn sonst nichts fehlt (Wissenslücken zeigt die Station selbst) und die Figur gerade erreichbar ist.
 */
function flagGateVia(state, idx, done, fixed) {
  const c = state.content;
  const flags = (done?.requires_flags ?? []).filter((f) => !state.flags.has(f));
  const hier = flags.flatMap((f) => idx.flag[f] ?? []).filter((x) => x.map === fixed.map && x.id === fixed.id && x.dialogue && x.node);
  // Mehrere Wege am selben Ziel (Enden zur Wahl) sind eine Entscheidung des Spielers; dann lenkt der Pfeil nicht auf eine Vorbedingung
  if (new Set(hier.map((x) => x.node)).size > 1) return null;
  for (const src of hier) {
    const gate = dialogueGate(state, src.dialogue, src.node);
    if (!gate.length) return null;
    // Bedingungen außer fehlenden Merkern schon erfüllt?
    const fehlend = [];
    for (const cond of gate) {
      const rest = { ...cond, requires_flags: undefined, next: undefined, node: undefined, text: undefined };
      if (!state.meets(rest)) return null;
      fehlend.push(...(cond.requires_flags ?? []).filter((f) => !state.flags.has(f)));
    }
    for (const f of fehlend) {
      const via = (idx.flag[f] ?? []).filter((x) => !(x.map === fixed.map && x.id === fixed.id) && state.meets(x.def?.visible_if)
        && !sourceClosed(state, x) && (!x.dialogue || !x.node || dialogueGate(state, x.dialogue, x.node).length === 0));
      const ziel = via.find((x) => x.kind === 'npc') ?? via[0];
      if (ziel) return { map: ziel.map, id: ziel.id, name: ziel.name };
    }
  }
  return null;
}

/**
 * Neulings-Durchlauf Nebenaufträge 23.12.: Ein festes Ziel (Auftraggeber, Verhörstation), an dem es gerade nicht weitergeht,
 * weil etwas fehlt, das man woanders holt. Vorher blieb der Pfeil dort stehen:
 *  - Liefern: „Bring Kit drei Salzkristalle aus dem Salzwatt“ zeigte auf Kit am Kai, auch mit leeren Taschen. Jetzt auf das
 *    Gefahrengebiet, in dem Gegner das Fehlende fallen lassen (oder wo es sonst zu holen ist), bis man genug beisammen hat.
 *  - Wissen: Die Akten in Wexmoor („Verbinde Tatablauf und Verantwortlichkeit“ bei Clem Noll) und der Nachtzug („Der
 *    unterzeichnete Verschluss“ im Lohnbüro) brauchen Belege von anderen Schauplätzen, die kein Schritt nennt. Gibt das
 *    feste Ziel selbst keinen der fehlenden Belege her, zeigt der Wegweiser wie bei Schritten ohne festes Ziel auf das
 *    Gebiet der nächsten fehlenden Quelle (Fleck geheim) oder aufs Notizbuch, wenn sich schon etwas verknüpfen lässt.
 * Gibt das feste Ziel noch etwas her oder geht es dort schon weiter, bleibt alles wie bisher.
 */
function festGate(state, idx, step, fixed, base, finish) {
  const c = state.content;
  const done = step.done ?? {};
  const hierId = (x) => x.map === fixed.map && x.id === fixed.id;
  // Nur Figuren und Gesprächsstellen: Türen und Ausgänge führen ja gerade zu dem, was fehlt
  const def = (c.maps[fixed.map]?.interactables ?? []).find((x) => x.id === fixed.id);
  if (!c.npcs[fixed.id] && def?.kind !== 'dialogue') return null;
  const flags = (done.requires_flags ?? []).filter((f) => !state.flags.has(f));
  const knoten = flags.flatMap((f) => idx.flag[f] ?? []).filter((x) => hierId(x) && x.dialogue && x.node);
  // Geht es am festen Ziel über irgendeinen Knoten schon weiter, bleibt der Pfeil dort
  if (knoten.some((x) => !dialogueGate(state, x.dialogue, x.node).length)) return null;
  const gates = knoten.map((x) => ({ src: x, conds: dialogueGate(state, x.dialogue, x.node) }));
  const lage = (x) => (state.meets(x.def?.visible_if) ? 0 : 4) + (x.map === state.map ? 0 : 1) + ((c.maps[x.map]?.city ?? 'kettlegate') === (c.maps[fixed.map]?.city ?? 'kettlegate') ? 0 : 3);
  const zielName = namedTarget(c, fixed).name;

  // 1) Gegenstände, die zum Abgeben fehlen
  if (gates.length) {
    const fehlt = {};
    const ohneGegenstand = gates.some(({ conds }) => !conds.some((cond) => (cond.requires_items ?? []).some((i) => state.itemCount(i) < 1)
      || Object.entries(cond.requires_item_counts ?? {}).some(([i, n]) => state.itemCount(i) < n)));
    for (const { conds } of ohneGegenstand ? [] : gates) for (const cond of conds) {
      const rest = { ...cond, requires_items: undefined, requires_item_counts: undefined, next: undefined, node: undefined, text: undefined };
      if (!state.meets(rest)) { for (const k of Object.keys(fehlt)) delete fehlt[k]; break; }
      for (const i of cond.requires_items ?? []) if (state.itemCount(i) < 1) fehlt[i] = Math.max(fehlt[i] ?? 0, 1);
      for (const [i, n] of Object.entries(cond.requires_item_counts ?? {})) if (state.itemCount(i) < n) fehlt[i] = Math.max(fehlt[i] ?? 0, n);
    }
    for (const [item, n] of Object.entries(fehlt)) {
      const name = c.items?.[item]?.name ?? item;
      const because = `Für „${zielName}“ brauchst du ${n}× „${name}“, du hast ${state.itemCount(item)}.`;
      // Beute aus einem Gefahrengebiet zuerst: Unter den übrigen Quellen sind oft Lohn anderer Aufträge oder Tauschgeschäfte
      const gebiet = beuteGebiet(state, item, c.maps[fixed.map]?.city ?? 'kettlegate');
      if (gebiet) return { ...base, map: gebiet, id: null, name: `${name} (${state.itemCount(item)}/${n})`, mapName: c.maps[gebiet]?.name ?? gebiet, district: districtOf(c, gebiet, state), vague: true, beute: item, because };
      const quelle = (idx.item[item] ?? []).filter((x) => !hierId(x) && !sourceClosed(state, x) && state.meets(x.def?.visible_if)
        && (!x.dialogue || !x.node || !dialogueGate(state, x.dialogue, x.node).length)).sort((a, b) => lage(a) - lage(b))[0];
      if (quelle) return { ...finish(quelle), because };
    }
  }

  // 2) Wissen, das das feste Ziel nicht selbst hergibt
  let luecken = [];
  let notizbuch = false;
  if (gates.length) {
    // Mehrere Wege am selben Ziel (Enden zur Wahl) sind eine Entscheidung des Spielers, wie in flagGateVia
    if (new Set(gates.map(({ src }) => src.node)).size > 1) return null;
    // Gespräche mit Enden (Brandt im Leuchtturm) schließen das Kapitel auch über Wege, die der Index nicht als Merker kennt
    if (gates.some(({ src }) => Object.values(c.dialogues[src.dialogue]?.nodes ?? {}).some((n) => n.ending))) return null;
    for (const { src } of gates) for (const b of sourceBlockers(state, src)) { if (b.notebook) notizbuch = true; luecken.push(...b.clues); }
  } else if (!flags.length) {
    const n = needs(state, done);
    if (n.flags.length || n.items.length) return null;
    luecken = n.clues;
    notizbuch = !!n.notebook && !n.clues.length;
  }
  if (notizbuch && !luecken.length) return { ...base, notebook: 'Im Notizbuch zwei Informationen verknüpfen', because: `Für „${zielName}“ fehlt noch die Schlussfolgerung im Notizbuch.` };
  luecken = [...new Set(luecken)].filter((id) => !state.hasClue(id));
  // Gibt das feste Ziel einen fehlenden Beleg jetzt schon her, bleibt der Pfeil dort (Fragen, die selbst noch einen Beleg brauchen, zählen nicht)
  const jetzt = (x) => !x.dialogue || !x.node || !dialogueGate(state, x.dialogue, x.node).length;
  if (!luecken.length || luecken.some((id) => (idx.clue[id] ?? []).some((x) => hierId(x) && jetzt(x)))) return null;
  const quelle = luecken.flatMap((id) => idx.clue[id] ?? []).filter((x) => !hierId(x) && !sourceClosed(state, x)).sort((a, b) => lage(a) - lage(b) + (jetzt(a) ? 0 : 2) - (jetzt(b) ? 0 : 2))[0];
  if (!quelle) return null;
  const t = finish(quelle);
  const npc = !!c.npcs[quelle.id];
  return { ...t, id: npc ? t.id : null, name: npc ? t.name : 'Genauer umsehen', vague: !npc, because: `Für „${zielName}“ fehlt noch ein Beleg von einem anderen Schauplatz.`, via: zielName,
    exact: { name: t.name, npc, hidden: !!quelle.def?.hidden } };
}

/** Gefahrengebiet derselben Stadt, in dem gewöhnliche Gegner den Gegenstand am ehesten fallen lassen (für Liefergesuche). */
function beuteGebiet(state, item, stadt) {
  const c = state.content;
  let best = null;
  for (const [zid, z] of Object.entries(c.zones ?? {})) {
    if (!c.maps[zid] || (c.maps[zid].city ?? 'kettlegate') !== stadt) continue;
    for (const [eid, e] of Object.entries(z.encounters ?? {})) {
      const d = (c.loot?.[eid]?.drops ?? []).find((x) => x.item === item);
      if (!d) continue;
      const wert = (d.chance ?? 1) * (e.boss ? 0.2 : 1);
      if (!best || wert > best.wert) best = { zid, wert };
    }
  }
  return best?.zid ?? null;
}

/**
 * Hat ein festes Ziel ({ map, id }) schon alles hergegeben? Nur Gegenstände in der Welt (keine Figuren, Gespräche,
 * Türen, Reisepunkte): ausgeschöpft, wenn sie Spuren/Flags geben und der Spieler alle davon schon hat.
 */
function targetSpent(state, target) {
  const c = state.content;
  if (c.npcs[target.id]) return false;
  // Prüfung OB L11 (16.12.): Gegner auf der Karte (Heilige der Höfe) sind nach dem ersten Sieg ausgeschöpft,
  // dann sucht der Wegweiser den nächsten offenen Gegner, statt beim besiegten stehen zu bleiben.
  const roamer = (c.maps[target.map]?.roamers ?? []).some((r) => r.encounter === target.id);
  if (roamer && !(c.maps[target.map]?.interactables ?? []).some((x) => x.id === target.id)) return state.flags.has(`won_${target.id}`);
  const def = (c.maps[target.map]?.interactables ?? []).find((x) => x.id === target.id);
  // Neulings-Durchlauf K2 22.12.: Steht man schon hinter der Zieltür (im Haus von Mr. Lucent), zeigte der Wegweiser
  // weiter nach draußen auf die Haustür. Drinnen sucht er jetzt die Spuren im Raum.
  if (def?.kind === 'door' && def.to === state.map) return true;
  // Ebenso im Gebiet selbst (Vergessmoor, Salzwatt, Leuchtturm): Das feste Ziel „Ausgang zur Stadtkarte“ führte drinnen
  // wieder hinaus statt zum Gegner oder Fund, um den es geht.
  if (def?.kind === 'travel' && target.map === state.map) return true;
  if (!def || ['dialogue', 'travel', 'door'].includes(def.kind) || Object.keys(def.effects?.gives_items ?? {}).length) return false;
  const clues = [def.clue, ...(def.effects?.gives_clues ?? [])].filter(Boolean);
  const flags = [def.done_flag, ...(def.effects?.sets_flags ?? []), ...(def.kind === 'combat' && def.encounter ? [`won_${def.encounter}`] : [])].filter(Boolean);
  if (!clues.length && !flags.length) return false;
  return clues.every((x) => state.hasClue(x)) && flags.every((f) => state.flags.has(f));
}

/**
 * Rat der Inspektorin („Hast du einen Rat?“): konkrete Sätze in ihrer Stimme, wo man nachsehen und wen man
 * fragen soll. Für jeden offenen Hauptfall (der verfolgte zuerst): der nächste Schritt mit Ort oder Person,
 * was sie selbst noch braucht (zweite Quelle), welche Information noch schwach ist und welches Paar zu verknüpfen ist.
 * Danach offene Spuren und zuletzt Nebenaufträge. `speaker` ist die sprechende Figur (ihr eigener Name wird zu „ich“).
 */
export function advice(state, speaker = null) {
  const c = state.content;
  const me = c.npcs?.[speaker]?.name;
  const own = (text) => (me && text.startsWith(`${me} braucht `) ? text.replace(`${me} braucht `, 'Ich brauche ') : text);
  const q = (t) => `„${t}“`;
  const place = (t) => {
    const where = t.map === state.map ? 'gleich hier' : t.map === t.district ? (/^Polizeirevier/.test(t.mapName) ? 'hier im Revier' : `am Ort „${t.mapName}“`) : `am Ort „${t.mapName}“ (${c.maps[t.district]?.name ?? t.mapName})`;
    return t.locked ? `${where}. ${t.locked.name} ist noch gesperrt: ${t.locked.how}` : where;
  };
  // Eindeutig (Seb 2026-11-13): wohin und mit wem reden, oder wohin und wonach suchen
  const goTo = (t) => {
    // Spielerbot NB 14.12.: feste Ziele trugen kein `hidden`, Marlowe verschwieg dann die Geistsicht (Ballsaal-Kronleuchter)
    const hiddenDef = !!t.id && (c.maps[t.map]?.interactables ?? []).some((d) => d.id === t.id && d.hidden);
    // Codex OD NL3: bei Personen den Namen der Person, nicht das Ortslabel des Ziels („sprich mit Gepäckhalle“)
    const e = t.exact ?? { name: c.npcs[t.id]?.name ?? t.name, npc: !!c.npcs[t.id], hidden: !!t.hidden || hiddenDef };
    const where = t.map === state.map ? null : `zum Ort „${t.mapName}“${t.district && t.map !== t.district ? ` (${c.maps[t.district]?.name ?? t.district})` : ''}`;
    const lock = t.locked ? ` ${t.locked.name} ist noch gesperrt: ${t.locked.how}` : '';
    const go = where ? `Geh ${where} und ` : '';
    const say = e.npc ? `${go ? `${go}sprich` : 'Sprich gleich hier'} mit ${e.name}.` : `${go ? `${go}such` : 'Such gleich hier'} nach: „${e.name}“.${e.hidden ? ' Das siehst du nur mit der Geistsicht.' : ''}`;
    return say + lock;
  };
  const lines = [];
  const active = Object.keys(state.quests).filter((id) => state.quests[id] === 'active' && journalQuestVisible(state, id));
  const mains = active.filter((id) => c.quests[id].kind === 'main').sort((a, b) => (a === state.tracked ? -1 : 0) - (b === state.tracked ? -1 : 0));
  for (const id of mains) {
    const quest = c.quests[id];
    const t = questTarget(state, id);
    if (!t) {
      // Neue-Spieler-Prüfung 06.12.: „Werde stärker: Sequenz N“ hat keinen Ort (Kapitel 3 führt bewusst nicht). Marlowe sagt
      // trotzdem, woran es hängt: am Verdauen des jetzigen Tranks. Kein Ort, keine Starling-Spur.
      const step = (quest.steps ?? []).find((st) => !state.meets(st.done));
      const p = state.pathway;
      if (step?.done?.requires_seq && p) {
        const satt = (p.digestion ?? 0) >= 100;
        lines.push(`${quest.title.replace(/^Fall (\d+):/, 'Fall $1,')}, als Nächstes: ${q(step.text)}. ${satt
          ? 'Dein Trank ist verdaut. Jetzt brauchst du den nächsten: Formel, Zutaten, Kessel, und wo eins verlangt ist, das Ritual.'
          : `Erst muss dein jetziger Trank ganz verdaut sein, gerade bist du bei ${verdauText(p)} von 100 %.`} Was ihn verdaut und was du sonst brauchst, steht in deinem Notizbuch unter Pfad.`);
      }
      continue;
    }
    let line = `${quest.title.replace(/^Fall (\d+):/, 'Fall $1,')}, als Nächstes: ${q(t.step)}.`;
    // Ein Paar, das sich schon verknüpfen lässt (beide Informationen bekannt, nichts widerlegt)
    const known = (f) => !['unknown', 'refuted'].includes(state.factStatus(f));
    const pair = c.deductions.filter((d) => d.case === quest.case && d.honor !== 0 && !state.hasConclusion(d.id)).flatMap((d) => d.pairs).find((p) => p.every(known));
    if (t.because) line += ` ${own(t.because)}${t.exact ? ` ${goTo(t)}` : ''}`;
    else if (t.notebook) line += pair ? ` Das klärst du in deinem Notizbuch: Verknüpfe ${q(state.fact(pair[0]).text)} mit ${q(state.fact(pair[1]).text)}.` : ' Das klärst du in deinem Notizbuch: Zwei deiner Informationen gehören zusammen.';
    else if (t.id === speaker) line += ' Dafür bist du bei mir richtig.';
    else line += ` ${goTo(t)}`;
    lines.push(line);
    // Die nächste offene Schlussfolgerung: schwache Information und ihr Fundort, oder das Paar zum Verknüpfen
    if (!t.because && !t.notebook && quest.case && quest.case !== 'side') {
      const d = nextDeduction(state, quest.case);
      if (d) {
        const weakIdx = d.status.findIndex((x) => x !== 'likely');
        if (weakIdx < 0) lines.push(`Verknüpfe ${q(state.fact(d.pair[0]).text)} mit ${q(state.fact(d.pair[1]).text)}. Das trägt.`);
        else {
          const g = factGap(state, d.pair[weakIdx], { exact: true });
          const where = g.where.slice(0, 2).join('; ');
          if (g.status === 'unknown') lines.push(`Zu ${q(g.text)} hast du noch nichts in der Hand.${where ? ` Versuch es hier: ${where}.` : ' Sprich mit den Leuten des Falls und sieh dir die Orte genau an.'}`);
          else lines.push(`${q(g.text)} steht erst auf einer Quelle. ${where ? `Eine zweite: ${where}.` : 'Eine zweite findest du bei Leuten und an Orten, die du noch nicht ganz ausgeschöpft hast.'}`);
        }
      } else if (c.deductions.some((x) => x.case === quest.case && x.honor !== 0 && !state.isSettled(x.id))) {
        lines.push('Deine Spur ist widerlegt. Such eine andere Erklärung und sichere sie mit zwei Quellen ab.');
      }
    }
  }
  // Offene Spuren (z. B. Nan Kettle am Nachtmarkt): wer hat nach einem gefragt, und wo steht er
  for (const lead of state.openLeads()) {
    const t = leadTarget(state, lead);
    const titel = q(c.quests[lead.quest].title.replace(/^Fall \d+: /, ''));
    // Neulings-Durchlauf 22.12.: Marlowes eigener Rat sagte „Und Inspektorin Marlowe hat nach dir gefragt, gleich hier“ über sie selbst.
    // Der neue Fall kommt erst beim nächsten Ansprechen (Startknoten), also sagt sie das in der ersten Person.
    if (t && speaker && t.id === speaker && t.map === state.map) lines.push(`Und ich habe einen neuen Fall für dich: ${titel}. Sprich mich gleich noch einmal an.`);
    else lines.push(t ? `Und ${t.name} hat nach dir gefragt, ${place(t)}. Es geht um ${titel}.` : `Und noch etwas: ${lead.text}`);
  }
  if (!lines.length) {
    const side = active.find((id) => c.quests[id].kind !== 'main');
    const t = side ? questTarget(state, side) : null;
    if (t) lines.push(`Kein Fall auf dem Tisch. Aber ${c.quests[side].title}: ${t.step}.${t.notebook ? '' : ` ${goTo(t)}`}`);
    else lines.push('Im Moment liegt nichts an. Genieß die Ruhe, solange sie dauert.');
  }
  return [...lines, ...einstiegsRat(state, mains.map((id) => questTarget(state, id)).filter(Boolean), speaker)];
}

/** Gibt es zu diesem Ziel einen Kampf (Kampf-Objekt oder Gegner auf der Karte)? */
const kampfZiel = (c, t) => !!t?.map && !!t.id && [...(c.maps[t.map]?.interactables ?? []), ...(c.maps[t.map]?.roamers ?? [])]
  .some((d) => (d.id === t.id && d.kind === 'combat') || d.encounter === t.id);

/**
 * Einstieg (Seb 2026-11-29: „neue Spieler wissen nicht, was zu tun ist“): Marlowes Rat in Kettlegate deckt auch ab,
 * was kein Auftrag sagt. Wo es Heilmittel gibt, bevor ein Kampf ansteht; ausruhen bei wenig Leben; und solange noch
 * kein Trank getrunken ist, der Weg zum Nachtmarkt (ohne Pfad ist das Ende von Kapitel 1 nicht zu schaffen).
 */
export function einstiegsRat(state, targets = [], speaker = null) {
  if (state.flags.has('k2_arrived')) return [];
  const out = [];
  const heil = state.itemCount('verband') + state.itemCount('tonikum');
  if (targets.some((t) => kampfZiel(state.content, t)) && (heil < 2 || !state.itemCount('bannsalz'))) {
    out.push('Vor dir liegt ein Kampf. Nimm Verbände und Bannsalz mit, Bannsalz brennt alles Okkulte doppelt. Pfandleiher Gorse auf dem Nachtmarkt hat beides.');
  }
  if (state.hp < state.maxHp * 0.5) {
    out.push(speaker === 'marlowe' && state.map === 'revier'
      ? 'Du siehst mitgenommen aus. Leg dich hinten auf die Pritsche, bevor du wieder rausgehst.'
      : 'Du siehst mitgenommen aus. Schlaf dich aus oder verbinde dich, bevor du weitermachst.');
  }
  if (!state.pathway) {
    out.push(state.flags.has('met_sabeth')
      ? 'Du warst auf dem Nachtmarkt, aber getrunken hast du noch nichts. Die Formel verkauft Kittering, die Zutaten Nell Rauhfuß, gebraut wird am Kessel. Was genau fehlt, steht in deinem Notizbuch unter Pfad.'
      : 'Noch etwas, und das hast du nicht von mir: Was hinter diesen Fällen steckt, hält kein Spazierstock auf. Unter der Krähenbrücke gibt es einen Nachtmarkt. Frag dort nach Sabeth Orr.');
  }
  return out;
}

/**
 * Aktuelles Ziel für Wegweiser, Pfeil und Stadtkarte (Seb 2026-11-26: „die Calderwick-Hauptquest braucht bessere Wegweiser“):
 * der verfolgte Auftrag; ohne einen (oder wenn er kein Ziel hat) der laufende Hauptauftrag; sonst die nächste offene Spur.
 */
export function aktuellesZiel(state) {
  const tracked = state.tracked && state.quests[state.tracked] === 'active' ? questTarget(state, state.tracked) : null;
  if (tracked) return tracked;
  if (!state.tracked) {
    const main = Object.keys(state.quests).find((q) => state.quests[q] === 'active' && state.content.quests[q]?.kind === 'main' && questTarget(state, q));
    if (main) return questTarget(state, main);
  }
  // Schritt „Werde stärker: Sequenz N“ hat keinen Ort: auf die Hinweisliste im Notizbuch zeigen
  const q = state.tracked && state.quests[state.tracked] === 'active' ? state.tracked
    : Object.keys(state.quests).find((id) => state.quests[id] === 'active' && state.content.quests[id]?.kind === 'main');
  const step = q ? (state.content.quests[q]?.steps ?? []).find((st) => !state.meets(st.done)) : null;
  // Codex PO D2: auch der Gruppenschritt „alle Seq 4“ (Koop, einer ist schon Halbgott) zeigt aufs Notizbuch statt auf die nächste Nebenspur
  if (step?.done?.requires_seq || step?.done?.requires_alle_seq) return { quest: q, step: step.text, notebook: 'Notizbuch → Pfad: Was du für den Aufstieg brauchst' };
  return leadTarget(state, state.openLeads()[0]);
}
