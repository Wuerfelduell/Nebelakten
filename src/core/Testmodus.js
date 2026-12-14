// i18n: ignorieren (nur für Seb, erscheint nirgends in der Oberfläche)
// Verborgener Testmodus. Kein Knopf, kein Hinweis, keine Übersetzung: wer ihn kennt, schaltet ihn frei.
// Im Testmodus: alle Gebiete erreichbar, Monster laufen weg, Zirkel immer offen ohne Wartezeit,
// Geschichte erledigt, Bosse aber noch am Leben (keine won_*-Flags).
// Für Sequenz-Tests: alle Zutaten und alle Formeln (alle Pfade, alle Sequenzen) liegen immer im Inventar
// (beider Spieler), Verdauung immer 100 %, keine Tragkraftgrenze, keine Unruhe, alle Rituale vollzogen,
// Schwellen- und Grenzwächter mit 1 Leben (Combat.js).

import { skipTraining } from './Lehrstunde.js';
import { marathonMethods } from './TestMarathonKits.js';

const TEST_ZUTATEN = 10; // so viele von jeder Zutat werden immer wieder aufgefüllt
const TEST_FUELL_SEK = 3; // Abstand der Auffüllung in Sekunden

/**
 * Ausrüstungs-Sets für ehrliche Kampftests (Seb 07.12.2026: K1-Starling selbst prüfen). Die Werte folgen den
 * Balance-Simulationen, die Seb abgestimmt hat: tools/sim/kettlegate.mjs (AUSRUESTUNG.typisch, Fall 9 = Starling)
 * und tools/balance/hv-staerke.mjs (Wexmoor, Dunscar). Ein Set ersetzt Waffen, Kleidung, Artefakte und
 * Verbrauchsgüter des Spielers und setzt die Sequenz (nur wenn schon ein Pfad gewählt ist).
 */
const SIM_K1 = { waffen: ['zirkel_ritualdolch', 'zirkel_bannglocke'], kleidung: ['mantel_leder', 'hut_helm'], artefakte: ['richterhammer', 'rahmenloser_spiegel', 'augenbinde_odile'], dinge: { tonikum: 10 } };
const SIM_WEX = { waffen: ['ossuarklinge'], kleidung: ['mantel_leder', 'hut_helm'], artefakte: ['richterhammer', 'rahmenloser_spiegel'], dinge: { tonikum: 10 } };
export const TEST_SETS = [
  { id: 'k1_knapp', name: 'K1-Ende knapp', seq: 7, info: 'Seq 7, Dienstschlagstock, Wollmantel, Schirmmütze, keine Artefakte, 3 Tonikum, 3 Verband (wer kaum einkauft)',
    waffen: ['schlagstock'], kleidung: ['mantel_wolle', 'hut_schirmmuetze'], artefakte: [], dinge: { tonikum: 3, verband: 3 } },
  { id: 'k1_typisch', name: 'K1-Ende typisch (ehrlich)', seq: 7, info: 'Seq 7, Waagschneide + Kreidebannglocke, Ledermantel, Constable-Helm, Richterhammer + Spiegel ohne Rahmen + Augenbinde (Asservaten), 10 Tonikum. So rechnet die Kettlegate-Simulation für Fall 9.', ...SIM_K1 },
  { id: 'k1_schnell', name: 'K1-Ende schnell (Seq 6)', seq: 6, info: 'Wie „typisch“, aber eine Sequenz voraus (wie dein erster Durchlauf)', ...SIM_K1 },
  { id: 'k2_ende', name: 'K2-Ende Wexmoor', seq: 5, info: 'Seq 5, Ossuarklinge, Ledermantel, Helm, Richterhammer + Spiegel, 10 Tonikum', ...SIM_WEX },
  { id: 'k3_ende', name: 'K3-Ende Dunscar', seq: 5, info: 'Seq 5, Steinmetzfäustel, Ledermantel, Helm, Kupplungsring, Richterhammer + Spiegel, 10 Tonikum',
    waffen: ['k3h_faeustel'], kleidung: ['mantel_leder', 'hut_helm', 'k3h_kupplungsring'], artefakte: ['richterhammer', 'rahmenloser_spiegel'], dinge: { tonikum: 10 } },
];
// Kapitelbosse oben in der Testreise. Brandt startet im Spiel aus einem Gespräch, darum steht ihr Ort hier.
const KAPITELBOSSE = [['starling_fight', 'K1'], ['leuchtfeuer', 'K2'], ['wx_brandt_rein', 'K2'], ['wx_brandt_moor', 'K2'], ['wx_brandt_meister', 'K2'], ['ds_starling', 'K3'], ['hs_starling', 'K4'], ['k4s_wetherby', 'K4'], ['hs2_starling', 'K6'], ['ismay_koenigin', 'K7']];
const BOSS_ORT = { wx_brandt_rein: 'wx_leuchtturm', wx_brandt_moor: 'wx_leuchtturm', wx_brandt_meister: 'wx_leuchtturm' };
const STADT_NAMEN = { kettlegate: 'Kettlegate', wexmoor: 'Wexmoor', dunscar: 'Dunscar', himmel: 'Himmelsstadt', calderwick: 'Calderwick', briarholt: 'Briarholt', varrowmouth: 'Varrowmouth' };
const SET_ARTEN = new Set(['weapon', 'gear', 'artifact', 'consumable']);
/** Kampf-Marathon: vor jedem Kampf fliegt auch Beute (Tränke, Kuriositäten) raus; nur Schlüssel, Zutaten, Formeln bleiben. */
const MARATHON_ARTEN = new Set([...SET_ARTEN, 'potion', 'trophy']);

// Nur der Hash steht im Code (das Spiel ist öffentlich).
const SALT = 'nebelakten-test:';
const HASH = '61040a982a6dc91d793c9fdce69d9057796db8a99274b0c9550c27dbe329c64f';

/** Prüft das Kennwort. Ergebnis: Promise<boolean>. */
export async function testCodeOk(text) {
  try {
    const data = new TextEncoder().encode(SALT + String(text ?? ''));
    const buf = await globalThis.crypto.subtle.digest('SHA-256', data);
    const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    return hex === HASH;
  } catch {
    return false;
  }
}

// Tasten: Ä, Ö, Ü (deutsches Layout: Quote, Semicolon, BracketLeft) gleichzeitig mit Umschalt
const UMLAUT = { ä: 'ae', ö: 'oe', ü: 'ue', Quote: 'ae', Semicolon: 'oe', BracketLeft: 'ue' };

/**
 * Umschalt + Ä + Ö + Ü. Gezählt wird, wenn alle drei Umlaute mit gehaltener Umschalttaste innerhalb von 1,5 s
 * gedrückt wurden (viele Tastaturen melden vier gleichzeitig gehaltene Tasten nicht zuverlässig).
 */
export function watchUmlautCombo(target, onCombo, windowMs = 1500) {
  let times = {};
  const id = (e) => UMLAUT[e.key?.toLowerCase()] ?? UMLAUT[e.code];
  target.addEventListener('keydown', (e) => {
    const k = id(e);
    if (!k || e.repeat) return;
    if (!e.shiftKey) { times = {}; return; }
    const now = performance.now();
    times[k] = now;
    if (['ae', 'oe', 'ue'].every((x) => times[x] !== undefined && now - times[x] <= windowMs)) { times = {}; onCombo(e); }
  }, true);
  target.addEventListener('blur', () => { times = {}; });
}

/** Kapitelproben und Testmenü sind im Entwicklungsserver und bei lokaler QA-Vorschau verfügbar. */
export function testzugang(ort = globalThis.location) {
  if (!ort) return typeof window === 'undefined'; // regulärer Node-Durchspieltest
  return import.meta.env?.DEV === true || ['localhost', '127.0.0.1', '[::1]'].includes(ort.hostname);
}

/**
 * Seb (01.12.2026): Der kennwortgeschützte Testmodus und die Kapitel-Teststarts per URL bleiben auch in der
 * veröffentlichten Fassung nutzbar (Einzelspieler-Werkzeug zum Testen am Handy). Nur der Debug-Zugriff
 * window.__nebel bleibt auf testzugang() beschränkt.
 */
export const testmodusOffen = () => true;

// Anzeige „alles frei“ (Erfolge, Galerie) auch im Hauptmenü, wo kein Spielstand geladen ist. main.js setzt die Quelle.
let anzeigeQuelle = () => false;
export function setTestAnzeige(fn) { anzeigeQuelle = typeof fn === 'function' ? fn : () => false; }
/** Alles nur anzeigen (Testmodus): nichts eintragen, nichts melden. */
export function testAnzeige(state) {
  if (state?.testmodus) return true;
  try { return !!anzeigeQuelle(); } catch { return false; }
}

export const testmodusMethods = {
  ...marathonMethods,
  /** Schaltet den Testmodus für diesen Spielstand ein und erledigt die Geschichte. */
  startTestmodus() {
    if (!testmodusOffen()) return;
    this.testmodus = true;
    skipTraining(this); // kein Pflicht-Kampftraining
    this.testStoryFertig();
    this.testAuffuellen();
    this.emit('changed');
  },

  /** Alle Aufträge erledigt, Fortschritts- und Freischalt-Flags gesetzt, je Fall das beste Ende. Bosse bleiben unbesiegt. */
  testStoryFertig() {
    const c = this.content;
    const flags = new Set();
    const add = (o) => {
      if (!o || typeof o !== 'object') return;
      for (const f of o.requires_flags ?? []) flags.add(f);
      for (const f of o.sets_flags ?? []) flags.add(f);
    };
    for (const q of Object.values(c.quests ?? {})) {
      for (const s of q.steps ?? []) add(s.done);
      add(q.reward);
    }
    for (const t of c.travel ?? []) add(t);
    for (const cs of c.cases ?? []) {
      const best = Object.entries(c.endings ?? {}).filter(([, e]) => e.case === cs.id).sort((a, b) => (b[1].honor ?? 0) - (a[1].honor ?? 0))[0];
      if (!best) continue;
      this.endings[cs.id] ??= best[0];
      add(best[1]);
    }
    for (const f of flags) if (!f.startsWith('won_')) this.flags.add(f);
    for (const id of Object.keys(c.quests ?? {})) this.quests[id] = 'done';
    this.tracked = null;
  },

  /** Füllt alle Zutaten (je TEST_ZUTATEN) und alle Formeln (je 1) auf, bei beiden Spielern. Verdauung 100 %, Unruhe 0. */
  testAuffuellen() {
    if (!this.testmodus) return;
    const fuell = (inv) => {
      for (const [id, it] of Object.entries(this.content.items ?? {})) {
        const soll = it.kind === 'ingredient' ? TEST_ZUTATEN : it.kind === 'formula' ? 1 : 0;
        if (soll && (inv[id] ?? 0) < soll) inv[id] = soll;
      }
    };
    fuell(this.inventory);
    if (this.p2?.inventory) { fuell(this.p2.inventory); this.p2.unruhe = 0; }
    // Verdauung immer voll, bei beiden Spielern (über addDigestion, damit „vollständig verdaut“ greift)
    if (this.pathway && this.pathway.digestion < 100) this.withPlayer(1, () => this.addDigestion(100 - this.pathway.digestion, 'test'));
    if (this.hasP2?.() && this.p2?.pathway && this.p2.pathway.digestion < 100) this.withPlayer(2, () => this.addDigestion(100 - this.pathway.digestion, 'test'), { quiet: true });
    if (this.unruhe) { this.unruhe = 0; this.emit('unruhe', 0); }
  },

  /** Aus tick(): regelmäßig nachfüllen, damit verbrauchte Zutaten gleich wieder da sind. */
  testTick(dt) {
    if (!this.testmodus) return;
    this.testFuellUhr = (this.testFuellUhr ?? 0) - dt;
    if (this.testFuellUhr > 0) return;
    this.testFuellUhr = TEST_FUELL_SEK;
    this.testAuffuellen();
  },

  /** Sichtbarkeit eines Kartenobjekts. Im Testmodus stehen alle Bosse da, bis sie besiegt sind. */
  sichtbar(def) {
    if (this.testmodus && def.encounter && (def.boss || this.content.encounters?.[def.encounter]?.boss)) return !this.flags.has(`won_${def.encounter}`);
    return !def.visible_if || this.meets(def.visible_if);
  },

  /**
   * Legt ein Ausrüstungs-Set an (spieler 1 oder 2). Waffen, Kleidung, Artefakte und Verbrauchsgüter des Spielers
   * werden vorher abgegeben, damit nichts Stärkeres aus früheren Tests mitwirkt. Ergebnis: Text für die Anzeige.
   */
  testAusruesten(setId, spieler = 1) {
    if (!this.testmodus) return 'Nur im Testmodus.';
    const set = TEST_SETS.find((x) => x.id === setId);
    if (!set) return `Unbekanntes Set: ${setId}`;
    if (spieler === 2 && !this.hasP2?.()) return 'Spieler 2 spielt nicht mit.';
    return this.withPlayer(spieler, () => {
      this.testSetAnlegen(set);
      let seqText = '';
      if (this.pathway) { this.pathway.seq = set.seq; seqText = ` Sequenz ${set.seq}.`; } else seqText = ' Noch kein Pfad: Sequenz unverändert (erst einen Trank trinken).';
      this.updateMaxHp();
      this.hp = this.maxHp;
      this.composure = this.maxComposure();
      this.emit('changed');
      return `Spieler ${spieler}: ${set.name} angelegt.${seqText}`;
    });
  },

  /** Legt Waffen, Kleidung, Artefakte und Verbrauchsgüter eines Sets an (aktiver Spieler); vorher wird alles davon abgegeben. */
  testSetAnlegen(set, { alles = false } = {}) {
    const arten = alles ? MARATHON_ARTEN : SET_ARTEN;
    for (const [id, n] of Object.entries({ ...this.inventory })) if (arten.has(this.item(id)?.kind)) this.removeItem(id, n);
    if (alles) { // Kampf-Marathon: nichts aus früheren Kämpfen (Beute, Korruption, angelegte Kleidung) bleibt
      this.gear = Object.fromEntries(Object.keys(this.gear ?? {}).map((slot) => [slot, null]));
      this.refreshGearStats?.();
      this.resetCorruption?.();
    }
    for (const id of [...set.waffen, ...set.kleidung, ...set.artefakte]) this.addItem(id);
    for (const [id, n] of Object.entries(set.dinge ?? {})) this.addItem(id, n);
    this.equip(set.waffen[0]);
    for (const id of set.kleidung) this.wear(id);
  },

  /** Setzt die Sequenz eines Spielers mit Pfad (Testmodus). Leben und Nerven werden voll. */
  testSequenz(seq, spieler = 1) {
    if (!this.testmodus) return 'Nur im Testmodus.';
    if (spieler === 2 && !this.hasP2?.()) return 'Spieler 2 spielt nicht mit.';
    return this.withPlayer(spieler, () => {
      if (!this.pathway) return `Spieler ${spieler} hat noch keinen Pfad.`;
      this.pathway.seq = seq;
      this.updateMaxHp();
      this.hp = this.maxHp;
      this.composure = this.maxComposure();
      this.emit('changed');
      return `Spieler ${spieler}: Sequenz ${seq}.`;
    });
  },

  /**
   * Bosse zum Direktstart, gruppiert: erst die Kapitelbosse, dann je Stadt. Ohne Folgephasen (die startet der Kampf
   * selbst) und ohne Ritualwächter (im Testmodus 1 Leben). Ort: wo der Boss auf der Karte steht, sonst seine Zone,
   * sonst null (Kampf startet dort, wo man gerade ist).
   */
  testBosse() {
    const c = this.content;
    const ort = {};
    for (const m of Object.values(c.maps)) for (const o of [...(m.interactables ?? []), ...(m.roamers ?? [])]) if (o.encounter) ort[o.encounter] ??= m.id;
    const folge = new Set(Object.values(c.encounters).map((e) => e.on_win?.combat).filter(Boolean));
    const karte = (id) => { const m = ort[id] ?? BOSS_ORT[id] ?? c.encounters[id]?.zone; return c.maps[m] ? m : null; };
    const eintrag = (id, vor = '') => ({ id, name: `${vor}${c.encounters[id].name ?? id}`, map: karte(id) });
    const oben = KAPITELBOSSE.filter(([id]) => c.encounters[id]).map(([id, k]) => eintrag(id, `${k}: `));
    const schon = new Set(oben.map((b) => b.id));
    const gruppen = {};
    for (const [id, e] of Object.entries(c.encounters)) {
      if (!e.boss || schon.has(id) || folge.has(id) || id.startsWith('hg_') || /_phase\d/.test(id)) continue;
      const b = eintrag(id);
      const stadt = b.map ? (c.maps[b.map].city ?? 'kettlegate') : null;
      const titel = stadt ? (STADT_NAMEN[stadt] ?? stadt) : e.chapter ? `Kapitel ${e.chapter} (ohne festen Ort)` : 'Ohne festen Ort';
      (gruppen[titel] ??= []).push(b);
    }
    return [{ titel: 'Kapitelbosse', bosse: oben }, ...Object.entries(gruppen).map(([titel, bosse]) => ({ titel, bosse }))];
  },

  /** Alle Karten nach Stadt, für die Testreise. */
  testKarten() {
    const out = {};
    for (const m of Object.values(this.content.maps)) (out[m.city ?? 'kettlegate'] ??= []).push({ id: m.id, name: m.name ?? m.id });
    return out;
  },
};
