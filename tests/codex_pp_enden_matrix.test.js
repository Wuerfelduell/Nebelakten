import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('PP – Enden-Matrix über die Kapitelgrenzen, Solo und Koop', () => {
  const tool = fileURLToPath(new URL('../tools/qa/enden_matrix.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [tool, '--schnell'], { encoding: 'utf8' });
  assert.ifError(run.error);
  assert.equal(run.status, 0, run.stderr + run.stdout);
  assert.match(run.stdout, /^40 Pfade · 0 harte Fehler$/m);
});
