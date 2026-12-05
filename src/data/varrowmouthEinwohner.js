/**
 * Zehn neue Einwohner für Varrowmouth (Kapitel 7): Fischer, Netzflickerin, Zöllnerin, Schauermann, Pegelwärter, Wrackgänger,
 * Muschelsammlerin, Registerschreiber, Zaunwächter, Schlickläuferin. Laufblätter aus tools/art/figuren/vm_figuren.py (Codex-Palette wie vmn_*).
 * Befund vorher: alle 23 Varrowmouth-Figuren haben schon eigene Blätter, keine trägt ein Bild aus einer anderen Stadt;
 * Wrackfeld und Grenzzaun waren aber menschenleer, und typische Hafenberufe fehlten.
 * Je Figur ein kurzer Satz; Texte [de, en], das englische Wörterbuch src/i18n/en/varrowmouth_einwohner.json wird daraus erzeugt (Test prüft Gleichstand).
 * Sichtbar wie die übrigen Varrowmouth-Figuren erst nach der Ankunft (k6_arrived).
 */
import { erreichbarMit } from './briarholtKulisse.js';

export const VM_EINWOHNER = [
  { id: 'vme_fischer', name: 'Joss Brack', rolle: ['Fischer', 'Fisherman'], karte: 'vm_stegviertel', ziel: [0.3, 0.6],
    satz: ['„Bei Flut fangen wir Fisch, bei Ebbe Namen. Die Fische sind ehrlicher.“', '"At high tide we catch fish, at low tide names. The fish are more honest."'] },
  { id: 'vme_netzflickerin', name: 'Ama Sorr', rolle: ['Netzflickerin', 'Net mender'], karte: 'vm_stegviertel', ziel: [0.7, 0.4],
    satz: ['„Jedes Loch im Netz hat eine Geschichte. Ich flicke es zu, bevor sie einer erzählt.“', '"Every hole in a net has a story. I mend it before anyone tells it."'] },
  { id: 'vme_zoellnerin', name: 'Hesk Marr', rolle: ['Zöllnerin', 'Customs officer'], karte: 'vm_zollhafen', ziel: [0.55, 0.35],
    satz: ['„Alles, was über den Steg kommt, wird verzollt. Auch das, was man vergessen hat.“', '"Everything that crosses the pier pays duty. Even what has been forgotten."'] },
  { id: 'vme_schauermann', name: 'Kolt Ebber', rolle: ['Schauermann', 'Docker'], karte: 'vm_zollhafen', ziel: [0.25, 0.7],
    satz: ['„Drei Fässer, zwei Kisten, ein Sarg. Gestern war es umgekehrt. Ich frage nicht mehr.“', '"Three barrels, two crates, one coffin. Yesterday it was the other way round. I have stopped asking."'] },
  { id: 'vme_pegelwaerter', name: 'Aldo Fenn', rolle: ['Pegelwärter', 'Gauge keeper'], karte: 'vm_leuchtbank', ziel: [0.35, 0.55],
    satz: ['„Der Pegel lügt nie. Nur die, die ihn ablesen.“', '"The gauge never lies. Only the people who read it."'] },
  { id: 'vme_wrackgaenger', name: 'Pell Udo', rolle: ['Wrackgänger', 'Wreck walker'], karte: 'vm_wrackfeld', ziel: [0.6, 0.5],
    satz: ['„Bei Ebbe gehört das Wrack keinem. Bei Flut gehört es dem Meer. Ich nehme mir die Zeit dazwischen.“', '"At low tide the wreck belongs to no one. At high tide it belongs to the sea. I take the time in between."'] },
  { id: 'vme_muschelsammlerin', name: 'Wren Tally', rolle: ['Muschelsammlerin', 'Shell gatherer'], karte: 'vm_wrackfeld', ziel: [0.3, 0.3],
    satz: ['„Wenn man eine Muschel ans Ohr hält, hört man jemanden rufen. Meistens nicht mich.“', '"If you hold a shell to your ear, you hear someone calling. Usually not me."'] },
  { id: 'vme_registerschreiber', name: 'Tobin Lacke', rolle: ['Registerschreiber', 'Register clerk'], karte: 'vm_registerkeller', ziel: [0.6, 0.6],
    satz: ['„Ein Name ohne Eintrag ist nur ein Geräusch. Ich schreibe, damit es leiser wird.“', '"A name without an entry is only a noise. I write so that it gets quieter."'] },
  { id: 'vme_zaunwaechter', name: 'Brem Ostley', rolle: ['Zaunwächter', 'Fence warden'], karte: 'vm_grenzzaun', ziel: [0.3, 0.7],
    satz: ['„Der Zaun hält nichts ab. Er zeigt nur, wo man aufhören sollte.“', '"The fence keeps nothing out. It only shows where you ought to stop."'] },
  { id: 'vme_schlicklaeuferin', name: 'Nim Corrow', rolle: ['Schlickläuferin', 'Mud runner'], karte: 'vm_schlickgassen', ziel: [0.65, 0.6],
    satz: ['„Ich laufe die Botschaften über den Schlick. Schneller als jedes Boot, solange man nicht stehen bleibt.“', '"I run messages across the mud. Faster than any boat, as long as you never stop."'] },
];
export const VM_EINWOHNER_GEHEN = ['Gehen.', 'Leave.'];

/** Englisches Wörterbuch (src/i18n/en/varrowmouth_einwohner.json) */
export function vmEinwohnerWoerterbuch() {
  const d = { [VM_EINWOHNER_GEHEN[0]]: VM_EINWOHNER_GEHEN[1] };
  for (const e of VM_EINWOHNER) { d[e.rolle[0]] = e.rolle[1]; d[e.satz[0]] = e.satz[1]; }
  return d;
}

const BODEN = '.,=';

/** freies Feld nahe dem Ziel (Anteil der Kartenbreite/-höhe): Boden ringsum, mindestens 3 Felder Abstand zu Figuren, Objekten und Spawns */
function platz(m, [fx, fy]) {
  const W = m.rows[0].length;
  const H = m.rows.length;
  const boden = (x, y) => BODEN.includes(m.rows[y]?.[x] ?? 'I');
  const belegt = [...(m.npcs ?? []), ...(m.interactables ?? [])].map((o) => o.tile).filter(Boolean).concat(Object.values(m.spawns ?? {}));
  const zx = Math.round(fx * (W - 1));
  const zy = Math.round(fy * (H - 1));
  let best = null;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    let frei = true;
    for (let dy = -1; dy <= 1 && frei; dy++) for (let dx = -1; dx <= 1; dx++) if (!boden(x + dx, y + dy)) { frei = false; break; }
    if (!frei || belegt.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3)) continue;
    let eng = 0;                                                    // Strafe für enge Stellen (Tore, Gänge): 5x5 soll frei sein
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!boden(x + dx, y + dy)) eng++;
    const d = Math.abs(x - zx) + Math.abs(y - zy) + eng * 3;
    if (best && d >= best.d) continue;
    if (!erreichbarMit(m, { W, H, boden, fest: [], neu: [x + ',' + y] })) continue; // Figur versperrt keinen Weg
    best = { d, tile: [x, y] };
  }
  return best?.tile ?? null;
}

export function applyVarrowmouthEinwohner(content) {
  for (const e of VM_EINWOHNER) {
    const m = content.maps?.[e.karte];
    if (!m?.rows || content.npcs[e.id]) continue;
    const tile = platz(m, e.ziel);
    if (!tile) continue;
    content.npcs[e.id] = { name: e.name, role: e.rolle[0], dialogue: e.id, city: 'varrowmouth',
      palette: { coat: '#303b49', hat: '#252b38', skin: '#cfb18a', hair: '#58433c', legs: '#2d2629' } };
    content.dialogues[e.id] = { start: 'start', nodes: { start: { text: e.satz[0], choices: [{ text: VM_EINWOHNER_GEHEN[0] }] } } };
    m.npcs = [...(m.npcs ?? []), { id: e.id, tile, facing: 'down', visible_if: { requires_flags: ['k6_arrived'] } }];
  }
}
