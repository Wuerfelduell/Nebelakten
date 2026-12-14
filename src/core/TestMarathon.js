// i18n: ignorieren (nur für Seb, Testmodus, erscheint nirgends in der normalen Oberfläche)
// Kampf-Marathon im Testmodus (Seb 07.12.2026): einmal Pfad wählen, dann kommen alle Gegner in Spielreihenfolge,
// Kapitel 1 bis 7. Vor jedem Kampf werden Sequenz und Ausrüstung gesetzt, die an dieser Stelle realistisch sind,
// Leben und Nerven sind voll und es gibt ein paar Heilmittel. Ergebnis-Log zum Weitergeben. Keine Balance-Werte.
//
// Quellen für Sequenz und Ausrüstung (abgestimmte Simulationen):
// - K1: Testmodus-Sets (Kettlegate-Simulation, Fall 9 = Starling auf Seq 7 mit Waagschneide und drei Artefakten)
// - K2/K3: tools/balance/hv-staerke.mjs (Kits „wex“ und „dun“, Leuchtfeuer Seq 5, Signalbrecher Seq 5)
// - K4 bis K7: tools/sim/spaet.mjs (Waffe je Abschnitt cw4/cw3/bh3/bh2/vm2/vm1) mit Kit „spaet“ aus hv-staerke
// - Sequenz je Kapitel wie der Durchspiel-Bot (tools/durchspiel/bot.mjs, Grenze je Kapitel 7,5,4,3,3,2,2)
import { beastPlaces } from './Bestiar.js';
import { encounterSeq } from './Fear.js';
import { PH_OFFERS, DS_PH_OFFERS } from '../data/pfadHandel.js';
import { NACHBARPFADE } from '../data/nachbarpfade.js';
import { MARATHON_AUSRUESTUNG, marathonAusruestung } from './TestMarathonKits.js';

export { MARATHON_AUSRUESTUNG, marathonAusruestung };

export const MARATHON_KAPITEL = {
  1: { name: 'K1 Kettlegate', seq: [9, 7] },
  2: { name: 'K2 Wexmoor', seq: [7, 5] },
  3: { name: 'K3 Dunscar', seq: [5, 4] }, // Seq-4-Ritual geht in Dunscar (PR #521); Bot-Regel K3 bis Seq 4
  4: { name: 'K4 Himmelsstadt (Aufstieg) und Calderwick', seq: [4, 3] },
  5: { name: 'K5 Briarholt', seq: [3, 3] },
  6: { name: 'K6 Thron (Himmelsstadt)', seq: [3, 2] },
  7: { name: 'K7 Varrowmouth', seq: [2, 1] },
};

/** Kapitelbosse: kommen am Ende ihres Kapitels, mit der Sequenz, mit der die Simulationen sie rechnen. */
export const MARATHON_BOSSE = {
  starling_fight: { kapitel: 1, seq: 7, ende: true },
  namenlose: { kapitel: 2, seq: 6 },
  leuchtfeuer: { kapitel: 2, seq: 5, ende: true },
  wx_brandt_rein: { kapitel: 2, seq: 5 },
  wx_brandt_moor: { kapitel: 2, seq: 5 },
  wx_brandt_meister: { kapitel: 2, seq: 5 },
  ds_starling: { kapitel: 3, seq: 4, ende: true }, // Seb 07.12.: Starling am Endbahnhof beide auf Seq 4
  hs_starling: { kapitel: 4, seq: 4, frueh: true },
  k4s_wetherby: { kapitel: 4, seq: 3, ende: true },
  k5s_sammler: { kapitel: 5, seq: 3, ende: true },
  hs2_starling: { kapitel: 6, seq: 2, ende: true },
  ismay_koenigin: { kapitel: 7, seq: 1, ende: true },
};

const STADT_KAPITEL = { kettlegate: 1, wexmoor: 2, dunscar: 3, calderwick: 4, briarholt: 5, himmel: 6, varrowmouth: 7 };

const HEIL_TEXT = (heil, items) => Object.entries(heil).map(([id, n]) => `${n}× ${items[id]?.name ?? id}`).join(', ');

/** Kapitel eines Gegners: Sonderfälle nach Kennung, sonst nach der Stadt seines Fundorts, sonst nach den Kampfdaten. */
export function marathonKapitel(content, id) {
  if (MARATHON_BOSSE[id]) return MARATHON_BOSSE[id].kapitel;
  const enc = content.encounters[id];
  if (/^hs2_|^s1b_/.test(id)) return 6;
  if (enc.heimkehr_rache || /^hkr_/.test(id)) return 5; // Rache in den alten Städten: erst mit der Rückreise ab Seq 3
  if (/^hs_/.test(id)) return 4;
  if (/^vm/.test(id)) return 7;
  const stadt = Object.keys(STADT_KAPITEL).find((st) => id.endsWith(`_${st}`)); // z. B. Nebelseite: nsw_lampenfresser_wexmoor
  if (stadt) return STADT_KAPITEL[stadt];
  const ort = beastPlaces(content, id).find((p) => p.city);
  if (ort) return STADT_KAPITEL[ort.city] ?? 1;
  if (enc.city && STADT_KAPITEL[enc.city]) return STADT_KAPITEL[enc.city];
  if (/^(cw|o3|vi|k4)/.test(id)) return 4;
  if (/^(bh|k5)/.test(id)) return 5;
  if (/^(ds|k3|dsz|dan)/.test(id)) return 3;
  if (/^wx/.test(id)) return 2;
  return enc.chapter ?? 1;
}

/** Fundort als kurzer Text, z. B. „Kettlegate: Docks, Lagerhaus“. */
export function marathonOrt(content, id) {
  const orte = beastPlaces(content, id);
  if (/^nsw_/.test(id)) return `Auf der Nebelseite (${['Kettlegate', 'Wexmoor', 'Dunscar'].find((st) => id.endsWith(`_${st.toLowerCase()}`)) ?? 'Stadt'})`;
  if (!orte.length) return 'kein fester Ort (Ereignis oder Gespräch)';
  const je = {};
  for (const o of orte) (je[o.cityName ?? ''] ??= []).push(o.name);
  return Object.entries(je).map(([stadt, namen]) => {
    const n = namen.filter(Boolean);
    return stadt ? `${stadt}${n.length ? `: ${n.slice(0, 4).join(', ')}${n.length > 4 ? ` (+${n.length - 4})` : ''}` : ''}` : n.join(', ');
  }).join(' · ');
}

/**
 * Im normalen Spiel nicht (mehr) zu finden (Prüfung 07.12.2026 mit tools/sackgassen.mjs und Code-Suche): bleiben aus dem
 * Marathon draußen. Nebelseite (Gegner mit `nebelseite`) ist seit PR #108 zu und wird über das Feld erkannt.
 */
export const MARATHON_UNERREICHBAR = {
  glockenecho: 'steht auf keiner Karte, in keinem Gespräch und keinem Ereignis',
};

/** Pfadhandel-Kämpfe (data/pfadHandel.js): nur für den Pfad des Angebots, bei `nachbar` auch für den Nachbarpfad. */
function pfadHandelKaempfe(pfad) {
  const out = new Set();
  const alle = new Set();
  for (const o of [...PH_OFFERS, ...DS_PH_OFFERS]) {
    const ids = [o.fight, ...(o.fights ?? []).map((f) => f.id ?? f)].filter(Boolean);
    for (const id of ids) alle.add(id);
    if (o.pathway === pfad || (o.nachbar && NACHBARPFADE[pfad] === o.pathway)) for (const id of ids) out.add(id);
  }
  return { out, alle };
}

const rang = (id, enc) => (MARATHON_BOSSE[id] ? 'Kapitelboss' : enc.boss ? 'Boss' : /_elite$/.test(id) ? 'Elite' : enc.mittelboss || enc.zwischenboss ? 'Zwischenboss' : 'Gegner');

/**
 * Alle Kämpfe in Spielreihenfolge für einen Pfad. Ohne Übungskämpfe, Ritualwächter (im Testmodus 1 Leben),
 * Folgephasen (startet der Kampf selbst), unbesiegbare Story-Kämpfe und Gegner anderer Pfade.
 * Rivale: je Sequenz ab Wexmoor einmal, am Anfang des Abschnitts. Elite-Varianten nur mit `elite`.
 */
export function marathonListe(content, { pfad, elite = false } = {}) {
  const E = content.encounters;
  const folge = new Set();
  for (const e of Object.values(E)) {
    if (e.on_win?.combat) folge.add(e.on_win.combat);
    if (e.phase2?.combat) folge.add(e.phase2.combat);
  }
  const ph = pfadHandelKaempfe(pfad);
  const begleiter = new Set();
  for (const e of Object.values(E)) for (const b of e.begleiter ?? []) begleiter.add(typeof b === 'string' ? b : b?.id);
  const out = [];
  for (const [id, enc] of Object.entries(E)) {
    if (enc.practice || enc.training || enc.unbesiegbar || enc.waechter || enc.rivale || enc.rivale_jagd) continue;
    if (/^(hg_|rivale)/.test(id) || /_phase\d+$/.test(id) || /_(rest|schwarm)$/.test(id) || folge.has(id)) continue;
    if (!elite && /_elite$/.test(id)) continue;
    if (MARATHON_UNERREICHBAR[id] || enc.nebelseite) continue; // Nebelseite seit PR #108 nicht mehr erreichbar
    if (enc.ritual && enc.ritual !== pfad) continue; // Ritualkampf eines anderen Pfades (Seq 5)
    if (ph.alle.has(id) && !ph.out.has(id)) continue; // Pfadhandel-Aufgabe eines anderen Pfades
    // `pathway` heißt bei Kopfgeldjägern, Seq-1-Pfadgängern und Gegnern der Himmelsstadt nur „Pfadgänger dieses Pfades“:
    // die trifft jeder. Spielerbezogen sind nur die Kämpfe im eigenen Pfadviertel (o3_, unten) und Rituale.
    if (/^hs2_(halbgott|heiliger)_/.test(id) && !beastPlaces(content, id).some((o) => o.map)) continue; // nicht auf der Karte
    const o3 = /^o3_(.+?)_(g\d|siegel\d|herd\d|herz|vize|verdau|tiefe)$/.exec(id); // Pfadviertel: nur das eigene Viertel
    if (o3 && content.pathways?.[o3[1]] && o3[1] !== pfad) continue;
    const ort = marathonOrt(content, id);
    if (begleiter.has(id) && ort.startsWith('kein fester Ort')) continue; // nur als Begleiter eines anderen Gegners
    let kapitel = marathonKapitel(content, id);
    const [hi, lo] = MARATHON_KAPITEL[kapitel].seq;
    const boss = MARATHON_BOSSE[id];
    const stufe = encounterSeq(enc, content);
    let seq = boss?.seq ?? Math.max(lo, Math.min(hi, Math.ceil(stufe)));
    // Höhere Wesen (min_seq): darunter prallt fast alles ab (Combat.wardMult), im Spiel trifft man sie erst mit dieser
    // Sequenz (z. B. Nebelseite: Übergang erst ab Seq 5). Passt das nicht ins Kapitel, kommen sie später: in den alten
    // Städten mit der Rückreise ab Seq 3 (K5), sonst im ersten Kapitel, in dem man diese Sequenz hat.
    if (enc.min_seq && seq > enc.min_seq) {
      if (enc.min_seq >= lo) seq = enc.min_seq;
      else if (kapitel <= 3) { kapitel = 5; seq = MARATHON_KAPITEL[5].seq[0]; }
      else {
        const k = Object.entries(MARATHON_KAPITEL).find(([n, d]) => Number(n) > kapitel && d.seq[1] <= enc.min_seq);
        if (k) { kapitel = Number(k[0]); seq = Math.min(k[1].seq[0], enc.min_seq); }
      }
    }
    out.push({ id, name: enc.name ?? id, kapitel, seq, ort, rang: rang(id, enc), stufe, hp: enc.hp ?? 0, boss: !!boss, frueh: !!boss?.frueh, ende: !!boss?.ende });
  }
  // Rivale ab Wexmoor: je Sequenz einmal (rivale_<pfad>_<seq>), dort, wo man diese Sequenz zuerst hat
  for (let seq = 7; seq >= 1; seq--) {
    const id = `rivale_${pfad}_${seq}`;
    if (!E[id]) continue;
    const kapitel = Number(Object.entries(MARATHON_KAPITEL).find(([k, d]) => k >= 2 && d.seq[0] >= seq && d.seq[1] <= seq)?.[0] ?? 7);
    out.push({ id, name: E[id].name ?? id, kapitel, seq, ort: 'Wo dein Rivale dich stellt (Straßen, Treffen, Ritualkreis)', rang: 'Rivale', stufe: seq + 0.9, hp: E[id].hp ?? 0, boss: false, frueh: false, ende: false });
  }
  // Reihenfolge: Kapitel, dann früher Boss (Aufstieg), dann absteigende Spielersequenz, schwächere Gegner zuerst,
  // innerhalb gleicher Stufe Gegner vor Elite vor Bossen; der Kapitelendboss ganz am Ende, andere Kapitelbosse am Ende ihrer Sequenz
  const rangNr = { Rivale: 0, Gegner: 1, Elite: 2, Zwischenboss: 3, Boss: 4, Kapitelboss: 5 };
  out.sort((a, b) => a.kapitel - b.kapitel || b.frueh - a.frueh || a.ende - b.ende || b.seq - a.seq || a.boss - b.boss || b.stufe - a.stufe || rangNr[a.rang] - rangNr[b.rang] || a.hp - b.hp || a.id.localeCompare(b.id));
  return out.map((x, i) => ({ ...x, nr: i + 1 }));
}

/** Text zur Ausrüstung eines Eintrags (für die Übersicht). */
export function marathonAusruestungText(content, eintrag) {
  const a = marathonAusruestung(eintrag.kapitel, eintrag.seq);
  return `Seq ${eintrag.seq} · ${a.text} · Heilmittel: ${HEIL_TEXT(a.heil, content.items)}`;
}

/** Zeile fürs Log. */
export function marathonLogZeile(e) {
  const rest = (e.rest ?? []).map((r) => `P${r.p} ${r.hp}/${r.max}`).join(', ');
  const ausgang = { won: 'Sieg', lost: 'Niederlage', fled: 'Flucht', escaped: 'entkommen', spared: 'verschont', sofort: 'Sofortsieg (Gestalt)', skip: 'übersprungen' }[e.ausgang] ?? e.ausgang;
  return `#${e.nr} K${e.kapitel} ${e.name} [${e.id}] · Seq ${e.seq} · ${ausgang}${e.runden ? ` in ${e.runden} Runden` : ''}${rest ? ` · Rest ${rest}` : ''}${e.phasen ? ` (${e.phasen} Kämpfe)` : ''}${e.versuch > 1 ? ` · Versuch ${e.versuch}` : ''}`;
}
