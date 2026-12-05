/**
 * Chronik (Seb 2026-11-29): die eigene Geschichte als Zeitung aus der Nebelakte. Zeitleiste je Kapitel mit Bild,
 * Fällen, Entscheidungen, Wendepunkten, Aufstiegen und Begleitern, daneben Pfad, Rivale, Bekannte und Zahlen.
 * Pausenmenü → Fortschritt → Chronik und auf der Endkarte nach dem Abspann. „Als Bild speichern“ zeichnet dieselbe
 * Ausgabe auf eine Leinwand (PNG), „Teilen“ nutzt das Teilen-Menü des Geräts, wo es das gibt.
 * Daten: core/Chronik.js, Texte: data/chronik.js (englisch über src/i18n/en/chronik.json).
 */
import { chronikDaten } from '../core/Chronik.js';
import { ersterAbsatz } from '../core/QuestBuch.js';
import { ct } from '../data/chronik.js';
import { zeitText } from './StatistikUi.js';
import { getLang, tr } from '../core/I18n.js';
import { sceneUrl, endingImageUrl } from '../world/assets.js';
import { esc } from './esc.js';

const tsd = (n) => Math.round(n ?? 0).toLocaleString(getLang() === 'en' ? 'en-GB' : 'de-DE');
const seqText = (q) => (q == null ? 'ohne Pfad' : `Seq ${q}`);

/** Bild-URL eines Kapitels: Schlussbild des letzten Falls, sonst Kapitelkarte bzw. Szene. */
export function kapitelBildUrl(k) {
  const e = k.bild?.ende;
  return (e && endingImageUrl(e.id, e.fall)) || (k.bild?.szene ? sceneUrl(k.bild.szene) : null);
}

// --- Zeilen (gemeinsam für HTML und Bild) ----------------------------------------------------------------------------

/** Ein Eintrag als { marke, kopf, unter, wahl: [] } in deutschen Teiltexten (übersetzt wird beim Anzeigen). */
export function eintragZeilen(e) {
  if (e.art === 'wende' || e.art === 'fall') return { marke: ct(e.art === 'wende' ? 'wende' : 'fall'), kopf: [e.titel], ende: e.text, unter: zusammenfassung(e), fertig: getLang() === 'en', wahl: e.wahl ?? [] };
  if (e.art === 'aufstieg') return { marke: ct('aufstieg'), kopf: [e.wer, `${seqText(e.von)} → ${seqText(e.bis)}`, e.titel].filter(Boolean), unter: e.pfad, wahl: [] };
  if (e.art === 'pfad') return { marke: ct('pfad_gewaehlt'), kopf: [e.wer, e.pfad].filter(Boolean), unter: [seqText(e.bis), e.titel].filter(Boolean).join(' · '), wahl: [] };
  if (e.art === 'begleiter') return { marke: ct('begleiter'), kopf: [e.titel], unter: e.wert ? vertrauen(e.wert) : '', wahl: [] };
  if (e.art === 'verzicht') return { marke: ct('wende'), kopf: [ct('verzicht')], unter: '', wahl: [] };
  return null;
}

/** Erster Absatz des Endtextes. Englisch: erst den ganzen Text übersetzen (das Wörterbuch kennt ganze Endtexte), dann kürzen. */
function zusammenfassung(e) {
  if (getLang() === 'en' && e.endeText) {
    const en = tr(e.endeText);
    if (en && en !== e.endeText) return ersterAbsatz(en, 200);
  }
  return e.zusammenfassung ?? '';
}

const vertrauen = (v) => (v < 0 ? `Vertrauen −${Math.abs(v)}` : `Vertrauen ${v}`);
const RIVALE_STATUS = { rivale: 'rivale_rivale', verbuendet: 'rivale_verbuendet', erledigt: 'rivale_erledigt', fort: 'rivale_fort' };

function begleiterZeile(b) {
  if (b.art === 'gefaehrte') return { name: b.name, art: ct('gefaehrte'), info: vertrauen(b.wert) };
  if (b.art === 'einzelgaenger') return { name: b.name, art: ct(b.status === 'feind' ? 'feind' : 'freund'), info: [ct('einzelgaenger'), b.pfad].filter(Boolean).join(' · ') };
  return { name: b.name, art: ct('freund'), info: '' };
}

function zahlenListe(z) {
  return [
    [ct('spielzeit'), zeitText(z.zeit)],
    [ct('faelle'), tsd(z.faelle)],
    [ct('neben'), tsd(z.neben)],
    [ct('kaempfe'), tsd(z.kaempfe)],
    [ct('siege'), tsd(z.siege)],
    [ct('schlag'), tsd(z.schlag)],
    [ct('schaden'), tsd(z.schaden)],
    ...(z.erfolge ? [[ct('erfolge'), `${z.erfolge.n}/${z.erfolge.alle}`]] : []),
  ];
}

// --- HTML ------------------------------------------------------------------------------------------------------------

const sp = (s, name = false) => (s ? `<span${name ? ' data-no-tr' : ''}>${esc(s)}</span>` : '');
const spieler = (d, p) => (d.koop ? `<b class="ch-wer p${p.n}">${sp(p.name)}</b> ` : '');

function eintragHtml(e) {
  const z = eintragZeilen(e);
  if (!z) return '';
  const kopf = z.kopf.map((t) => sp(t)).join('<i> · </i>');
  return `<li class="ch-e ch-${e.art}">
    <span class="ch-marke">${esc(z.marke)}</span>
    <div class="ch-etext"><b>${kopf}</b>${z.ende ? `<i> · </i><span class="ch-ende">${esc(z.ende)}</span>` : ''}
      ${z.unter ? `<p class="ch-unter"${z.fertig ? ' data-no-tr' : ''}>${esc(z.unter)}</p>` : ''}
      ${z.wahl.length ? `<ul class="ch-wahl">${z.wahl.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
    </div></li>`;
}

function kapitelHtml(k) {
  const url = kapitelBildUrl(k);
  const stempel = k.fertig ? `<span class="ch-stempel">${ct('abgeschlossen')}</span>` : k.laufend ? `<span class="ch-stempel laeuft">${ct('laeuft')}</span>` : '';
  const meta = [k.zeit != null ? zeitText(k.zeit) : '', k.siege != null ? `${tsd(k.siege)} Siege` : ''].filter(Boolean);
  return `<section class="ch-kap${k.laufend ? ' laufend' : ''}">
    <span class="ch-punkt" aria-hidden="true"></span>
    ${url ? `<img class="ch-bild" src="${url}" alt="" loading="lazy" onerror="this.remove()">` : ''}
    <div class="ch-kaptext">
      <header><span class="ch-kapnr">Kapitel ${k.n}</span><h3>${esc(k.name)}</h3>${stempel}</header>
      ${meta.length ? `<div class="ch-kapmeta">${meta.map((m) => sp(m)).join('<i> · </i>')}</div>` : ''}
      ${k.eintraege.length ? `<ul class="ch-liste">${k.eintraege.map(eintragHtml).join('')}</ul>` : `<p class="ch-leer">${ct('noch_nichts')}</p>`}
    </div>
  </section>`;
}

function pfadHtml(d) {
  return d.spieler.map((p) => {
    if (!p.pfad) return `<div class="ch-pfad">${spieler(d, p)}<p class="ch-leer">${ct('ohne_pfad')}</p></div>`;
    const leiter = p.pfad.leiter.map((l) => `<li class="${l.seq === p.pfad.seq ? 'jetzt' : ''}"><b>${l.seq}</b> ${sp(l.name)}</li>`).join('');
    return `<div class="ch-pfad">${spieler(d, p)}<h4>${esc(p.pfad.name)}</h4>
      <div class="ch-pfadseq"><span>Sequenz ${p.pfad.seq}</span><i> · </i>${sp(p.pfad.seqName)}</div>
      ${p.pfad.wechselVon ? `<div class="ch-klein">${sp(p.pfad.wechselVon)} →</div>` : ''}
      <ol class="ch-leiter">${leiter}</ol></div>`;
  }).join('');
}

function rivaleHtml(d) {
  const r = d.spieler.filter((p) => p.rivale);
  if (!r.length) return `<p class="ch-leer">${ct('kein_rivale')}</p>`;
  return r.map((p) => `<div class="ch-rivale">${spieler(d, p)}<b>${sp(p.rivale.name, true)}</b>
    <span class="ch-status s-${p.rivale.status}">${ct(RIVALE_STATUS[p.rivale.status])}</span>
    <div class="ch-klein">${sp(p.rivale.pfad)}${p.rivale.seq != null ? `<i> · </i>${sp(seqText(p.rivale.seq))}` : ''}</div>
    <div class="ch-klein">${sp(`${p.rivale.siege} Siege · ${p.rivale.niederlagen} Niederlagen`)}</div></div>`).join('');
}

function begleiterHtml(d) {
  if (!d.begleiter.length) return `<p class="ch-leer">${ct('keine_begleiter')}</p>`;
  return `<ul class="ch-begl">${d.begleiter.map((b) => {
    const z = begleiterZeile(b);
    return `<li><b>${esc(z.name)}</b> <span class="ch-status s-${b.status ?? b.art}">${esc(z.art)}</span>${z.info ? `<div class="ch-klein">${sp(z.info)}</div>` : ''}</li>`;
  }).join('')}</ul>`;
}

function zahlenHtml(d) {
  return `<dl class="ch-zahlen">${zahlenListe(d.zahlen).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${sp(v)}</dd></div>`).join('')}</dl>
    ${d.zahlen.schlagGegner ? `<p class="ch-klein">${ct('schlag')}: ${sp(d.zahlen.schlagGegner)}</p>` : ''}
    ${d.zahlen.seit ? `<p class="ch-klein">${ct('seit')}</p>` : ''}`;
}

function kopfZeile(d) {
  return d.spieler.map((p) => `${d.koop ? `<b>${sp(p.name)}</b>: ` : ''}${p.pfad ? `${sp(p.pfad.name)}<i> · </i>${sp(`Sequenz ${p.pfad.seq}`)}` : sp(ct('ohne_pfad'))}`).join('<i> &nbsp;|&nbsp; </i>');
}

/** Die ganze Zeitung (ohne Knöpfe). */
export function chronikHtml(d) {
  return `<article class="ch-zeitung">
    <header class="ch-kopf">
      <div class="ch-kopfzeile"><span>${ct(d.spielEnde ? 'ausgabe_ende' : 'ausgabe')}</span><span>${sp(zeitText(d.zahlen.zeit))}</span></div>
      <h1 class="ch-name">${ct('zeitung')}</h1>
      <div class="ch-linie"></div>
      <div class="ch-kicker">${ct(d.koop ? 'kicker_koop' : 'kicker')}</div>
      <h2 class="ch-titel">${ct('titel')}</h2>
      <div class="ch-wer-zeile">${kopfZeile(d)}</div>
    </header>
    <div class="ch-spalten">
      <div class="ch-haupt">
        <h4 class="ch-rubrik">${ct('zeitleiste')}</h4>
        ${d.leer && d.kapitel.every((k) => !k.eintraege.length) ? `<p class="ch-leer">${ct('kein_kapitel')}</p>` : ''}
        <div class="ch-zeit">${d.kapitel.map(kapitelHtml).join('')}</div>
      </div>
      <aside class="ch-rand">
        <h4 class="ch-rubrik">${ct('pfad')}</h4>${pfadHtml(d)}
        <h4 class="ch-rubrik">${ct('rivale')}</h4>${rivaleHtml(d)}
        <h4 class="ch-rubrik">${ct('begleiter_titel')}</h4>${begleiterHtml(d)}
        <h4 class="ch-rubrik">${ct('zahlen')}</h4>${zahlenHtml(d)}
      </aside>
    </div>
    <footer class="ch-fuss">${ct('fuss')}</footer>
  </article>`;
}

// --- Fenster ---------------------------------------------------------------------------------------------------------

const kannTeilen = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function'
  && (() => { try { return navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] }); } catch { return false; } })();

/**
 * Öffnet die Chronik. zurueck: 'pause' (Pausenmenü → Fortschritt), 'abspann' (Endkarte nach dem Abspann) oder null.
 */
export function showChronik(ui, { zurueck = null } = {}) {
  const d = chronikDaten(ui.state);
  ui.chronik = { zurueck, daten: d };
  const el = ui.open('chronik', `${chronikHtml(d)}
    <div class="ch-knoepfe">
      <button data-act="bild">${ct('bild_speichern')}</button>
      ${kannTeilen() ? `<button data-act="teilen">${ct('teilen')}</button>` : ''}
      <button class="primary" data-act="zu">${ct('schliessen')} <span class="key">Esc</span><span class="key pad-only" data-pad="B" data-pad-fest>B</span></button>
    </div>`, 'chronik');
  el.querySelector('[data-act=zu]').onclick = () => chronikSchliessen(ui);
  el.querySelector('[data-act=bild]').onclick = () => chronikExport(ui, false);
  el.querySelector('[data-act=teilen]')?.addEventListener('click', () => chronikExport(ui, true));
}

export function chronikSchliessen(ui) {
  const zurueck = ui.chronik?.zurueck;
  ui.chronik = null;
  if (zurueck === 'pause') ui.afterClose = () => ui.openPause('', { view: 'fortschritt', focus: 'chronik' });
  else if (zurueck === 'abspann') ui.afterClose = () => ui.abspannEndkarte?.();
  ui.close();
}

/** Tasten: Esc/E schließen, ↑/↓ blättern. */
export function chronikKey(ui, k) {
  if (k === 'escape' || k === 'e') { chronikSchliessen(ui); return true; }
  const panel = ui.layer?.querySelector('.panel.chronik');
  if (panel && (k === 'arrowdown' || k === 'arrowup' || k === 's' || k === 'w')) { panel.scrollTop += (k === 'arrowdown' || k === 's' ? 1 : -1) * 80; return true; }
  return false;
}

export function chronikDateiname(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `nebelakten-chronik-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.png`;
}

async function chronikExport(ui, teilen) {
  const d = ui.chronik?.daten ?? chronikDaten(ui.state);
  let blob = null;
  try {
    const canvas = await chronikLeinwand(d);
    blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  } catch (e) { console.warn('Chronik als Bild:', e); }
  if (!blob) { ui.toast?.(ct('bild_fehler'), 'warn'); return; }
  const name = chronikDateiname();
  if (teilen) {
    try {
      await navigator.share({ files: [new File([blob], name, { type: 'image/png' })], title: tr(ct('zeitung')), text: tr(ct('teilen_text')) });
      ui.toast?.(ct('geteilt'));
      return;
    } catch (e) {
      if (e?.name === 'AbortError') return; // Teilen abgebrochen
    }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  ui.toast?.(ct('bild_fertig'), 'gold');
}

// --- Bild (Leinwand) -------------------------------------------------------------------------------------------------

const W = 1200;
const RAND = 56;
const PAPIER = '#ebe0c4';
const TINTE = '#2a2018';
const BLASS = '#6f5b44';
const ROT = '#8e2f22';
const KOPF = '"Pixelify Sans", ui-monospace, monospace';
const TEXT = 'Georgia, "Times New Roman", serif';

const ladeBild = (url) => new Promise((res) => {
  if (!url) { res(null); return; }
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = () => res(null);
  img.src = url;
});

/** Zeilenumbruch nach Breite. */
function umbrechen(ctx, text, breite) {
  const out = [];
  for (const absatz of String(text ?? '').split('\n')) {
    let zeile = '';
    for (const wort of absatz.split(/\s+/).filter(Boolean)) {
      const probe = zeile ? `${zeile} ${wort}` : wort;
      if (ctx.measureText(probe).width > breite && zeile) { out.push(zeile); zeile = wort; } else zeile = probe;
    }
    out.push(zeile);
  }
  return out;
}

/** Zeichnet die Chronik auf eine Leinwand (zweimal: erst messen, dann zeichnen). Gibt das Canvas zurück. */
export async function chronikLeinwand(d, { t = (s) => tr(s) } = {}) {
  try { await document.fonts?.load?.(`28px ${KOPF}`); } catch { /* Schrift fehlt: Ersatzschrift */ }
  const bilder = await Promise.all(d.kapitel.map((k) => ladeBild(kapitelBildUrl(k))));
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = 400;
  const mess = zeichne(canvas.getContext('2d'), d, bilder, t, false);
  canvas.height = Math.ceil(mess);
  zeichne(canvas.getContext('2d'), d, bilder, t, true);
  return canvas;
}

function zeichne(ctx, d, bilder, t, malen) {
  const H = ctx.canvas.height;
  if (malen) {
    ctx.fillStyle = PAPIER;
    ctx.fillRect(0, 0, W, H);
    // Altes Papier: leichte Flecken
    for (let i = 0; i < 90; i++) {
      const x = (i * 7919) % W;
      const y = (i * 104729) % H;
      ctx.fillStyle = `rgba(120, 90, 50, ${0.02 + (i % 5) * 0.008})`;
      ctx.fillRect(x, y, 4 + (i % 7) * 3, 4 + (i % 5) * 3);
    }
    ctx.strokeStyle = TINTE;
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.lineWidth = 1;
    ctx.strokeRect(26, 26, W - 52, H - 52);
  }
  const text = (s, x, y, { font = `20px ${TEXT}`, farbe = TINTE, align = 'left' } = {}) => {
    if (!malen) return;
    ctx.font = font;
    ctx.fillStyle = farbe;
    ctx.textAlign = align;
    ctx.fillText(s, x, y);
  };
  const linie = (y, dick = 2, x0 = RAND, x1 = W - RAND) => { if (malen) { ctx.fillStyle = TINTE; ctx.fillRect(x0, y, x1 - x0, dick); } };
  const absatz = (s, x, y, breite, font, farbe = TINTE, zh = 26, max = 99) => {
    ctx.font = font;
    let zeilen = umbrechen(ctx, s, breite);
    if (zeilen.length > max) zeilen = [...zeilen.slice(0, max - 1), `${zeilen[max - 1]} …`];
    zeilen.forEach((z, i) => text(z, x, y + i * zh, { font, farbe }));
    return y + zeilen.length * zh;
  };

  // Kopf
  let y = 70;
  text(t(ct(d.spielEnde ? 'ausgabe_ende' : 'ausgabe')).toUpperCase(), RAND, y, { font: `18px ${KOPF}`, farbe: BLASS });
  text(t(zeitText(d.zahlen.zeit)), W - RAND, y, { font: `18px ${KOPF}`, farbe: BLASS, align: 'right' });
  y += 12;
  linie(y, 2);
  y += 88;
  text(t(ct('zeitung')), W / 2, y, { font: `82px ${KOPF}`, align: 'center' });
  y += 22;
  linie(y, 4);
  linie(y + 8, 1);
  y += 46;
  text(t(ct(d.koop ? 'kicker_koop' : 'kicker')).toUpperCase(), W / 2, y, { font: `20px ${KOPF}`, farbe: ROT, align: 'center' });
  y += 50;
  text(t(ct('titel')), W / 2, y, { font: `italic 44px ${TEXT}`, align: 'center' });
  y += 38;
  const wer = d.spieler.map((p) => `${d.koop ? `${t(p.name)}: ` : ''}${p.pfad ? `${t(p.pfad.name)} · ${t(`Sequenz ${p.pfad.seq}`)} · ${t(p.pfad.seqName)}` : t(ct('ohne_pfad'))}`).join('   |   ');
  y = absatz(wer, RAND, y, W - 2 * RAND, `20px ${TEXT}`, BLASS, 26) + 6;
  linie(y, 2);
  y += 44;

  // Zeitleiste
  text(t(ct('zeitleiste')).toUpperCase(), RAND, y, { font: `22px ${KOPF}`, farbe: ROT });
  y += 24;
  const BX = RAND + 34;
  const BW = 300;
  const TX = BX + BW + 28;
  const TW = W - RAND - TX;
  const startY = y;
  d.kapitel.forEach((k, i) => {
    const y0 = y + 10;
    const img = bilder[i];
    let bildUnten = y0;
    if (img) {
      const bh = Math.round((BW * img.height) / img.width);
      if (malen) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, BX, y0, BW, bh);
        ctx.strokeStyle = TINTE;
        ctx.lineWidth = 2;
        ctx.strokeRect(BX, y0, BW, bh);
        if (!k.fertig && !k.laufend) { ctx.fillStyle = 'rgba(235,224,196,0.5)'; ctx.fillRect(BX, y0, BW, bh); }
      }
      bildUnten = y0 + bh;
    }
    if (malen) { // Punkt auf der Zeitleiste
      ctx.fillStyle = k.fertig ? TINTE : k.laufend ? ROT : PAPIER;
      ctx.strokeStyle = TINTE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(RAND + 8, y0 + 14, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    let ty = y0 + 18;
    text(t(`Kapitel ${k.n}`).toUpperCase(), TX, ty, { font: `16px ${KOPF}`, farbe: BLASS });
    const stempel = k.fertig ? ct('abgeschlossen') : k.laufend ? ct('laeuft') : '';
    if (stempel && malen) {
      ctx.save();
      ctx.font = `18px ${KOPF}`;
      const sw = ctx.measureText(t(stempel).toUpperCase()).width + 18;
      ctx.translate(W - RAND - sw / 2, ty);
      ctx.rotate(-0.06);
      ctx.strokeStyle = ROT;
      ctx.lineWidth = 2;
      ctx.strokeRect(-sw / 2, -20, sw, 28);
      ctx.fillStyle = ROT;
      ctx.textAlign = 'center';
      ctx.fillText(t(stempel).toUpperCase(), 0, 0);
      ctx.restore();
    }
    ty += 34;
    text(t(k.name), TX, ty, { font: `bold 30px ${TEXT}` });
    const meta = [k.zeit != null ? t(zeitText(k.zeit)) : '', k.siege != null ? t(`${tsd(k.siege)} Siege`) : ''].filter(Boolean).join(' · ');
    if (meta) { ty += 26; text(meta, TX, ty, { font: `17px ${TEXT}`, farbe: BLASS }); }
    ty += 14;
    if (!k.eintraege.length) ty = absatz(t(ct('noch_nichts')), TX, ty + 22, TW, `italic 19px ${TEXT}`, BLASS) - 4;
    for (const e of k.eintraege.slice(0, 7)) {
      const z = eintragZeilen(e);
      if (!z) continue;
      ty += 30;
      text(t(z.marke).toUpperCase(), TX, ty, { font: `14px ${KOPF}`, farbe: e.art === 'wende' || e.art === 'verzicht' ? ROT : BLASS });
      ty += 22;
      const kopf = z.kopf.map((s) => t(s)).join(' · ') + (z.ende ? ` · ${t(z.ende)}` : '');
      ty = absatz(kopf, TX, ty, TW, `bold 20px ${TEXT}`, TINTE, 25, 3) - 25;
      if (z.unter) ty = absatz(z.fertig ? z.unter : t(z.unter), TX, ty + 25, TW, `italic 18px ${TEXT}`, BLASS, 23, e.art === 'wende' ? 4 : 2) - 23;
      for (const w of z.wahl.slice(0, 2)) ty = absatz(`» ${t(w)}`, TX + 14, ty + 25, TW - 14, `18px ${TEXT}`, TINTE, 23, 2) - 23;
    }
    if (k.eintraege.length > 7) { ty += 28; text(`+ ${k.eintraege.length - 7}`, TX, ty, { font: `18px ${TEXT}`, farbe: BLASS }); }
    y = Math.max(bildUnten, ty) + 26;
    if (i < d.kapitel.length - 1) { linie(y, 1, TX, W - RAND); y += 4; }
  });
  if (malen && d.kapitel.length) { ctx.fillStyle = TINTE; ctx.fillRect(RAND + 6, startY + 24, 4, Math.max(0, y - startY - 50)); }
  if (!d.kapitel.length) y = absatz(t(ct('kein_kapitel')), RAND, y + 20, W - 2 * RAND, `italic 20px ${TEXT}`, BLASS);
  y += 16;
  linie(y, 4);
  linie(y + 8, 1);
  y += 50;

  // Drei Spalten: Pfad · Rivale und Begleiter · Zahlen
  const SW = (W - 2 * RAND - 60) / 3;
  const sx = [RAND, RAND + SW + 30, RAND + 2 * (SW + 30)];
  const spalte = [y, y, y];
  const rubrik = (s, i) => { text(t(s).toUpperCase(), sx[i], spalte[i], { font: `20px ${KOPF}`, farbe: ROT }); spalte[i] += 34; };
  rubrik(ct('pfad'), 0);
  for (const p of d.spieler) {
    if (d.koop) { text(t(p.name), sx[0], spalte[0], { font: `bold 19px ${TEXT}` }); spalte[0] += 26; }
    if (!p.pfad) { spalte[0] = absatz(t(ct('ohne_pfad')), sx[0], spalte[0], SW, `italic 18px ${TEXT}`, BLASS) + 8; continue; }
    spalte[0] = absatz(t(p.pfad.name), sx[0], spalte[0], SW, `bold 21px ${TEXT}`, TINTE, 26);
    for (const l of p.pfad.leiter) {
      const jetzt = l.seq === p.pfad.seq;
      spalte[0] = absatz(`${l.seq}  ${t(l.name)}`, sx[0] + 8, spalte[0], SW - 8, `${jetzt ? 'bold ' : ''}18px ${TEXT}`, jetzt ? ROT : TINTE, 23, 1);
    }
    spalte[0] += 14;
  }
  rubrik(ct('rivale'), 1);
  const riv = d.spieler.filter((p) => p.rivale);
  if (!riv.length) spalte[1] = absatz(t(ct('kein_rivale')), sx[1], spalte[1], SW, `italic 18px ${TEXT}`, BLASS) + 10;
  for (const p of riv) {
    spalte[1] = absatz(`${d.koop ? `${t(p.name)}: ` : ''}${p.rivale.name}`, sx[1], spalte[1], SW, `bold 20px ${TEXT}`);
    spalte[1] = absatz(`${t(ct(RIVALE_STATUS[p.rivale.status]))} · ${t(p.rivale.pfad)}${p.rivale.seq != null ? ` · ${t(seqText(p.rivale.seq))}` : ''}`, sx[1], spalte[1], SW, `18px ${TEXT}`, BLASS, 23);
    spalte[1] = absatz(t(`${p.rivale.siege} Siege · ${p.rivale.niederlagen} Niederlagen`), sx[1], spalte[1], SW, `18px ${TEXT}`, BLASS, 23) + 12;
  }
  spalte[1] += 10;
  rubrik(ct('begleiter_titel'), 1);
  if (!d.begleiter.length) spalte[1] = absatz(t(ct('keine_begleiter')), sx[1], spalte[1], SW, `italic 18px ${TEXT}`, BLASS);
  for (const b of d.begleiter.slice(0, 8)) {
    const z = begleiterZeile(b);
    spalte[1] = absatz(t(z.name), sx[1], spalte[1], SW, `bold 19px ${TEXT}`, TINTE, 24, 1);
    spalte[1] = absatz([t(z.art), z.info ? t(z.info) : ''].filter(Boolean).join(' · '), sx[1], spalte[1], SW, `17px ${TEXT}`, BLASS, 22, 1) + 6;
  }
  rubrik(ct('zahlen'), 2);
  ctx.font = `19px ${TEXT}`;
  for (const [k, v] of zahlenListe(d.zahlen)) {
    text(t(k), sx[2], spalte[2], { font: `19px ${TEXT}` });
    text(t(v), sx[2] + SW, spalte[2], { font: `bold 19px ${TEXT}`, align: 'right' });
    if (malen) { ctx.fillStyle = 'rgba(42,32,24,0.25)'; ctx.fillRect(sx[2], spalte[2] + 8, SW, 1); }
    spalte[2] += 30;
  }
  y = Math.max(...spalte) + 20;
  linie(y, 2);
  y += 34;
  text(t(ct('fuss')), W / 2, y, { font: `italic 17px ${TEXT}`, farbe: BLASS, align: 'center' });
  text(t(d.titel), W / 2, y + 28, { font: `16px ${KOPF}`, farbe: BLASS, align: 'center' });
  return y + 70;
}
