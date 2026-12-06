// Nur eine geänderte oberste UI-Ebene übertragen. Kleine Textstücke ersetzen die Unterschiede,
// Zahlenpaare verweisen auf unveränderte Abschnitte genau der bestätigten Basisrevision.
const GRENZE = 128 * 1024;
const BLOCK = 32;

export function teileNachricht(vorher, nachher, rev, basis) {
  if (!vorher || !nachher || vorher.length !== nachher.length) return null;
  let index = -1;
  for (let i = 0; i < vorher.length; i++) {
    if (vorher[i] === nachher[i]) continue;
    if (index >= 0) return null;
    index = i;
  }
  if (index < 0 || !nachher[index].startsWith('<')) return null;
  const teile = textTeile(vorher[index], nachher[index]);
  return teile && begrenzteNachricht({ t: 'ut', i: index, base: basis, rev, teile });
}

// Bei einem Phasenwechsel können sich mehrere Ebenen ändern. Der letzte vollständige
// Stand bleibt auf beiden Seiten als Basis erhalten, auch nach einzelnen Ebenenupdates.
export function spiegelNachricht(basis, html, cls, scope, rev) {
  if (!basis) return null;
  const teile = textTeile(basis.html, html);
  return teile && begrenzteNachricht({ t: 'us', base: basis.rev, rev, cls, scope, teile });
}

function begrenzteNachricht(msg) {
  return JSON.stringify(msg).length < 8000 ? msg : null;
}

function textTeile(alt, neu) {
  if (Math.max(alt.length, neu.length) > GRENZE) return null;
  if (alt === neu) return alt.length ? [[0, alt.length]] : [];
  const anker = new Map(), teile = [];
  for (let i = 0; i + BLOCK <= alt.length; i += BLOCK) anker.set(alt.slice(i, i + BLOCK), i);
  let start = 0, endeAlt = 0;
  for (let i = 0; i + BLOCK <= neu.length;) {
    const pos = anker.get(neu.slice(i, i + BLOCK));
    if (pos == null || pos < endeAlt) { i++; continue; }
    if (i > start) teile.push(neu.slice(start, i));
    let n = BLOCK;
    while (i + n < neu.length && alt[pos + n] === neu[i + n]) n++;
    teile.push([pos, n]);
    endeAlt = pos + n;
    i += n;
    start = i;
    if (teile.length > 64) return null;
  }
  if (start < neu.length) teile.push(neu.slice(start));
  return teile;
}

export function gueltigeTeile(teile) {
  return Array.isArray(teile) && teile.length <= 65 && teile.every(t =>
    typeof t === 'string' ? t.length <= 8000 :
      Array.isArray(t) && t.length === 2 && t.every(n => Number.isSafeInteger(n) && n >= 0 && n <= GRENZE));
}

export function leseTeil(alt, teile) {
  if (typeof alt !== 'string' || alt.length > GRENZE || !gueltigeTeile(teile)) return null;
  let html = '', ende = 0;
  for (const t of teile) {
    if (typeof t === 'string') html += t;
    else {
      const [ab, n] = t;
      if (ab < ende || ab + n > alt.length) return null;
      html += alt.slice(ab, ab + n);
      ende = ab + n;
    }
    if (html.length > GRENZE) return null;
  }
  return html;
}
