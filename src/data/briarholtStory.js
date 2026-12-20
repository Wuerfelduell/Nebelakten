/**
 * Kapitel 5 ausgebaut (Seb 2026-11-15): Briarholt, die Kur der Gefallenen.
 *
 * - Anreise: Nach dem Sieg über Wetherby fährt die Linie aus Calderwick hinunter nach Briarholt (data/calderwickStory.js). Sie setzt
 *   `bha_reise_frei`; am Kutschenhof wartet Frost (Codex-Akte CG, Station bha_ankunft), der `k5_arrived` setzt und Akt 1 startet.
 * - Die Codex-Akte (Klinik, Greavesend, Ventile) bleibt, wie sie ist. Ein Rahmen deutet sie um: Was die Klinik den Patienten
 *   „entnimmt“, ist das Gewicht der Gefallenen, das die Linie hinauf zu Starling geht.
 * - Nachspiel nach dem Kapitelende: Der Sammler der Linie, ein Heiliger in Starlings Dienst, holt die letzte Lieferung an der
 *   Verteilanlage. Ziel Seq 3 (tools/sim/kapitel4.mjs k5s_sammler).
 * - Gegner Briarholt auf Sequenz 3: Leben-Untergrenze ×1,4, Schaden ×1,75 statt ×1,4 (Bosse ×1,1/×1,5), dichter besetzt (12 je Gebiet).
 *   tier_seq bleibt 4, damit die Pfadgestalt sie wie bisher erst ab Seq 2 umwirft.
 * - Die Linie fährt in beide Richtungen: In Calderwick liegen die Gildensitze (Formeln 2/1), darum bleibt es erreichbar.
 */
import { freieKachel, schlag } from './calderwickStory.js';

export const K5S_SAMMLER = 'k5s_sammler';
export const BHA_ENDEN = ['bha_wahl', 'bha_winter', 'bha_verwahrt', 'bha_schmerzlos'];
export const BH_SEQ3 = { hp_floor_mult: 1.4, dmg_mult: 1.75, boss_hp_floor_mult: 1.1, boss_dmg_mult: 1.5, dichte: 12 };

function sammlerKampf() {
  return {
    id: K5S_SAMMLER, name: 'Der Sammler der Linie, Heiliger', sprite: 'npc:cultist', sheet: 'enemy_k5s_sammler', occult: true,
    chapter: 5, boss: true, elite: false, tier_seq: 3, hp: 7500, armor: 9, dmg_mult: 1, fleeable: true, duo_hp_mult: 2.2,
    intro: 'An der Verteilanlage steht ein breiter Mann in der schweren Dienstjacke der Linie. Er hält eine Kapsel gegen das Licht, in der etwas Warmes schwappt. „Die letzte Lieferung“, sagt er. „Der Professor braucht sie. Oben ist es kalt, wenn man nicht genug wiegt.“ Er lächelt. „Ich bin nicht sein Diener. Ich sammle für die Linie. Er nimmt sich, was er zum Bleiben braucht, der Rest geht weiter. Zum Alten.“',
    attacks: [schlag('Heiliges Urteil', 82, [900, 1500]), schlag('Lichtkette', 56, [700, 1100, 1500], { nerves: 14 }),
      { name: 'Segen', action: 'guard', value: 10, text: 'Er segnet sich selbst. Licht legt sich um ihn: +10 Abwehr.' }, schlag('Gewicht der Gefallenen', 125, [2000], { unparryable: true })],
    phase2: { meldung: 'Der Sammler öffnet die Kapsel und trinkt. Er wird schwerer, und das Licht um ihn bekommt Ränder.', attacks: [schlag('Gekochtes Licht', 100, [1000, 1700], { unparryable: true }),
      schlag('Lichtkette', 66, [600, 900, 1200, 1500]), { name: 'Gebet nach oben', action: 'guard', value: 10, text: 'Er betet nach oben. Niemand antwortet, aber er wird härter: +10 Abwehr.' }, schlag('Ernte', 160, [2200], { nerves: 20 })] },
    on_win: {}, lose_money: 0, lose_to: { map: 'bh_kutschenhof', spawn: 'default' },
    win_text: 'Der Sammler fällt gegen die Rohre. „Er wird es merken“, flüstert er. „Wenn die Leitung kalt bleibt, merkt er es. Dann kommt er nicht mehr herunter, um zu ernten. Dann musst du hinauf.“',
    lose_text: 'Du wachst am Kutschenhof auf, in eine Wärmedecke gewickelt. Jemand hat dir Sud eingeflößt. Er schmeckt nach Licht.',
    flee_text: 'Du ziehst dich zwischen die Rohre zurück. Die Kapsel schwappt weiter.',
  };
}

const LEITUNG_TEXT = 'Hinter der Verteilanlage läuft ein Rohr nicht in die Gewächshäuser, sondern senkrecht nach oben, durch das Dach, in den Nebel. Es ist warm wie ein Körper. Drei Ventile, drei Messingschilder, in Flussrichtung: KUR. KRONENARCHIV. OBEN.\n\nDas also ist die Kur. Was Greavesend den Patienten nimmt, ist kein Fieber und keine Trauer. Es ist ihr Gewicht. Es wird gekocht, abgefüllt und die Linie hinaufgeschickt, an Calderwick vorbei, bis zu Starling. Er hat seinen eigenen Ballast abgelegt, um oben bleiben zu dürfen. Jetzt hält ihn fremdes Gewicht an der Welt fest. Reißt der Strom ab, muss er sich am Thron festhalten, oder er fällt.\n\nNeben den Ventilen hängt ein Merkblatt der Klinik: Eine Kapsel enthält nicht die Erinnerung, sondern das Entnommene selbst. Sicher zurück wirkt sie nur beim eigenen Menschen, bei anderen hinterlässt sie Fremdes. Zerstört ist zerstört. Namen und Bindungen wiegen mehr als Schmerz. Die Kur heilt keine verlorenen Glieder, keine tödlichen Gifte und keine fremden Flüche, und je größer die Heilung, desto mehr wird genommen. Am Rand, mit Bleistift: „Orla F., Verteiler. Läuft alles erst durch sie.“';

// ---------------------------------------------------------------------------------------------------------------------
// Einwilligungen (Storybericht 02.12.): In der Codex-Akte sagten die sechs Patienten mit erhaltenem Rest, was man anklickte
// (Orla wollte ihren Rest zurück und ließ ihn auf Knopfdruck vernichten). Jetzt hat jede Person eine eigene Haltung.
// Du erklärst weiter alle drei Wege, aber die Antwort gehört der Person, und sie gilt auch beim zweiten Gespräch.
// Für den Fall zählt wie bisher nur `<id>_gefragt`; die Marke `bha_<wille>_<id>` hält fest, was wirklich gesagt wurde.

const BHA_JA = ' Enna liest die Erklärung vor und wartet auf die persönliche Bestätigung.';
const BHA_NEIN = ' Enna streicht die Zeile, die du angeboten hast, und schreibt auf, was wirklich gesagt wurde.';
export const BHA_WEGE = ['rueckgabe', 'verwahrt', 'vernichtet'];
/** Je Person: ihr Wille, die Antwort auf die passende Erklärung (ja), auf die beiden anderen (nein) und beim Wiederkommen. */
export const BHA_WILLE = {
  orla: { wille: 'rueckgabe',
    ja: '„Ja. Die Zuordnung stimmt, also gehört er mir. Ich möchte ihn zurück.“',
    nein: { verwahrt: '„Nein. Verwahrt heißt, er steht weiter in einem Regal, das mir nicht gehört. Die Zuordnung stimmt. Ich möchte ihn zurück.“',
      vernichtet: '„Ich habe verstanden, dass das endgültig wäre. Genau deshalb nein. Was mir genommen wurde, vernichtet niemand für mich. Ich möchte ihn zurück.“' },
    wieder: '„Ich habe es dir gesagt, und es steht auf dem Blatt: zurück. Frag mich nicht so lange, bis ich etwas anderes sage.“' },
  beatrice: { wille: 'verwahrt',
    ja: '„Verwahren. Ich will erst hören, was sicher zu mir gehört, und dann darüber schlafen. Frag mich wieder.“',
    nein: { rueckgabe: '„Noch nicht. Ich erkenne die Handschrift, aber nicht, was sie mir bedeutet hat. Heute nehme ich nichts zurück, das ich nicht kenne. Verwahrt es, und fragt mich wieder.“',
      vernichtet: '„Nein. Was endgültig ist, entscheide ich nicht an einem Nachmittag. Verwahrt es, und fragt mich wieder.“' },
    wieder: '„Du fragst wieder. Gut, das wollte ich. Die Antwort ist noch dieselbe: verwahren. Frag in einer Woche noch einmal.“' },
  mara: { wille: 'vernichtet',
    ja: '„Ich verstehe, dass es endgültig ist. Die Stimme gehört nicht mehr zu meinem Tag, und sie soll auch in keinem Glas auf mich warten. Vernichtet sie.“',
    nein: { rueckgabe: '„Nein. Ich habe gelernt, ohne sie aufzustehen. Ich will sie nicht zurück, und sie soll nirgends auf mich warten. Vernichtet sie.“',
      verwahrt: '„Verwahren heißt, dass ich jeden Morgen weiß, wo sie steht. Nein. Vernichtet sie.“' },
    wieder: '„Es ist entschieden. Dass du noch einmal fragst, ändert nichts daran, und das ist gut so.“' },
  emil: { wille: 'rueckgabe',
    ja: '„Zurück. Meine Schwester hält mir die Schulter, den Stift halte ich.“',
    nein: { verwahrt: '„Meine Familie fände Verwahren vernünftig. Ich nicht. Ich möchte ihn zurück, und ich unterschreibe selbst.“',
      vernichtet: '„Nein. Das hat mir schon einmal jemand vorgeschlagen, der es gut meinte. Ich möchte ihn zurück.“' },
    wieder: '„Zurück, wie gesagt. Ich habe selbst unterschrieben, du kannst es nachlesen.“' },
  lina: { wille: 'verwahrt',
    ja: '„Verwahren, aber nicht im Beet. In einem Schrank, an dem mein Name steht. Über alles Weitere will ich später sprechen.“',
    nein: { rueckgabe: '„Heute nicht. Erst raus aus dem Garten, dann reden wir. Verwahren, mit meinem Namen daran.“',
      vernichtet: '„Nein. Ich habe gesagt, nicht im Garten lassen. Ich habe nicht gesagt, wegwerfen. Verwahren.“' },
    wieder: '„Steht er schon nicht mehr im Beet? Dann bleibt es dabei. Verwahren, und wir sprechen später.“' },
  tessa: { wille: 'rueckgabe',
    ja: '„Dann macht das Glas auf. Ich möchte zurück, was darin ist, und danach entscheide ich selbst, was ich damit anfange.“',
    nein: { verwahrt: '„Verwahrt ist nur ein höflicheres Wort für verschlossen. Nein. Ich möchte es zurück.“',
      vernichtet: '„Nein. Niemand vernichtet etwas von mir, das ich nicht gesehen habe. Ich möchte es zurück.“' },
    wieder: '„Zurück. Das Glas war lange genug zu.“' },
};

function patientenWille(content) {
  for (const [kurz, w] of Object.entries(BHA_WILLE)) {
    const id = `bha_patient_${kurz}`;
    const d = content.dialogues[id];
    const start = d?.nodes?.[id];
    if (!start || !BHA_WEGE.every((weg) => d.nodes[`${id}_${weg}`])) continue;
    const gefragt = `${id}_gefragt`;
    for (const weg of BHA_WEGE) {
      const n = d.nodes[`${id}_${weg}`];
      n.text = weg === w.wille ? `${w.ja}${BHA_JA}` : `${w.nein[weg]}${BHA_NEIN}`;
      n.sets_flags = [`bha_${w.wille}_${id}`, gefragt];
      n.clears_flags = BHA_WEGE.filter((x) => x !== w.wille).map((x) => `bha_${x}_${id}`);
    }
    // Zweites Gespräch: Die Antwort steht, die Erklärungen werden nicht noch einmal angeboten
    start.texte = [{ requires_flags: [gefragt], text: w.wieder }, ...(start.texte ?? [])];
    start.choices = start.choices.map((c) => (BHA_WEGE.some((weg) => c.next === `${id}_${weg}`) ? { ...c, hide_if_flags: [...(c.hide_if_flags ?? []), gefragt] } : c));
  }
}

export function applyBriarholtStory(content) {
  patientenWille(content);
  content.encounters[K5S_SAMMLER] = sammlerKampf();
  content.loot[K5S_SAMMLER] = { money: [12000, 12000], drops: [] };

  // Briarholt auf Sequenz 3: stärkere Gegner (nach der Untergrenze und dem Kapitel-Schaden) und dichter besetzt
  for (const e of Object.values(content.encounters)) {
    if (!/^bh_/.test(e.zone ?? '') || e.bh_seq3) continue;
    // Bosse etwas weniger, sonst schafft selbst ein Engel den Glasgärtner nicht mehr (tests/halbgott.test.js)
    Object.assign(e, { bh_seq3: true, hp_floor_mult: e.boss ? BH_SEQ3.boss_hp_floor_mult : BH_SEQ3.hp_floor_mult, dmg_mult: e.boss ? BH_SEQ3.boss_dmg_mult : BH_SEQ3.dmg_mult });
  }
  for (const [mid, m] of Object.entries(content.maps)) {
    if (m.city !== 'briarholt' || !(m.danger >= 5) || !m.roamers?.length) continue;
    const pool = [...new Set(m.roamers.filter((r) => !r.bn).map((r) => r.encounter))].filter((id) => !content.encounters[id]?.boss);
    if (!pool.length) continue;
    const ziel = BH_SEQ3.dichte + (mid.endsWith('__warm') ? 2 : 0); // warm ist belebter als kalt
    for (let i = m.roamers.length; i < ziel; i++) {
      const tile = freieKachel(m, { seed: `bh_dichte|${mid}|${i}`, minDist: 10 });
      if (tile) m.roamers.push({ id: `${mid}_k5s${i}`, encounter: pool[i % pool.length], tile, elite_chance: 0.15 });
    }
  }

  // Anreise: Platzhalter-Beschriftungen der Codex-Stationen
  for (const m of Object.values(content.maps)) for (const it of m.interactables ?? []) {
    // Codex OD NL11: Frost steht sichtbar am Rohr (vorher nur ein Glanzpunkt)
    if (it.id === 'bha_ankunft_station') Object.assign(it, { prompt: 'Der Heizer am Dampfrohr', marker: true, sprite: 'npc:bh_bellweather' });
    if (it.id === 'bho_postkartenschreiber_station') it.marker = true;
    if (it.id === 'bha_reise_station') it.prompt = 'Die Kutsche nach Briarholt';
  }

  // Die Linie in beide Richtungen
  for (const mid of ['bh_kutschenhof', 'bh_kutschenhof__warm']) {
    const m = content.maps[mid];
    if (!m) continue;
    const t = freieKachel(m, { near: m.spawns?.kutsche ?? m.spawns?.default });
    m.interactables.push({ id: 'k5s_linie_hoch', kind: 'read', tile: t, prompt: 'Die Linie hinauf nach Calderwick', title: 'Die Linie nach Calderwick', marker: true,
      visible_if: { requires_flags: ['k5_arrived'] },
      text: 'Der Frachtzug fährt leer zurück hinauf nach Calderwick. Wer will, sitzt auf einer Kiste mit.', effects: { travel: { map: 'cw_kronenarchiv', spawn: 'default' } } });
  }
  const archiv = content.maps.cw_kronenarchiv;
  const linie = archiv?.interactables.find((i) => i.id === 'k4s_linie');
  if (archiv && linie) archiv.interactables.push({ id: 'k5s_linie_runter', kind: 'read', tile: linie.tile, prompt: 'Die Linie nach unten', title: 'Die Linie nach Briarholt', marker: true,
    visible_if: { requires_flags: ['k4s_linie'] }, text: 'Der Frachtzug rollt hinunter nach Briarholt. Die Kisten sind leer, seit Wetherby nicht mehr erntet.',
    effects: { travel: { map: 'bh_kutschenhof', spawn: 'kutsche' } } });

  // Nachspiel an der Verteilanlage: die Leitung nach oben und der Sammler der Linie
  for (const mid of ['bh_verteilanlage', 'bh_verteilanlage__warm']) {
    const m = content.maps[mid];
    if (!m) continue;
    const t1 = freieKachel(m, { seed: 'k5s_leitung', minDist: 4 });
    m.interactables.push({ id: 'k5s_leitung', kind: 'read', tile: t1, prompt: 'Ein Rohr, das nach oben führt', title: 'Die Leitung nach oben', marker: true, scene: 'bh_lese_ventilschilder',
      visible_if: { requires_flags: ['k5_arrived', 'bha_akt3_done'], hide_if_flags: ['k5s_leitung_kalt'] }, done_flag: 'k5s_leitung', text: LEITUNG_TEXT }); // Prüfung K4–K7 (16.12.): erst nach Akt 3, sonst verrät das Merkblatt Akt 2 und 3 (Gewicht, Orla)
    // Codex OA L10: Nach dem Abdrehen ist das Rohr kalt, der alte Lesetext („warm wie ein Körper“) passt dann nicht mehr
    m.interactables.push({ id: 'k5s_leitung_kalt_lesen', kind: 'read', tile: t1, prompt: 'Das kalte Rohr', title: 'Die Leitung nach oben',
      visible_if: { requires_flags: ['k5s_leitung_kalt'] },
      text: 'Das Rohr ist kalt. Auf dem Messing hat sich Reif gebildet, unter KUR und KRONENARCHIV ist er schon wieder weggetaut, unter OBEN nicht.\n\nDas Merkblatt der Klinik hängt noch daneben. Jemand hat die Bleistiftzeile über Orla durchgestrichen.' });
    const t2 = freieKachel(m, { near: t1 });
    m.interactables.push({ id: 'k5s_sammler', kind: 'combat', encounter: K5S_SAMMLER, tile: t2, prompt: 'Der Sammler der Linie', marker: true,
      visible_if: { requires_flags: ['k5s_leitung', 'kapitel5_done'], hide_if_flags: [`won_${K5S_SAMMLER}`] } });
    const t3 = freieKachel(m, { near: t2 });
    m.interactables.push({ id: 'k5s_zug2', kind: 'read', tile: t3, prompt: 'Die kalte Leitung', title: 'Die Leitung bleibt kalt', marker: true,
      visible_if: { requires_flags: [`won_${K5S_SAMMLER}`] }, done_flag: 'k5s_leitung_kalt', effects: { complete_quests: ['k5_kur'] },
      text: 'Du drehst das Ventil zu. Das Rohr wird kalt, von unten nach oben, so langsam, dass du zusehen kannst. Irgendwo über Calderwick, über den Wolken, sitzt jetzt ein Mann auf den Stufen eines Thrones und friert.\n\nEr wird nicht mehr herunterkommen. Wenn du ihn willst, musst du hinauf.\n\n(Der zweite Aufstieg ist noch nicht gebaut.)' });
  }
  // Enden der Codex-Akte: Die Bestätigungsknoten setzten nur die Flags, nie das Ende. Darum kamen Endbild und Epilog
  // von Kapitel 5 nie (tools/k456/durchspiel.mjs). Jetzt setzt der Knoten das Ende, setEnding wendet dessen Wirkungen an.
  const finale = content.dialogues.bha_finale;
  for (const id of BHA_ENDEN) {
    const n = finale?.nodes?.[id];
    if (!n || !content.endings[id]) continue;
    for (const k of ['sets_flags', 'complete_quests', 'gives_items', 'honor']) delete n[k];
    n.ending = id;
  }
  // Nebenauftrag „Ein Paket ohne Vorladung“: Frost liest den Brief nur in einer Fassung je Ende der Calderwicker Nebenakte (cwa_end_*)
  // oder in Pfiffs Fassung, die aber nach Kapitel 4 verschwand. Wer die Nebenakte nicht abgeschlossen hatte, kam nie zur Entscheidung.
  // Pfiffs Fassung bleibt jetzt, solange keine Klammer-Fassung passt.
  for (const n of Object.values(content.dialogues.bj_bh_bellweather?.nodes ?? {})) for (const ch of n.choices ?? [])
    if (ch.next === 'bhn_brief_dunscar' && ch.hide_if_flags) ch.hide_if_flags = ch.hide_if_flags.filter((f) => f !== 'kapitel4_done');
  content.cases = [...(content.cases ?? []).filter((c) => c.id !== 'kapitel5_kur'), { id: 'kapitel5_kur', title: 'Kapitel 5: Die Kur der Gefallenen' }];
  content.quests.k5_kur = {
    title: 'Kapitel 5: Die Kur der Gefallenen', kind: 'main', case: 'kapitel5_kur', verfolgen: true, // übernimmt den Wegweiser bei der Ankunft
    summary: 'Wetherbys Kisten gingen die Linie hinunter nach Briarholt, in die Kur. Dort wird den Gefallenen etwas entnommen, und es geht wieder hinauf, zu Starling. Finde heraus, was, und dreh es ab.',
    steps: [
      { text: 'Folge dem Heizer Frost zum Dampfrohr am Kutschenhof', done: { requires_flags: ['k5_arrived'] }, target: { map: 'bh_kutschenhof', id: 'bha_ankunft_station', label: 'Kutschenhof' } },
      { text: 'Geh mit Frost den Akten von Briarholt nach, bis du Orla gefunden hast', done: { requires_flags: ['bha_akt3_done'] }, ziel_aus_quests: ['bha_akt1', 'bha_akt2', 'bha_akt3'], target: { map: 'bh_buegelraum', id: 'bh_bellweather', label: 'Frosts Bügelraum' } },
      { text: 'Finde heraus, wohin die Kur das Entnommene schickt', done: { requires_flags: ['k5s_leitung'] }, target: { map: 'bh_verteilanlage', id: 'k5s_leitung', label: 'Verteilanlage' } },
      { text: 'Entscheide, was aus der Klinik wird (Akten von Briarholt)', done: { requires_flags: ['kapitel5_done'] }, ziel_aus_quests: ['bha_akt4', 'bha_akt5'] },
      { text: 'Halte den Sammler der Linie auf', done: { requires_flags: [`won_${K5S_SAMMLER}`] }, target: { map: 'bh_verteilanlage', id: 'k5s_sammler', label: 'Verteilanlage' } },
      { text: 'Dreh die Leitung nach oben ab', done: { requires_flags: ['k5s_leitung_kalt'] }, target: { map: 'bh_verteilanlage', id: 'k5s_zug2', label: 'Verteilanlage' } },
    ],
  };
  const gossip = content.gossip?.briarholt;
  if (gossip) for (const map of Object.keys(gossip)) gossip[map] = [...gossip[map],
    { text: 'Aus Calderwick kommen sie in Kisten und gehen in Kapseln. Dazwischen nennt man es Kur.', requires_flags: ['k5_arrived'] },
    { text: 'Hinter der Verteilanlage geht ein Rohr nach oben. Im Winter wärmen sich die Kutscher daran. Keiner fragt, warum es warm ist.', requires_flags: ['k5_arrived'] }];
  bossAbschnitte(content);
  // Codex OD NS12: Ist der Fall geschlossen, bietet die Verhörperson das Verhör nicht mehr an (Felix sagte sonst nach
  // Orlas Abreise noch „Orla ist noch hier.“)
  for (const d of Object.values(content.dialogues)) for (const n of Object.values(d?.nodes ?? {})) for (const c of n.choices ?? []) {
    const m = typeof c.next === 'string' && c.next.match(/^bha_verhoer_(\d\d)$/);
    if (m) c.hide_if_flags = [...new Set([...(c.hide_if_flags ?? []), `bha_${m[1]}_geschlossen`])];
  }
  // Codex OD NS2: Die zwölf Befragungen in den Stillenhäusern lagen auf leeren Bodenfeldern. Jetzt glänzt jeder Platz
  // und trägt den Namen, bis die Person gefragt ist.
  for (const mid of ['bh_stillenhaeuser', 'bh_stillenhaeuser__warm']) {
    for (const it of content.maps[mid]?.interactables ?? []) {
      const m = it.id?.match(/^bha_patient_([a-z]+)_station$/);
      if (!m || it.sprite) continue;
      it.marker = true;
      it.label ??= it.prompt?.replace(/^Mit (.+) sprechen$/, '$1');
    }
  }
  return content;
}

// Codex OA S6: Die Briarholter Bosse (Glasgärtner, Atemkessel, Blütenmund) haben zwei bzw. drei Abschnitte. Der Akten-Zugang
// startete aber immer Abschnitt 1 neu, und schon nach Abschnitt 1 hieß es „Du sicherst die Proben“. Jetzt führt derselbe
// Zugang zum nächsten offenen Abschnitt (wenn der Raum dafür warm ist), und erst der letzte Abschnitt meldet den Erfolg.
const BOSS_ABSCHNITTE = [
  { akte: 'bha_glasgaertner', boss: 'vg_bh_boss_glasgaertner', ventil: 'bha_ventil_palm_offen', raum: 'Palmhaus', phasen: 2 },
  { akte: 'bha_atemkessel', boss: 'vg_bh_boss_waescherei', ventil: 'bha_ventil_waesche_offen', raum: 'Wäscherei', phasen: 2 },
  { akte: 'bha_bluetenmund', boss: 'vg_bh_boss_mutterwurzel', ventil: 'bha_ventil_wurzel_offen', raum: 'Wurzelkammer', phasen: 3 },
];
const ABSCHNITT_SIEG = 'Der erste Abschnitt ist gebrochen. Dahinter rührt sich der Rest. Gesichert ist noch nichts.';
const ABSCHNITT_WARM = 'Der erste Abschnitt ist gebrochen, der Rest sitzt tiefer im Raum. Dorthin kommst du erst, wenn das Ventil den Raum wärmt. Dreh es im Ventilkreis auf, dann geht es hier weiter.';
export const BOSS_ABSCHNITT_TEXTE = [ABSCHNITT_SIEG, ABSCHNITT_WARM];

function bossAbschnitte(content) {
  for (const b of BOSS_ABSCHNITTE) {
    const d = content.dialogues[b.akte];
    const start = d?.nodes?.[d.start];
    if (!start || !content.encounters[b.boss]) continue;
    const geloest = `${b.boss}_geloest`;
    // Abschnitt 1 meldet keinen Erfolg mehr (Abschnitt 2 von 3 beim Blütenmund ebenso)
    content.encounters[b.boss].win_text = ABSCHNITT_SIEG;
    const kampf = start.choices.find((c) => c.next === `${b.akte}_kampf`);
    if (!kampf) continue;
    const ziele = [];
    for (let n = b.phasen; n >= 2; n--) {
      const enc = `${b.boss}_phase${n}`;
      if (!content.encounters[enc]) continue;
      const node = `${b.akte}_kampf${n}`;
      d.nodes[node] = { ...d.nodes[`${b.akte}_kampf`], combat: enc, encounter: undefined };
      ziele.push({ node, requires_flags: [b.ventil, `${b.boss}_phase${n - 1}_done`] });
    }
    d.nodes[`${b.akte}_warm`] = { text: ABSCHNITT_WARM, choices: [{ text: 'Für jetzt genug.' }] };
    ziele.push({ node: `${b.akte}_warm`, requires_flags: [`${b.boss}_phase1_done`] }, { node: `${b.akte}_kampf` });
    kampf.next = ziele;
    kampf.hide_if_flags = [...new Set([...(kampf.hide_if_flags ?? []), geloest, `${b.akte}_geloest`])];
    // Codex OD (OA S6 Rest): Akte, Ort und Ablauf-Tafel teilen einen Abschluss. Nach dem Sieg kein Frieden mehr,
    // der friedliche Weg löst auch den Ort, und das Anerkennen an der Tafel schließt die Akte.
    const frieden = start.choices.find((c) => c.next === `${b.akte}_frieden`);
    if (frieden) frieden.hide_if_flags = [...new Set([...(frieden.hide_if_flags ?? []), geloest, `${b.akte}_geloest`])];
    const frNode = d.nodes[`${b.akte}_frieden`];
    if (frNode) frNode.sets_flags = [...new Set([...(frNode.sets_flags ?? []), geloest])];
    const sieg = start.choices.find((c) => c.next === `${b.akte}_sieg`);
    if (sieg) sieg.hide_if_flags = [...new Set([...(sieg.hide_if_flags ?? []), `${b.akte}_geloest`])];
    const tafel = b.akte.replace(/^bha_/, 'bho_');
    const fertig = content.dialogues[`${tafel}_ablauf`]?.nodes?.[`${tafel}_ablauf_fertig`];
    if (fertig) fertig.sets_flags = [...new Set([...(fertig.sets_flags ?? []), `${b.akte}_geloest`])];
  }
}
