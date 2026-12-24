import test from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from './helpers.js';
import { WAND_SPRITES, DUNSCAR_INNEN } from '../src/data/wandObjekte.js';

// Seb 16.12.: Im Speisewagen standen Fenster auf dem Boden. Wandobjekte gehören an die Wand.
test('Dunscarer Innenräume haben eine zweireihige Rückwand, Fenster hängen daran', async () => {
  const c = await loadContent();
  for (const id of DUNSCAR_INNEN) {
    const m = c.maps[id];
    if (!m) continue;
    assert.match(m.rows[1], /^I+$/, `${id}: Reihe 1 ist Wand`);
    for (const d of m.decor ?? []) {
      if (d.tile[1] === 1) assert.ok(WAND_SPRITES.has(d.sprite), `${id}: ${d.sprite} steht in der Wand`);
    }
  }
  const fenster = c.maps.ds_speisewagen.decor.filter((d) => d.sprite === 'i2_zugvorhang');
  assert.ok(fenster.length >= 2);
  for (const f of fenster) assert.equal(c.maps.ds_speisewagen.rows[f.tile[1]][f.tile[0]], 'I', 'Fenster hängt an der Wand');
});

test('kein Wandobjekt steht frei im Raum', async () => {
  const c = await loadContent();
  const frei = [];
  for (const [id, m] of Object.entries(c.maps)) {
    for (const d of m.decor ?? []) {
      if (!WAND_SPRITES.has(d.sprite) || !d.tile) continue;
      const [x, y] = d.tile;
      const nahe = [0, 1, 2].some((k) => 'I|#'.includes(m.rows[y - k]?.[x] ?? '.'));
      if (!nahe) frei.push(`${id}:${d.sprite}@${x},${y}`);
    }
  }
  // Außenkarten: Spiegel als Marktware, Anschlagbretter auf Pfosten, Namenstafeln als Gedenkpfähle im Moor.
  assert.deepEqual(frei.filter((f) => !/^(altmarkt|nachtmarkt|ns_altmarkt|wx_vergessmoor|wx_flossfriedhof|ns_flossfriedhof):/.test(f)), []);
});

// Seb 24.12. „technisch sauber, aber logisch nicht geprüft“: Mauerblöcke mitten in Briarholter Räumen, Wandkacheln als graue
// Mauerstücke auf dem Boden (Briarholt und Calderwick), Kinderzeichnung an einem Mauerblock.
test('Briarholter Innenräume: keine frei stehenden Mauerblöcke, zweireihige Rückwand, Wandkacheln nur an der Wand', async () => {
  const c = await loadContent();
  const ids = Object.keys(c.maps).filter((id) => /^bh_(buegelraum|kutschenhalle|pavillon|verkaufshalle|speisesaal|aktenraum|labor|mutterhaus|verteilanlage)(__warm)?$/.test(id));
  assert.equal(ids.length, 17);
  const WANDZELLEN = { stille: [31, 37], promenade: [27, 25], kessel: [19], klinik: [14, 23, 9] }; // Heizkörper, Garderobe, Postkartenfuß, Kübel, Dampfauslass, Hebelbank, Ausguss, Pumpe
  for (const id of ids) {
    const m = c.maps[id];
    assert.match(m.rows[1], /^I+$/, `${id}: Rückwand zwei Reihen`);
    for (let y = 2; y < m.rows.length - 1; y++) assert.match(m.rows[y], /^I[^I]+I$/, `${id}: Reihe ${y} ohne Mauerblock`);
    for (const d of m.decor ?? []) {
      const set = d.sprite.match(/^bht_(\w+)_(kalt|warm)$/)?.[1];
      if (!set || d.tile[1] < 2) continue;
      assert.ok(!(WANDZELLEN[set] ?? []).includes(d.frame), `${id}: Wandkachel ${set}/${d.frame} steht auf dem Boden @${d.tile}`);
    }
  }
  const bild = c.maps.bh_speisesaal.decor.find((d) => d.sprite === 'bhp_stillenhaeuser_kinderzeichnung');
  assert.ok(bild?.wand, 'Kinderzeichnung hängt an der Rückwand');
  assert.equal(bild.tile[1], 2);
});

test('Calderwicker Innenräume: Wandmöbel-Zellen hängen in der Wand, nicht auf dem Boden; Pfandhaus ohne Lettern; Zirkel haben einen Tisch', async () => {
  const c = await loadContent();
  for (const id of ['cw_buchbinderei', 'cw_gepaeckhalle', 'cw_pfandhaus', 'cw_sortierhalle', 'cw_kueche', 'cw_archivsaal', 'cw_villa', 'cw_druckkammer']) {
    for (const d of c.maps[id].decor ?? []) {
      if (/^cwt_/.test(d.sprite) && d.depth === 41) assert.equal(c.maps[id].rows[d.tile[1]][d.tile[0]], 'I', `${id}: Wandmöbel ${d.frame} @${d.tile} steht auf dem Boden`);
    }
  }
  assert.equal(c.maps.cw_pfandhaus.tiles, 'cw_amt');
  for (const id of ['treffen_cw_bleisatz', 'treffen_cw_pfandrunde']) assert.ok(c.maps[id].decor.some((d) => d.solid && d.ysort), `${id}: Tisch`);
});
