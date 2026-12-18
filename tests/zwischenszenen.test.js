import { worldSource } from './quelltext.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ZWISCHENSZENEN, zwischenszeneFuer, zwischenszeneBauen, zwAlleTexte, zwLage, ZW_FLAG } from '../src/data/zwischenszenen.js';
import { shotDauer, zeilenDauer } from '../src/ui/Zwischenszene.js';

const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/en/zwischenszenen.json', import.meta.url)));
const st = (flags, extra = {}) => ({ flags: new Set(flags), hasP2: () => !!extra.koop, rivalen: extra.rivalen ?? {} });

test('Szenen laufen nur auf der richtigen Strecke im richtigen Kapitel', () => {
  assert.equal(zwischenszeneFuer(st(['kapitel1_done']), 'kettlegate', 'wexmoor')?.id, 'k1k2');
  assert.equal(zwischenszeneFuer(st([]), 'kettlegate', 'wexmoor'), null); // Kapitel 1 nicht fertig
  assert.equal(zwischenszeneFuer(st(['kapitel1_done', 'kapitel2_done']), 'kettlegate', 'wexmoor'), null); // Heimkehr später
  assert.equal(zwischenszeneFuer(st(['kapitel1_done', ZW_FLAG('k1k2')]), 'kettlegate', 'wexmoor'), null); // schon gesehen
  assert.equal(zwischenszeneFuer(st(['kapitel1_done', 'kapitel2_done']), 'wexmoor', 'dunscar')?.id, 'k2k3');
  assert.equal(zwischenszeneFuer(st(['kapitel1_done', 'kapitel2_done', 'kapitel3_done', 'auf_verbrannt', 'k4_arrived']), 'himmel', 'calderwick')?.id, 'sturz');
  assert.equal(zwischenszeneFuer(st(['kapitel3_done', 'auf_verbrannt']), 'dunscar', 'calderwick'), null); // Pendelzug (alte Stände)
  // Ende von Kapitel 3: Der Sturz beginnt am Endbahnhof von Dunscar (neue Stürze tragen k3_ende_karte), einmal
  assert.equal(zwischenszeneFuer(st(['kapitel3_done', 'auf_verbrannt', 'k4_arrived', 'k3_ende_karte']), 'dunscar', 'calderwick')?.id, 'sturz');
  assert.equal(zwischenszeneFuer(st(['kapitel3_done', 'auf_verbrannt', 'k4_arrived', 'k3_ende_karte', ZW_FLAG('sturz')]), 'dunscar', 'calderwick'), null);
  assert.equal(zwischenszeneFuer(st(['kapitel4_done']), 'calderwick', 'briarholt')?.id, 'k4k5');
  assert.equal(zwischenszeneFuer(st(['kapitel4_done', 'kapitel5_done', 'kapitel6_done', 'k6_thron']), 'himmel', 'calderwick')?.id, 'thron');
  assert.equal(zwischenszeneFuer(st(['kapitel4_done', 'kapitel5_done']), 'himmel', 'calderwick'), null); // zweiter Zug nach unten vor dem Thron
  assert.equal(zwischenszeneFuer(st(['kapitel6_done']), 'briarholt', 'varrowmouth')?.id, 'k6k7');
  assert.equal(zwischenszeneFuer(st(['kapitel6_done', 'kapitel7_done']), 'briarholt', 'varrowmouth'), null);
  assert.equal(zwischenszeneFuer(st(['kapitel1_done']), 'kettlegate', 'kettlegate'), null);
  assert.equal(zwischenszeneFuer(null, 'kettlegate', 'wexmoor'), null);
});

test('Zeilen folgen den Entscheidungen', () => {
  const text = (sz) => sz.shots.flatMap((s) => s.zeilen.map((z) => z.text)).join(' ');
  assert.match(text(zwischenszeneFuer(st(['kapitel1_done', 'marlowe_trusts']), 'kettlegate', 'wexmoor')), /Price/);
  assert.match(text(zwischenszeneFuer(st(['kapitel1_done', 'c9_wrong']), 'kettlegate', 'wexmoor')), /Miriam Vey/);
  assert.match(text(zwischenszeneFuer(st(['kapitel1_done', 'k2_reise_briefe']), 'kettlegate', 'wexmoor')), /Starling/);
  const rein = zwischenszeneFuer(st(['kapitel2_done', 'k2_end_rein']), 'wexmoor', 'dunscar');
  assert.equal(rein.shots[0].zeilen[0].wer, 'Hale');
  assert.equal(zwischenszeneFuer(st(['kapitel2_done', 'k2_end_meer']), 'wexmoor', 'dunscar').shots[0].zeilen[0].wer, 'Kit');
  // Koop: Spieler 2 spricht mit
  const koop = zwischenszeneFuer(st(['kapitel1_done'], { koop: true }), 'kettlegate', 'wexmoor');
  assert.ok(koop.shots.some((s) => s.zeilen.some((z) => z.p === 2)));
  assert.ok(!zwischenszeneFuer(st(['kapitel1_done']), 'kettlegate', 'wexmoor').shots.some((s) => s.zeilen.some((z) => z.p === 2)));
});

test('Rivale spricht nur, wenn man ihn getroffen hat und er noch da ist', () => {
  const r = (status, getroffen = true) => ({ p1: { pid: 'laterne', status, getroffen } });
  const zeilen = (rivalen, koop = false) => zwischenszeneFuer(st(['kapitel2_done'], { rivalen, koop }), 'wexmoor', 'dunscar').shots[1].zeilen;
  assert.equal(zeilen(r('rivale'))[0].wer, 'Corvin Ashby');
  assert.ok(zeilen(r('rivale'))[0].rival && zeilen(r('rivale'))[0].name);
  assert.match(zeilen(r('verbuendet'))[0].text, /Wagen hinter dir/);
  assert.equal(zeilen(r('rivale', false))[0].wer, 'Bergmann');
  assert.equal(zeilen(r('erledigt'))[0].wer, 'Bergmann');
  // Koop: der Rivale von Spieler 2 spricht auch (eigener Name)
  const beide = zeilen({ p1: { pid: 'laterne', status: 'rivale', getroffen: true }, p2: { pid: 'laterne', status: 'verbuendet', getroffen: true } }, true);
  assert.deepEqual(beide.filter((z) => z.rival).map((z) => z.wer), ['Corvin Ashby', 'Ada Vellacott']);
  assert.equal(zwLage(st([], { rivalen: { p2: { pid: 'laterne', status: 'rivale', getroffen: true } } })).rivalen.length, 0); // ohne Koop kein P2-Rivale
});

test('Jede Szene hat Einstellungen mit Bild oder Fahrt und lesbaren Dauern', () => {
  for (const z of ZWISCHENSZENEN) {
    const sz = zwischenszeneBauen(st([]), z.id);
    assert.ok(sz.shots.length >= 2, z.id);
    for (const s of sz.shots) {
      assert.ok(s.bild || s.welt || s.folge, `${z.id}: Bild, Fahrt oder Bildfolge`);
      if (s.welt) assert.ok(s.bild, `${z.id}: Fahrt mit Rückfall-Bild (Online-Gast)`);
      assert.ok(s.zeilen.length >= 1 && s.zeilen.length <= 3, `${z.id}: ein bis drei Zeilen`);
      assert.ok(shotDauer(s) < 16000, `${z.id}: Einstellung nicht zu lang`);
    }
  }
  assert.ok(zeilenDauer('kurz') >= 2600 && zeilenDauer('x'.repeat(500)) <= 7000);
  assert.equal(zwischenszeneBauen(st([]), 'gibtsnicht'), null);
});

test('Alle Texte stehen im englischen Wörterbuch', () => {
  const fehlt = [...zwAlleTexte()].filter((s) => !(s in en));
  assert.deepEqual(fehlt, []);
  for (const [de, e] of Object.entries(en)) assert.ok(e && e !== '' && (de.startsWith('„') ? e.startsWith('“') : true), de);
});

test('Szene ist eingebaut: Reise, Tasten, Gamepad, Testmodus', () => {
  const welt = worldSource();
  assert.match(welt, /zwischenszeneFuer\(/);
  assert.match(welt, /flags\.add\(ZW_FLAG\(reiseszene\)\)/);
  const ui = fs.readFileSync(new URL('../src/ui/Ui.js', import.meta.url), 'utf8');
  assert.match(ui, /this\.modal === 'zwischenszene'\) handled = zwKey/);
  assert.match(fs.readFileSync(new URL('../src/ui/MenuPad.js', import.meta.url), 'utf8'), /'zwischenszene'/);
  assert.match(fs.readFileSync(new URL('../src/ui/TestUi.js', import.meta.url), 'utf8'), /data-zw/);
});
