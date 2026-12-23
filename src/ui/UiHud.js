// Teil der HTML-Oberfläche (Klasse Ui, src/ui/Ui.js): HUD in der Welt: Uhr, Wetter, Ziel, Leisten (Leben, Nerven, Unruhe, Verdauung), Geld, Ansehen, Schnellleiste.
// Die Methoden werden per mixin() auf Ui.prototype übertragen; „this“ ist immer die Ui.
import { trankTourFaellig, startTrankTour } from './IntroTour.js';
import { keyFor, shortKeyName } from '../core/Keymap.js';
import { worldSound, uiSound } from '../core/sounds.js';
import { fmtDigest } from '../core/Pathways.js';
import { fmtSec } from '../core/Talents.js';
import { p2HeadUrl, ZIRKEL_URL } from '../world/assets.js';
import { aktuellesZiel } from '../core/Guide.js';
import { tr } from '../core/I18n.js';
import { ptmAn } from '../core/PlaytestModus.js';
import { faelligerTipp, tippGezeigt, tippNochPassend } from '../core/Einstiegstipps.js';
import { einstiegsTippsAn, lesedauer, setZugang } from '../core/Zugang.js';
import { isSolved } from '../core/journal.js';
import { WETTER, NEBELNACHT, SEASON_NAMES } from '../core/Wetter.js';
import { wegbeschreibung, zielName } from '../data/aufstiegHinweise.js';
import {
  atlasIcon, itemIconBig, TILE_ICON_EM, FORM_BAR_ID, barHideId, formFaceIcon, talentIconHud, dangerIcon, coin, uiSprite, setHudBar, setIf, esc,
  werteIcon,
} from './uiShared.js';

export class UiHud {
  /** Kleine Uhr oben in der Bildmitte (Seb 2026-11-26): Uhrzeit des Spieltags, Jahreszeit und Tag, Wettersymbol. */
  updateUhr() {
    const el = this.$('.uhr');
    const s = this.state;
    if (!el || !s.uhrzeit) return;
    const { h, m } = s.uhrzeit();
    const nn = s.nebelnacht();
    const w = WETTER[nn ? 'nebel' : s.wetter()];
    const muede = (s.pathway || s.p2?.pathway) && s.muedigkeit ? s.muedigkeit() : { stufe: 0 }; // Übermüdung trifft nur Pfadgänger (Seb 16.12.): sichtbar unter der Uhr, Wirkung im Tooltip
    const mz = muede.stufe ? `<div class="muede muede-${muede.stufe}">${werteIcon('muede')}${muede.name}${muede.gain > 1 ? ` · Unruhe +${Math.round((muede.gain - 1) * 100)} %` : ''}${muede.anstieg ? ' · steigt' : ''}</div>` : '';
    const html = `<span class="zeit">${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}</span> <span>${w.icon}</span> <div class="sub"><span>${SEASON_NAMES[s.season()] ?? ''}</span> · <span>Tag ${s.seasonDay()}</span></div>${mz}`;
    if (html !== this.uhrHtml) { this.uhrHtml = html; el.innerHTML = html; }
    el.classList.toggle('nacht', s.isNight());
    el.classList.toggle('nebelnacht', nn);
    if (muede.naechte !== this.uhrMuede) { this.uhrMuede = muede.naechte; this.updateWetter(); } // Tooltip mit der Wirkung nachziehen
  }

  /** Tag/Nacht und Wetter (core/Wetter.js) unter dem Ortsnamen; Wirkung im Kampf als Tooltip. */
  /** Seb 2026-11-28: Tag/Wetter stehen nur noch in der Uhr; die Wirkung des Wetters zeigt ihr Tooltip. */
  updateWetter() {
    const el = this.$('.uhr');
    const s = this.state;
    if (!el || !s.wetterHud) return;
    const nn = s.nebelnacht();
    const w = WETTER[nn ? 'nebel' : s.wetter()];
    const muede = (s.pathway || s.p2?.pathway) ? s.muedeText?.() ?? '' : '';
    el.title = `${nn ? 'Nebelnacht' : w.name}: ${nn ? NEBELNACHT.wirkung : w.wirkung}${muede ? `\n${muede}` : ''}`;
  }

  onSceneReady(scene) {
    this.scene = scene;
    const map = this.state.content.maps[this.state.map];
    this.$('.place').innerHTML = map.danger ? `${dangerIcon(map.danger)}${esc(map.name)} <span>· Gefahr Stufe ${map.danger}</span>` : esc(map.name);
    this.$('.place').classList.toggle('danger', !!map.danger);
    this.updateWetter();
    if (map.danger && this.lastZone !== map.id) this.zoneBanner(map);
    this.lastZone = map.danger ? map.id : null;
    this.updateHonor();
    this.updateHp();
    this.updateMoney();
    this.updateUnruhe();
    this.updateWanted();
    this.updateSignal();
    this.updateGoal();
    this.updateLoad();
    if (!this.ptmBegruesst && !this.isHalf && ptmAn()) { this.ptmBegruesst = true; this.toast?.('Playtest-Modus an: N = Notiz, Kampfprotokoll läuft mit.'); } // core/PlaytestModus.js
  }

  /** Wegweiser im HUD: nächster Schritt des verfolgten Auftrags. */
  goalText(t) {
    if (!t) return '';
    if (t.notebook) return `${t.notebook} (J)`;
    // Calderwick (Seb 2026-11-26): kleine Wegbeschreibung zu Personen und Orten
    // Playtest 03.12. (Waisenhaus): verborgene Spur als Ziel, ohne Geistsicht stand man auf leerem Boden
    // Neue-Spieler-Prüfung 06.12. (Bot Fall 3, Zellengitter): Auch beim ungefähren „Genauer umsehen“ sagen, dass es nur die
    // Geistsicht zeigt. Der Fleck bleibt geheim (Seb 2026-11-10: Gebiet ja, Fleck nein), nur das Werkzeug wird genannt.
    // Spielerbot NB 14.12. (Ballsaal, Fall 6): Der Zusatz stand hinten und fiel bei langen Namen der Kürzung zum Opfer
    // („Die Gäste unter dem Kronleuchter betrac…“). Darum steht er jetzt vorn.
    const verborgen = t.vague ? !!t.exact?.hidden : t.id && (this.state.content.maps[t.map]?.interactables ?? []).some((d) => d.id === t.id && d.hidden);
    const geist = verborgen && !this.state.seesHidden() ? 'Geistsicht (Q): ' : '';
    const weg = t.map && t.id ? wegbeschreibung(this.state.content, t.map, t.id) : null;
    if (weg) return `${geist}${zielName(this.state.content, t.map, t.id, t.name)} · ${weg}`;
    const where = t.map === this.state.map ? 'hier' : (this.state.content.maps[t.district]?.name ?? t.mapName);
    const text = `${geist}${t.name} · ${t.map === t.district || t.map === this.state.map ? where : `${t.mapName}, ${where}`}`;
    return t.locked ? `${text} (gesperrt, ${t.locked.how})` : text;
  }

  updateGoal() {
    const el = this.$('.goal');
    if (!el) return;
    const s = this.state;
    // Ohne verfolgten Auftrag zeigt der Wegweiser die nächste offene Spur (z. B. Nan Kettle für Fall 8).
    const t = aktuellesZiel(s);
    el.classList.toggle('hidden', !t);
    // Seb 2026-12-04: nur der Hauptpunkt; der graue Zusatzsatz war zu lang und steht jetzt nur noch im Tooltip
    if (t) { el.innerHTML = `<span class="gmain"><span class="arrow">➤</span> ${esc(this.goalText(t))}</span>`; el.title = (t.lead ? `Neue Spur: ${s.quest(t.quest).title}` : t.step) ?? ''; }
  }

  /**
   * Notizbuch-Reiter zum aktuellen Ziel (Einstieg 2026-11-29): Sagt der Wegweiser „Im Notizbuch zwei Informationen
   * verknüpfen (J)“, öffnen J und ein Tipp aufs Ziel gleich den Reiter des Falls statt des zuletzt offenen Reiters.
   * Beim Aufstiegs-Schritt („Werde stärker“) ist es der Pfad. Sonst null (= zuletzt offener Reiter).
   */
  zielReiter() {
    const s = this.state;
    const t = aktuellesZiel(s);
    if (!t?.notebook) return null;
    if (/^Notizbuch → Pfad/.test(t.notebook)) return 'pfad';
    if (t.reiter === 'items') return 'items';
    const c = t.reiter ?? s.content.quests?.[t.quest]?.case;
    return c && c !== 'side' && s.content.cases.some((x) => x.id === c) && !isSolved(s, c) ? c : null;
  }

  /** Tipp/Klick auf das Ziel oben links: Notizbuch beim passenden Reiter (Fall, Pfad) oder bei den Aufträgen. */
  zielAntippen() {
    if (!this.scene || this.isBlocking()) return;
    this.openNotebook(this.zielReiter() ?? 'quests');
  }

  /**
   * Einstiegstipps (core/Einstiegstipps.js): höchstens eine Karte unten links, nur ohne offenes Fenster. Läuft alle
   * 1,5 s aus der Weltszene. Die Karte geht, sobald ihr Anlass vorbei ist, nach einer Lesezeit von selbst, mit
   * „Verstanden“ oder ganz mit „Tipps aus“ (Optionen → Einstiegstipps).
   */
  checkEinstieg(blocked = false) {
    const el = this.$('.einstieg-tipp');
    if (!el || this.isHalf === 2) return;
    const s = this.state;
    // Nach dem ersten Trank: Verdauung, Unruhe, Fähigkeiten hervorheben (ui/IntroTour.js), einmal je Spielstand
    if (!blocked && !this.modal && !this.isHalf && !this.netGuest && trankTourFaellig(s)) { if (this.tippAktiv) this.tippWeg(); startTrankTour(this); return; }
    const jetzt = performance.now();
    if (!einstiegsTippsAn()) { if (this.tippAktiv) this.tippWeg(); return; }
    const ctx = { ziel: aktuellesZiel(s) };
    if (this.tippAktiv) {
      if (blocked) { this.tippBis += 1500; return; } // Lesezeit zählt nur, solange man die Karte sehen kann
      if (!tippNochPassend(s, this.tippAktiv, ctx) || jetzt > this.tippBis) this.tippWeg();
      return;
    }
    if (blocked || jetzt < (this.tippPause ?? 0)) return;
    const t = faelligerTipp(s, ctx);
    if (!t) return;
    tippGezeigt(s, t.id);
    this.tippAktiv = t;
    this.tippBis = jetzt + lesedauer(26000);
    el.innerHTML = this.tippHtml(t);
    el.classList.remove('hidden', 'out');
    el.querySelector('[data-tipp=ok]').onclick = () => this.tippWeg();
    el.querySelector('[data-tipp=aus]').onclick = () => { setZugang('tipps', 'aus'); this.tippWeg(); this.toast('Einstiegstipps aus. Wieder an: Menü → Optionen.'); };
    this.sfx?.(uiSound('notebook', 'page'));
  }

  tippHtml(t) {
    const zeile = (cls, text) => (text ? `<div class="et-bed ${cls}">${esc(text)}</div>` : '');
    return `<b class="et-titel">${esc(t.titel)}</b><p class="et-text">${esc(t.text)}</p>
      ${zeile('kb-only', t.tasten)}${t.pad ? `<div class="et-bed pad-only" data-pad-text data-pad-fest="A LB RB">${esc(t.pad)}</div>` : ''}${zeile('touch-only', t.touch)}
      <div class="et-knoepfe"><button data-tipp="ok">Verstanden</button><button data-tipp="aus" class="muted">Tipps aus</button></div>`;
  }

  tippWeg() {
    const el = this.$('.einstieg-tipp');
    this.tippAktiv = null;
    this.tippPause = performance.now() + 5000; // nicht gleich die nächste Karte hinterher
    if (!el) return;
    el.classList.add('out');
    setTimeout(() => { if (!this.tippAktiv) el.classList.add('hidden'); }, 400);
  }

  updateGathering() {
    const el = this.$('.treffen');
    if (!el) return;
    const st = this.state.gatheringStatus();
    el.classList.toggle('hidden', !st);
    el.classList.toggle('open', !!st?.open);
    if (!st) return;
    const g = st.open ?? st.next;
    const frac = st.open ? (g.end - this.state.playTime) / Math.max(1, g.end - g.start) : 1;
    const timer = st.open ? atlasIcon(ZIRKEL_URL, 24 + Math.min(7, Math.max(0, Math.floor((1 - frac) * 8))), 8) : '';
    el.innerHTML = `${timer}${timer ? ' ' : ''}${esc(st.text)}`; // Seb 2026-11-28: kein Einladungs-Symbol mehr davor, nur die Uhr, solange offen
  }

  /** HUD-Hinweis nur bei Überlast, damit die Anzeige sonst ruhig bleibt. */
  updateLoad() {
    const el = this.$('.overload');
    if (!el || this.state.acting === 2) return;
    const heavy = this.state.isOverloaded();
    el.classList.toggle('hidden', !heavy);
    if (heavy) el.innerHTML = `${werteIcon('ueberladen')}Überladen · ${esc(this.state.carryText())}`;
  }

  /** Fahndungsstufe im HUD: in Wexmoor, und in Kettlegate, sobald Price nach dir suchen lässt (Ende Fall 9). */
  updateWanted() {
    const el = this.$('.fahndung');
    const s = this.state;
    const r = s.cityPolice?.();
    const show = !!r;
    el.classList.toggle('hidden', !show);
    if (!show) return;
    el.classList.toggle('hot', s.wanted > 0);
    el.textContent = `Fahndung ${'★'.repeat(s.wanted)}${'☆'.repeat(r.max_level - s.wanted)}`;
  }

  /** Kapitel 3: Rufladungen von Pfiffs Signalgerät, nur in Dunscar und solange man es trägt. */
  updateSignal() {
    const el = this.$('.signal');
    const s = this.state;
    const show = s.hasSignalDevice() && s.content.maps[s.map]?.city === 'dunscar';
    el.classList.toggle('hidden', !show);
    if (!show) return;
    el.classList.toggle('empty', s.signal.charges === 0);
    el.textContent = `Rufladungen ${'●'.repeat(s.signal.charges)}${'○'.repeat(3 - s.signal.charges)}`;
  }

  updateMoney() {
    const m = this.state.money;
    const changed = this.lastMoney !== undefined && this.lastMoney !== m;
    this.lastMoney = m;
    // Paket A: Münze dreht sich kurz, wenn sich das Geld ändert
    this.$('.money').innerHTML = `${changed ? '<span class="coinspin"></span>' : coin}${m} Schilling`;
  }

  updateUnruhe() {
    const s = this.state;
    if (s.acting === 2) return; // Werte von Spieler 2 stehen im eigenen HUD-Kasten
    const dm = this.$('.meter.digest');
    dm.classList.toggle('hidden', !s.isBeyonder());
    if (s.isBeyonder()) {
      const d = Math.floor(s.pathway.digestion);
      const dg = this.$('.p1dg');
      setHudBar(dg, 'nerves', s.pathway.digestion / 100, `Verdaut ${s.pathway.seq <= 6 && d < 100 ? fmtDigest(s.pathway.digestion) : d} %`);
      dg.classList.toggle('full', d >= 100);
    }
    this.$('.meter.unruhe').classList.toggle('hidden', !s.isBeyonder() && s.unruhe <= 0);
    setHudBar(this.$('.p1uf'), 'nerves', s.unruhe / 100, `Unruhe ${Math.round(s.unruhe)}`, s.unruhe >= 60);
  }

  // --- HUD ------------------------------------------------------------------

  updateComposure(v) {
    if (this.state.acting === 2) return;
    const max = this.state.maxComposure();
    setHudBar(this.$('.p1nv'), 'nerves', v / max, `Nerven ${Math.round(v)}/${max}`, v / max < 0.3);
  }

  updateHp() {
    const s = this.state;
    if (s.acting === 2) return;
    setHudBar(this.$('.p1hp'), 'hp', s.hp / s.maxHp, `Leben ${s.hp}/${s.maxHp}`, s.hp / s.maxHp < 0.3);
  }

  /**
   * updateP2 gebündelt: höchstens einmal je Bild. hp, composure und party kommen im Koop oft gleich dreifach hintereinander
   * (am Ende jedes withPlayer(2)); gezeichnet wird erst danach, mit den fertigen Werten.
   */
  updateP2Soon() {
    if (this.p2Dirty) return;
    this.p2Dirty = true;
    const run = () => { if (this.p2Dirty) this.updateP2(); };
    if (typeof requestAnimationFrame === 'function' && typeof document !== 'undefined' && !document.hidden) requestAnimationFrame(run);
    else setTimeout(run, 0);
  }

  /** HUD von Spieler 2 (rechts oben), nur wenn er mitspielt. */
  updateP2() {
    this.p2Dirty = false;
    const el = this.$('.hud-p2');
    if (!el) return;
    const on = this.state.hasP2();
    el.classList.toggle('hidden', !on);
    this.root.classList.toggle('koop', on);
    this.$('.p1name')?.classList.toggle('hidden', !on);
    if (!on) return;
    const v = this.state.playerView(2);
    const head = this.$('.p2head');
    const look = this.state.p2Look();
    if (head && head.dataset.look !== look) { head.dataset.look = look; head.src = p2HeadUrl(look); }
    setHudBar(this.$('.p2hp'), 'hp', v.hp / v.maxHp, `Leben ${v.hp}/${v.maxHp}`, v.hp / v.maxHp < 0.3);
    setHudBar(this.$('.p2nv'), 'nerves', v.composure / v.maxComposure, `Nerven ${Math.round(v.composure)}/${v.maxComposure}`, v.composure / v.maxComposure < 0.3);
    setIf(this.$('.p2name'), 'title', v.weapon.name);
    // Paket BU: Zustand als Symbol (im Kampf, gebunden, Anspruch offen, sonst wartet/geht mit)
    const anspruch = Object.values(this.state.claims ?? {}).some((e) => e?.[2] === 'offen');
    const zustand = this.combatScene ? 'im_kampf' : anspruch ? 'anspruch_offen' : this.isBlocking() ? 'wartet' : null;
    const st = this.$('.p2state');
    if (st && st.dataset.z !== (zustand ?? '')) { st.dataset.z = zustand ?? ''; st.innerHTML = zustand ? uiSprite('koop2', `p2_${zustand}`, 1 / 12, 'p2sym', zustand.replace('_', ' ')) : ''; }

    // Seb 2026-11-28: beide Spieler zeigen dieselben Zeilen im selben Stil (Name mit Sequenz, Leben, Nerven, Verdaut, Unruhe, Überladen)
    // Prüfung NY: der Sequenzname wird vor dem Einsetzen übersetzt (EN-Koop-HUD zeigte „Seq 4 Rückstandsbrauer“)
    const seqText = (pw) => (pw ? `<span style="color:${pw.color}">Seq ${pw.seq} ${esc(tr(pw.seqName))}</span>` : '');
    const p1 = this.$('.p1name');
    p1.classList.remove('hidden');
    const v1 = this.state.playerView(1);
    setIf(p1.querySelector('.pseq'), 'innerHTML', seqText(v1.pathway));
    setIf(p1, 'title', v1.weapon.name);
    setIf(this.$('.p2seq'), 'innerHTML', seqText(v.pathway));
    const dm = this.$('.p2digest');
    dm.classList.toggle('hidden', !v.pathway);
    if (v.pathway) {
      const d = Math.floor(v.pathway.digestion);
      const dg = this.$('.p2dg');
      setHudBar(dg, 'nerves', v.pathway.digestion / 100, `Verdaut ${v.pathway.seq <= 6 && d < 100 ? fmtDigest(v.pathway.digestion) : d} %`);
      dg.classList.toggle('full', d >= 100);
    }
    this.$('.p2unruhe').classList.toggle('hidden', !v.pathway && v.unruhe <= 0);
    setHudBar(this.$('.p2uf'), 'nerves', v.unruhe / 100, `Unruhe ${Math.round(v.unruhe)}`, v.unruhe >= 60);
    const load = this.$('.p2load');
    load.classList.toggle('hidden', !v.overloaded);
    if (v.overloaded) setIf(load, 'innerHTML', `${werteIcon('ueberladen')}Überladen · ${esc(v.carry)}`);
  }

  // --- Schnellleiste der Welt-Fähigkeiten -------------------------------------------
  // Unten links (Spieler 2 unten rechts) liegen alle Welt-Fähigkeiten der erreichten Sequenzen,
  // in derselben Reihenfolge wie im Pfad-Tab (Sequenz 9 zuerst). Tasten 1–9 setzen sie ein,
  // Spieler 2 nimmt den Ziffernblock; am Gamepad wählt LB/RB und X setzt ein (allein auch für Spieler 1).

  bindTalentBar() {
    this.talentSel1 = 0; // Gamepad von Spieler 1 (allein spielend)
    this.talentSel2 = 0;
    this.root.addEventListener('click', (e) => {
      const b = e.target.closest?.('[data-tslot]');
      if (!b || !this.root.contains(b)) return;
      e.preventDefault();
      this.useTalentSlot(Number(b.dataset.tplayer), b.dataset.tslot === 'form' ? 'form' : Number(b.dataset.tslot));
    });
    // Ereignisse kommen oft mitten aus withPlayer(2): erst danach zeichnen, sonst stünden die Werte vertauscht
    const later = () => { if (!this.talentBarTimer) this.talentBarTimer = setTimeout(() => { this.talentBarTimer = null; this.updateTalentBar(); }, 0); };
    ['talent', 'composure', 'party', 'ascend', 'changed', 'digested'].forEach((ev) => this.state.on(ev, later));
    this.state.on('item', later); // Trank-Plätze zeigen ihren Vorrat
    // Abklingzeiten zählen sichtbar herunter (gezeichnet wird nur, wenn sich etwas ändert)
    // … und Spieler 2 holt dabei seine Werte nach (Nerven erholen sich still in tickParty, ohne Meldung)
    setInterval(() => { this.updateTalentBar(); if (this.state.hasP2?.()) this.updateP2Soon(); }, 500);
    this.updateTalentBar();
  }

  /** Welt-Fähigkeiten eines Spielers für die Leiste (leer ohne Pfad oder ohne Spieler 2). */
  talentSlots(n) {
    if (n === 2 && !this.state.hasP2()) return [];
    return this.asQuiet(() => (this.state.talents?.() ?? []).filter((t) => !this.state.skillHiddenInCombat(barHideId(t.id))), n);
  }

  /** Tränke in der Schnellleiste (Seb 16.12.): [{ id, name, count, desc }], hinter den Welt-Fähigkeiten. */
  quickSlots(n) {
    if (n === 2 && !this.state.hasP2()) return [];
    return this.asQuiet(() => (this.state.quickItemList?.() ?? []).map((id) => {
      const it = this.state.item(id);
      return { id, name: it?.name ?? id, desc: it?.desc ?? '', count: this.state.itemCount(id) };
    }), n);
  }

  /** Alle Plätze der Leiste ohne die Gestalt: erst Welt-Fähigkeiten, dann Tränke. */
  barLen(n) {
    return this.talentSlots(n).length + this.quickSlots(n).length;
  }

  /**
   * Pfadgestalt als letzter Platz der Leiste (Seb): Taste 0, Spieler 2 Ziffernblock-Komma oder am Gamepad per LB/RB wählen.
   * Nur sobald die Gestalt freigeschaltet ist und solange sie im Pfad-Tab nicht aus der Leiste genommen wurde. Sonst null.
   */
  formSlot(n) {
    if (n === 2 && !this.state.hasP2()) return null;
    return this.asQuiet(() => {
      const s = this.state;
      if (!s.formUnlocked?.() || s.skillHiddenInCombat(FORM_BAR_ID)) return null;
      const active = s.formActive();
      return { active, block: active ? null : s.formBlock(), name: s.formDef()?.name ?? 'Pfadgestalt', pid: s.pathway?.id, seq: s.pathway?.seq };
    }, n);
  }

  updateTalentBar() {
    for (const n of [1, 2]) {
      const el = this.$(`[data-tbar="${n}"]`);
      if (!el) continue;
      const list = this.talentSlots(n);
      const quick = this.quickSlots(n);
      const form = this.formSlot(n);
      const len = list.length + quick.length + (form ? 1 : 0);
      if (n === 2 && this.talentSel2 >= len) this.talentSel2 = 0;
      if (n === 1 && (this.talentSel1 ?? 0) >= len) this.talentSel1 = 0;
      const html = list.map((t, i) => this.talentSlotHtml(t, i, n)).join('')
        + quick.map((q, i) => this.quickSlotHtml(q, list.length + i, n)).join('')
        + (form ? this.formSlotHtml(form, list.length + quick.length, n) : '');
      if (el.dataset.html === html) continue;
      el.dataset.html = html;
      el.innerHTML = html;
      el.classList.toggle('hidden', !len);
    }
  }

  formSlotHtml(f, i, n) {
    const state = f.active ? 'ready active' : f.block ? 'nonerves' : 'ready';
    const key = shortKeyName(keyFor(n === 2 ? 'NumpadDecimal' : 'Digit0'));
    const title = `${f.name} (Taste ${key}): ${f.active ? 'Gestalt ablegen' : 'Gestalt annehmen'}${f.block ? ` – ${f.block}` : ''}`;
    const sel = this.talentSelOf(n) === i ? ' sel' : '';
    const icon = formFaceIcon(f.pid, 2.1 / 32, 'ticon formface', f.seq) || uiSprite('hghud32', f.active ? 'form_an' : f.block ? 'verdauung_gesperrt' : 'form_aus', TILE_ICON_EM / 32, 'ticon');
    return `<button class="tslot form ${state}${sel}" data-tslot="form" data-tplayer="${n}" title="${esc(title)}">${icon}<span class="key" data-kshort>${n === 2 ? ',' : '0'}</span></button>`;
  }

  /** Trank-Platz: Bild, Vorrat, Taste (nur bis 9). Leer bleibt er grau liegen, bis Nachschub da ist. */
  quickSlotHtml(q, i, n) {
    const key = i < 9 ? (n === 2 ? `Num ${i + 1}` : `${i + 1}`) : '';
    const title = `${q.name}${key ? ` (Taste ${key})` : ''}: ${q.desc} – ${q.count ? `noch ${q.count}` : 'keiner mehr da'}`;
    const sel = this.talentSelOf(n) === i ? ' sel' : '';
    return `<button class="tslot quick ${q.count ? 'ready' : 'empty'}${sel}" data-tslot="${i}" data-tplayer="${n}" title="${esc(title)}">${itemIconBig(q.id)}<span class="tcount">${q.count}</span>${key ? `<span class="key">${i + 1}</span>` : ''}</button>`;
  }

  talentSlotHtml(t, i, n) {
    const state = t.remaining > 0 ? 'cd' : t.ready ? 'ready' : 'nonerves';
    const cost = [t.nerves ? `${t.nerves} Nerven` : '', t.unruhe ? `+${t.unruhe} Unruhe` : '', `${fmtSec(t.cooldown ?? 60)} Pause`].filter(Boolean).join(' · ');
    const why = t.remaining > 0 ? `bereit in ${t.remainingText}` : t.ready ? 'bereit' : 'zu wenig Nerven';
    const key = n === 2 ? `Num ${i + 1}` : `${i + 1}`;
    const title = `${t.name} (Seq ${t.seq}, Taste ${key}): ${t.desc ?? ''} [${cost}] – ${why}`;
    const sel = this.talentSelOf(n) === i ? ' sel' : '';
    const left = Math.ceil(t.remaining);
    const cd = left > 0 ? `<span class="tcd">${left >= 60 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : left}</span>` : '';
    return `<button class="tslot ${state}${sel}" data-tslot="${i}" data-tplayer="${n}" title="${esc(title)}">${talentIconHud(t.id)}${cd}<span class="key">${i + 1}</span></button>`;
  }

  /** Gewählter Platz der Leiste am Gamepad (Spieler 2 immer, Spieler 1 nur solange ein Gamepad angeschlossen ist), sonst -1. */
  talentSelOf(n) {
    if (n === 2) return this.talentSel2 ?? 0;
    const padOn = typeof document !== 'undefined' && document.documentElement?.classList?.contains('pad-on');
    return padOn && !this.touch ? this.talentSel1 ?? 0 : -1;
  }

  /** Am Gamepad: Auswahl in der Leiste verschieben (LB/RB); allein spielend für Spieler 1, sonst Spieler 2. */
  moveTalentSel(n, d) {
    const len = this.barLen(n) + (this.formSlot(n) ? 1 : 0);
    if (!len) return;
    const key = n === 2 ? 'talentSel2' : 'talentSel1';
    this[key] = ((this[key] ?? 0) + d + len) % len;
    this.updateTalentBar();
  }

  /** Spieler 2 am Gamepad: Auswahl in der Leiste verschieben (LB/RB). */
  moveTalentSel2(d) {
    this.moveTalentSel(2, d);
  }

  /** Welt-Fähigkeit auf Platz idx einsetzen (Taste, Klick oder Tipp). Nur in der Welt, nicht in Fenstern oder Kämpfen. */
  useTalentSlot(n, idx) {
    if (!this.scene || this.combatScene || this.isBlocking()) return null;
    if (idx === 'sel') idx = (n === 2 ? this.talentSel2 : this.talentSel1) ?? 0;
    const list = this.talentSlots(n);
    const who = n === 2 ? 'Spieler 2: ' : '';
    const quick = this.quickSlots(n);
    if (idx === 'form' || (idx === list.length + quick.length && this.formSlot(n))) return this.useFormSlot(n, who);
    if (idx >= list.length && quick[idx - list.length]) return this.useQuickSlot(n, quick[idx - list.length], who);
    const t = list[idx];
    if (!t) {
      if (n === 2 && !this.state.hasP2()) return null;
      const any = this.asQuiet(() => (this.state.talents?.() ?? []).length, n);
      this.toast(list.length ? `${who}Auf Taste ${idx + 1} liegt keine Welt-Fähigkeit (du hast ${list.length}).` : any ? `${who}Alle Welt-Fähigkeiten sind aus der Schnellleiste genommen (Pfad-Tab).` : `${who}Welt-Fähigkeiten bekommst du mit deinem ersten Trank.`, 'warn');
      return null;
    }
    const r = this.as(() => this.state.useTalent(t.id), n);
    if (r.ok) { try { this.actScene?.(n)?.zauberLicht?.(n); } catch { /* nur Optik */ } } // Dynamisches Licht: der Zauber leuchtet kurz auf
    this.toast(`${who}${r.text}`, r.ok ? 'good' : 'warn');
    this.updateTalentBar();
    return r;
  }

  /** Trank aus der Schnellleiste trinken (wie „Benutzen“ im Inventar, gleiche Sperren). */
  useQuickSlot(n, q, who = n === 2 ? 'Spieler 2: ' : '') {
    if (!q.count) {
      this.toast(`${who}${q.name}: keiner mehr da.`, 'warn');
      return null;
    }
    // useItem meldet auch Ablehnungen als Text („Du bist unverletzt.“): ob getrunken wurde, sagt der Vorrat
    const r = this.as(() => { const vor = this.state.itemCount(q.id); const text = this.state.useItem(q.id); return { text, ok: this.state.itemCount(q.id) < vor }; }, n);
    if (r.text) this.toast(`${who}${r.text}`, r.ok ? 'good' : 'warn');
    const text = r.ok ? r.text : null;
    this.updateTalentBar();
    return text;
  }

  /** Seb: Taste R (Spieler 2: Ziffernblock + / Gamepad Select) wechselt zwischen den gespeicherten Ausrüstungs-Sets. */
  cycleGearSet(n) {
    if (!this.scene || this.combatScene || this.isBlocking()) return null;
    if (n === 2 && !this.state.hasP2()) return null;
    const who = n === 2 ? 'Spieler 2: ' : '';
    const r = this.as(() => this.state.cycleGearSet(), n);
    if (r.ok) this.sfx(worldSound('equip'));
    this.toast(`${who}${r.text}`, r.ok && !r.missing?.length ? 'good' : 'warn');
    return r;
  }

  /** Pfadgestalt über die Schnellleiste annehmen oder ablegen. */
  useFormSlot(n, who = n === 2 ? 'Spieler 2: ' : '') {
    if (!this.formSlot(n)) {
      if (n === 2 && !this.state.hasP2()) return null;
      const why = this.asQuiet(() => (this.state.formUnlocked?.() ? 'Die Pfadgestalt ist aus der Schnellleiste genommen (Pfad-Tab).' : this.state.formBlock?.()), n);
      if (why) this.toast(`${who}${why}`, 'warn');
      return null;
    }
    const r = this.as(() => this.state.toggleForm(), n);
    this.toast(`${who}${r.ok ? (r.active ? 'Pfadgestalt angenommen.' : 'Pfadgestalt abgelegt.') : r.text}`, r.ok ? 'good' : 'warn');
    this.updateTalentBar();
    return r;
  }

  /** Führt fn mit den Werten des Spielers aus, der das Fenster bedient. */
  as(fn, n = this.actor) {
    return this.state.withPlayer(n, fn);
  }

  /**
   * Wie as, aber nur zum Lesen: ohne die Meldungen hp/composure/party am Ende. Sonst stieße jedes Neuzeichnen der Schnellleiste
   * über diese Meldungen gleich das nächste an (im Koop eine Dauerschleife, die das Handy ausbremste).
   */
  asQuiet(fn, n = this.actor) {
    return this.state.withPlayer(n, fn, { quiet: true });
  }

  updateHonor() {
    const s = this.state;
    const r = s.rank();
    const next = s.nextRank();
    // Seb 2026-11-30: Ansehen wie die übrigen Welt-Leisten ohne Wort und Zahl; Rang und Wert stehen im Tooltip (und im Notizbuch).
    const pct = next ? ((s.honor - r.min) / (next.min - r.min)) * 100 : 100;
    const title = next ? `Rang ${r.name} · Ansehen ${s.honor} · nächster Rang ab ${next.min}` : `Rang ${r.name} · Ansehen ${s.honor}`;
    setHudBar(this.$('.p1hon'), 'nerves', Math.max(0, Math.min(100, pct)) / 100, title);
  }
}
