// Lebendiger Titelbildschirm: zeichnet die Stimmung aus core/TitelStimmung.js über die Kulisse des Hauptmenüs.
//  - HTML-Ebenen (titelFxHtml): Abdunklung nach Tageszeit/Wetter, Lichthöfe an Laternen und Fenstern der Kapitelbilder,
//    Dunst bei Nebel, nasses Pflaster mit Spiegelungen, liegender Schnee.
//  - Eine kleine Pixel-Leinwand (320×180, hochskaliert) für Regen mit Spritzern, Schnee, Treibgut im Wind, Glimmen und Blitze.
//    Läuft mit 30 bzw. (sparsam) 20 Bildern je Sekunde, schläft bei verstecktem Tab und hört auf, sobald die Kulisse weg ist.
//    Wettereffekte „aus“ oder reduzierte Bewegung: keine Leinwand-Schleife.
//  - Ohne Maus (Handy, Gamepad) wiegt sich die Parallaxe langsam von selbst.
import { cssFarbe } from '../core/TitelStimmung.js';

const W = 320;
const H = 180;
const pct = (v, of) => `${((v / of) * 100).toFixed(2)}%`;

/** Zusätzliche Ebenen der Kulisse (vor den Schwebeteilchen eingefügt). */
export function titelFxHtml(st) {
  if (!st) return '';
  const lampen = st.lampen.map(([x, y, d, tiefe], i) => `<div class="tl tf-lampe${tiefe ? ` d${tiefe}` : ''}" style="left:${pct(x - d / 2, 480)};top:${pct(y - d / 2, 270)};width:${pct(d, 480)};height:${pct(d, 270)}"><i style="animation-delay:-${((i * 1.37) % 4).toFixed(2)}s;animation-duration:${(3 + ((i * 0.9) % 2.4)).toFixed(2)}s"></i></div>`).join('');
  const nass = st.pegel.nass > 0.15 ? `<div class="tl tf-nass" style="opacity:${(0.25 + st.pegel.nass * 0.45).toFixed(2)}"></div>` : '';
  const schnee = st.pegel.schnee > 0.15 ? `<div class="tl tf-schnee" style="opacity:${(0.2 + st.pegel.schnee * 0.5).toFixed(2)}"></div>` : '';
  const dunst = st.nebel >= 0.3 ? `<div class="tl tf-dunst${st.nebelnacht ? ' gruen' : ''}" style="opacity:${(st.nebel * 0.55).toFixed(2)}"></div>` : '';
  const daemmer = st.zeit === 'abend' || st.zeit === 'morgengrauen' ? `<div class="tl tf-daemmer ${st.zeit}"></div>` : '';
  return `<div class="tl tf-tint" style="background:${cssFarbe(st.tint.farbe)};opacity:${st.tint.dunkel.toFixed(2)}"></div>${daemmer}${dunst}${nass}${schnee}${lampen}<canvas class="tl tf-canvas" width="${W}" height="${H}"></canvas>`;
}

/** Daten-Attribute der Kulisse (CSS reagiert darauf: Lichtstärke, Regen-Streifen der AE-Bilder, dichter Nebel). */
export function titelFxAttrs(scene, st) {
  if (!st) return;
  scene.dataset.tf = '1';
  scene.dataset.wetter = st.wetter;
  scene.dataset.zeit = st.zeit;
  if (st.nebel >= 0.9) scene.dataset.nebel = 'dicht';
  scene.style.setProperty('--tf-licht', st.lichter.toFixed(2));
}

const rnd = (a, b) => a + Math.random() * (b - a);
const rgb = (n, a) => `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;

/**
 * Leinwand-Schleife starten. Gibt { start, stop } zurück (auch an scene.titelFx), start ist idempotent:
 * Ui.attachTitleScene ruft es nach jedem Ansichtswechsel auf.
 */
export function startTitelFx(scene, st, { stufe = 'voll' } = {}) {
  const ctl = { start() {}, stop() {} };
  scene.titelFx = ctl;
  titelFxAttrs(scene, st);
  const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const canvas = scene.querySelector('.tf-canvas');
  const ctx = canvas?.getContext?.('2d');
  if (!st || !ctx) return ctl;
  const fps = stufe === 'sparsam' ? 20 : 30;
  const sturm = st.wetter === 'sturm';
  const windX = (st.wind?.staerke ?? 0) * (sturm ? 1 : 0.7);

  // Teilchen anlegen
  const regen = [];
  const schnee = [];
  const funken = [];
  const treib = [];
  const spritzer = [];
  const n = st.niederschlag?.n ?? 0;
  if (st.niederschlag?.art === 'regen') for (let i = 0; i < n; i++) regen.push({ x: rnd(-20, W + 20), y: rnd(-H, H), v: rnd(sturm ? 300 : 220, sturm ? 380 : 290), len: rnd(4, sturm ? 9 : 7) });
  if (st.niederschlag?.art === 'schnee') for (let i = 0; i < n; i++) schnee.push({ x: rnd(0, W), y: rnd(0, H), v: rnd(10, 24), p: rnd(0, 6.28), s: Math.random() < 0.25 ? 2 : 1 });
  for (let i = 0; i < st.glimmen; i++) funken.push({ x: rnd(0, W), y: rnd(H * 0.35, H), vx: rnd(-4, 4), vy: rnd(-7, -2), p: rnd(0, 6.28), f: rnd(0.6, 1.4) });
  const arten = st.wind?.arten ?? [];
  for (let i = 0; i < (arten.length ? st.wind.n : 0); i++) {
    const a = arten[i % arten.length];
    const f = a.farben[Math.floor(Math.random() * a.farben.length)];
    treib.push({ x: rnd(0, W), y: rnd(H * 0.3, H), vx: rnd(30, 70) * (st.wind.staerke + 0.2), p: rnd(0, 6.28), hell: f[0], dunkel: f[1], w: a.art === 'asche' || a.art === 'salz' ? 1 : 2 });
  }
  const funkFarbe = st.gluehwuermchen ? 0xd8f070 : st.seq <= 4 ? 0x6fe0d0 : 0xf0c070;
  let blitz = 0;
  let blitzNext = rnd(4, 9);

  function step(dt) {
    for (const r of regen) {
      r.y += r.v * dt; r.x -= r.v * dt * (0.12 + windX * 0.35);
      const boden = H - 18 + (r.len * 3) % 18;
      if (r.y > boden) {
        if (st.pegel.nass > 0.2 && spritzer.length < 40) spritzer.push({ x: r.x, y: boden, t: 0.14 });
        r.y = rnd(-30, -4); r.x = rnd(-10, W + 60);
      }
    }
    for (let i = spritzer.length - 1; i >= 0; i--) if ((spritzer[i].t -= dt) <= 0) spritzer.splice(i, 1);
    for (const s of schnee) {
      s.y += s.v * dt; s.p += dt * 1.4; s.x += (Math.sin(s.p) * 6 - windX * 14) * dt;
      if (s.y > H) { s.y = -2; s.x = rnd(0, W); }
      if (s.x < -4) s.x = W + 2;
    }
    for (const f of funken) {
      f.p += dt * f.f; f.x += (f.vx + Math.sin(f.p * 1.3) * 3) * dt; f.y += f.vy * dt;
      if (f.y < H * 0.2 || f.x < -4 || f.x > W + 4) { f.y = rnd(H * 0.7, H); f.x = rnd(0, W); }
    }
    for (const t of treib) {
      t.p += dt * 4; t.x += t.vx * dt; t.y += Math.sin(t.p) * 10 * dt + 2 * dt;
      if (t.x > W + 4) { t.x = -4; t.y = rnd(H * 0.3, H); }
      if (t.y > H) t.y = H * 0.35;
    }
    if (st.blitz) {
      blitzNext -= dt;
      if (blitzNext <= 0) { blitz = 1; blitzNext = rnd(7, 16); }
      blitz = Math.max(0, blitz - dt * 3.2);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (regen.length) {
      ctx.strokeStyle = st.nebelnacht ? 'rgba(170,210,180,0.42)' : 'rgba(176,196,226,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const k = 0.12 + windX * 0.35;
      for (const r of regen) { ctx.moveTo(Math.round(r.x) + 0.5, Math.round(r.y)); ctx.lineTo(Math.round(r.x + r.len * k) + 0.5, Math.round(r.y - r.len)); }
      ctx.stroke();
      ctx.fillStyle = 'rgba(200,215,240,0.55)';
      for (const s of spritzer) { const w = s.t > 0.07 ? 1 : 2; ctx.fillRect(Math.round(s.x) - w, Math.round(s.y) - (s.t > 0.07 ? 1 : 0), 1, 1); ctx.fillRect(Math.round(s.x) + w, Math.round(s.y) - (s.t > 0.07 ? 1 : 0), 1, 1); }
    }
    if (schnee.length) {
      ctx.fillStyle = 'rgba(240,244,252,0.85)';
      for (const s of schnee) ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    for (const t of treib) {
      ctx.fillStyle = rgb(Math.sin(t.p) > 0 ? t.hell : t.dunkel, 0.9);
      ctx.fillRect(Math.round(t.x), Math.round(t.y), Math.sin(t.p * 0.5) > -0.3 ? t.w : 1, 1);
    }
    for (const f of funken) {
      const a = 0.35 + 0.45 * Math.max(0, Math.sin(f.p * 2));
      ctx.fillStyle = rgb(funkFarbe, a * 0.25);
      ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y) - 1, 3, 3);
      ctx.fillStyle = rgb(funkFarbe, a);
      ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
    }
    if (blitz > 0) {
      const a = blitz > 0.7 ? 0.42 : blitz > 0.5 ? 0.08 : blitz > 0.35 ? 0.3 : blitz * 0.4; // zweimal zucken, dann ausklingen
      ctx.fillStyle = `rgba(214,224,255,${a.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Parallaxe ohne Maus: langsames Wiegen (Handy, Gamepad); eine Mausbewegung übernimmt für ein paar Sekunden
  let pxAlt = null;
  let t0 = null;
  function wiegen(t) {
    if (still) return;
    if (t - (scene.mausZeit ?? -1e9) < 4000) { t0 = null; return; } // Maus führt
    t0 ??= t - Math.asin(Math.max(-1, Math.min(1, (parseFloat(scene.style.getPropertyValue('--px')) || 0) / 0.4))) * 7000; // ohne Sprung weiter
    const px = Math.round(Math.sin((t - t0) / 7000) * 40) / 100;
    if (px !== pxAlt) { pxAlt = px; scene.style.setProperty('--px', px.toFixed(2)); }
  }

  let raf = 0;
  let last = 0;
  let frames = 0;
  let sichtbar = true;
  function frame(t) {
    raf = 0;
    if (!scene.isConnected) return; // Kulisse weg (Spielstart): Schleife endet, start() weckt sie wieder
    raf = requestAnimationFrame(frame);
    if (globalThis.document?.hidden) return;
    if (t - last < 1000 / fps - 2) return;
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 1 / fps;
    last = t;
    if (frames++ % 30 === 0) sichtbar = getComputedStyle(scene).visibility !== 'hidden'; // Mitwirkende verdecken die Kulisse
    if (!sichtbar) return;
    step(dt);
    draw();
    wiegen(t);
  }
  const ruhig = still || stufe === 'aus';
  ctl.start = () => { if (!raf && !ruhig) { last = 0; raf = requestAnimationFrame(frame); } };
  ctl.stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  if (ruhig) { step(0); draw(); return ctl; } // ruhiges Standbild
  ctl.start();
  return ctl;
}
