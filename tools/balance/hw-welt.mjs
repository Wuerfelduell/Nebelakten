// Vom Repo-Stamm: node tools/balance/hw-welt.mjs
// Normal, ohne Geistsicht, zusätzliche Ausrüstung oder Benutzung von Mitteln.
import assert from 'node:assert/strict';
import { party } from '../sim/spaet.mjs';
import { HG_FORMS } from '../../src/core/Pathways.js';

function annehmen(s) {
  const result = s.toggleForm();
  assert.ok(result.active, result.text);
}

function warten(s, sekunden, ticksJeSekunde = 1) {
  for (let i = 0; i < sekunden * ticksJeSekunde; i++) s.tick(1 / ticksJeSekunde);
}

function status(s) {
  return {
    aktiv: s.formActive(),
    nerven: Number(s.composure.toFixed(3)),
    unruhe: Number(s.unruhe.toFixed(3)),
  };
}

// Volle Nerven, 0 Unruhe beim Start. Der erste ganze Sekundentick mit
// abgelegter Gestalt ist die obere Grenze der gemessenen Dauer.
for (const pfad of Object.keys(HG_FORMS)) {
  for (const seq of [4, 3, 2, 1]) {
    const s = party(pfad, seq, 'revolver');
    let kontrollverlust = false;
    s.on('lostcontrol', () => { kontrollverlust = true; });
    const startnerven = s.composure;
    annehmen(s);
    let sekunden = 0;
    while (s.formActive() && sekunden < 600) {
      s.tick(1);
      sekunden++;
    }
    console.log(JSON.stringify({ probe: 'Weltzeit solo', pfad, seq, startnerven,
      sekunden, kontrollverlust, ...status(s) }));
  }
}

// Beide Figuren stehen auf derselben Karte und beginnen mit den Mindestnerven.
const duo = party('eisen', 2, 'revolver', true, 'eisen');
for (const spieler of [1, 2]) duo.withPlayer(spieler, () => {
  duo.composure = 30;
  annehmen(duo);
});
let vergangen = 0;
for (const zeit of [10, 11, 60]) {
  warten(duo, zeit - vergangen, 60);
  vergangen = zeit;
  for (const spieler of [1, 2]) console.log(JSON.stringify({
    probe: 'Eisen-Koop', sekunden: zeit, spieler,
    ...duo.withPlayer(spieler, () => status(duo), { quiet: true }),
  }));
}

// Einstieg direkt beim Zeit-Schritt des Maskenrituals zur Seq 2.
const maske = party('maske', 3, 'revolver');
maske.pathway.hoch = { active: true, step: 2, t: 0, n: 0 };
assert.deepEqual(maske.hochStep().need, ['form']);
for (const sekunden of [45, 140, 45]) {
  const umschalten = maske.toggleForm();
  assert.ok(umschalten.ok, umschalten.text);
  warten(maske, sekunden);
  console.log(JSON.stringify({ probe: 'Maskenritual', abschnitt: sekunden, ...status(maske),
    timer: maske.hochState().t, schritt: maske.hochStep().type }));
}

// Dieselbe Sichtabfrage wie beim Kontakt eines Roamers auf der gemeinsamen Karte
// und in der persönlichen Perspektive des Partners (ohne Phaser oder Grafikausgabe).
for (const traeger of [1, 2]) {
  const s = party('eisen', 3, 'revolver', true, 'eisen');
  s.map = 'cw_alte_setzerei';
  const gegner = 'vg_cw_letternlaeufer';
  assert.ok(s.content.zones[s.map].encounters[gegner]);
  s.withPlayer(traeger, () => annehmen(s));
  console.log(JSON.stringify({ probe: 'Sicht auf die Gestalt', gegner, traeger,
    gemeinsameKarte: s.awes(gegner),
    perspektiveP2: s.withPlayer(2, () => s.awes(gegner), { quiet: true }),
    wetherbyBoss: s.awes('k4s_wetherby') }));
}
