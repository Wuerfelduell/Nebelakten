/**
 * Startbilder aus Sammelpaketen statt einzeln.
 *
 * Der Bau legt die gut 1.600 Bilder, die das Spiel bis zum Titelbild lädt, byte-genau in wenige Pakete
 * (tools/ladezeit/pakete.mjs, Liste tools/ladezeit/startbilder.json). Hier werden pakete.json und die Pakete
 * gleich beim Seitenstart geholt; Phaser bekommt für jedes Bild darin eine data:-Adresse mit denselben PNG-Bytes.
 * Das Bild bleibt ein gewöhnliches <img> (Texturen weiter erst beim Zeichnen auf der Grafikkarte, core/LazyTextures.js),
 * es fällt nur fast alle Verwaltung pro Datei weg, die am Handy die meiste Ladezeit kostete.
 *
 * Alles, was nicht im Paket steht, lädt wie bisher einzeln. Fehlt pakete.json (z. B. `vite dev`), scheitert ein Paket
 * oder ein Bild daraus, nimmt das Spiel die normale Adresse. Notbremse: ?pakete=aus in der Adresse.
 */

const BASIS = './pakete/';
let zustand = 'aus'; // 'aus' | 'laedt' (pakete.json unterwegs) | 'an'
let indexBereit = null; // Promise<void>
const eintraege = new Map(); // Pfad → Promise<string|null> (data:-Adresse oder null = einzeln laden)
const info = { pakete: 0, bilder: 0, geliefert: 0, einzeln: 0, fehler: 0, msIndex: null, msPakete: null };

/** "./sprites/a.png?x" → "sprites/a.png" */
export function pfadVon(url) {
  if (typeof url !== 'string' || /^(blob:|data:)/.test(url)) return null;
  let p = url.split(/[?#]/)[0];
  try { p = decodeURIComponent(p); } catch { /* bleibt roh */ }
  if (/^https?:\/\//.test(p)) {
    try { p = new URL(p).pathname; const basis = new URL('./', location.href).pathname; p = p.startsWith(basis) ? p.slice(basis.length) : p.replace(/^\/+/, ''); } catch { return null; }
  }
  return p.replace(/^\.\//, '').replace(/^\/+/, '');
}

/** Gleich beim Seitenstart aufrufen: holt pakete.json und alle Pakete parallel. */
export function paketeStart() {
  if (zustand !== 'aus' || typeof window === 'undefined' || typeof fetch === 'undefined') return;
  try { if (new URLSearchParams(location.search).get('pakete') === 'aus') return; } catch { return; }
  zustand = 'laedt';
  const t0 = performance.now();
  // index.html (Vite-Plugin sammelpakete) hat pakete.json und die Pakete womöglich schon vor dem Spielskript angefordert
  const frueh = window.__paketeFrueh;
  indexBereit = (frueh ?? fetch(`${BASIS}pakete.json`, { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)))
    .then((json) => {
      if (!json?.pakete?.length) { zustand = 'aus'; return; }
      info.msIndex = Math.round(performance.now() - t0);
      let offen = json.pakete.length;
      json.pakete.forEach((paket, i) => {
        const daten = (json.daten?.[i] ?? fetch(BASIS + paket.datei, { credentials: 'same-origin' })
          .then((r) => { if (!r.ok) throw new Error(`${paket.datei}: ${r.status}`); return r.json(); }))
          .catch((e) => { console.warn('Sammelpaket fehlgeschlagen, Bilder einzeln', e); info.fehler += 1; return null; })
          .finally(() => { if (--offen === 0) info.msPakete = Math.round(performance.now() - t0); });
        paket.bilder.forEach((pfad, stelle) => {
          if (eintraege.has(pfad)) return;
          eintraege.set(pfad, daten.then((liste) => (typeof liste?.[stelle] === 'string' ? `data:image/png;base64,${liste[stelle]}` : null)));
          info.bilder += 1;
        });
        info.pakete += 1;
      });
      zustand = 'an';
    })
    .catch(() => { zustand = 'aus'; });
}

/**
 * data:-Adresse für ein Bild aus einem Paket: Promise<string|null>, oder null (sofort), wenn das Bild in keinem Paket
 * steht bzw. es keine Pakete gibt. Solange pakete.json noch unterwegs ist, wartet das Promise darauf.
 */
export function paketBild(url) {
  if (zustand === 'aus') return null;
  const p = pfadVon(url);
  if (!p) return null;
  if (zustand === 'an') return eintraege.get(p) ?? null;
  return indexBereit.then(() => eintraege.get(p) ?? null);
}

/** Phasers Bild-Lader (imageLoadType 'HTMLImageElement') auf die Pakete umleiten; einmal vor new Phaser.Game. */
export function paketeInPhaser(Phaser) {
  const IF = Phaser?.Loader?.FileTypes?.ImageFile?.prototype;
  if (!IF || IF.__pakete) return;
  IF.__pakete = true;
  const laden = IF.loadImage;
  IF.loadImage = function paketLoadImage() {
    const warte = paketBild(this.url);
    if (!warte) { if (zustand === 'an') info.einzeln += 1; return laden.call(this); }
    this.state = Phaser.Loader.FILE_LOADING;
    const netz = this.url;
    warte.then((daten) => {
      if (!daten) { this.url = netz; info.einzeln += 1; laden.call(this); return; }
      this.url = daten;
      laden.call(this);
      const img = this.data;
      // Bild aus dem Paket kaputt: einmal ganz normal übers Netz
      if (img) img.onerror = () => { info.fehler += 1; this.url = netz; laden.call(this); };
      if (img) { const ok = img.onload; img.onload = (e) => { info.geliefert += 1; this.url = netz; ok?.call(img, e); }; }
    });
  };
}

/** Für Messungen und Tests. */
export const paketeInfo = () => ({ zustand, ...info });
