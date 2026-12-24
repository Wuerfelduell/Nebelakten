import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import {
  ANIM_SHEETS, CHARACTER_SHEETS, KGL_FILES, KGL_STAENDE, PROP_ANIMS, PROP_CELLS, REGION_SHEETS, SHEETS,
} from '../src/world/assets.js';

const load = file => readFileSync(new URL('../public/sprites/' + file, import.meta.url));
const cache = new Map();

// PNG-Zeilen ohne zusätzliche npm-Abhängigkeit entfiltern. Der Alphakanal
// kommt bei RGBA aus dem Pixel, bei Palettenbildern aus dem tRNS-Block.
function png(file) {
  if (cache.has(file)) return cache.get(file);
  const bytes = load(file);
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  const depth = bytes[24], type = bytes[25];
  assert.ok((type === 6 && depth === 8) || (type === 3 && [1, 2, 4, 8].includes(depth)), file);
  assert.equal(bytes[28], 0, file);
  const parts = [];
  let transparency;
  for (let i = 8; i < bytes.length;) {
    const size = bytes.readUInt32BE(i), name = bytes.toString('ascii', i + 4, i + 8);
    const data = bytes.subarray(i + 8, i + 8 + size);
    if (name === 'IDAT') parts.push(data);
    if (name === 'tRNS') transparency = data;
    i += size + 12;
  }
  const stride = type === 6 ? 4 : 1;
  const length = Math.ceil(width * stride * depth / 8);
  const raw = inflateSync(Buffer.concat(parts));
  assert.equal(raw.length, (length + 1) * height, file);
  const alpha = new Uint8Array(width * height);
  let prev = Buffer.alloc(length);
  for (let y = 0; y < height; y++) {
    const start = y * (length + 1), filter = raw[start];
    const row = raw.subarray(start + 1, start + 1 + length);
    assert.ok(filter <= 4, file);
    for (let i = 0; filter && i < length; i++) {
      const a = row[i - stride] ?? 0, b = prev[i], c = prev[i - stride] ?? 0;
      const da = Math.abs(b - c), db = Math.abs(a - c), dc = Math.abs(a + b - 2 * c);
      const paeth = da <= db && da <= dc ? a : db <= dc ? b : c;
      row[i] += filter === 1 ? a : filter === 2 ? b : filter === 3 ? (a + b) >> 1 : paeth;
    }
    for (let x = 0; x < width; x++) {
      const bit = x * depth;
      const index = (row[bit >> 3] >> (8 - depth - bit % 8)) & ((1 << depth) - 1);
      alpha[y * width + x] = type === 6 ? row[x * 4 + 3] : transparency?.[index] ?? 255;
    }
    prev = row;
  }
  assert.ok(alpha.every(a => a === 0 || a === 255), file + ' enthält Teiltransparenz');
  const result = { width, height, alpha };
  cache.set(file, result);
  return result;
}

const benches = new Set(['d_uhrturm_bench', 'wx2_bahn_bank', 'dsp_endbahnhof_waiting_bench',
  'i2_speisewagen_polsterbank', 'i2_speisewagen_polsterbank2']);
function check(key, file, [x, y, w, h]) {
  const { width, height, alpha } = png(file);
  assert.ok(x >= 0 && x + w <= width && y >= 0 && y + h <= height, key);
  let first = h, last = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!alpha[(y + j) * width + x + i]) continue;
    first = Math.min(first, j);
    last = j;
    if (benches.has(key)) assert.ok(i && j && i < w - 1 && j < h - 1, key + ' hat Randpixel');
  }
  assert.ok(last >= 0, key + ' ist leer');
  if (key.startsWith('npc_')) {
    assert.equal(last, 30, key + ' Fußlinie');
    assert.ok(first === 1 || first === 2, key + ' Höhe');
  }
}

test('PV – feste Ausschnitte und freigestellte Bänke', () => {
  const cells = {
    market_stall_0: ['altmarktTiles', 48, 48, 32, 32],
    market_stall_1: ['altmarktTiles', 80, 48, 32, 32],
    market_stall_2: ['altmarktTiles', 112, 48, 32, 32],
    market_stall_3: ['altmarktTiles', 144, 48, 32, 32],
    fruit_cart: ['altmarktProps', 96, 0, 32, 16],
    wx2_bahn_bank: ['c_bahnhof_wx', 0, 64, 32, 16],
    wx2_bahn_kiosk: ['c_bahnhof_wx', 64, 64, 32, 32],
    i2_speisewagen_polsterbank: ['i2_speisewagen', 0, 0, 32, 32],
    i2_speisewagen_polsterbank2: ['i2_speisewagen', 32, 0, 32, 32],
    i2_speisewagen_gepaecknetz: ['i2_speisewagen', 96, 0, 32, 32],
  };
  for (const [key, [sheet, ...box]] of Object.entries(cells)) {
    assert.deepEqual(PROP_CELLS[key], [sheet, ...box], key);
    check(key, SHEETS[sheet], box);
  }
  const regions = [
    ['d_uhrturm', 'stadt', 'bench', [96, 48, 32, 16]],
    ['r_bahnhof', 'wexmoor2', 'gueterwagen', [192, 0, 48, 32]],
    ['r_bahnhof', 'wexmoor2', 'waerterhuette', [160, 32, 32, 32]],
    ['dsp_endbahnhof', 'dunscar1', 'waiting_bench', [64, 0, 64, 64]],
  ];
  for (const [sheet, manifest, name, box] of regions) {
    const key = sheet + '_' + name;
    const [source, id] = REGION_SHEETS[sheet];
    assert.equal(source.toLowerCase(), 'manifest' + manifest);
    const entry = JSON.parse(load('manifest-' + manifest + '.json')).assets.find(a => a.id === id);
    assert.equal(entry.file, SHEETS[sheet], key);
    const frames = entry.regions;
    const r = Array.isArray(frames) ? frames.find(a => a.name === name) : frames[name];
    assert.deepEqual([r.x, r.y, r.width, r.height], box, key);
    check(key, entry.file, box);
  }
});

test('PV – Waren, Standphasen, Lok und Zugvorhang', () => {
  for (const key of ['kgm_fischstand', 'kgm_gewuerzstand', 'kgm_kaesestand', 'kgm_gefluegel', 'kgm_blumenkarren']) {
    const [file, w, h] = ANIM_SHEETS[key];
    assert.deepEqual([w, h], [32, key === 'kgm_blumenkarren' ? 24 : 32], key);
    assert.deepEqual([png(file).width, png(file).height], [w, h], key);
    check(key, file, [0, 0, w, h]);
  }
  for (const [key, y, w, count] of [['kgl_kastanien', 0, 48, 2], ['kgl_zeitung', 32, 32, 1], ['kgl_oel', 224, 48, 1]]) {
    assert.deepEqual(KGL_STAENDE[key].slice(0, 5), [0, y, w, 32, count], key);
    for (let i = 0; i < count; i++) check(key + '_' + i, KGL_FILES.kgl_staende, [i * w, y, w, 32]);
  }
  for (const [key, y, w, h, count] of [['wx_lok', 0, 96, 56, 2], ['i2_zugvorhang', 480, 32, 32, 4]]) {
    const [sheet, frames] = PROP_ANIMS[key];
    assert.equal(frames.length, count, key);
    frames.forEach((box, i) => {
      assert.deepEqual(box, [i * w, y, w, h], key);
      check(key + '_' + i, SHEETS[sheet], box);
    });
  }
});

test('PV – Kalkmarkt, vier Richtungen mit je vier vollständigen 16×32-Phasen', () => {
  // Seb 22.12.: Marktaufsicht (ds_einwohner_4), Träger und Pelham bleiben im alten Blatt.
  for (const id of ['ds_waffenhaendlerin', 'ds_kleiderhaendlerin', 'ds_kraeuterfrau', 'nba_prediger_geber', 'rattenfaenger']) {
    const key = 'npc_' + id;
    const file = SHEETS[CHARACTER_SHEETS[key]];
    assert.ok(file, key);
    assert.deepEqual([png(file).width, png(file).height], [64, 128], key);
    for (let y = 0; y < 128; y += 32) for (let x = 0; x < 64; x += 16) check(key, file, [x, y, 16, 32]);
  }
});
