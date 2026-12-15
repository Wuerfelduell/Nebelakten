// In vollständig sichtbaren Innenräumen nach einer Kollision auf den
// Boden achten. Ist das Wandmuster genau einmal durch Dielen unterbrochen?
// Die Schätzung beeinflusst nur die Reihenfolge der Gehversuche.
function kontrast(werte) {
  const mittel = werte.reduce((a, b) => a + b, 0) / werte.length;
  const muster = Float64Array.from(werte, w => w - mittel);
  const laenge = Math.sqrt(muster.reduce((a, b) => a + b * b, 0));
  if (laenge < Math.sqrt(werte.length)) return null;
  return muster.map(w => w / laenge);
}

function aehnlich(a, b) {
  if (!a || !b) return false;
  let wert = 0;
  for (let i = 0; i < a.length; i++) wert += a[i] * b[i];
  return wert > 0.9;
}

export function sichtbarerDurchlass(bild) {
  if (bild.length < 6 || bild[0].length < 5) return [];
  const muster = bild.map(zeile => zeile.map(kontrast));
  const innen = muster.slice(1, -1);
  const seiten = innen.flatMap(z => [z[0], z.at(-1)]);
  const oben = muster[0];
  const stellen = [];
  for (let x = 1; x < muster[0].length - 1; x++) {
    const wand = innen.map(z => seiten.some(m => aehnlich(m, z[x])));
    if (wand.filter(Boolean).length < wand.length / 2) continue;
    const luecken = [];
    for (let i = 1; i < wand.length - 1; i++) {
      if (wand[i] || !wand.slice(0, i).some(Boolean) || !wand.slice(i + 1).some(Boolean)) continue;
      const m = innen[i][x];
      if (oben.some(k => aehnlich(k, m))) continue;
      // Ein verdeckter Ausschnitt oder ein Schatten ist noch kein Weg.
      // Dasselbe Muster muss an mehreren Stellen im Raum vorkommen.
      const reihen = innen.filter(z => z.some((k, j) => j !== x && aehnlich(k, m)));
      if (reihen.length >= 3) luecken.push(i + 1);
    }
    if (luecken.length === 1) stellen.push({ x, y: luecken[0] });
  }
  return stellen;
}

// Mehrere Reihen mit dunklen, senkrechten Rahmen um helle Flächen
// (z. B. Spiegel) lassen auch ihre Zwischenräume erkennen.
export function sichtbareRahmen(bild) {
  function rahmen(werte) {
    const n = Math.sqrt(werte.length);
    if (!Number.isInteger(n) || n < 8) return false;
    const m = kontrast(werte);
    if (!m) return false;
    let unterschied = 0;
    for (let i = 0; i < m.length; i++) {
      const x = i % n;
      if (x === 1 || x === n - 2) unterschied -= m[i] / 2;
      else if (x > 1 && x < n - 2) unterschied += m[i] / (n - 4);
    }
    return unterschied > 0.8;
  }
  const reihen = [];
  for (let y = 1; y < bild.length - 1; y++) {
    const r = bild[y].map(rahmen);
    if (r.filter(Boolean).length < r.length / 3) continue;
    const punkte = [];
    for (let x = 1; x < r.length - 1; x++) {
      // Einzelne Reflexe auslassen. Eine einzige verdeckte Stelle
      // zwischen zwei fortlaufenden Rahmenreihen gehört zur Reihe.
      if (r[x] && (r[x - 1] || r[x + 1]) || r[x - 2] && r[x - 1] && r[x + 1] && r[x + 2]) punkte.push({ x, y });
    }
    if (punkte.length >= 5) reihen.push(punkte);
  }
  return reihen.length >= 2 ? reihen.flat() : [];
}

export async function pruefeBild(page, blick, groesse) {
  // Ausschließlich das Bildschirmfoto aus Chromium auswerten, mitsamt
  // HUD und Verdeckungen. Der Bildpuffer des Spiels bleibt unberührt.
  const foto = (await page.screenshot()).toString('base64');
  const bild = await page.evaluate(async ({ foto, blick, groesse }) => {
    const bytes = Uint8Array.from(atob(foto), c => c.charCodeAt(0));
    const png = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const breite = Math.round(blick.rechts - blick.links), hoehe = Math.round(blick.unten - blick.oben);
    const ctx = new OffscreenCanvas(breite, hoehe).getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(png, 0, 0, breite, hoehe);
    png.close();
    const pixel = ctx.getImageData(0, 0, breite, hoehe).data;
    const randX = Math.round(-blick.links), randY = Math.round(-blick.oben);
    const bild = [];
    for (let y = randY; y + groesse <= hoehe - randY; y += groesse) {
      const zeile = [];
      for (let x = randX; x + groesse <= breite - randX; x += groesse) {
        const helligkeit = [];
        for (let j = 1; j < groesse - 1; j++) for (let i = 1; i < groesse - 1; i++) {
          const p = ((y + j) * breite + x + i) * 4;
          helligkeit.push((pixel[p] + 2 * pixel[p + 1] + pixel[p + 2]) >> 2);
        }
        zeile.push(helligkeit);
      }
      bild.push(zeile);
    }
    return bild;
  }, { foto, blick, groesse });
  const rahmen = sichtbareRahmen(bild);
  // Ein wiederkehrender Rahmen zählt nicht als freies Bodenstück.
  const luecken = sichtbarerDurchlass(bild).filter(p => !rahmen.some(r => r.x === p.x && r.y === p.y));
  return { luecken, rahmen };
}
