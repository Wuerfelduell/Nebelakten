// Erfolge (Daten: src/data/erfolge.js). Löst die Codex-DL-„Akte“ ab, behält aber deren Speicher und Ids.
//
// Zwei Ebenen:
// - Spielstand: `erfolgeSlot` (Ids) und `erfolgZaehler` stehen im Spielstand, jeder der drei Plätze zählt eigene Erfolge.
// - Gesamt (Profil): localStorage `nebelakten_erfolge_v1`, merkt alles, was je erreicht wurde, auch über gelöschte Plätze.
//   Steam-Achievements gelten genauso global; sie hängen am Profil.
//
// Ein Erfolg gilt, wenn alle `flags` gesetzt sind oder sein Zähler das Minimum erreicht. Die erste Prüfung nach dem
// Laden trägt still nach; danach meldet sich jeder global neue Erfolg einmal (Ereignis 'erfolg').
//
// Steam: setErfolgBackend({ unlock(apiName), sync?(apiNames) }) bindet später Steamworks (Greenworks/steamworks.js)
// an. Ohne Backend passiert nichts weiter. Beim Anbinden gleicht sync() einmal alle schon freigeschalteten nach.

import { testAnzeige } from './Testmodus.js';

export const ERFOLGE_KEY = 'nebelakten_erfolge_v1';
const ZIRKEL = ['treffen_waage', 'treffen_kreide', 'treffen_russ', 'treffen_lichtlose', 'treffen_salz', 'treffen_schichtbund'];
const NBA = {
  kg: ['lockfeuer', 'sargschilder', 'rattenschwaenze', 'kraehennest'],
  wx: ['schreiber', 'salzkiste', 'torfstecherin', 'ratsakte'],
  ds: ['hauer', 'lohntueten', 'prediger', 'glutnest'],
  bh: ['postkarten', 'mangelfrau', 'glasscherben', 'kurkoffer'],
};
const KOOP_KAPITEL = { 1: 'case_09_closed', 3: 'kapitel3_done', 5: 'kapitel5_done', 7: 'kapitel7_done' };
// Bestes Ende je Kettlegater Fall (höchstes Ansehen) für „Lückenlose Akte“
const KG_BESTE = { case_01: 'c1_good', case_02: 'c2_perfect', case_03: 'c3_perfect', case_04: 'c4_perfect', case_05: 'c5_perfect', case_06: 'c6_perfect', case_07: 'c7_wren', case_08: 'c8_perfect', case_09: 'c9_perfect' };
// Enden mit eigenem Erfolg (Zähler ende_<Id>)
const ENDE_ERFOLGE = ['k2_rein', 'k3_feierabend', 'k3_gegenstimme', 'k3_vollzaehlig', 'cwa_widerspruch', 'bha_schmerzlos', 'k6_ende_koenig', 'k6_ende_ismay', 'k6_ende_wuerdig'];
// Die Fall-IDs sind nicht durchgehend k<N>_<Ende>. Bestehende Profilgruppen bleiben erhalten
// (k6 gehört historisch zu Varrowmouth; der zweite Aufstieg hat keine vier Enden).
const END_KAPITEL = { case_09: 'k1', kapitel2: 'k2', k3_nachtzug: 'k3', kapitel5: 'k5', kapitel6: 'k6' };

const emptyProfile = () => ({ ids: [], neu: [], endings: {}, pfade: [], seqMin: 10 });
const memoryStore = { data: null };
const strings = (value) => [...new Set(Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [])];
const cleanProfile = (value) => {
  const p = value && typeof value === 'object' ? value : {};
  return {
    ...emptyProfile(),
    ids: strings(p.ids), neu: strings(p.neu), pfade: strings(p.pfade),
    endings: Object.fromEntries(Object.entries(p.endings && typeof p.endings === 'object' ? p.endings : {})
      .filter(([k]) => !Object.hasOwn(Object.prototype, k)).map(([k, ids]) => [k, strings(ids)])),
    seqMin: Number.isInteger(p.seqMin) && p.seqMin >= 0 && p.seqMin <= 10 ? p.seqMin : 10,
  };
};

export function loadProfile() {
  try {
    const raw = globalThis.localStorage?.getItem(ERFOLGE_KEY);
    if (raw) return cleanProfile(JSON.parse(raw));
  } catch { /* privat/kein Speicher */ }
  return cleanProfile(memoryStore.data);
}

function saveProfile(p) {
  memoryStore.data = p;
  try { globalThis.localStorage?.setItem(ERFOLGE_KEY, JSON.stringify(p)); } catch { /* egal */ }
}

/** Nur für Tests: Profil zurücksetzen. */
export function resetErfolgeProfile() {
  memoryStore.data = null;
  try { globalThis.localStorage?.removeItem(ERFOLGE_KEY); } catch { /* egal */ }
}

// --- Steam-Anbindung (später) -------------------------------------------------------------------------------------
let backend = null;
/** Bindet ein Plattform-Backend an (z. B. Steam). Gleicht sofort alle global freigeschalteten Erfolge ab. */
export function setErfolgBackend(b, defs = []) {
  backend = b ?? null;
  if (!backend) return;
  const ids = new Set(loadProfile().ids);
  const apis = defs.filter((d) => ids.has(d.id)).map((d) => d.steam);
  try { backend.sync ? backend.sync(apis) : apis.forEach((a) => backend.unlock(a)); } catch { /* Plattform nicht bereit */ }
}
function meldeBackend(def) {
  try { backend?.unlock?.(def.steam); } catch { /* Plattform nicht bereit */ }
}

const players = (s) => [s.pathway, s.p2?.active ? s.p2.pathway : null].filter((pw) => pw?.id);
const rivalen = (s) => Object.values(s.rivalen ?? {}).filter(Boolean);
const z = (s, k) => s.erfolgZaehler?.[k] ?? 0;

/** Messbare Zähler: Wert aus Spielstand (s) und Profil (p). */
const COUNTERS = {
  ...Object.fromEntries([8, 7, 6, 5, 4, 3, 2, 1].map((n) => [`sequenz_${n}`, (s) => (players(s).some((pw) => pw.seq <= n) ? 1 : 0)])),
  kreaturform: (s) => (s.flags.has('kreaturform_gezeigt') ? 1 : 0),
  pfadwechsel: (s) => (players(s).some((pw) => pw.wechsel?.von) ? 1 : 0),
  pruefstein: (s) => Math.max(0, ...players(s).map((pw) => pw.verdauSiege ?? 0)),
  glaeubige: (s) => [...s.flags].filter((f) => f.startsWith('glaeubiger_')).length,
  heimkehr: (s) => (s.heimkehr?.() && s.content.maps?.[s.map] && (s.content.maps[s.map].city ?? 'kettlegate') === 'kettlegate' ? 1 : 0),
  pfade_profil: (s, p) => p.pfade.length,
  enden_eines_kapitels: (s, p) => Object.values(p.endings).reduce((max, l) => Math.max(max, l.length), 0),
  ...Object.fromEntries(Object.entries(NBA).map(([k, ids]) => [`nba_${k}`, (s) => ids.filter((id) => s.quests?.[`nba_${id}`] === 'done').length])),
  nachtzug: (s) => (s.endings?.k3_nachtzug ? 1 : 0),
  zwei_zirkel: (s) => ZIRKEL.filter((f) => s.flags.has(f)).length,
  fuenf_freunde: (s) => Object.keys(s.content.npcs ?? {}).filter((id) => s.mood?.(id) === 'freundlich').length,
  kaempfe: (s) => z(s, 'kaempfe'),
  benannte: (s) => [...s.flags].filter((f) => /^bn_.*_besiegt$/.test(f)).length,
  koop_pfade: (s) => { const pw = players(s); return pw.length === 2 && pw[0].id !== pw[1].id ? 1 : 0; },
  ...Object.fromEntries(Object.keys(KOOP_KAPITEL).map((k) => [`koop_kapitel_${k}`, (s) => z(s, `koop_kapitel_${k}`)])),
  online: (s) => z(s, 'online'),
  rivale_bund: (s) => (rivalen(s).some((r) => r.status === 'verbuendet' && r.bogen >= 4) ? 1 : 0),
  rivale_sieg: (s) => (rivalen(s).some((r) => r.status === 'erledigt' && r.bogen >= 4) ? 1 : 0),
  nebelkaempfe: (s) => z(s, 'nebel'),
  // Runde 2 (Seb 04.12.2026)
  // Fall 7 löst man am besten zusammen mit Fall 8 (c8_perfect schließt beide, setzt aber nur endings.case_08)
  kg_beste: (s) => Object.entries(KG_BESTE).filter(([fall, id]) => s.endings?.[fall] === id || (fall === 'case_07' && s.endings?.case_08 === 'c8_perfect')).length,
  kg_schwarz: (s) => (Object.entries(s.endings ?? {}).some(([fall, id]) => /^case_0\d$/.test(fall) && (s.content.endings?.[id]?.honor ?? 0) < 0) ? 1 : 0),
  wx_akten: (s) => Object.keys(s.endings ?? {}).filter((fall) => fall.startsWith('k2a_')).length,
  bestiar_arten: (s) => Object.values(s.bestiar ?? {}).filter((e) => e?.seen || e?.wins > 0).length,
  bestiar_erforscht: (s) => Object.keys(s.bestiar ?? {}).filter((id) => s.content.encounters?.[id] && s.bestiarStufe?.(id)?.schwaechen).length,
  lexikon: (s) => s.lexikonState?.().frei.length ?? 0,
  geld: (s) => s.money ?? 0,
  tiere: (s) => Object.keys(s.tiere?.owned ?? {}).length,
  kg_schwer: (s) => (s.flags.has('case_09_closed') && ['schwer', 'albtraum'].includes(s.grad?.()) ? 1 : 0),
  ...Object.fromEntries(ENDE_ERFOLGE.map((id) => [`ende_${id}`, (s) => (Object.values(s.endings ?? {}).includes(id) ? 1 : 0)])),
};

export const erfolgeMethods = {
  erfolgeDefs() {
    return this.content.erfolge?.list ?? [];
  },

  erfolgeGruppen() {
    return this.content.erfolge?.gruppen ?? [];
  },

  erfolgeProfil() {
    if (!this._erfolgProfil) this._erfolgProfil = loadProfile();
    return this._erfolgProfil;
  },

  /** Erfolge dieses Spielstands (Ids). */
  erfolgeImSlot() {
    if (!Array.isArray(this.erfolgeSlot)) this.erfolgeSlot = [];
    return this.erfolgeSlot;
  },

  /** Ist der Zähler messbar? (Test: jeder Erfolg muss es sein) */
  erfolgMessbar(def) {
    const zl = def.zaehler;
    return !zl || !!COUNTERS[zl.id];
  },

  erfolgWert(def) {
    if (def.flags) return def.flags.every((f) => this.flags.has(f)) ? 1 : 0;
    const fn = COUNTERS[def.zaehler?.id];
    return fn ? fn(this, this.erfolgeProfil()) : 0;
  },

  /** Ziel des Erfolgs (für Fortschrittsbalken). */
  erfolgZiel(def) {
    return def.flags ? 1 : (def.zaehler?.min ?? 1);
  },

  erfolgErfuellt(def) {
    if (def.flags) return def.flags.length > 0 && this.erfolgWert(def) >= 1;
    if (!def.zaehler || !COUNTERS[def.zaehler.id]) return false;
    return this.erfolgWert(def) >= this.erfolgZiel(def);
  },

  /** Global (irgendwann, irgendwo) freigeschaltet. */
  erfolgFrei(id) {
    if (testAnzeige(this)) return true; // Testmodus (Seb 04.12.): alle sichtbar, nur Anzeige
    return this.erfolgeProfil().ids.includes(id);
  },

  /** In diesem Spielstand freigeschaltet. */
  erfolgImSlot(id) {
    if (testAnzeige(this)) return true;
    return this.erfolgeImSlot().includes(id);
  },

  /** Zählt einen gewonnenen Kampf (nicht Übung); in Nebelnächten zusätzlich für „Im dicksten Nebel“. */
  erfolgKampf() {
    const c = { ...(this.erfolgZaehler ?? {}) };
    c.kaempfe = (c.kaempfe ?? 0) + 1;
    if (this.flags.has('nebelnacht')) c.nebel = (c.nebel ?? 0) + 1;
    this.erfolgZaehler = c;
  },

  /** Einmalige Ereignisse, die kein Flag haben (z. B. 'online'). */
  erfolgEreignis(key) {
    this.erfolgZaehler = { ...(this.erfolgZaehler ?? {}), [key]: (this.erfolgZaehler?.[key] ?? 0) + 1 };
  },

  /** Vor dem Setzen der Abschlussflags: Nur die Teilnahme beim ersten Abschluss zählt. */
  erfolgAbschluss(flags) {
    if (!this.p2?.active) return;
    for (const [k, f] of Object.entries(KOOP_KAPITEL)) {
      if (flags.includes(f) && !this.flags.has(f)) this.erfolgEreignis(`koop_kapitel_${k}`);
    }
  },

  /** Profilwerte aus dem aktuellen Stand nachführen (Pfade, tiefste Sequenz, Kapitelenden). */
  erfolgeNachfuehren(p) {
    let dirty = false;
    for (const pw of players(this)) {
      if (!p.pfade.includes(pw.id)) { p.pfade = [...p.pfade, pw.id]; dirty = true; }
      if (pw.seq < p.seqMin) { p.seqMin = pw.seq; dirty = true; }
    }
    for (const id of Object.values(this.endings ?? {})) {
      const k = END_KAPITEL[this.content.endings?.[id]?.case];
      if (!k) continue;
      const list = p.endings[k] ?? [];
      if (!list.includes(id)) { p.endings = { ...p.endings, [k]: [...list, id] }; dirty = true; }
    }
    return dirty;
  },

  /**
   * Prüft alle Erfolge. Trägt neu erfüllte in Spielstand und Profil ein und gibt die global neuen zurück.
   * Gemeldet wird (Ereignis 'erfolg' + Backend), außer beim ersten Lauf nach dem Laden oder mit silent.
   * Ins Backend gehen auch still nachgetragene, damit Steam nichts verpasst.
   */
  checkErfolge({ silent = false } = {}) {
    const defs = this.erfolgeDefs();
    if (!defs.length) return [];
    // Testmodus: alles wird nur angezeigt (erfolgFrei/erfolgImSlot), nichts eingetragen, gemeldet oder an Steam
    // gegeben. Sonst schalteten die Testmodus-Flags echte Profil- und Steam-Erfolge frei.
    if (testAnzeige(this)) return [];
    const p = this.erfolgeProfil();
    const slot = this.erfolgeImSlot();
    let dirty = this.erfolgeNachfuehren(p);
    const quiet = silent || !this._erfolgPrimed;
    this._erfolgPrimed = true;
    const neu = [];
    for (const def of defs) {
      const imSlot = slot.includes(def.id);
      const global = p.ids.includes(def.id);
      if (imSlot && global) continue;
      // Ein gespeicherter Erfolg bleibt auch dann gültig, wenn z. B. die Heimkehr vorbei
      // oder Spieler 2 ausgestiegen ist. So lässt sich auch ein leeres Profil nachtragen.
      if (!imSlot && !this.erfolgErfuellt(def)) continue;
      if (!imSlot) this.erfolgeSlot = [...this.erfolgeImSlot(), def.id];
      if (!global) {
        p.ids = [...p.ids, def.id];
        if (!quiet) p.neu = [...p.neu, def.id];
        neu.push(def);
        dirty = true;
      }
    }
    if (dirty) saveProfile(p);
    for (const def of neu) meldeBackend(def);
    if (!quiet) for (const def of neu) this.emit?.('erfolg', def);
    return neu;
  },

  /** Das Neu-Zeichen verschwindet, sobald die Erfolge-Seite geöffnet wurde. */
  erfolgeGesehen() {
    if (testAnzeige(this)) return;
    const p = this.erfolgeProfil();
    if (!p.neu.length) return;
    p.neu = [];
    saveProfile(p);
  },

  /** Zahlen für Kopfzeilen: { slot, gesamt, alle }. */
  erfolgeStand() {
    const defs = this.erfolgeDefs();
    return {
      slot: defs.filter((d) => this.erfolgImSlot(d.id)).length,
      gesamt: defs.filter((d) => this.erfolgFrei(d.id)).length,
      alle: defs.length,
    };
  },
};

/** Für das Titelmenü (ohne geladenen Spielstand): Anzahl Erfolge eines gespeicherten Spielstands. */
export function erfolgeInSave(save, defs) {
  const ids = new Set(Array.isArray(save?.erfolge) ? save.erfolge : []);
  return defs.filter((d) => ids.has(d.id)).length;
}
