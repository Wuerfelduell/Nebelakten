// Erfolge (Seb 2026-11-29): 44 Erfolge in sechs Gruppen (Runde 2, 04.12.2026: 67), alle im heutigen Spiel erreichbar.
// Löst die alte „Akte des Ermittlers“ (Codex DL, 80 Vermerke, viele davon ohne System) ab; Ids, die es dort schon gab,
// bleiben gleich, damit bereits freigeschaltete Vermerke weiter gelten.
//
// Steam: jede Zeile trägt `steam` (API-Name, nur A–Z, 0–9, _). Die Reihenfolge ist die Atlas-Reihenfolge
// (public/sprites/ui/erfolge2_icons*.png, Skript tools/art/claude_code/icons_erfolge.py) und darf nur hinten wachsen,
// sonst verschieben sich Icons. Ids und API-Namen nie umbenennen, sonst verlieren Spieler ihren Fortschritt.
//
// Geheim (Seb 04.12.2026): `versteckt: true` zeigt Name und Text erst nach dem Freischalten („Geheimer Erfolg“).
// Alles, was Story, Bosse, Kapitelenden, Orte ab Kapitel 4 oder Sequenz 4 und tiefer verrät, ist versteckt. Im Zweifel geheim.
//
// Bedingungen: `flags` (alle gesetzt) oder `zaehler: { id, min }` (Zähler in core/Erfolge.js).

const t = (de, en) => ({ de, en });

export const ERFOLG_GRUPPEN = [
  { id: 'story', name: t('Geschichte', 'Story') },
  { id: 'sequenzen', name: t('Sequenzen', 'Sequences') },
  { id: 'pfade', name: t('Pfade', 'Pathways') },
  { id: 'welt', name: t('Nebenaufgaben und Welt', 'Side tasks and world') },
  { id: 'koop', name: t('Koop', 'Co-op') },
  { id: 'geheim', name: t('Geheim', 'Secret') },
];

const SEQ_NAMEN = {
  8: t('Erster Schluck', 'First Sip'), 7: t('Zweite Stufe', 'Second Step'), 6: t('Dritte Stufe', 'Third Step'), 5: t('Halbe Leiter', 'Halfway Up'),
  4: t('Halbgott', 'Demigod'), 3: t('Heiliger', 'Saint'), 2: t('Engel', 'Angel'), 1: t('König der Engel', 'King of Angels'),
};

export const ERFOLGE = [
  // --- Geschichte ---------------------------------------------------------------------------------------------
  { id: 'erf_fall_1', gruppe: 'story', name: t('Erste Ablage', 'First filing'), text: t('Schließe den ersten Fall in Kettlegate.', 'Close the first case in Kettlegate.'), flags: ['case_01_closed'] },
  { id: 'erf_fall_9', gruppe: 'story', name: t('Akte Kettlegate', 'Kettlegate file'), text: t('Schließe alle neun Fälle in Kettlegate.', 'Close all nine cases in Kettlegate.'), flags: ['case_09_closed'] },
  { id: 'erf_kapitel_2', gruppe: 'story', versteckt: true, name: t('Akte Wexmoor', 'Wexmoor file'), text: t('Beende das Kapitel in Wexmoor.', 'Finish the Wexmoor chapter.'), flags: ['kapitel2_done'] },
  { id: 'erf_kapitel_3', gruppe: 'story', versteckt: true, name: t('Akte Dunscar', 'Dunscar file'), text: t('Beende das Kapitel in Dunscar.', 'Finish the Dunscar chapter.'), flags: ['kapitel3_done'] },
  { id: 'erf_kapitel_4', gruppe: 'story', versteckt: true, name: t('Akte Calderwick', 'Calderwick file'), text: t('Beende das Kapitel in Calderwick.', 'Finish the Calderwick chapter.'), flags: ['kapitel4_done'] },
  { id: 'erf_kapitel_5', gruppe: 'story', versteckt: true, name: t('Akte Briarholt', 'Briarholt file'), text: t('Beende das Kapitel in Briarholt.', 'Finish the Briarholt chapter.'), flags: ['kapitel5_done'] },
  { id: 'erf_thron', gruppe: 'story', versteckt: true, name: t('Der zweite Aufstieg', 'The Second Ascent'), text: t('Erreiche den Thron am Ende des zweiten Aufstiegs.', 'Reach the throne at the end of the second ascent.'), flags: ['kapitel6_done'] },
  { id: 'erf_varrowmouth', gruppe: 'story', versteckt: true, name: t('Akte Varrowmouth', 'Varrowmouth file'), text: t('Beende das Kapitel in Varrowmouth.', 'Finish the Varrowmouth chapter.'), flags: ['kapitel7_done'] },
  { id: 'erf_vier_enden', gruppe: 'story', name: t('Vier Ausfertigungen', 'Four copies'), text: t('Sieh alle vier Enden eines Kapitels, über alle Spielstände hinweg.', 'See all four endings of one chapter, across all save slots.'), zaehler: { id: 'enden_eines_kapitels', min: 4 } },
  { id: 'erf_irrtum_berichtigt', gruppe: 'story', versteckt: true, name: t('Berichtigter Vermerk', 'Corrected entry'), text: t('Lag in Fall 7 falsch und bring in Fall 8 die Richtige hinter Gitter.', 'Get case 7 wrong, then put the right person behind bars in case 8.'), flags: ['c7_wrong', 'case_08_closed', 'wren_arrested'] },
  { id: 'erf_grauspaeher_sieg', gruppe: 'story', versteckt: true, name: t('Grauer Abschluss', 'Grey conclusion'), text: t('Besiege die Grauspäher in Wexmoor.', 'Defeat the Grey Scouts in Wexmoor.'), flags: ['k2_grauspaeher_besiegt'] },

  // --- Sequenzen ----------------------------------------------------------------------------------------------
  ...[8, 7, 6, 5, 4, 3, 2, 1].map((n) => ({
    id: `erf_sequenz_${n}`, gruppe: 'sequenzen', ...(n <= 4 ? { versteckt: true } : {}), name: SEQ_NAMEN[n],
    text: t(`Erreiche Sequenz ${n}.`, `Reach Sequence ${n}.`), zaehler: { id: `sequenz_${n}`, min: 1 },
  })),
  { id: 'erf_kreaturform', gruppe: 'sequenzen', versteckt: true, name: t('Abweichende Gestalt', 'Deviant form'), text: t('Nimm zum ersten Mal deine mythische Gestalt an.', 'Take on your mythic form for the first time.'), zaehler: { id: 'kreaturform', min: 1 } },

  // --- Pfade --------------------------------------------------------------------------------------------------
  { id: 'erf_pfadwechsel', gruppe: 'pfade', versteckt: true, name: t('Über den Zaun', 'Over the Fence'), text: t('Wechsle auf Sequenz 4 zum Nachbarpfad.', 'Switch to the neighbouring pathway at Sequence 4.'), zaehler: { id: 'pfadwechsel', min: 1 } },
  { id: 'erf_pruefstein', gruppe: 'pfade', versteckt: true, name: t('Gegen den eigenen Stein', 'Against Your Own Stone'), text: t('Besiege den Prüfstein deines Pfads dreimal.', 'Beat your pathway\'s touchstone three times.'), zaehler: { id: 'pruefstein', min: 3 } },
  { id: 'erf_glaeubige', gruppe: 'pfade', versteckt: true, name: t('Erste Gemeinde', 'First Congregation'), text: t('Hilf drei Betenden, bis sie an dich glauben.', 'Help three people who pray to you until they believe in you.'), zaehler: { id: 'glaeubige', min: 3 } },
  { id: 'erf_heimkehr', gruppe: 'pfade', versteckt: true, name: t('Mit anderem Gesicht zurück', 'Back With Another Face'), text: t('Kehre als Heiliger nach Kettlegate zurück.', 'Return to Kettlegate as a Saint.'), zaehler: { id: 'heimkehr', min: 1 } },
  { id: 'erf_drei_pfade', gruppe: 'pfade', name: t('Drei Handschriften', 'Three handwritings'), text: t('Spiele drei verschiedene Pfade, über alle Spielstände hinweg.', 'Play three different pathways, across all save slots.'), zaehler: { id: 'pfade_profil', min: 3 } },
  { id: 'erf_zehn_pfade', gruppe: 'pfade', versteckt: true, name: t('Zehn Handschriften', 'Ten handwritings'), text: t('Spiele alle zehn Pfade, über alle Spielstände hinweg.', 'Play all ten pathways, across all save slots.'), zaehler: { id: 'pfade_profil', min: 10 } },

  // --- Nebenaufgaben und Welt ---------------------------------------------------------------------------------
  { id: 'erf_nba_kettlegate', gruppe: 'welt', name: t('Kettlegater Kleinkram', 'Kettlegate Odd Jobs'), text: t('Erledige alle vier Nebenaufgaben in Kettlegate.', 'Finish all four side tasks in Kettlegate.'), zaehler: { id: 'nba_kg', min: 4 } },
  { id: 'erf_nba_wexmoor', gruppe: 'welt', name: t('Wexmoorer Gefälligkeiten', 'Wexmoor Favours'), text: t('Erledige alle vier Nebenaufgaben in Wexmoor.', 'Finish all four side tasks in Wexmoor.'), zaehler: { id: 'nba_wx', min: 4 } },
  { id: 'erf_nba_dunscar', gruppe: 'welt', name: t('Dunscarer Schichten', 'Dunscar Shifts'), text: t('Erledige alle vier Nebenaufgaben in Dunscar.', 'Finish all four side tasks in Dunscar.'), zaehler: { id: 'nba_ds', min: 4 } },
  { id: 'erf_nba_briarholt', gruppe: 'welt', versteckt: true, name: t('Briarholter Besorgungen', 'Briarholt Errands'), text: t('Erledige alle vier Nebenaufgaben in Briarholt.', 'Finish all four side tasks in Briarholt.'), zaehler: { id: 'nba_bh', min: 4 } },
  { id: 'erf_nachtzug', gruppe: 'welt', versteckt: true, name: t('Letzte Fahrt', 'Last Run'), text: t('Bring die Geschichte des Nachtzugs in Dunscar zu einem Ende.', 'Bring the story of the night train in Dunscar to an end.'), zaehler: { id: 'nachtzug', min: 1 } },
  { id: 'erf_zwei_zirkel', gruppe: 'welt', name: t('Doppelte Zugehörigkeit', 'Double membership'), text: t('Besuche die Treffen von zwei geheimen Zirkeln.', 'Attend the meetings of two secret circles.'), zaehler: { id: 'zwei_zirkel', min: 2 } },
  { id: 'erf_fuenf_freunde', gruppe: 'welt', name: t('Fünf gute Aussagen', 'Five good statements'), text: t('Sei mit fünf Personen gleichzeitig befreundet.', 'Be friends with five people at the same time.'), zaehler: { id: 'fuenf_freunde', min: 5 } },
  { id: 'erf_hundert_kaempfe', gruppe: 'welt', name: t('Hundert Gefechtsakten', 'A hundred battle files'), text: t('Gewinne hundert Kämpfe in einem Spielstand.', 'Win a hundred fights in one save.'), zaehler: { id: 'kaempfe', min: 100 } },
  { id: 'erf_benannte_gegner', gruppe: 'welt', name: t('Zehn bekannte Namen', 'Ten known names'), text: t('Besiege zehn benannte Gegner.', 'Defeat ten named enemies.'), zaehler: { id: 'benannte', min: 10 } },

  // --- Zu zweit -----------------------------------------------------------------------------------------------
  { id: 'erf_koop_pfade', gruppe: 'koop', koop: true, name: t('Zwei Wege mit Begleitung', 'Two paths with company'), text: t('Spielt zu zweit auf zwei verschiedenen Pfaden.', 'Play together on two different pathways.'), zaehler: { id: 'koop_pfade', min: 1 } },
  { id: 'erf_koop_kapitel_1', gruppe: 'koop', koop: true, name: t('Gemeinsame Akte', 'A Shared File'), text: t('Schließt zu zweit den letzten Fall in Kettlegate.', 'Close the last Kettlegate case together.'), zaehler: { id: 'koop_kapitel_1', min: 1 } },
  { id: 'erf_koop_kapitel_5', gruppe: 'koop', versteckt: true, koop: true, name: t('Gemeinsam bis Briarholt', 'Together to Briarholt'), text: t('Beendet zu zweit das Kapitel in Briarholt.', 'Finish the Briarholt chapter together.'), zaehler: { id: 'koop_kapitel_5', min: 1 } },
  { id: 'erf_koop_varrowmouth', gruppe: 'koop', versteckt: true, koop: true, name: t('Gemeinsam an der Mündung', 'Together at the Mouth'), text: t('Beendet zu zweit das Kapitel in Varrowmouth.', 'Finish the Varrowmouth chapter together.'), zaehler: { id: 'koop_kapitel_7', min: 1 } },
  { id: 'erf_online', gruppe: 'koop', koop: true, name: t('Über die Leitung', 'Down the Line'), text: t('Spielt online zu zweit.', 'Play together online.'), zaehler: { id: 'online', min: 1 } },

  // --- Geheim -------------------------------------------------------------------------------------------------
  { id: 'erf_zelle', gruppe: 'geheim', versteckt: true, name: t('Durch die Mauer', 'Through the Wall'), text: t('Brich aus der Zelle in Wexmoor aus.', 'Break out of the cell in Wexmoor.'), flags: ['k2_zelle_ausgebrochen'] },
  { id: 'erf_rivale_bund', gruppe: 'geheim', versteckt: true, name: t('Bündnis für immer', 'Alliance for good'), text: t('Schließe am Ende des Rivalen-Bogens ein Bündnis für immer.', 'Seal a lasting alliance at the end of the rival\'s arc.'), zaehler: { id: 'rivale_bund', min: 1 } },
  { id: 'erf_rivale_sieg', gruppe: 'geheim', versteckt: true, name: t('Letzte Abrechnung', 'Final Reckoning'), text: t('Besiege deinen Rivalen im Finale seines Bogens.', 'Defeat your rival in the finale of their arc.'), zaehler: { id: 'rivale_sieg', min: 1 } },
  { id: 'erf_nebelnacht', gruppe: 'geheim', versteckt: true, name: t('Im dicksten Nebel', 'In the Thickest Fog'), text: t('Gewinne fünf Kämpfe in Nebelnächten.', 'Win five fights during fog nights.'), zaehler: { id: 'nebelkaempfe', min: 5 } },
  // Starlings Bogen (Seb 2026-11-30): die fast unmöglichen Siege gegen Starling, eine Stufe über dir
  { id: 'erf_starling_k1', gruppe: 'geheim', versteckt: true, name: t('Eine Stufe zu hoch', 'One Step Too High'), text: t('Besiege Starling in der Sternwarte, obwohl er schon Halbgott ist.', 'Defeat Starling in the observatory, although he is already a demigod.'), flags: ['starling_k1_sieg'] },
  { id: 'erf_starling_k3', gruppe: 'geheim', versteckt: true, name: t('Der Fahrschein', 'The Ticket'), text: t('Besiege Starlings mythische Gestalt am Endbahnhof.', 'Defeat Starling\'s mythic form at the end station.'), flags: ['starling_k3_sieg'] },

  // --- Runde 2 (Seb 04.12.2026): 20 weitere Erfolge + „Würdig“. Viele für die EA-Strecke Kapitel 1–3; Story-Enden versteckt.
  { id: 'erf_lueckenlos', gruppe: 'story', name: t('Lückenlose Akte', 'Flawless File'), text: t('Schließe alle neun Fälle in Kettlegate mit dem besten Ende ab.', 'Close all nine Kettlegate cases with the best ending.'), zaehler: { id: 'kg_beste', min: 9 } },
  { id: 'erf_schwarzer_vermerk', gruppe: 'story', name: t('Schwarzer Vermerk', 'Black Mark'), text: t('Schließe einen Fall in Kettlegate so ab, dass es dich Ansehen kostet.', 'Close a Kettlegate case in a way that costs you reputation.'), zaehler: { id: 'kg_schwarz', min: 1 } },
  { id: 'erf_wx_akten', gruppe: 'welt', name: t('Wexmoorer Nebenakten', 'Wexmoor Side Files'), text: t('Schließe alle vier Nebenakten in Wexmoor ab.', 'Close all four side files in Wexmoor.'), zaehler: { id: 'wx_akten', min: 4 } },
  { id: 'erf_training', gruppe: 'welt', name: t('Bei Holt gelernt', 'Trained by Holt'), text: t('Schließe das Kampftraining ab.', 'Finish the combat training.'), flags: ['training_done'] },
  { id: 'erf_feldforscher', gruppe: 'welt', name: t('Feldforscher', 'Field Researcher'), text: t('Begegne 25 verschiedenen Gegnerarten.', 'Encounter 25 different kinds of enemies.'), zaehler: { id: 'bestiar_arten', min: 25 } },
  { id: 'erf_gruendlich', gruppe: 'welt', name: t('Gründlich erforscht', 'Thoroughly Studied'), text: t('Erforsche im Bestiarium bei zehn Gegnerarten die Schwächen.', 'Uncover the weaknesses of ten kinds of enemies in the bestiary.'), zaehler: { id: 'bestiar_erforscht', min: 10 } },
  { id: 'erf_lexikon', gruppe: 'welt', name: t('Nachschlagewerk', 'Reference Work'), text: t('Schalte 30 Einträge im Lexikon frei.', 'Unlock 30 lexicon entries.'), zaehler: { id: 'lexikon', min: 30 } },
  { id: 'erf_volle_kasse', gruppe: 'welt', name: t('Volle Kasse', 'Full Coffers'), text: t('Besitze 2000 Schilling auf einmal.', 'Hold 2000 shillings at once.'), zaehler: { id: 'geld', min: 2000 } },
  { id: 'erf_tiergefaehrte', gruppe: 'welt', name: t('Treuer Begleiter', 'Loyal Companion'), text: t('Nimm einen Tiergefährten bei dir auf.', 'Take in an animal companion.'), zaehler: { id: 'tiere', min: 1 } },
  { id: 'erf_gegen_den_strich', gruppe: 'welt', name: t('Gegen den Strich', 'Against the Grain'), text: t('Schließe alle Fälle in Kettlegate auf Schwer oder Albtraum ab.', 'Close all Kettlegate cases on Hard or Nightmare.'), zaehler: { id: 'kg_schwer', min: 1 } },
  { id: 'erf_koop_dunscar', gruppe: 'koop', koop: true, versteckt: true, name: t('Gemeinsam bis Dunscar', 'Together to Dunscar'), text: t('Beendet zu zweit das Kapitel in Dunscar.', 'Finish the Dunscar chapter together.'), zaehler: { id: 'koop_kapitel_3', min: 1 } },
  { id: 'erf_ende_vor_gericht', gruppe: 'story', versteckt: true, name: t('Vor Gericht', 'Before the court'), text: t('Beende das Kapitel in Wexmoor mit dem Ende „Vor Gericht“.', 'Finish the Wexmoor chapter with the ending “Before the court”.'), zaehler: { id: 'ende_k2_rein', min: 1 } },
  { id: 'erf_zunder_frei', gruppe: 'story', versteckt: true, name: t('Aufgesperrt', 'Unlocked'), text: t('Hol Zunder aus der Zelle im Wachhaus.', 'Get Tinder out of the cell in the guardhouse.'), flags: ['k2_zunder_free'] },
  { id: 'erf_ende_feierabend', gruppe: 'story', versteckt: true, name: t('Feierabend für die Toten', 'Quitting Time for the Dead'), text: t('Erkläre in Dunscar die Schicht für beendet.', 'Declare the shift over in Dunscar.'), zaehler: { id: 'ende_k3_feierabend', min: 1 } },
  { id: 'erf_ende_gegenstimme', gruppe: 'story', versteckt: true, name: t('Eine freiwillige Gegenstimme', 'A Voluntary Counter-Voice'), text: t('Setze in Dunscar deinen eigenen Namen als Anker ein.', 'Offer your own name as the anchor in Dunscar.'), zaehler: { id: 'ende_k3_gegenstimme', min: 1 } },
  { id: 'erf_ende_vollzaehlig', gruppe: 'story', versteckt: true, name: t('Aufsicht', 'Supervision'), text: t('Bestätige in Dunscar Gallowmeres Rundruf.', 'Confirm Gallowmere\'s roll call in Dunscar.'), zaehler: { id: 'ende_k3_vollzaehlig', min: 1 } },
  { id: 'erf_ende_widerspruch', gruppe: 'story', versteckt: true, name: t('Die Stadt widerspricht', 'The City Objects'), text: t('Beende das Kapitel in Calderwick mit dem Ende „Die Stadt widerspricht“.', 'Finish the Calderwick chapter with the ending “The City Objects”.'), zaehler: { id: 'ende_cwa_widerspruch', min: 1 } },
  { id: 'erf_ende_schmerzlos', gruppe: 'story', versteckt: true, name: t('Ein Leben ohne Schmerz', 'A Life Without Pain'), text: t('Beende das Kapitel in Briarholt mit dem Ende „Ein Leben ohne Schmerz“.', 'Finish the Briarholt chapter with the ending “A Life Without Pain”.'), zaehler: { id: 'ende_bha_schmerzlos', min: 1 } },
  { id: 'erf_ende_koenig', gruppe: 'story', versteckt: true, name: t('Der Letzte von uns', 'The Last of Our Kind'), text: t('Besiege Ismay am Leuchtfeuer.', 'Defeat Ismay at the beacon.'), zaehler: { id: 'ende_k6_ende_koenig', min: 1 } },
  { id: 'erf_ende_ismay', gruppe: 'story', versteckt: true, name: t('Ismay siegt', 'Ismay Wins'), text: t('Unterliege Ismay am Leuchtfeuer.', 'Fall to Ismay at the beacon.'), zaehler: { id: 'ende_k6_ende_ismay', min: 1 } },
  { id: 'erf_wuerdig', gruppe: 'geheim', versteckt: true, name: t('Würdig', 'Worthy'), text: t('Stell dich Ismay, ohne einen einzigen Schlag abzuwehren oder ihm auszuweichen.', 'Face Ismay without parrying or dodging a single blow.'), zaehler: { id: 'ende_k6_ende_wuerdig', min: 1 } },
];

// Steam-API-Name = Id in Großbuchstaben (ACH_…), Atlas-Index = Position.
ERFOLGE.forEach((e, i) => { e.index = i; e.steam = `ACH_${e.id.replace(/^erf_/, '').toUpperCase()}`; });

/** Pack für buildContent: Liste mit deutschen Texten (Anzeige), englisch kommt über das Wörterbuch. */
export function erfolgePack() {
  const list = ERFOLGE.map((e) => ({ ...e, name: e.name.de, text: e.text.de, name_en: e.name.en, text_en: e.text.en }));
  return { name: 'erfolge', erfolge: { list, gruppen: ERFOLG_GRUPPEN.map((g) => ({ id: g.id, name: g.name.de })) } };
}

/** Feste Oberflächentexte der Erfolge (DE → EN). */
export const ERFOLG_UI = [
  t('Erfolge', 'Achievements'),
  t('Erfolg freigeschaltet', 'Achievement unlocked'),
  t('Dieser Spielstand', 'This save'),
  t('Gesamt', 'Overall'),
  t('Dieser Spielstand {0}/{1}', 'This save {0}/{1}'),
  t('Gesamt {0}/{1}', 'Overall {0}/{1}'),
  t('Geheimer Erfolg', 'Secret achievement'),
  t('Spiel weiter, um ihn zu entdecken.', 'Keep playing to discover it.'),
  t('in diesem Spielstand', 'in this save'),
  t('in einem anderen Spielstand', 'in another save'),
  t('Gesamtfortschritt über alle Spielstände', 'Overall progress across all saves'),
  t('Platz', 'Slot'),
  t('leer', 'empty'),
  t('Jeder Spielstand zählt eigene Erfolge. Der Gesamtfortschritt merkt sich alles, was du je erreicht hast, auch wenn du einen Spielstand löschst.', 'Each save counts its own achievements. Overall progress remembers everything you have ever reached, even if you delete a save.'),
];

/** Wörterbuch für src/i18n/en/erfolge.json (Test vergleicht). */
export function erfolgeWoerterbuch() {
  const out = {};
  for (const x of [...ERFOLG_GRUPPEN.map((g) => g.name), ...ERFOLGE.flatMap((e) => [e.name, e.text]), ...ERFOLG_UI]) out[x.de] = x.en;
  return out;
}

/** Tabelle für das spätere Steam-Backend (tools/erfolge-steam.mjs). */
export function steamTabelle() {
  return ERFOLGE.map((e) => ({ api: e.steam, id: e.id, hidden: !!e.versteckt, name: e.name, text: e.text, icon: e.index }));
}
