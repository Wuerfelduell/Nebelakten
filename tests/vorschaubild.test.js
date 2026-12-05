// Spielstand-Karten: Vorschaubild vom letzten Speicherort (neben dem Stand, nicht in Export/Cloud), Infozeilen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createSaves, THUMB_MAX } from '../src/core/Spielstaende.js';
import { helligkeit } from '../src/core/Vorschaubild.js';
import { slotZeilen } from '../src/ui/TitleMenu.js';
import { SAVE_REV } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const mem = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const stand = { v: 4, rev: SAVE_REV, map: 'altmarkt', flags: [], clues: [], conclusions: [], quests: {}, playTime: 3720 };
const bild = 'data:image/jpeg;base64,' + 'A'.repeat(4000);

test('Vorschaubild: eigener Schlüssel, nur mit gültigem Stand, Größe begrenzt', () => {
  const st = mem();
  const s = createSaves(st, { rev: SAVE_REV });
  assert.equal(s.thumbKey(2), 'nebelakten-save-2-bild');
  assert.equal(s.writeThumb(2, bild), true);
  assert.equal(s.thumb(2), null, 'ohne Stand kein Bild');
  s.write(2, stand);
  assert.equal(s.thumb(2), bild);
  assert.equal(s.writeThumb(2, 'data:image/jpeg;base64,' + 'A'.repeat(THUMB_MAX)), false, 'zu groß');
  assert.equal(s.writeThumb(2, 'javascript:alert(1)'), false, 'keine fremden Daten');
  assert.equal(s.thumb(2), bild);
});

test('Vorschaubild: nicht im Export und nicht im Stand (Cloud lädt nur den Stand hoch)', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  s.write(1, stand);
  s.writeThumb(1, bild);
  assert.ok(!s.exportText(1).includes('data:image'));
  assert.ok(!s.raw(1).includes('data:image'));
});

test('Vorschaubild: fällt weg, wenn der Stand ohne neues Bild wechselt', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  const setup = () => { s.write(3, stand); s.writeThumb(3, bild); };
  setup();
  s.clear(3);
  assert.equal(s.thumb(3), null, 'Löschen');
  setup();
  s.saveBackup(3, s.raw(3), { force: true });
  s.restore(3);
  assert.equal(s.thumb(3), null, 'Wiederherstellen');
  setup();
  assert.ok(s.importText(3, JSON.stringify(stand)).ok);
  assert.equal(s.thumb(3), null, 'Import');
  setup();
  assert.ok(s.replace(3, { ...stand, savedAt: 1234 }, { keepTime: true }));
  assert.equal(s.thumb(3), null, 'Cloud-Download');
  assert.equal(s.valid(3).savedAt, 1234);
});

test('Vorschaubild: dunkle Überblend-Bilder werden erkannt', () => {
  const px = (v) => new Uint8ClampedArray(160 * 90 * 4).fill(v);
  assert.ok(helligkeit(px(0)) < 10);
  assert.ok(helligkeit(px(120)) > 100);
});

test('Spielstand-Karte: Kapitel/Ort, Pfad+Sequenz beider Spieler, Spielzeit, Schwierigkeit', () => {
  const pid = Object.keys(content.pathways)[0];
  const pid2 = Object.keys(content.pathways)[1];
  const solo = slotZeilen(content, { ...stand, pathway: { id: pid, seq: 7 } });
  assert.equal(solo.length, 3);
  assert.match(solo[0], /Kapitel 1/);
  assert.match(solo[0], new RegExp(content.maps.altmarkt.name));
  assert.match(solo[1], new RegExp(`${content.pathways[pid].name}</span> <span>Seq 7`));
  assert.match(solo[2], /1 Std 2 Min/);
  assert.match(solo[2], /Normal/, 'alte Stände ohne Schwierigkeit: Normal');
  const wx = Object.keys(content.maps).find((m) => content.maps[m].city === 'wexmoor');
  const koop = slotZeilen(content, { ...stand, map: wx, schwierigkeit: 'schwer', pathway: { id: pid, seq: 6 }, p2: { active: true, pathway: { id: pid2, seq: 8 } }, playerNames: ['Ada', ''] });
  assert.match(koop[0], /Kapitel 2/);
  assert.equal(koop.length, 4, 'Koop: je Spieler eine Zeile');
  assert.match(koop[1], /Ada<\/span>: /);
  assert.match(koop[2], new RegExp(`Spieler 2</span>: <span>${content.pathways[pid2].name}</span> <span>Seq 8`));
  assert.match(koop[3], /Schwer/);
  const ohne = slotZeilen(content, { ...stand, p2: { active: true, pathway: null } });
  assert.match(ohne[1] + ohne[2], /ohne Pfad.*ohne Pfad/);
});

test('Spielstand-Karte: alte Stände ohne Bild zeigen das Kapitelbild, Aufnahme nur in der Welt', () => {
  const menu = readFileSync('src/ui/TitleMenu.js', 'utf8');
  assert.match(menu, /d && thumb\s*\?/);
  assert.match(menu, /spielstandUrl\(city\)/);
  const main = readFileSync('src/main.js', 'utf8');
  assert.match(main, /thumb: saves\.thumb\(n\)/);
  assert.match(main, /isActive\('combat'\)/);
  assert.match(main, /writeLocal: .*saves\.replace\(n, stand, \{ keepTime: true \}\)/, 'Cloud-Download mit Sicherung');
  // Alle alten Fixture-Stände ergeben drei Zeilen
  for (const f of readdirSync('tests/fixtures/alte_spielstaende')) {
    const d = JSON.parse(readFileSync(`tests/fixtures/alte_spielstaende/${f}`, 'utf8'));
    const list = Object.values(d.staende ?? {});
    assert.ok(list.length, f);
    for (const x of list) {
      const z = slotZeilen(content, x);
      assert.equal(z.length, x.p2?.active ? 4 : 3, f);
      assert.ok(z.every((t) => !/undefined|NaN/.test(t)), `${f}: ${z.join(' / ')}`);
    }
  }
});
