/**
 * Spielinhalt vorab gebaut (Ladezeit, 12.12.): buildContent() setzte beim Start alle Kapitel zusammen und kostete am
 * Handy (4× gedrosselt) gut 3,5 s Hauptthread, bevor überhaupt Phaser startete. Der Bau (vite.config.js, Plugin
 * inhaltVorab) führt buildContent jetzt einmal in Node aus und legt das Ergebnis als JSON in den Baustein; im Browser
 * kostet JSON.parse davon nur einen Bruchteil.
 *
 * JSON allein ginge verlustbehaftet: Der Inhalt teilt Objekte (z. B. dieselbe lose_to-Liste in mehreren Gegnern,
 * dieselbe Palette bei mehreren Figuren) und hat Schlüssel mit dem Wert undefined. Beides bleibt erhalten: geteilte
 * Objekte stehen nur an ihrer ersten Stelle im JSON, jede weitere Stelle bekommt eine Verweis-Korrektur; undefined
 * steht als null im JSON (damit die Schlüsselreihenfolge bleibt) und wird danach zurückgesetzt.
 */

/** Node (Bau): Inhalt → { json, korrekturen }. korrekturen: [[pfad], …] für undefined, [[pfad], [quellpfad]] für Verweise. */
export function inhaltPacken(root) {
  const erst = new Map();
  const korrekturen = [];
  const kopie = (v, pfad) => {
    if (v === undefined) { korrekturen.push([pfad]); return null; }
    if (v === null || typeof v !== 'object') {
      if (typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint') throw new Error(`InhaltVorab: ${typeof v} unter ${pfad.join('.')}`);
      if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`InhaltVorab: ${v} unter ${pfad.join('.')}`);
      return v;
    }
    if (erst.has(v)) { korrekturen.push([pfad, erst.get(v)]); return 0; }
    erst.set(v, pfad);
    const proto = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== Array.prototype && proto !== null) throw new Error(`InhaltVorab: ${v.constructor?.name} unter ${pfad.join('.')}`);
    if (Array.isArray(v)) {
      const out = new Array(v.length);
      for (let i = 0; i < v.length; i++) {
        if (!(i in v)) throw new Error(`InhaltVorab: Lücke im Feld unter ${pfad.join('.')}[${i}]`);
        out[i] = kopie(v[i], [...pfad, i]);
      }
      return out;
    }
    const o = {};
    for (const k of Object.keys(v)) {
      if (k === '__proto__') throw new Error(`InhaltVorab: Schlüssel __proto__ unter ${pfad.join('.')}`);
      if (Object.getOwnPropertyDescriptor(v, k).get) throw new Error(`InhaltVorab: Getter ${k} unter ${pfad.join('.')}`);
      o[k] = kopie(v[k], [...pfad, k]);
    }
    return o;
  };
  const daten = kopie(root, []);
  return { json: JSON.stringify(daten), korrekturen };
}

/** Browser: geparstes JSON + Korrekturen → derselbe Inhalt wie buildContent() (geteilte Objekte und undefined inklusive). */
export function inhaltEntpacken(daten, korrekturen) {
  const hol = (pfad, bis = pfad.length) => { let o = daten; for (let i = 0; i < bis; i++) o = o[pfad[i]]; return o; };
  for (const [pfad, quelle] of korrekturen) hol(pfad, pfad.length - 1)[pfad[pfad.length - 1]] = quelle ? hol(quelle) : undefined;
  return daten;
}

/**
 * Prüfhilfe (Tests, Messung): gleiche Struktur? Gleiche Schlüssel in gleicher Reihenfolge, gleiche Werte, undefined an
 * denselben Stellen und dieselben geteilten Objekte. Gibt den ersten Unterschied als Text zurück, sonst null.
 */
export function inhaltUnterschied(a, b) {
  const paar = new Map();
  const rueck = new Map();
  const stapel = [[a, b, 'inhalt']];
  while (stapel.length) {
    const [x, y, p] = stapel.pop();
    if (x === null || typeof x !== 'object' || y === null || typeof y !== 'object') {
      if (!Object.is(x, y)) return `${p}: ${String(x).slice(0, 40)} ≠ ${String(y).slice(0, 40)}`;
      continue;
    }
    if (paar.has(x) || rueck.has(y)) {
      if (paar.get(x) !== y || rueck.get(y) !== x) return `${p}: geteilte Objekte unterscheiden sich`;
      continue;
    }
    paar.set(x, y); rueck.set(y, x);
    if (Array.isArray(x) !== Array.isArray(y)) return `${p}: Feld ≠ Objekt`;
    const kx = Object.keys(x), ky = Object.keys(y);
    if (kx.length !== ky.length || kx.some((k, i) => k !== ky[i])) return `${p}: Schlüssel ${kx.slice(0, 6)} ≠ ${ky.slice(0, 6)}`;
    for (const k of kx) stapel.push([x[k], y[k], `${p}.${k}`]);
  }
  return null;
}
