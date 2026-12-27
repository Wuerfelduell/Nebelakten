import { download } from './Download.js';
// Playtest-Notizen: Eingabe, Liste, Export und Upload (Logik in core/Playtest.js, Upload in net/PlaytestCloud.js).
// Öffnen: Taste N (belegbar, Aktion p1_note), Pausenmenü „Playtest-Notiz“ oder der Stift-Knopf am Handy.
// Zwei Fenster: 'notiz' (neue Notiz) und 'notizen' (Liste). Aus dem Pausenmenü geöffnet, geht es dorthin zurück.
import { tr, getLang } from '../core/I18n.js';
import { esc } from './esc.js';
import { PT_KATEGORIEN, PT_KAT_NAMEN, PT_MAX_TEXT, ptKapitel, ptKontext, ptNeu, ptOffen, ptLaden, ptSpeichern, ptKurz, ptMarkdown, ptJson, ptDateiname } from '../core/Playtest.js';
import { ptKonto, ptHochladen, ptFehlerText } from '../net/PlaytestCloud.js';
import { openPadKeyboard } from './PadKeyboard.js';
import { SEASON_NAMES } from '../core/Wetter.js';
import { ptmAn, ptmSetzen, ptmErinnern, ptmPaket, ptmPaketDateiname } from '../core/PlaytestModus.js';

export const NOTIZ_ICON = '<svg class="pt-icon" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><path fill="#d8c08a" d="M8 1h2v1h1v2h-1v1H9V4H8V3H7V2h1zM6 3h1v1h1v1h1v1H8v1H7v1H6v1H5v1H4v1H1V8h1V7h1V6h1V5h1V4h1z"/></svg>';

const KAT_FARBE = { fehler: 'var(--bad)', balance: 'var(--gold)', text: 'var(--occult)', idee: 'var(--good)' };
const katBadge = (k) => `<span class="pt-kat" style="--c:${KAT_FARBE[k] ?? 'var(--muted)'}">${esc(PT_KAT_NAMEN[k] ?? k)}</span>`;

/** Bildschirmfoto der laufenden Szene als kleines JPEG (Spielauflösung). Wartet ein Bild, damit der WebGL-Puffer gültig ist. */
function grabFoto(ui) {
  const scene = (ui.halves && ui.actScene?.(ui.actor)) || ui.scene;
  const game = scene?.game;
  const canvas = game?.canvas;
  if (!canvas || typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    let done = false;
    const take = () => {
      if (done) return;
      done = true;
      game.events.off('postrender', take);
      try {
        const w = canvas.width, h = canvas.height;
        const k = Math.min(1, 480 / Math.max(1, w)); // höchstens 480 breit (≈ 20–40 KB)
        const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canvas, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.8));
      } catch { resolve(null); }
    };
    game.events.on('postrender', take);
    setTimeout(take, 250); // Spiel steht (Pausenmenü im Hintergrund gedrosselt): direkt nehmen
  });
}

/** Zusammenhang für eine neue Notiz aus dem laufenden Spiel. */
export function kontextJetzt(ui) {
  const scene = (ui.halves && ui.actScene?.(ui.actor)) || ui.scene;
  let lang = 'de';
  try { lang = document.documentElement.lang || 'de'; } catch { /* egal */ }
  return ptKontext(ui.state, {
    scene,
    slot: (() => { try { return Number(localStorage.getItem('nebelakten-slot')) || 1; } catch { return null; } })(), // main.js SLOT_KEY
    online: ui.netHost?.status === 'connected' ? 'host' : null,
    split: !!ui.halves,
    lang,
    touch: !!ui.touch,
    build: typeof __BUILD__ !== 'undefined' ? __BUILD__ : null, // eslint-disable-line no-undef
  });
}

/** Hintergrund-Upload nach dem Speichern (nur angemeldet, Fehler still: die Liste zeigt „nicht hochgeladen“). */
async function autoUpload(notiz, konto) {
  try { markiere(await ptHochladen([notiz], konto)); } catch { /* später über die Liste */ }
}
function markiere(ids) {
  if (!ids?.length) return;
  const set = new Set(ids);
  ptSpeichern(ptLaden().map((n) => (set.has(n.id) ? { ...n, hochgeladen: true } : n)));
}

/**
 * Neue Notiz öffnen. Geht in der Welt und aus dem Pausenmenü, nicht im Kampf und nicht als Online-Gast
 * (dessen Oberfläche ist ein Spiegel des Hosts). Gibt true zurück, wenn das Fenster aufgeht.
 */
export function notizStart(ui) {
  if (ui.netGuest) { ui.toast?.('Notizen schreibt der Host des Online-Spiels.'); return false; }
  if (ui.combatScene || ui.modal === 'combat') { ui.toast?.('Im Kampf geht das nicht. Schreib die Notiz gleich danach.'); return false; }
  if (!ui.state || ui.booting) return false;
  const vonPause = ui.modal === 'pause';
  if (ui.modal && !vonPause && ui.modal !== 'notizen') return false;
  ui.notiz = { vonPause: vonPause || !!ui.notiz?.vonPause, kategorie: ui.notiz?.kategorie ?? 'fehler', text: '', foto: null, mitFoto: true, konto: ptKonto(), kontext: kontextJetzt(ui) };
  const st = ui.notiz;
  grabFoto(ui).then((f) => { st.foto = f; if (ui.modal === 'notiz' && ui.notiz === st) zeigeFoto(ui); });
  renderNotiz(ui);
  return true;
}

function zeigeFoto(ui) {
  const st = ui.notiz;
  const box = ui.layer.querySelector('.pt-thumb');
  if (!box) return;
  box.innerHTML = st.foto && st.mitFoto ? `<img src="${esc(st.foto)}" alt="">` : `<span class="muted">${esc(tr(st.foto ? 'ohne Foto' : 'kein Foto'))}</span>`;
}

function renderNotiz(ui) {
  const st = ui.notiz;
  const k = st.kontext;
  const kats = PT_KATEGORIEN.map((c, i) => `<button type="button" class="pt-katbtn${c === st.kategorie ? ' an' : ''}" data-pt="kat" data-kat="${c}" style="--c:${KAT_FARBE[c]}"><span class="key no-touch" data-k="-">${i + 1}</span> ${PT_KAT_NAMEN[c]}</button>`).join('');
  const zeilen = [
    ['Ort', k.ort], ['Kapitel', k.kapitel ? `${k.kapitel} · ${k.kapitelName ?? ''}` : null],
    ['Spieler 1', k.spieler1?.pfad ? `${k.spieler1.pfad.name}, Seq ${k.spieler1.pfad.seq}` : tr('kein Pfad')],
    ['Spieler 2', k.spieler2 ? (k.spieler2.pfad ? `${k.spieler2.pfad.name}, Seq ${k.spieler2.pfad.seq}` : tr('kein Pfad')) : null],
    ['Schwierigkeit', k.schwierigkeit], ['Spieluhr', k.spieluhr ? `${k.spieluhr.zeit} · ${tr(SEASON_NAMES[k.spieluhr.jahreszeit] ?? k.spieluhr.jahreszeit ?? '')} · ${tr('Tag')} ${k.spieluhr.tag ?? ''}` : null],
    ['Letzter Kampf', k.letzterKampf ? `${k.letzterKampf.gegner ?? '?'} (${k.letzterKampf.ausgang})` : null],
  ].filter(([, v]) => v != null && v !== '');
  const el = ui.open('notiz', `
    <h3>${NOTIZ_ICON} Playtest-Notiz</h3>
    <div class="pt-kats">${kats}</div>
    <textarea class="pt-text" maxlength="${PT_MAX_TEXT}" rows="4" aria-label="Notiz" placeholder="${esc(tr('Was ist passiert? Was hättest du erwartet?'))}"></textarea>
    <div class="pt-unten">
      <div class="pt-thumb"></div>
      <dl class="pt-kontext">${zeilen.map(([a, b]) => `<dt>${a}</dt><dd data-no-tr>${esc(String(b))}</dd>`).join('')}</dl>
    </div>
    ${st.konto ? '<p class="muted tm-small">Wenn du hochlädst, erhält das Spielteam deine Notiz und den Spielkontext. Ist das Foto eingeschaltet, wird es mitgesendet.</p>' : ''}
    <div class="pt-knoepfe">
      <button type="button" class="primary" data-pt="speichern"><span class="key no-touch" data-k="-">Strg+Enter</span> ${st.konto ? 'Speichern und hochladen' : 'Speichern'}</button>
      ${st.konto ? '<button type="button" data-pt="lokal">Nur auf diesem Gerät speichern</button>' : ''}
      <button type="button" data-pt="foto">${st.mitFoto ? 'Foto: an' : 'Foto: aus'}</button>
      <button type="button" class="pad-only" data-pt="tastatur">Bildschirmtastatur</button>
      <button type="button" data-pt="liste">Alle Notizen (${ptLaden().length})</button>
      <button type="button" data-pt="zurueck"><span class="key no-touch" data-k="-">Esc</span> Abbrechen</button>
    </div>
    <div class="pt-meldung muted"></div>`, 'playtest');
  const ta = el.querySelector('.pt-text');
  ta.value = st.text;
  // Tippen darf weder Fenster-Tasten noch die Laufsteuerung (Phaser fängt WASD und Pfeile) auslösen
  ta.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); speichern(ui); } else if (e.key === 'Escape') { e.preventDefault(); zurueck(ui); }
  });
  ta.addEventListener('keyup', (e) => e.stopPropagation());
  ta.addEventListener('input', () => { st.text = ta.value; });
  el.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-pt]');
    if (!b) return;
    const a = b.dataset.pt;
    if (a === 'kat') { st.kategorie = b.dataset.kat; el.querySelectorAll('.pt-katbtn').forEach((x) => x.classList.toggle('an', x === b)); }
    else if (a === 'speichern' || a === 'lokal') speichern(ui, a === 'speichern');
    else if (a === 'foto') { st.mitFoto = !st.mitFoto; b.textContent = tr(st.mitFoto ? 'Foto: an' : 'Foto: aus'); zeigeFoto(ui); }
    else if (a === 'tastatur') openPadKeyboard(ta, { title: tr('Notiz') });
    else if (a === 'liste') notizListe(ui);
    else if (a === 'zurueck') zurueck(ui);
  });
  zeigeFoto(ui);
  if (!ui.touch && !ui.padDriven) setTimeout(() => { if (ui.modal === 'notiz') ta.focus(); }, 0);
  return el;
}

function speichern(ui, mitUpload = true) {
  const st = ui.notiz;
  const ta = ui.layer.querySelector('.pt-text');
  if (ta) st.text = ta.value;
  if (!st.text.trim()) { meldung(ui, 'Schreib zuerst ein paar Worte.'); ta?.focus(); return; }
  const n = ptNeu({ konto: st.konto, kategorie: st.kategorie, text: st.text, kontext: st.kontext, foto: st.mitFoto ? st.foto : null });
  const ok = ptSpeichern([n, ...ptLaden()]);
  if (!ok) { meldung(ui, 'Der Browser-Speicher ist voll. Exportiere und lösche alte Notizen.'); return; }
  ui.sfx?.('ui_erfolg');
  ui.toast?.(`${tr('Notiz gespeichert')}: ${tr(PT_KAT_NAMEN[n.kategorie])}`);
  if (mitUpload && st.konto) autoUpload(n, st.konto);
  zurueck(ui);
}

function meldung(ui, text) {
  const m = ui.layer.querySelector('.pt-meldung');
  if (m) m.textContent = tr(text);
}

/** Fenster schließen: zurück ins Pausenmenü, wenn es von dort kam, sonst in die Welt. */
function zurueck(ui) {
  const vonPause = !!ui.notiz?.vonPause;
  ui.notiz = null;
  ui.layer.querySelector('.pt-text')?.blur();
  if (vonPause) ui.openPause(); else ui.close();
}

/** Liste aller Notizen mit Export, Upload und Löschen. */
export function notizListe(ui, meldungText = '') {
  if (!ui.notiz) ui.notiz = { vonPause: ui.modal === 'pause' };
  const list = ptLaden();
  const konto = ptKonto();
  const offen = ptOffen(list, konto, true).length;
  const rows = list.map((n) => `
    <li class="pt-eintrag${n.hochgeladen ? ' oben' : ''}">
      ${n.foto ? `<img class="pt-mini" src="${esc(n.foto)}" alt="">` : ''}
      <div class="pt-inhalt">
        <div class="pt-kopf">${katBadge(n.kategorie)} <span class="muted" data-no-tr>${esc(new Date(n.erstellt).toLocaleString())}</span>${n.hochgeladen ? ` <span class="pt-hoch">${esc(tr('hochgeladen'))}</span>` : ''}</div>
        <div class="pt-ntext" data-no-tr>${esc(n.text)}</div>
        <div class="pt-nkontext muted" data-no-tr>${esc(ptKurz(n.kontext))}</div>
      </div>
      <button type="button" class="small" data-pt="weg" data-id="${esc(n.id)}" title="${esc(tr('Notiz auf diesem Gerät löschen'))}">✕</button>
    </li>`).join('');
  const el = ui.open('notizen', `
    <h3>${NOTIZ_ICON} Playtest-Notizen <span class="muted">(${list.length})</span></h3>
    <div class="pt-knoepfe">
      ${ui.notiz?.kontext || ui.scene ? '<button type="button" class="primary" data-pt="neu">Neue Notiz</button>' : ''}
      <button type="button" data-pt="md"${list.length ? '' : ' disabled'}>Export Markdown</button>
      <button type="button" data-pt="json"${list.length ? '' : ' disabled'}>Export JSON</button>
      <button type="button" data-pt="paket" title="${esc(tr('Notizen, Kampfprotokoll und Statistik in einer Datei'))}">Playtest-Paket</button>
      ${konto ? `<button type="button" data-pt="hoch"${offen ? '' : ' disabled'}>Hochladen (${offen})</button>` : ''}
      <button type="button" data-pt="allesweg"${list.length ? '' : ' disabled'}>Alle auf diesem Gerät löschen</button>
      <button type="button" data-pt="zurueck"><span class="key no-touch" data-k="-">Esc</span> Zurück</button>
    </div>
    <p class="muted tm-small">${konto ? 'Mit „Hochladen“ sendest du alle offenen Notizen auf diesem Gerät samt Spielkontext und enthaltenen Fotos an das Spielteam.' : 'Zum Hochladen deiner Notizen kannst du dich unter Konto &amp; Cloud anmelden.'}</p>
    <div class="pt-meldung">${meldungText ? esc(tr(meldungText)) : ''}</div>
    ${list.length ? `<ul class="pt-liste">${rows}</ul>` : '<p class="muted">Noch keine Notizen. Drück beim Spielen <span class="key" data-k="KeyN">N</span> oder tippe am Handy auf den Stift.</p>'}`, 'playtest playtest-liste');
  el.addEventListener('click', async (e) => {
    const b = e.target.closest?.('[data-pt]');
    if (!b) return;
    const a = b.dataset.pt;
    if (a === 'neu') notizStart(ui);
    else if (a === 'md') download(ptDateiname('md'), ptMarkdown(ptLaden()), 'text/markdown;charset=utf-8');
    else if (a === 'json') download(ptDateiname('json'), ptJson(ptLaden()), 'application/json');
    else if (a === 'paket') { paketExport(ui); meldung(ui, 'Playtest-Paket gespeichert. Schick die Datei an Seb.'); }
    else if (a === 'hoch') {
      b.disabled = true;
      meldung(ui, 'Lade hoch …');
      try {
        const ids = await ptHochladen(ptLaden(), konto, { manuell: true });
        markiere(ids);
        ui.sfx?.('ui_cloud_abgleich');
        if (ui.modal === 'notizen') notizListe(ui, ids.length === 1 ? '1 Notiz hochgeladen.' : `${ids.length} Notizen hochgeladen.`);
      } catch (err) {
        ui.sfx?.('ui_fehler');
        if (ui.modal === 'notizen') notizListe(ui, ptFehlerText(err));
      }
    } else if (a === 'weg') {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = tr('Sicher?'); return; }
      const ok = ptSpeichern(ptLaden().filter((n) => n.id !== b.dataset.id));
      notizListe(ui, ok ? '' : 'Löschen auf diesem Gerät fehlgeschlagen.');
    } else if (a === 'allesweg') {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = tr('Sicher? Nochmal klicken'); return; }
      const ok = ptSpeichern([]);
      notizListe(ui, ok ? 'Die Notizen wurden auf diesem Gerät gelöscht.' : 'Löschen auf diesem Gerät fehlgeschlagen.');
    } else if (a === 'zurueck') zurueck(ui);
  });
  return el;
}

/** Tasten in den Notiz-Fenstern (aus Ui.onKey). Im Textfeld tippt man normal; Esc schließt, 1–4 wählen die Kategorie. */
export function notizKey(ui, e) {
  if (e.repeat) return;
  const k = String(e.key ?? '').toLowerCase();
  const imText = /^(TEXTAREA|INPUT)$/.test(e.target?.tagName ?? '');
  if (k === 'escape') { e.preventDefault?.(); e.stopPropagation?.(); zurueck(ui); return; }
  if (imText) return;
  if (ui.modal === 'notiz' && /^[1-4]$/.test(k)) {
    ui.layer.querySelectorAll('.pt-katbtn')[Number(k) - 1]?.click();
    e.preventDefault?.(); e.stopPropagation?.();
  } else if (ui.modal === 'notiz' && k === 'enter' && (e.ctrlKey || e.metaKey)) { speichern(ui); e.preventDefault?.(); }
}

// --- Playtest-Modus (core/PlaytestModus.js) ---------------------------------------------------------------

/** Schalter an <html>: html.pt-modus zeigt den Notiz-Knopf auch am Rechner (style.css). */
export function ptmAnwenden(an = ptmAn()) {
  try { document.documentElement.classList.toggle('pt-modus', !!an); } catch { /* ohne DOM (Tests) */ }
  return !!an;
}

/** Playtest-Modus umschalten (Pausenmenü → Hilfe). */
export function ptmUmschalten(ui) {
  const an = ptmAnwenden(ptmSetzen(!ptmAn()));
  ui.sfx?.(an ? 'ui_erfolg' : 'ui_klick');
  ui.toast?.(an ? tr('Playtest-Modus an: N = Notiz, Kampfprotokoll läuft mit.') : tr('Playtest-Modus aus.'));
  return an;
}

/** Eine Datei mit Notizen, Kampfprotokoll, Statistik und dem Zusammenhang von jetzt. Gibt false zurück, wenn es nichts gab. */
export function paketExport(ui) {
  let kontext = null;
  try { if (ui.state && !ui.booting) kontext = kontextJetzt(ui); } catch { /* Hauptmenü */ }
  let statistik = null;
  try { statistik = ui.state?.statistik?.() ?? null; } catch { /* egal */ }
  const paket = ptmPaket({ notizen: ptLaden(), kampfprotokoll: ui.kampfprotokoll?.exportText?.() ?? null, statistik, kontext });
  download(ptmPaketDateiname(), JSON.stringify(paket, null, 1), 'application/json');
  ui.sfx?.('ui_erfolg');
  return paket.zusammenfassung.notizen + paket.zusammenfassung.kaempfe > 0;
}

/**
 * Adresse des Playtest-Fragebogens (public/fragebogen.html) mit vorgewähltem Teil und Sprache.
 * Kapitel 1–3 → k1/k2/k3, später k3 (EA endet nach K3), ohne Spielstand nichts vorgewählt.
 */
export function fragebogenUrl(flags, lang = 'de', basis = 'https://wuerfelduell.github.io/Nebelakten/') {
  const u = new URL('fragebogen.html', basis);
  if (flags) u.searchParams.set('kapitel', `k${Math.min(3, ptKapitel(flags))}`);
  if (lang === 'en') u.searchParams.set('lang', 'en');
  return u.toString();
}

/** Fragebogen in neuem Tab öffnen (Pausenmenü → Hilfe). Gibt false zurück, wenn der Browser das Fenster blockt. */
export function fragebogenOeffnen(ui) {
  let basis = 'https://wuerfelduell.github.io/Nebelakten/';
  try { if (/^https?:$/.test(location.protocol)) basis = location.href; } catch { /* ohne DOM */ }
  const url = fragebogenUrl(ui.state && !ui.booting ? ui.state.flags : null, getLang(), basis);
  let w = null;
  try { w = window.open(url, '_blank', 'noopener'); } catch { /* blockiert */ }
  ui.sfx?.('ui_klick');
  // noopener liefert in manchen Browsern null, obwohl der Tab aufging: dann nur die Adresse nennen
  if (!w) ui.toast?.(`${tr('Fragebogen:')} ${url}`);
  return !!w;
}

/** Zeile unter dem Kampfergebnis: im Playtest-Modus nach Niederlage, Rückzug und Boss-/Elitekampf an eine Notiz erinnern. */
export function ptmKampfHinweis(ui, result, enc) {
  if (!ptmAn() || ui.netGuest) return '';
  if (!ptmErinnern({ outcome: result?.outcome, boss: !!enc?.boss, elite: !!enc?.elite, uebung: !!(enc?.practice || enc?.training) }, ui.ptmLetzte ?? null)) return '';
  ui.ptmLetzte = Date.now();
  const frage = result?.outcome === 'won' ? 'War der Kampf fair?' : 'Zu schwer, Pech oder unklar?';
  return `<p class="pt-erinnerung">${NOTIZ_ICON} <b>Playtest:</b> ${esc(tr(frage))} <span class="no-touch">${esc(tr('Drück'))} <span class="key" data-k="KeyN">N</span> ${esc(tr('für eine Notiz.'))}</span><span class="touch-only-inline">${esc(tr('Tippe auf den Stift für eine Notiz.'))}</span></p>`;
}
