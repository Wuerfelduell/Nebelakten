import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';

const root = new URL('../public/sprites/', import.meta.url);
const gruppen = {
  'figuren-eigen': [
    'wx_schneiderin', 'cwz_pfandmeister', 'cwz_schneiderin', 'cwz_kassenwart',
    'cwz_kesselflicker', 'cwz_aschehaendler', 'cwz_bleisetzer', 'cwz_schaetzerin',
    'haus_maklerin', 'nebel_kraemerin',
  ],
  'figuren-eigen2': [
    'cwz_sammlerin', 'cwz_tuersteherin', 'cwz_waffenwart', 'cwz_letternfrau',
    'dsa_apothekerin', 'dsg_naeherin', 'dsg_heizer',
  ],
  'vm-einwohner': [
    'vme_fischer', 'vme_netzflickerin', 'vme_zoellnerin', 'vme_schauermann',
    'vme_pegelwaerter', 'vme_wrackgaenger', 'vme_muschelsammlerin',
    'vme_registerschreiber', 'vme_zaunwaechter', 'vme_schlicklaeuferin',
  ],
};

// Die PW-Dateien sind nicht verschachtelte RGBA-PNGs mit 8 Bit je Kanal.
// Zeilenfilter rückgängig machen, damit auch verlustfrei neu gepackte Blätter prüfbar sind.
function paeth(a, b, c) {
  const p = a + b - c;
  const da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
  if (da <= db && da <= dc) return a;
  return db <= dc ? b : c;
}

function lesePixel(png) {
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR');
  assert.equal(png.readUInt32BE(16), 64, 'Breite');
  assert.equal(png.readUInt32BE(20), 128, 'Höhe');
  assert.deepEqual([...png.subarray(24, 29)], [8, 6, 0, 0, 0], 'RGBA8 ohne Interlacing');
  const chunks = [];
  for (let pos = 8; pos < png.length;) {
    const n = png.readUInt32BE(pos);
    const typ = png.toString('ascii', pos + 4, pos + 8);
    if (typ === 'IDAT') chunks.push(png.subarray(pos + 8, pos + 8 + n));
    pos += 12 + n;
    if (typ === 'IEND') break;
  }
  const breite = 64 * 4;
  const roh = inflateSync(Buffer.concat(chunks));
  assert.equal(roh.length, 128 * (breite + 1));
  const bild = Buffer.alloc(128 * breite);
  let zeiger = 0;
  for (let y = 0; y < 128; y++) {
    const filter = roh[zeiger++];
    assert.ok(filter <= 4, 'Unbekannter PNG-Filter');
    for (let x = 0; x < breite; x++) {
      const i = y * breite + x;
      const a = x < 4 ? 0 : bild[i - 4];
      const b = y === 0 ? 0 : bild[i - breite];
      const c = x < 4 || y === 0 ? 0 : bild[i - breite - 4];
      const vorhersage = [0, a, b, (a + b) >> 1, paeth(a, b, c)][filter];
      bild[i] = roh[zeiger++] + vorhersage;
    }
  }
  return bild;
}

function pruefeZelle(bild, zeile, schritt, farben) {
  const ort = `${['unten', 'links', 'rechts', 'oben'][zeile]}, Bild ${schritt + 1}`;
  const pixel = (x, y) => bild.readUInt32BE(4 * ((32 * zeile + y) * 64 + 16 * schritt + x));
  let fuss = -1;
  let kopf = 32;
  // Jedes zu große einfarbige Quadrat enthält ein 5×5-Quadrat.
  const groesse = new Uint8Array(16 * 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 16; x++) {
      const rgba = pixel(x, y);
      const alpha = rgba & 255;
      if (alpha === 0) continue;
      assert.equal(alpha, 255, `${ort}, Alpha bei ${x}/${y}`);
      farben.add(rgba);
      kopf = Math.min(kopf, y);
      fuss = y;
      if (rgba === 0x1a1c2cff) continue;
      const i = y * 16 + x;
      groesse[i] = 1;
      if (x && y && pixel(x - 1, y) === rgba && pixel(x, y - 1) === rgba && pixel(x - 1, y - 1) === rgba) {
        groesse[i] += Math.min(groesse[i - 1], groesse[i - 16], groesse[i - 17]);
      }
      assert.ok(groesse[i] <= 4, `${ort}, einfarbige Fläche bis ${x}/${y}`);
    }
  }
  assert.equal(fuss, 30, `${ort}, Fußlinie`);
  assert.ok(kopf >= 1 && kopf <= 5, `${ort}, Höhe ${fuss - kopf + 1} px`);
}

for (const [gruppe, ids] of Object.entries(gruppen)) {
  const { assets } = JSON.parse(readFileSync(new URL(`manifest-${gruppe}.json`, root), 'utf8'));
  for (const id of ids) {
    test(`PW – Laufblatt ${id}`, () => {
      const eintrag = assets.find(a => a.id === `fig_${id}`);
      assert.equal(eintrag?.file, `characters/fig_${id}_walk.png`);
      const png = readFileSync(new URL(eintrag.file, root));
      const bild = lesePixel(png);
      const farben = new Set();
      for (let zeile = 0; zeile < 4; zeile++) {
        for (let schritt = 0; schritt < 4; schritt++) pruefeZelle(bild, zeile, schritt, farben);
      }
      assert.ok(farben.size <= 40, `${farben.size} Farben`);
      assert.equal(createHash('sha256').update(png).digest('hex'), eintrag.sha256, 'Manifest-Hash');
    });
  }
}
