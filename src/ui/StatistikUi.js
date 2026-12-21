// Kapitelrückblick und Gesamtstatistik (Daten: core/Statistik.js).
// Rückblick: Tafel am Kapitelende (nach Schlussbild, Epilog und Kapitelkarte, vor der Weiterreise).
// Gesamtstatistik: Pausenmenü → Statistik, dort lassen sich auch alle früheren Rückblicke erneut öffnen.
import { KAPITEL_NAMEN } from '../core/Statistik.js';
import { getLang } from '../core/I18n.js';
import { esc } from './esc.js';

const tsd = (n) => Math.round(n ?? 0).toLocaleString(getLang() === 'en' ? 'en-GB' : 'de-DE');

/** 3725 s → „1 Std. 2 Min.“ */
export function zeitText(sek) {
  const min = Math.floor((sek ?? 0) / 60);
  const h = Math.floor(min / 60);
  if (h) return `${h} Std. ${min % 60} Min.`;
  return min ? `${min} Min.` : 'unter 1 Min.';
}

const seqText = (q) => (q == null ? 'ohne Pfad' : `Seq ${q}`);
function seqWeg(von, bis) {
  if (von === undefined && bis === undefined) return '';
  if (von === bis || von === undefined) return seqText(bis);
  return `${seqText(von)} → ${seqText(bis)}`;
}

/** Sieg/Niederlage/Flucht als Pixelbalken. */
function kampfBalken(z) {
  const n = Math.max(1, z.kaempfe);
  const teil = (cls, v) => (v ? `<span class="${cls}" style="flex:${v / n}"></span>` : '');
  const rest = Math.max(0, z.kaempfe - z.siege - z.niederlagen - z.fluchten);
  return `<span class="rb-balken">${teil('s', z.siege)}${teil('n', z.niederlagen)}${teil('f', z.fluchten)}${teil('r', rest)}</span>`;
}

const kachel = (icon, wert, label) => `<div class="rb-kachel">${icon}<b>${wert}</b><small>${label}</small></div>`;

function spielerSpalte(z, titel, icon) {
  const weg = seqWeg(z.seqVon, z.seqBis ?? z.seq);
  return `<div class="rb-sp">
    <h4>${esc(titel)}</h4>
    <div class="rb-zeile">${icon('bmenu', 'attack')}<span>Kämpfe</span><b>${tsd(z.kaempfe)}</b></div>
    ${kampfBalken(z)}
    <div class="rb-klein"><span class="s">${tsd(z.siege)} <span>Siege</span></span> · <span class="n">${tsd(z.niederlagen)} <span>Niederlagen</span></span> · <span class="f">${tsd(z.fluchten)} <span>Fluchten</span></span></div>
    <div class="rb-zeile">${icon('bmenu', 'skill')}<span>Stärkster Schlag</span><b>${tsd(z.schlag)}</b></div>
    ${z.schlagGegner ? `<div class="rb-klein"><span>gegen</span> <span>${esc(z.schlagGegner)}</span></div>` : ''}
    <div class="rb-zeile">${icon('bmenu', 'defend')}<span>Schaden gesamt</span><b>${tsd(z.schaden)}</b></div>
    ${weg ? `<div class="rb-zeile">${icon('icons', 'laterne')}<span>Sequenz</span><b>${esc(weg)}</b></div>` : ''}
  </div>`;
}

function spielerBlock(sp, icon) {
  const ps = [1, 2].filter((p) => sp[p]);
  const duo = ps.length > 1;
  return `<div class="rb-spieler${duo ? ' duo' : ''}">${ps.map((p) => spielerSpalte(sp[p], duo ? `Spieler ${p}` : 'Du', icon)).join('')}</div>`;
}

/** Codex PP M10 (21.12.): Kapitel 3 endet mit Starling am Endbahnhof, auch wenn die Nachtzugakte offen blieb. */
function kapitelEreignisse(st, n) {
  if (n !== 3 || !st.flags?.has) return [];
  const aus = st.flags.has('starling_k3_sieg') ? 'Seine Gestalt zerschlagen' : st.flags.has('starling_k3_niederlage') ? 'Von ihm besiegt' : null;
  return aus ? [`<li><span class="dim">${esc('Starling am Endbahnhof')}:</span> <b>${esc(aus)}</b></li>`] : [];
}

function entscheidungenHtml(st, ids, n) {
  const extra = kapitelEreignisse(st, n);
  if (!ids?.length && !extra.length) return '<p class="dim rb-leer">In diesem Kapitel hast du keinen Fall abgeschlossen.</p>';
  if (!ids?.length) return `<ul class="rb-wahl">${extra.join('')}</ul><p class="dim rb-leer">Die Nachtzugakte blieb offen.</p>`;
  return `<ul class="rb-wahl">${extra.join('')}${ids.map((id) => {
    const end = st.content.endings?.[id];
    if (!end) return '';
    const fall = st.content.cases?.find?.((c) => c.id === end.case)?.title ?? '';
    return `<li>${fall ? `<span class="dim">${esc(fall)}:</span> ` : ''}<b>${esc(end.title)}</b></li>`;
  }).join('')}</ul>`;
}

/** Rückblick auf Kapitel n (aus dem Spielstand). */
export function rueckblickHtml(st, n, icon) {
  const k = st.statistik().kapitel[n];
  if (!k) return '';
  return `<div class="rb">
    <header class="rb-kopf"><span class="rb-kicker">Rückblick</span><h2>Kapitel ${n} · ${esc(KAPITEL_NAMEN[n] ?? '')}</h2><span class="rb-orn"></span></header>
    <div class="rb-reihe">
      ${kachel(icon('icons', 'uhr', 1 / 6), zeitText(k.zeit), 'Spielzeit')}
      ${kachel(icon('icons', 'lupe', 1 / 6), tsd(k.faelle), 'Fälle gelöst')}
      ${kachel(icon('icons', 'notebook', 1 / 6), tsd(k.neben), 'Nebenaufgaben')}
    </div>
    ${spielerBlock(k.sp, icon)}
    <h4 class="rb-h">Deine Entscheidungen</h4>
    ${entscheidungenHtml(st, k.entscheidungen, n)}
  </div>`;
}

/** Kampfprotokoll (core/Kampfprotokoll.js): Anzahl, Export als Datei, Leeren. Gilt für das Gerät, nicht den Spielstand. */
export function kampfprotokollHtml(kp) {
  const n = kp.anzahl();
  return `<h4 class="rb-h">Kampfprotokoll</h4>
    <p class="dim rb-leer"><span>Für den Balance-Abgleich: die letzten</span> ${tsd(n)} <span>Kämpfe auf diesem Gerät (höchstens 150), mit Lage, Schaden je Runde, Abwehr und Ausgang.</span></p>
    <div class="rb-kapliste">
      <button class="tm-item rb-kap" data-act="kprot_export"${n ? '' : ' disabled'}><b>Exportieren</b> <small class="dim">Als JSON-Datei herunterladen</small></button>
      <button class="tm-item rb-kap" data-act="kprot_leeren"${n ? '' : ' disabled'}><b>Leeren</b> <small class="dim">Alle Einträge löschen</small></button>
    </div>`;
}

/** Gesamtstatistik (Pausenmenü). */
export function statistikSeite(st, icon, { kampfprotokoll = null } = {}) {
  st.checkStatistik?.();
  const g = st.statistikGesamt();
  const kap = g.kapitel.map((n) => {
    const k = st.statistik().kapitel[n];
    const siege = Object.values(k.sp).reduce((a, z) => a + z.siege, 0);
    return `<button class="tm-item rb-kap" data-act="rueckblick" data-rueckblick="${n}"><b>Kapitel ${n}</b> <span>${esc(KAPITEL_NAMEN[n] ?? '')}</span><small class="dim"><span>${zeitText(k.zeit)}</span> · <span>${tsd(siege)}</span> <span>Siege</span> · <span>${tsd(k.faelle)}</span> <span>Fälle</span></small></button>`;
  }).join('');
  return `<div class="rb rb-gesamt">
    <header class="rb-kopf"><span class="rb-kicker">Dieser Spielstand</span><h2>Gesamtstatistik</h2><span class="rb-orn"></span></header>
    <div class="rb-reihe">
      ${kachel(icon('icons', 'uhr', 1 / 6), zeitText(g.zeit), 'Spielzeit')}
      ${kachel(icon('icons', 'lupe', 1 / 6), tsd(g.faelle), 'Fälle gelöst')}
      ${kachel(icon('icons', 'notebook', 1 / 6), tsd(g.neben), 'Nebenaufgaben')}
    </div>
    ${spielerBlock(g.sp, icon)}
    <h4 class="rb-h">Kapitelrückblicke</h4>
    ${kap ? `<div class="rb-kapliste">${kap}</div>` : '<p class="dim rb-leer">Noch kein Kapitel abgeschlossen. Am Ende jedes Kapitels erscheint hier sein Rückblick.</p>'}
    ${kampfprotokoll ? kampfprotokollHtml(kampfprotokoll) : ''}
    ${g.seit ? '<p class="dim rb-fuss">Dieser Spielstand ist älter als die Statistik: Kämpfe, Schläge und Schaden zählen erst seit dem Update, die Spielzeit davor ist geschätzt.</p>' : ''}
  </div>`;
}
