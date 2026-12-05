/**
 * Varrowmouth (Kapitel 7): Stimmung der Gezeiten, reine Logik und Texte ohne Phaser (getestet in tests/gezeiten_stimmung.test.js).
 * Spielmechanik bleibt unberührt: Ebbe/Flut wechseln wie bisher alle 6 Minuten (core/Clock.js gezeitAt), hier kommt nur dazu,
 * was man sieht und hört:
 *  - Pegel 0..1 als sanfte Welle über beide Phasen (Tiefstand mitten in der Ebbe, Höchststand mitten in der Flut),
 *    danach steigt/fällt das Wasser an den Ufern sichtbar (world/VarrowmouthLife.js).
 *  - Ankündigung 30 Sekunden vor dem Wechsel (Pegelglocke + Hinweis), Einwohner rufen sich den Wechsel zu.
 *  - Gerede je Karte, abhängig von Ebbe oder Flut (content.gossip.varrowmouth, läuft über WorldScene.updateGossip).
 *  - Hintergrundklänge und Zufallsklänge aus manifest-sfx3.json (vm_*), die bisher ungenutzt waren.
 * Texte [de, en]; das englische Wörterbuch src/i18n/en/varrowmouth_gezeiten.json wird daraus erzeugt (Test prüft Gleichstand).
 */
import { GEZEIT_SECONDS } from '../core/Clock.js';

/** Sekunden vor dem Wechsel, in denen die Pegelglocke schlägt. */
export const VM_ANKUENDIGUNG_S = 30;

/** Pegel 0 (tiefste Ebbe) … 1 (höchste Flut); stetig, beim Wechsel genau 0,5. */
export function gezeitPegel(playTime = 0) {
  const p = GEZEIT_SECONDS * 2;
  const t = ((playTime % p) + p) % p;
  return 0.5 - 0.5 * Math.cos((2 * Math.PI * (t - GEZEIT_SECONDS / 2)) / p);
}

/** Sekunden bis zum nächsten Wechsel und Nummer der laufenden Phase (für „schon angekündigt?“). */
export function gezeitRest(playTime = 0) {
  const t = Math.max(0, playTime);
  return { rest: GEZEIT_SECONDS - (t % GEZEIT_SECONDS), phase: Math.floor(t / GEZEIT_SECONDS) };
}

/** Steigt das Wasser gerade (zweite Hälfte der Ebbe, erste Hälfte der Flut)? */
export function gezeitSteigt(playTime = 0) {
  const p = GEZEIT_SECONDS * 2;
  const t = ((playTime % p) + p) % p;
  return t >= GEZEIT_SECONDS / 2 && t < GEZEIT_SECONDS * 1.5;
}

/** Draußen am Wasser (Ufer, Gischt, Möwen). Oberstraße und Registerkeller liegen trocken. */
export const VM_UFERKARTEN = ['vm_zollhafen', 'vm_stegviertel', 'vm_schlickgassen', 'vm_wrackfeld', 'vm_leuchtbank', 'vm_grenzzaun'];
export const VM_DRAUSSEN = [...VM_UFERKARTEN, 'vm_oberstrasse'];

/** Hintergrundschleife je Karte und Gezeit (manifest-sfx3.json). */
const AMB = {
  vm_zollhafen: { ebbe: 'vm_amb_hafen_ebbe', flut: 'vm_amb_hafen_flut' },
  vm_stegviertel: { ebbe: 'vm_amb_stege', flut: 'vm_amb_hafen_flut' },
  vm_schlickgassen: { ebbe: 'vm_amb_schlick', flut: 'vm_amb_hafen_flut' },
  vm_oberstrasse: { ebbe: 'vm_amb_oberstrasse', flut: 'vm_amb_oberstrasse' },
  vm_wrackfeld: { ebbe: 'vm_amb_wrackfeld', flut: 'vm_amb_hafen_flut' },
  vm_leuchtbank: { ebbe: 'vm_amb_leuchtbank', flut: 'vm_amb_leuchtbank' },
  vm_registerkeller: { ebbe: 'vm_amb_registerkeller', flut: 'vm_amb_kielraum' },
  vm_grenzzaun: { ebbe: 'vm_amb_stege', flut: 'vm_amb_hafen_flut' },
};
export function vmAmbience(mapId, gezeit = 'ebbe') {
  return AMB[mapId]?.[gezeit === 'flut' ? 'flut' : 'ebbe'] ?? null;
}

/** Zufallsklänge (Möwen, Taue, Glocken, Fährhorn …) je Karte; `every` in Sekunden wie in core/sounds.js randomSoundsFor. */
export function vmRandomSounds(mapId, { night = false, gezeit = 'ebbe' } = {}) {
  if (!AMB[mapId]) return [];
  const flut = gezeit === 'flut';
  const out = [];
  if (VM_UFERKARTEN.includes(mapId)) out.push({ id: 'vm_moewen', every: flut ? 16 : 10 }, { id: 'wasser_platsch', every: flut ? 9 : 20 });
  if (/zollhafen|stegviertel|grenzzaun/.test(mapId)) out.push({ id: 'vm_tau_spannt', every: flut ? 14 : 24 });
  if (/zollhafen|stegviertel/.test(mapId)) out.push({ id: 'vm_boot_ruder', every: flut ? 30 : 70 });
  if (/zollhafen|leuchtbank/.test(mapId)) out.push({ id: 'vm_faehre_horn', every: night ? 110 : 160 });
  if (mapId === 'vm_zollhafen') out.push({ id: 'vm_pegeluhr_tick', every: 21 });
  if (/wrackfeld|stegviertel/.test(mapId)) out.push({ id: 'vm_wrack_knarren', every: flut ? 12 : 22 });
  if (mapId === 'vm_leuchtbank' && night) out.push({ id: 'vm_leuchtfeuer_dreh', every: 26 });
  if (/oberstrasse|zollhafen|grenzzaun/.test(mapId)) out.push({ id: 'vm_rat_glocke', every: night ? 95 : 130 });
  if (mapId === 'vm_registerkeller') out.push({ id: 'vm_registerseite', every: 34 });
  return out;
}

/** Hinweis 30 Sekunden vor dem Wechsel; auf Karten, die bei Flut geräumt werden, mit Rat zur Umkehr. */
export const VM_ANKUENDIGUNG = {
  flut: ['Die Pegelglocke schlägt dreimal: Die Flut kommt bald.', 'The gauge bell strikes three times: the tide is coming in soon.'],
  ebbe: ['Die Pegelglocke schlägt dreimal: Bald fällt das Wasser wieder.', 'The gauge bell strikes three times: the water will fall again soon.'],
  raeumen: ['Die Pegelglocke schlägt dreimal: Die Flut kommt bald. Wer im Schlick steht, sollte jetzt umkehren.',
    'The gauge bell strikes three times: the tide is coming in soon. Anyone standing in the silt should turn back now.'],
};

/** Rufe der Einwohner: kurz vor dem Wechsel und wenn er da ist. */
export const VM_RUFE = {
  vor_flut: [
    ['„Flut! Holt die Netze ein!“', '"Tide! Haul in the nets!"'],
    ['„Pegel steigt. Runter vom Schlick!“', '"Gauge is rising. Off the silt!"'],
    ['„Hört ihr die Glocke? Taue fest!“', '"Hear the bell? Make fast the ropes!"'],
  ],
  vor_ebbe: [
    ['„Gleich fällt das Wasser. Körbe bereit.“', '"Water falls soon. Baskets ready."'],
    ['„Ebbe kommt. Mal sehen, was es heute hergibt.“', '"Low tide coming. Let us see what it gives up today."'],
  ],
  flut: [
    ['„Da ist sie. Pünktlich wie die Zollrechnung.“', '"There she is. Punctual as the customs bill."'],
    ['„Wasser in den Gassen. Wieder ein Name weniger am Ufer.“', '"Water in the lanes. One name fewer on the shore again."'],
    ['„Die Stege singen, hörst du?“', '"The piers are singing, hear that?"'],
  ],
  ebbe: [
    ['„Ebbe. Jetzt riecht man die Stadt wieder.“', '"Low tide. Now you can smell the town again."'],
    ['„Der Schlick ist frei. Vorsichtig, er hält nicht jeden.“', '"The silt is bare. Careful, it does not hold everyone."'],
    ['„Schau, das Wasser hat wieder etwas liegen lassen.“', '"Look, the water left something behind again."'],
  ],
};

/** Gerede je Karte (WorldScene.updateGossip): erscheint nur bei passender Gezeit. */
const GEREDE = {
  vm_zollhafen: {
    ebbe: [['Bei Ebbe zählt der Zoll die Pfähle nach. Es sind nie gleich viele.', 'At low tide customs counts the piles again. There are never the same number.'],
      ['Die Kähne liegen schief im Schlick wie schlafende Hunde.', 'The barges lie crooked in the silt like sleeping dogs.']],
    flut: [['Flut ist Zollzeit. Was schwimmt, wird gestempelt.', 'High tide is customs time. Whatever floats gets stamped.'],
      ['Die Pegeluhr läuft ein bisschen schneller, wenn das Wasser hoch steht.', 'The gauge clock runs a little faster when the water is high.']],
  },
  vm_stegviertel: {
    ebbe: [['Unter den Stegen tropft es noch. Man hört die Flut weggehen.', 'It is still dripping under the piers. You can hear the tide going.'],
      ['Bei Ebbe sieht man, worauf die Häuser eigentlich stehen.', 'At low tide you see what the houses actually stand on.']],
    flut: [['Das Wasser leckt an den Brettern. Lass deine Stiefel nicht an der Kante stehen.', 'The water licks the boards. Do not leave your boots at the edge.'],
      ['Bei Flut knarren die Stege lauter. Man sagt, sie zählen mit.', 'At high tide the piers creak louder. They say they keep count.']],
  },
  vm_schlickgassen: {
    ebbe: [['Lauf, bleib nicht stehen. Der Schlick merkt sich jeden, der wartet.', 'Keep walking, do not stop. The silt remembers anyone who waits.'],
      ['Wenn die Glocke schlägt, hast du eine halbe Gasse Zeit.', 'When the bell strikes, you have half a lane of time.']],
    flut: [],
  },
  vm_wrackfeld: {
    ebbe: [['Die Rümpfe trocknen. Hörst du, wie sie atmen?', 'The hulls are drying. Hear them breathing?'],
      ['Ebbe hier draußen dauert nie so lange, wie man denkt.', 'Low tide out here never lasts as long as you think.']],
    flut: [],
  },
  vm_leuchtbank: {
    ebbe: [['Bei Ebbe steht die Bank fast trocken. Dann sieht man die alten Namen im Stein.', 'At low tide the bank stands almost dry. Then you see the old names in the stone.'],
      ['Der Wind dreht, sobald das Wasser fällt.', 'The wind turns as soon as the water falls.']],
    flut: [['Die Gischt schlägt bis an die Linse. Das Licht schmeckt nach Salz.', 'The spray reaches the lens. The light tastes of salt.'],
      ['Bei Flut ist hier draußen niemand gern allein.', 'At high tide no one likes being out here alone.']],
  },
  vm_grenzzaun: {
    ebbe: [['Bei Ebbe kann man unter dem Zaun durchsehen. Besser nicht.', 'At low tide you can see under the fence. Better not.']],
    flut: [['Die Flut drückt gegen den Zaun, als wollte sie herein.', 'The tide presses against the fence as if it wanted in.']],
  },
  vm_oberstrasse: {
    ebbe: [['Hier oben riecht man die Ebbe trotzdem. Die ganze Stadt riecht sie.', 'Even up here you smell the low tide. The whole town smells it.']],
    flut: [['Von hier oben sieht die Flut ruhig aus. Unten erzählt man es anders.', 'From up here the tide looks calm. Down below they tell it differently.']],
  },
};

/** content.gossip.varrowmouth um die Gezeiten-Sätze ergänzen (nur nach der Ankunft, je nach Gezeit). */
export function applyGezeitenGerede(content) {
  content.gossip ??= {};
  const own = (content.gossip.varrowmouth = { ...(content.gossip.varrowmouth ?? {}) });
  for (const [map, je] of Object.entries(GEREDE)) {
    if (!content.maps?.[map]) continue;
    const lines = [];
    for (const g of ['ebbe', 'flut']) for (const [de] of je[g]) lines.push({ text: de, requires_flags: ['k6_arrived', `gezeit_${g}`] });
    own[map] = [...(own[map] ?? []), ...lines];
  }
}

/** Englisches Wörterbuch (src/i18n/en/varrowmouth_gezeiten.json) */
export function vmGezeitenWoerterbuch() {
  const d = {};
  const add = ([de, en]) => { d[de] = en; };
  Object.values(VM_ANKUENDIGUNG).forEach(add);
  Object.values(VM_RUFE).forEach((l) => l.forEach(add));
  for (const je of Object.values(GEREDE)) for (const g of ['ebbe', 'flut']) je[g].forEach(add);
  return d;
}
