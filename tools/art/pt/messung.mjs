import { luma } from './pixel.mjs';
export const round = (x) => Math.round(x * 100) / 100;
export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
export function pixelwerte({ p, w, h }) {
  const count = new Map(),
    besucht = new Uint8Array(p.length),
    adr = new Uint16Array(p.length);
  let halb = 0,
    tuerkis = 0,
    deck = 0,
    max = 0,
    gross = 0,
    block = 0,
    y0 = h,
    y1 = -1,
    x0 = w,
    x1 = -1,
    licht = 0;
  // 4-Nachbarn. Eine lange schmale Kontur kann >36 Pixel haben,
  // enthält aber kein vollständig einfarbiges 7x7-Feld.
  for (let i = 0; i < p.length; i++) {
    const v = p[i],
      a = v >>> 24;
    if (!a) continue;
    const x = i % w,
      y = Math.floor(i / w);
    x0 = Math.min(x, x0);
    x1 = Math.max(x, x1);
    y0 = Math.min(y, y0);
    y1 = Math.max(y, y1);
    count.set(v & 0xffffff, 1 + (count.get(v & 0xffffff) ?? 0));
    deck++;
    licht += luma(v);
    if (a < 255) halb++;
    if (
      (!x || !y || x === w - 1 || y === h - 1 || [i - 1, i + 1, i - w, i + w].some((j) => !(p[j] >>> 24))) &&
      Math.hypot((v & 255) - 111, ((v >> 8) & 255) - 224, ((v >> 16) & 255) - 208) <= 50
    )
      tuerkis++;
    adr[i] =
      x && y && p[i - 1] === v && p[i - w] === v && p[i - w - 1] === v
        ? 1 + Math.min(adr[i - 1], adr[i - w], adr[i - w - 1])
        : 1;
  }
  for (let i = 0; i < p.length; i++) {
    if (!(p[i] >>> 24) || besucht[i]) continue;
    const q = [i];
    besucht[i] = 1;
    let breit = false;
    for (let k = 0; k < q.length; k++) {
      const j = q[k];
      if (adr[j] > 6) breit = true;
      for (const n of [j - w, j + w, j % w ? j - 1 : -1, (j + 1) % w ? j + 1 : -1]) {
        if (p[n] === p[i] && !besucht[n]) {
          besucht[n] = 1;
          q.push(n);
        }
      }
    }
    max = Math.max(max, q.length);
    if (q.length > 36) gross++;
    if (breit) block++;
  }
  const einzel = [...count.values()].filter((n) => n === 1).length;
  return {
    deck,
    farben: count.size,
    max,
    anteil: round((100 * max) / (deck || 1)),
    gross,
    block,
    halb,
    einzel,
    tuerkis,
    box: deck ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : [0, 0, 0, 0],
    hell: round(licht / (deck || 1)),
  };
}
export function umfeld(img, { x, y, w, h }) {
  let licht = 0,
    n = 0;
  for (let j = Math.max(0, y - 8); j < Math.min(img.h, y + h + 8); j++) {
    for (let i = Math.max(0, x - 8); i < Math.min(img.w, x + w + 8); i++) {
      if (i >= x && i < x + w && j >= y && j < y + h) continue;
      const v = img.p[j * img.w + i];
      if (v >>> 24) {
        licht += luma(v);
        n++;
      }
    }
  }
  return n ? licht / n : null;
}

export function rangwert(m, namen, n, karten) {
  const s = namen.join(' ').toLowerCase(),
    { figur, delta } = m;
  const soll = /(?:^|_)(?:door|double_doors|doorway|doors|tuer|tür)(?:_|$)|zugtuer/.test(s)
    ? 1.3
    : /tisch|(?:^|_)tables?(?:_|$)/.test(s)
      ? 0.5
      : /gas_lantern|strassenlampe|street_lamp|double_lamp|lamp_lit|lamp_frost|gaslaterne|strassenlaterne|streetlamp|lamp_post|lamppost/.test(
            s,
          )
        ? 1.6
        : null;
  const flach =
    2 * Math.min(1, m.anteil / 40) + Math.min(3, Math.log2(1 + m.gross) * 0.55) + Math.min(4, 2 * m.block);
  const rauschen =
    Math.min(5, Math.max(0, Math.log2(m.farben / 40)) * 2) + Math.min(3, (12 * m.einzel) / m.deck);
  const rand = Math.min(5, (30 * m.halb) / m.deck) + Math.min(5, 0.65 * m.tuerkis);
  const kontrast = Math.min(1, Math.max(0, Math.abs(delta) - 45) / 45);
  const mass = soll ? Math.min(1.5, Math.max(0, Math.abs(figur / soll - 1) - 0.25) * 2) : 0;
  const haeufigkeit = round(1 + Math.log2(n) * 0.55 + Math.log2(karten.length) * 0.45);
  const mangel = round(flach + rauschen + rand + kontrast + mass);
  return { soll, mangel, haeufigkeit, wert: round(mangel * haeufigkeit) };
}
