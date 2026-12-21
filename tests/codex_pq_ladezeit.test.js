import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { posix, win32 } from 'node:path';

// Nur die Pfadbildung ausführen, ohne die Messserver oder Chromium zu starten.
for (const tool of ['startbilder', 'interaktion']) {
  test(tool + ' liefert auch unter Windows die Startseite und die angefragten Bilder', () => {
    const src = readFileSync(new URL('../tools/ladezeit/' + tool + '.mjs', import.meta.url), 'utf8');
    const zeile = src.split('\n').find(s => s.trimStart().startsWith('const p = normalize('));
    assert.ok(zeile);
    const pfad = new Function('req', 'normalize', zeile + '\nreturn p;');
    for (const os of [win32, posix]) {
      for (const url of ['/', '/?sw=aus&pakete=aus']) assert.equal(pfad({ url }, os.normalize), 'index.html');
      assert.equal(pfad({ url: '/sprites/test%20bild.png?v=2' }, os.normalize), os.join('sprites', 'test bild.png'));
    }
  });
}
