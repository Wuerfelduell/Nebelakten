import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KERNSZENEN, KS_OHNE, ausschnitt, ohneBilder, folge as folgeBauen, kernszeneFuer, kernszeneNachFlagge, kernszeneBauen, ksAlleTexte, ksAlleIds, KS_FLAG, thronShots } from '../src/data/kernszenen.js';
import { shotDauer } from '../src/ui/Zwischenszene.js';

const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/en/kernszenen.json', import.meta.url)));
const st = (flags) => ({ flags: new Set(flags) });
const bildDa = (kern) => fs.existsSync(new URL(`../public/sprites/ui/scenes/kernszenen/${kern}.png`, import.meta.url));

test('Kernszenen laufen einmal, nur im richtigen Kapitel', () => {
  assert.equal(kernszeneFuer(st([]), { quest: 'k2_akt1' })?.id, 'k2_a1');
  assert.equal(kernszeneFuer(st([KS_FLAG('k2_a1')]), { quest: 'k2_akt1' }), null);
  assert.equal(kernszeneFuer(st(['kapitel2_done']), { quest: 'k2_akt1' }), null);
  assert.equal(kernszeneFuer(st([]), { quest: 'gibtsnicht' }), null);
  assert.equal(kernszeneNachFlagge(st(['k3r_spuren_meldung']))?.id, 'k3_bahnsteig');
  assert.equal(kernszeneNachFlagge(st(['k3r_spuren_meldung', 'auf_starling_gesehen'])), null);
  assert.equal(kernszeneFuer(null, { quest: 'k2_akt1' }), null);
  for (let i = 1; i <= 9; i++) assert.equal(kernszeneFuer(st([]), { quest: `case_0${i}` })?.id, `f${i}`);
  assert.equal(kernszeneFuer(st(['kapitel1_done']), { quest: 'case_09' }), null);
  assert.equal(kernszeneFuer(st(['kapitel1_done']), { quest: 'k1_abreise' })?.id, 'k1_flucht');
  assert.equal(kernszeneFuer(st(['kapitel1_done', 'k2_arrived']), { quest: 'k1_abreise' }), null);
  // Enthüllungen hängen an Schlussfolgerungen, die es wirklich gibt
  assert.equal(kernszeneFuer(st([]), { schluss: 'rook_mole' })?.id, 'e3');
  assert.equal(kernszeneFuer(st([KS_FLAG('e2')]), { schluss: 'vey_motive' }), null);
  const ded = new Set();
  const lies = (pfad) => JSON.parse(fs.readFileSync(new URL(`../src/data/${pfad}`, import.meta.url)));
  for (let i = 1; i <= 9; i++) for (const d of lies(`case_0${i}.json`).deductions) ded.add(d.id);
  for (const d of [...lies('wexmoor.json').case.deductions, ...lies('packs/k3_akte/case.json').deductions]) ded.add(d.id);
  for (const k of KERNSZENEN) for (const s of k.schluss ?? []) assert.ok(ded.has(s), `${k.id}: Schlussfolgerung ${s} gibt es nicht`);
  // Kapitel 2 und 3: Auftakte, Enthüllungen, Bahnsteig, K4
  assert.equal(kernszeneFuer(st([]), { schluss: 'd9_falle' })?.id, 'e10');
  assert.equal(kernszeneFuer(st([]), { schluss: 'dk2_brandt' })?.id, 'k2e_brandt');
  assert.equal(kernszeneFuer(st(['kapitel2_done']), { schluss: 'dk2_brandt' }), null);
  assert.equal(kernszeneFuer(st(['kapitel2_done']), { schluss: 'k3a_33_d' })?.id, 'k3e_vorhauer');
  for (let i = 1; i <= 5; i++) assert.equal(kernszeneFuer(st(['kapitel2_done']), { quest: `k3z_akt${i}` })?.id, `k3z_${i}`);
  assert.equal(kernszeneFuer(st(['kapitel3_done']), { quest: 'k4_aufstieg' })?.id, 'k4_auftakt');
  // Alle Szenen sind jetzt lange Folgen mit 40 Bildern (keine kurzen OT-Folgen mehr)
  // Ausnahmen (Logikprüfung 24.12.): Akt 4 in Wexmoor ist auf Auftakt (1–14) und Verhaftung (15–40) geteilt, KS_OHNE lässt Bilder aus
  const teilweise = { k2_a4: 14, k2_zunder: 26, k2e_warum: 40 - KS_OHNE.pb_k2e_warum.length };
  for (const k of KERNSZENEN) for (const s of k.shots()) if (s.folge) assert.equal(s.folge.bilder.length, teilweise[k.id] ?? 40, k.id);
  // Zunders Verhaftung erst mit dem leeren Kahn, nicht schon zum Auftakt von Akt 4
  assert.equal(kernszeneFuer(st([]), { quest: 'k2_akt4' })?.shots[0].folge.bilder.at(-1).kern, 'pa_k2_wache_14');
  assert.equal(kernszeneNachFlagge(st(['k2_kahn_leer']))?.id, 'k2_zunder');
  assert.equal(kernszeneNachFlagge(st(['k2_kahn_leer', 'k2_zunder_free'])), null);
  for (const s of [...thronShots(true), ...thronShots(false, true)]) assert.equal(s.folge?.bilder.length, 40, 'Thron');
});

test('Lange Folgen: zweistellige Namen und fester Takt aus der Lieferung', async () => {
  const { folge } = await import('../src/data/kernszenen.js');
  const f = folge('ov_x', 40, { takt: Array(40).fill(100) });
  assert.equal(f.bilder[0].kern, 'ov_x_01');
  assert.equal(f.bilder[39].kern, 'ov_x_40');
  assert.equal(f.takt.length, 39);
});

test('Jede Kernszene: Bilder vorhanden, Folgen mit Takt, lesbare Dauer', () => {
  const alle = [...ksAlleIds().map((id) => kernszeneBauen(id).shots), ...KERNSZENEN.flatMap((k) => k.varianten?.() ?? []), thronShots(true), thronShots(false), thronShots(true, true)];
  for (const shots of alle) {
    assert.ok(shots.length >= 1);
    for (const s of shots) {
      if (s.folge) {
        assert.equal(s.folge.bilder.length, s.folge.takt.length + 1, 'Takt je Wechsel');
        for (const b of s.folge.bilder) assert.ok(bildDa(b.kern), `fehlt ${b.kern}`);
      } else if (typeof s.bild?.kern === 'string') assert.ok(bildDa(s.bild.kern), `fehlt ${s.bild.kern}`);
      else assert.ok(s.bild, 'Bild oder Folge');
      assert.ok((s.zeilen ?? []).length <= 3 && ((s.zeilen ?? []).length >= 1 || s.ort), "Zeile oder Ortstitel");
      assert.ok(shotDauer(s) < 16000);
    }
  }
});

test('Alle Kernszenen-Texte stehen im englischen Wörterbuch', () => {
  const fehlt = [...ksAlleTexte()].filter((s) => !(s in en));
  assert.deepEqual(fehlt, []);
});

// Seb 18./19.12.: Enthüllungen mit zwei Schlussfolgerungen verraten nach der ersten nicht die zweite (beide Reihenfolgen)
const mitSchluss = (flags, schluesse) => ({ flags: new Set(flags), conclusions: [...schluesse] });
const texte = (sz) => sz.shots.flatMap((s) => (s.zeilen ?? []).map((z) => z.text)).join(' ');

test('Doppel-Enthüllungen: erst Teil, gemeinsame Szene erst mit beiden Schlüssen', () => {
  const faelle = {
    e5: [['voice_bell', 'veiled_vey'], /Schleier|Vey/, /Glocke|Stimmen der sieben/],
    e7: [['d7_child', 'd7_canal'], /Kanal|Ashgrove|Wasser/, /Kind|Kohlenschacht/],
    e8: [['d8_tea', 'd8_thread'], /Keller/, /Tee/],
    e2: [['lured_by_vey', 'vey_motive'], /zurückholen|bezahlen/, /gelockt/],
    e4: [['felix_thief', 'tower_lair'], /Uhrturm|Gaskanal/, /Felix|Chor/],
    e6: [['thirteenth', 'shadow_man'], /zusammen/, /Lucan|keinen eigenen Schatten/],
  };
  for (const [id, [[a, b], verraetB, verraetA]] of Object.entries(faelle)) {
    for (const [erst, dann, verraetDann] of [[a, b, verraetB], [b, a, verraetA]]) {
      // erster Schluss: nur sein Teil, kürzer als die volle Folge, ohne den anderen Schluss
      const teil = kernszeneFuer(mitSchluss([], [erst]), { schluss: erst });
      assert.equal(teil?.id, `${id}__${erst}`, `${id}: ${erst} zuerst`);
      assert.ok(teil.shots[0].folge.bilder.length < 40);
      assert.equal(teil.shots[0].folge.bilder.length, teil.shots[0].folge.takt.length + 1);
      assert.doesNotMatch(texte(teil), verraetDann, `${id}: ${erst} verrät ${dann}`);
      // derselbe Teil läuft nur einmal
      assert.equal(kernszeneFuer(mitSchluss([KS_FLAG(teil.id)], [erst]), { schluss: erst }), null);
      // zweiter Schluss: die gemeinsame Szene, auch wenn der Teil schon lief
      const voll = kernszeneFuer(mitSchluss([KS_FLAG(teil.id)], [erst, dann]), { schluss: dann });
      assert.equal(voll?.id, id);
      assert.equal(voll.shots[0].folge.bilder.length, 40);
    }
  }
  // Fall 8 aus Sebs Beispiel: Tee mit Schlafwandeln verbunden, vom Keller noch keine Rede
  assert.doesNotMatch(texte(kernszeneFuer(mitSchluss([], ['d8_tea']), { schluss: 'd8_tea' })), /Keller/);
  // Fall 4: die volle Szene verrät nicht die freiwillige dritte Schlussfolgerung (alle zugleich singen lassen)
  assert.doesNotMatch(texte(kernszeneBauen('e4')), /zugleich/);
  // Einzel-Enthüllungen bleiben sofort
  assert.equal(kernszeneFuer(mitSchluss([], ['rook_mole']), { schluss: 'rook_mole' })?.id, 'e3');
});

test('Flucht aus Kettlegate: Untertitel verraten nicht, was das Ende offenlässt', () => {
  const flucht = (flags, schluesse = []) => kernszeneFuer(mitSchluss(['kapitel1_done', ...flags], schluesse), { quest: 'k1_abreise' });
  // falsche Anklage (Vey): kein Starling, keine Marlowe, Bahnsteig mit Marlowe (Bilder 27–40) bleibt weg
  const vey = flucht(['star_fallen', 'c9_wrong']);
  assert.doesNotMatch(texte(vey), /Starling|Marlowe/);
  assert.equal(vey.shots[0].folge.bilder.length, 26);
  // Kit hilft im Ende „Scherben am Himmel“, nicht Marlowe
  const kit = flucht(['star_shattered']);
  assert.match(texte(kit), /Kit/);
  assert.doesNotMatch(texte(kit), /Marlowe/);
  // Starling nur, wenn der Spieler es herausgefunden hat oder Marlowe es ihm gibt
  assert.doesNotMatch(texte(flucht(['star_fallen'])), /Starling/);
  assert.match(texte(flucht(['star_fallen'], ['d9_falle'])), /Starlings/);
  assert.match(texte(flucht(['star_gone', 'marlowe_trusts'])), /Starlings.*Marlowe/);
});

test('Codex PH C1: Lange Lesezeit dehnt den Bildtakt (höchstens ×1,5), das Schlussbild steht nicht mehr sekundenlang allein', async () => {
  const { folgeGedehnt, folgeDauer, zeilenDauer, FOLGE_DEHNUNG_MAX } = await import('../src/ui/Zwischenszene.js');
  const lesen = (s) => 1000 + s.zeilen.reduce((a, l) => a + zeilenDauer(l.text), 0);
  for (const sieg of [true, false]) {
    const thron = thronShots(sieg)[1];
    const neu = folgeGedehnt(thron);
    assert.ok(folgeDauer(neu.folge) > folgeDauer(thron.folge), 'Thron-Folge wird gedehnt');
    assert.ok(lesen(thron) - folgeDauer(neu.folge) < 2000, 'Rest nach der Waage unter 2 s');
    assert.equal(neu.folge.bilder, thron.folge.bilder, 'gleiche Bilder, keine Schleife');
    assert.ok(Math.max(...neu.folge.takt.map((t, i) => t / thron.folge.takt[i])) <= FOLGE_DEHNUNG_MAX + 0.01);
    assert.ok(shotDauer(neu) <= shotDauer(thron) + 1, 'Szene wird nicht länger als die Lesezeit');
  }
  // Kurze Zeile zu langer Folge: bleibt unverändert
  const kurz = thronShots(true)[0];
  assert.equal(folgeGedehnt(kurz), kurz);
});

test('Ausgelassene Bilder: Takt bleibt je Wechsel, Ausschnitte zählen nach Liefernummer', () => {
  const f = ohneBilder(folgeBauen('x', 10, { takt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }), [3, 4]);
  assert.deepEqual(f.bilder.map((b) => b.nr), [1, 2, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(f.takt, [1, 2, 5, 6, 7, 8, 9]);
  const a = ausschnitt(f, 2, 6);
  assert.deepEqual(a.bilder.map((b) => b.nr), [2, 5, 6]);
  assert.deepEqual(a.takt, [2, 5]);
  const w = kernszeneBauen('k2e_warum').shots[0].folge;
  assert.ok(!w.bilder.some((b) => ['pb_k2e_warum_09', 'pb_k2e_warum_12'].includes(b.kern)));
});
