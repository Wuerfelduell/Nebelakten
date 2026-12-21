import { SCHICKSALE } from '../../schicksale.mjs';
import { TAKT_SECONDS } from '../../../src/core/Clock.js';
import { GER_STADT, GER_WIRTE } from '../../../src/data/geruechte.js';
import { EG_DATEN, egPasst } from '../../../src/data/einwohnerGeplauder.js';
import { lookup, setDict } from '../../../src/core/I18n.js';
import { readdirSync, readFileSync } from 'node:fs';

// Ein Nachhall ist keine lebende Person (k3_akte/npcs.json). Das Lichtbild
// Lucent und ein Name in einer Zeitung sind ebenfalls keine Kartenfiguren.
export const schicksale = [
  ...SCHICKSALE,
  // Auch ohne Razzia bzw. Showdown müssen die Figuren verschwinden.
  { wer: 'Rook', weg: ['rook_arrested', 'holt_suspended'], dialoge: ['rook'] },
  { wer: 'Felix Dunmore', weg: ['felix_arrested'], dialoge: ['souffleur'] },
  { wer: 'Ivo Senn', weg: ['k2a_tinte_ende_offen_gesetzt'], ids: ['k2a_senn'], dialoge: ['k2a_tinte_verhoer'] },
  { wer: 'Lucent am Ufer', weg: ['k2_starling_gone', 'k2_starling_witness'], ids: ['lichtmann'], dialoge: ['lichtmann'] },
  { wer: 'Brandt', weg: ['k2_end_rein', 'k2_end_moor'], dialoge: ['brandt'], ids: ['brandt'] },
  { wer: 'Starling nach der Abfahrt', weg: ['auf_verbrannt'], ids: ['ds_starling', 'starling'], dialoge: ['ds_starling'] },
  { wer: 'Perrin Gallowmere', weg: ['k3_arrived'], ids: ['k3_gallowmere'], dialoge: ['k3a_gallowmere'],
    ausnahme: (npc) => npc?.role === 'Nachhall des Fahrmeisters' },
];

export function woerterbuch() {
  const dir = new URL('../../../src/i18n/en/', import.meta.url);
  const dict = {};
  for (const file of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    Object.assign(dict, JSON.parse(readFileSync(new URL(file, dir), 'utf8')));
  }
  setDict(dict);
  const texte = new Map();
  return { texte, englisch(de) {
    if (!texte.has(de)) {
      const en = lookup(de) ?? de.split(/\n+/).map((absatz) => lookup(absatz) ?? absatz).join('\n');
      texte.set(de, en);
    }
    return texte.get(de);
  } };
}

const passt = (s, o) => s.meets(o) && s.sichtbar(o);
const weg = (s, f) => f.weg?.some((k) => s.flags.has(k)) || (f.nur && !f.nur.some((k) => s.flags.has(k)));

// Zeit- und Wetterfenster als Vereinigung möglicher Besuche. Enden, Quests,
// Rivalen und hide bleiben unverändert. Kein zufälliges Ziehen einer Stichprobe.
function moeglich(s, e) {
  return egPasst(s, e, { abschnitt: e.wann?.[0] ?? 'morgen', wetter: e.wetter?.[0] ?? 'klar', nebelnacht: e.nebelnacht ?? false });
}

export function stadt(r, ort) {
  const { c, s, fehler, text, zeile, neu } = r;
  const alt = s.map;
  for (const [map, m] of Object.entries(c.maps)) {
    if ((m.city ?? 'kettlegate') !== ort) continue;
    if (ort === 'calderwick' && !['cw_gleisfuss', 'cw_buchbinderei', 'cw_gepaeckhalle'].includes(map)) continue;
    s.map = map;
    const sichtbar = new Set();
    function pruefe(i, figur) {
      if (!passt(s, i)) return;
      const npc = figur && c.npcs[i.id];
      const d = i.dialogue ?? npc?.dialogue;
      const pfad = map + '/' + i.id;
      if (figur) {
        if (sichtbar.has(i.id)) return; // WorldSceneSicht.refreshVisibility
        sichtbar.add(i.id);
        if (!npc) fehler('Figur fehlt ' + pfad);
      }
      if (d || i.kind === 'dialogue') r.dialogRef(d, pfad);
      if (i.kind === 'combat' || i.encounter) r.ref('encounters', i.encounter, pfad);
      if (i.kind === 'exit' || i.to) r.ref('maps', i.to, pfad);
      if (i.effects?.travel) r.ref('maps', i.effects.travel.map, pfad);
      if (i.effects?.combat) r.ref('encounters', i.effects.combat, pfad);
      for (const f of schicksale) {
        if (!(f.ids?.includes(i.id) || f.dialoge?.includes(d)) || f.ausnahme?.(npc)) continue;
        if (weg(s, f)) fehler('Schicksal ' + f.wer + ' auf ' + pfad);
      }
    }
    for (const i of m.npcs ?? []) pruefe(i, true);
    for (const i of m.interactables ?? []) pruefe(i, false);
    const liste = [...sichtbar].join(' ') || '–';
    if (r.karten.get(map) !== liste) {
      zeile('Karte ' + map + ' · ' + liste);
      r.karten.set(map, liste);
    }
    if (!sichtbar.size) continue;
    for (const g of c.gossip[ort]?.[map] ?? []) {
      if (s.meets(g) && (!g.eg || moeglich(s, g))) neu('Gerede ' + map, g.text, 'Gerede');
    }
  }
  s.map = alt;
  for (const g of [...(EG_DATEN.GESPRAECHE[ort] ?? []), ...EG_DATEN.GESPRAECHE.schenke]) {
    if ((!g.if || s.meets(g.if)) && moeglich(s, g)) {
      if (!r.gehoert.has(g)) {
        r.gehoert.add(g);
        for (const [satz] of g.zeilen) text('Gespräch ' + ort, satz);
      }
    }
  }
  if (Object.values(GER_WIRTE).some((w) => w.city === ort)) {
    for (const g of GER_STADT[ort] ?? []) neu('Wirt ' + ort, s.gerWeltText('s~' + g.id));
    for (const g of s.gerWelt()) neu('Wirt ' + ort, g.text);
  }
  for (const t of s.traumRueckblicke()) neu('Rückblick ' + t.id, t.text);
}

export function presse(r) {
  const { s, c, text } = r;
  s.checkPapers(true);
  for (const id of s.papers.slice(r.gelesen)) {
    const p = c.newspapers.find((p) => p.id === id);
    for (const t of [p.title, p.text, ...(p.kurz ?? [])]) text(id, t);
  }
  r.gelesen = s.papers.length;
}

// Kontakte vor dem Aufbruch modellieren, niemals Ergebnis- oder Antwortflags
// vorwegnehmen. Die Zweiergrenze, Anker und Folgebriefe prüft Post.js selbst.
export function post(r, kapitel) {
  const { c, s, fehler, text } = r;
  const kandidaten = c.post.briefe.filter((b) => b.kapitel <= kapitel);
  const kontakte = new Set(kandidaten.flatMap((b) => b.ausloeser.requires_flags ?? []).filter((x) => x.startsWith('post_kontakt_')));
  r.setze(...kontakte);
  const start = s.playTime;
  const tage = Math.max(...kandidaten.map((b) => b.ausloeser.tage_nach ?? 0)) + kandidaten.length;
  for (let tag = 0; tag <= tage; tag++) {
    s.playTime = start + tag * TAKT_SECONDS;
    for (const b of s.checkPost()) {
      if (b.kapitel > kapitel) fehler('Verfrühte Post ' + b.id);
      for (const f of schicksale) if (f.post && b.absender === f.post && weg(s, f)) fehler('Schicksal ' + f.wer + ' in ' + b.id);
      text(b.id, b.betreff);
      text(b.id, s.postText(b.id));
      if (s.hasP2() && b.koop) text(b.id, b.koop);
      for (const a of b.antworten ?? []) {
        text(b.id, a.text);
        if (a.folge_brief && !s.postBrief(a.folge_brief)) fehler('Folgebrief fehlt ' + a.folge_brief);
      }
      if (b.antworten?.length) {
        const i = Math.max(0, b.antworten.findIndex((a) => a.folge_brief));
        const antwort = s.postAntworten(b.id, i);
        if (!antwort.ok) fehler('Antwort fehlt ' + b.id);
        text(b.id, antwort.text);
      }
    }
  }
}
