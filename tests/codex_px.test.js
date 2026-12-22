import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { ANIM_SHEETS, REGION_SHEETS, SHEETS } from '../src/world/assets.js';
import { KG_MAERKTE_PLAN } from '../src/data/kettlegateMaerkte.js';
import { DS_KULISSE } from '../src/data/dunscarKulisseDaten.js';

const sprite = file => readFileSync(new URL('../public/sprites/' + file, import.meta.url));

// Die PNG-Zeilenfilter arbeiten kanalweise. Für RGBA8 genügt daher jedes vierte Byte.
function alphaRows(file, width, height) {
  const png = sprite(file);
  assert.equal(png.readUInt32BE(16), width, file);
  assert.equal(png.readUInt32BE(20), height, file);
  assert.deepEqual([...png.subarray(24, 29)], [8, 6, 0, 0, 0], file + ' (RGBA8, nicht verschachtelt)');
  const chunks = [];
  for (let pos = 8; pos < png.length;) {
    const end = pos + 8 + png.readUInt32BE(pos);
    if (png.toString('ascii', pos + 4, pos + 8) === 'IDAT') chunks.push(png.subarray(pos + 8, end));
    pos = end + 4;
  }
  const raw = inflateSync(Buffer.concat(chunks));
  assert.equal(raw.length, height * (1 + width * 4), file);
  const rows = [];
  for (let y = 0; y < height; y++) {
    const offset = y * (1 + width * 4);
    const filter = raw[offset];
    assert.ok(filter <= 4, file + ' (PNG-Filter)');
    const row = new Uint8Array(width);
    for (let x = 0; x < width; x++) {
      const left = row[x - 1] ?? 0;
      const up = rows[y - 1]?.[x] ?? 0;
      const corner = rows[y - 1]?.[x - 1] ?? 0;
      const predictors = [0, left, up, (left + up) >> 1, paeth(left, up, corner)];
      row[x] = raw[offset + 4 * (x + 1)] + predictors[filter];
    }
    rows.push(row);
  }
  return rows;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
  return da <= db && da <= dc ? a : db <= dc ? b : c;
}

function checkCell(key, rows, x, y, width, height, baseline) {
  let bottom = -1;
  for (let dy = 0; dy < height; dy++) {
    for (let dx = 0; dx < width; dx++) {
      const alpha = rows[y + dy][x + dx];
      assert.ok(alpha === 0 || alpha === 255, `${key} (${dx}, ${dy}) hat Alpha ${alpha}`);
      if (alpha) bottom = dy;
    }
  }
  assert.equal(bottom, baseline, key + ' Fußlinie');
}

test('PX – Zeitungsständer am Altmarkt behält Schlüssel, Raster und hartes Alpha', () => {
  const key = 'kgm_zeitungsstaender';
  assert.ok(KG_MAERKTE_PLAN.altmarkt.some(([id]) => id === key));
  assert.deepEqual(ANIM_SHEETS[key], ['props/kgm_zeitungsstaender.png', 16, 32]);
  checkCell(key, alphaRows(ANIM_SHEETS[key][0], 16, 32), 0, 0, 16, 32, 30);
});

test('PX – alle vier Rohlinge behalten Schlüssel, Region und hartes Alpha', () => {
  assert.deepEqual(REGION_SHEETS.dsp_kalkmarkt, ['manifestDunscar1', 'ds_kalkmarkt']);
  const sheet = JSON.parse(sprite('manifest-dunscar1.json')).assets.find(a => a.id === 'ds_kalkmarkt');
  assert.equal(SHEETS.dsp_kalkmarkt, sheet.file);
  const rows = alphaRows(sheet.file, 256, 128);
  for (const [shape, x, y] of [['round', 64, 0], ['pointed', 128, 0], ['square', 192, 0], ['cross', 0, 64]]) {
    const region = 'blank_gravestone_' + shape;
    const key = 'dsp_kalkmarkt_' + region;
    assert.ok(DS_KULISSE.ds_kalkmarkt.props.some(([id]) => id === key), key);
    assert.deepEqual(sheet.regions[region], { x, y, width: 64, height: 64 }, key);
    checkCell(key, rows, x, y, 64, 64, 60);
  }
});
