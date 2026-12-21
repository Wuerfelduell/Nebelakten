/**
 * Aufstiegs-Hinweise und Wegbeschreibungen (Seb 2026-11-26: „Ziele unklar … mehr Hinweise auf die Seq-4/3-Items usw.
 * oder kleine Wegbeschreibung zu den wichtigen Personen“).
 * - aufstiegHinweise(state): was der handelnde Spieler für die nächsten zwei Sequenzen noch braucht (Formel, Kern- und
 *   Grundzutaten, Ritual), je Stück ✓/fehlt und WO es das gibt.
 * - wegbeschreibung(content, map, id): „Ort, oben links · Eingang: Terrasse, unten rechts“ für Personen und Orte in Calderwick.
 * - wichtigeOrte(state): Krämer, Prüfstein, Braukessel, Pendelzug, Telegramm, Zug nach oben … mit Wegbeschreibung.
 */
import { kernzutat, ritualformel } from './seqHoch.js';
import { CW_GEBIETE } from './aufstieg.js';

const LAGE_Y = ['oben', 'in der Mitte', 'unten'];
const LAGE_X = ['links', 'mittig', 'rechts'];

/** Grobe Lage eines Feldes auf seiner Karte: „oben links“, „in der Mitte“, „unten rechts“. */
export function lage(map, [x, y]) {
  const W = map.rows[0].length;
  const H = map.rows.length;
  const ix = x < W / 3 ? 0 : x >= (2 * W) / 3 ? 2 : 1;
  const iy = y < H / 3 ? 0 : y >= (2 * H) / 3 ? 2 : 1;
  if (ix === 1 && iy === 1) return 'in der Mitte';
  if (ix === 1) return `${LAGE_Y[iy]} in der Mitte`;
  if (iy === 1) return `am ${ix === 0 ? 'linken' : 'rechten'} Rand`;
  return `${LAGE_Y[iy]} ${LAGE_X[ix]}`;
}

const calderwick = (map) => !!map && (map.city === 'calderwick' || map.id.startsWith('cw_') || map.id.startsWith('o3_'));

/** Wie man in eine Karte hineinkommt: die Tür auf einer anderen Karte, die hierher führt. */
function eingang(content, mapId) {
  for (const m of Object.values(content.maps)) {
    if (m.id === mapId || !calderwick(m) || !m.id.startsWith('cw_')) continue;
    const t = (m.interactables ?? []).find((i) => i.kind === 'door' && i.to === mapId);
    if (t) return `Eingang: ${m.name}, ${lage(m, t.tile)}`;
  }
  return mapId.startsWith('o3_') ? 'über die Stadtkarte (Pfadviertel)' : '';
}

/** Wegbeschreibung zu einem Objekt oder einer Figur (nur Calderwick; sonst null). */
export function wegbeschreibung(content, mapId, id) {
  const m = content.maps[mapId];
  if (!calderwick(m)) return null;
  const def = [...(m.npcs ?? []), ...(m.interactables ?? [])].find((x) => x.id === id);
  const teile = [def?.tile ? `${m.name}, ${lage(m, def.tile)}` : m.name];
  const e = eingang(content, mapId);
  if (e && !['cw_gleisfuss', 'cw_setzergasse', 'cw_quittungsmarkt', 'cw_roehrenhof', 'cw_witwenterrasse', 'cw_kronenarchiv'].includes(mapId)) teile.push(e);
  return teile.join(' · ');
}

/** Anzeigename eines Ziels: Figur mit Namen, sonst Titel bzw. Aufforderung des Objekts. */
export function zielName(content, mapId, id, fallback) {
  const def = [...(content.maps[mapId]?.npcs ?? []), ...(content.maps[mapId]?.interactables ?? [])].find((x) => x.id === id);
  return content.npcs[id]?.name ?? def?.title ?? def?.label ?? def?.prompt ?? fallback;
}

/** Woher ein Stück kommt (für den Pfad pid). Ein kurzer Satz. frueh: vor Calderwick (Kapitel 1–3), dort gibt es keine Pfadviertel. */
export function woher(content, pid, itemId, { frueh = false, dunscar = false } = {}) {
  const v = CW_GEBIETE[pid]?.viertel ?? 'deinem Pfadviertel';
  const im = `im ${v.replace(/^Das /, '')}`;
  // Codex PO D1 (21.12.): Vor Calderwick auch die Kernzutat 4 des Nachbarpfads in Dunscar suchen lassen, nicht bei einer Calderwicker
  // Stellvertretung, die erst hinter dem Aufstieg liegt
  if (frueh && Object.keys(content.pathways ?? {}).some((p) => p !== pid && itemId === kernzutat(p, 4))) return 'Monster ab Dunscar (selten), Dunscarer Einzelgänger handeln sie';
  for (const n of [4, 3, 2, 1]) {
    if (itemId === kernzutat(pid, n)) {
      return {
        4: 'Monster ab Dunscar (selten), Dunscarer Einzelgänger handeln sie',
        3: `Oberhaupt der Gilde ${im} (fünf Rangprüfungen, dann Oberhaupt besiegen); selten bei den Monstern ${im}`, // HV 06.12.: das Ersatzfach der Alten Setzerei gibt keinen Kern 3 aus (seqHoch.js, Gildenregel)
        2: `4. Herd der Verderbnis ${im} (Spuren folgen); selten bei den Monstern ${im}; Ersatz: Sortiergrube (Röhrenhof)`,
        1: 'Nullfundament unter dem Kronenarchiv (Gefahrengebiet, ganz hinten)',
      }[n];
    }
    if (itemId === `formel_${pid}_${n}`) {
      return {
        4: 'Selten bei Monstern ab Dunscar, als Beute besiegter Kopfgeld-Pfadgänger deines Pfades oder auf geheimen Zirkeltreffen. Kein Pfadgänger bietet sie dir an. Keiner dieser Wege ist vertrauenswürdig',
        3: `Gildenkrämer ${im} (30.000 Schilling); jedes geheime Zirkeltreffen bietet eine zufällige Seq-3-Formel an`,
        2: `Archiv des Oberhaupts ${im} (nach dem Oberhaupt); selten bei den Monstern ${im}`,
        1: `Herz der Verderbnis ${im} (nach den sechs Herden, sicher beim ersten Sieg)`,
      }[n];
    }
  }
  if (itemId === ritualformel(pid)) return `Gildenkrämer ${im} (30.000 Schilling); geheime Zirkeltreffen`;
  if (!frueh && (itemId === 'nebeltau' || itemId === 'silberstaub')) return `Gildenkrämer ${im}; Monster in den Pfadvierteln`;
  if (itemId === 'geisteressenz') return frueh ? 'Beute: Elitegegner und Bosse, ab Dunscar alle Gegner' : 'Beute: alle Gegner ab Dunscar, Herde der Verderbnis immer';
  // Sonst: Händler, die es führen, und Gegner, die es fallen lassen
  // In Dunscar zuerst die Händler vor Ort nennen (keine Rückreise nach Kettlegate, Codex PO D1)
  const laeden = Object.entries(content.market?.merchants ?? {}).filter(([, mm]) => (mm.stock ?? []).some((s) => s.item === itemId))
    .sort(([a], [b]) => (dunscar ? Number(b.startsWith('ds_')) - Number(a.startsWith('ds_')) : 0)).map(([, mm]) => mm.name);
  const beute = Object.entries(content.loot ?? {}).filter(([, l]) => (l.drops ?? []).some((d) => d.item === itemId)).map(([enc]) => content.encounters[enc]?.name).filter(Boolean);
  const teile = [];
  if (laeden.length) teile.push(`Händler: ${[...new Set(laeden)].slice(0, 2).join(', ')}`);
  if (beute.length) teile.push(`Beute: ${[...new Set(beute)].slice(0, 2).join(', ')}`);
  return teile.join('; ') || 'Händler und Beute';
}

/** Verdauung wie im Pfad-Reiter: ab Sequenz 6 mit Nachkommastellen, nie gerundet auf 100. */
export function verdauText(p) {
  const d = Math.max(0, p.digestion ?? 0);
  if (d >= 100) return '100';
  if (p.seq > 6 || d >= 1) return String(Math.floor(d * (p.seq > 6 ? 1 : 10)) / (p.seq > 6 ? 1 : 10)).replace('.', ',');
  return d > 0 ? String(Number(d.toPrecision(2))).replace('.', ',') : '0';
}

/** Kessel vor Calderwick: nur der in der Stadt, in der man gerade ist (keine Rückreise, dnd-keine-rueckkehr). */
function kesselFrueh(state) {
  const f = state.flags;
  if (f?.has?.('k3_arrived')) return 'Pfiffs Kessel im Speisewagen (Dunscar)';
  if (f?.has?.('k2_arrived')) return 'Zunders Kessel in deinem Unterschlupf (Wexmoor)';
  return 'Gemeinschaftskessel auf dem Nachtmarkt';
}

/**
 * Für den handelnden Spieler: [{ seq, titel, zeilen: [{ text, ok, wo? }] }] für die nächsten zwei Sequenzen.
 * Neue-Spieler-Prüfung 06.12.: Gilt auch vor Calderwick (der Wegweiser zeigt bei „Werde stärker: Sequenz N“ hierher), erste
 * Zeile ist die Verdauung (das eigentliche Tor in Kapitel 3), Titel ohne Namen künftiger Sequenzen (Seb 04.12.).
 */
export function aufstiegHinweise(state) {
  const p = state.pathway;
  const c = state.content;
  if (!p?.id || !(p.seq > 1)) return [];
  const frueh = !state.flags?.has?.('k4_arrived');
  const out = [];
  for (let seq = p.seq - 1; seq >= Math.max(1, p.seq - 2); seq--) {
    const sd = state.seqDef(p.id, seq);
    if (!sd) continue;
    const zeilen = [];
    const item = (id, n, prefix = '') => {
      if (!c.items[id]) return;
      const have = state.itemCount(id);
      zeilen.push({ text: `${prefix}${c.items[id].name}${n > 1 ? ` ×${n}` : ''} (${Math.min(have, n)}/${n})`, ok: have >= n, wo: have >= n ? '' : woher(c, p.id, id, { frueh, dunscar: frueh && !!state.flags?.has?.('k3_arrived') }) });
    };
    if (seq === p.seq - 1) {
      const satt = (p.digestion ?? 0) >= 100;
      zeilen.push({ text: `Jetzigen Trank ganz verdauen (${verdauText(p)} von 100 %)`, ok: satt, wo: satt ? '' : 'Notizbuch → Pfad: „Was deinen Trank verdaut“' });
    }
    const gebraut = state.itemCount(`trank_${p.id}_${seq}`) > 0;
    if (gebraut) zeilen.push({ text: 'Trank gebraut: trinken, sobald du verdaut hast', ok: true });
    else {
      item(`formel_${p.id}_${seq}`, 1);
      for (const [id, n] of Object.entries(sd.ingredients ?? {})) item(id, n);
      zeilen.push({ text: 'Brauen am Braukessel', ok: false, wo: frueh ? kesselFrueh(state) : 'Gemeinschaftsküche (Witwenterrasse), Speisewagen in Dunscar' });
    }
    const r = sd.ritual;
    if (r) {
      if (state.ritualDone(p.id, seq)) zeilen.push({ text: `Ritual „${r.name}“ vollzogen`, ok: true });
      else {
        if (seq === 3) item(ritualformel(p.id), 1);
        for (const [id, n] of Object.entries(r.consumes ?? {})) item(id, n, 'Ritual: ');
        zeilen.push({ text: `Ritual „${r.name}“ vollziehen`, ok: false, wo: 'überall, im Notizbuch unter Pfad (vor dem Trinken)' });
      }
    }
    out.push({ seq, titel: `Sequenz ${seq}`, zeilen });
  }
  return out;
}

/** Wichtige Orte in Calderwick mit Wegbeschreibung (nur was es gibt und was der Spieler sehen darf). */
export function wichtigeOrte(state) {
  const c = state.content;
  const pid = state.pathway?.id;
  const liste = [
    ['Gildenkrämer (Formeln 3, Grundzutaten)', `o3_${pid}`, `o3_${pid}_kraemer`],
    ['Prüfstein (Verdauung)', `o3_${pid}`, `o3_${pid}_pruefstein`],
    ['Braukessel', 'cw_kueche', 'cw_braukessel'],
    ['Lottie Wicksend (Pfandhaus)', 'cw_pfandhaus', 'cw_wicksend'],
    ['Minas Marktstand', 'cw_quittungsmarkt', 'cwo_marktstand'],
    ['Telegramm an Marlowe (Rat)', 'cw_gleisfuss', 'marlowe_telegramm'],
    ['Pendelzug nach Dunscar', 'cw_gleisfuss', 'auf_pendel_ds'],
    ['Der nächste Zug nach oben', 'cw_kronenarchiv', 'auf_cw_zug2'],
    ['Linie nach Briarholt', 'cw_kronenarchiv', 'k4s_linie'],
    ['Linie nach Briarholt', 'cw_kronenarchiv', 'k5s_linie_runter'], // Codex OA L1: nach der ersten Fahrt steht hier die Rückfahrlinie
  ];
  const out = [];
  for (const [name, map, id] of liste) {
    const m = c.maps[map];
    const def = m && [...(m.npcs ?? []), ...(m.interactables ?? [])].find((x) => x.id === id);
    if (!def || (def.visible_if && !state.meets(def.visible_if))) continue;
    out.push({ name, wo: wegbeschreibung(c, map, id) });
  }
  return out;
}
