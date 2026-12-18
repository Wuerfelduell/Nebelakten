import { NIGHT_FLAG } from '../core/Clock.js';
/**
 * Seb 2026-11-27: „Die Kapitel-4-Akte als große Nebenquest wieder einbauen.“
 *
 * Nebenakte „Die Stadt ohne Unterschrift“ (Codex CC/CF, 5 Akte mit je 4 Fährten, Bürgen und Abgleich, 4 Enden). Die Rohpakete bereitet
 * nebenakteCw.js vor; hier wird sie an die Hauptstory „Die Ernte der Gefallenen“ (calderwickStory.js) angeschlossen, ohne ihr zu
 * widersprechen:
 *
 * - Ida verschwindet ein zweites Mal. Erst wenn du sie aus der Kiste in der Sortiergrube geholt hast (`k4s_ida`), deckt Noel eines
 *   Morgens wieder zwei Teller: Ida wollte mit dem Pendelzug fort und kam am Bahnhof nie an, und Mietvertrag, Lohnbuch und
 *   Heiratsurkunde behaupten, es habe sie nie gegeben. Das ist nicht die Ernte (Starlings Geschäft), sondern Wetherbys eigenes Werk:
 *   die Sammelurkunde. Noel startet die Akte (`cwa_akte_offen`, Auftrag `cwa_akt1`); Klammer erklärt den Unterschied.
 * - Solange Ida gefangen ist (`cwa_ida_fort`), fehlt sie in der Küche; sie steht hinter Glas in Sortierhalle bzw. Archivsaal, bis Akt IV
 *   sie befreit (`cwa_ida_frei`).
 * - Wetherby bleibt nach seiner Niederlage als gefallener Engel in der Druckkammer sitzen: „Der Engel ist besiegt, der Direktor nicht.“
 *   (Akt III der Akte zeigt, dass ihn nur noch sein Titel zusammenhält.) So bleibt das Verhör in Akt V möglich, egal in welcher
 *   Reihenfolge man Hauptstory und Nebenakte spielt.
 * - Folgen der vier Enden: Ida, Noel, Klammer und Wetherby sprechen danach darüber, Calderwick redet (Gerede), dazu wie bisher
 *   Epiloge, „Calderwicker Anzeiger“ und die Reaktionen in Briarholt (k5-Pakete, `cwa_end_*`).
 * Koop: alles hängt an gemeinsamen Flags, jede Zeile funktioniert mit einem oder zwei Spielern.
 */
import { AKTE_OFFEN } from './nebenakteCw.js';
import { K4S_WETHERBY } from './calderwickStory.js';

export const IDA_FORT = 'cwa_ida_fort';
/** Codex OD S7: Noel merkt Idas zweites Verschwinden erst beim nächsten Besuch (gesetzt beim Kartenwechsel nach seinem Dank). */
export const NACHBESUCH = 'cwa_noel_nachbesuch';
const NOEL_GRUSS_DAHEIM = 'Noel rührt im großen Topf und summt dabei. Ida sitzt am Tisch hinter ihm, eine Decke um die Schultern. „Setz dich. Heute gibt es zwei Teller, und beide werden leer.“';
const NOEL_GRUSS_FORT = 'Noel steht am Herd und rührt nicht. Auf dem Tisch stehen zwei Teller, einer ist unberührt. „Setz dich“, sagt er, ohne aufzusehen.';
export const ENDEN = ['widerspruch', 'amtsinhaber', 'buecher', 'ordnung'];

const START_TEXT = 'Noel hat zwei Teller gedeckt. Der zweite ist voll und kalt.\n\n„Sie wollte nur weg“, sagt er. „Nach der Kiste. Mit dem Pendelzug nach Dunscar, heute früh. Sie ist am Bahnhof nie angekommen.“ Er schiebt dir drei Papiere hin: Mietvertrag, Lohnbuch, Heiratsurkunde. Auf allen dreien ist eine Zeile leer, als hätte es dort nie einen Namen gegeben.\n\n„Das Archiv sagt, ich war nie verheiratet. Ich habe trotzdem für zwei gekocht.“ Er sieht auf den Teller. „Klammer kennt sie länger als ich. Frag Klammer.“';
const KLAMMER_TEXT = 'Klammer legt die drei Papiere nebeneinander und fährt mit dem Daumen über die leeren Zeilen.\n\n„Das war nicht die Ernte“, sagt sie. „Die Ernte stempelt Kisten. Das hier stempelt Menschen weg. Wetherby macht beides, aber nur eins davon für Starling. Das andere ist sein eigenes Werk: eine Sammelurkunde. Eine einzige Unterschrift für die ganze Stadt, und wer sich nicht fügt, fällt aus den Büchern.“\n\nSie öffnet die Werkstatt ganz. „Ida hat Korrekturfahnen für das Archiv gesetzt. Sie hat den Fehler gefunden. Darum ist sie weg. Vier Fährten fürs Erste: der Bahnhof, Noels Küche, die Leerfracht am Röhrenhof und die Alte Setzerei.“';
const IDA_GEFANGEN = '„Nicht so laut.“ Ida steht hinter beschlagenem Glas, die Hände voller Druckerschwärze. „Er braucht mich, solange der Satz nicht fertig ist. Sag Klammer, ich setze langsam. Und sag Noel, er soll nicht für zwei kochen. Er tut es trotzdem, ich weiß.“';

/** Danach: je Ende ein Satz von Ida, Noel, Klammer und Wetherby. */
const NACHHER = {
  widerspruch: {
    ida: '„Ich stehe wieder in drei Büchern, und in keinem gleich. Das gefällt mir. Gleich war das Problem.“',
    noel: '„Zwei Teller. Und zum ersten Mal isst jemand vom zweiten.“ Er lacht, dann muss er sich setzen.',
    klammer: '„Die Stadt hat widersprochen. Laut, schief und jeder für sich. So klingt eine Stadt, die lebt.“',
    wetherby: '„Festgesetzt, in meiner eigenen Druckkammer.“ Wetherby legt den Federhalter weg, als wäre er schwer. „Jemand hat für mich gebürgt. Ich weiß nicht, ob ich ihm das verzeihe.“',
    gerede: ['Auf dem Markt hängen drei Fassungen derselben Geschichte. Keine stimmt ganz. Darum glaubt man allen dreien.', 'Wetherby sitzt unten in der Druckkammer fest. Die Presse steht. Man hört ihn manchmal Namen aufsagen, einen nach dem anderen.'],
  },
  amtsinhaber: {
    ida: '„Direktor.“ Ida sagt das Wort, als korrigiere sie einen Satzfehler. „Ich unterschreibe dir nichts. Aber ich lese alles, was du unterschreibst.“',
    noel: '„Du sitzt jetzt oben im Archiv. Komm trotzdem zum Essen. Wer dort oben nicht mehr isst, wird wie er.“',
    klammer: '„Du hast seinen Stuhl. Nicht seine Ausrede.“ Klammer legt dir eine Liste einzelner Fragen hin, jede auf einem eigenen Blatt.',
    wetherby: '„Du trägst jetzt meinen Titel“, sagt Wetherby. „Mich hält nur noch, was ich oben war. Es ist erstaunlich wenig.“',
    gerede: ['Neuer Direktor im Kronenarchiv. Einer von oben, sagen sie. Hoffentlich bleibt er lieber schwer als ordentlich.', 'Seit der neue Amtsinhaber da ist, kommt jeder Bescheid mit einer leeren Zeile für den Widerspruch.'],
  },
  buecher: {
    ida: '„Die Liste ist leer. Nicht gelöscht. Leer.“ Ida streicht über das Papier. „Alle sind gefahren. Ich bleibe, bis die letzte Küche ausgekühlt ist.“',
    noel: '„Die Witwenterrasse ist still. Ich koche trotzdem. Irgendwer fällt immer von oben, und der hat dann Hunger.“',
    klammer: '„Die zweite Werkstatt am Ausweichbahnhof läuft. Die hier bleibt deine. Einer muss ja hierbleiben und schwer werden.“',
    wetherby: '„Die Presse steht still“, sagt Wetherby. „Und die Stadt läuft mir davon, Haushalt für Haushalt. Ordentlicher wäre es gewesen, sie zu behalten.“',
    gerede: ['Halbe Witwenterrasse leer. Die Leute sind mit der Frachtbahn fort, mit Namen auf dem Fahrschein. Jeder mit seinem eigenen.', 'Die große Presse unter dem Archiv steht. Zum ersten Mal seit Jahren kann man oben im Lesesaal schlafen.'],
  },
  ordnung: {
    ida: 'Ida sieht dich an und sagt nichts. Unter der Sammelurkunde ist ihre Zeile leer, und sie wird es bleiben.',
    noel: 'Noel deckt zwei Teller. „Für den Adressaten Calderwick“, sagt er tonlos, und schöpft zweimal.',
    klammer: '„Ordentlich“, sagt Klammer. „Jede Tür hat ein Schild. Hinter keiner wohnt mehr jemand Bestimmtes.“',
    wetherby: '„Ich danke dir“, sagt Wetherby, „im Namen der Bürgerschaft.“ Er lächelt. Es ist das erste Mal, dass er dabei nicht allein klingt.',
    gerede: ['Alle Post kommt jetzt an. An die Bürgerschaft Calderwick. Keiner weiß mehr, wer sie aufmachen darf.', 'Wenn man im Nullfundament ruft, antwortet die ganze Stadt. Mit einer Stimme. Ich geh da nicht mehr runter.'],
  },
};

const WETHERBY_OHNE_BUERGE = '„Festgesetzt, in meiner eigenen Druckkammer.“ Wetherby legt den Federhalter weg, als wäre er schwer. „Niemand hat für mich gebürgt. Ordentlich. Ich hätte es auch nicht getan.“';

const hubOf = (content, npcId) => {
  const npc = content.npcs[npcId];
  const d = npc && content.dialogues[npc.dialogue];
  return d?.nodes?.hub ? d : null;
};
const vorne = (d, ...choices) => { d.nodes.hub.choices = [...choices, ...d.nodes.hub.choices]; };
const zurueck = [{ text: 'Noch eine Frage.', next: 'hub' }, { text: 'Danke.', next: 'abschied' }];
const nachherChoices = () => ENDEN.map((e) => ({ text: 'Wie geht es jetzt weiter?', next: `cwa_nachher_${e}`, requires_flags: [`cwa_end_${e}`] }));
const nachherNodes = (wer, choices = zurueck) => Object.fromEntries(ENDEN.map((e) => [`cwa_nachher_${e}`, { text: NACHHER[e][wer], choices }]));

/** Alle Stellen, die Ida befreien, holen sie auch in die Küche zurück. */
function idaZurueck(content) {
  const fix = (eff) => { if (eff?.sets_flags?.includes('cwa_ida_frei')) eff.clears_flags = [...new Set([...(eff.clears_flags ?? []), IDA_FORT])]; };
  for (const d of Object.values(content.dialogues)) for (const n of Object.values(d.nodes ?? {})) fix(n);
  for (const m of Object.values(content.maps)) for (const i of m.interactables ?? []) fix(i.effects);
  for (const q of Object.values(content.quests)) fix(q.reward);
  for (const e of Object.values(content.endings ?? {})) fix(e);
}

export const AKTE_ORT_SCHON = 'Hier hast du schon eingegriffen, als du durch den Ort kamst. Der Bereich ist still, das Herkunftssiegel liegt unversehrt an der Seite.';

export function applyCalderwickAkte(content) {
  if (!content.quests.cwa_akt1) return content;

  // Codex OD NS8: Aktenzugang und Ortszugang zu denselben drei Bossen kannten den friedlichen Abschluss des anderen nicht.
  // Ein Eingriff gilt jetzt für beide Zugänge.
  for (const n of ['bleisammler', 'blinder_zusteller', 'nullfundament']) {
    const akte = content.dialogues[`cwa_${n}_dialog`];
    const ort = content.dialogues[`vg_cw_boss_${n}_dialog`];
    if (!akte?.nodes?.[`cwa_${n}_friedlich`] || !ort) continue;
    const geloest = `vg_cw_boss_${n}_geloest`;
    const fr = akte.nodes[`cwa_${n}_friedlich`];
    fr.sets_flags = [...new Set([...(fr.sets_flags ?? []), geloest])];
    akte.nodes[`cwa_${n}_ort_schon`] = { ...fr, text: AKTE_ORT_SCHON, sets_flags: [...new Set([...(fr.sets_flags ?? []).filter((f) => f !== `cwa_${n}_friedlich`)])] };
    const start = Array.isArray(akte.start) ? akte.start : [{ node: akte.start }];
    // nach „schon quittiert“ und „Kampf gewonnen“, vor den Zwischenständen
    const i = start.findIndex((v) => (v.requires_flags ?? []).some((f) => f.startsWith('won_')));
    start.splice(i + 1, 0, { node: `cwa_${n}_ort_schon`, requires_flags: [geloest] });
    akte.start = start;
  }

  // Start bei Noel: Ida ist wieder weg
  const noel = hubOf(content, 'cw_noel_bellcross');
  if (noel) {
    // Codex OA S7: erst nach Noels Dank und nicht im selben Atemzug (Ruths erstes Gespräch liegt dazwischen), sonst zahlte er
    // für eine Ida, die laut Akte schon wieder verschwunden war
    // Codex OD S7: … und erst beim nächsten Besuch. Eben stand Ida noch neben ihm. NACHBESUCH setzt der Kartenwechsel (content.kartenwechsel).
    vorne(noel, { text: 'Wo ist Ida?', next: 'cwa_neben_start', requires_flags: ['k4s_noel_dank', 'k4s_malliver', NACHBESUCH], hide_if_flags: [AKTE_OFFEN] });
    content.kartenwechsel = [...(content.kartenwechsel ?? []), { wenn: { requires_flags: ['k4s_noel_dank'] }, sets_flags: ['cwa_noel_nachbesuch'] }];
    // Gruß je nach Anwesenheit: Ist Ida daheim, fragt Noel nicht mehr nach seiner Frau.
    const g = noel.nodes.gruss_niedrig;
    if (g) {
      noel.nodes.cwa_gruss_daheim = { ...g, text: NOEL_GRUSS_DAHEIM };
      noel.nodes.cwa_gruss_fort = { ...g, text: NOEL_GRUSS_FORT };
      const st = Array.isArray(noel.start) ? noel.start : [{ node: noel.start }];
      noel.start = [{ node: 'cwa_gruss_fort', requires_flags: [IDA_FORT] }, { node: 'cwa_gruss_daheim', requires_flags: ['k4s_noel_dank'] }, ...st];
    }
    noel.nodes.cwa_neben_start = { text: START_TEXT, scene: 'cw_zwei_teller', sets_flags: [AKTE_OFFEN, IDA_FORT], start_quests: ['cwa_akt1'],
      choices: [{ text: 'Ich finde sie. Noch einmal.', next: 'hub' }] };
    noel.nodes.hub.choices.push(...nachherChoices());
    Object.assign(noel.nodes, nachherNodes('noel'));
  }
  // Klammer: Ernte und Sammelurkunde sind zwei verschiedene Dinge
  const klammer = hubOf(content, 'cw_crayford');
  if (klammer) {
    vorne(klammer, { text: 'Ida ist wieder verschwunden.', next: 'cwa_neben_klammer', requires_flags: [AKTE_OFFEN], hide_if_flags: ['cwa_neben_klammer'] });
    klammer.nodes.cwa_neben_klammer = { text: KLAMMER_TEXT, sets_flags: ['cwa_neben_klammer'], choices: [{ text: 'Dann fangen wir an.', next: 'hub' }] };
    klammer.nodes.hub.choices.push(...nachherChoices());
    Object.assign(klammer.nodes, nachherNodes('klammer'));
  }

  // Ida: in der Küche erst wieder, wenn sie frei ist; solange sie gefangen ist, ein eigener Gruß hinter Glas
  const kueche = content.maps.cw_kueche;
  for (const n of kueche?.npcs ?? []) if (n.id === 'cw_ida_bellcross' && !n.visible_if?.requires_flags?.some((f) => f.startsWith('cwa_'))) {
    n.visible_if = { ...(n.visible_if ?? {}), hide_if_flags: [...new Set([...(n.visible_if?.hide_if_flags ?? []), IDA_FORT])] };
  }
  const ida = content.dialogues[content.npcs.cw_ida_bellcross?.dialogue];
  if (ida?.nodes?.start) {
    ida.start = [{ node: 'cwa_gefangen', requires_flags: [IDA_FORT] }, { node: typeof ida.start === 'string' ? ida.start : 'start' }];
    ida.nodes.cwa_gefangen = { text: IDA_GEFANGEN, choices: [{ text: 'Halt durch.' }] };
    const folge = content.dialogues.bj_cw_ida_bellcross?.nodes?.cwa_folge_cw_ida_bellcross;
    const extra = [];
    if (folge) {
      ida.nodes.cwa_folge_cw_ida_bellcross = { ...folge, choices: [{ text: 'Noch etwas.', next: 'start' }] };
      extra.push({ text: 'Den öffentlich verratenen Kontakt persönlich wieder sichern.', next: 'cwa_folge_cw_ida_bellcross', requires_flags: ['cwa_akt4_done', 'cwa_verraten_cw_ida_bellcross'], hide_if_flags: ['cwa_folge_cw_ida_bellcross_gesichert'] });
    }
    Object.assign(ida.nodes, nachherNodes('ida', [{ text: 'Noch etwas.', next: 'start' }]));
    const ende = ida.nodes.start.choices.filter((c) => !c.next);
    ida.nodes.start.choices = [...ida.nodes.start.choices.filter((c) => c.next), ...extra, ...nachherChoices(), ...ende];
  }
  idaZurueck(content);

  // Wetherby: nach seiner Niederlage bleibt er in der Druckkammer (Titel statt Engel); Villa wie bisher
  for (const n of content.maps.cw_druckkammer?.npcs ?? []) if (n.id === 'cw_wetherby' && n.visible_if?.hide_if_flags) {
    n.visible_if.hide_if_flags = n.visible_if.hide_if_flags.filter((f) => f !== `won_${K4S_WETHERBY}`);
    if (!n.visible_if.hide_if_flags.length) delete n.visible_if.hide_if_flags;
  }
  // Codex OD NL1: Während Akt III steht Wetherby in der Villa, nicht zugleich in der Druckkammer
  const dk = content.maps.cw_druckkammer;
  const basis = dk?.npcs.find((n) => n.id === 'cw_wetherby' && (n.visible_if?.requires_flags ?? []).includes('k4_arrived'));
  if (basis && content.maps.cw_villa?.npcs.some((n) => n.id === 'cw_wetherby')) {
    basis.visible_if = { ...basis.visible_if, hide_if_flags: [...new Set([...(basis.visible_if.hide_if_flags ?? []), 'cwa_akt2_done'])] };
    dk.npcs.push({ ...basis, visible_if: { requires_flags: ['k4_arrived', 'won_k4s_wetherby'] } });
    dk.npcs.push({ ...basis, visible_if: { requires_flags: ['k4_arrived', 'cwa_akt4_done'] } });
  }
  // Hesk trägt tagsüber am Röhrenhof und sitzt nachts am Gleisfuß; Bexley ist tagsüber im Archivsaal, nachts im eigenen Haus
  const tagNacht = (id, tagMap, nachtMap) => {
    for (const n of content.maps[tagMap]?.npcs ?? []) if (n.id === id) n.visible_if = { ...n.visible_if, hide_if_flags: [...new Set([...(n.visible_if?.hide_if_flags ?? []), NIGHT_FLAG])] };
    for (const n of content.maps[nachtMap]?.npcs ?? []) if (n.id === id) n.visible_if = { ...n.visible_if, requires_flags: [...new Set([...(n.visible_if?.requires_flags ?? []), NIGHT_FLAG])] };
  };
  tagNacht('cw_hesk', 'cw_roehrenhof', 'cw_gleisfuss');
  // Bexley: ab dem Sturz tagsüber im Archivsaal (Hauptstory-Ort), nachts als Hauswart in der Witwenterrasse
  for (const n of content.maps.cw_archivsaal?.npcs ?? []) if (n.id === 'cw_bexley') n.visible_if = { ...n.visible_if, hide_if_flags: [...new Set([...(n.visible_if?.hide_if_flags ?? []), NIGHT_FLAG])] };
  for (const n of content.maps.cw_witwenterrasse?.npcs ?? []) if (n.id === 'cw_bexley' && content.maps.cw_archivsaal?.npcs.some((x) => x.id === 'cw_bexley')) {
    n.visible_if = { ...n.visible_if, requires_flags: [...new Set([...(n.visible_if?.requires_flags ?? []), NIGHT_FLAG])] };
    break;
  }

  const wetherby = hubOf(content, 'cw_wetherby');
  if (wetherby) {
    // Codex OD L6: nach der Amtsübernahme ist er nicht mehr Direktor, die Titel-Antwort entfällt
    const nach = nachherChoices().map((c) => (c.next === 'cwa_nachher_widerspruch'
      ? { ...c, next: [{ node: 'cwa_nachher_widerspruch', requires_flags: ['cwa_wetherby_buerge'] }, { node: 'cwa_nachher_widerspruch_ohne' }] } : c));
    wetherby.nodes.hub.choices.splice(1, 0, { text: 'Bist du noch hier?', next: 'cwa_wetherby_titel', requires_flags: [`won_${K4S_WETHERBY}`], hide_if_flags: ['cwa_end_amtsinhaber'] }, ...nach);
    wetherby.nodes.cwa_wetherby_titel = { text: 'Wetherby sortiert einen Stapel, den du ihm vor die Füße geschlagen hast. „Der Engel ist besiegt“, sagt er. „Der Direktor nicht. Ein Amt fällt nicht, nur weil sein Inhaber verliert. Frag deine Buchbinderin, was mich noch zusammenhält. Sie wird es dir nicht gern erklären.“', choices: zurueck };
    Object.assign(wetherby.nodes, nachherNodes('wetherby'));
    // Codex OD NS9: ohne Bürgschaft (Aussage vertraulich, Zustimmungen ausgelassen) hat niemand für ihn gebürgt
    wetherby.nodes.cwa_nachher_widerspruch_ohne = { text: WETHERBY_OHNE_BUERGE, choices: zurueck };
  }

  // Briarholts Briefe zu den Enden (k5_akte) bieten eine eigene Reise nach Briarholt an. Die gehört der Hauptstory (Linie nach unten):
  // erst nach dem Kapitelende, sonst würde die Nebenakte Kapitel 4 überspringen. Die warmen Sendungen zum Lesen bleiben sofort.
  for (const i of content.maps.cw_buchbinderei?.interactables ?? []) if (/^bha_anreise_\w+_brief$/.test(i.id)) {
    i.visible_if = { ...(i.visible_if ?? {}), requires_flags: [...new Set([...(i.visible_if?.requires_flags ?? []), 'kapitel4_done'])] };
  }
  // Prüfung K4–K7 (16.12.): Derselbe Brief lag ab dem K3-Ende auch im Speisewagen in Dunscar (Pendelzug) und schickte einen an
  // Kapitel 4 vorbei nach Briarholt. Dort gibt es ihn erst nach dem Kapitelende, wie in der Buchbinderei.
  for (const i of content.maps.ds_speisewagen?.interactables ?? []) if (i.id === 'bha_anreise_dunscar_brief') {
    const hide = (i.visible_if?.hide_if_flags ?? []).filter((f) => f !== 'kapitel4_done');
    i.visible_if = { ...(i.visible_if ?? {}), requires_flags: [...new Set([...(i.visible_if?.requires_flags ?? []), 'kapitel4_done'])], hide_if_flags: hide };
  }

  // Das Finale der Nebenakte verschwand mit dem Ende von Kapitel 4 (alte Hauptakte). Wer Wetherby zuerst stellte, konnte die Akte
  // nie abschließen; cwa_akt5 und Frosts Paketbrief in Briarholt (cwa_end_*) hingen dann für immer (tools/k456/durchspiel.mjs).
  for (const n of Object.values(content.dialogues.cwa_finale?.nodes ?? {})) for (const ch of n.choices ?? []) {
    if (!ch.hide_if_flags?.includes('kapitel4_done')) continue;
    ch.hide_if_flags = ch.hide_if_flags.filter((f) => f !== 'kapitel4_done');
    if (!ch.hide_if_flags.length) delete ch.hide_if_flags;
  }

  // Calderwick redet über das Ende
  const gossip = content.gossip?.calderwick;
  if (gossip) for (const map of Object.keys(gossip)) gossip[map] = [...gossip[map], ...ENDEN.flatMap((e) => NACHHER[e].gerede.map((text) => ({ text, requires_flags: [`cwa_end_${e}`] }))),
    { text: 'Noel Bellcross deckt wieder zwei Teller. Seine Frau ist zum zweiten Mal weg, und diesmal sagen die Bücher, es hätte sie nie gegeben.', requires_flags: [AKTE_OFFEN], hide_if_flags: ['cwa_ida_frei'] }];

  // Fallakte im Notizbuch: „Die Stadt ohne Unterschrift“ als Nebenakte
  const fall = content.cases?.find((c) => c.id === 'cwa_kapitel4');
  if (fall) fall.title = 'Nebenakte: Die Stadt ohne Unterschrift';
  return content;
}
