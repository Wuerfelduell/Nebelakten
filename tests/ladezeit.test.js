import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Ladezeit: das englische Wörterbuch ist ein eigener Baustein und wird nur bei Englisch geladen (core/I18n.js)
test('Wörterbuch wird nachgeladen, nicht ins Spielskript gebündelt', () => {
  const i18n = readFileSync('src/core/I18n.js', 'utf8');
  assert.doesNotMatch(i18n, /import\.meta\.glob\(/, 'I18n.js darf die Wörterbücher nicht direkt (eager) einbinden');
  assert.match(i18n, /import\('\.\.\/i18n\/woerterbuch\.js'\)/);
  const wb = readFileSync('src/i18n/woerterbuch.js', 'utf8');
  assert.match(wb, /import\.meta\.glob\('\.\/en\/\*\.json', \{ eager: true/);
  const main = readFileSync('src/main.js', 'utf8');
  assert.match(main, /woerterbuchBereit\(\)/, 'Spielstart wartet bei Englisch auf das Wörterbuch');
  assert.match(readFileSync('index.html', 'utf8'), /wb-wartet/, 'Ladebildschirm verdeckt Texte bis das Wörterbuch da ist');
});

test('Kartenaufbau: Abstandsfeld liefert dasselbe wie Math.min über alle Punkte', async () => {
  const { abstandsFeld } = await import('../src/data/briarholtKulisse.js');
  const plaetze = [[2, 2], [5, 7], [9, 3], [4, 4]];
  const gesetzt = [[1, 1], [8, 8]];
  const f = abstandsFeld(plaetze, gesetzt);
  const soll = (x, y, g) => Math.min(...g.map(([gx, gy]) => Math.hypot(gx - x, gy - y)));
  for (const [x, y] of plaetze) assert.equal(f.get(x, y), soll(x, y, gesetzt));
  f.dazu([4, 5]);
  for (const [x, y] of plaetze) assert.equal(f.get(x, y), soll(x, y, [...gesetzt, [4, 5]]));
});
