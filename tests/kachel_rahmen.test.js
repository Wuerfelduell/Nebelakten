import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

/** RGBA8-PNG (nicht verschachtelt) lesen: gibt (x, y) → [r, g, b, a]. */
function lies(datei) {
  const png = readFileSync(new URL('../public/sprites/tilesets/' + datei, import.meta.url));
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  assert.deepEqual([...png.subarray(24, 29)], [8, 6, 0, 0, 0], datei + ' (RGBA8)');
  const teile = [];
  for (let pos = 8; pos < png.length;) {
    const ende = pos + 8 + png.readUInt32BE(pos);
    if (png.toString('ascii', pos + 4, pos + 8) === 'IDAT') teile.push(png.subarray(pos + 8, ende));
    pos = ende + 4;
  }
  const roh = inflateSync(Buffer.concat(teile));
  const zeile = w * 4, px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = roh[y * (zeile + 1)];
    for (let i = 0; i < zeile; i++) {
      const a = i >= 4 ? px[y * zeile + i - 4] : 0, b = y ? px[(y - 1) * zeile + i] : 0, c = y && i >= 4 ? px[(y - 1) * zeile + i - 4] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const vor = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
      px[y * zeile + i] = (roh[y * (zeile + 1) + 1 + i] + vor) & 255;
    }
  }
  return (x, y) => [...px.subarray((y * w + x) * 4, (y * w + x) * 4 + 4)];
}

const rand = (bild, zelle, spalten = 16) => {
  const x0 = (zelle % spalten) * 16, y0 = Math.floor(zelle / spalten) * 16, out = [];
  for (let i = 0; i < 16; i++) out.push(bild(x0 + i, y0), bild(x0 + i, y0 + 15), bild(x0, y0 + i), bild(x0 + 15, y0 + i));
  return out;
};

// Seb 23.12.2026 „alle harten Kanten glätten“: die Varrowmouth-Blätter hatten um jede Schlick-/Uferzelle einen
// einfarbigen 1-px-Rahmen, auf Leuchtbank und Schlickgassen lag dadurch ein Gitter über der ganzen Karte.
test('Varrowmouth: Schlick- und natürliche Bodenzellen haben keinen einfarbigen Rahmen mehr', () => {
  for (const thema of ['hafen', 'stege', 'schlick', 'oberstrasse', 'wrack', 'leuchtbank', 'innen']) {
    for (const gezeit of ['ebbe', 'flut']) {
      const bild = lies(`vm_${thema}_${gezeit}.png`);
      const zellen = [...Array(8).keys()].map((i) => i + 8).concat(['schlick', 'leuchtbank'].includes(thema) ? [...Array(8).keys()] : []);
      for (const z of zellen) {
        const zaehl = new Map();
        for (const p of rand(bild, z)) zaehl.set(p.slice(0, 3).join(), (zaehl.get(p.slice(0, 3).join()) ?? 0) + 1);
        const mitte = bild((z % 16) * 16 + 8, Math.floor(z / 16) * 16 + 8).slice(0, 3).join();
        if (zaehl.size === 1 && zaehl.has(mitte)) continue; // bei Flut ganz unter Wasser
        // der Rand darf nicht deutlich einfarbiger sein als das Innere der Zelle
        const innen = new Map();
        for (let y = 3; y < 13; y++) for (let x = 3; x < 13; x++) {
          const k = bild((z % 16) * 16 + x, Math.floor(z / 16) * 16 + y).slice(0, 3).join();
          innen.set(k, (innen.get(k) ?? 0) + 1);
        }
        const rand64 = Math.max(...zaehl.values()) / 64, innen100 = Math.max(...innen.values()) / 100;
        assert.ok(rand64 <= innen100 + 0.3, `vm_${thema}_${gezeit} Zelle ${z}: Rand ${rand64.toFixed(2)} gleichfarbig, innen ${innen100.toFixed(2)}`);
      }
    }
  }
});

// Die Kraterwald-Bäume hatten blauen Kraterboden eingezeichnet und standen als blaue Quadrate auf der Wiese.
test('Kraterwald: Bäume und Grasbüschel stehen auf Gras, nicht auf blauem Boden', () => {
  const bild = lies('G_01_kraterwald.png');
  for (const z of [6, 7, 14, 48, 2, 10, 20, 28]) {
    const ecken = [[0, 0], [15, 0], [0, 15], [15, 15]].map(([dx, dy]) => bild((z % 8) * 16 + dx, Math.floor(z / 8) * 16 + dy));
    const blau = ecken.filter(([r, g, b]) => b > g + 4 && b > r + 10).length;
    assert.ok(blau <= 1, `Zelle ${z}: ${blau} blaue Ecken`);
  }
});
