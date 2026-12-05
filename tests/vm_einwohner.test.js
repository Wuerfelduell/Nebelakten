// Varrowmouth: zehn neue Einwohner mit eigenen Laufblättern (data/varrowmouthEinwohner.js, tools/art/figuren/vm_figuren.py)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { VM_EINWOHNER, vmEinwohnerWoerterbuch } from '../src/data/varrowmouthEinwohner.js';
import { CHARACTER_SHEETS, SHEETS } from '../src/world/assets.js';
import { NBA_EINWOHNER } from '../src/data/nebenaufgabenSheets.js';

const content = loadContent();
const man = JSON.parse(readFileSync(new URL('../public/sprites/manifest-vm-einwohner.json', import.meta.url), 'utf8'));
const datei = (id) => SHEETS[CHARACTER_SHEETS['npc_' + id]];

test('Varrowmouth-Einwohner: zehn Blätter 64x128, registriert', () => {
  assert.equal(VM_EINWOHNER.length, 10);
  for (const e of VM_EINWOHNER) {
    const a = man.assets.find((x) => x.npc === e.id);
    assert.ok(a, e.id);
    assert.deepEqual([a.width, a.height, a.frameWidth, a.frameHeight], [64, 128, 16, 32]);
    assert.equal(datei(e.id), a.file);
    assert.ok(existsSync(new URL('../public/sprites/' + a.file, import.meta.url)), a.file);
  }
});

test('Varrowmouth-Einwohner: auf Boden ihrer Karte, nach der Ankunft sichtbar, vom Eingang erreichbar, mit Dialog', () => {
  const geh = '.,=';
  for (const e of VM_EINWOHNER) {
    const m = content.maps[e.karte];
    const n = m.npcs.find((x) => x.id === e.id);
    assert.ok(n, e.id);
    assert.ok(geh.includes(m.rows[n.tile[1]][n.tile[0]]), e.id);
    // nach der Ankunft; wer eine Nebenaufgabe vergibt (data/nebenaufgaben.js), steht erst nach ihr wieder als er selbst da
    assert.deepEqual(n.visible_if.requires_flags.filter((f) => !/^nba_\w+_erledigt$/.test(f)), ['k6_arrived']);
    const start = m.spawns.default ?? Object.values(m.spawns)[0];
    const seen = new Set([start.join()]);
    const q = [start];
    while (q.length) {
      const [x, y] = q.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = [x + dx, y + dy].join();
        if (!seen.has(k) && geh.includes(m.rows[y + dy]?.[x + dx] ?? 'I')) { seen.add(k); q.push([x + dx, y + dy]); }
      }
    }
    assert.ok(seen.has(n.tile.join()), e.id + ' nicht erreichbar');
    assert.equal(content.dialogues[e.id].nodes.start.text, e.satz[0]);
  }
});

test('Varrowmouth: keine Figur teilt ihr Blatt, englisches Wörterbuch auf Stand', () => {
  const ids = new Set(Object.values(content.maps).filter((m) => m.id.startsWith('vm_')).flatMap((m) => (m.npcs ?? []).map((n) => n.id)));
  const by = {};
  // Geber einer Nebenaufgabe sind der Einwohner selbst (nie beide zugleich sichtbar), darum zählen sie nicht doppelt
  for (const id of ids) if (!NBA_EINWOHNER[id]) (by[datei(id)] ??= []).push(id);
  assert.deepEqual(Object.entries(by).filter(([, l]) => l.length > 1), []);
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/varrowmouth_einwohner.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, vmEinwohnerWoerterbuch());
});
