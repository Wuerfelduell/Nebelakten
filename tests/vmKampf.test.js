// Varrowmouth: zweite Bossphase (tools/art/vm_kampf/kampf.py) und die Codex-Blätter der vier Benannten
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { BATTLE_SHEETS, VM_PHASE_SHEETS, VM_BENANNTE_SHEETS, BATTLE_SHEET_SCALE } from '../src/world/assets.js';

const sprites = new URL('../public/sprites/', import.meta.url);
const png = (rel) => {
  const b = readFileSync(new URL(rel, sprites));
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

test('VM-Bosse: __p2-Blatt im Raster des Grundblatts, Manifest mit Reihe phase2', () => {
  const man = JSON.parse(readFileSync(new URL('manifest-vm-kampf.json', sprites), 'utf8'));
  assert.equal(Object.keys(VM_PHASE_SHEETS).length, 4);
  for (const [base, p2] of Object.entries(VM_PHASE_SHEETS)) {
    const [file, fw, fh = fw] = BATTLE_SHEETS[p2];
    assert.deepEqual(BATTLE_SHEETS[p2].slice(1), BATTLE_SHEETS[base].slice(1), p2);
    assert.ok(existsSync(new URL(file, sprites)), file);
    const g = png(file);
    const b = png(BATTLE_SHEETS[base][0]);
    assert.equal(g.w, b.w, p2);
    assert.equal(g.h, b.h + fh, `${p2}: eine Reihe mehr (phase2)`);
    const a = man.assets.find((x) => x.id === p2);
    assert.ok(a?.file === file, `${p2} im Manifest`);
    for (const n of ['idle', 'attack1', 'attack2', 'special', 'hurt', 'defeated', 'phase2']) assert.ok(a.animations[n]?.frames.every((f) => f < (g.w / fw) * (g.h / fh)), `${p2}.${n}`);
    assert.equal(BATTLE_SHEET_SCALE[p2], BATTLE_SHEET_SCALE[base], `${p2}: Maßstab wie das Grundblatt`);
  }
});

test('VM-Benannte: eigene Codex-Blätter in Größe der Grundlage', () => {
  for (const [neu, base] of Object.entries(VM_BENANNTE_SHEETS)) {
    assert.deepEqual(BATTLE_SHEETS[neu].slice(1), BATTLE_SHEETS[base].slice(1), neu);
    assert.deepEqual(png(BATTLE_SHEETS[neu][0]), png(BATTLE_SHEETS[base][0]), neu);
  }
});
