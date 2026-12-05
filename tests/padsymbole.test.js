import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { erkenneSatz, PAD_SYMBOLE } from '../src/core/PadSymbole.js';
import { padAnzeige } from '../src/core/PadAnzeige.js';
import { PAD_ROLES, _resetPad, aktiverSatz, installPadMap, padGeraet, padLabel, padSentences, padTranslate, padVersion, setPadBinding, waehleSatz } from '../src/core/PadMap.js';

test('Gerätekennungen in den Formaten von Chrome und Firefox', () => {
  const ids = {
    playstation: ['Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', '054c-0ce6-Sony Interactive Entertainment DualSense Wireless Controller', '54c-5c4-Wireless Controller'],
    switch: ['Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', '57e-2009-Nintendo Switch Pro Controller'],
    deck: ['Valve Software Steam Deck Controller (STANDARD GAMEPAD Vendor: 28de Product: 1205)', '28de-1205-Valve Software Steam Controller'],
    xbox: ['Xbox 360 Controller (XInput STANDARD GAMEPAD)', '045e-028e-Microsoft X-Box 360 pad', 'Xbox Wireless Controller', '28de-11ff-Steam Virtual Gamepad', ''],
  };
  for (const [satz, geraete] of Object.entries(ids)) for (const id of geraete) assert.equal(erkenneSatz(id), satz, id);
});

test('Handwahl überlebt den Neustart und ändert weder Rollen noch Eingaben', () => {
  const speicher = new Map();
  const vorher = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: k => speicher.get(k), setItem: (k, v) => speicher.set(k, v), removeItem: k => speicher.delete(k),
  } });
  try {
    _resetPad();
    assert.deepEqual(PAD_ROLES.map(r => r.btn), [0, 1, 2, 3, 4, 5, 8]);
    setPadBinding(2, 0, 7);
    const alt = speicher.get('nebelakten-gamepad');
    padGeraet('DualSense');
    assert.equal(padLabel(1, 'A'), '✕');
    assert.equal(padLabel(2, 'A'), 'R2');
    assert.equal(padSentences('Gamepad in Menüs: A bestätigen · B zurück'), 'Gamepad in Menüs: ✕ bestätigen · ○ zurück');
    waehleSatz('switch');
    padGeraet('DualSense', 'playstation');
    assert.deepEqual(['A','B','X','Y'].map(r => padLabel(1,r)), ['B','A','Y','X']);
    _resetPad();
    installPadMap();
    assert.equal(aktiverSatz(), 'switch');
    assert.equal(padLabel(2, 'A'), 'ZR');
    assert.equal(padTranslate(2, 7), 0);
    assert.equal(speicher.get('nebelakten-gamepad'), alt);
    waehleSatz('auto');
    padGeraet('Xbox', 'deck');
    assert.equal(padLabel(1, 'LB'), 'L1');
  } finally {
    if (vorher) Object.defineProperty(globalThis, 'localStorage', vorher);
    else delete globalThis.localStorage;
    _resetPad();
  }
});

test('Die Anzeige folgt der letzten Betätigung und dem Abstecken', () => {
  _resetPad();
  const tick = padAnzeige(null);
  const a = { id: 'Xbox', index: 0, buttons: [{ pressed: true }], axes: [] };
  const b = { id: 'DualSense', index: 1, buttons: [], axes: [0.05] };
  tick([a,b], 0);
  assert.equal(aktiverSatz(), 'xbox');
  b.axes[0] = 0.9;
  tick([a,b], 16);
  assert.equal(aktiverSatz(), 'playstation');
  const vorher = padVersion();
  tick([a,b], 32);
  assert.equal(padVersion(), vorher);
  tick([a], 48);
  assert.equal(aktiverSatz(), 'xbox');
});

test('Knopf-Spannen im Quelltext nennen ihre Rolle oder ihren festen Knopf', () => {
  function pruefe(ordner) {
    for (const datei of readdirSync(ordner, { withFileTypes: true })) {
      const pfad = join(ordner, datei.name);
      if (datei.isDirectory()) { pruefe(pfad); continue; }
      if (!/\.(js|html|json)$/.test(datei.name)) continue;
      const s = readFileSync(pfad, 'utf8');
      for (const m of s.matchAll(/<span\b([^>]*\bclass=["'][^"']*\bkey\b[^"']*["'][^>]*)>(A|B|X|Y|LB|RB)<\/span>/g)) {
        assert.match(m[1], /\bdata-pad=/, pfad + ' ' + m[0]);
      }
    }
  }
  pruefe(fileURLToPath(new URL('../src', import.meta.url)));
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/gamepad.json', import.meta.url)));
  assert.equal(en.Knopfsymbole, 'Button symbols');
  assert.equal(en.Automatisch, 'Automatic');
  assert.equal(PAD_SYMBOLE.playstation.join(' '), '✕ ○ □ △ L1 R1 L2 R2 Share/Create Options L3 R3 ↑ ↓ ← →');
});

