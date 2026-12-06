import test from 'node:test';
import assert from 'node:assert/strict';
import { _resetZugang, setZugang, tempoFaktor } from '../src/core/Zugang.js';
import { PERFECT_DODGE } from '../src/core/Seq4.js';
import { KampfRekorder } from '../src/core/Kampfprotokoll.js';
import { isPerfectDodge, judgeDefense, judgeTiming, WINDOW } from '../src/core/kampfWerte.js';
import { beginneGastTiming, beendeGastTiming, HostBildlaufzeit } from '../src/net/gastKampfTiming.js';
import { taktAnzeige, taktAnzeigeZone } from '../src/world/taktAnzeige.js';
import '../tools/art/bh_kulissen/stub/register.mjs';
const { CombatScene } = await import('../src/world/CombatScene.js');

function kampf(t, { online = true, duo = true, alsP2 = false } = {}) {
  let jetzt = 1000;
  t.mock.method(performance, 'now', () => jetzt);
  _resetZugang();
  const host = { status: 'connected', ctx: { ui: { onlineP2: online } }, quality: { timing: { ausgleich: 250, zuschlag: 20 } } };
  if (online) beginneGastTiming(host);
  t.after(() => { beendeGastTiming(host); _resetZugang(); });

  const sc = Object.create(CombatScene.prototype);
  sc.combat = {
    duo, alsP2, actor: duo ? 2 : 1, target: 1, targets: duo ? [1, 2] : [1], round: 1,
    gradFaktor: () => 1, parryWindow: () => 65, on: (_n, fn) => fn(),
  };
  sc.state = { passive: () => 1 };
  sc.ui = {};
  sc.gfx = { clear() {}, fillStyle() { return this; }, fillRect() {}, lineStyle() { return this; }, strokeCircle() {} };
  sc.fog = { tilePositionX: 0 };
  sc.qte = { grades: [], total: 1, win: 1 };
  sc.float = () => {};
  sc.time = { delayedCall() {} };
  sc.playerCenter = () => ({ x: 0, y: 0 });
  sc.abgewickelt = [];
  sc.applyHit = (hit, n) => { sc.abgewickelt.push([n, hit.by[n].result]); hit.by[n].applied = true; };
  sc.finishEnemyTurn = () => { sc.phase = 'anim'; };
  function einschlag() {
    sc.phase = 'enemy';
    const impact = 2000;
    const by = Object.fromEntries(sc.combat.targets.map((n) => [n, sc.abwehrStand(n, impact)]));
    sc.hits = [{ impact, by, ring: { lead: 750, curve: 'linear' } }];
    return sc.hits[0];
  }
  return { sc, host, einschlag, zeit(ms) { jetzt = ms; } };
}

test('Flächenschlag trifft Spieler 1 rechtzeitig und nimmt die späte Online-Parade von Spieler 2 genau einmal an', (t) => {
  const { sc, host, einschlag, zeit } = kampf(t);
  const hit = einschlag();
  assert.equal(hit.by[1].ende, hit.impact + WINDOW.dodge);
  assert.equal(hit.by[2].ende, hit.impact + WINDOW.dodge + 250 + 20);
  host.quality.timing = { ausgleich: 15, zuschlag: 0 }; // Neuer Bericht während desselben Schlags
  zeit(hit.impact + 250);
  sc.update();
  assert.deepEqual(sc.abgewickelt, [[1, 'miss']]);
  assert.equal(sc.phase, 'enemy');
  sc.onKey('parry', 2, true);
  sc.onKey('parry', 2, true);
  sc.update();
  assert.deepEqual(sc.abgewickelt, [[1, 'miss'], [2, 'parry']]);
  assert.equal(sc.phase, 'anim');
});

test('Ohne Abwehr bleibt Spieler 2 bis zum inklusiven Fensterende offen, danach geht der Zug weiter', (t) => {
  const { sc, einschlag, zeit } = kampf(t);
  const hit = einschlag();
  zeit(hit.by[2].ende);
  sc.update();
  assert.equal(hit.by[2].applied, false);
  zeit(hit.by[2].ende + 1);
  sc.update();
  assert.deepEqual(sc.abgewickelt, [[1, 'miss'], [2, 'miss']]);
  assert.equal(sc.phase, 'anim');
});

test('Der Gast trifft nach dem sichtbaren Balkenende Gold; ein unbestätigter Folgebalken läuft genau einmal ab', (t) => {
  const { sc, zeit } = kampf(t);
  sc.phase = 'qte';
  sc.nextBar();
  const b = sc.qte.bar;
  b.zone.center = 0.8;
  zeit(b.start + b.dur * b.zone.center + 250);
  sc.update();
  assert.equal(b.done, false);
  sc.onKey('confirm', 2, true);
  sc.onKey('confirm', 2, true);
  assert.deepEqual(sc.qte.grades, ['meister']);
  sc.nextBar();
  const ende = sc.qte.bar.start + sc.qte.bar.dur + 250;
  zeit(ende - 1);
  sc.update();
  assert.equal(sc.qte.bar.done, false);
  zeit(ende);
  sc.update();
  sc.update();
  assert.deepEqual(sc.qte.grades, ['meister', 'miss']);
});

test('Lokale Eingaben erhalten selbst bei aktiver Gastverbindung keinen Abzug', (t) => {
  const { sc, einschlag, zeit } = kampf(t);
  const hit = einschlag();
  zeit(hit.impact + 250);
  sc.onKey('parry', 2, false);
  assert.equal(hit.by[2].result, 'miss');
  sc.onKey('parry', 1, true);
  assert.equal(hit.by[1].result, null);
});

test('Das beim Tastendruck angezeigte Bild entscheidet über Takt und Abwehr', (t) => {
  const { sc, host, einschlag, zeit } = kampf(t);
  host.tastenAusgleich = 100; // Der laufende Median beträgt 250 ms.
  sc.phase = 'qte';
  sc.nextBar();
  const b = sc.qte.bar;
  zeit(b.start + b.zone.center * b.dur + 100);
  sc.onKey('confirm', 2, true);
  assert.deepEqual(sc.qte.grades, ['meister']);
  const hit = einschlag();
  zeit(hit.impact + 100);
  sc.onKey('parry', 2, true);
  assert.equal(hit.by[2].result, 'parry');
});

test('Ein beim Host erkanntes 525 ms altes Bild kommt nach Spieler 1 noch für die Parade von Spieler 2 an', (t) => {
  const { sc, host, einschlag, zeit } = kampf(t);
  host.quality.timing.wartezeit = 465;
  const hit = einschlag();
  assert.equal(hit.by[2].ende, hit.impact + WINDOW.dodge + 20 + 465);
  host.quality.timing.wartezeit = 560; // Bericht während der Gegner ausholt
  host.tastenAusgleich = 525;
  zeit(hit.impact + 525);
  sc.update();
  assert.deepEqual(sc.abgewickelt, [[1, 'miss']]);
  assert.equal(hit.by[2].ende, hit.impact + WINDOW.dodge + 20 + 560);
  sc.onKey('parry', 2, true);
  sc.update();
  assert.deepEqual(sc.abgewickelt, [[1, 'miss'], [2, 'parry']]);
  assert.equal(sc.phase, 'anim');
});

test('Die Zustellreserve lässt eine bestätigte Parade mit 810 ms Bildalter beim eigenen Einzelschlag ankommen', t => {
  const { sc, host, einschlag, zeit } = kampf(t);
  host.quality.netRtt = 250;
  host.bildlaufzeit = new HostBildlaufzeit();
  host.bildlaufzeit.bild(12, 584, performance.now());
  const hit = einschlag();
  assert.equal(hit.by[1].ende, hit.impact + WINDOW.dodge);
  assert.equal(hit.by[2].ende, hit.impact + WINDOW.dodge + 20 + 709);
  zeit(hit.impact + 810);
  sc.update();
  assert.deepEqual(sc.abgewickelt, [[1, 'miss']]);
  assert.equal(sc.gastZeitAktionOffen(hit.by[2]), true);
  host.tastenAktion = hit.by[2];
  host.tastenAusgleich = 810;
  sc.onKey('parry', 2, true);
  sc.update();
  assert.deepEqual(sc.abgewickelt, [[1, 'miss'], [2, 'parry']]);
});

test('Ein offener Gastbalken kann sich verlängern und zählt nach Ablauf der zugesagten Frist genau einmal als Daneben', (t) => {
  const { sc, host, zeit } = kampf(t);
  sc.phase = 'qte';
  sc.nextBar();
  const b = sc.qte.bar;
  const ende = b.start + b.dur;
  host.quality.timing.wartezeit = 650;
  zeit(ende + 251); // Die ursprüngliche Frist von 250 ms ist schon vorbei.
  sc.update();
  assert.equal(b.ende, ende + 650);
  host.quality.timing.wartezeit = 350;
  zeit(ende + 649);
  sc.update();
  assert.equal(b.done, false);
  zeit(ende + 650);
  sc.update();
  sc.update();
  assert.deepEqual(sc.qte.grades, ['miss']);
});

test('Ein Bild kann nur den eigenen noch offenen Balken oder Einzelschlag von Spieler 2 bestätigen', (t) => {
  const { sc, host, einschlag, zeit } = kampf(t);
  sc.phase = 'qte';
  sc.nextBar();
  const b = sc.qte.bar;
  assert.equal(sc.gastZeitAktion(b.start - 1), null);
  assert.equal(sc.gastZeitAktion(b.start + 10), b);
  sc.nextBar();
  assert.equal(sc.gastZeitAktionOffen(b), false);
  sc.combat.actor = 1;
  assert.equal(sc.gastZeitAktion(sc.qte.bar.start + 10), null);
  assert.equal(sc.gastZeitAktionOffen(sc.qte.bar), false);
  const erster = einschlag();
  const zeit2 = erster.impact + 240;
  const zweiter = { impact: zeit2, ring: erster.ring, by: { 2: sc.abwehrStand(2, zeit2) } };
  sc.hits.push(zweiter);
  // Beide Ringe sind sichtbar, die gemessene Eingabe gehört zum zweiten.
  assert.equal(sc.gastZeitAktion(zeit2), zweiter.by[2]);
  assert.equal(sc.gastZeitAktion(erster.impact), erster.by[2]);
  assert.equal(sc.gastZeitAktionOffen(erster.by[1]), false);
  assert.equal(sc.gastZeitAktionOffen(b), false);
  host.tastenAktion = zweiter.by[2];
  host.tastenAusgleich = 100;
  zeit(zeit2 + 100);
  sc.onKey('parry', 2, true);
  assert.equal(erster.by[2].result, null);
  assert.equal(zweiter.by[2].result, 'parry');
  assert.equal(sc.gastZeitAktionOffen(zweiter.by[2]), false);
  sc.phase = 'menu';
  assert.equal(sc.gastZeitAktion(zeit2), null);
  assert.equal(sc.gastZeitAktionOffen(erster.by[2]), false);
});

test('Zu frühe Gasttasten bleiben wirkungslos; nur die eingeschaltete Diagnose zeichnet ihren Abstand auf', (t) => {
  const { sc, host, einschlag } = kampf(t);
  const vorher = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const speicher = { nebelakten_netdiag: '0' };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: speicher });
  t.after(() => {
    if (vorher) Object.defineProperty(globalThis, 'localStorage', vorher);
    else delete globalThis.localStorage;
  });
  sc.combat.prot = Object.assign(Object.create(KampfRekorder.prototype), { c: sc.combat });
  host.tastenAusgleich = 120;
  sc.nextBar();
  const b = sc.qte.bar;
  const taste = b.start - 20 + 120;
  sc.pressQte(taste, true);
  assert.equal(sc.combat.prot.lauf, undefined);
  speicher.nebelakten_netdiag = '1';
  sc.pressQte(taste, true);
  assert.equal(b.done, false);
  const hit = einschlag();
  sc.pressDefense('parry', hit.impact - 650 + 120, 2, true);
  assert.equal(hit.by[2].result, null);
  assert.deepEqual(sc.combat.prot.lauf.gastTiming, [
    { art: 'takt', abstandNachAusgleichMs: Math.round(-20 - b.dur * b.zone.center), ausgleichMs: 120, wertung: 'zu_frueh' },
    { art: 'parry', abstandNachAusgleichMs: -650, ausgleichMs: 120, wertung: 'zu_frueh' },
  ]);
});

for (const duo of [true, false]) {
  test(`Ohne Online-Verbindung gilt im ${duo ? 'lokalen Koop' : 'Solo'} das ursprüngliche Ende`, (t) => {
    const { sc, einschlag } = kampf(t, { online: false, duo });
    const hit = einschlag();
    for (const n of sc.combat.targets) {
      assert.equal(hit.by[n].gast, null);
      assert.equal(hit.by[n].ende - hit.impact, WINDOW.dodge);
    }
    sc.nextBar();
    assert.equal(sc.qte.bar.gast, null);
  });
}

test('Spieler 2 bekommt im Solo-Ritual den Ausgleich in der gedehnten Kampfuhr; die Diagnose nutzt echte ms', (t) => {
  const { sc, einschlag } = kampf(t, { duo: false, alsP2: true });
  setZugang('tempo', 'langsam');
  const tempo = tempoFaktor();
  const hit = einschlag();
  const gast = hit.by[1].gast;
  assert.equal(gast.ausgleich, 250 * tempo);
  sc.pressDefense('dodge', hit.impact + gast.ausgleich + 10 * tempo, 1, true);
  assert.equal(hit.by[1].perfect, true);
  const prot = Object.assign(Object.create(KampfRekorder.prototype), { c: sc.combat });
  prot.gastEingabe('dodge', 10 * tempo, gast, 'dodge');
  assert.deepEqual(prot.lauf.gastTiming, [{ art: 'dodge', abstandNachAusgleichMs: 10, ausgleichMs: 250, wertung: 'dodge' }]);
});

test('Schwankung weitet Parade und Silber voll, perfektes Ausweichen, Gold und Meister nur halb', () => {
  assert.equal(judgeDefense('parry', 85, 1, 65, 20), 'parry');
  assert.equal(judgeDefense('parry', 86, 1, 65, 20), 'miss');
  assert.equal(isPerfectDodge('dodge', PERFECT_DODGE + 10, 20), true);
  assert.equal(isPerfectDodge('dodge', PERFECT_DODGE + 11, 20), false);
  const zone = { center: 0, meister: 0.01, perfect: 0.04, good: 0.12 };
  assert.equal(judgeTiming(0.019, zone, 0.02), 'meister');
  assert.equal(judgeTiming(0.021, zone, 0.02), 'perfect');
  assert.equal(judgeTiming(0.051, zone, 0.02), 'good');
  assert.equal(judgeTiming(0.139, zone, 0.02), 'good');
  assert.equal(judgeTiming(0.141, zone, 0.02), 'miss');
});

test('Die Gastanzeige läuft stetig vorwärts und zeichnet beide Grenzen jeder Wertungszone symmetrisch', () => {
  for (const center of [0.55, 0.7, 0.85]) for (const perfect of [0.018, 0.045, 0.062]) {
    const zone = { center, perfect, good: 0.13, meister: 0.009 };
    const anzeige = taktAnzeigeZone(zone, 200);
    assert.equal(taktAnzeige(center, zone), center);
    assert.ok(anzeige.meister * 400 >= 2 && anzeige.meister < anzeige.perfect);
    for (const rand of ['perfect', 'good']) {
      assert.ok(Math.abs(center - anzeige[rand] - taktAnzeige(center - zone[rand], zone)) < 1e-10);
      assert.equal(center + anzeige[rand], taktAnzeige(center + zone[rand], zone));
    }
    let vorher = -1;
    for (let i = 0; i <= 1000; i++) {
      const zeitanteil = i / 1000, x = taktAnzeige(zeitanteil, zone);
      assert.ok(x > vorher);
      if (Math.abs(zeitanteil - center) >= Math.min(0.13, 3 * perfect)) assert.equal(x, zeitanteil);
      vorher = x;
    }
  }
});

test('Nur der Online-Gast sieht den gebogenen Takt, die Farbhilfe folgt den gezeichneten Zonen und die Wertung der Uhr', t => {
  const { sc, zeit } = kampf(t);
  setZugang('farbe', 'an');
  sc.phase = 'qte';
  sc.nextBar();
  const b = sc.qte.bar;
  b.zone.center = 0.7;
  const position = 0.755;
  zeit(b.start + b.dur * position);
  let farbhilfeZone, zeigerMitte;
  sc.drawQteCvd = (_g, z) => { farbhilfeZone = z; };
  sc.gfx.fillRect = (x, y, w) => { if (y === 92) zeigerMitte = x + w / 2; };
  for (const [onlineP2, actor] of [[false, 2], [true, 1], [true, 2]]) {
    sc.registry = { get: () => ({ onlineP2 }) };
    sc.combat.actor = actor;
    sc.update();
    const gast = onlineP2 && actor === 2;
    assert.deepEqual(farbhilfeZone, gast ? taktAnzeigeZone(b.zone, 200) : b.zone);
    assert.ok(Math.abs(zeigerMitte - (140 + 200 * (gast ? taktAnzeige(position, b.zone) : position))) < 1e-8);
  }
  assert.equal(judgeTiming(taktAnzeige(position, b.zone), b.zone), 'perfect');
  sc.pressQte(b.start + b.dur * position);
  assert.equal(b.grade, 'good');
});
