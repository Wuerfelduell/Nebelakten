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
