// Porträts (Seb 2026-11-29): Ausdrucksblätter mit zwei Reihen (Varrowmouth-Hauptfiguren, Auktion) erschienen im
// Porträtkasten doppelt übereinander. Jedes Blatt muss zu seinem Raster passen, sonst zeigt der Kasten Bildteile.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { PORTRAITS, PORTRAIT_SPECIAL, PORTRAIT_EXTRA, AK_FIGURES, VM_FIGUREN, VM_FIGUREN_8, portraitFor, portraitCell, portraitBg } from '../src/world/assets.js';
import { portrait, headFace } from '../src/ui/uiShared.js';

const file = (url) => `public/${url.replace(/^\.\//, '')}`;
const pngSize = (f) => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const MOODS = [undefined, 'neutral', 'suspicious', 'shocked', 'smile', 'angry', 'sad', 'thoughtful', 'determined', 'misstrauisch', 'traurig', 'pruefend', 'bidding'];
const ALLE = new Set([...Object.keys(PORTRAITS), ...Object.keys(PORTRAIT_SPECIAL), ...Object.keys(PORTRAIT_EXTRA), ...AK_FIGURES]);

test('jedes Porträtblatt passt zu seinem Raster (64x64 je Bild), jedes gewählte Bild liegt im Blatt', () => {
  const geprueft = new Set();
  for (const id of ALLE) for (const mood of MOODS) {
    const p = portraitFor(id, mood);
    if (!p) continue;
    const f = file(p.url);
    assert.ok(existsSync(f), `${id}: ${f} fehlt`);
    const { cols, rows, x, y } = portraitCell(p);
    assert.ok(p.col < cols * rows, `${id}/${mood}: Bild ${p.col} liegt außerhalb des ${cols}×${rows}-Blatts`);
    assert.ok(x < cols && y < rows);
    if (geprueft.has(f)) continue;
    geprueft.add(f);
    const [w, h] = pngSize(f);
    if (p.single) assert.equal(w, h, `${f}: Einzelbild nicht quadratisch`);
    else assert.deepEqual([w / cols, h / rows], [64, 64], `${f} ist ${w}x${h}, Raster ${cols}×${rows}`);
  }
  assert.ok(geprueft.size > 200);
});

test('Varrowmouth: Tam & Co. zeigen ein Bild aus dem 4×2-Blatt, nicht beide Reihen', () => {
  for (const id of VM_FIGUREN_8) assert.deepEqual(pngSize(file(portraitFor(id, 'neutral').url)), [256, 128], id);
  for (const id of VM_FIGUREN.filter((i) => !VM_FIGUREN_8.includes(i))) assert.deepEqual(pngSize(file(portraitFor(id).url)), [256, 64], id);
  const html = portrait('vmn_tam_verrin');
  assert.match(html, /background-size:400% 200%/);
  assert.match(html, /background-position:0% 0%/);
  assert.match(portrait('vmn_tam_verrin', 'angry'), /background-position:0% 100%/, 'wütend = untere Reihe, links');
  assert.match(portrait('vmn_tam_verrin', 'thoughtful'), /background-position:66\.6+\d*% 100%/);
  assert.match(portrait('vmn_rat_3', 'smile'), /background-position:100% 0%/);
  assert.match(headFace('vmn_tam_verrin'), /heads\//, 'Notizbuch nutzt den Kopf');
});

test('Auktion: Vance 4×2, Mitbieter 2×2, Träger Einzelbild', () => {
  assert.match(portrait('fa2_vance', 'refuse'), /fa2_vance_emotions\.png.*background-size:400% 200%;background-position:0% 100%/);
  assert.match(portrait('fa2_bieter_witwe', 'bidding'), /background-size:200% 200%;background-position:100% 0%/);
  assert.match(portrait('fa2_traeger'), /background-size:100% 100%/);
});

test('gewöhnliche 4×1-Streifen bleiben wie bisher', () => {
  assert.match(portraitBg(portraitFor('marlowe', 'shocked')), /background-size:400% 100%;background-position:66\.6+\d*% 0%/);
  assert.match(portraitBg(portraitFor('marlowe', 'angry')), /AK_marlowe_emotions2\.png.*background-position:0% 0%/);
});
