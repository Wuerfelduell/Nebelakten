// Nach dem Holt-Training bis Varrowmouth im Node-Modell. Jeder Kapitelabschluss läuft über
// einen JSON-Spielstand; der nächste Schritt benutzt den frisch geladenen Zustand.
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { GameState } from '../../src/core/GameState.js';
import { bericht, KAPITEL, neuerBot, schritt, seeded, vorbereiten } from '../durchspiel/bot.mjs';
import { content, neuesSpiel } from '../durchspiel/gesamt.mjs';

const pfade = ['laterne', 'faden', 'maske', 'echo', 'kessel', 'eisen', 'schluessel', 'sq_waage', 'sq_moor', 'sq_uhr'];
const { values } = parseArgs({ options: {
  pfad: { type: 'string', default: pfade.join(',') },
  seeds: { type: 'string', default: '1,7' },
  modus: { type: 'string', default: 'solo,koop' },
} });
const liste = (s) => [...new Set(s.split(','))];
const ausgewaehlt = liste(values.pfad);
const seeds = liste(values.seeds).map(Number);
const modi = liste(values.modus);
assert(ausgewaehlt.every((p) => pfade.includes(p)), 'Unbekannter Pfad');
assert(liste(values.seeds).every((s) => /^\d+$/.test(s)) && seeds.every((n) => Number.isSafeInteger(n) && n <= 0xffffffff), 'Seed außerhalb 0…4294967295');
assert(modi.every((m) => ['solo', 'koop'].includes(m)), 'Erlaubte Modi: solo,koop');

function gepaeck(s) {
  const figur = (p) => ({ pfad: p.pathway?.id, sequenz: p.pathway?.seq, inventar: { ...p.inventory }, waffe: p.weapon });
  return { geld: s.money, enden: { ...s.endings }, p1: figur(s), p2: s.hasP2() ? figur(s.p2) : null };
}

function kampagne(seed, pfad, modus) {
  // Auch Nebensysteme, die nicht ctx.rng benutzen, bekommen einen wiederholbaren Zufall.
  const zufall = Math.random;
  Math.random = seeded(seed);
  try {
    // Damit auch P2 alle zehn Pfade abdeckt, spielt Schlüssel in der Matrix mit Uhr.
    const ctx = neuerBot(neuesSpiel({ koop: modus === 'koop' }), { seed, pfad, pfad2: pfad === 'schluessel' ? 'sq_uhr' : null });
    ctx.dialogAbdruck = (text) => createHash('sha256').update(text).digest('hex');
    vorbereiten(ctx);
    const kapitel = [];
    const wiederholteEnden = [];
    const enden = new Map();
    function hoere(s) {
      s.on('ending', (id) => {
        const fall = s.content.endings[id].case;
        if (enden.has(fall)) wiederholteEnden.push({ fall, vorher: enden.get(fall), id, karte: s.map, runde: ctx.runde });
        enden.set(fall, id);
      });
    }
    hoere(ctx.s);
    ctx.stand = () => KAPITEL.filter((k) => ctx.s.flags.has(k.flag)).at(-1)?.name ?? 'K1-Anfang';
    let weiter;
    do {
      weiter = schritt(ctx);
      const fertig = KAPITEL.filter((k) => ctx.s.flags.has(k.flag));
      assert.deepEqual(fertig, KAPITEL.slice(0, fertig.length), 'Kapitelmerker außer Reihenfolge');
      assert(fertig.length >= kapitel.length, 'Kapitelmerker verloren');
      if (fertig.length === kapitel.length) continue;
      const s = ctx.s;
      const ort = s.map;
      const marke = fertig.at(-1).flag;
      assert.equal(fertig.length, kapitel.length + 1, 'Mehrere Kapitel in einem Bot-Schritt: Kontrollpunkt fehlt');
      const vorher = gepaeck(s);
      const neu = new GameState(content());
      hoere(neu);
      assert.equal(neu.load(JSON.parse(JSON.stringify(s.serialize(s.position)))), true, marke);
      assert.equal(neu.map, ort, marke);
      assert.deepEqual(gepaeck(neu), vorher, marke);
      assert.deepEqual(KAPITEL.filter((k) => neu.flags.has(k.flag)), fertig, marke);
      assert.equal(neu.hasP2(), modus === 'koop', marke);
      if (neu.pathway || marke === 'kapitel7_done') assert.equal(neu.pathway?.id, pfad, marke);
      if (neu.hasP2() && (neu.p2.pathway || marke === 'kapitel7_done')) assert.equal(neu.p2.pathway?.id, ctx.pfad2, marke);
      ctx.s = neu;
      kapitel.push({ marke, ort, runde: ctx.runde, sequenz: neu.pathway?.seq ?? null });
    } while (weiter);
    const r = bericht(ctx);
    const fehler = [...r.abstuerze.map((e) => e.msg), ...r.fehler, ...r.texte];
    if (r.sackgasse) fehler.push(r.sackgasse);
    if (wiederholteEnden.length) fehler.push({ wiederholteEnden });
    const offeneHauptauftraege = Object.entries(ctx.s.quests)
      .filter(([id, status]) => status === 'active' && ctx.s.quest(id)?.kind === 'main')
      .map(([id]) => ({ id, offeneSchritte: (ctx.s.quest(id).steps ?? []).filter((step) => !ctx.s.meets(step.done)).length }));
    return { seed, pfad, modus, pfad2: ctx.s.p2?.pathway?.id ?? null, kapitel, offeneHauptauftraege, karten: r.karten, knoten: r.knoten, kaempfe: r.kaempfe,
      entscheidungen: r.entscheidungen, notaufstiege: r.notaufstiege, enden: r.enden, fehler };
  } finally { Math.random = zufall; }
}

for (const pfad of ausgewaehlt) for (const modus of modi) for (const seed of seeds) {
  try {
    const r = kampagne(seed, pfad, modus);
    console.log(JSON.stringify(r));
    if (r.fehler.length || r.kapitel.length !== KAPITEL.length) process.exitCode = 1;
  } catch (e) {
    console.error(JSON.stringify({ seed, pfad, modus, fehler: e.stack }));
    process.exitCode = 1;
  }
}
