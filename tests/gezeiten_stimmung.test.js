// Varrowmouth: Gezeiten-Stimmung (data/gezeitenStimmung.js, world/VarrowmouthLife.js) – nur Bild und Klang, keine Mechanik
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { GameState } from '../src/core/GameState.js';
import { GEZEIT_SECONDS, gezeitAt } from '../src/core/Clock.js';
import { gezeitPegel, gezeitRest, gezeitSteigt, vmAmbience, vmRandomSounds, vmGezeitenWoerterbuch, VM_DRAUSSEN, VM_ANKUENDIGUNG_S } from '../src/data/gezeitenStimmung.js';
import { ambienceFor, randomSoundsFor, footstepSound } from '../src/core/sounds.js';
import { planOverlays } from '../src/world/OverlayFx.js';

const content = loadContent();
const VM = Object.keys(content.maps).filter((m) => m.startsWith('vm_'));
const sfx3 = JSON.parse(readFileSync(new URL('../public/audio/manifest-sfx3.json', import.meta.url), 'utf8'));
const datei = (id) => {
  const s = sfx3.sounds[id];
  if (!s) return false;
  return sfx3.formats.every((f) => existsSync(new URL(`../public/${sfx3.base}${s.variants > 1 ? `${id}_1` : id}.${f}`, import.meta.url)));
};
const vorrat = (id) => datei(id) || ['wasser_platsch'].includes(id);

test('Pegel: stetige Welle, tief mitten in der Ebbe, hoch mitten in der Flut, 0,5 beim Wechsel', () => {
  assert.equal(gezeitAt(GEZEIT_SECONDS / 2), 'ebbe');
  assert.ok(gezeitPegel(GEZEIT_SECONDS / 2) < 0.01);
  assert.ok(gezeitPegel(GEZEIT_SECONDS * 1.5) > 0.99);
  assert.ok(Math.abs(gezeitPegel(GEZEIT_SECONDS) - 0.5) < 1e-9);
  for (let t = 0; t < GEZEIT_SECONDS * 4; t += 7) assert.ok(Math.abs(gezeitPegel(t + 1) - gezeitPegel(t)) < 0.01, `Sprung bei ${t}`);
  assert.equal(gezeitSteigt(GEZEIT_SECONDS * 0.75), true);
  assert.equal(gezeitSteigt(GEZEIT_SECONDS * 1.75), false);
  const r = gezeitRest(GEZEIT_SECONDS - VM_ANKUENDIGUNG_S);
  assert.deepEqual(r, { rest: VM_ANKUENDIGUNG_S, phase: 0 });
});

test('Klänge: jede Varrowmouth-Karte hat Ebbe- und Flut-Atmo, alle Zufalls- und Schrittklänge liegen vor', () => {
  for (const m of VM) {
    for (const g of ['ebbe', 'flut']) {
      const a = ambienceFor(m, content.maps[m], { gezeit: g });
      assert.equal(a, vmAmbience(m, g));
      assert.ok(datei(a), `${m} ${g}: ${a}`);
      for (const night of [false, true]) for (const r of randomSoundsFor(m, content.maps[m], { night, gezeit: g })) assert.ok(vorrat(r.id), `${m}: ${r.id}`);
    }
    for (const row of content.maps[m].rows) for (const ch of new Set(row)) for (const flut of [false, true]) {
      const id = footstepSound(content.maps[m].tiles, ch, { flut });
      if (id.startsWith('vm_')) assert.ok(datei(id), id);
    }
  }
  assert.equal(footstepSound('vm_hafen', ',', { flut: true }), 'vm_schritt_wasser');
  assert.equal(footstepSound('vm_hafen', ','), 'vm_schritt_schlick');
  assert.equal(footstepSound('vm_stege', '='), 'vm_schritt_steg');
  assert.equal(ambienceFor('docks', {}), 'atmo_hafen', 'andere Städte unverändert');
  assert.ok(vmRandomSounds('vm_zollhafen').some((r) => r.id === 'vm_moewen'));
  assert.ok(vmRandomSounds('vm_zollhafen').some((r) => r.id === 'vm_tau_spannt'));
  assert.ok(vmRandomSounds('vm_oberstrasse').some((r) => r.id === 'vm_rat_glocke'));
});

test('Überlagerung: Brandung in Varrowmouth auch ohne Regen, bei Flut kräftiger; Seenebel bei Ebbe', () => {
  const m = content.maps.vm_zollhafen;
  const ebbe = planOverlays({ map: m, city: 'varrowmouth', wetter: 'klar', outdoor: true, gezeit: 'ebbe' });
  const flut = planOverlays({ map: m, city: 'varrowmouth', wetter: 'klar', outdoor: true, gezeit: 'flut' });
  const gischt = (p) => p.orte.filter((o) => o.key === 'ov_gischt');
  assert.ok(gischt(ebbe).length > 0);
  assert.ok(gischt(flut).length >= gischt(ebbe).length);
  assert.ok(gischt(flut)[0].alpha > gischt(ebbe)[0].alpha);
  assert.ok(ebbe.lagen.some((l) => l.key === 'ov_nebelbank'));
  assert.equal(flut.lagen.length, 0);
  // Kettlegate ohne Regen bleibt ohne Gischt
  assert.equal(gischt(planOverlays({ map: content.maps.docks, city: 'kettlegate', wetter: 'klar', outdoor: true })).length, 0);
  assert.equal(planOverlays({ map: m, city: 'varrowmouth', gezeit: 'flut', stufe: 'aus' }).orte.length, 0);
});

test('Gerede: je Gezeit, erst nach der Ankunft, nur auf Varrowmouth-Karten', () => {
  const g = content.gossip.varrowmouth;
  assert.ok(g);
  const s = new GameState(content);
  for (const [map, lines] of Object.entries(g)) {
    assert.ok(VM.includes(map), map);
    for (const l of lines.filter((x) => x.requires_flags?.some((f) => f.startsWith('gezeit_')))) {
      assert.ok(l.requires_flags.includes('k6_arrived'));
      assert.equal(s.meets(l), false);
    }
  }
  for (const m of VM_DRAUSSEN) assert.ok(g[m]?.length, m);
  s.flags.add('k6_arrived');
  s.flags.add('gezeit_flut');
  assert.ok(g.vm_zollhafen.some((l) => s.meets(l)));
  assert.ok(g.vm_zollhafen.filter((l) => l.requires_flags?.includes('gezeit_ebbe')).every((l) => !s.meets(l)));
});

test('Englisch: Wörterbuch deckt alle neuen Texte ab', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/varrowmouth_gezeiten.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, vmGezeitenWoerterbuch());
  for (const l of Object.values(content.gossip.varrowmouth).flat()) if (l.requires_flags?.some((f) => f.startsWith('gezeit_'))) assert.ok(en[l.text], l.text);
});
