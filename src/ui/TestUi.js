// i18n: ignorieren (nur für Seb, erscheint nirgends in der Oberfläche und wird nicht übersetzt)
// Verborgener Testmodus: Nach „Neues Spiel“ Umschalt + Ä + Ö + Ü gleichzeitig → Kennwort.
// Ist er an, öffnet dieselbe Tastenfolge die Testreise zu allen Karten.
import { TEST_SETS, testCodeOk, testmodusOffen, watchUmlautCombo } from '../core/Testmodus.js';
import { ZWISCHENSZENEN, zwischenszeneBauen } from '../data/zwischenszenen.js';
import { KERNSZENEN, kernszeneBauen, thronShots } from '../data/kernszenen.js';
import { BOSS_SZENEN } from '../data/bossSzenen.js';
import { marathonKnopfText, openMarathon } from './TestMarathonUi.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

export function installTestmodus(ui) {
  if (!testmodusOffen()) return;
  watchUmlautCombo(window, () => testCombo(ui));
}

function testCombo(ui) {
  if (!ui.scene || ui.combatScene || ui.modal === 'combat' || ui.modal === 'title') return;
  if (ui.state.testmodus) { openTestReise(ui); return; }
  if (!ui.testArmed) return;
  const el = ui.open('testcode', `<div data-no-tr>
    <h3>Passwort</h3>
    <input type="password" class="testcode" autocomplete="off" style="width:100%;font:inherit;padding:4px">
    <div class="muted testcode-msg" style="min-height:1.2em"></div>
    <div class="actions center"><button class="primary" data-act="ok">OK</button><button data-act="x">Abbrechen</button></div></div>`);
  const input = el.querySelector('input');
  const msg = el.querySelector('.testcode-msg');
  const go = async () => {
    if (!(await testCodeOk(input.value))) { msg.textContent = 'Falsch.'; input.select(); return; }
    ui.testArmed = false;
    ui.state.startTestmodus();
    openTestReise(ui); // gleich die Liste aller Orte zeigen (ohne Wahl: Karte neu aufbauen)
    ui.testRebuild = true;
  };
  input.onkeydown = (e) => {
    e.stopPropagation(); // Tasten gehören dem Feld (Phaser und Ui.onKey bleiben draußen)
    if (e.key === 'Enter') go();
    if (e.key === 'Escape') ui.close();
  };
  el.querySelector('[data-act=ok]').onclick = go;
  el.querySelector('[data-act=x]').onclick = () => ui.close();
  setTimeout(() => input.focus(), 0);
}

function openTestReise(ui) {
  const names = { kettlegate: 'Kettlegate', wexmoor: 'Wexmoor', dunscar: 'Dunscar', himmel: 'Himmelsstadt', calderwick: 'Calderwick', briarholt: 'Briarholt' };
  const groups = Object.entries(ui.state.testKarten()).map(([city, maps]) => `<h4>${esc(names[city] ?? city)}</h4>
    <div class="testreise">${maps.map((m) => `<button data-map="${esc(m.id)}" style="margin:1px">${esc(m.name)}</button>`).join('')}</div>`).join('');
  const zw = `<h4>Zwischenszenen ansehen</h4><div class="testreise">${ZWISCHENSZENEN.map((z) => `<button data-zw="${esc(z.id)}" style="margin:1px">${esc(z.id)}</button>`).join('')}</div>`;
  const ks = `<h4>Kernszenen ansehen</h4><div class="testreise">${[...KERNSZENEN.map((k) => k.id), 'k3_thron_s', 'k3_thron_n'].map((k) => `<button data-ks="${esc(k)}" style="margin:1px">${esc(k)}</button>`).join('')}</div>`;
  const bs = `<h4>Boss-Zwischenszenen ansehen</h4><div class="testreise">${Object.keys(BOSS_SZENEN).map((k) => `<button data-bs="${esc(k)}" style="margin:1px">${esc(k)}</button>`).join('')}</div>`;
  const el = ui.open('testreise', `<div data-no-tr><h3>Testmodus</h3><div style="max-height:60vh;overflow:auto">${marathonHtml()}${ausruestungHtml(ui)}${bosseHtml(ui)}${zw}${ks}${bs}${groups}</div>
    <div class="actions center"><button data-act="x">Schließen <span class="key">Esc</span></button></div></div>`);
  el.querySelectorAll('[data-map]').forEach((b) => { b.onclick = () => { ui.testRebuild = false; ui.close(); ui.scene?.travelTo?.(b.dataset.map, 'default'); }; });
  el.querySelectorAll('[data-bs]').forEach((b) => { b.onclick = () => { ui.close(); ui.bossSzene(b.dataset.bs, () => {}); }; });
  el.querySelectorAll('[data-ks]').forEach((b) => { b.onclick = () => {
    const id = b.dataset.ks;
    const sz = id.startsWith('k3_thron') ? { id, kern: true, shots: thronShots(id === 'k3_thron_s', ui.state.hasP2?.()) } : kernszeneBauen(id);
    ui.close(); ui.zwischenszene(sz, () => {});
  }; });
  el.querySelectorAll('[data-zw]').forEach((b) => { b.onclick = () => { ui.close(); ui.zwischenszene(zwischenszeneBauen(ui.state, b.dataset.zw), () => {}); }; });
  el.querySelector('[data-act=x]').onclick = () => closeTestReise(ui);
  el.querySelector('[data-act=marathon]').onclick = () => { ui.testRebuild = false; openMarathon(ui); };
  const msg = el.querySelector('.test-ausr-msg');
  el.querySelectorAll('[data-set]').forEach((b) => { b.onclick = () => { msg.textContent = ui.state.testAusruesten(b.dataset.set, Number(b.dataset.p)); }; });
  el.querySelectorAll('[data-boss]').forEach((b) => { b.onclick = () => bossStarten(ui, b.dataset.boss, b.dataset.karte); });
  el.querySelectorAll('[data-seq]').forEach((b) => { b.onclick = () => { msg.textContent = ui.state.testSequenz(Number(b.dataset.seq), Number(b.dataset.p)); }; });
}

/** Kampf-Marathon (Seb 07.12.): alle Gegner nacheinander mit passender Sequenz und Ausrüstung. */
function marathonHtml() {
  return `<h4>Kampf-Marathon</h4>
    <div class="muted" style="font-size:90%">Pfad wählen, dann alle Gegner von Kapitel 1 bis 7 nacheinander, jeweils mit realistischer Sequenz und Ausrüstung, danach wieder voll. Mit Fundort, Kapitel-Sprung und Ergebnis-Log.</div>
    <div class="testreise"><button class="primary" data-act="marathon" style="margin:1px">${esc(marathonKnopfText())}</button></div>`;
}

/** Bosse zum Direktstart (Seb 07.12.: „dann kann ich mich gleich durchtesten“). */
function bosseHtml(ui) {
  const gruppen = ui.state.testBosse().map((g) => `<div class="testreise"><span class="muted">${esc(g.titel)}:</span> ${g.bosse.map((b) => `<button data-boss="${esc(b.id)}" data-karte="${esc(b.map ?? '')}" title="${esc(b.map ? `Karte: ${b.map}` : 'startet hier')}" style="margin:1px">${esc(b.name)}</button>`).join('')}</div>`).join('');
  return `<h4>Bosse direkt starten</h4>
    <div class="muted" style="font-size:90%">Reist zum Ort des Bosses und startet den Kampf (mit Auftritt und allen Phasen). Bosse ohne festen Ort kämpfen dort, wo du gerade bist. Ein Sieg zählt wie im Spiel; der Knopf geht trotzdem immer wieder.</div>${gruppen}`;
}

/** Zum Boss reisen und den Kampf vormerken; die Welt startet ihn, sobald die Karte steht (HalbgottRitual.update). */
function bossStarten(ui, id, karte) {
  ui.testRebuild = false;
  ui.close();
  const sc = ui.scene;
  if (!sc) return;
  ui.state.flags.delete(`won_${id}`); // im Testmodus wieder sichtbar und erneut spielbar
  if (karte && karte !== ui.state.map) { ui.state.combatBy = ui.state.acting ?? 1; ui.state.pendingCombat = id; sc.travelTo?.(karte, 'default'); }
  else sc.startCombat?.(id);
}

/** Ausrüstungs-Sets und Sequenz für ehrliche Kampftests, je Spieler (Spieler 2 nur, wenn er mitspielt). */
function ausruestungHtml(ui) {
  const spieler = ui.state.hasP2?.() ? [1, 2] : [1];
  const reihe = (p) => `<div class="testreise">${spieler.length > 1 ? `<b>Spieler ${p}:</b> ` : ''}${TEST_SETS.map((x) => `<button data-set="${esc(x.id)}" data-p="${p}" title="${esc(x.info)}" style="margin:1px">${esc(x.name)}</button>`).join('')}</div>
    <div class="testreise"><span class="muted">Sequenz:</span> ${[9, 8, 7, 6, 5, 4].map((n) => `<button data-seq="${n}" data-p="${p}" style="margin:1px">${n}</button>`).join('')}</div>`;
  const liste = TEST_SETS.map((x) => `<li><b>${esc(x.name)}</b>: ${esc(x.info)}</li>`).join('');
  return `<h4>Ausrüstung für Kampftests</h4>
    <div class="muted" style="font-size:90%">Ein Set ersetzt Waffen, Kleidung, Artefakte und Verbrauchsgüter des Spielers, setzt die Sequenz (wenn schon ein Pfad gewählt ist) und füllt Leben und Nerven.</div>
    ${spieler.map(reihe).join('')}
    <div class="test-ausr-msg" style="min-height:1.2em;color:#e8d9a0"></div>
    <details><summary class="muted">Was steckt in den Sets?</summary><ul style="font-size:90%;margin:2px 0 6px 16px">${liste}</ul></details>`;
}

/** Schließen; direkt nach dem Freischalten wird die Karte neu aufgebaut (Bosse, Gegner, Zirkel). */
export function closeTestReise(ui) {
  ui.close();
  if (ui.testRebuild) { ui.testRebuild = false; ui.scene?.travelTo?.(ui.state.map, ui.state.spawn ?? 'default'); }
}

export function bindTestPause(ui, el) {
  const b = el.querySelector('[data-act=testreise]');
  if (b) b.onclick = () => openTestReise(ui);
}
