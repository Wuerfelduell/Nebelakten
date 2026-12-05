// Kapitel 4 bis 6 automatisch durchspielen (Calderwick, Briarholt, zweiter Aufstieg bis zum Thron), allein und zu zweit.
// Wie tools/vm/durchspiel.mjs: Der Bot läuft über erreichbare Karten (Türen, Stadtkarte, Linie), liest Funde, zieht Schlüsse,
// geht jedes Gespräch bis zu neuen Knoten durch und kämpft Story-Kämpfe mit echter Kampflogik. Kommt er nicht weiter und
// verlangt die Geschichte eine höhere Sequenz, steigt er auf (die Rituale selbst prüfen eigene Tests).
// node tools/k456/durchspiel.mjs [--pfad laterne] [--k5 bha_winter] [--koop] [--log]
import { GameState } from '../../src/core/GameState.js';
import { travelDestinations } from '../../src/core/Travel.js';
import { DAY_NIGHT_SECONDS } from '../../src/core/Clock.js';
import { STURZ_EFFECTS } from '../../src/data/aufstieg.js';
import { kaempfe } from '../vm/durchspiel.mjs';
import { loadContent } from '../../tests/helpers.js';

export const K5_ENDEN = ['bha_wahl', 'bha_winter', 'bha_verwahrt', 'bha_schmerzlos'];
/** Knoten der Enden-Vorschau (bha_x_v) und Bestätigung (bha_x): nur das Ziel-Ende wird betreten. */
const ENDKNOTEN = new Set(K5_ENDEN.flatMap((e) => [e, `${e}_v`]));
/** Fälle, deren Schlüsse der Bot zieht (nicht Varrowmouth = kapitel6). */
const FAELLE = /^(?!kapitel6$)/; // alle außer Varrowmouth (kapitel6); frühere Fälle scheitern ohnehin an fehlenden Hinweisen

let CONTENT;
const content = () => (CONTENT ??= loadContent());

const PFAD2 = { laterne: 'eisen', faden: 'kessel', maske: 'echo', echo: 'maske', kessel: 'faden', eisen: 'laterne', schluessel: 'eisen', sq_waage: 'sq_moor', sq_moor: 'sq_waage', sq_uhr: 'schluessel' };

function ruestung(s, waffe) {
  if (!s.itemCount(waffe)) s.addItem(waffe);
  s.equip(waffe);
  for (const [i, n] of [['verband', 8], ['tonikum', 8]]) if (s.itemCount(i) < n) s.addItem(i, n - s.itemCount(i));
  s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
}

/** Spielstand direkt nach dem Sturz: Seq 4, voll verdaut, am Gleisfuß (wie der Teststart ?aufstieg=calderwick). */
export function nachDemSturz({ pfad = 'eisen', pfad2 = null, koop = false, waffe = 'vi_waffe_bleihammer' } = {}) {
  const s = new GameState(content());
  s.hochProbeStart(pfad, 3);
  for (const f of [...s.flags]) if (/^gilde_.*_mitglied$/.test(f)) s.flags.delete(f);
  s.applyEffects({ ...STURZ_EFFECTS, start_quests: ['k4_aufstieg'] });
  s.map = 'cw_gleisfuss';
  ruestung(s, waffe);
  if (koop) {
    s.addP2();
    s.p2.pathway = { id: pfad2 ?? PFAD2[pfad], seq: 4, digestion: 100 };
    s.withPlayer(2, () => ruestung(s, waffe), { quiet: true });
    s.syncKoop?.();
  }
  return s;
}

const KAPITELSTAEDTE = new Set(['calderwick', 'briarholt', 'himmel']);
/** Ein Ortswechsel gehört zur Geschichte, wenn er in eine andere Kapitelstadt führt (Linie, Zug, Sturz). */
const geschichte = (von, nach) => { const c = content(); const a = c.maps[von]?.city, b = c.maps[nach]?.city; return a !== b && KAPITELSTAEDTE.has(b); };
export const offen = (s, o) => (!o.visible_if || s.meets(o.visible_if)) && (!o.lock || s.meets(o.lock));
const reiseNur = (i) => i.kind === 'read' && i.effects?.travel && !i.done_flag && Object.keys(i.effects).length === 1;

const FAHRT = new Map();
/** Ziele, zu denen ein Gespräch fährt, ohne dabei etwas zu setzen (Aufzug, Treppe, Landstraße). */
function fahrziele(dlg) {
  if (!FAHRT.has(dlg)) FAHRT.set(dlg, Object.values(content().dialogues[dlg]?.nodes ?? {})
    .filter((n) => n.travel && !n.sets_flags?.length && !n.requires_flags).map((n) => n.travel.map));
  return FAHRT.get(dlg);
}

/** Karten, die man von hier aus erreicht: Türen, Stadtkarte (Reiseziele der Stadt), reine Reise-Lesestellen (Linie, Zug). */
const ERREICH = new Map();
export function erreichbar(s, from) {
  const key = `${from}|${s.pathway.seq}|${s.quests ? Object.keys(s.quests).length : 0}|${[...s.flags].join(',')}`;
  if (ERREICH.get(key)?.state === s) return ERREICH.get(key).r;
  if (ERREICH.size > 5000) ERREICH.clear();
  const r = erreichbarNeu(s, from);
  ERREICH.set(key, { state: s, r });
  return r;
}
function erreichbarNeu(s, from) {
  const c = content();
  const seen = new Set([from]);
  const q = [from];
  const add = (m) => { m = s.variantOf(m); if (c.maps[m] && KAPITELSTAEDTE.has(c.maps[m].city) && !seen.has(m)) { seen.add(m); q.push(m); } };
  while (q.length) {
    const m = q.shift();
    const M = c.maps[m];
    for (const i of M?.interactables ?? []) {
      if (!offen(s, i)) continue;
      if ((i.kind === 'door' || i.kind === 'nebel') && i.to) add(i.to);
      if (reiseNur(i)) add(i.effects.travel.map);
      if (i.kind === 'ort3_exit') add([...s.flags].find((f) => f.startsWith('o3_rueck:'))?.slice(9) ?? 'cw_gleisfuss'); // zurück, woher man kam
      if (i.kind === 'dialogue' && i.dialogue) for (const z of fahrziele(i.dialogue)) add(z);
    }
    if ((M?.interactables ?? []).some((i) => i.kind === 'travel' && offen(s, i))) for (const t of travelDestinations(s, m)) add(t.map);
  }
  return [...seen];
}

const DED = () => { const d = content().deductions; return Array.isArray(d) ? d : Object.entries(d).map(([id, x]) => ({ id, ...x })); };
function schluesse(s) {
  let any = false;
  for (const d of DED()) {
    if (!FAELLE.test(d.case ?? '') || s.hasConclusion?.(d.id)) continue;
    for (const [a, b] of d.pairs ?? []) { const r = s.combine(a, b); if (r?.result === 'new') any = true; }
  }
  return any;
}

/** Alle Flags, die Enden-Optionen verlangen: das Ziel-Ende will seine, die anderen Enden-Flags meidet der Bot. */
function endFlags() {
  const c = content();
  const per = {};
  for (const d of Object.values(c.dialogues)) for (const n of Object.values(d.nodes ?? {})) for (const ch of n.choices ?? [])
    if (K5_ENDEN.includes(String(ch.next).replace(/_v$/, ''))) per[String(ch.next).replace(/_v$/, '')] = ch.requires_flags ?? [];
  return per;
}

const seqKey = (s) => [s.pathway.seq, ...(s.hasP2() ? [s.p2.pathway.seq] : [])].join('/');
function kampf(s, ctx, id, quelle) {
  if (ctx.verloren.get(id) === seqKey(s)) return false;
  const enc = content().encounters[id];
  if (!enc) { ctx.fehler.add(`${quelle}: Kampf ${id} fehlt`); return false; }
  for (let v = 1; v <= 4; v++) {
    for (const p of s.hasP2() ? [1, 2] : [1]) s.withPlayer(p, () => { s.hp = s.maxHp; s.composure = s.maxComposure(); }, { quiet: true });
    const r = kaempfe(s, id, v);
    const seqs = [s.pathway.seq, ...(s.hasP2() ? [s.p2.pathway.seq] : [])].join('/');
    ctx.kaempfe.push({ id, versuch: v, seq: seqs, ...r });
    ctx.log(`Kampf ${id} (Seq ${seqs}) Versuch ${v}: ${r.outcome} in ${r.rounds} Runden`);
    if (s.pendingTravel) { s.map = s.variantOf(s.pendingTravel.map); s.pendingTravel = null; }
    if (r.outcome === 'won') { ctx.verloren.delete(id); return true; }
  }
  ctx.verloren.set(id, seqKey(s));
  return false;
}

/** Grober Spielstand-Fingerabdruck: ändert er sich nicht, kann ein schon ausgeschöpftes Gespräch nichts Neues bieten. */
const zustand = (s) => [[...s.flags].sort().join(','), s.clues?.size ?? 0, s.conclusions?.size ?? 0, Object.entries(s.quests).join(','), s.pathway.seq, s.money > 0 ? Math.min(9, Math.floor(Math.log10(s.money + 1))) : 0].join('|');

/** Ein Gespräch so lange gehen, bis kein neuer Knoten mehr kommt. */
export function rede(s, dlgId, ctx) {
  const c = content();
  const tree = c.dialogues[dlgId];
  if (!tree) { ctx.fehler.add(`Dialog fehlt: ${dlgId}`); return; }
  if (/^bha_ventil_[a-z]+$/.test(dlgId)) return; // Ventile stellt der Bot gezielt (ventilSchritt)
  const zs = zustand(s);
  if (ctx.ruhig.get(dlgId) === zs) return; // seit dem letzten Gespräch ohne Neues hat sich nichts geändert
  for (let pass = 0; pass < 14; pass++) {
    let nodeId = s.pick(tree.start);
    if (!nodeId || !tree.nodes[nodeId]) { if (nodeId) ctx.fehler.add(`${dlgId}: Startknoten ${nodeId} fehlt`); return; }
    let neu = false;
    const besuch = (id) => {
      const key = `${dlgId}.${id}`;
      if (!ctx.knoten.has(key)) { ctx.knoten.add(key); neu = true; }
      s.applyEffects(tree.nodes[id], { nodeKey: key });
      s.visitNode?.(dlgId, id);
      if (s.pendingCombat) { const k = s.pendingCombat; s.pendingCombat = null; kampf(s, ctx, k, `${dlgId}.${id}`); }
      if (s.pendingTravel) { s.map = s.variantOf(s.pendingTravel.map); s.pendingTravel = null; }
    };
    besuch(nodeId);
    for (let step = 0; step < 60; step++) {
      const erlaubt = (id) => (tree.nodes[id]?.choices ?? []).filter((ch) => {
        if (!ch.next || !s.meets(ch)) return false;
        const nid = s.pick(ch.next);
        if (!nid) return false;
        const t = tree.nodes[nid];
        if (!t) { ctx.fehler.add(`${dlgId}.${id}: Ziel ${nid} fehlt`); return false; }
        if (ENDKNOTEN.has(nid) && nid.replace(/_v$/, '') !== ctx.k5) return false;
        if (t.combat && (s.flags.has(`won_${t.combat}`) || ctx.verloren.get(t.combat) === seqKey(s))) return false; // Kampf schon gewonnen oder auf dieser Stufe verloren
        if ((t.sets_flags ?? []).some((f) => ctx.fremd.has(f))) return false; // Flags, die nur andere Enden verlangen, nicht nebenbei setzen
        return true;
      }).map((ch) => s.pick(ch.next));
      const setztGewollt = (id) => (tree.nodes[id]?.sets_flags ?? []).some((f) => ctx.gewollt.has(f) && !s.flags.has(f));
      const kampfOffen = (id) => { const k = tree.nodes[id]?.combat; return k && ctx.verloren.has(k) && !s.flags.has(`won_${k}`); }; // verlorener Kampf, neue Stufe
      const reizvoll = (id) => id.replace(/_v$/, '') === ctx.k5 || setztGewollt(id) || kampfOffen(id) || !ctx.knoten.has(`${dlgId}.${id}`);
      // Kürzester Weg (Breitensuche über die jetzt wählbaren Antworten) zum nächsten Knoten, der Neues bringt
      const vor = new Map([[nodeId, null]]);
      const q = [nodeId];
      let ziel = null;
      while (q.length && !ziel) {
        const id = q.shift();
        for (const nid of erlaubt(id)) {
          if (vor.has(nid)) continue;
          vor.set(nid, id);
          if (reizvoll(nid)) { ziel = nid; break; }
          q.push(nid);
        }
      }
      if (!ziel) break;
      let schritt = ziel;
      while (vor.get(schritt) !== nodeId) schritt = vor.get(schritt);
      nodeId = schritt;
      besuch(nodeId);
    }
    if (!neu) { if (zustand(s) === zs) ctx.ruhig.set(dlgId, zs); return; }
  }
}

/** Eine Lesestelle, ein Fund oder ein Kampf auf der Karte, so wie WorldScene.interact sie auslöst. */
function benutze(s, i, ctx, mapId) {
  if (i.kind === 'read') {
    if (reiseNur(i)) return;
    if (i.done_flag && s.flags.has(i.done_flag)) return;
    const key = `${mapId}:${i.id}`;
    const wieder = i.effects?.combat || i.effects?.travel; // Tür zum Kampf oder Zug: darf man erneut benutzen
    if (!i.done_flag && !wieder && ctx.gelesen.has(key)) return;
    if (i.effects?.combat && ctx.verloren.get(i.effects.combat) === seqKey(s)) return;
    ctx.gelesen.add(key);
    s.applyEffects({ ...i.effects, sets_flags: [...(i.effects?.sets_flags ?? []), ...(i.done_flag ? [i.done_flag] : [])] });
  } else if (!i.kind || i.kind === 'clue') {
    if (i.clue) { if (!s.clue(i.clue)) ctx.fehler.add(`${mapId}:${i.id}: Hinweis ${i.clue} fehlt`); s.addClue(i.clue); }
    s.applyEffects(i.effects);
  } else if (i.kind === 'dialogue' && i.dialogue) rede(s, i.dialogue, ctx);
  else if (i.kind === 'combat' && i.encounter) {
    const key = `${mapId}:${i.id}`;
    if (ctx.verloren.get(i.encounter) === seqKey(s)) return; // auf dieser Sequenz schon verloren
    if (ctx.erledigt.has(key)) return;
    if (kampf(s, ctx, i.encounter, key)) { ctx.erledigt.add(key); ctx.verloren.delete(i.encounter); }
  }
  if (s.pendingCombat) { const k = s.pendingCombat; s.pendingCombat = null; kampf(s, ctx, k, `${mapId}:${i.id}`); }
  if (s.pendingTravel) { s.map = s.variantOf(s.pendingTravel.map); s.pendingTravel = null; }
}

/** Ventilstellungen in Briarholt, die der Bot der Reihe nach probiert, wenn er nicht weiterkommt (von der Tafel im Bügelraum aus). */
function ventilSchritte() {
  const c = content();
  return Object.keys(c.dialogues).filter((d) => /^bha_ventil_[a-z]+$/.test(d))
    .flatMap((d) => ['warm', 'behaelter', 'klinik', 'kalt'].map((x) => [d, `${d}_${x}`]).filter(([, n]) => c.dialogues[d].nodes[n]));
}
function ventilSchritt(s, ctx) {
  if (!s.flags.has('k5_arrived') || s.flags.has('k5s_leitung_kalt')) return false; // nur in Kapitel 5
  const liste = ventilSchritte();
  if (ctx.vi >= liste.length) { if (ctx.viFortschritt) { ctx.vi = 0; ctx.viFortschritt = false; } else return false; }
  const [d, n] = liste[ctx.vi++];
  s.applyEffects(content().dialogues[d].nodes[n]);
  s.map = 'bh_buegelraum';
  ctx.log(`Ventil: ${n}`);
  return true;
}

/** Seq eine Stufe höher (beide Spieler), wie nach Trank und Ritual. */
function aufsteigen(s, ctx) {
  const ziel = s.pathway.seq - 1;
  if (ziel < 2) return false;
  for (const p of s.hasP2() ? [1, 2] : [1]) s.withPlayer(p, () => { s.pathway = { ...s.pathway, seq: ziel, digestion: 100 }; s.updateMaxHp(); s.hp = s.maxHp; }, { quiet: true });
  if (ziel <= 2) for (const p of s.hasP2() ? [1, 2] : [1]) s.withPlayer(p, () => ruestung(s, 'cwz_gleishammer'), { quiet: true });
  ctx.aufstiege.push({ seq: ziel, bei: ctx.stand() });
  ctx.log(`Aufstieg auf Seq ${ziel} bei ${ctx.stand()}`);
  return true;
}

const KAPITEL = [['kapitel4_done', 'K4'], ['kapitel5_done', 'K5'], ['k5s_leitung_kalt', 'K5-Nachspiel'], ['kapitel6_done', 'K6']];

/** Spielt Kapitel 4 bis 6 durch. Bericht: erreichte Kapitel, Kämpfe, Aufstiege, hängende Aufträge, Fehler. */
export function durchspiel({ pfad = 'eisen', pfad2 = null, koop = false, k5 = 'bha_verwahrt', bis = 'kapitel6_done', log = false, start = null } = {}) {
  const c = content();
  // start: ein schon geladener Spielstand (tests/alte_spielstaende.test.js), sonst frisch nach dem Sturz
  const s = start ?? nachDemSturz({ pfad, pfad2, koop });
  const per = endFlags();
  const gewollt = new Set(per[k5] ?? []);
  const fremd = new Set(Object.entries(per).filter(([e]) => e !== k5).flatMap(([, fs]) => fs).filter((f) => !gewollt.has(f)));
  const ctx = { ruhig: new Map(), vi: 0, viFortschritt: false, k5, gewollt, fremd, knoten: new Set(), gelesen: new Set(), erledigt: new Set(), verloren: new Map(), fehler: new Set(), kaempfe: [], aufstiege: [],
    stand: () => KAPITEL.filter(([f]) => s.flags.has(f)).map(([, n]) => n).pop() ?? 'K4-Anfang',
    log: log ? (m) => console.log(`  [${pfad}${koop ? ' koop' : ''} ${k5}] ${m}`) : () => {} };
  const sig = () => [[...s.flags].filter((f) => f !== 'k3h_nacht' && !/^(saison_|fs_|fest_|wetter_|uhr_tag_b)/.test(f)).length, Object.keys(s.quests).length, Object.values(s.quests).filter((q) => q === 'done').length, ctx.knoten.size, s.clues?.size ?? 0, s.conclusions?.size ?? 0].join('|');
  let ruhe = 0;
  for (let runde = 0; runde < 3000 && !s.flags.has(bis); runde++) {
    const vorher = sig();
    // Tag und Nacht im Wechsel (core/Clock.js: Phase je 15 Minuten), manche Spuren gibt es nur nachts
    s.playTime = (runde % 2) * DAY_NIGHT_SECONDS + 1 + Math.floor(runde / 2) * 2 * DAY_NIGHT_SECONDS;
    s.syncClock?.();

    const start = s.map;
    const liste = erreichbar(s, s.map);
    let umgezogen = false;
    const gleich = (l) => l.length === liste.length && l.every((x) => liste.includes(x));
    for (const m of liste) {
      if (s.flags.has(bis)) break;
      const M = c.maps[m];
      // Nur Orte, die man von hier aus noch erreicht (Ventile in Briarholt sperren Türen)
      if (!erreichbar(s, s.map).includes(m)) continue;
      s.map = m;
      let weg = false;
      const nachher = () => {
        if (!KAPITELSTAEDTE.has(c.maps[s.map]?.city)) s.map = m; // Landstraße nach Dunscar: nicht Teil der Kapitel 4–6
        const r = erreichbar(s, s.map);
        if (gleich(r)) { s.map = m; return false; } // nur gelaufen (Aufzug, Treppe): alles bleibt erreichbar
        return true;
      };
      for (const i of M.interactables ?? []) {
        if (!offen(s, i) || s.flags.has(bis)) continue;
        benutze(s, i, ctx, m);
        if ((weg = nachher())) break;
      }
      // Benannte Ziele unter den Streifgegnern (Nebenaufträge): nur die mit eigener Bedingung
      if (!weg) for (const r of M.roamers ?? []) {
        if (!r.visible_if || !offen(s, r) || ctx.erledigt.has(`${m}:${r.id}`)) continue;
        if (kampf(s, ctx, r.encounter, `${m}:${r.id}`)) ctx.erledigt.add(`${m}:${r.id}`);
        if ((weg = nachher())) break;
      }
      if (!weg) for (const n of M.npcs ?? []) {
        if (!offen(s, n) || s.flags.has(bis)) continue;
        const d = n.dialogue ?? c.npcs[n.id]?.dialogue;
        if (d) rede(s, d, ctx);
        if ((weg = nachher())) break;
      }
      schluesse(s);
      if (weg) { umgezogen = true; break; }
    }
    if (!umgezogen) s.map = start;
    if (sig() === vorher) {
      if (ventilSchritt(s, ctx)) continue;
      if (!aufsteigen(s, ctx) && ++ruhe >= 2) break;
    } else { ruhe = 0; ctx.viFortschritt = true; }
  }
  const kapitelQuests = (q) => /^(k4_aufstieg|k4s_|k5_kur|bha_akt|k6_aufstieg2)/.test(q);
  const haengend = Object.entries(s.quests).filter(([q, st]) => st === 'active' && kapitelQuests(q))
    .map(([q]) => `${q}: ${(c.quests[q]?.steps ?? []).filter((st) => !s.meets(st.done)).map((st) => st.text).join(' / ')}`);
  const stadt = (q) => { const t = (c.quests[q]?.steps ?? []).map((st) => st.target?.map).find(Boolean); return t && KAPITELSTAEDTE.has(c.maps[t]?.city); };
  const neben = Object.entries(s.quests).filter(([q, st]) => st === 'active' && !kapitelQuests(q) && stadt(q))
    .map(([q]) => `${q}: ${(c.quests[q].steps ?? []).filter((st) => !s.meets(st.done)).map((st) => st.text).join(' / ') || '(alle Schritte erledigt, Auftrag bleibt offen)'}`);
  return { pfad, koop, k5, neben, erreicht: KAPITEL.filter(([f]) => s.flags.has(f)).map(([, n]) => n), ende5: s.endings.kapitel5 ?? null,
    epilog5: s.endings.kapitel5 ? s.epilogue(s.endings.kapitel5).length : 0, fertig: s.flags.has('kapitel6_done'),
    kaempfe: ctx.kaempfe, verloren: [...ctx.verloren.keys()], aufstiege: ctx.aufstiege, haengend, fehler: [...ctx.fehler], state: s, knoten: ctx.knoten };
}

if (process.argv[1]?.endsWith('durchspiel.mjs') && process.argv[1].includes('k456')) {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const pfade = arg('--pfad')?.split(',') ?? ['eisen'];
  const enden = arg('--k5')?.split(',') ?? K5_ENDEN;
  const koops = process.argv.includes('--koop') ? [true] : process.argv.includes('--solo') ? [false] : [false, true];
  for (const pfad of pfade) for (const k5 of enden) for (const koop of koops) {
    const t0 = Date.now();
    const r = durchspiel({ pfad, koop, k5, log: process.argv.includes('--log'), ...(process.argv.includes('--neben') ? { bis: 'bis_zum_stillstand' } : {}) });
    console.log(`${r.fertig && r.ende5 === k5 ? 'OK ' : 'XX '} ${pfad}${koop ? ' (Koop)' : ''} ${k5}: erreicht ${r.erreicht.join(' > ') || '–'}, K5-Ende ${r.ende5 ?? '–'} (Epilog ${r.epilog5}), Knoten ${r.knoten.size}, ${Math.round((Date.now() - t0) / 1000)} s`);
    for (const a of r.aufstiege) console.log(`     Aufstieg Seq ${a.seq} bei ${a.bei}`);
    const byId = {};
    for (const k of r.kaempfe) (byId[k.id] ??= []).push(`${k.outcome[0]}${k.rounds}@${k.seq}`);
    for (const [id, l] of Object.entries(byId)) console.log(`     Kampf ${id}: ${l.join(' ')}`);
    for (const v of r.verloren) console.log(`     nie gewonnen: ${v}`);
    for (const h of r.haengend) console.log(`     hängt: ${h}`);
    for (const f of r.fehler) console.log(`     Fehler: ${f}`);
    if (process.argv.includes('--neben')) for (const n of r.neben) console.log(`     Nebenauftrag offen: ${n}`);
  }
}
