/**
 * Ladebildschirm beim ersten Start. Das Gerüst steht in index.html (#boot), damit es sofort sichtbar ist;
 * hier kommt der Fortschritt der Phaser-Ladeliste (WorldScene.preload) dazu, wechselnde Hinweise und das Ausblenden,
 * sobald alles geladen ist und das Titelbild bereitsteht. Bis dahin nimmt das Titelmenü keine Eingaben an (ui.booting).
 */

import { LADE_TIPPS, LADE_ZITATE, LADE_STAEDTE, LADE_ECHOS, ECHO_AB_KAPITEL } from '../data/ladetexte.js';
import { ladenUrl } from '../world/assets.js';

/** Stimmungszeilen neben dem Fortschritt, während Bilder laden (Englisch über das Wörterbuch ladebildschirm.json). */
export const LADE_STIMMUNG = [
  'Gaslaternen werden entzündet …',
  'Der Nebel kriecht über das Kopfsteinpflaster …',
  'Akten werden sortiert, Spuren gesichert …',
  'Die Turmuhr von Kettlegate schlägt dreizehn …',
  'Zutaten werden abgewogen, Formeln geprüft …',
  'Irgendwo flüstert jemand deinen Namen …',
  'Die Fähre legt im Morgengrauen ab …',
  'Tinte trocknet auf frischen Steckbriefen …',
];

export const LADE_TEXTE = {
  spiel: 'Das Spiel wird geladen …',
  bilder: 'Bilder und Klänge werden geladen …',
  titel: 'Gleich geht es los …',
  karte: 'Die Karte wird geladen …',
  aufbau: 'Die Straßen füllen sich …',
  spielstand: 'Spielstand',
  neu: 'Neues Spiel',
  unterwegs: 'Unterwegs nach',
  kapitel: 'Kapitel',
};

/**
 * Balken und Prozentzahl aus demselben Wert: beide zeigen immer ganze Prozent, nie rückwärts. Bewusst ohne
 * CSS-Übergang auf der Breite – solange Phaser Bilder auspackt, ist der Hauptthread so beschäftigt, dass ein
 * Übergang ständig neu startet und der Balken weit hinter der Zahl herhinkt (vorher z. B. 43 % bei 7 % Balken).
 */
export function ladeBalken(fill, pct) {
  let shown = -1; // ganze Prozent
  return (v) => {
    const p = Math.max(shown, Math.round(Math.min(1, Math.max(0, v)) * 100));
    if (p === shown) return;
    shown = p;
    fill.style.width = `${p}%`;
    if (pct) pct.textContent = `${p} %`;
  };
}

/** Name einer Stadt für die Ladebilder (Stadtkarten-Titel ohne „Stadtkarte von“). */
export function stadtName(content, city) {
  if (!city) return '';
  return content?.cities?.[city]?.title?.replace(/^Stadtkarte von /, '') ?? city[0].toUpperCase() + city.slice(1);
}

/**
 * Hängt sich an den Ladebildschirm aus index.html. Gibt ein Objekt zurück, das WorldScene.preload mit seinem
 * Loader füttert (attach) und das sich selbst ausblendet. Ohne #boot (Tests) passiert nichts.
 */
export function bootLoader(ui, kontext = null) {
  const el = typeof document !== 'undefined' ? document.getElementById('boot') : null;
  if (!el) return { attach() {}, done: Promise.resolve() };
  ui.booting = true;
  const q = (s) => el.querySelector(s);
  const text = q('.bt-text');
  const pct = q('.bt-prozent');
  const fill = q('.bt-fuell');
  const tipp = q('.bt-ttext') ?? q('.bt-tipp');
  text.textContent = LADE_TEXTE.spiel;

  // Mit Spielstand: Bild und Kapitel der Stadt, in der er steht; Tipps nur zu dem, was schon im Lexikon frei ist
  const kx = kontext ?? ladeKontext(null);
  const kapitelEl = q('.bt-kapitel');
  if (!kx.neu && kx.city) {
    if (kapitelEl) { // zwei Spannen, damit Englisch „Kapitel 3“ und den Stadtnamen getrennt übersetzt
      const a = document.createElement('span'); a.textContent = `${LADE_TEXTE.kapitel} ${kx.kapitel}`;
      const b = document.createElement('span'); b.textContent = stadtName(ui.state?.content, kx.city);
      kapitelEl.append(a, ' · ', b);
    }
    const url = ladenUrl(kx.city, Math.floor(Math.random() * 3));
    const bild = q('.bt-bild');
    if (url && bild && url !== ladenUrl('kettlegate', 0)) {
      const img = new Image();
      img.onload = () => { bild.style.backgroundImage = `url(${url})`; bild.classList.add('da'); };
      img.src = url;
    }
  } else kapitelEl?.remove();
  const { tipps, zitate } = ladeTexte(kx);
  const stopTipp = wechsle(tipp, tipps, 5200, setzeText);
  const zitatEl = q('.bt-zitat');
  const stopZitat = zitatEl ? wechsle(zitatEl, zitate, 7800, setzeZitat) : () => {};
  let stimmungAt = Math.floor(Math.random() * LADE_STIMMUNG.length);
  let stimmungTimer = null;

  const show = ladeBalken(fill, pct);
  show(0.02);

  let finish;
  const done = new Promise((r) => { finish = r; });
  let attached = false;
  // Sicherheitsnetz: hängt das Laden (kein Fortschritt mehr), geht der Bildschirm trotzdem weg, statt das Spiel zu verdecken
  let lastTick = Date.now();
  const watchdog = setInterval(() => { if (Date.now() - lastTick > 25000) hide(); }, 2000);

  let hidden = false;
  const hide = () => {
    if (hidden) return;
    hidden = true;
    stopTipp(); stopZitat();
    clearInterval(stimmungTimer);
    clearInterval(watchdog);
    show(1);
    el.classList.add('out');
    el.removeAttribute('aria-busy');
    ui.booting = false;
    ui.titleFirst = false;
    // Das Titelmenü bekommt seinen Auftritt erst jetzt, wenn man es auch sieht
    if (ui.modal === 'title') {
      ui.layer.classList.add('tm-intro', 'tm-boot'); // tm-boot: Hintergrund steht schon, nur Logo und Menü treten auf
      setTimeout(() => ui.layer.classList.remove('tm-intro', 'tm-boot'), 2600);
    }
    setTimeout(() => el.remove(), 700);
    finish();
  };

  /** Wartet (höchstens ms) darauf, dass die Bilder des Titelhintergrunds geladen sind, damit er nicht schwarz aufgeht. */
  const titleReady = (ms) => {
    const imgs = [...(ui.root?.querySelectorAll?.('.titlescene img') ?? [])];
    const all = Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }))));
    return Promise.race([all, new Promise((r) => setTimeout(r, ms))]);
  };

  return {
    done,
    /** Phaser-Loader der Hauptwelt (nur der erste Ladevorgang zählt). */
    attach(load) {
      if (attached) return;
      attached = true;
      lastTick = Date.now();
      text.textContent = LADE_TEXTE.bilder;
      // Während die Bilder laden, wechseln Stimmungszeilen über dem Balken
      stimmungTimer = setInterval(() => { stimmungAt = (stimmungAt + 1) % LADE_STIMMUNG.length; text.textContent = LADE_STIMMUNG[stimmungAt]; }, 2600);
      const total = () => load.totalToLoad || 1;
      const onProgress = () => { lastTick = Date.now(); show(0.05 + 0.9 * ((load.totalComplete + load.totalFailed) / total())); };
      load.on('progress', onProgress);
      load.on('load', onProgress);
      load.on('loaderror', onProgress);
      load.once('complete', () => {
        load.off('progress', onProgress);
        load.off('load', onProgress);
        load.off('loaderror', onProgress);
        show(0.96);
        clearInterval(stimmungTimer);
        text.textContent = LADE_TEXTE.titel;
        titleReady(4000).then(() => setTimeout(hide, 250));
      });
    },
  };
}

// --- Tipps und Welt-Zitate je Kapitel (data/ladetexte.js) ------------------------------------------------------

/** Laufendes Kapitel aus den Flags: höchstes abgeschlossenes `kapitel<n>_done` plus eins (1 bis 7). */
export function ladeKapitel(flags) {
  const has = (f) => (flags instanceof Set ? flags.has(f) : Array.isArray(flags) && flags.includes(f));
  let k = 1;
  for (let n = 1; n <= 6; n++) if (has(`kapitel${n}_done`)) k = n + 1;
  return k;
}

/**
 * Was der Ladebildschirm über den Spielstand wissen darf: Stadt, Kapitel, freie Lexikon-Einträge.
 * `src` ist ein GameState oder ein roher Spielstand (beim Start, bevor er geladen ist); ohne Stand: neues Spiel.
 */
export function ladeKontext(src, content = src?.content) {
  if (!src || typeof src !== 'object' || !src.map) return { city: null, kapitel: 1, lex: new Set(), neu: true };
  const city = content?.maps?.[src.map]?.city ?? 'kettlegate';
  const frei = src.lexikon?.frei;
  const menge = (x) => (x instanceof Set ? x : new Set(Array.isArray(x) ? x : []));
  return { city: LADE_STAEDTE.includes(city) ? city : 'kettlegate', kapitel: ladeKapitel(src.flags), lex: new Set(Array.isArray(frei) ? frei : []), neu: false,
    flags: menge(src.flags), gesehen: menge(src.seenNodes) }; // für die Echos
}

/** Gewichtet mischen: je höher das Gewicht, desto weiter vorn (Schlüssel u^(1/w), absteigend). */
const gewichtetMischen = (arr, w, rnd) => arr.map((x) => ({ x, k: Math.pow(Math.max(1e-9, rnd()), 1 / w(x)) })).sort((a, b) => b.k - a.k).map((o) => o.x);

const mischen = (arr, rnd) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/**
 * Tipps und Zitate für einen Ladebildschirm, gemischt. Tipps nur zu Lexikon-Einträgen, die schon frei sind (keine
 * Vorgriffe); Zitate der Zielstadt (bzw. der Stadt des Spielstands) und der Städte davor, die Zielstadt zuerst.
 */
export function ladeTexte(kontext, zielCity = null, rnd = Math.random) {
  const lex = kontext?.lex ?? new Set();
  const tipps = mischen(LADE_TIPPS.filter((x) => !x.lex || lex.has(x.lex)), rnd).map((x) => x.t);
  const city = zielCity ?? kontext?.city;
  const bis = LADE_STAEDTE.indexOf(city);
  const eigene = bis >= 0 ? mischen(LADE_ZITATE[city] ?? [], rnd) : [];
  const fruehere = LADE_STAEDTE.slice(0, Math.max(0, bis)).flatMap((c) => LADE_ZITATE[c] ?? []);
  // Ab der Spielmitte: selbst erlebte Echos dazu, die zur Zielstadt passenden mit Vorrang (gewichtet gemischt)
  const echos = (kontext?.kapitel ?? 1) >= ECHO_AB_KAPITEL ? LADE_ECHOS.filter((e) => (!e.flag || kontext?.flags?.has(e.flag)) && (!e.gesehen || kontext?.gesehen?.has(e.gesehen))) : [];
  const gewicht = (z) => (!echos.includes(z) ? 1 : z.ziel?.includes(city) ? 6 : 2);
  const rest = echos.length ? gewichtetMischen([...LADE_ZITATE.allgemein, ...fruehere, ...echos], gewicht, rnd) : mischen([...LADE_ZITATE.allgemein, ...fruehere], rnd);
  return { tipps, zitate: [...eigene, ...rest] };
}

/** Zeigt Text um Text mit kurzem Ausblenden; gibt eine Stopp-Funktion zurück. */
function wechsle(el, liste, ms, setze) {
  if (!el || !liste.length) return () => {};
  let i = 0;
  setze(el, liste[0]);
  if (liste.length < 2) return () => {};
  const t = setInterval(() => {
    el.classList.add('weg');
    setTimeout(() => { i = (i + 1) % liste.length; setze(el, liste[i]); el.classList.remove('weg'); }, 350);
  }, ms);
  return () => clearInterval(t);
}
const setzeText = (el, s) => { el.textContent = s; };
const setzeZitat = (el, z) => {
  el.querySelector('.lz-text').textContent = z.t; // Anführungszeichen per CSS (je Sprache), damit das Wörterbuch greift
  el.querySelector('.lz-von').textContent = z.von;
};

// --- Ladebild für Stadtwechsel, Kapitelwechsel und Spielstand laden --------------------------------------------

let aktiv = null; // das gerade sichtbare Ladebild (höchstens eins)

/**
 * Baut das Ladebild in `host` und hält es, bis die neu startende Welt fertig ist (ladeAttach im preload,
 * ladeFertig nach create). Kein Mindestaufenthalt: ist alles schon da, geht es gleich wieder weg.
 * opts: { url, kicker, ziel, ort, kontext, city, status }
 */
export function zeigeLadebild(host, { url, kicker, ziel, ort = '', kontext = null, city = null, status = LADE_TEXTE.karte, kapitelBild = false } = {}) {
  aktiv?.weg(true);
  const { tipps, zitate } = ladeTexte(kontext, city);
  const el = document.createElement('div');
  el.className = `ladebild${kapitelBild ? ' kapitelwechsel' : ''}`;
  el.setAttribute('aria-busy', 'true');
  el.innerHTML = `
    <div class="lb-bild${url ? '' : ' leer'}"${url ? ` style="background-image:url(${url})"` : ''}></div>
    <div class="lb-nebel"></div>
    <div class="lb-vign"></div>
    <div class="lb-rahmen"></div>
    <figure class="lb-zitat"><blockquote class="lz-text"></blockquote><figcaption class="lz-von"></figcaption></figure>
    <div class="lb-tafel">
      <span class="lb-laterne"></span>
      <span class="lb-text">
        <span class="lb-kicker"></span>
        <span class="lb-ziel"></span>
        <span class="lb-ort"></span>
      </span>
    </div>
    <div class="lb-info">
      <div class="lb-status"><span class="lb-stext"></span><span class="lb-prozent"></span></div>
      <div class="lb-balken"><div class="lb-fuell"></div></div>
      <div class="lb-tipp"><b>Tipp</b> <span class="lb-ttext"></span></div>
    </div>`;
  const q = (s) => el.querySelector(s);
  q('.lb-kicker').textContent = kicker ?? '';
  q('.lb-ziel').textContent = ziel ?? '';
  if (ort && ort !== ziel) q('.lb-ort').textContent = ort; else q('.lb-ort').remove();
  q('.lb-stext').textContent = status;
  if (url) {
    const img = new Image();
    img.onerror = () => q('.lb-bild')?.classList.add('leer'); // ohne Bild bleibt es beim dunklen Grund
    img.src = url;
  }
  const stopTipp = wechsle(q('.lb-ttext'), tipps, 5200, setzeText);
  const stopZitat = wechsle(q('.lb-zitat'), zitate, 7800, setzeZitat);
  if (!tipps.length) q('.lb-tipp').remove();

  const show = ladeBalken(q('.lb-fuell'), q('.lb-prozent'));
  show(0.05);
  host.appendChild(el);

  let off = null;
  const watchdog = setTimeout(() => ctrl.weg(), 20000); // hängt etwas, verdeckt das Ladebild das Spiel nicht ewig
  const ctrl = {
    el,
    show,
    attach(load) {
      const total = () => load.totalToLoad || 0;
      const tick = () => { show(total() ? 0.1 + 0.8 * ((load.totalComplete + load.totalFailed) / total()) : 0.9); };
      load.on('progress', tick);
      load.on('loaderror', tick);
      load.once('complete', () => { load.off('progress', tick); load.off('loaderror', tick); show(0.95); q('.lb-stext').textContent = LADE_TEXTE.aufbau; });
      off = () => { load.off('progress', tick); load.off('loaderror', tick); };
      tick();
    },
    weg(sofort = false) {
      if (ctrl.gone) return;
      ctrl.gone = true;
      clearTimeout(watchdog);
      stopTipp(); stopZitat(); off?.();
      if (aktiv === ctrl) aktiv = null;
      show(1);
      el.removeAttribute('aria-busy');
      if (sofort) { el.remove(); return; }
      el.classList.add('out');
      setTimeout(() => el.remove(), 650);
    },
  };
  aktiv = ctrl;
  return ctrl;
}

/** WorldScene.preload: Fortschritt der Ladeliste ins sichtbare Ladebild. */
export function ladeAttach(load) { aktiv?.attach(load); }

/** WorldScene nach create: die Welt steht, das Ladebild geht (nach dem ersten gezeichneten Bild). */
export function ladeFertig() {
  const a = aktiv;
  if (!a) return;
  const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f) => setTimeout(f, 16);
  raf(() => raf(() => a.weg()));
}

/** Kernszenen (data/kernszenen.js) warten, solange ein Ladebild steht. */
export function ladebildAktiv() { return !!aktiv; }
