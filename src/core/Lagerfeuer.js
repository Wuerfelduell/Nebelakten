// Gespräche am Feuer (Seb 2026-11-29, Texte in data/lagerfeuer.js): Wer bei einem Begleiter schläft, sitzt vorher noch mit ihm am Ofen.
// Höchstens ein Gespräch je Tageshälfte (Nacht oder Nickerchen am Tag), jede Runde und jede Pfad-Reaktion nur einmal.
// Liest Flags, Fallenden und Vertrauen, verändert aber nichts davon: keine Beziehungs- oder Spielwerte.
import { phaseAt } from './Wetter.js';
import { BEGLEITER, FEUER_ORTE, RUNDEN, PFAD_REAKTION, HALBGOTT_REAKTION, STILLE, FEUER_UI, sprechDe, sprecherName } from '../data/lagerfeuer.js';

/** Chance auf einen stillen Abend, wenn alles gesagt ist. */
export const STILLE_CHANCE = 0.4;
const MAX_GESEHEN = 300;

const de = (p) => p?.[0] ?? '';

export const lagerfeuerMethods = {
  /** Sitzt dieser Begleiter heute am Feuer? */
  feuerDa(id) {
    const b = BEGLEITER[id];
    return !!b && (b.da ? !!b.da(this) : true);
  },

  /** Hat man ihn je getroffen (für Grüße und Erinnerungen in späteren Kapiteln)? */
  feuerGetroffen(id) {
    const b = BEGLEITER[id];
    if (b?.getroffen?.(this)) return true;
    const dlg = this.content.npcs?.[id]?.dialogue;
    if (!dlg) return false;
    for (const k of this.seenNodes ?? []) if (k.startsWith(`${dlg}.`)) return true;
    return false;
  },

  /** Bedingungen einer Runde oder Zeile (nur lesend). */
  feuerPasst(o, koop) {
    if (!o) return true;
    if (o.koop === true && !koop) return false;
    if (o.solo && koop) return false;
    if (o.flag && !this.flags.has(o.flag)) return false;
    if (o.nicht && this.flags.has(o.nicht)) return false;
    if (o.ende) {
      const enden = new Set(Object.values(this.endings ?? {}));
      const liste = Array.isArray(o.ende) ? o.ende : [o.ende];
      if (!liste.some((e) => enden.has(e))) return false;
    }
    for (const [id, n] of Object.entries(o.bond_min ?? {})) if (this.bond(id) < n) return false;
    for (const [id, n] of Object.entries(o.bond_max ?? {})) if (this.bond(id) > n) return false;
    if (o.getroffen && !this.feuerGetroffen(o.getroffen)) return false;
    if (o.wenn && !this.meets(o.wenn)) return false;
    return true;
  },

  /** Zeilen aufbauen: { wer, name, text } (deutsch; das Wörterbuch übersetzt). */
  feuerZeilen(zeilen, koop) {
    return zeilen
      .filter(([, , , opt]) => this.feuerPasst(opt, koop))
      .map(([wer, text]) => ({ wer, name: sprecherName(wer, koop), text: wer ? sprechDe(text) : text }));
  },

  /** Die Runden, die an dieser Feuerstelle gerade möglich und noch nicht gehört sind (nach Vorrang, sonst Reihenfolge). */
  feuerRunden(karte = this.map, { koop = this.feuerKoop() } = {}) {
    const ort = FEUER_ORTE[karte];
    if (!ort) return [];
    const gesehen = new Set(this.feuer?.gesehen ?? []);
    return RUNDEN
      .map((r, i) => ({ r, i }))
      .filter(({ r }) => r.karte === karte && !gesehen.has(r.id) && r.wer.every((id) => this.feuerDa(id)) && this.feuerPasst(r, koop))
      .sort((a, b) => (b.r.prio ?? 0) - (a.r.prio ?? 0) || a.i - b.i)
      .map(({ r }) => r);
  },

  feuerKoop() {
    return !!this.hasP2?.() && !this.splitOn;
  },

  /** Pfad-Reaktionen (eigener Pfad, ab Seq 4 Halbgott, im Koop der Pfad von Spieler 2), die noch fehlen. */
  feuerPfadReaktionen(da, koop) {
    const gesehen = new Set(this.feuer?.gesehen ?? []);
    const out = [];
    const pid = this.pathway?.id;
    const p2 = koop ? this.withPartner?.(() => this.pathway?.id ?? null) : null;
    for (const id of da) {
      const list = PFAD_REAKTION[id];
      if (pid && list?.[pid] && !gesehen.has(`pfad:${id}:${pid}`)) out.push({ id: `pfad:${id}:${pid}`, wer: id, text: de(list[pid]) });
      if (pid && this.pathway.seq <= 4 && HALBGOTT_REAKTION[id] && !gesehen.has(`hg:${id}`)) out.push({ id: `hg:${id}`, wer: id, text: de(HALBGOTT_REAKTION[id]) });
      if (p2 && list?.[p2] && !gesehen.has(`pfad2:${id}:${p2}`)) out.push({ id: `pfad2:${id}:${p2}`, wer: id, text: de(list[p2]), p2: true });
    }
    return out;
  },

  /**
   * Gespräch am Feuer beim Schlafen an einer Feuerstelle (Karte in FEUER_ORTE) oder null.
   * Ergebnis { id, art: 'runde' | 'pfad' | 'still', titel, intro, zeilen: [{ wer, name, text }], face }.
   */
  lagerfeuer({ rng = Math.random, karte = this.map } = {}) {
    if (this.splitOn) return null;
    const ort = FEUER_ORTE[karte];
    if (!ort) return null;
    const p = phaseAt(this.playTime);
    if (this.feuer?.phase === p && !this.testmodus) return null;
    const da = ort.wer.filter((id) => this.feuerDa(id));
    if (!da.length) return null;
    const koop = this.feuerKoop();
    const intro = de(ort.intro[Math.floor(rng() * ort.intro.length) % ort.intro.length]);
    const titel = de(FEUER_UI.titel);
    let res = null;
    const runde = this.feuerRunden(karte, { koop })[0];
    if (runde) {
      res = { id: runde.id, art: 'runde', zeilen: this.feuerZeilen(runde.zeilen, koop), face: runde.wer[0] };
    } else {
      const pf = this.feuerPfadReaktionen(da, koop)[0];
      if (pf) {
        const zeilen = [];
        if (pf.p2) zeilen.push({ wer: '', name: '', text: de(FEUER_UI.pfad_p2).replace('{name}', sprecherName(pf.wer)) });
        zeilen.push({ wer: pf.wer, name: sprecherName(pf.wer), text: sprechDe(pf.text) });
        res = { id: pf.id, art: 'pfad', zeilen, face: pf.wer };
      } else if (STILLE[karte]?.length && rng() < STILLE_CHANCE) {
        const list = STILLE[karte];
        res = { id: null, art: 'still', zeilen: [{ wer: '', name: '', text: de(list[Math.floor(rng() * list.length) % list.length]) }], face: da[0] };
      }
    }
    const gesehen = [...(this.feuer?.gesehen ?? [])];
    if (res?.id && !gesehen.includes(res.id)) gesehen.push(res.id);
    this.feuer = { gesehen: gesehen.slice(-MAX_GESEHEN), phase: p };
    if (!res) return null;
    this.emit?.('lagerfeuer', { id: res.id, art: res.art });
    return { ...res, titel, intro };
  },

  serializeLagerfeuer() {
    return this.feuer?.gesehen?.length || Number.isFinite(this.feuer?.phase) ? { feuer: { gesehen: [...(this.feuer.gesehen ?? [])], ...(Number.isFinite(this.feuer.phase) ? { phase: this.feuer.phase } : {}) } } : {};
  },

  loadLagerfeuer(data) {
    const f = data?.feuer;
    this.feuer = f && typeof f === 'object'
      ? { gesehen: Array.isArray(f.gesehen) ? f.gesehen.filter((x) => typeof x === 'string').slice(-MAX_GESEHEN) : [], ...(Number.isFinite(f.phase) ? { phase: f.phase } : {}) }
      : null;
  },
};
