/**
 * Seb 27.12.: Optik-Durchsicht K1–K3 + K4-Einstieg (Tafeln M1–M35, alle mit „Ja“ beantwortet; Bilder in
 * grafik-kunst/vergleiche/optik-aussortieren-2712/). Hier die Fälle, die ohne neue Grafik lösbar sind und an der Deko
 * oder am Kartenraster hängen. Bodenkacheln (Schachbrett, Flecken, Pfeile, Brandfeld, Tapetenkante) stehen in weltThemen.js.
 * Läuft nach allen Kulissen und nach applyPzMoebel, vor applyWandObjekte.
 */

/** M3: der Salzwatt-Nebel war ein grobes Schachbrettmuster über der Karte. Bis neue Nebelbilder kommen: weg. */
const WEG = {
  wx_salzwatt: /^s_salzwatt_props_mist_/,
};

/**
 * M32: Leere Grabsteine standen mitten auf dem Kalkmarkt ohne Friedhof. Ein unbeschrifteter Stein gehört zum Steinmetz:
 * Steine, die nicht neben einer Werkstatt stehen, fallen weg; neben jede Werkstatt kommt genau einer.
 * (Unterschicht: das sind die Gräber der Verschütteten, die bleiben, bekommen aber über Paket QI eine Inschrift.)
 */
function grabsteineZumSteinmetz(m) {
  const werkstatt = m.decor.filter((d) => d.sprite === 'dsp_kalkmarkt_stonemason_workshop');
  const stein = /^dsp_kalkmarkt_blank_gravestone_/;
  const steine = m.decor.filter((d) => stein.test(d.sprite));
  if (!werkstatt.length || !steine.length) return;
  const vorlage = steine[0];
  m.decor = m.decor.filter((d) => !stein.test(d.sprite));
  werkstatt.forEach((w, i) => {
    m.decor.push({ ...vorlage, sprite: steine[i % steine.length].sprite, tile: [w.tile[0] - 3, w.tile[1]] });
  });
}

/**
 * M6: In der Versunkenen Altstadt lagen kleine Wasserlachen (1–4 Felder) als eckige Kachelblöcke auf dem Pflaster.
 * Lachen, die weder den Rand noch einen größeren Priel berühren, werden Pflaster. Gilt nur für das Kartenraster.
 */
function kleineLachenWeg(m, maxFelder = 4, boden = 'g') {
  const H = m.rows.length;
  const W = m.rows[0].length;
  const g = m.rows.map((r) => r.split(''));
  const gesehen = new Set();
  for (let y = 1; y < H - 1; y += 1) {
    for (let x = 1; x < W - 1; x += 1) {
      if (g[y][x] !== '~' || gesehen.has(`${x},${y}`)) continue;
      const feld = [];
      const offen = [[x, y]];
      let rand = false;
      gesehen.add(`${x},${y}`);
      while (offen.length) {
        const [cx, cy] = offen.pop();
        feld.push([cx, cy]);
        if (cx === 0 || cy === 0 || cx === W - 1 || cy === H - 1) rand = true;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H || g[ny][nx] !== '~' || gesehen.has(`${nx},${ny}`)) continue;
          gesehen.add(`${nx},${ny}`);
          offen.push([nx, ny]);
        }
      }
      if (!rand && feld.length <= maxFelder) for (const [fx, fy] of feld) g[fy][fx] = boden;
    }
  }
  m.rows = g.map((r) => r.join(''));
}

export function applyOptikAussortieren(content) {
  const maps = content.maps ?? {};
  for (const [id, re] of Object.entries(WEG)) {
    const m = maps[id];
    if (m?.decor) m.decor = m.decor.filter((d) => !re.test(d.sprite));
  }
  if (maps.ds_kalkmarkt?.decor) grabsteineZumSteinmetz(maps.ds_kalkmarkt);
  if (maps.wx_altstadt?.rows) kleineLachenWeg(maps.wx_altstadt);
}
