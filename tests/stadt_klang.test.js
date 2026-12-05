// Stadtklang (data/stadtKlang.js, manifest-sfx6.json): Umgebung je Stadt, Ort, Tageszeit und Wetter, Schritt-Untergründe. Nur Klang, keine Mechanik.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { isOutdoorMap } from '../src/world/assets.js';
import { ambienceFor, weatherLoop, randomSoundsFor, footstepSound } from '../src/core/sounds.js';
import { STADT_KLANG_STAEDTE, stadtAmbience, wetterHoerbar } from '../src/data/stadtKlang.js';

const content = loadContent();
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const manifests = ['sfx', 'sfx2', 'sfx3', 'sfx4', 'sfx5', 'sfx6'].map((k) => JSON.parse(read(`public/audio/manifest-${k}.json`)));
const sfx6 = manifests[5];
const entry = (id) => manifests.map((m) => m.sounds[id] && m).filter(Boolean).pop();
const playable = (id) => {
  const m = entry(id);
  if (!m) return false;
  const s = m.sounds[id];
  return m.formats.every((f) => existsSync(new URL(`../public/${m.base}${s.variants > 1 ? `${id}_1` : id}.${f}`, import.meta.url)));
};
const cityOf = (id) => content.maps[id].city ?? 'kettlegate';
const STADT_KARTEN = Object.keys(content.maps).filter((id) => STADT_KLANG_STAEDTE.includes(cityOf(id)));
const WETTER = [null, 'klar', 'regen', 'sturm', 'frost', 'nebel'];

test('sfx6: jede Id hat ogg und mp3, wird in main.js geladen und irgendwo zugeordnet', () => {
  assert.match(read('src/main.js'), /'sfx6'/);
  const used = read('src/data/stadtKlang.js') + read('src/core/sounds.js');
  for (const [id, s] of Object.entries(sfx6.sounds)) {
    for (let v = 1; v <= (s.variants ?? 1); v++) for (const f of sfx6.formats) {
      assert.ok(existsSync(new URL(`../public/audio/sfx/${s.variants > 1 ? `${id}_${v}` : id}.${f}`, import.meta.url)), `${id} ${v} ${f}`);
    }
    assert.match(used, new RegExp(`'${id}'`), `${id} wird nirgends gespielt`);
    assert.ok(s.volume > 0 && s.volume <= 0.4, `${id} Lautstärke`);
  }
  // keine Id doppelt in älteren Paketen (sonst überschreibt sfx6 still)
  for (const m of manifests.slice(0, 5)) for (const id of Object.keys(sfx6.sounds)) assert.ok(!m.sounds[id], `${id} schon in ${m.batch}`);
});

test('Dunscar-Notenklänge (ds_klaenge_welt) laufen jetzt als Effekte', () => {
  const welt = JSON.parse(read('public/audio/musik/ds_klaenge_welt.json')).stuecke;
  for (const id of ['ds_zug_pfiff_fern', 'ds_zug_bremse', 'ds_schalter_klingel', 'ds_kalkstaub', 'ds_klopfen_fern', 'ds_walze_start', 'ds_geruest_wind', 'ds_stimmen_murmeln', 'ds_phonograph']) {
    assert.ok(welt[id], id);
    assert.ok(sfx6.sounds[id], id);
    assert.equal(!!sfx6.sounds[id].loop, !!welt[id].loop, `${id}: Schleife wie in der Partitur`);
  }
});

test('alle zurückgegebenen Klänge sind spielbar (jede Stadtkarte, Tag/Nacht, jedes Wetter)', () => {
  for (const id of STADT_KARTEN) {
    const map = content.maps[id];
    const outdoor = isOutdoorMap(map);
    const city = cityOf(id);
    for (const night of [false, true]) {
      const amb = ambienceFor(id, map, { night, city });
      if (amb) assert.ok(playable(amb), `${id}: ${amb}`);
      for (const wetter of WETTER) {
        const w = weatherLoop({ mapId: id, outdoor, wetter, ambience: amb });
        if (w) { assert.ok(playable(w), `${id}: ${w}`); assert.notEqual(w, amb, `${id}: Wetter und Ort dieselbe Schleife`); }
        for (const r of randomSoundsFor(id, map, { night, wetter, city, outdoor })) assert.ok(playable(r.id), `${id}: ${r.id}`);
      }
    }
  }
});

test('jede Außenkarte der fünf Städte klingt (Tag und Nacht), Straßen wechseln mit der Tageszeit', () => {
  for (const id of STADT_KARTEN.filter((m) => isOutdoorMap(content.maps[m]) && !m.startsWith('o3_'))) { // Pfadviertel haben eigene Musik und Bosse
    for (const night of [false, true]) assert.ok(ambienceFor(id, content.maps[id], { night, city: cityOf(id) }), `${id} ${night ? 'nachts' : 'tags'} stumm`);
  }
  for (const [id, tag, nacht] of [['altmarkt', 'kg_gassen_tag', 'kg_gassen_nacht'], ['wx_oberstadt', 'wx_ufer_tag', 'wx_ufer_nacht'],
    ['ds_kalkmarkt', 'ds_stimmen_murmeln', 'ds_geruest_wind'], ['cw_gleisfuss', 'cw_terrassen_tag', 'cw_terrassen_nacht']]) {
    assert.equal(ambienceFor(id, content.maps[id], { night: false, city: cityOf(id) }), tag);
    assert.equal(ambienceFor(id, content.maps[id], { night: true, city: cityOf(id) }), nacht);
  }
  assert.equal(ambienceFor('bh_kutschenhof__warm', content.maps.bh_kutschenhof__warm, { city: 'briarholt' }), 'bh_warm_draussen');
  assert.equal(ambienceFor('bh_kutschenhof', content.maps.bh_kutschenhof, { city: 'briarholt' }), 'atmo_frost'); // kalt bleibt kalt
});

test('Schenken: tags gedämpft, abends voll; draußen davor abends Schenkenlärm', () => {
  for (const id of ['tavern', 'wx_glocke', 'ds_gasthaus', 'ds_teesaal']) {
    assert.equal(ambienceFor(id, content.maps[id], { night: true, city: cityOf(id) }), 'taverne_abend', id);
    assert.notEqual(ambienceFor(id, content.maps[id], { night: false, city: cityOf(id) }), 'taverne_abend', id);
  }
  assert.equal(ambienceFor('ds_teesaal', content.maps.ds_teesaal, { night: false, city: 'dunscar' }), 'ds_phonograph');
  const ids = (m, night) => randomSoundsFor(m, content.maps[m], { night, city: cityOf(m), outdoor: true }).map((r) => r.id);
  for (const m of ['altmarkt', 'wx_altstadt', 'ds_arbeiterbogen']) {
    assert.ok(ids(m, true).includes('schenke_laerm'), m);
    assert.ok(!ids(m, false).includes('schenke_laerm'), m);
  }
  assert.ok(ids('altmarkt', false).includes('hufe_vorbei'));
  assert.ok(ids('ds_endbahnhof', false).includes('ds_zug_pfiff_fern'));
  assert.ok(ids('cw_quittungsmarkt', true).includes('turmuhr_schlag'));
});

test('Wetter: drinnen Regen auf dem Dach, Sturm draußen eigen, unter der Erde still, Nebelwind nie doppelt', () => {
  assert.equal(weatherLoop({ mapId: 'haus_morrow', outdoor: false, wetter: 'regen' }), 'regen_dach');
  assert.equal(weatherLoop({ mapId: 'tavern', outdoor: false, wetter: 'sturm' }), 'sturm_drinnen');
  assert.equal(weatherLoop({ mapId: 'tavern', outdoor: false, wetter: 'klar' }), null);
  assert.equal(weatherLoop({ mapId: 'katakomben', outdoor: false, wetter: 'regen' }), null);
  assert.equal(weatherLoop({ mapId: 'treffen_waage', outdoor: false, wetter: 'sturm' }), null);
  assert.equal(weatherLoop({ mapId: 'altmarkt', outdoor: true, wetter: 'regen' }), 'atmo_regen'); // wie bisher
  assert.equal(weatherLoop({ mapId: 'altmarkt', outdoor: true, wetter: 'sturm' }), 'atmo_sturm');
  assert.equal(weatherLoop({ mapId: 'ankerhof', outdoor: true, wetter: 'nebel', ambience: 'kg_gassen_tag' }), 'atmo_wind_nebel');
  assert.equal(weatherLoop({ mapId: 'ebba', outdoor: true, wetter: 'nebel', ambience: 'atmo_wind_nebel' }), null);
  assert.equal(weatherLoop({ mapId: 'altmarkt', outdoor: true, wetter: 'regen', fest: 'laternennacht' }), 'fest_menge'); // Fest geht vor
  assert.equal(wetterHoerbar('cw_nullfundament'), false);
  const r = (m, wetter, outdoor) => randomSoundsFor(m, content.maps[m], { wetter, city: cityOf(m), outdoor }).map((x) => x.id);
  assert.ok(r('cw_gleisfuss', 'sturm', true).includes('donner_fern'));
  assert.ok(r('haus_morrow', 'regen', false).includes('tropfen_rinne'));
  assert.ok(!r('katakomben', 'sturm', false).includes('donner_fern'));
});

test('Schritte: nass bei Regen, Reif bei Frost und in Briarholts Kälte, Fliesen in Hallen, Varrowmouth unverändert', () => {
  assert.equal(footstepSound('', '.', { outdoor: true }), 'schritt_pflaster');
  assert.equal(footstepSound('', '.', { outdoor: true, wetter: 'regen' }), 'schritt_nass');
  assert.equal(footstepSound('cw_terrasse', '.', { outdoor: true, wetter: 'sturm' }), 'schritt_nass');
  assert.equal(footstepSound('ds_stadt', '.', { outdoor: true, wetter: 'regen' }), 'schritt_schlick');
  assert.equal(footstepSound('', '.', { outdoor: false, wetter: 'regen' }), 'schritt_pflaster'); // drinnen trocken
  assert.equal(footstepSound('', '.', { outdoor: true, wetter: 'frost' }), 'schritt_reif');
  assert.equal(footstepSound('bh_promenade_kalt', '.', { outdoor: true }), 'schritt_reif');
  assert.equal(footstepSound('bh_promenade_warm', '.', { outdoor: true }), 'schritt_pflaster');
  assert.equal(footstepSound('cw_archivsaal', '.', { outdoor: false }), 'schritt_fliese');
  assert.equal(footstepSound('bh_stille_kalt', 's', { outdoor: false }), 'schritt_fliese');
  assert.equal(footstepSound('b_interieur', 'w', { outdoor: false }), 'schritt_holz');
  assert.equal(footstepSound('', 'g', { outdoor: true, wetter: 'regen' }), 'schritt_gras');
  assert.equal(footstepSound('vm_hafen', '=', { outdoor: true, wetter: 'regen', mapId: 'vm_zollhafen' }), 'vm_schritt_steg');
  for (const id of ['schritt_nass', 'schritt_reif', 'schritt_fliese']) assert.ok(playable(id), id);
});

test('Stadtklang ändert keine Mechanik: das Modul liest und schreibt keinen Spielstand', () => {
  const src = read('src/data/stadtKlang.js');
  assert.doesNotMatch(src, /\bstate\b|flags\.|import /);
  assert.equal(stadtAmbience('vm_zollhafen'), null); // Varrowmouth bleibt bei den Gezeiten
});
