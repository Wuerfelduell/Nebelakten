import { worldSource } from './quelltext.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { galerieMerke, galerieProfil, galerieZuruecksetzen, galerieNachtragen, galerieZahlen, galerieGesehen, traumOhneWirkung, TRAEUME_MAX } from '../src/core/Galerie.js';
import { MUSIK, galerieTexte, SZENEN_TITEL, BILDER_KAPITEL, BILDER_SZENEN, BILDER_REISE } from '../src/data/galerie.js';
import { ZWISCHENSZENEN } from '../src/data/zwischenszenen.js';
import { galerieListe, galerieStand, endeBildId, istGalerieAnsicht } from '../src/ui/GalerieUi.js';
import { sceneUrl } from '../src/world/assets.js';

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const en = JSON.parse(read('src/i18n/en/galerie.json'));

test('Freischaltung merkt sich jede Art einmal und gilt über Spielstände hinweg', () => {
  galerieZuruecksetzen();
  assert.equal(galerieMerke('bilder', 'turmuhr'), true);
  assert.equal(galerieMerke('bilder', 'turmuhr'), false);
  galerieMerke('musik', 'titel');
  galerieMerke('szenen', 'k1k2');
  galerieMerke('figuren', 'marlowe', { name: 'Marlowe', role: 'Inspektorin' });
  galerieMerke('traeume', null, { titel: 'Ein Traum', text: 'Nebel über dem Kanal.\n\nTraumklarheit: +10 % Schaden für 15 Min.', tafel: { art: 'pfad' } });
  galerieMerke('traeume', null, { text: 'Nebel über dem Kanal.' }); // gleicher Text ohne Wirkung: kein zweiter Eintrag
  assert.equal(galerieMerke('unbekannt', 'x'), false);
  const p = galerieProfil();
  assert.deepEqual(galerieZahlen(p), { bilder: 1, szenen: 1, traeume: 1, musik: 1, figuren: 1 });
  assert.equal(p.traeume[0].text, 'Nebel über dem Kanal.');
  assert.equal(p.figuren.marlowe.name, 'Marlowe');
  assert.ok(p.neu > 0);
  galerieGesehen();
  assert.equal(galerieProfil().neu, 0);
});

test('Wirkungszeilen fallen aus Träumen heraus, die Liste ist begrenzt', () => {
  assert.equal(traumOhneWirkung('A\n\nAlbtraum: +3 Unruhe.\n\nB'), 'A\n\nB');
  galerieZuruecksetzen();
  for (let i = 0; i < TRAEUME_MAX + 5; i++) galerieMerke('traeume', null, { text: `Traum ${i}` });
  assert.equal(galerieProfil().traeume.length, TRAEUME_MAX);
});

test('Nachtragen aus alten Spielständen (Flags, Kapitel, Enden) ohne Neu-Zeichen', () => {
  galerieZuruecksetzen();
  const save = { flags: ['zw_k1k2', 'kapitel1_done', 'kapitel2_done'], endings: { case_01: 'c1_x', case_04: 'c4_perfect' } };
  assert.equal(galerieNachtragen(save, { endingBild: endeBildId }), true);
  const p = galerieProfil();
  assert.ok(p.szenen.includes('k1k2'));
  for (const b of ['kapitel1_karte', 'kapitel2_karte', 'kapitel3_karte', 'ende:E_ende_fall1', 'ende:E_ende_fall4_gut']) assert.ok(p.bilder.includes(b), b);
  assert.equal(p.neu, 0);
  assert.equal(galerieNachtragen(save, { endingBild: endeBildId }), false);
});

test('Listen: jedes Musik-Manifest-Stück und jede Zwischenszene ist dabei, Bilder gibt es wirklich', () => {
  const ids = new Set(MUSIK.map((m) => m.id));
  assert.equal(ids.size, MUSIK.length, 'keine doppelten Stücke');
  for (const f of fs.readdirSync(new URL('../public/audio/', import.meta.url)).filter((x) => x.startsWith('manifest-musik-'))) {
    for (const id of Object.keys(JSON.parse(read(`public/audio/${f}`)).tracks)) {
      if (id === 'nebelseite') continue; // Seb 07.12.: Dünne Stellen weg, die Nebelseite ist nicht mehr erreichbar
      assert.ok(ids.has(id), `${f}: ${id} fehlt in der Galerie`);
    }
  }
  for (const z of ZWISCHENSZENEN) assert.ok(SZENEN_TITEL[z.id], z.id);
  for (const id of Object.keys({ ...BILDER_KAPITEL, ...BILDER_SZENEN, ...BILDER_REISE })) {
    const url = sceneUrl(id);
    assert.ok(url, id);
    assert.ok(fs.existsSync(new URL(`../public/${url.replace(/^.*?sprites\//, 'sprites/')}`, import.meta.url)), `${id}: Bild fehlt`);
  }
  galerieZuruecksetzen();
  const bilder = galerieListe('bilder', { content: { endings: { c4_perfect: { title: 'Gut', case: 'case_04' } } } });
  const enden = bilder.filter((e) => e.id.startsWith('ende:'));
  assert.ok(enden.length >= 20);
  for (const e of enden) assert.ok(fs.existsSync(new URL(`../public/${e.url.replace(/^.*?sprites\//, 'sprites/')}`, import.meta.url)), `${e.id}: Schlussbild fehlt`);
  assert.equal(enden.find((e) => e.id === 'ende:E_ende_fall4_gut').titel, 'Gut');
  assert.ok(bilder.every((e) => !e.frei));
  galerieMerke('bilder', 'kapitel1_karte');
  assert.equal(galerieStand('bilder').frei, 1);
  assert.equal(galerieListe('szenen').length, ZWISCHENSZENEN.length);
  assert.ok(galerieListe('szenen').every((e) => e.url));
});

test('Figuren: nur mit Porträt, gesperrte als Fragezeichen', () => {
  galerieZuruecksetzen();
  const content = { npcs: { marlowe: { name: 'Marlowe', role: 'Inspektorin' }, niemand_xyz: { name: 'Niemand' } } };
  const l = galerieListe('figuren', { content });
  assert.ok(l.some((e) => e.id === 'marlowe'));
  assert.ok(!l.some((e) => e.id === 'niemand_xyz'));
  galerieMerke('figuren', 'marlowe', { name: 'Marlowe' });
  assert.equal(galerieListe('figuren', { content }).find((e) => e.id === 'marlowe').frei, true);
});

test('Alle Texte stehen im englischen Wörterbuch', () => {
  const fehlt = [...galerieTexte()].filter((s) => !(s in en) && !(`@galerie ${s}` in en)); // „@galerie …“: nur in der Galerie so übersetzt (core/I18n.js)
  assert.deepEqual(fehlt, []);
  for (const k of ['{0} / {1} freigeschaltet', '{0} gefunden', '{0} freigeschaltet']) assert.ok(en[k], k);
});

test('Eingebaut: Hauptmenü (Extras), Gamepad-Raster, Hooks an allen Quellen, Musik über den Director', () => {
  assert.ok(istGalerieAnsicht('galerie') && istGalerieAnsicht('gal_musik') && !istGalerieAnsicht('extras'));
  const tm = read('src/ui/TitleMenu.js');
  assert.match(tm, /item\('galerie', 'Galerie'/);
  assert.match(tm, /galerie: 'extras'/);
  assert.match(tm, /galRasterSchritt\(/);
  assert.match(tm, /galerieAct\(/);
  assert.match(read('src/ui/uiShared.js'), /galerieMerke\('bilder', id\)/);
  assert.match(read('src/ui/UiDialog.js'), /galerieMerke\('figuren'/);
  assert.match(read('src/ui/Ui.js'), /galerieMerke\('bilder', endeBildId\(/);
  assert.match(read('src/ui/Zwischenszene.js'), /galerieMerke\('szenen', szene\.id\)/);
  assert.match(worldSource(), /galerieMerke\('traeume'/);
  assert.match(read('src/core/MusicDirector.js'), /this\.onSpiel\?\.\(id\)/);
  const main = read('src/main.js');
  assert.match(main, /music\.onSpiel = \(id\) => galerieMerke\('musik', id\)/);
  assert.match(main, /titleTrack: ui\.galerieTrack \?\? ui\.titleMusic/);
  assert.match(main, /galerieNachtragen\(state/);
});
