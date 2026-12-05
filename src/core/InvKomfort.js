// Inventar-Komfort (2026-11-29): Sortieren, „neu“-Markierung und Bedarfs-Filter für Inventar und Händler.
// Reine Anzeige- und Ordnungshilfen: Preise, Ankaufsdeckel (PR #552) und Beute bleiben unverändert.
//
// „Neu“: Jeder Zugang (addItem mit n > 0) bekommt eine laufende Nummer (invNeu.got[id]). Was nach der letzten
// Durchsicht (invNeu.seen) dazukam, ist neu. invNeu ist persönlich (Party.js PERSONAL), also je Spieler.

export const INV_SORTS = [
  { id: 'art', title: 'Art' },
  { id: 'neu', title: 'Neu' },
  { id: 'wert', title: 'Wert' },
  { id: 'gewicht', title: 'Gewicht' },
  { id: 'name', title: 'Name' },
];

export const INV_NEED_FILTERS = [
  { id: 'alle', title: 'Alle' },
  { id: 'benoetigt', title: '★ benötigt' },
  { id: 'frei', title: 'nicht benötigt' },
];

export const KIND_ORDER = { weapon: 0, gear: 0.5, artifact: 1, consumable: 2, potion: 3, formula: 4, ingredient: 5, trophy: 6, key: 7 };

export const emptyInvNeu = () => ({ n: 0, got: {}, seen: 0 });

/** Gespeicherten Zustand säubern (fehlt bei alten Spielständen). */
export function cleanInvNeu(d, inventory = null) {
  if (!d || typeof d !== 'object') return emptyInvNeu();
  const n = Math.max(0, Math.floor(Number(d.n) || 0));
  const seen = Math.max(0, Math.min(n, Math.floor(Number(d.seen) || 0)));
  const got = {};
  for (const [id, v] of Object.entries(d.got ?? {})) {
    const k = Math.floor(Number(v) || 0);
    if (k > 0 && k <= n && (!inventory || inventory[id] > 0)) got[id] = k;
  }
  return { n, got, seen };
}

export const invKomfortMethods = {
  /** Aus addItem: Zugang vermerken (für „neu“ und die Sortierung nach Neuheit). */
  noteItemGot(id) {
    const k = (this.invNeu ??= emptyInvNeu());
    k.n += 1;
    k.got[id] = k.n;
  },

  /** Seit der letzten Durchsicht dazugekommen? */
  isItemNew(id) {
    const k = this.invNeu;
    return !!k && (k.got[id] ?? 0) > k.seen && this.itemCount(id) > 0;
  },

  newItemCount() {
    return Object.keys(this.inventory ?? {}).filter((id) => this.isItemNew(id)).length;
  },

  /** Inventar durchgesehen: alle Markierungen weg. Vergessene Stücke fallen aus der Liste. */
  markItemsSeen() {
    const k = (this.invNeu ??= emptyInvNeu());
    k.seen = k.n;
    for (const id of Object.keys(k.got)) if (!this.itemCount(id)) delete k.got[id];
  },

  /** Laufende Nummer des letzten Zugangs (0 = vor der Einführung oder Startausrüstung). */
  itemGotOrder(id) {
    return this.invNeu?.got?.[id] ?? 0;
  },

  /** Wert eines Stücks fürs Sortieren: Ankaufspreis, sonst Schätzwert der Treffen (Formeln, Artefakte). */
  invUnitValue(id) {
    const sp = this.sellPrice?.(id);
    if (sp != null) return sp;
    return this.itemValue?.(id) ?? 0;
  },

  /**
   * Liste [{id, count, kind, name, …}] sortieren. Wert und Gewicht zählen den ganzen Stapel, absteigend.
   * Gleichstand: nach Art, dann Name, damit die Liste ruhig bleibt.
   */
  sortInvItems(list, mode = 'art') {
    const name = (a, b) => String(a.name ?? a.id).localeCompare(String(b.name ?? b.id), 'de');
    const art = (a, b) => (KIND_ORDER[a.kind] ?? 9) - (KIND_ORDER[b.kind] ?? 9) || name(a, b);
    const key = {
      art: null,
      neu: (it) => this.itemGotOrder(it.id),
      wert: (it) => this.invUnitValue(it.id) * (it.count ?? 1),
      gewicht: (it) => this.itemWeight(it.id) * (it.count ?? 1),
      name: null,
    }[mode];
    if (mode === 'name') return [...list].sort(name);
    if (!key) return [...list].sort(art);
    const v = new Map(list.map((it) => [it.id, key(it)]));
    return [...list].sort((a, b) => v.get(b.id) - v.get(a.id) || art(a, b));
  },

  /** Braucht irgendein Spieler (im Koop auch der Partner) dieses Stück noch für seinen Pfad? */
  invNeeded(id, needAll = this.pfadBedarfAlle()) {
    return Object.values(needAll).some((m) => m?.has?.(id));
  },
};
