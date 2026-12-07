// i18n: ignorieren (nur für Seb, Testmodus, erscheint nirgends in der normalen Oberfläche und wird nicht übersetzt)
// Kampf-Marathon (Seb 07.12.2026): Pfad wählen, dann alle Gegner in Spielreihenfolge K1 bis K7. Vor jedem Kampf
// Sequenz und Ausrüstung wie an dieser Stelle im Spiel, nach jedem Kampf voll und neue Heilmittel. Log zum Weitergeben.
import { MARATHON_KAPITEL, marathonAusruestungText, marathonListe, marathonLogZeile } from '../core/TestMarathon.js';
import { download } from './Download.js';

const SPEICHER = 'nebelakten-test-marathon';
const ARCHIV = 'nebelakten-test-marathon-archiv'; // beendete Läufe (Text-Logs), damit ein Neustart nichts löscht
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function laden() {
  try { return JSON.parse(globalThis.localStorage?.getItem(SPEICHER) ?? 'null'); } catch { return null; }
}
function speichern(m) {
  try { if (m) globalThis.localStorage?.setItem(SPEICHER, JSON.stringify(m)); else globalThis.localStorage?.removeItem(SPEICHER); } catch { /* voll oder gesperrt: dann eben nur bis zum Neuladen */ }
}

function archiv() {
  try { return JSON.parse(globalThis.localStorage?.getItem(ARCHIV) ?? '[]'); } catch { return []; }
}
function archivieren(ui, m) {
  if (!m?.log?.length) return;
  const a = archiv();
  a.push({ zeit: Date.now(), text: kopf(ui, m) + m.log.map(marathonLogZeile).join('\n') });
  try { globalThis.localStorage?.setItem(ARCHIV, JSON.stringify(a.slice(-20))); } catch { /* voll */ }
}

let cache = null;
/** Nur Bosse (Seb 07.12.): Kapitel-, Gebiets- und Zwischenbosse, Rivale und benannte Gegner. Nummern bleiben wie in der ganzen Liste. */
export const nurBoss = (content, x) => !['Gegner', 'Elite'].includes(x.rang) || !!content.encounters[x.id]?.benannt;

function liste(ui, m) {
  const key = `${m.pfade[1]}|${m.elite ? 1 : 0}|${m.nurBosse ? 1 : 0}`;
  if (cache?.key !== key || cache.content !== ui.state.content) {
    const alle = marathonListe(ui.state.content, { pfad: m.pfade[1], elite: m.elite });
    cache = { key, content: ui.state.content, liste: m.nurBosse ? alle.filter((x) => nurBoss(ui.state.content, x)) : alle };
  }
  return cache.liste;
}

/** Filter umschalten und beim selben Kampf (oder dem nächsten danach) bleiben. */
function filterUmschalten(ui, m) {
  const nr = liste(ui, m)[m.pos]?.nr ?? 1;
  m.nurBosse = !m.nurBosse;
  const l = liste(ui, m);
  const i = l.findIndex((x) => x.nr >= nr);
  m.pos = i < 0 ? l.length - 1 : i;
  speichern(m);
  uebersicht(ui, m, m.nurBosse ? 'Nur Bosse: Kapitel-, Gebiets- und Zwischenbosse, Rivale und benannte Gegner.' : 'Wieder alle Gegner.');
}

/** Letztes Ergebnis je Kampf (für die Häkchen in der Liste). */
const letzte = (m) => { const o = {}; for (const e of m.log) o[e.id] = e.ausgang; return o; };
const zeichen = (a) => (a === 'won' || a === 'sofort' ? '✓' : a === 'lost' ? '✗' : a === 'skip' ? '»' : a ? '•' : '');

/** Kurzer Knopftext fürs Testmodus-Fenster. */
export function marathonKnopfText() {
  const m = laden();
  return m ? `Kampf-Marathon fortsetzen (Kampf ${m.pos + 1})` : 'Kampf-Marathon starten';
}

export function openMarathon(ui) {
  const m = laden();
  if (!m) startFenster(ui);
  else uebersicht(ui, m);
}

function startFenster(ui) {
  const pfade = Object.entries(ui.state.content.pathways).map(([id, p]) => `<option value="${esc(id)}">${esc(p.name ?? id)}</option>`).join('');
  const p2 = ui.state.hasP2?.();
  const el = ui.open('testmarathon', `<div data-no-tr><h3>Kampf-Marathon</h3>
    <div class="muted" style="font-size:90%">Alle Gegner in Spielreihenfolge, Kapitel 1 bis 7, gruppiert nach Kapitel. Vor jedem Kampf werden Sequenz und Ausrüstung gesetzt, die an dieser Stelle realistisch sind (aus den Balance-Simulationen), Leben und Nerven sind voll, dazu ein paar Heilmittel. Nach dem Kampf geht es zurück in die Übersicht. Kein Ortswechsel nach Niederlagen, Balance-Werte bleiben unverändert.</div>
    <p>Pfad Spieler 1: <select class="mar-p1">${pfade}</select></p>
    ${p2 ? `<p>Pfad Spieler 2: <select class="mar-p2">${pfade}</select></p>` : '<p class="muted" style="font-size:90%">Spieler 2 spielt nicht mit (für Koop vorher Spieler 2 dazuholen).</p>'}
    <p><label><input type="checkbox" class="mar-boss"> Nur Bosse (Kapitel-, Gebiets- und Zwischenbosse, Rivale, benannte Gegner)</label></p>
    <p><label><input type="checkbox" class="mar-elite"> Elite-Varianten mitnehmen (verdoppelt etwa die normalen Gegner)</label></p>
    <div class="actions center"><button class="primary" data-act="los">Start</button>${archiv().length ? `<button data-act="alt">Frühere Läufe herunterladen (${archiv().length})</button>` : ''}<button data-act="x">Schließen</button></div></div>`);
  el.querySelector('[data-act=alt]')?.addEventListener('click', () => download(`kampf-marathon-fruehere-${new Date().toISOString().slice(0, 10)}.txt`, archiv().map((x) => x.text).join('\n\n----------\n\n') + '\n', 'text/plain'));
  const sel2 = el.querySelector('.mar-p2');
  if (sel2) sel2.selectedIndex = 1;
  for (const s of el.querySelectorAll('select, input')) s.onkeydown = (e) => e.stopPropagation();
  el.querySelector('[data-act=x]').onclick = () => ui.close();
  el.querySelector('[data-act=los]').onclick = () => {
    const neu = { pfade: { 1: el.querySelector('.mar-p1').value, 2: sel2?.value ?? null }, elite: el.querySelector('.mar-elite').checked, nurBosse: el.querySelector('.mar-boss').checked, pos: 0, log: [], versuche: {}, start: Date.now() };
    speichern(neu);
    uebersicht(ui, neu);
  };
}

function uebersicht(ui, m, meldung = '') {
  const l = liste(ui, m);
  m.pos = Math.max(0, Math.min(m.pos, l.length - 1));
  const e = l[m.pos];
  const status = letzte(m);
  const content = ui.state.content;
  const pfadName = (id) => content.pathways[id]?.name ?? id;
  const kapRow = Object.entries(MARATHON_KAPITEL).map(([k, d]) => {
    const im = l.filter((x) => x.kapitel === Number(k));
    const fertig = im.filter((x) => status[x.id] === 'won' || status[x.id] === 'sofort').length;
    return `<button data-kap="${k}" title="${esc(d.name)}" style="margin:1px${Number(k) === e.kapitel ? ';outline:1px solid #e8d9a0' : ''}">K${k} <span class="muted">${fertig}/${im.length}</span></button>`;
  }).join('');
  const letzter = m.log[m.log.length - 1];
  const kapListe = l.map((x, i) => [x, i]).filter(([x]) => x.kapitel === e.kapitel).map(([x, i]) => `<button data-pos="${i}" style="display:block;width:100%;text-align:left;margin:0;padding:1px 4px${i === m.pos ? ';outline:1px solid #e8d9a0' : ''}">${zeichen(status[x.id]) || '&nbsp;'} #${x.nr} Seq ${x.seq} · ${esc(x.name)} <span class="muted">(${esc(x.rang)}, ${esc(x.ort)})</span></button>`).join('');
  const logText = m.log.map(marathonLogZeile).join('\n');
  const siege = m.log.filter((x) => x.ausgang === 'won').length;
  const nieder = m.log.filter((x) => x.ausgang === 'lost').length;
  const el = ui.open('testmarathon', `<div data-no-tr><h3>Kampf-Marathon · ${esc(pfadName(m.pfade[1]))}${m.pfade[2] && ui.state.hasP2?.() ? ` + ${esc(pfadName(m.pfade[2]))}` : ''}</h3>
    <div class="testreise">${kapRow}</div>
    ${meldung ? `<div style="color:#e8d9a0;margin:4px 0">${esc(meldung)}</div>` : ''}
    ${letzter ? `<div class="muted" style="font-size:90%;margin:4px 0">Zuletzt: ${esc(marathonLogZeile(letzter))}</div>` : ''}
    <div style="border:1px solid #555;padding:6px;margin:6px 0">
      <div class="muted">Kampf ${m.pos + 1} von ${l.length}${m.nurBosse ? ` (nur Bosse, Nr. ${e.nr} der ganzen Liste)` : ''} · ${esc(MARATHON_KAPITEL[e.kapitel].name)} · ${esc(e.rang)}${status[e.id] ? ` · zuletzt ${zeichen(status[e.id])}` : ''}</div>
      <div style="font-size:120%;margin:2px 0"><b>${esc(e.name)}</b> <span class="muted" style="font-size:80%">${esc(e.id)}</span></div>
      <div>Fundort: ${esc(e.ort)}</div>
      <div>Du: ${esc(marathonAusruestungText(content, e))}</div>
    </div>
    <div class="actions center">
      <button class="primary" data-act="kampf">Kampf starten</button>
      <button data-act="weiter">Überspringen</button>
      <button data-act="zurueck">Zurück</button>
      <button data-act="bosse">${m.nurBosse ? 'Alle Gegner zeigen' : 'Nur Bosse'}</button>
      <button data-act="laden2">Log herunterladen</button>
    </div>
    <details><summary class="muted">Alle Kämpfe in ${esc(MARATHON_KAPITEL[e.kapitel].name)} (anklicken zum Springen)</summary><div style="max-height:30vh;overflow:auto;font-size:90%">${kapListe}</div></details>
    <details><summary class="muted">Ergebnis-Log (${m.log.length} Kämpfe, ${siege} Siege, ${nieder} Niederlagen)</summary>
      <textarea readonly class="mar-log" style="width:100%;height:20vh;font:inherit;font-size:80%">${esc(logText)}</textarea>
      <div class="actions center"><button data-act="kopieren">Log kopieren</button><button data-act="laden">Log herunterladen</button><button data-act="leeren">Log leeren</button></div>
    </details>
    <div class="actions center"><button data-act="ende" title="Das Log bleibt erhalten: im Startfenster unter „Frühere Läufe herunterladen“">Marathon beenden (Log bleibt)</button><button data-act="x">Schließen <span class="key">Esc</span></button></div></div>`);
  const neu = (pos, text = '') => { m.pos = pos; speichern(m); uebersicht(ui, m, text); };
  el.querySelector('[data-act=kampf]').onclick = () => kampfStarten(ui, m, e);
  el.querySelector('[data-act=weiter]').onclick = () => {
    m.log.push({ nr: e.nr, id: e.id, name: e.name, kapitel: e.kapitel, seq: e.seq, ausgang: 'skip', zeit: Date.now() });
    neu(Math.min(m.pos + 1, l.length - 1));
  };
  el.querySelector('[data-act=zurueck]').onclick = () => neu(Math.max(0, m.pos - 1));
  el.querySelector('[data-act=bosse]').onclick = () => filterUmschalten(ui, m);
  el.querySelectorAll('[data-kap]').forEach((b) => { b.onclick = () => neu(l.findIndex((x) => x.kapitel === Number(b.dataset.kap))); });
  el.querySelectorAll('[data-pos]').forEach((b) => { b.onclick = () => neu(Number(b.dataset.pos)); });
  el.querySelector('[data-act=kopieren]').onclick = async () => {
    try { await navigator.clipboard.writeText(logText); uebersicht(ui, m, 'Log kopiert.'); } catch { el.querySelector('.mar-log').select(); }
  };
  el.querySelector('[data-act=laden]').onclick = () => download(`kampf-marathon-${new Date().toISOString().slice(0, 10)}.txt`, kopf(ui, m) + logText, 'text/plain');
  el.querySelector('[data-act=leeren]').onclick = () => { m.log = []; m.versuche = {}; neu(m.pos, 'Log geleert.'); };
  el.querySelector('[data-act=ende]').onclick = () => { archivieren(ui, m); speichern(null); startFenster(ui); };
  el.querySelector('[data-act=laden2]').onclick = () => el.querySelector('[data-act=laden]').click();
  el.querySelector('[data-act=x]').onclick = () => ui.close();
}

function kopf(ui, m) {
  const p = (id) => ui.state.content.pathways[id]?.name ?? id;
  return `Kampf-Marathon (Testmodus) · ${p(m.pfade[1])}${m.pfade[2] ? ` + ${p(m.pfade[2])}` : ''} · ${m.elite ? 'mit' : 'ohne'} Elite-Varianten · ${new Date().toLocaleString('de-DE')}\n\n`;
}

let laufend = null;

/** Kampfende-Meldungen (CombatScene.leave) einsammeln: Hauptkampf und Folgekämpfe (on_win.combat). */
function kampfEnde({ id, outcome } = {}) {
  if (!laufend) return;
  const k = laufend.ui.state.letzterKampf;
  laufend.teile.push({ id, ausgang: outcome, runden: k?.id === id ? k.runden : null, rest: k?.id === id ? k.rest : null });
}

function kampfStarten(ui, m, e) {
  const sc = ui.scene;
  if (!sc?.startCombat) { uebersicht(ui, m, 'Keine Welt geladen.'); return; }
  const s = ui.state;
  s.testMarathonVorbereiten(e, m.pfade);
  s.flags.delete(`won_${e.id}`);
  m.versuche[e.id] = (m.versuche[e.id] ?? 0) + 1;
  speichern(m);
  if (!laufend && sc.game?.events && !sc.game.__marathonHoert) { sc.game.events.on('kampf-ende', kampfEnde); sc.game.__marathonHoert = true; }
  laufend = { ui, m, e, teile: [], nachher: null, t0: performance.now() };
  s.testMarathonLaeuft = true;
  ui.close();
  sc.startCombat(e.id, (result) => { if (laufend) laufend.nachher = result; });
  setTimeout(warten, 500);
}

/** Wartet, bis Kampf, Folgekämpfe, Siegesmeldung und Zwischenszene vorbei sind, und trägt das Ergebnis ein. */
function warten() {
  if (!laufend) return;
  const { ui, m, e } = laufend;
  const sc = ui.scene;
  const aktiv = !!(sc?.kampfStartet || sc?.kampfWartet || (sc?.combatKey && sc.scene?.isActive?.(sc.combatKey)) || ui.combatScene || ui.state.pendingCombat);
  const fertig = laufend.teile.length || laufend.nachher;
  if (aktiv || ui.modal || (!fertig && performance.now() - laufend.t0 < 5000)) { setTimeout(warten, 400); return; }
  const { teile, nachher } = laufend;
  laufend = null;
  ui.state.testMarathonLaeuft = false;
  if (!fertig) { uebersicht(ui, m, 'Der Kampf ist nicht gestartet (vielleicht gerade ein Ortswechsel). Nochmal versuchen.'); return; }
  const l = liste(ui, m);
  const letzt = teile[teile.length - 1];
  const ausgang = letzt?.ausgang ?? (nachher?.outcome === 'won' ? 'sofort' : nachher?.outcome ?? '?');
  const runden = teile.reduce((a, t) => a + (t.runden ?? 0), 0) || null;
  m.log.push({ nr: e.nr, id: e.id, name: e.name, kapitel: e.kapitel, seq: e.seq, ausgang, runden, rest: letzt?.rest ?? null,
    phasen: teile.length > 1 ? teile.length : undefined, versuch: m.versuche[e.id] ?? 1, zeit: Date.now() });
  if (m.log.length > 3000) m.log.splice(0, m.log.length - 3000);
  // Sieg: weiter zum nächsten Gegner. Sonst stehen bleiben (nochmal oder überspringen).
  if (ausgang === 'won' || ausgang === 'sofort') m.pos = Math.min(m.pos + 1, l.length - 1);
  speichern(m);
  ui.state.testMarathonVorbereiten(l[m.pos], m.pfade); // nach jedem Kampf: voll und frische Heilmittel
  const text = ausgang === 'won' || ausgang === 'sofort' ? `${e.name}: ${ausgang === 'sofort' ? 'Sofortsieg durch die Gestalt' : 'Sieg'}. Weiter mit dem nächsten Gegner.` : `${e.name}: ${ausgang === 'lost' ? 'Niederlage' : ausgang}. Nochmal (Kampf starten) oder überspringen.`;
  uebersicht(ui, m, text);
}

