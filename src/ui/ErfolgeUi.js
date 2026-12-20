import { ladebildAktiv } from './Ladebildschirm.js';
// Erfolge in der Oberfläche: Seite (Notizbuch, Pausen- und Hauptmenü) und Einblendung beim Freischalten.
import { SPRITE_BASE } from '../world/assets.js';
import { erfolgeInSave } from '../core/Erfolge.js';
import { esc } from './esc.js';

const COLS = 8;
const ROWS = (n) => Math.ceil(n / COLS);
const region = (url, [x, y, w, h], sw, sh, cls, k) => `<span class="auk ${cls}" style="width:${w * k}em;height:${h * k}em;background-image:url(${url});background-size:${sw * k}em ${sh * k}em;background-position:-${x * k}em -${y * k}em"></span>`;

/** Icon aus dem Erfolge-Atlas (8 Spalten, 16px; offen = graue Prägung). */
export function erfIcon(index, frei, n, k = 1 / 8, cls = '') {
  return region(`${SPRITE_BASE}ui/erfolge2_icons${frei ? '' : '_offen'}.png`, [(index % COLS) * 16, Math.floor(index / COLS) * 16, 16, 16], COLS * 16, ROWS(n) * 16, `erfico ${cls}`, k);
}

// Gruppensymbole aus dem alten DL-Bogen (erfolge_symbole.png)
const SYM = ['faelle', 'sequenzen', 'zirkel', 'welt', 'kampf', 'koop', 'kuriositaeten', 'versteckt', 'neu'];
const GRUPPE_SYM = { story: 'faelle', sequenzen: 'sequenzen', pfade: 'zirkel', welt: 'welt', koop: 'koop', geheim: 'versteckt' };
function erfSymbol(name, k = 1 / 16) {
  const i = SYM.indexOf(GRUPPE_SYM[name] ?? name);
  return i < 0 ? '' : region(`${SPRITE_BASE}ui/erfolge_symbole.png`, [i * 16, 0, 16, 16], 144, 16, 'erfsym', k);
}

const balken = (a, b) => `<span class="erfbalken"><span style="width:${Math.round((100 * a) / Math.max(1, b))}%"></span></span>`;

/**
 * Erfolge-Seite. modus 'spiel': Spielstand + Gesamt (Haken je Ebene). modus 'titel': nur Gesamt, dazu je Platz die Zahl.
 * saves: [{ n, save }] für das Titelmenü.
 */
export function erfolgeSeite(st, { modus = 'spiel', saves = [] } = {}) {
  const defs = st.erfolgeDefs();
  if (!defs.length) return '';
  if (modus === 'spiel') st.checkErfolge();
  const n = defs.length;
  const neu = new Set(st.erfolgeProfil().neu);
  const stand = st.erfolgeStand();
  const kopf = modus === 'spiel'
    ? `<div class="erfkopf"><div><b>Dieser Spielstand</b> ${stand.slot}/${n}${balken(stand.slot, n)}</div><div><b>Gesamt</b> ${stand.gesamt}/${n}${balken(stand.gesamt, n)}</div></div>`
    : `<div class="erfkopf"><div><b>Gesamtfortschritt über alle Spielstände</b> ${stand.gesamt}/${n}${balken(stand.gesamt, n)}</div>
       <div class="erfplaetze">${saves.map(({ n: k, save }) => `<span><span>Platz</span> ${k}: ${save ? `${erfolgeInSave(save, defs)}/${n}` : '<span class="dim">leer</span>'}</span>`).join('')}</div></div>`;
  const gruppen = st.erfolgeGruppen().map((g) => {
    const list = defs.filter((d) => d.gruppe === g.id);
    if (!list.length) return '';
    const zahl = list.filter((d) => (modus === 'spiel' ? st.erfolgImSlot(d.id) : st.erfolgFrei(d.id))).length;
    return `<h3 class="erfgruppe">${erfSymbol(g.id)} <span>${esc(g.name)}</span> <span class="dim">${zahl}/${list.length}</span></h3>
      <ul class="erfliste">${list.map((d) => {
        const global = st.erfolgFrei(d.id);
        const slot = modus === 'spiel' && st.erfolgImSlot(d.id);
        const ok = modus === 'spiel' ? slot : global;
        const geheim = !global && d.versteckt;
        const name = geheim ? 'Geheimer Erfolg' : d.name;
        const text = geheim ? 'Spiel weiter, um ihn zu entdecken.' : d.text;
        let fort = '';
        if (!ok && !geheim && modus === 'spiel' && d.zaehler && (d.zaehler.min ?? 1) > 1) {
          const ziel = st.erfolgZiel(d);
          const w = Math.min(ziel, st.erfolgWert(d));
          fort = `<span class="erffort">${balken(w, ziel)} ${w}/${ziel}</span>`;
        }
        const wo = modus === 'spiel' && global && !slot ? '<span class="erfwo dim">in einem anderen Spielstand</span>' : '';
        return `<li class="erf ${ok ? 'frei' : global ? 'woanders' : 'offen'}">${geheim ? `<span class="erfico erfgeheim">${erfSymbol('versteckt', 1 / 6)}</span>` : erfIcon(d.index, global, n, 1 / 6)}<div><b>${esc(name)}</b>${neu.has(d.id) ? ` ${erfSymbol('neu')}` : ''}
          <div class="dim">${esc(text)}</div>${fort}${wo}</div>${ok ? '<span class="erfstempel">✓</span>' : ''}</li>`;
      }).join('')}</ul>`;
  }).join('');
  if (modus === 'spiel') st.erfolgeGesehen();
  const fuss = '<p class="dim erffuss">Jeder Spielstand zählt eigene Erfolge. Der Gesamtfortschritt merkt sich alles, was du je erreicht hast, auch wenn du einen Spielstand löschst.</p>';
  return `<div class="erfakte">${kopf}${gruppen}${fuss}</div>`;
}

/** Einblendung oben in der Mitte: Icon, „Erfolg freigeschaltet“, Name. Mehrere stellen sich hintereinander an. */
export function erfolgBanner(ui, def) {
  const root = ui.root ?? document.getElementById('ui');
  if (!root) return;
  const n = ui.state.erfolgeDefs().length;
  const queue = (ui._erfQueue ??= []);
  queue.push(def);
  if (queue.length > 1) return;
  const zeige = () => {
    const d = queue[0];
    if (!d) return;
    // Codex KD-V2 (09.12.): nicht über ein offenes Fenster (Epilog, Kapitelbuch, Dialog) legen, sondern warten, bis es zu ist (außer im Kampf)
    const layer = root.querySelector('.layer');
    // Prüfung EA-Ende 20.12.: auch nicht während einer Zwischenszene oder eines Ladebilds, sonst lag „Akte Dunscar“ (Sturz) über der Kapitelende-Karte
    const base = ui.base ?? ui;
    // Zwischen zwei Fenstern (Sturz-Szene → Reise → Pfiffs Zettel) ist kurz alles frei: erst zeigen, wenn es zwei Prüfungen in Folge frei bleibt
    const belegt = (layer?.childElementCount && !root.classList.contains('in-combat')) || base.zw || ladebildAktiv();
    if (belegt) { queue.frei = false; setTimeout(zeige, 600); return; }
    if (!queue.frei && !root.classList.contains('in-combat')) { queue.frei = true; setTimeout(zeige, 600); return; }
    queue.frei = false;
    const el = document.createElement('div');
    el.className = 'erfbanner';
    el.innerHTML = `${erfIcon(d.index, true, n, 1 / 4, 'erfbannerico')}<div><small>Erfolg freigeschaltet</small><b>${esc(d.name)}</b></div>`;
    root.appendChild(el);
    ui.sfx?.('ui_erfolg');
    setTimeout(() => el.classList.add('out'), 3800);
    setTimeout(() => { el.remove(); queue.shift(); zeige(); }, 4300);
  };
  zeige();
}
