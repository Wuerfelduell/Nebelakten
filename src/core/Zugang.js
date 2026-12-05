// Barrierefreiheit (Optionen im Haupt- und Pausenmenü). Pro Gerät gespeichert (localStorage), nicht im Spielstand.
// Ändert nur Darstellung und Zeitgefühl, nie Werte: Schaden, Fenster in Spielzeit, Leben und Beute bleiben gleich.
//  - text:   Textgröße normal · groß · sehr groß (nur Fließtext, Menüs und Meldungen; unabhängig von der Bildgröße)
//  - farbe:  Farbhilfe aus · an (Leisten mit Mustern, Marker und Kampfringe mit Formen, Status mit Zeichen)
//  - ruhe:   Wackeln und Blitze voll · sanft · aus (Kamera-Wackeln/-Blitze, Bildschirmbeben der Aufstiegs-Szene)
//  - tempo:  Kampftempo bei Zeitfenstern normal · langsam · sehr langsam (Ringe, Taktleiste und Abwehrfenster laufen
//            gemeinsam langsamer; die Fenster sind in Kampfzeit gleich breit, nur die Uhr tickt langsamer)
//  - kontrast: Hoher Kontrast aus · an (dunklere Fenster, hellere Nebentexte, deutlicher Auswahlrahmen für Gamepad/Tastatur)
//  - lesen:  Lesezeit normal · länger · sehr lang (Meldungen, Sprechblasen und Zeilen der Zwischenszenen bleiben länger stehen)
//  - klang:  Klang-Hinweise aus · an (wichtige Geräusche erscheinen als kurze Untertitel am unteren Bildrand, core/KlangHinweise.js)
const KEY = 'nebelakten-zugang';

export const ZUGANG = {
  text: { stufen: ['normal', 'gross', 'sehrgross'], namen: { normal: 'Normal', gross: 'Groß', sehrgross: 'Sehr groß' } },
  bild: { stufen: ['auto', 'scharf', 'fuellend'], namen: { auto: 'Automatisch', scharf: 'Scharf', fuellend: 'Füllend' } },
  pad: { stufen: ['auto', 'an', 'aus'], namen: { auto: 'Automatisch', an: 'An', aus: 'Aus' } },
  farbe: { stufen: ['aus', 'an'], namen: { aus: 'Aus', an: 'An' } },
  ruhe: { stufen: ['voll', 'sanft', 'aus'], namen: { voll: 'Voll', sanft: 'Sanft', aus: 'Aus' } },
  tempo: { stufen: ['normal', 'langsam', 'sehrlangsam'], namen: { normal: 'Normal', langsam: 'Langsam', sehrlangsam: 'Sehr langsam' } },
  kontrast: { stufen: ['aus', 'an'], namen: { aus: 'Aus', an: 'An' } },
  lesen: { stufen: ['normal', 'lang', 'sehrlang'], namen: { normal: 'Normal', lang: 'Länger', sehrlang: 'Sehr lang' } },
  klang: { stufen: ['aus', 'an'], namen: { aus: 'Aus', an: 'An' } },
  // Einstiegstipps (core/Einstiegstipps.js): kurze Karten für neue Spieler in Kettlegate. Steht direkt unter Optionen,
  // nicht unter Barrierefreiheit, wird aber genauso pro Gerät gemerkt.
  tipps: { stufen: ['an', 'aus'], namen: { an: 'An', aus: 'Aus' } },
};

/** Kampfuhr-Faktor je Tempo (1 = Echtzeit). */
export const TEMPO_FAKTOR = { normal: 1, langsam: 0.75, sehrlangsam: 0.55 };
/** Lesezeit: wie lange Meldungen, Sprechblasen und Zwischenszenen-Zeilen stehen bleiben. */
export const LESE_FAKTOR = { normal: 1, lang: 1.75, sehrlang: 2.6 };
/** Kamera: Wackel-Stärke und Blitz-Deckkraft je Stufe. */
export const RUHE_FAKTOR = { voll: { shake: 1, flash: 1 }, sanft: { shake: 0.3, flash: 0.35 }, aus: { shake: 0, flash: 0 } };

function standard() {
  let ruhe = 'voll';
  try { if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) ruhe = 'sanft'; } catch { /* egal */ }
  let kontrast = 'aus';
  try { if (globalThis.matchMedia?.('(prefers-contrast: more)')?.matches) kontrast = 'an'; } catch { /* egal */ }
  const deck = globalThis.nebelDesktop?.istDeck;
  return { text: deck ? 'gross' : 'normal', bild: deck ? 'fuellend' : 'auto', pad: deck ? 'an' : 'auto', farbe: 'aus', ruhe, tempo: 'normal', kontrast, lesen: 'normal', klang: 'aus', tipps: 'an' };
}

let werte = null;
const hoerer = new Set();

export function zugang() {
  if (werte) return werte;
  werte = standard();
  try {
    const s = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? 'null');
    if (s && typeof s === 'object') for (const k of Object.keys(ZUGANG)) if (ZUGANG[k].stufen.includes(s[k])) werte[k] = s[k];
    // Erster Deck-Start: Vorgaben auch für spätere Starts ohne Steam merken.
    if (globalThis.nebelDesktop?.istDeck && (s?.bild == null || s?.pad == null)) {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(werte));
    }
  } catch { /* kein Speicher */ }
  return werte;
}

export function setZugang(k, v) {
  if (!ZUGANG[k]?.stufen.includes(v)) return;
  zugang()[k] = v;
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(werte)); } catch { /* egal */ }
  anwenden();
  for (const fn of hoerer) { try { fn(k, v); } catch { /* weiter */ } }
}

/** Auf Änderungen hören (k, v); gibt die Abmeldung zurück. */
export function onZugang(fn) {
  hoerer.add(fn);
  return () => hoerer.delete(fn);
}

/** Nächste Stufe einer Einstellung (dir +1/−1). */
export function stepZugang(k, dir = 1) {
  const st = ZUGANG[k].stufen;
  const i = st.indexOf(zugang()[k]);
  setZugang(k, st[(i + (dir < 0 ? st.length - 1 : 1)) % st.length]);
  return werte[k];
}


export const farbhilfe = () => zugang().farbe === 'an';
export const ruheFaktor = () => RUHE_FAKTOR[zugang().ruhe] ?? RUHE_FAKTOR.voll;
export const tempoFaktor = () => TEMPO_FAKTOR[zugang().tempo] ?? 1;
export const leseFaktor = () => LESE_FAKTOR[zugang().lesen] ?? 1;
export const klangHinweiseAn = () => zugang().klang === 'an';
export const einstiegsTippsAn = () => zugang().tipps !== 'aus';
/** Anzeigedauer in ms, mit der Lesezeit gestreckt (nie kürzer als normal). */
export const lesedauer = (ms) => Math.round(ms * leseFaktor());

/** Setzt die Klassen am <html>: ts-gross/ts-sehrgross, cvd, fx-sanft/fx-aus, hk (hoher Kontrast). */
export function anwenden(root = globalThis.document?.documentElement) {
  if (!root) return;
  const z = zugang();
  root.classList.toggle('ts-gross', z.text === 'gross');
  root.classList.toggle('ts-sehrgross', z.text === 'sehrgross');
  root.classList.toggle('padhilfe-an', z.pad === 'an');
  root.classList.toggle('padhilfe-aus', z.pad === 'aus');
  root.classList.toggle('cvd', z.farbe === 'an');
  root.classList.toggle('fx-sanft', z.ruhe === 'sanft');
  root.classList.toggle('fx-aus', z.ruhe === 'aus');
  root.classList.toggle('hk', z.kontrast === 'an');
}

// Kampfuhr: läuft mit dem Tempo-Faktor langsamer als die Echtzeit. Stetig (Umschalten springt nicht).
let echtZuletzt = null;
let kampfZeit = 0;
export function kampfJetzt(echt = globalThis.performance?.now() ?? Date.now()) {
  if (echtZuletzt === null) { echtZuletzt = echt; kampfZeit = echt; }
  kampfZeit += Math.max(0, echt - echtZuletzt) * tempoFaktor();
  echtZuletzt = echt;
  return kampfZeit;
}

/**
 * Kamera-Wackeln und -Blitze dämpfen (einmal beim Start, für alle Szenen).
 * Callbacks laufen weiter, nur Stärke bzw. Deckkraft sinken.
 */
export function kameraDaempfen(Camera) {
  const proto = Camera?.prototype;
  if (!proto || proto.__zugang) return;
  proto.__zugang = true;
  const shake = proto.shake;
  const flash = proto.flash;
  proto.shake = function (dur, intensity = 0.05, ...rest) {
    const f = ruheFaktor().shake;
    if (f !== 1) {
      if (typeof intensity === 'number') intensity *= f;
      else if (intensity && typeof intensity.x === 'number') intensity = { x: intensity.x * f, y: intensity.y * f };
    }
    return shake.call(this, dur, intensity, ...rest);
  };
  proto.flash = function (...args) {
    const fx = this.flashEffect;
    if (fx && !fx.isRunning) fx.alpha = ruheFaktor().flash;
    return flash.apply(this, args);
  };
}

/** Nur für Tests. */
export function _resetZugang() { werte = null; echtZuletzt = null; kampfZeit = 0; }
