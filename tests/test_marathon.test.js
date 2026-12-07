// Kampf-Marathon im Testmodus (Seb 07.12.2026): alle Gegner in Spielreihenfolge mit passender Sequenz und Ausrüstung.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { MARATHON_AUSRUESTUNG, MARATHON_BOSSE, marathonAusruestung, marathonListe, marathonLogZeile } from '../src/core/TestMarathon.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Liste: jeder Pfad, nur echte Gegner, Kapitel 1 bis 7 in Reihenfolge, Endbosse am Kapitelende', () => {
  for (const pfad of Object.keys(content.pathways)) {
    const l = marathonListe(content, { pfad });
    assert.ok(l.length > 250, `${pfad}: ${l.length}`);
    const ids = new Set(l.map((x) => x.id));
    assert.equal(ids.size, l.length, 'keine Doppelten');
    for (const x of l) {
      const e = content.encounters[x.id];
      assert.ok(e, x.id);
      assert.ok(!e.practice && !e.training && !e.waechter && !e.unbesiegbar, x.id);
      assert.ok(!/_phase\d+$/.test(x.id) && !/^hg_/.test(x.id), x.id);
      assert.ok(!/^o3_/.test(x.id) || x.id.startsWith(`o3_${pfad}_`), `${x.id}: fremdes Pfadviertel`);
      assert.ok(!e.ritual || e.ritual === pfad, `${x.id}: Ritual eines anderen Pfades`);
      assert.ok(!e.nebelseite && x.id !== 'glockenecho', `${x.id}: im Spiel nicht erreichbar`);
      assert.ok(x.ort && x.seq >= 1 && x.seq <= 9, x.id);
      if (e.min_seq) assert.ok(x.seq <= e.min_seq, `${x.id}: höheres Wesen erst ab Seq ${e.min_seq}, Station hat ${x.seq}`);
    }
    for (let i = 1; i < l.length; i++) assert.ok(l[i].kapitel >= l[i - 1].kapitel, `${pfad}: Kapitelreihenfolge bei ${l[i].id}`);
    for (let k = 1; k <= 7; k++) {
      const im = l.filter((x) => x.kapitel === k);
      assert.ok(im.length, `${pfad}: Kapitel ${k} leer`);
      for (let i = 1; i < im.length; i++) assert.ok(im[i].seq <= im[i - 1].seq, `${pfad}: Sequenz steigt nie zurück (${im[i].id})`);
      const ende = Object.entries(MARATHON_BOSSE).find(([id, b]) => b.ende && b.kapitel === k && content.encounters[id]);
      if (ende) assert.equal(im[im.length - 1].id, ende[0], `${pfad}: Kapitel ${k} endet mit ${ende[0]}`);
    }
    assert.ok(ids.has(`rivale_${pfad}_7`) && ids.has(`rivale_${pfad}_1`), 'Rivale je Sequenz');
    assert.ok(!l.some((x) => /_elite$/.test(x.id)), 'ohne Elite-Varianten');
  }
  assert.ok(marathonListe(content, { pfad: 'eisen', elite: true }).some((x) => /_elite$/.test(x.id)), 'Elite-Varianten auf Wunsch');
});

test('Ausrüstung: alle Gegenstände gibt es, Waffe und Kleidung lassen sich anlegen', () => {
  for (const a of MARATHON_AUSRUESTUNG) {
    for (const id of [...a.waffen, ...a.kleidung, ...a.artefakte, ...Object.keys(a.heil)]) assert.ok(content.items[id], id);
  }
  assert.equal(marathonAusruestung(1, 9).waffen[0], 'schlagstock');
  assert.equal(marathonAusruestung(1, 7).artefakte.length, 3);
  assert.equal(marathonAusruestung(7, 1).waffen[0], 'cwz_verbranntes_zepter');
});

test('Vorbereiten: Pfad, Sequenz, Ausrüstung, volle Leben und Heilmittel, auch für Spieler 2', () => {
  const s = new GameState(content);
  s.startTestmodus();
  s.addP2();
  const l = marathonListe(content, { pfad: 'eisen' });
  for (const k of [1, 2, 3, 4, 5, 6, 7]) {
    const e = l.filter((x) => x.kapitel === k).pop();
    assert.ok(s.testMarathonVorbereiten(e, { 1: 'eisen', 2: 'laterne' }));
    const a = marathonAusruestung(e.kapitel, e.seq);
    for (const p of [1, 2]) s.withPlayer(p, () => {
      assert.equal(s.pathway.id, p === 1 ? 'eisen' : 'laterne');
      assert.equal(s.pathway.seq, e.seq);
      assert.equal(s.weapon, a.waffen[0]);
      for (const g of a.kleidung) assert.ok(Object.values(s.gear).includes(g), g);
      for (const [id, n] of Object.entries(a.heil)) assert.equal(s.itemCount(id), n);
      assert.equal(s.hp, s.maxHp);
    }, { quiet: true });
  }
});

test('Vor jedem Kampf: Inventar genau das Stations-Kit, Beute aus früheren Kämpfen fliegt raus', () => {
  const s = new GameState(content);
  s.startTestmodus();
  s.addP2();
  const e = { id: 'nebelaal', kapitel: 1, seq: 9 };
  const a = marathonAusruestung(1, 9);
  const kit = new Set([...a.waffen, ...a.kleidung, ...a.artefakte, ...Object.keys(a.heil)]);
  const fremd = (kind) => Object.keys(content.items).find((id) => content.items[id].kind === kind && !kit.has(id));
  for (const p of [1, 2]) s.withPlayer(p, () => {
    for (const k of ['artifact', 'weapon', 'potion', 'trophy', 'gear', 'consumable']) s.addItem(fremd(k), 2);
    s.wear(fremd('gear'));
    s.equip(fremd('weapon'));
    s.corrupted = { [fremd('artifact')]: 1 };
  }, { quiet: true });
  s.testMarathonVorbereiten(e, { 1: 'eisen', 2: 'laterne' });
  for (const p of [1, 2]) s.withPlayer(p, () => {
    const arten = new Set(['weapon', 'gear', 'artifact', 'consumable', 'potion', 'trophy']);
    const kampfDinge = Object.keys(s.inventory).filter((id) => arten.has(s.item(id)?.kind));
    assert.deepEqual(kampfDinge.sort(), [...kit].sort(), `P${p}`);
    assert.deepEqual(s.activeArtifacts().sort(), [...a.artefakte].sort());
    assert.equal(s.weapon, a.waffen[0]);
    for (const g of Object.values(s.gear)) assert.ok(g === null || a.kleidung.includes(g), g);
    assert.deepEqual(s.corrupted, {});
  }, { quiet: true });
});

test('Koop: Starling am Endbahnhof (K3) mit beiden Spielern auf Seq 4', () => {
  const s = new GameState(content);
  s.startTestmodus();
  s.addP2();
  const e = marathonListe(content, { pfad: 'sq_waage' }).find((x) => x.id === 'ds_starling');
  assert.equal(e.kapitel, 3);
  assert.equal(e.seq, 4);
  s.testMarathonVorbereiten(e, { 1: 'sq_waage', 2: 'faden' });
  for (const p of [1, 2]) s.withPlayer(p, () => { assert.equal(s.pathway.seq, 4, `P${p}`); assert.equal(s.weapon, 'k3h_faeustel'); }, { quiet: true });
});

test('Kampfende merkt sich das Restleben vor dem Aufrappeln', () => {
  const s = new GameState(content);
  s.startTestmodus();
  s.testMarathonVorbereiten({ id: 'nebelaal', kapitel: 1, seq: 9 }, { 1: 'eisen' });
  const c = new Combat(s, 'nebelaal');
  s.hp = 7;
  c.outcome = 'won';
  c.finish();
  assert.deepEqual(s.letzterKampf.rest, [{ p: 1, hp: 7, max: s.maxHp }]);
  assert.match(marathonLogZeile({ nr: 1, kapitel: 1, name: 'Nebelaal', id: 'nebelaal', seq: 9, ausgang: 'won', runden: 3, rest: s.letzterKampf.rest }), /Sieg in 3 Runden · Rest P1 7\//);
});

test('Marathon-Dateien bleiben aus der Übersetzung', () => {
  for (const f of ['../src/core/TestMarathon.js', '../src/ui/TestMarathonUi.js']) {
    assert.match(readFileSync(new URL(f, import.meta.url), 'utf8'), /^\/\/ i18n: ignorieren/);
  }
});
