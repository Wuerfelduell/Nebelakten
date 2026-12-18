// Gerüchte beim Wirt (Daten und Texte in data/geruechte.js). Ein Getränk, ein Gerücht: einmal je Versorgungstakt und Wirt.
// Weltgerüchte stimmen immer (sie lesen denselben Würfel wie Kopfgeldjäger, benannte Gegner und Auktionswagen), Stadtgerede
// ist Stimmung. Flags: `ger_t_<npc>_<takt>_<schlüssel>` (welches Gerücht in diesem Takt, ältere werden gelöscht) und
// `ger_h_<id>` (Stadtgerede schon gehört, damit es sich erst wiederholt, wenn alles erzählt ist). Kein neues Spielstandfeld.
import { GER_WIRTE, GER_TEXT, GER_STADT, GER_WELT_ANTEIL, PAKTE, PAKT_GELD, PAKT_RUHE, PAKT_STRAFE, PAKT_TEXT } from '../data/geruechte.js';
import { TAKT_SECONDS } from './Clock.js';
import { seeded } from './Gatherings.js';
import { KGJ_GRUPPEN } from '../data/kopfgeldjaeger.js';
import { beastIndex, beastBase, stadtVon } from './Bestiar.js';

const de = (t) => t[0];

export const geruechtMethods = {
  gerTakt() { return Math.floor((this.playTime ?? 0) / TAKT_SECONDS); },

  /** Kennt diese Figur Gerüchte? */
  gerWirt(npcId) { return GER_WIRTE[npcId] ?? null; },

  /** Stadt, in der man gerade ist. */
  gerStadt() { return stadtVon(this.map, this.content.maps?.[this.map]); },

  gerMapName(id) { return this.content.maps?.[id]?.name ?? null; },

  /** Schon in diesem Takt bei dieser Figur gefragt? Gibt den Schlüssel des Gerüchts zurück oder null. */
  gerHeute(npcId) {
    const pre = `ger_t_${npcId}_${this.gerTakt()}_`;
    for (const f of this.flags) if (f.startsWith(pre)) return f.slice(pre.length);
    return null;
  },

  /** Text für die Option im Gespräch, oder null, wenn die Figur keine Gerüchte kennt. */
  gerFrage(npcId) {
    const w = this.gerWirt(npcId);
    if (!w) return null;
    return this.gerHeute(npcId) ? de(GER_TEXT.nochmal) : de(GER_TEXT.frage).replace('{0}', w.preis);
  },

  /** Wahre Gerüchte aus der laufenden Welt für die aktuelle Stadt: [{ key, text }]. */
  gerWelt() {
    const city = this.gerStadt();
    const out = [];
    for (const key of ['kgj', 'fa', ...this.gerBenannteKeys(city), ...this.gerBestienKeys(city)]) {
      const text = this.gerWeltText(key);
      if (text) out.push({ key, text });
    }
    return out;
  },

  gerBenannteKeys(city) {
    return Object.keys(this.content.benannte?.gegner ?? {}).filter((id) => {
      const z = this.gerBenannteZone(id);
      return z && stadtVon(z, this.content.maps?.[z]) === city;
    }).map((id) => `bn~${id}`);
  },

  /** Gebiet, in dem der benannte Gegner in diesem Takt nachts erscheint (wie bnErscheint, ohne Sichtung zu setzen). */
  gerBenannteZone(id) {
    const g = this.bnDef?.(id);
    if (!g) return null;
    const e = g.erscheinen ?? {};
    if (this.flags.has(`${id}_besiegt`) || (e.forbids_flags ?? []).some((f) => this.flags.has(f))) return null;
    if ((e.requires_flags ?? []).some((f) => !this.flags.has(f))) return null;
    if (!this.bnSeqOk?.()) return null;
    const zone = (e.zonen ?? []).map((z) => z.replace(/__warm$/, '')).find((z) => this.bnWurf(id, z));
    return zone && this.gerMapName(zone) ? zone : null;
  },

  /** Wesen, die frei umherziehen, in dieser Stadt leben und noch nicht im Bestiarium stehen. */
  gerBestienKeys(city) {
    const out = [];
    for (const [id, e] of beastIndex(this.content)) {
      const enc = this.content.encounters?.[id];
      if (!enc?.name || !e.roam || enc.boss || enc.benannt || enc.kopfgeldjaeger || enc.rivale || enc.practice) continue;
      if (this.bestiarEintrag?.(id).seen) continue;
      if (![...e.maps].some((m) => this.gerMapName(m) && stadtVon(m, this.content.maps[m]) === city)) continue;
      out.push(`bst~${id}`);
    }
    return out;
  },

  /** Text eines Weltgerüchts, oder null, wenn es gerade nicht (mehr) stimmt. */
  gerWeltText(key) {
    const city = this.gerStadt();
    if (key === 'kgj') {
      if (!KGJ_GRUPPEN[city] || !this.kgjKopfgeld?.()) return null;
      const h = this.kgjHeute(city);
      const name = h && this.gerMapName(h.zone);
      return name ? `${de(GER_TEXT.kgj)}\n\n${name}` : null;
    }
    if (key === 'fa') {
      if (!this.flags.has('k2_arrived') || !Object.values(this.content.fa2Circles ?? {}).some((c) => c.city === city)) return null;
      const bis = this.fa2TageBisHalt();
      return de(bis === 0 ? GER_TEXT.fa_jetzt : bis === 1 ? GER_TEXT.fa_morgen : GER_TEXT.fa_bald);
    }
    const [art, id] = key.split('~');
    if (art === 'bn') {
      const zone = this.gerBenannteZone(id);
      const name = this.bnDef(id)?.name ?? this.content.encounters?.[id]?.name;
      return zone && name ? `${de(GER_TEXT.bn_a)}\n\n${name}\n\n${de(GER_TEXT.bn_b)}\n\n${this.gerMapName(zone)}` : null;
    }
    if (art === 'bst') {
      const e = beastIndex(this.content).get(beastBase(id));
      const map = [...(e?.maps ?? [])].find((m) => this.gerMapName(m) && stadtVon(m, this.content.maps[m]) === city);
      const name = this.content.encounters?.[id]?.name;
      return map && name ? `${de(GER_TEXT.bst_a)}\n\n${name}\n\n${de(GER_TEXT.bst_b)}\n\n${this.gerMapName(map)}` : null;
    }
    if (art === 's') return de(Object.values(GER_STADT).flat().find((g) => g.id === id)?.t ?? GER_TEXT.leer);
    return null;
  },

  /** Wählt das Gerücht für diesen Takt (fest je Spielstand, Figur und Takt). */
  gerWaehlen(npcId) {
    const r = seeded(`${this.seed ?? ''}|ger|${npcId}|${this.gerTakt()}`);
    const welt = this.gerWelt();
    if (welt.length && r() < GER_WELT_ANTEIL) return welt[Math.floor(r() * welt.length) % welt.length].key;
    const liste = GER_STADT[this.gerStadt()] ?? GER_STADT[this.gerWirt(npcId)?.city] ?? [];
    if (!liste.length) return welt[0]?.key ?? null;
    const neu = liste.filter((g) => !this.flags.has(`ger_h_${g.id}`));
    if (!neu.length) for (const g of liste) this.flags.delete(`ger_h_${g.id}`); // alles erzählt: von vorn
    const pool = neu.length ? neu : liste;
    const g = pool[Math.floor(r() * pool.length) % pool.length];
    this.flags.add(`ger_h_${g.id}`);
    return `s~${g.id}`;
  },

  /** Ein Gerücht hören: kostet beim ersten Mal im Takt ein Getränk. { ok, text } */
  hoereGeruecht(npcId) {
    const w = this.gerWirt(npcId);
    if (!w) return { ok: false, text: '' };
    const alt = this.gerHeute(npcId);
    if (alt) return { ok: true, repeat: true, text: `${de(GER_TEXT.wieder)}\n\n${this.gerWeltText(alt) ?? de(GER_TEXT.leer)}` };
    if (!this.spendMoney(w.preis)) return { ok: false, text: de(GER_TEXT.kein_geld) };
    const key = this.gerWaehlen(npcId);
    for (const f of [...this.flags]) if (f.startsWith(`ger_t_${npcId}_`)) this.flags.delete(f);
    if (key) this.flags.add(`ger_t_${npcId}_${this.gerTakt()}_${key}`);
    this.emit('changed');
    return { ok: true, key, text: `${de(GER_TEXT.einschenken)}\n\n${(key && this.gerWeltText(key)) ?? de(GER_TEXT.leer)}` };
  },
};

// Koop-Pakt (data/geruechte.js PAKTE): beim Wirt, nur zu zweit. Flag `pakt_<id>` = laufender Schwur (höchstens einer).
// Entschieden wird im nächsten Elite- oder Bosskampf, den beide bestreiten (CombatRunde.finish → paktCombatEnd).
export const paktMethods = {
  paktAktiv() {
    for (const id of Object.keys(PAKTE)) if (this.flags.has(`pakt_${id}`)) return id;
    return null;
  },

  /** Option im Gespräch beim Wirt, oder null (nur im Koop). */
  paktFrage(npcId) {
    if (!this.gerWirt(npcId) || !this.hasP2?.()) return null;
    return de(this.paktAktiv() ? PAKT_TEXT.aktiv : PAKT_TEXT.frage);
  },

  /** Wählbare Pakte: [{ id, name, bedingung }]. */
  paktListe() {
    return Object.entries(PAKTE).map(([id, p]) => ({ id, name: de(p.name), bedingung: de(p.bedingung) }));
  },

  /** Stand des laufenden Pakts als Text, oder null. */
  paktStand() {
    const id = this.paktAktiv();
    return id ? `${de(PAKT_TEXT.steht)}\n\n${de(PAKTE[id].name)}\n\n${de(PAKTE[id].bedingung)}` : null;
  },

  paktSchliessen(id) {
    if (!PAKTE[id] || !this.hasP2?.() || this.paktAktiv()) return { ok: false, text: '' };
    this.flags.add(`pakt_${id}`);
    this.emit('changed');
    return { ok: true, text: `${de(PAKTE[id].schwur)}\n\n${de(PAKTE[id].name)}\n\n${de(PAKTE[id].bedingung)}` };
  },

  /** Kampfende: entscheidet den Pakt, wenn es ein Elite- oder Bosskampf zu zweit war. Gibt den Text fürs Ergebnis zurück. */
  paktCombatEnd(c) {
    const id = this.paktAktiv();
    const enc = c?.enc ?? {};
    if (!id || enc.practice || !(enc.boss || enc.elite) || !c.fighters?.[1] || !c.fighters?.[2] || !c.outcome) return null;
    const won = c.outcome === 'won';
    const gehalten = won && (id !== 'keiner_weicht' || !c.paktFlucht)
      && (id !== 'ohne_flaschen' || !c.itemsUsedTotal)
      && (id !== 'seite_an_seite' || ![1, 2].some((n) => c.fighters[n].down));
    this.flags.delete(`pakt_${id}`);
    const beide = (fn) => { for (const n of [1, 2]) this.withPlayer(n, fn, { quiet: true }); };
    if (gehalten) {
      const geld = PAKT_GELD[this.gerStadt()] ?? PAKT_GELD.kettlegate;
      this.addMoney(geld, { reason: de(PAKTE[id].name) }); // gemeinsamer Geldbeutel (core/Party.js)
      beide(() => { if (this.isBeyonder()) this.calmUnruhe(PAKT_RUHE); else this.setComposure(this.composure + PAKT_RUHE); });
      this.emit('changed');
      return de(PAKT_TEXT.gehalten).replace('{0}', geld);
    }
    beide(() => { if (this.isBeyonder()) this.setUnruhe(this.unruhe + PAKT_STRAFE); else this.setComposure(this.composure - PAKT_STRAFE); });
    this.emit('changed');
    return de(PAKT_TEXT.gebrochen);
  },
};
