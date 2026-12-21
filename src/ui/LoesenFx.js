// Lösen belohnender (Seb 11.12., Playtest Redleng: „waun ma so fan is fo so fälle/rätsel lösen is ds geil“, die Momente
// des Lösens sollen sich mehr nach Belohnung anfühlen). Drei kurze Rückmeldungen, alle einmalig und ohne Dauereffekt
// (Redleng fand ständige Bildschirmeffekte anstrengend):
//  1. Richtige Verknüpfung im Notizbuch: Klick-Klang, Stempel „Spur bestätigt“, die zwei Informationen und die neue
//     Schlussfolgerung glimmen einmal auf.
//  2. Fall gelöst (Schlussbild): Aktenstempel „GELÖST“ mit kurzer Phrase und eine Bilanz der gezogenen Schlussfolgerungen.
//     Falsch gelöst: „UNGELÖST“, dunkle Enden ohne Wertung (z. B. Kapitel 2 Lichtmeister): „ABGESCHLOSSEN“, beide ohne Phrase.
//  3. Auf der richtigen Spur: Ist die Hälfte bzw. sind alle Schlussfolgerungen eines Falls gezogen, sagt Marlowe (Fälle
//     in Kettlegate) einen kurzen Satz, danach dein eigener Gedanke (Marlowe ist dann nicht mehr dabei). Bestätigte
//     Informationen glimmen beim nächsten Öffnen der Fallakte einmal auf.
// Barrierefreiheit „Wackeln und Blitze: aus“ zeigt Stempel und Karte ohne Bewegung und ohne Glimmen.
import { esc } from './esc.js';
import { headFace, uiSprite } from './uiShared.js';
import { zugang, lesedauer } from '../core/Zugang.js';
import { isSolved } from '../core/journal.js';

const ruhig = () => zugang().ruhe === 'aus';

/** Schlussfolgerungen eines Falls, die zählen (wie der Zähler in der Fallakte: ohne Ansehen 0). */
export function fallSchluesse(state, caseId) {
  const alle = (state.content.deductions ?? []).filter((d) => d.case === caseId && d.honor !== 0);
  return { alle, gezogen: alle.filter((d) => state.hasConclusion(d.id)) };
}

// --- 1. Richtige Verknüpfung ---------------------------------------------------------------------------

/** Nach renderNotebook: Stempel über die Fallakte, Glimmen an den verknüpften Informationen und der neuen Schlussfolgerung. */
export function spurBestaetigt(ui, { facts = [], deductions = [] } = {}) {
  const panel = ui.layer?.querySelector('.panel.notebook');
  if (!panel) return;
  ui.sfx?.('ui_spur_klick');
  if (!ruhig()) {
    for (const f of facts) panel.querySelector(`[data-fact="${f}"]`)?.classList.add('glimmer');
    for (const d of deductions) panel.querySelector(`[data-ded="${d}"]`)?.classList.add('glimmer');
  }
  panel.querySelector('.spur-stempel')?.remove();
  const st = document.createElement('div');
  st.className = `spur-stempel${ruhig() ? ' ruhig' : ''}`;
  st.setAttribute('aria-hidden', 'true');
  st.innerHTML = `<span>${deductions.length > 1 ? `Spuren bestätigt: ${deductions.length}` : 'Spur bestätigt'}</span>`;
  panel.appendChild(st);
  setTimeout(() => st.remove(), 1700);
  if (!ruhig()) glitzern(panel, deductions.map((d) => panel.querySelector(`[data-ded="${d}"]`)).filter(Boolean)[0] ?? st);
}

/** Seb 11.12.: kleines Glitzern bei richtiger Verknüpfung. Zehn Pixelfunken springen einmal von der neuen Schlussfolgerung weg. */
export function glitzern(panel, ziel, n = 10) {
  if (!panel || !ziel) return;
  const p = panel.getBoundingClientRect();
  const z = ziel.getBoundingClientRect();
  const box = document.createElement('div');
  box.className = 'glitzer';
  box.setAttribute('aria-hidden', 'true');
  box.style.left = `${z.left - p.left + panel.scrollLeft + z.width / 2}px`;
  box.style.top = `${z.top - p.top + panel.scrollTop + z.height / 2}px`;
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const w = (i / n) * Math.PI * 2 + 0.3;
    const r = 1.6 + (i % 3) * 0.7;
    return `<i style="--dx:${(Math.cos(w) * r * 1.6).toFixed(2)}em;--dy:${(Math.sin(w) * r).toFixed(2)}em;animation-delay:${(i % 4) * 0.06}s"></i>`;
  }).join('');
  panel.appendChild(box);
  setTimeout(() => box.remove(), 1200);
}

// --- 2. Fall gelöst ------------------------------------------------------------------------------------

/** Welcher Stempel aufs Schlussbild kommt. */
export function fallStempelArt(end, falsch) {
  if (falsch) return { text: 'UNGELÖST', cls: 'ungeloest', klang: 'ui_fall_zu' };
  if ((end?.honor ?? 0) < 0) return { text: 'ABGESCHLOSSEN', cls: 'abgeschlossen', klang: 'ui_fall_zu' };
  return { text: 'GELÖST', cls: 'geloest', klang: 'ui_fall_geloest' };
}

/** Bilanz unter dem Schlusstext: wie viele Schlussfolgerungen gezogen, die ersten Namen. Leer ohne zählende Schlussfolgerungen. */
export function fallBilanzHtml(state, caseId) {
  const { alle, gezogen } = fallSchluesse(state, caseId);
  if (!alle.length) return '';
  const namen = gezogen.slice(0, 5).map((d) => `<span class="eb-name">${esc(d.name)}</span>`).join('');
  const mehr = gezogen.length > 5 ? `<span class="eb-name muted">+${gezogen.length - 5}</span>` : '';
  return `<div class="ende-bilanz"><div class="eb-kopf">Gezogene Schlussfolgerungen: ${gezogen.length} von ${alle.length}</div>${namen || mehr ? `<div class="eb-namen">${namen}${mehr}</div>` : ''}</div>`;
}

/** Stempel kurz nach dem Öffnen des Schlussbilds aufs Fenster drücken (einmal, kein Dauereffekt). */
export function fallStempel(ui, el, art) {
  if (!el || !art) return;
  setTimeout(() => {
    if (!el.isConnected) return;
    const st = document.createElement('div');
    st.className = `fall-stempel ${art.cls}${ruhig() ? ' ruhig' : ''}`;
    st.setAttribute('role', 'img');
    st.setAttribute('aria-label', art.text);
    st.innerHTML = `<span>${esc(art.text)}</span>`;
    el.appendChild(st);
    // Auf Höhe des Weiter-Knopfs rechts daneben: weiter unten verdeckte der Stempel die Zeile mit Ansehen und neuem Rang
    const knopf = el.querySelector('[data-act=ok]');
    if (knopf && knopf.offsetParent === st.offsetParent) {
      st.style.bottom = 'auto';
      st.style.top = `${Math.round(knopf.offsetTop + knopf.offsetHeight / 2 - st.offsetHeight / 2)}px`;
    }
    ui.sfx?.(art.klang);
  }, 650);
}

// --- 3. Auf der richtigen Spur -------------------------------------------------------------------------

export const SPUR_SAETZE = {
  marlowe: {
    halb: ['Du bist auf der richtigen Spur. Bleib dran.', 'Gut. Das passt zusammen. Weiter so.', 'Jetzt wird ein Bild daraus. Nicht lockerlassen.'],
    voll: ['Alle Fäden liegen auf dem Tisch. Prüf, was gesichert ist, und bring es zu Ende.'],
  },
  gedanke: {
    halb: ['Ich bin auf der richtigen Spur.', 'Das passt zusammen. Weiter.', 'Langsam wird ein Bild daraus.'],
    voll: ['Alle Fäden liegen auf dem Tisch. Jetzt prüfen, was gesichert ist, und es zu Ende bringen.'],
  },
};

/**
 * Schwelle, die eine neue Schlussfolgerung gerade überschritten hat: 'voll' (alle gezogen), 'halb' (Hälfte erreicht) oder null.
 * vorher = Anzahl vor dieser Schlussfolgerung. Kleine Fälle (unter 3) melden nur 'voll'.
 */
export function spurSchwelle(vorher, nachher, gesamt) {
  if (!gesamt || nachher <= vorher) return null;
  if (nachher >= gesamt && vorher < gesamt) return 'voll';
  const halb = Math.ceil(gesamt / 2);
  if (gesamt >= 3 && nachher >= halb && vorher < halb) return 'halb';
  return null;
}

/** Wer spricht: Marlowe bei den Kettlegate-Fällen, sonst der eigene Gedanke. */
export const spurSprecher = (caseId) => (/^case_0\d$/.test(caseId ?? '') ? 'marlowe' : 'gedanke');

/**
 * Auf 'conclusion' (nur die Haupt-Ui): sammelt kurz (Auto-Verknüpfen zieht mehrere auf einmal) und zeigt höchstens eine
 * Karte je Fall und Schwelle. Wartet auf die Welt oder das Notizbuch (nicht über Dialog, Kampf, Schlussbild).
 */
export function richtigeSpurMelden(ui, dedId) {
  const s = ui.state;
  const d = s.deduction?.(dedId);
  if (!d || !d.case || d.case === 'side' || d.honor === 0) return;
  ui._spurNeu ??= new Map();
  const liste = ui._spurNeu.get(d.case) ?? [];
  liste.push(dedId);
  ui._spurNeu.set(d.case, liste);
  clearTimeout(ui._spurTimer);
  ui._spurTimer = setTimeout(() => {
    const neu = ui._spurNeu;
    ui._spurNeu = new Map();
    for (const [caseId, ids] of neu) {
      const { alle, gezogen } = fallSchluesse(s, caseId);
      const stufe = spurSchwelle(gezogen.length - ids.length, gezogen.length, alle.length);
      if (stufe) spurKarte(ui, caseId, stufe);
    }
  }, 150);
}

function spurKarte(ui, caseId, stufe, versuch = 0) {
  const root = ui.root ?? document.getElementById('ui');
  if (!root) return;
  // Neulings-Durchlauf 20.12.: wartet die Karte, bis der Fall schon abgeschlossen ist (letzter Schluss im Gespräch, gleich danach
  // angeklagt), käme „bring es zu Ende“ erst im nächsten Fall. Dann lieber gar nicht.
  if (isSolved(ui.state, caseId)) return;
  const frei = !ui.modal || ui.modal === 'notebook';
  if (!frei || root.querySelector('.spur-karte')) {
    if (versuch < 120) setTimeout(() => spurKarte(ui, caseId, stufe, versuch + 1), 500);
    return;
  }
  const wer = spurSprecher(caseId);
  const pool = SPUR_SAETZE[wer][stufe];
  ui._spurZaehler = (ui._spurZaehler ?? 0) + 1;
  const satz = pool[ui._spurZaehler % pool.length];
  const kopf = wer === 'marlowe' ? headFace('marlowe', 'Inspektorin Marlowe') : uiSprite('icons', 'lupe', 1 / 8, 'spk-lupe');
  const el = document.createElement('div');
  el.className = `spur-karte ${wer}${ruhig() ? ' ruhig' : ''}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="spk-kopf">${kopf}</div><div class="spk-text"><small>${wer === 'marlowe' ? 'Inspektorin Marlowe' : 'Dein Gedanke'}</small><span>„${esc(satz)}“</span></div>`;
  root.appendChild(el);
  ui.sfx?.('ui_richtige_spur');
  // Neulings-Durchlauf Fall 3 (21.12.): Wer im Notizbuch den letzten Schluss zieht und es schließt, bekommt gleich die
  // Enthüllungs-Szene. Die Karte lag dann über deren Untertiteln. Solange ein anderes Fenster offen ist, wartet sie unsichtbar
  // und läuft danach weiter.
  let rest = lesedauer(3600);
  const takt = () => {
    if (!el.isConnected) return;
    const sichtbar = !ui.modal || ui.modal === 'notebook';
    el.classList.toggle('wartet', !sichtbar);
    if (sichtbar) rest -= 250;
    if (rest > 0) { setTimeout(takt, 250); return; }
    el.classList.add('out');
    setTimeout(() => el.remove(), 500);
  };
  setTimeout(takt, 250);
}

// --- Glimmen bestätigter Informationen -------------------------------------------------------------------

/** Merkt eine frisch bestätigte Information (Haupt-Ui), damit sie beim nächsten Öffnen der Fallakte einmal glimmt. */
export function glimmenMerken(ui, factId) {
  const base = ui.base ?? ui;
  (base._glimmen ??= new Set()).add(factId);
}

/** Beim Aufbau der Fallakte: Klasse 'glimmer' für gemerkte Informationen, danach vergessen (einmal je Information). */
export function glimmenNehmen(ui, factId) {
  const set = (ui.base ?? ui)._glimmen;
  if (!set?.has(factId)) return false;
  set.delete(factId);
  return !ruhig();
}
