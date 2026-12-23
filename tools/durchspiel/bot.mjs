// Durchspiel-Bot für die ganze Hauptgeschichte: Kettlegate (K1) → Wexmoor (K2) → Dunscar/Himmelsstadt (K3)
// → Calderwick (K4) → Briarholt (K5) → Thron (K6) → Varrowmouth (K7).
//
// Der Bot arbeitet nur mit dem Spielstand (GameState) und dessen Inhalten (state.content), ohne Node-Module.
// So läuft er gleich in Node (tests/durchspiel_gesamt.test.js, tools/durchspiel/gesamt.mjs) und im echten Spiel
// im Browser (tools/durchspiel/browser.mjs bündelt ihn mit esbuild und steuert damit window.__nebel.state).
//
// Wie ein Spieler: Er läuft über erreichbare Karten (Türen, Stadtkarte, Zug), liest Funde, zieht Schlüsse, geht jedes
// Gespräch bis zu neuen Knoten und kämpft Story-Kämpfe mit der echten Kampflogik (core/Combat.js).
// Entscheidungen: Bei mehreren neuen Antworten wählt er per Startwert (seed) – so nimmt jeder Lauf andere Abzweige.
// Kommt er nicht weiter, steigt er eine Sequenz auf (Tränke und Rituale prüfen eigene Tests).
//
// Meldet: Abstürze (Ausnahmen im Spielcode), Sackgassen (Kapitel nicht abgeschlossen, hängende Hauptaufträge),
// fehlende Inhalte (Dialoge, Knoten, Kämpfe, Hinweise) und fehlende Texte (leere Knoten, „undefined“, offene Platzhalter).
import { Combat, isPrecise } from '../../src/core/Combat.js';
import { travelDestinations } from '../../src/core/Travel.js';
import { DAY_NIGHT_SECONDS, GEZEIT_SECONDS } from '../../src/core/Clock.js';

/** Kapitelmarken der Hauptgeschichte in Reihenfolge. */
export const KAPITEL = [
  { flag: 'kapitel1_done', name: 'K1 Kettlegate' },
  { flag: 'kapitel2_done', name: 'K2 Wexmoor' },
  { flag: 'kapitel3_done', name: 'K3 Dunscar' },
  { flag: 'kapitel4_done', name: 'K4 Calderwick' },
  { flag: 'kapitel5_done', name: 'K5 Briarholt' },
  { flag: 'kapitel6_done', name: 'K6 Thron' },
  { flag: 'kapitel7_done', name: 'K7 Varrowmouth' },
];

const PFAD2 = { laterne: 'eisen', faden: 'kessel', maske: 'echo', echo: 'maske', kessel: 'faden', eisen: 'laterne', schluessel: 'eisen', sq_waage: 'sq_moor', sq_moor: 'sq_waage', sq_uhr: 'schluessel' };

/** Kleiner deterministischer Zufall (mulberry32). */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SKILLED = (i) => ['dodge', 'parry', 'miss'][i % 3];
const SKILLED_HIT = (i, precise) => ((precise ? i % 6 === 5 : i % 3 === 2) ? 'perfect' : 'good');

export const offen = (s, o) => (!o.visible_if || s.meets(o.visible_if)) && (!o.lock || s.meets(o.lock));
const reiseNur = (i) => i.kind === 'read' && i.effects?.travel && !i.done_flag && Object.keys(i.effects).length === 1;

/** Text eines Knotens/einer Lesestelle prüfen: leer, „undefined“, „[object“, „NaN“, offene {platzhalter}. */
const KAPUTT = /\bundefined\b|\[object |\bNaN\b|\{[a-z_][a-z0-9_]*\}|\$\{/;
function textPruefen(ctx, wo, text, { leerOk = false } = {}) {
  if (Array.isArray(text)) { text.forEach((t, i) => textPruefen(ctx, `${wo}[${i}]`, typeof t === 'string' ? t : t?.text, { leerOk })); return; }
  if (text == null || text === '') { if (!leerOk) ctx.texte.add(`${wo}: Text fehlt`); return; }
  if (typeof text !== 'string') return; // Funktionen/Objekte (Varianten) prüft das Spiel selbst
  if (KAPUTT.test(text)) ctx.texte.add(`${wo}: kaputter Text „${text.match(KAPUTT)[0]}“ in „${text.slice(0, 60)}…“`);
}

/** Kampf mit echter Kampflogik (wie tools/vm/durchspiel.mjs): beste Fertigkeit, Heilung unter 50 %, geübte Abwehr. */
export function kaempfe(s, enc, seed = 1) {
  // Balancebericht HU (06.12.2026): Wer im Spiel Seq 4+ ist, nimmt vor Bossen und Schwellengegnern die Gestalt an. Ohne sie
  // unterschätzte der Bot die Spieler (Laterne am Register 0/4 → mit Gestalt 4/4) und stieg unnötig per Notaufstieg auf.
  const e = s.content.encounters[enc];
  const gestalt = [];
  if (e?.boss || e?.min_seq) {
    for (const p of s.hasP2?.() ? [1, 2] : [1]) s.withPlayer(p, () => { if (s.formUnlocked?.() && !s.pathway.form && s.toggleForm().active) gestalt.push(p); }, { quiet: true });
  }
  try { return kaempfeNow(s, enc, seed); } finally {
    for (const p of gestalt) s.withPlayer(p, () => { if (s.pathway?.form) s.endForm(); }, { quiet: true });
  }
}

function kaempfeNow(s, enc, seed) {
  const c = new Combat(s, enc);
  c.rng = seeded(seed);
  let n = 0, k = 0;
  const hit = (sk, bars) => Array.from({ length: bars }, () => SKILLED_HIT(k++, isPrecise(sk)));
  const enemyTurn = () => {
    do {
      const a = c.nextEnemyAttack();
      if (a) {
        for (const p of a.targets ?? [1]) {
          const rs = a.hits.map(() => { const r = SKILLED(n++); return r === 'parry' && a.unparryable ? 'dodge' : r; });
          for (const r of rs) { c.resolveHit(a, r, p); if (c.outcome) break; }
          if (!c.outcome && !c.fighters?.[p]?.down && rs.every((r) => r === 'parry')) c.riposte(p);
        }
        c.endEnemyTurn();
      }
    } while (!c.outcome && c.moreStrikes?.());
  };
  if (c.ambush?.()) { enemyTurn(); if (!c.outcome) c.endRound(); }
  while (!c.outcome && c.round <= 80) {
    for (const p of [1, 2]) {
      if (!c.fighters?.[p] || c.fighters[p].down || c.outcome) continue;
      c.actor = p;
      c.on(p, () => { const h = ['tonikum', 'verband'].find((i) => s.itemCount(i)); if (s.hp < s.maxHp * 0.5 && h && c.canUseItem()) c.useItemNow(h); });
      const atk = c.on(p, () => s.weaponStats().atk);
      const score = (x) => (x.flat ?? x.mult * atk) * x.hits * (x.precise ? 0.7 : 1) + (x.burn ? x.burn[0] * x.burn[1] : 0);
      let guard = 0;
      while (!c.outcome && guard++ < 5) {
        const sk = c.skills().filter((x) => x.usable && x.cost > 0 && x.hits > 0 && !['blind', 'ward'].includes(x.id)).sort((a, b) => score(b) - score(a))[0];
        if (!sk) break;
        c.useSkill(sk.id, hit(sk, sk.hits));
      }
      if (!c.outcome) c.useSkill('attack', hit({ id: 'attack' }, 1));
    }
    if (c.outcome) break;
    enemyTurn();
    if (!c.outcome) c.endRound();
  }
  const rounds = c.round;
  const outcome = c.outcome ?? 'timeout';
  if (c.outcome) c.finish();
  return { outcome, rounds };
}

/** Bester Waffengegenstand, den es im Spiel gibt, gemessen am Angriff – der Bot hat sonst kein Geld- und Einkaufsverhalten. */
// Balancebericht HU (06.12.2026): Zirkelwaffen haben keinen Listenpreis und zählten als gratis (Salzharpune: 560 im Zirkel).
// Jetzt gilt der günstigste Angebotspreis auf einem Treffen; Waffen ganz ohne bekannte Quelle zählen nicht als Kauf.
function zirkelPreis(s, id) {
  let min = Infinity;
  const such = (o) => { if (Array.isArray(o)) o.forEach(such); else if (o && typeof o === 'object') { if (o.item === id && o.price > 0) min = Math.min(min, o.price); Object.values(o).forEach(such); } };
  such(s.content.gatherings);
  return min;
}
function besteWaffe(s, maxPreis) {
  let best = null;
  for (const [id, it] of Object.entries(s.content.items)) {
    if ((it.kind ?? it.type) !== 'weapon' || !(it.atk > 0)) continue;
    const preis = it.price ?? it.value ?? zirkelPreis(s, id);
    if (preis > maxPreis) continue;
    if (!best || it.atk > s.content.items[best].atk) best = id;
  }
  return best;
}

/** Ausrüstung je Abschnitt: einfache, aber spielbare Waffe und ein paar Heilmittel (Bot kauft nicht ein). */
function ruesten(s, ctx) {
  const seq = s.pathway?.seq ?? 9;
  const budget = seq >= 8 ? 120 : seq >= 7 ? 400 : seq >= 6 ? 1200 : seq >= 5 ? 4000 : seq >= 4 ? 40000 : 1e9;
  const w = besteWaffe(s, budget);
  for (const p of s.hasP2() ? [1, 2] : [1]) s.withPlayer(p, () => {
    if (w && (s.weaponStats().atk ?? 0) < (s.content.items[w].atk ?? 0)) { if (!s.itemCount(w)) s.addItem(w); s.equip(w); }
    for (const [i, n] of [['verband', 6], ['tonikum', 6]]) if (s.content.items[i] && s.itemCount(i) < n) s.addItem(i, n - s.itemCount(i));
    s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
  }, { quiet: true });
  ctx.log(`Ausrüstung: ${s.weapon ?? '–'} (Seq ${seq})`);
}

/**
 * Bot-Zustand für einen Lauf. Optionen:
 *  seed: Startwert für Entscheidungen und Kampfzufall; pfad/pfad2: Pfad, den der Bot wählt, sobald er Pfadgänger wird;
 *  bis: Ziel-Flag; log: Funktion für Fortschrittszeilen; onSchritt(ctx): Haken nach jeder Runde (Browser: Karte zeigen, Fehler sammeln).
 */
export function neuerBot(s, { seed = 1, pfad = 'eisen', pfad2 = null, bis = 'kapitel7_done', log = null, onKarte = null, onDialog = null, maxRunden = 4000 } = {}) {
  // Unbekannter Pfad (z. B. „moor“ statt „sq_moor“): sofort abbrechen, sonst dreht der Bot ohne Trank endlos Runden
  if (s.content?.pathways && !s.content.pathways[pfad]) throw new Error(`Unbekannter Pfad „${pfad}“. Gültig: ${Object.keys(s.content.pathways).join(', ')}`);
  const rng = seeded(seed * 7919 + 13);
  const ctx = {
    s, seed, pfad, pfad2: pfad2 ?? PFAD2[pfad] ?? 'eisen', bis, rng, maxRunden, onKarte, onDialog,
    knoten: new Set(), gelesen: new Set(), erledigt: new Set(), verloren: new Map(), ruhig: new Map(),
    fehler: new Set(), texte: new Set(), abstuerze: [], kaempfe: [], aufstiege: [], notaufstiege: [], entscheidungen: [], kapitelZeit: [],
    karten: new Set(), runde: 0, gewollt: new Set(),
    log: log ?? (() => {}),
  };
  ctx.stand = () => KAPITEL.filter((k) => s.flags.has(k.flag)).map((k) => k.name).pop() ?? 'K1-Anfang';
  return ctx;
}

const seqKey = (s) => [s.pathway?.seq ?? 'x', ...(s.hasP2() ? [s.p2.pathway?.seq ?? 'x'] : [])].join('/');

/** Fängt Ausnahmen aus dem Spielcode ab, meldet sie als Absturz und lässt den Bot weiterlaufen. */
function sicher(ctx, wo, fn) {
  try { return fn(); } catch (e) {
    const msg = `${wo}: ${e?.message ?? e}`;
    if (!ctx.abstuerze.some((a) => a.msg === msg)) ctx.abstuerze.push({ msg, stack: String(e?.stack ?? '').split('\n').slice(0, 6).join('\n') });
    return undefined;
  }
}

function reisen(ctx) {
  const s = ctx.s;
  if (s.pendingTravel) {
    const m = s.variantOf?.(s.pendingTravel.map) ?? s.pendingTravel.map;
    if (!s.content.maps[m]) ctx.fehler.add(`Reise zu unbekanntem Ort ${s.pendingTravel.map}`);
    else s.map = m;
    s.pendingTravel = null;
  }
  // Wie die UI: Nach dem Starling-Kampf in Dunscar stürzt man nach Calderwick (Sturzszene, GameState.sturzOffen)
  const sturz = sicher(ctx, 'Sturz nach Calderwick', () => s.sturzOffen?.());
  if (sturz?.map && s.content.maps[sturz.map]) s.map = sturz.map;
  // Wie die UI: Die K3-Kapitelende-Karte wird in Calderwick weggeklickt, erst dann beginnt Kapitel 4 (GameState.kapitelendeGesehen)
  if (s.kapitelendeWartet?.() && s.content.maps[s.map]?.city === 'calderwick') sicher(ctx, 'Kapitelende-Karte K3', () => s.kapitelendeGesehen());
}

export function kampf(ctx, id, quelle) {
  const s = ctx.s;
  if (ctx.verloren.get(id) === seqKey(s)) return false;
  if (!s.content.encounters[id]) { ctx.fehler.add(`${quelle}: Kampf ${id} fehlt`); return false; }
  for (let v = 1; v <= 3; v++) {
    for (const p of s.hasP2() ? [1, 2] : [1]) s.withPlayer(p, () => { s.hp = s.maxHp; s.composure = s.maxComposure(); }, { quiet: true });
    const r = sicher(ctx, `Kampf ${id} (${quelle})`, () => kaempfe(s, id, ctx.seed * 31 + v)) ?? { outcome: 'absturz', rounds: 0 };
    ctx.kaempfe.push({ id, versuch: v, seq: seqKey(s), stand: ctx.stand(), ...r });
    ctx.log(`Kampf ${id} (Seq ${seqKey(s)}) Versuch ${v}: ${r.outcome} in ${r.rounds} Runden`);
    reisen(ctx);
    if (r.outcome === 'won') { ctx.verloren.delete(id); return true; }
    if (r.outcome === 'absturz') break;
  }
  ctx.verloren.set(id, seqKey(s));
  return false;
}

const zustand = (s) => [[...s.flags].filter((f) => !/^(wetter_|gezeit_|saison_|uhr_)/.test(f)).sort().join(','), s.clues?.length ?? 0, s.conclusions?.length ?? 0, Object.entries(s.quests).join(','), s.pathway?.seq ?? 'x', s.map].join('|');

/** Ein Gespräch so lange gehen, bis kein neuer Knoten mehr kommt. Bei mehreren neuen Antworten entscheidet der Zufall des Laufs. */
export function rede(ctx, dlgId, wo = dlgId, sichtbar = null, wer = null) {
  const s = ctx.s;
  const tree = s.content.dialogues[dlgId];
  if (!tree) { ctx.fehler.add(`${wo}: Dialog ${dlgId} fehlt`); return; }
  if (/^bha_ventil_[a-z]+$/.test(dlgId)) return; // Ventile stellt der Bot gezielt (ventilSchritt)
  const zs = zustand(s);
  // Bei großen Node-Matrizen belegt sonst jedes ausgeschöpfte Gespräch eine vollständige Kopie aller Weltmerker.
  const key = ctx.dialogAbdruck ? ctx.dialogAbdruck(zs) : zs;
  if (ctx.ruhig.get(dlgId) === key) return;
  const map0 = s.map;
  for (let pass = 0; pass < 14; pass++) {
    // Neues Gespräch nur, solange Figur/Stelle noch da ist (nach einem Ende verschwindet z. B. Brandt) und man noch dort steht
    if (pass > 0 && (s.map !== map0 || (sichtbar && !sicher(ctx, `${wo} sichtbar`, sichtbar)))) return;
    const startMap = s.map;
    let nodeId = sicher(ctx, `${dlgId}: Startknoten`, () => s.pick(tree.start));
    if (!nodeId) return;
    if (!tree.nodes[nodeId]) { ctx.fehler.add(`${dlgId}: Startknoten ${nodeId} fehlt`); return; }
    ctx.onDialog?.(dlgId, nodeId);
    let neu = false;
    let offenUi = false;
    const besuch = (id, erster = false) => {
      const key = `${dlgId}.${id}`;
      const node = tree.nodes[id];
      if (!ctx.knoten.has(key)) {
        ctx.knoten.add(key); neu = true;
        const leerOk = !!(node.combat || node.travel || node.ending || !node.choices?.length || node.texte?.length) && node.text === undefined;
        textPruefen(ctx, key, node.text, { leerOk });
        for (const [i, v] of (node.texte ?? []).entries()) textPruefen(ctx, `${key} Variante ${i + 1}`, v.zufall ?? v.text, { leerOk: !!v.zufall });
        for (const [i, ch] of (node.choices ?? []).entries()) if (!ch.text && ch.text !== 0) ctx.texte.add(`${key}: Antwort ${i + 1} ohne Text`); else textPruefen(ctx, `${key} Antwort ${i + 1}`, ch.text);
      }
      // Im Browser geht das Gespräch durch die echte Oberfläche (Ui.openDialogue/choose): Darstellung und Effekte wie beim Spieler
      let perUi = false;
      if (ctx.ui) {
        perUi = sicher(ctx, `Oberfläche ${key}`, () => (erster ? ctx.ui.start(dlgId, id, wer) : offenUi && ctx.ui.gehe(id))) === true;
        if (erster && perUi) offenUi = true;
        if (!perUi && !erster && offenUi) ctx.fehler.add(`${key}: Antwort dorthin fehlt in der Oberfläche`);
        if (perUi) { const t = sicher(ctx, `Oberfläche ${key}`, () => ctx.ui.text?.()); if (t != null) textPruefen(ctx, `${key} (angezeigt)`, t, { leerOk: true }); }
      }
      if (!perUi) sicher(ctx, `Knoten ${key}`, () => { s.applyEffects(node, { nodeKey: key }); s.visitNode?.(dlgId, id); });
      if (node.ending) ctx.log(`Ende gesetzt: ${node.ending}`);
      if (s.pendingCombat) { const k = s.pendingCombat; s.pendingCombat = null; kampf(ctx, k, key); }
      reisen(ctx);
    };
    besuch(nodeId, true);
    for (let step = 0; step < 60 && s.map === startMap; step++) {
      const erlaubt = (id) => (tree.nodes[id]?.choices ?? []).filter((ch) => {
        if (!ch.next || !sicher(ctx, `${dlgId}.${id}: Bedingung`, () => s.meets(ch))) return false;
        // Untermenü (16.12.): die Sammelfrage zeigt die Oberfläche nur, wenn darin etwas offen ist
        if (ch.untermenue && !(tree.nodes[ch.next]?.choices ?? []).some((u) => !u.zurueck && sicher(ctx, `${dlgId}.${ch.next}: Bedingung`, () => s.meets(u)))) return false;
        const nid = s.pick(ch.next);
        if (!nid) return false;
        const t = tree.nodes[nid];
        if (!t) { ctx.fehler.add(`${dlgId}.${id}: Ziel ${nid} fehlt`); return false; }
        if (t.combat && (s.flags.has(`won_${t.combat}`) || ctx.verloren.get(t.combat) === seqKey(s))) return false;
        return true;
      }).map((ch) => s.pick(ch.next));
      const kampfOffen = (id) => { const k = tree.nodes[id]?.combat; return k && ctx.verloren.has(k) && !s.flags.has(`won_${k}`); };
      const setztGewollt = (id) => (tree.nodes[id]?.sets_flags ?? []).some((f) => ctx.gewollt.has(f) && !s.flags.has(f));
      const reizvoll = (id) => kampfOffen(id) || setztGewollt(id) || !ctx.knoten.has(`${dlgId}.${id}`);
      // Breitensuche über die jetzt wählbaren Antworten zum nächsten Knoten, der Neues bringt.
      // Unter gleich weit entfernten Zielen entscheidet der Zufall des Laufs (andere Entscheidungen je Startwert).
      const vor = new Map([[nodeId, null]]);
      let ebene = [nodeId];
      let ziele = [];
      while (ebene.length && !ziele.length) {
        const naechste = [];
        for (const id of ebene) for (const nid of erlaubt(id)) {
          if (vor.has(nid)) continue;
          vor.set(nid, id);
          if (reizvoll(nid)) ziele.push(nid); else naechste.push(nid);
        }
        ebene = naechste;
      }
      if (!ziele.length) break;
      const ziel = ziele[Math.floor(ctx.rng() * ziele.length)];
      let schritt = ziel;
      while (vor.get(schritt) !== nodeId) schritt = vor.get(schritt);
      const wahl = erlaubt(nodeId);
      if (new Set(wahl).size > 1 && ziele.length > 1) ctx.entscheidungen.push(`${dlgId}.${nodeId} → ${schritt}`);
      nodeId = schritt;
      besuch(nodeId);
    }
    if (offenUi) sicher(ctx, `Oberfläche ${dlgId}: schließen`, () => ctx.ui.ende());
    if (!neu) { if (zustand(s) === zs) ctx.ruhig.set(dlgId, key); return; }
  }
}

/** Lesestelle, Fund, Kampf oder Gespräch auf der Karte, so wie WorldScene.interact sie auslöst. */
export function benutze(ctx, i, mapId) {
  const s = ctx.s;
  const key = `${mapId}:${i.id}`;
  if (i.kind === 'read') {
    if (reiseNur(i)) return;
    if (i.done_flag && s.flags.has(i.done_flag)) return;
    const wieder = i.effects?.combat || i.effects?.travel;
    if (!i.done_flag && !wieder && ctx.gelesen.has(key)) return;
    if (i.effects?.combat && ctx.verloren.get(i.effects.combat) === seqKey(s)) return;
    if (!ctx.gelesen.has(key)) { textPruefen(ctx, key, i.text); textPruefen(ctx, `${key} Titel`, i.title ?? i.prompt); }
    ctx.gelesen.add(key);
    sicher(ctx, `Lesestelle ${key}`, () => s.applyEffects({ ...i.effects, sets_flags: [...(i.effects?.sets_flags ?? []), ...(i.done_flag ? [i.done_flag] : [])] }));
  } else if (!i.kind || i.kind === 'clue') {
    if (i.clue) {
      if (!s.clue(i.clue)) ctx.fehler.add(`${key}: Hinweis ${i.clue} fehlt`);
      else if (!ctx.gelesen.has(key)) { const cl = s.clue(i.clue); textPruefen(ctx, `Hinweis ${i.clue}`, cl.text ?? cl.desc ?? cl.title); }
      ctx.gelesen.add(key);
      sicher(ctx, `Fund ${key}`, () => s.addClue(i.clue));
    }
    sicher(ctx, `Fund ${key}`, () => s.applyEffects(i.effects));
  } else if (i.kind === 'dialogue' && i.dialogue) rede(ctx, i.dialogue, key, () => offen(s, i), { name: i.title ?? '', role: i.role ?? '' });
  else if (i.kind === 'combat' && i.encounter) {
    if (ctx.verloren.get(i.encounter) === seqKey(s) || ctx.erledigt.has(key)) return;
    if (kampf(ctx, i.encounter, key)) ctx.erledigt.add(key);
  }
  if (s.pendingCombat) { const k = s.pendingCombat; s.pendingCombat = null; kampf(ctx, k, key); }
  reisen(ctx);
}

const FAHRT = new WeakMap();
/** Ziele, zu denen ein Gespräch fährt, ohne dabei etwas zu setzen (Aufzug, Treppe, Landstraße). */
function fahrziele(s, dlg) {
  let m = FAHRT.get(s.content);
  if (!m) FAHRT.set(s.content, (m = new Map()));
  if (!m.has(dlg)) m.set(dlg, Object.values(s.content.dialogues[dlg]?.nodes ?? {})
    .filter((n) => n.travel && !n.sets_flags?.length && !n.requires_flags).map((n) => n.travel.map));
  return m.get(dlg);
}

/** Karten, die man von hier aus erreicht: Türen, Stadtkarte, reine Reise-Lesestellen, Fahr-Gespräche. Nur in der aktuellen Stadt. */
/** Ab dem Sturz (Kapitel 4–6) pendelt man zwischen Calderwick, Briarholt und der Himmelsstadt: für den Bot ein Gebiet. */
const GEBIET = { calderwick: 'oben', briarholt: 'oben', himmel: 'oben' };
const gebiet = (c, m) => { const st = c.maps[m]?.city ?? 'kettlegate'; return GEBIET[st] ?? st; };

export function erreichbar(s, from) {
  const c = s.content;
  const stadt = gebiet(c, from);
  const seen = new Set([from]);
  const reisestaedte = new Set();
  const q = [from];
  const add = (m) => { m = s.variantOf?.(m) ?? m; if (c.maps[m] && gebiet(c, m) === stadt && !seen.has(m)) { seen.add(m); q.push(m); } };
  while (q.length) {
    const m = q.shift();
    const M = c.maps[m];
    for (const i of M?.interactables ?? []) {
      // Nur tatsächlich reisefähige Stellen müssen bei jeder Erreichbarkeitssuche ihre Bedingungen prüfen.
      if ((i.kind === 'door' || i.kind === 'nebel') && i.to && offen(s, i)) add(i.to);
      if (reiseNur(i) && offen(s, i)) add(i.effects.travel.map);
      if (i.kind === 'ort3_exit' && offen(s, i)) add([...s.flags].find((f) => f.startsWith('o3_rueck:'))?.slice(9) ?? 'cw_gleisfuss');
      if (i.kind === 'dialogue' && i.dialogue) {
        const ziele = fahrziele(s, i.dialogue);
        if (ziele.length && offen(s, i)) for (const z of ziele) add(z);
      }
    }
    // Innerhalb dieser unveränderten Momentaufnahme zeigt jeder offene Reiseplatz einer Stadt dieselbe
    // Zielliste (außer seiner eigenen, hier bereits besuchten Karte).
    const city = M?.city ?? 'kettlegate';
    if (!reisestaedte.has(city) && M?.interactables?.some((i) => i.kind === 'travel' && offen(s, i))) {
      reisestaedte.add(city);
      for (const t of travelDestinations(s, m)) add(t.map);
    }
  }
  return [...seen];
}

/** Stadtwechsel, die nur über eine Reise-Lesestelle gehen (Zug nach Wexmoor usw.): der Bot nimmt sie, wenn sie offen sind. */
function stadtReisen(s, from) {
  const c = s.content;
  const stadt = gebiet(c, from);
  const out = [];
  for (const m of erreichbar(s, from)) for (const i of c.maps[m]?.interactables ?? []) {
    if (!offen(s, i)) continue;
    const ziel = reiseNur(i) ? i.effects.travel.map : (i.kind === 'door' ? i.to : null);
    if (ziel && c.maps[ziel] && gebiet(c, ziel) !== stadt) out.push({ von: m, i, ziel, key: `${m}:${i.id}` });
  }
  // Stadtkarte: Fernzug in die nächste Kapitelstadt (Heimkehr-Fahrten zurück sind freiwillig und bleiben aus)
  for (const m of erreichbar(s, from)) {
    if (!(c.maps[m]?.interactables ?? []).some((i) => i.kind === 'travel' && offen(s, i))) continue;
    for (const t of c.travel) {
      if (t.heimkehr || t.map === m || (GEBIET[t.city ?? 'kettlegate'] ?? t.city ?? 'kettlegate') !== stadt || gebiet(c, t.map) === stadt) continue;
      if (!s.meets(t)) continue;
      out.push({ von: m, reise: t, ziel: t.map, key: `${m}>${t.map}` });
    }
    break;
  }
  return out;
}

export function schluesse(ctx) {
  const s = ctx.s;
  // Kombinationen hängen allein von den gesammelten Hinweisen und Schlüssen ab.
  // Beim Laden wechseln die Arrays, im laufenden Spiel wachsen sie nur (GameState.addClue/addConclusion).
  if (ctx.letzterAbgleich?.hinweise === s.clues && ctx.letzterAbgleich.anzahl === s.clues.length &&
      ctx.letzterAbgleich.schluesse === s.conclusions && ctx.letzterAbgleich.gezogen === s.conclusions.length) return;
  const d = s.content.deductions;
  const liste = Array.isArray(d) ? d : Object.entries(d ?? {}).map(([id, x]) => ({ id, ...x }));
  for (const x of liste) {
    if (s.hasConclusion?.(x.id)) continue;
    for (const [a, b] of x.pairs ?? []) sicher(ctx, `Schluss ${x.id}`, () => s.combine(a, b));
  }
  ctx.letzterAbgleich = { hinweise: s.clues, anzahl: s.clues.length, schluesse: s.conclusions, gezogen: s.conclusions.length };
}

/** Tiefste Sequenz, die der Bot im jeweiligen Kapitel erreichen darf (Kapitelenden verlangen Seq 7/6/5, später Seq 4–2). */
const SEQ_GRENZE = [7, 5, 4, 3, 3, 2, 2];
const seqGrenze = (s) => SEQ_GRENZE[Math.max(0, KAPITEL.findIndex((k) => !s.flags.has(k.flag)))] ?? 2;

/** Pfadgänger werden (erster Trank) oder eine Sequenz höher, beide Spieler. */
function aufsteigen(ctx) {
  const s = ctx.s;
  const ziel = s.pathway ? s.pathway.seq - 1 : 9;
  if (ziel < 1) return false;
  for (const p of s.hasP2() ? [1, 2] : [1]) s.withPlayer(p, () => {
    const id = s.pathway?.id ?? (p === 1 ? ctx.pfad : ctx.pfad2);
    s.pathway = { ...(s.pathway ?? {}), id, seq: ziel, digestion: 100 };
    s.updateMaxHp(); s.hp = s.maxHp;
  }, { quiet: true });
  ctx.aufstiege.push({ seq: ziel, bei: ctx.stand(), karte: s.map });
  ctx.log(`Aufstieg auf Seq ${ziel} bei ${ctx.stand()} (${s.map})`);
  ruesten(ctx.s, ctx);
  return true;
}

/** Fingerabdruck für „hat sich etwas getan?“. */
const FLUECHTIG = /^(wetter_|gezeit_|saison_|uhr_|fs_|fest_|ns_|nebelnacht|k3h_nacht|o3_rueck:|hg_in_|fa2_halt)/;
const anzahl = (x) => (x?.size ?? x?.length ?? 0);
const sig = (ctx) => { const s = ctx.s; return [[...s.flags].filter((f) => !FLUECHTIG.test(f)).length, Object.keys(s.quests).length, Object.values(s.quests).filter((q) => q === 'done').length, [...ctx.knoten].filter((k) => !k.startsWith('fs_')).length, anzahl(s.clues), anzahl(s.conclusions)].join('|'); };

/** Eine Runde: alle erreichbaren Karten der Stadt ablaufen. Gibt true zurück, wenn der Bot umgezogen ist (neue Runde). */
/**
 * Flags, die gerade gebraucht werden: offene Schritte aktiver Aufträge und Schlösser der Karten dieser Stadt.
 * Gespräche, die so ein Flag setzen, sind für den Bot reizvoll, auch wenn er den Knoten schon kennt (Verkleidung wechseln usw.).
 */
function gewollteFlags(ctx) {
  const s = ctx.s;
  const c = s.content;
  const out = new Set();
  const nimm = (b) => { for (const f of b?.requires_flags ?? []) if (!s.flags.has(f)) out.add(f); };
  for (const [q, st] of Object.entries(s.quests)) if (st === 'active') for (const step of c.quests[q]?.steps ?? []) nimm(step.done);
  const stadt = c.maps[s.map]?.city ?? 'kettlegate';
  for (const M of Object.values(c.maps)) if ((M.city ?? 'kettlegate') === stadt) for (const i of M.interactables ?? []) if (!i.visible_if || s.meets(i.visible_if)) nimm(i.lock);
  return out;
}

function runde(ctx) {
  const s = ctx.s;
  const c = s.content;
  const start = s.map;
  const startGebiet = gebiet(c, start);
  ctx.gewollt = gewollteFlags(ctx);
  // Immer die nächste noch nicht besuchte erreichbare Karte; ändert eine Handlung, was erreichbar ist (Ventile, Verkleidung,
  // Aufzug), geht es mit den neu erreichbaren weiter, ohne die Runde neu zu beginnen.
  const besucht = new Set();
  for (let n = 0; n < 400; n++) {
    if (s.flags.has(ctx.bis)) return false;
    if (gebiet(c, s.map) !== startGebiet) return true; // in eine andere Stadt gereist: neue Runde dort
    const m = erreichbar(s, s.map).find((x) => !besucht.has(x));
    if (!m) break;
    besucht.add(m);
    s.map = m;
    if (!ctx.karten.has(m)) { ctx.karten.add(m); ctx.onKarte?.(m); }
    const M = c.maps[m];
    const weg = () => s.map !== m; // ein Gespräch oder eine Lesestelle hat woandershin gebracht
    for (const i of M.interactables ?? []) {
      if (!sicher(ctx, `${m}:${i.id} sichtbar`, () => offen(s, i)) || s.flags.has(ctx.bis)) continue;
      benutze(ctx, i, m);
      if (weg()) break;
    }
    if (!weg()) for (const r of M.roamers ?? []) {
      // Benannte Ziele (eigene Bedingung) und feste Gebietsbosse der Geschichte (Namenlose, Leuchtfeuer …)
      if (!(r.visible_if || (r.boss && !r.respawn && !r.kgj)) || !offen(s, r) || ctx.erledigt.has(`${m}:${r.id ?? r.encounter}`)) continue;
      if (r.boss && !r.respawn && s.flags.has(`won_${r.encounter}`)) continue;
      if (kampf(ctx, r.encounter, `${m}:${r.id ?? r.encounter}`)) ctx.erledigt.add(`${m}:${r.id ?? r.encounter}`);
      if (weg()) break;
    }
    if (!weg()) for (const np of M.npcs ?? []) {
      if (!sicher(ctx, `${m}:${np.id} sichtbar`, () => offen(s, np)) || s.flags.has(ctx.bis)) continue;
      const d = np.dialogue ?? c.npcs[np.id]?.dialogue;
      if (d) rede(ctx, d, `${m}:${np.id}`, () => offen(s, np), { id: np.id, name: c.npcs[np.id]?.name ?? np.name ?? '', role: c.npcs[np.id]?.role ?? '' });
      else if (!c.npcs[np.id]) ctx.fehler.add(`${m}: Figur ${np.id} fehlt`);
      if (weg()) break;
    }
    schluesse(ctx);
  }
  if (gebiet(c, s.map) !== startGebiet) return true;
  s.map = start;
  return false;
}

/** Ein Schritt des Bots (eine Runde). Gibt false zurück, wenn der Lauf zu Ende ist (Ziel erreicht oder festgefahren). */
export function schritt(ctx) {
  const s = ctx.s;
  if (s.flags.has(ctx.bis) || ctx.runde >= ctx.maxRunden || ctx.fest) return false;
  const vorher = sig(ctx);
  // Tag und Nacht im Wechsel, manche Spuren gibt es nur nachts
  s.playTime = (ctx.runde % 2) * DAY_NIGHT_SECONDS + 1 + Math.floor(ctx.runde / 2) * 2 * DAY_NIGHT_SECONDS;
  // Varrowmouth: Ebbe und Flut ebenfalls im Wechsel (je zwei Runden), Wrackfeld und Priele gibt es nur bei einer davon
  if (s.content.maps[s.map]?.city === 'varrowmouth') {
    const t = Math.floor(s.playTime / GEZEIT_SECONDS);
    const want = Math.floor(ctx.runde / 2) % 2;
    s.playTime = (t + (t % 2 === want ? 0 : 1)) * GEZEIT_SECONDS + 1;
  }
  sicher(ctx, 'Uhr', () => s.syncClock?.());
  sicher(ctx, 'Spieltakt (state.tick)', () => s.tick?.(1)); // wie die Weltszene je Bild: zeitgesteuerte Auslöser (z. B. „Finde Starling“ ab Seq 4)
  ctx.runde++;
  const kapVorher = ctx.stand();
  sicher(ctx, `Runde in ${s.map}`, () => runde(ctx));
  if (ctx.stand() !== kapVorher) { ctx.kapitelZeit.push({ kapitel: ctx.stand(), runde: ctx.runde }); ctx.log(`=== ${ctx.stand()} geschafft (Runde ${ctx.runde}) ===`); ruesten(s, ctx); }
  if (sig(ctx) !== vorher) { ctx.ruhe = 0; ctx.viFortschritt = true; return true; }
  // Nichts Neues: erst in eine andere Stadt reisen, falls die Geschichte das schon erlaubt, sonst aufsteigen
  const weg = stadtReisen(s, s.map).filter((r) => !ctx.erledigt.has(`reise:${r.key}`))[0];
  if (weg) {
    ctx.erledigt.add(`reise:${weg.key}`);
    s.map = weg.von;
    if (weg.reise?.dialogue) rede(ctx, weg.reise.dialogue, `Reise ${weg.reise.name}`);
    else if (weg.reise) s.map = s.variantOf?.(weg.ziel) ?? weg.ziel;
    else benutze(ctx, weg.i, weg.von);
    if (weg.i?.kind === 'door') s.map = s.variantOf?.(weg.ziel) ?? weg.ziel;
    ctx.log(`Reise ${weg.von} → ${s.map}`);
    return true;
  }
  if (ventilSchritt(ctx)) return true;
  if ((s.pathway?.seq ?? 10) > seqGrenze(s) && aufsteigen(ctx)) { ctx.ruhe = 0; return true; }
  // Notaufstieg: Hängt die Geschichte an einem verlorenen Kampf, darf der Bot eine Stufe über die Kapitelgrenze gehen.
  // Das ist keine Sackgasse, sondern ein Balance-Hinweis (Seb: nicht voreilig ändern), und steht so im Bericht.
  // Nur Kämpfe, die in diesem Kapitel verloren gingen (alte, freiwillige Niederlagen wie ein Gebietsboss zählen nicht)
  const jetzt = ctx.stand();
  const kaempfe = [...ctx.verloren.keys()].filter((k) => !/^s1b_/.test(k) && ctx.kaempfe.findLast((x) => x.id === k)?.stand === jetzt);
  if (kaempfe.length && (s.pathway?.seq ?? 10) > Math.max(1, seqGrenze(s) - 1)) {
    if (aufsteigen(ctx)) { ctx.notaufstiege.push({ seq: s.pathway.seq, bei: ctx.stand(), verloren: kaempfe }); ctx.ruhe = 0; return true; }
  }
  if (++ctx.ruhe >= 4) { ctx.fest = true; return false; } // vier Runden: Tag/Nacht und Ebbe/Flut je einmal
  return true;
}

/**
 * Briarholt (Kapitel 5): Die Ventile der Leitung stellt man an Tafeln, deren Stellungen sich gegenseitig umwerfen.
 * Kommt der Bot dort nicht weiter, probiert er die Stellungen der Reihe nach (wie tools/k456/durchspiel.mjs).
 */
function ventilSchritt(ctx) {
  const s = ctx.s;
  const c = s.content;
  if (!s.flags.has('k5_arrived') || s.flags.has('k5s_leitung_kalt')) return false;
  const liste = Object.keys(c.dialogues).filter((d) => /^bha_ventil_[a-z]+$/.test(d))
    .flatMap((d) => ['warm', 'behaelter', 'klinik', 'kalt'].map((x) => [d, `${d}_${x}`]).filter(([, n]) => c.dialogues[d].nodes[n]));
  ctx.vi ??= 0;
  if (ctx.vi >= liste.length) { if (ctx.viFortschritt) { ctx.vi = 0; ctx.viFortschritt = false; } else return false; }
  const [d, n] = liste[ctx.vi++];
  sicher(ctx, `Ventil ${n}`, () => s.applyEffects(c.dialogues[d].nodes[n]));
  if (c.maps.bh_buegelraum) s.map = 'bh_buegelraum';
  ctx.log(`Ventil: ${n}`);
  return true;
}

/** Ausrüstung vor dem Start (Bot kauft nicht ein) und erster Bericht. */
export function vorbereiten(ctx) {
  ruesten(ctx.s, ctx);
}

/** Bericht am Ende: erreichte Kapitel, Sackgassen (hängende Hauptaufträge), Fehler, Texte, Abstürze. */
export function bericht(ctx) {
  const s = ctx.s;
  const c = s.content;
  const erreicht = KAPITEL.filter((k) => s.flags.has(k.flag)).map((k) => k.name);
  const naechstes = KAPITEL.find((k) => !s.flags.has(k.flag));
  const haupt = Object.entries(s.quests).filter(([q, st]) => st === 'active' && c.quests[q]?.kind === 'main')
    .map(([q]) => `${q} (${c.quests[q]?.title ?? '?'}): ${(c.quests[q]?.steps ?? []).filter((st) => !sicher(ctx, 'Schritt', () => s.meets(st.done))).map((st) => st.text).join(' / ') || 'alle Schritte erledigt, Auftrag bleibt offen'}`);
  // Hängt es an einem Kampf, der in diesem Kapitel verloren ging, ist es eher eine Kampfhürde (Balance) als ein Inhaltsfehler
  const jetzt = ctx.stand();
  const kampfHuerde = [...ctx.verloren.keys()].filter((k) => !/^s1b_/.test(k) && ctx.kaempfe.findLast((x) => x.id === k)?.stand === jetzt);
  const sackgasse = !s.flags.has(ctx.bis) ? { bei: naechstes?.name ?? '?', karte: s.map, seq: seqKey(s), runde: ctx.runde, haengend: haupt, verloren: [...ctx.verloren.keys()], kampfHuerde } : null;
  return {
    seed: ctx.seed, pfad: ctx.pfad, koop: s.hasP2(), fertig: s.flags.has(ctx.bis), erreicht, sackgasse,
    enden: { ...s.endings }, runden: ctx.runde, knoten: ctx.knoten.size, karten: ctx.karten.size,
    aufstiege: ctx.aufstiege, notaufstiege: ctx.notaufstiege, kapitelZeit: ctx.kapitelZeit, entscheidungen: ctx.entscheidungen.length,
    kaempfe: ctx.kaempfe.length, verloren: [...ctx.verloren.keys()],
    fehler: [...ctx.fehler], texte: [...ctx.texte], abstuerze: ctx.abstuerze,
  };
}

/** Ganzer Lauf am Stück (Node). */
export function durchspielen(s, opts = {}) {
  const ctx = neuerBot(s, opts);
  vorbereiten(ctx);
  while (schritt(ctx)) { /* weiter */ }
  return { ctx, bericht: bericht(ctx) };
}
