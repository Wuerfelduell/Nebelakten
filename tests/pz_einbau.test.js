import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { PZ_SPRITES } from '../src/data/pzMoebel.js';
import { CW_MAP_THEMES } from '../src/world/assets.js';

const content = await loadContent();
const hat = (id, sprite) => (content.maps[id].decor ?? []).some((d) => d.sprite === sprite);

test('PZ: jedes eingetragene Möbel hat sein Bild', () => {
  for (const key of Object.keys(PZ_SPRITES)) assert.ok(existsSync(new URL(`../public/sprites/props/${key}.png`, import.meta.url)), key);
});

test('PZ: kein Bett mehr im Schankraum, Treppe zu den Zimmern, Schlafen bleibt', () => {
  const room = content.maps.tavern.interactables.find((i) => i.id === 'room');
  assert.equal(room.kind, 'rest');
  assert.equal(room.sprite, undefined);
  assert.ok(hat('tavern', 'pz_treppe_zimmer_kg'));
  assert.ok(!hat('ds_gasthaus', 'dspi_speisewagen_bunk'));
  assert.ok(hat('ds_gasthaus', 'pz_treppe_zimmer_kg'));
  assert.equal(content.maps.ds_gasthaus.interactables.find((i) => i.id === 'dsg_bett').kind, 'rest');
});

test('PZ: Räume haben, wofür sie da sind', () => {
  assert.ok(hat('theater', 'pz_buehne_mitte') && hat('theater', 'pz_vorhang_links') && hat('theater', 'pz_vorhang_rechts'));
  assert.ok(!hat('haus_morrow', 'd_wohnung_bathtub') && hat('haus_morrow', 'pz_schreibpult_morrow'));
  assert.ok(hat('treffen_namensgilde', 'pz_namensregister') && hat('treffen_namensgilde', 'pz_gilde_pult'));
  assert.ok(!hat('cw_villa', 'cwp_witwenterrasse_picknicktisch') && !hat('cw_villa', 'cwp_buchbinderei_bett') && hat('cw_villa', 'pz_cw_direktorentisch'));
  assert.ok(!hat('cw_sortierhalle', 'cwp_roehrenhof_sichtfenster'));
  assert.equal(content.maps.cw_sortierhalle.decor.find((d) => d.sprite === 'pz_cw_sichtfenster_flach').tile[1], 0, 'Fenster hängt in der Wand');
  assert.ok(hat('bh_kutschenhalle', 'pz_bh_kutsche'));
  for (const s of ['o_kreide_props_telescope', 'dspi_pruefhaus_wax_cylinder_shelving', 'dspi_pruefhaus_acoustic_horn']) assert.ok(!hat('treffen_stellwerk', s), s);
  assert.equal(content.maps.cw_buchbinderei.tiles, 'cw_werkstatt');
  assert.equal(CW_MAP_THEMES.cw_buchbinderei, 'cw_werkstatt');
});

test('PZ: neue Möbel stehen auf Boden, nicht in der Wand (außer dem Wandfenster)', () => {
  for (const m of Object.values(content.maps)) for (const d of m.decor ?? []) {
    if (d.kulisse !== 'pz' || d.sprite === 'pz_cw_sichtfenster_flach') continue;
    const [x, y] = d.tile;
    assert.ok(!'I#|E'.includes(m.rows[y][x]), `${m.id}: ${d.sprite} @${x},${y}`);
  }
});
