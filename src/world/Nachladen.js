/**
 * Kampfbilder erst nach dem Start nachladen.
 *
 * Gut 600 Bilder unter sprites/battle/ (Gegner-Kampfblätter, Kampfhintergründe, Gestalten im Kampf), zusammen rund
 * 60 % der Bilddaten, braucht nur der Kampf. Statt den Start damit aufzuhalten, merkt preloadSprites sie hier vor;
 * sobald der Ladebildschirm weg ist, holt startHintergrund() sie nach und nach (wenige gleichzeitig, damit das Spiel
 * flüssig bleibt). Beginnt ein Kampf, bevor alles da ist, wartet WorldScene.startCombat mit einem kurzen Ladebild auf
 * alles() (dann mit voller Breite). Die Welt selbst lädt die Kampfblätter ihrer Streuner über inLoader() im preload,
 * damit auf der Karte keine Platzhalter laufen.
 *
 * Ohne Browser (Node-Tests) oder mit window.__alleBilderSofort bleibt alles beim alten: preloadSprites lädt alles sofort.
 */

const vorgemerkt = new Map(); // Key → { url, frame } (frame: null = einfaches Bild, sonst { frameWidth, frameHeight })
const unterwegs = new Map(); // Key → Promise
const beiPhaser = new Set(); // Keys, die gerade ein Szenen-Loader holt (inLoader); die trägt Phaser selbst ein
let game = null;
let aktiv = false;
let parallel = 6; // im Hintergrund wenige gleichzeitig, beim Warten auf einen Kampf mehr
let laufend = 0;
let fertigBei = null; // Zeitpunkt, an dem alles da war (Messung)
const warter = new Set();

/** Darf überhaupt nachgeladen werden? (Browser mit <img>, nicht abgeschaltet) */
export const nachladenAn = () => typeof window !== 'undefined' && typeof Image !== 'undefined' && !window.__alleBilderSofort;

/** preloadSprites: Bild vormerken statt sofort zu laden. */
export function vormerken(key, url, frame = null) {
  if (!vorgemerkt.has(key)) vorgemerkt.set(key, { url, frame });
}


/** Noch nicht geladene vorgemerkte Keys. */
export function offen(textures) {
  return [...vorgemerkt.keys()].filter((k) => !textures.exists(k));
}

/** Wie viel ist schon da? { da, gesamt } */
export function stand() {
  const tex = game?.textures;
  const gesamt = vorgemerkt.size;
  return { da: tex ? gesamt - offen(tex).length : 0, gesamt };
}

/** Alles nachgeladen? */
export const komplett = () => !game || offen(game.textures).length === 0;

function ladeEins(key) {
  if (unterwegs.has(key)) return unterwegs.get(key);
  const e = vorgemerkt.get(key);
  const tex = game.textures;
  const p = new Promise((resolve) => {
    if (!e || tex.exists(key)) { resolve(); return; }
    const img = new Image();
    img.decoding = 'async';
    let versuche = 0;
    img.onload = () => {
      if (!tex.exists(key) && !beiPhaser.has(key)) { // die Welt kann es inzwischen selbst laden (inLoader)
        if (e.frame) tex.addSpriteSheet(key, img, e.frame);
        else tex.addImage(key, img);
      }
      resolve();
    };
    img.onerror = () => {
      if (++versuche <= 2) { setTimeout(() => { img.src = `${e.url}${e.url.includes('?') ? '&' : '?'}r=${versuche}`; }, 800 * versuche); return; }
      console.warn(`Nachladen fehlgeschlagen: ${e.url}`);
      vorgemerkt.delete(key); // nicht ewig warten; der Kampf nimmt dann wie früher den Platzhalter
      resolve();
    };
    img.src = e.url;
  }).finally(() => { unterwegs.delete(key); laufend -= 1; pumpe(); });
  laufend += 1;
  unterwegs.set(key, p);
  return p;
}

let vorrang = [];
let suche = null;
function naechster() {
  const tex = game.textures;
  while (vorrang.length) {
    const k = vorrang.shift();
    if (vorgemerkt.has(k) && !tex.exists(k) && !unterwegs.has(k) && !beiPhaser.has(k)) return k;
  }
  // Im laufenden Durchgang hinter dem letzten Auftrag weitersuchen. Ein neuer
  // Durchgang findet auch Texturen, die inzwischen wieder entfernt wurden.
  const frei = k => !tex.exists(k) && !unterwegs.has(k) && !beiPhaser.has(k);
  if (suche) for (const k of suche) if (frei(k)) return k;
  suche = vorgemerkt.keys();
  for (const k of suche) if (frei(k)) return k;
  suche = null;
  return null;
}

function pumpe() {
  if (!aktiv || !game) return;
  while (laufend < parallel) {
    const k = naechster();
    if (!k) break;
    ladeEins(k);
  }
  // Häufigster Fall: Mindestens ein laufender Auftrag fehlt noch. Dafür
  // keine vollständige Liste aller noch fehlenden Bilder aufbauen.
  for (const k of unterwegs.keys()) if (vorgemerkt.has(k) && !game.textures.exists(k)) return;
  if (offen(game.textures).length === 0) {
    fertigBei ??= performance.now();
    for (const w of warter) w();
    warter.clear();
  }
}

/** Nach dem Ladebildschirm: Kampfbilder im Hintergrund holen. */
export function startHintergrund(g) {
  if (!nachladenAn()) return;
  game = g;
  aktiv = true;
  pumpe();
}


/**
 * Wartet, bis alle Kampfbilder da sind (Kampfbeginn). onStand(da, gesamt) meldet den Fortschritt.
 * Lädt dafür mit voller Breite; danach wieder gemächlich.
 */
export function alles(g, onStand) {
  if (!game) game = g;
  aktiv = true;
  if (komplett()) return Promise.resolve();
  parallel = 24;
  const tick = setInterval(() => { const s = stand(); onStand?.(s.da, s.gesamt); }, 150);
  return new Promise((resolve) => {
    warter.add(resolve);
    pumpe();
  }).finally(() => { clearInterval(tick); parallel = 6; });
}

/**
 * Im preload einer Weltszene: diese Keys (falls vorgemerkt und noch nicht da) gleich über den Phaser-Loader der Szene
 * laden, damit sie beim create sicher bereitstehen.
 */
export function inLoader(scene, keys) {
  const neu = [];
  for (const key of new Set(keys)) {
    const e = vorgemerkt.get(key);
    if (!e || scene.textures.exists(key) || beiPhaser.has(key)) continue;
    beiPhaser.add(key);
    neu.push(key);
    if (e.frame) scene.load.spritesheet(key, e.url, e.frame);
    else scene.load.image(key, e.url);
  }
  if (!neu.length) return;
  // fertig oder fehlgeschlagen: wieder dem Hintergrund überlassen (holt Fehlendes dann selbst nach)
  scene.load.once('complete', () => {
    for (const k of neu) beiPhaser.delete(k);
    suche = null;
    pumpe();
  });
}

/** Für Messungen und Tests. */
export const nachladeInfo = () => ({ ...stand(), aktiv, fertigMs: fertigBei });
