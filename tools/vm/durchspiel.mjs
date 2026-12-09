// Kapitel 7 Varrowmouth automatisch durchspielen: allein und zu zweit, bis zu jedem Ende (Seb 2026-12-02: Sieg über Ismay oder Ismay siegt).
// Der Bot läuft wie ein Spieler über erreichbare Karten (Türen, Gezeiten), liest Funde, zieht Schlüsse,
// führt jeden Dialog bis zu neuen Knoten und kämpft die Bosse mit echter Kampflogik.
// node tools/vm/durchspiel.mjs [--pfad laterne] [--ende k6_ende_ismay] [--koop] [--log]
import { GameState } from '../../src/core/GameState.js';
import { Combat, isPrecise } from '../../src/core/Combat.js';
import { GEZEIT_SECONDS } from '../../src/core/Clock.js';
import { loadContent, seeded, SKILLED, SKILLED_HIT } from '../../tests/helpers.js';

export const ENDEN = ['k6_ende_koenig', 'k6_ende_ismay'];
/** Markierung, die ein Ende freischaltet und die der Bot für dieses Ende gezielt sucht (beide Enden entscheidet erst das Duell). */
const ZIEL_FLAG = { k6_ende_koenig: 'k6_ismay_besiegt', k6_ende_ismay: 'k6_ismay_besiegt' };
/** Das Duell: Für „Ismay siegt“ verliert der Bot absichtlich. */
const DUELL = 'ismay_koenigin';

let CONTENT;
const content = () => (CONTENT ??= loadContent());

function equip(s, pid, seq, weapon) {
  s.addItem(weapon); s.equip(weapon); s.addItem('verband', 5); s.addItem('tonikum', 5);
  s.pathway = { id: pid, seq, digestion: 60 }; s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
}

/** Spielstand direkt nach dem Thron: Seq 2, starke Waffe, Anreise am Bügelraum. */
export function ankunft({ pfad = 'laterne', pfad2 = null, koop = false, seq = 2, waffe = 'cwz_gleishammer' } = {}) {
  const c = content();
  const s = new GameState(c);
  equip(s, pfad, seq, waffe);
  if (koop) { s.addP2(); s.withPlayer(2, () => equip(s, pfad2 ?? pfad, seq, waffe)); s.syncKoop(); }
  for (const f of ['kapitel5_done', 'bha_end_wahl', 'kapitel6_done']) s.flags.add(f);
  s.applyEffects(c.dialogues.k6_anreise_wahl.nodes.k6_anreise_wahl_ankunft);
  s.map = s.pendingTravel?.map ?? 'vm_zollhafen';
  s.pendingTravel = null;
  return s;
}

/** Kampf wie tools/sim/spaet.mjs, aber mit finish(), damit Sieg-Markierungen und Beute wirken. */
export function kaempfe(s, enc, seed = 1, { verlieren = false } = {}) {
  const c = new Combat(s, enc);
  c.rng = seeded(seed);
  if (verlieren) { c.outcome = 'lost'; c.finish(); return { outcome: 'lost', rounds: 0 }; }
  let n = 0, k = 0;
  const hit = (sk, bars) => Array.from({ length: bars }, () => SKILLED_HIT(k++, isPrecise(sk)));
  // Im Szenenmenü kann man nach jedem Zug neu zielen. Kleine Begleiter zuerst ausschalten,
  // damit sie nicht bis zum Tod des Anführers jede Runde zusätzlich zuschlagen.
  function zielWaehlen() {
    const lebend = c.livingFoes();
    if (lebend.length) c.setAim(lebend.reduce((a, b) => c.foes[a].enemy.hp <= c.foes[b].enemy.hp ? a : b));
  }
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
        zielWaehlen();
        c.useSkill(sk.id, hit(sk, sk.hits));
      }
      if (!c.outcome) {
        zielWaehlen();
        c.useSkill('attack', hit({ id: 'attack' }, 1));
      }
    }
    if (c.outcome) break;
    do {
      const a = c.nextEnemyAttack();
      if (a) {
        for (const p of a.targets) {
          const rs = a.hits.map(() => { const r = SKILLED(n++); return r === 'parry' && a.unparryable ? 'dodge' : r; });
          for (const r of rs) { c.resolveHit(a, r, p); if (c.outcome) break; }
          if (!c.outcome && !c.fighters[p].down && rs.every((r) => r === 'parry')) c.riposte(p);
        }
        c.endEnemyTurn();
      }
    } while (!c.outcome && c.moreStrikes());
    if (!c.outcome) c.endRound();
  }
  const rounds = c.round;
  const outcome = c.outcome ?? 'timeout';
  if (c.outcome) c.finish();
  return { outcome, rounds };
}

function setGezeit(s, g) {
  const t = Math.floor(s.playTime / GEZEIT_SECONDS);
  const want = g === 'ebbe' ? 0 : 1;
  s.playTime = (t + ((t % 2 === want) ? 0 : 1)) * GEZEIT_SECONDS + 1;
  s.syncSeason();
}

const sichtbar = (s, o) => !o.visible_if || s.meets(o.visible_if);
const offen = (s, o) => sichtbar(s, o) && (!o.lock || s.meets(o.lock));

/** Karten, die man von hier aus zu Fuß erreicht (Türen, die gerade sichtbar und offen sind). */
function erreichbar(s, from) {
  const c = content();
  const seen = new Set([from]);
  const q = [from];
  while (q.length) {
    const m = q.shift();
    for (const i of c.maps[m]?.interactables ?? []) if (i.kind === 'door' && offen(s, i) && !seen.has(i.to) && c.maps[i.to]) { seen.add(i.to); q.push(i.to); }
  }
  return [...seen];
}

const DED = () => { const d = content().deductions; return Array.isArray(d) ? d : Object.entries(d).map(([id, x]) => ({ id, ...x })); };

/** Ein Dialog: so lange Wege gehen, bis kein neuer Knoten mehr kommt. Gibt true zurück, wenn etwas Neues passiert ist. */
function rede(s, dlgId, ctx) {
  const c = content();
  const tree = c.dialogues[dlgId];
  if (!tree) { ctx.fehler.add(`Dialog fehlt: ${dlgId}`); return false; }
  let any = false;
  for (let pass = 0; pass < 12; pass++) {
    let nodeId = s.pick(tree.start);
    if (!nodeId || !tree.nodes[nodeId]) { if (nodeId) ctx.fehler.add(`${dlgId}: Startknoten ${nodeId} fehlt`); return any; }
    let neu = false;
    const kanten = new Set();
    const besuch = (id) => {
      const key = `${dlgId}.${id}`;
      if (!ctx.knoten.has(key)) { ctx.knoten.add(key); neu = true; }
      s.applyEffects(tree.nodes[id], { nodeKey: key });
      s.visitNode?.(dlgId, id);
      if (tree.nodes[id].ending) ctx.log(`Ende gesetzt: ${tree.nodes[id].ending}`);
      if (s.pendingCombat) kampf(s, ctx);
    };
    besuch(nodeId);
    for (let step = 0; step < 30; step++) {
      const node = tree.nodes[nodeId];
      const opts = (node.choices ?? []).filter((ch) => ch.next && s.meets(ch) && s.pick(ch.next));
      const target = (ch) => tree.nodes[s.pick(ch.next)];
      const setzt = (n, f) => (n?.sets_flags ?? []).includes(f);
      // Enden: nur das Ziel-Ende bestätigen, fremde Endvorschauen meiden
      const erlaubt = opts.filter((ch) => {
        const t = target(ch);
        if (!t) { ctx.fehler.add(`${dlgId}.${nodeId}: Ziel ${ch.next} fehlt`); return false; }
        if (t.ending && t.ending !== ctx.ende) return false;
        if (/^k6_ende_\w+_vorschau$/.test(s.pick(ch.next)) && !s.pick(ch.next).startsWith(ctx.ende)) return false;
        // Flags anderer Enden nicht nebenbei setzen (z. B. Räumung, wenn man Nell will) – außer sie sind Pflicht für den Fortgang
        if (!/^k6_bilanz\d_ja$/.test(s.pick(ch.next))) for (const [e, f] of Object.entries(ZIEL_FLAG)) if (e !== ctx.ende && f !== 'koop_aktiv' && setzt(t, f) && !ctx.pflicht.has(f)) return false;
        return true;
      });
      const zielF = ZIEL_FLAG[ctx.ende];
      // Erst Ziel-Ende, dann neue Knoten, dann noch nicht gegangene Kanten dieses Durchgangs (Fragerunden, die zurückführen)
      const pref = erlaubt.find((ch) => setzt(target(ch), zielF) || target(ch)?.ending === ctx.ende)
        ?? erlaubt.find((ch) => !ctx.knoten.has(`${dlgId}.${s.pick(ch.next)}`))
        ?? erlaubt.find((ch) => !kanten.has(`${nodeId}>${s.pick(ch.next)}`));
      if (!pref) break;
      kanten.add(`${nodeId}>${s.pick(pref.next)}`);
      nodeId = s.pick(pref.next);
      besuch(nodeId);
    }
    if (!neu) break;
    any = true;
  }
  return any;
}

function kampf(s, ctx) {
  const id = s.pendingCombat;
  s.pendingCombat = null;
  // Nebelnacht (+30 % Gegner) wartet der Bot ab wie ein vorsichtiger Spieler; ganze Gezeitenrunden, damit Ebbe/Flut bleibt.
  // Seit dem 10-Minuten-Tag (09.12.) liegen die Nebelnächte anders, und der Ausgang hing sonst am Zufall der Uhr.
  for (let i = 0; i < 50 && s.nebelnacht?.(); i++) { s.playTime += 2 * GEZEIT_SECONDS; s.syncClock(); }
  for (let v = 1; v <= 5; v++) {
    // Vor jedem Kampf ausgeruht und mit Verbänden und Tonikum eingedeckt, wie ein Spieler, der vorher einkauft
    for (const p of s.hasP2() ? [1, 2] : [1]) s.withPlayer(p, () => { s.hp = s.maxHp; s.composure = s.maxComposure(); for (const i of ['verband', 'tonikum']) if (s.itemCount(i) < 5) s.addItem(i, 5 - s.itemCount(i)); });
    const verlieren = id === DUELL && ctx.ende === 'k6_ende_ismay';
    // Das Duell hat keinen zweiten Versuch (eine Niederlage ist das Ende „Ismay siegt“). Der Bot probt deshalb an einer Kopie
    // des Spielstands, welcher Wurf gewinnt, und kämpft dann echt mit diesem Wurf. Gewinnt keiner, verliert er eben.
    let wurf = v;
    if (id === DUELL && !verlieren) {
      for (let w = v; w < v + 8; w++) {
        const probe = new GameState(content());
        probe.load(JSON.parse(JSON.stringify(s.serialize())));
        if (kaempfe(probe, id, w).outcome === 'won') { wurf = w; break; }
      }
    }
    const r = kaempfe(s, id, wurf, { verlieren });
    ctx.kaempfe.push({ id, versuch: v, ...r });
    ctx.log(`Kampf ${id} Versuch ${v}: ${r.outcome} in ${r.rounds} Runden`);
    if (r.outcome === 'won' || verlieren) return true;
    if (s.flags.has('k6_done')) { ctx.fehler.add(`Kampf ${id} verloren, Ende ${s.endings.kapitel6}`); return false; }
  }
  ctx.fehler.add(`Kampf ${id} nach 5 Versuchen nicht gewonnen`);
  return false;
}

function schluesse(s) {
  let any = false;
  for (const d of DED()) {
    if (d.case !== 'kapitel6' || s.conclusions?.has?.(d.id)) continue;
    for (const [a, b] of d.pairs) { const r = s.combine(a, b); if (r?.result === 'new') any = true; }
  }
  return any;
}

/** Spielt ein Ende durch. Gibt Bericht mit erreichtem Ende, Kämpfen, hängenden Aufträgen und Fehlern zurück. */
export function durchspiel({ ende = 'k6_ende_koenig', koop = false, pfad = 'schluessel', pfad2 = 'eisen', log = false, start = null } = {}) {
  const c = content();
  // Seb 2026-12-02: Das Duell ist König gegen König, wer Ismay schlagen will, kommt als Sequenz 1
  const s = start ?? ankunft({ pfad, pfad2, koop, seq: ende === 'k6_ende_koenig' ? 1 : 2 }); // start: schon geladener Spielstand
  const ctx = { ende, knoten: new Set(), fehler: new Set(), kaempfe: [], pflicht: new Set(), log: log ? (m) => console.log(`  [${ende}${koop ? ' koop' : ''}] ${m}`) : () => {} };
  // Flags, die für Akte zwingend sind (Bilanz-Bedingungen), darf der Bot setzen
  for (const n of Object.values(c.dialogues).filter((_, i) => true).flatMap((d) => Object.values(d.nodes ?? {})))
    for (const ch of n.choices ?? []) if (/^k6_bilanz\d_ja$/.test(ch.next ?? '')) for (const f of ch.requires_flags ?? []) ctx.pflicht.add(f);
  const sig = () => [s.flags.size, Object.keys(s.quests).length, Object.values(s.quests).filter((q) => q === 'done').length, ctx.knoten.size, s.clues?.size ?? 0, s.conclusions?.size ?? 0].join('|');
  let ruhe = 0;
  for (let runde = 0; runde < 200 && !s.flags.has('k6_done'); runde++) {
    const vorher = sig();
    for (const g of ['ebbe', 'flut']) {
      setGezeit(s, g);
      for (const m of erreichbar(s, s.map)) {
        const M = c.maps[m];
        for (const i of M.interactables) {
          if (!offen(s, i) || s.flags.has('k6_done')) continue;
          if (i.kind === 'read') s.applyEffects(i.effects);
          else if (!i.kind || i.kind === 'clue') { if (i.clue) s.addClue(i.clue); s.applyEffects(i.effects); }
          else if (i.kind === 'dialogue' && i.dialogue) rede(s, i.dialogue, ctx);
          if (s.pendingTravel) { s.map = s.pendingTravel.map; s.pendingTravel = null; }
        }
        for (const n of M.npcs ?? []) {
          if (!offen(s, n) || s.flags.has('k6_done')) continue;
          const d = n.dialogue ?? c.npcs[n.id]?.dialogue;
          if (d) rede(s, d, ctx);
        }
        schluesse(s);
      }
    }
    if (sig() === vorher) { if (++ruhe >= 2) break; } else ruhe = 0;
  }
  const haengend = Object.entries(s.quests).filter(([q, st]) => st === 'active' && /^k6_/.test(q) && c.quests[q]?.case === 'kapitel6')
    .map(([q]) => `${q}: ${(c.quests[q].steps ?? []).filter((st) => !s.meets(st.done)).map((st) => st.text).join(' / ')}`);
  return { ende, koop, pfad, erreicht: s.endings.kapitel6 ?? null, kapitel7_done: s.flags.has('kapitel7_done'), epilog: s.endings.kapitel6 ? s.epilogue(s.endings.kapitel6).length : 0, kaempfe: ctx.kaempfe, haengend, fehler: [...ctx.fehler], state: s, knoten: ctx.knoten };
}

if (process.argv[1]?.endsWith('vm/durchspiel.mjs')) {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const enden = arg('--ende') ? [arg('--ende')] : ENDEN;
  const pfade = arg('--pfad')?.split(',') ?? ['schluessel'];
  for (const pfad of pfade) for (const ende of enden) for (const koop of process.argv.includes('--koop') ? [true] : [false, true]) {
    const r = durchspiel({ ende, koop, pfad, log: process.argv.includes('--log') });
    const ok = r.erreicht === ende;
    console.log(`${ok ? 'OK ' : 'XX '} ${pfad} ${ende}${koop ? ' (Koop)' : ''}: erreicht ${r.erreicht ?? '–'}, Epilog ${r.epilog}, Knoten ${r.knoten.size}`);
    for (const k of r.kaempfe) console.log(`     Kampf ${k.id} #${k.versuch}: ${k.outcome}/${k.rounds}r`);
    for (const h of r.haengend) console.log(`     hängt: ${h}`);
    for (const f of r.fehler) console.log(`     Fehler: ${f}`);
  }
}
