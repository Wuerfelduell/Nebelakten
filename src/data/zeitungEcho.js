/**
 * Zeitungs-Echo (Seb 2026-11-29: „Zeitungen stärker auf die Taten des Spielers reagieren lassen“).
 *
 * Die vorhandenen Ausgaben (Paket AD/AL, Kapitel-Akten, Feste …) hängen fast nur an Fall- und Akt-Flags. Hier kommen
 * Meldungen dazu, die auf das reagieren, was man selbst tut:
 * - Bosse: Jeder große Sieg landet im Blatt der Stadt, in der er passiert ist (Flag `won_<Begegnung>`, bei Phasen die letzte).
 * - Ruf: Der Kettlegater Kurier meldet jeden Rang beim Revier (Ansehen), Fahndung und Festnahme die Blätter vor Ort.
 * - Sequenz: Wer aufsteigt, wird zum Stadtgespräch, im Blatt der Stadt, in der man gerade ist (Seq 7, 6, 5, 3, 1; Seq 4 und 2
 *   melden schon die Halbgott-Texte aus Paket CP).
 * - Ankunft: Jede neue Stadt schreibt über den Fremden aus Kettlegate, je nach Ruf als Berühmtheit oder als Niemand.
 * - Kapitel 4, 6 und 7 hatten kein Blatt, das ihre echte Geschichte kennt (die alte K4-Akte ist gestrichen, Varrowmouth hatte
 *   gar keine Zeitung): Der Calderwicker Anzeiger berichtet jetzt über Ida, Wetherby, den zweiten Zug und Starlings Sturz, das
 *   neue Varrowmouther Pegelblatt über die fünf Akte und alle vier Enden.
 *
 * Jede Stadt hat ihren eigenen Ton: der Kurier nüchtern und skeptisch, der Wexmoorer Bote abergläubisch, das Dunscarer
 * Kalkblatt trocken und voller Berichtigungen, der Calderwicker Anzeiger als Register, das Briarholter Kurblatt höflich
 * beruhigend, das Pegelblatt knapp wie eine Gezeitentafel.
 *
 * Texte stehen als [deutsch, englisch]; das Wörterbuch src/i18n/en/zeitung_echo.json erzeugt `node tools/i18n-zeitung-echo.mjs`.
 * Keine Spielwerte: Meldungen geben weder Geld noch Ansehen, sie erzählen nur.
 */

/** Sieg über Starling in Kettlegate (wie K1_SIEG in starlingBogen.js; kein Import, sonst zieht die Zeitung die halbe Story nach). */
const K1_SIEG = 'starling_k1_sieg';

export const PEGELBLATT = 'varrowmouther_pegelblatt';

/** Blatt je Stadt (Flag `hg_in_<stadt>` aus core/Newspapers.js syncCityFlags). */
export const ECHO_BLATT = { kettlegate: 'kurier', wexmoor: 'bote', dunscar: 'dunscarer_kalkblatt', calderwick: 'calderwicker_anzeiger', briarholt: 'briarholter_kurblatt', varrowmouth: PEGELBLATT };

/** Neue Zeitungsnamen (für NEWSPAPERS in data/lore.js und das Wörterbuch). */
export const ECHO_NAMEN = { [PEGELBLATT]: ['Varrowmouther Pegelblatt', 'Varrowmouth Tide Sheet'] };

/** Fußzeile je Blatt: der Ton der Redaktion in einer Zeile. */
const FUSS = {
  kurier: ['Kettlegater Kurier: Hinweise bitte an das Revier, nicht an die Redaktion.', 'Kettlegate Courier: Tips go to the precinct, not to the editors.'],
  bote: ['Wexmoorer Bote: Wer nachts Glocken im Moor hört, zähle sie bitte nicht laut mit.', 'Wexmoor Messenger: If you hear bells in the moor at night, please do not count them aloud.'],
  dunscarer_kalkblatt: ['Dunscarer Kalkblatt: Berichtigungen nimmt die Redaktion schriftlich entgegen.', 'Dunscar Lime Sheet: The editors accept corrections in writing.'],
  calderwicker_anzeiger: ['Calderwicker Anzeiger: Eintrag ohne Gewähr. Streichungen nur mit Gegenzeichnung.', 'Calderwick Gazette: Entry without guarantee. Deletions only with countersignature.'],
  briarholter_kurblatt: ['Briarholter Kurblatt: Bitte Ruhe bewahren. Ruhe ist Teil der Behandlung.', 'Briarholt Spa Sheet: Please remain calm. Calm is part of the treatment.'],
  [PEGELBLATT]: ['Varrowmouther Pegelblatt: Pegelstände ohne Gewähr. Namen ebenso.', 'Varrowmouth Tide Sheet: Tide levels without guarantee. Names likewise.'],
};

const ECHO = [];
/** Eine Meldung. b: Bedingungen wie bei allen Zeitungen (GameState.meets), dazu `sets_flags` (core/Newspapers.js). */
function meldung(id, zeitung, b, titel, text) {
  ECHO.push({ id: `ze_${id}`, zeitung, b, titel, text });
}

// --- Bosse -----------------------------------------------------------------------------------------------------------
// [Begegnung, deren Sieg zählt (letzte Phase), Blatt, Titel, Text]
const BOSSE = [
  // Kettlegate: die Bosse der Gefahrengebiete
  ['moorkoenigin', 'kurier', ['Marsch wieder begehbar', 'Marsh passable again'],
    ['Torfstecher aus der Schwarzwasser-Marsch melden, dass die Gestalt, die man dort „Königin“ nannte, nicht mehr aus dem Schlick steigt. Augenzeugen sprechen von einem einzelnen Ermittler aus dem Revier. Das Revier bestätigt nichts und verweist auf die Zuständigkeit des Wetters. Wer elf Gesichter im Wasser treiben gesehen hat, möge sich trotzdem melden: Es gibt Angehörige.',
      'Peat cutters from the Blackwater Marsh report that the figure people called "the Queen" no longer rises from the silt. Witnesses speak of a single investigator from the precinct. The precinct confirms nothing and refers to the weather\'s jurisdiction. Anyone who saw eleven faces drifting in the water should come forward regardless: there are relatives.']],
  ['ossuarwaechter', 'kurier', ['Totenglocke unter der Stadt verstummt', 'Death bell beneath the city falls silent'],
    ['Kanalarbeiter, die nahe den Katakomben schlafen, hören seit zwei Nächten keine Glocke mehr. Der Knochenriese, den sie für eine Geschichte hielten, soll von einem Fremden mit Laterne niedergerungen worden sein. Die Kirche bittet, den Schrein nicht als Fundgrube zu betrachten. Der Kurier bittet, ihn überhaupt nicht zu betreten.',
      'Canal workers who sleep near the catacombs have heard no bell for two nights. The bone giant they took for a story is said to have been brought down by a stranger with a lantern. The church asks that the shrine not be treated as a treasure trove. The Courier asks that nobody enter it at all.']],
  ['rattenkoenig', 'kurier', ['Hospitalkeller ohne Thron', 'Hospital cellar without a throne'],
    ['Der Keller des alten Hospitals ist wieder ein Keller. Pflegerinnen berichten, die Ratten, die sich nach einem Arzt erkundigten, seien fort, und mit ihnen die Lumpen, auf denen sie saßen. Ein Ermittler soll ihnen die Auskunft gegeben haben, die sie verdienten. Die Pestgassen bleiben vorerst gesperrt, aus Gewohnheit.',
      'The cellar of the old hospital is a cellar again. Nurses report that the rats who kept asking for a doctor are gone, and with them the rags they sat on. An investigator is said to have given them the answer they deserved. The plague alleys remain closed for now, out of habit.']],
  ['sternhirsch', 'kurier', ['Der Krater wartet nicht mehr', 'The crater no longer waits'],
    ['Waldläufer am Kraterrand berichten, der Wind bewege sich wieder, ohne auf jemanden zu warten. Vom Hirsch mit den Sternbildern sei nur ein Abdruck im Moos geblieben. Die Sternwarte bittet um eine Skizze des Geweihs, solange sich jemand erinnert. Der Kurier bittet, dabei den Hut nicht abzunehmen. Es ist kalt.',
      'Rangers at the crater rim report that the wind moves again without waiting for anyone. Of the stag with the constellations, only an imprint in the moss remains. The observatory requests a sketch of the antlers while someone still remembers them. The Courier asks that nobody take their hat off while drawing. It is cold.']],
  ['schmugglerkoenigin', 'kurier', ['Kopfgeld auf Mag Ashdown eingelöst', 'Bounty on Mag Ashdown claimed'],
    ['Der beladene Kahn im Kanal liegt still. Mag Ashdown, deren Gelassenheit vor allem aus bewaffneten Begleitern bestand, ist gestellt. Das Revier zahlt das ausgesetzte Kopfgeld aus und erklärt, der Kanalhafen sei damit „spürbar ruhiger“. Händler am Kanalhafen erklären, er sei damit spürbar teurer.',
      'The loaded barge in the canal lies still. Mag Ashdown, whose composure consisted mostly of armed companions, has been caught. The precinct pays out the bounty and declares the Canal Harbour "noticeably calmer". Traders at the Canal Harbour declare it noticeably more expensive.']],
  // Wexmoor
  ['namenlose', 'bote', ['Die Torfstecherin fragt nicht mehr', 'The peat cutter asks no longer'],
    ['Im Pfahldorf am Vergessmoor zünden die Leute zum ersten Mal seit Jahren Kerzen mit Namen an. Die riesige Torfstecherin, die nach dem Nächsten fragte, liegt im Moor. Ein Fremder habe ihr einen Namen gesagt, heißt es, und sie habe ihn nicht behalten dürfen. Der Bote empfiehlt, die leeren Täfelchen nicht aufzuheben. Man weiß nie, wer sie füllt.',
      'In the stilt village by the Forgetting Moor, people are lighting candles with names on them for the first time in years. The giant peat cutter who asked for the next one lies in the moor. A stranger told her a name, they say, and she was not allowed to keep it. The Messenger advises against picking up the empty tablets. You never know who will fill them.']],
  ['leuchtfeuer', 'bote', ['Leuchtturm dunkel, Stimmen still', 'Lighthouse dark, voices silent'],
    ['Das Licht im Leuchtturm ist aus. Das Lichtamt spricht von einer „Unterbrechung der Versorgung“. Fischer sprechen davon, dass die Stimmen im Licht endlich schweigen. Wer den Turm hinaufgestiegen ist, sagt keiner laut. Der Bote hat nachgezählt: Seit gestern Nacht wurde niemand mehr vermisst gemeldet.',
      'The light in the lighthouse is out. The Lamp Office speaks of an "interruption of supply". Fishermen speak of the voices in the light finally falling silent. Nobody says aloud who climbed the tower. The Messenger has counted: since last night, nobody else has been reported missing.']],
  ['glockenmutter', 'bote', ['Die große Boje schweigt', 'The great buoy is silent'],
    ['Am Priel im Salzwatt läutet die Boje mit dem bronzenen Gesicht nicht mehr, und die kleinen Glocken des Hafens haben aufgehört zu antworten. Die Hafenmeisterei nennt das eine „Rückkehr zur gewohnten Stille“. Alte Leute am Bojenhafen sagen, so still sei es zuletzt gewesen, als ihre Großmütter jung waren.',
      'At the channel in the Salt Flats, the buoy with the bronze face rings no more, and the small bells of the harbour have stopped answering. The harbour office calls it a "return to customary silence". Old people at the Buoy Harbour say it was last this quiet when their grandmothers were young.']],
  ['buergermeister', 'bote', ['Amtskette aus der Altstadt geborgen', 'Chain of office recovered from the old town'],
    ['Auf den Stufen des alten Rathauses steht niemand mehr. Der ertrunkene Bürgermeister hat seine Amtszeit beendet, wenn auch nicht freiwillig. Ein Fremder habe die Amtskette zwischen den Algen gelöst. Die Stadtverwaltung prüft, ob sie für eine seit Jahrhunderten abgelaufene Amtszeit noch Ruhegeld schuldet.',
      'Nobody stands on the steps of the old town hall any more. The drowned mayor has ended his term, if not voluntarily. A stranger is said to have loosened the chain of office from among the algae. The town administration is checking whether it still owes a pension for a term that expired centuries ago.']],
  ['moorbraut', 'bote', ['Das Brautkleid ist zur Ruhe gekommen', 'The bridal gown has come to rest'],
    ['In den Torfbrüchen steigt der Torf nicht mehr unter dem weißen Kleid auf. Zweihundert Jahre hielt ein Siegel dort einen Namen fest; nun ist es gebrochen, und die Moorbraut mit ihm. Torfstecher legen Blumen an den Rand des Bruchs. Der Bote rät, sie nicht zu weit hineinzuwerfen.',
      'In the Peat Pits, the peat no longer rises beneath the white gown. For two hundred years a seal held a name there; now it is broken, and the Moor Bride with it. Peat cutters lay flowers at the edge of the cutting. The Messenger advises against throwing them too far in.']],
  // Dunscar
  ['schwellenhund', 'dunscarer_kalkblatt', ['Rangierwüste: Suchlicht abgeschaltet', 'Shunting Waste: searchlight switched off'],
    ['Der Schwellenhund in der Rangierwüste prüft keine Wagen mehr. Ein Besucher hat ihn aus Holz und Schrauben wieder in Holz und Schrauben zerlegt. Berichtigung zu unserer Meldung von letzter Woche: Der Hund war kein falsch abgestellter Wagen. Er war schlimmer.',
      'The Sleeper Hound in the Shunting Waste no longer inspects wagons. A visitor has taken it apart from wood and screws back into wood and screws. Correction to our report last week: the hound was not a wrongly parked wagon. It was worse.']],
  ['vorhauer', 'dunscarer_kalkblatt', ['Klopfbruch wieder leise', 'Knock Quarry quiet again'],
    ['Im Klopfbruch hebt der Steinleib sein Werkzeug ohne Stiel nicht mehr. Bergleute sagen, sein letzter Schlag sei endlich vollendet worden, nur nicht von ihm. Das Kalkblatt nennt den Namen des Besuchers nicht, weil der Besucher ihn nicht genannt hat. Die Schicht beginnt morgen wie gewohnt.',
      'In the Knock Quarry, the stone body no longer raises its handleless tool. Miners say its last blow was finally completed, just not by it. The Lime Sheet does not print the visitor\'s name, because the visitor did not give it. The shift starts tomorrow as usual.']],
  ['vielrufer', 'dunscarer_kalkblatt', ['Rufschlucht: eine Antwort weniger', 'Call Gorge: one answer fewer'],
    ['Aus dem Trichter in der Rufschlucht drängen keine sechs Antworten mehr. Signalwärter bestätigen, dass Rufe dort wieder nur einmal ankommen. Berichtigung: Wir schrieben früher, der Vielrufer antworte auf jede Frage. Er antwortete auf keine. Er redete nur.',
      'No more six answers crowd out of the funnel in the Call Gorge. Signalmen confirm that calls arrive there only once again. Correction: we once wrote that the Many-Caller answered every question. It answered none. It only talked.']],
  ['k3o_unterschicht_phase3', 'dunscarer_kalkblatt', ['Die Unterschicht gibt den Weg frei', 'The Undershift clears the way'],
    ['Ganz unten, wo die alte Schicht nie Feierabend hatte, ist es still geworden. Was den Weg hielt, hält ihn nicht mehr. Mabel stellt für die Nacht einen zusätzlichen Topf auf, für wen auch immer heraufkommt. Das Kalkblatt bittet Angehörige, alte Schichtmarken nicht wegzuwerfen: Sie könnten jetzt wieder etwas bedeuten.',
      'Far below, where the old shift never clocked off, it has gone quiet. What held the way holds it no longer. Mabel puts an extra pot on for the night, for whoever comes up. The Lime Sheet asks relatives not to throw away old shift tokens: they might mean something again now.']],
  ['k3o_gallowmere_phase2', 'dunscarer_kalkblatt', ['Letzter Bahnsteig: Gallowmere entwertet', 'Last platform: Gallowmere cancelled'],
    ['Perrin Gallowmere entwertet keine Fahrkarten mehr. Der Satz „Niemand verlässt eine offene Schicht“ ist am Letzten Bahnsteig nicht mehr zu hören. Berichtigung zu Jahrzehnten unserer Fahrplanmeldungen: Die Schicht war geschlossen. Sie wusste es nur nicht.',
      'Perrin Gallowmere cancels no more tickets. The sentence "Nobody leaves an open shift" can no longer be heard on the Last Platform. Correction to decades of our timetable notices: the shift was closed. It just did not know it.']],
  // Calderwick
  ['vg_cw_boss_bleisammler_phase2', 'calderwicker_anzeiger', ['Alte Setzerei geräumt', 'Old Typesetting Works cleared'],
    ['Eintrag: Der Leib aus ausgesonderten Lettern in der Alten Setzerei ist zerlegt. Die Setzergesellen beantragen die Rückgabe brauchbarer Typen. Unbrauchbare Typen werden gestrichen. Vermerk des Anzeigers: Die Lettern unseres eigenen Kopfes waren nicht darunter. Wir haben nachgesehen.',
      'Entry: The body of discarded type in the Old Typesetting Works has been dismantled. The journeymen compositors apply for the return of usable sorts. Unusable sorts will be struck off. Note from the Gazette: the letters of our own masthead were not among them. We checked.']],
  ['vg_cw_boss_blinder_zusteller_phase2', 'calderwicker_anzeiger', ['Sortiergrube: Zustellung eingestellt', 'Sorting Pit: deliveries discontinued'],
    ['Eintrag: Der blinde Zusteller in der Sortiergrube trägt keine Sendungen mehr an falsche Türen. Briefe, die seit Jahren an derselben Tür lagen, werden neu sortiert. Empfänger werden gebeten, ihre Post zu öffnen, auch wenn sie ihnen nicht gefällt. Ablage: Zustellung, abgeschlossen.',
      'Entry: The blind carrier in the Sorting Pit no longer brings letters to the wrong doors. Letters that lay at the same door for years are being re-sorted. Recipients are asked to open their post even if they do not like it. Filed under: delivery, closed.']],
  ['vg_cw_boss_nullfundament_phase3', 'calderwicker_anzeiger', ['Nullfundament: Register geschlossen', 'Zero foundation: register closed'],
    ['Eintrag: Unter dem Kronenarchiv schlägt kein Buch mehr von selbst zu. Der Registerleib, der dort alles in ein einziges Loch verzeichnen wollte, ist aufgelöst. Das Kronenarchiv verweigert weiterhin die Einsicht in ältere Fundamentpläne. Der Anzeiger vermerkt: Diesmal mit weniger Nachdruck.',
      'Entry: Beneath the Crown Archive, no book slams shut by itself any more. The register body that wanted to file everything into a single hole has been dissolved. The Crown Archive continues to refuse access to older foundation plans. The Gazette notes: this time with less conviction.']],
  // Landstraße nach Briarholt
  ['vg_all_boss_landvermesser_phase2', 'briarholter_kurblatt', ['Landstraße wieder gewöhnlich lang', 'Country road ordinary length again'],
    ['Fuhrleute melden, die Landstraße sei wieder so lang, wie sie auf der Karte steht. Der namenlose Vermesser, der Schritte zählte, die niemand gegangen sein musste, ist nicht mehr anzutreffen. Das Kurblatt empfiehlt Anreisenden dennoch, unterwegs nicht nachzuzählen. Zählen regt auf.',
      'Carters report that the country road is once again as long as it is on the map. The nameless surveyor who counted steps nobody need have walked is no longer to be found. The Spa Sheet nevertheless recommends that arriving guests do not count along the way. Counting is agitating.']],
  ['vg_all_boss_schlafkutsche_phase2', 'briarholter_kurblatt', ['Schlafende Reisende geweckt', 'Sleeping travellers woken'],
    ['Die Kutsche ohne Pferde fährt nicht mehr zwischen den aufgegebenen Rastplätzen. Ihre schlafenden Reisenden sind erwacht und werden in Briarholt behutsam versorgt. Angehörige erhalten Nachricht. Das Kurblatt bittet, die Geweckten nicht nach der Dauer ihrer Reise zu fragen. Sie wissen es nicht, und es beunruhigt sie.',
      'The horseless coach no longer travels between the abandoned rest stops. Its sleeping passengers have woken and are being carefully looked after in Briarholt. Relatives will be notified. The Spa Sheet asks that the woken not be asked how long their journey lasted. They do not know, and it unsettles them.']],
  // Briarholt
  ['vg_bh_boss_glasgaertner_phase2', 'briarholter_kurblatt', ['Kaltes Palmhaus gesichert', 'Cold palm house secured'],
    ['Die Pflanzengestalt mit der Veredelungsschere schneidet nicht mehr im kalten Palmhaus. Die Gärtnerei zählt die Schäden an den inneren Scheiben und bittet Kurgäste, keine Ableger mitzunehmen. Das Kurblatt versichert: Es wächst dort jetzt nichts mehr, das zurückschneidet.',
      'The plant figure with the grafting shears no longer cuts in the cold palm house. The nursery is counting the damage to the inner panes and asks spa guests not to take cuttings. The Spa Sheet assures you: nothing grows there now that cuts back.']],
  ['vg_bh_boss_waescherei_phase2', 'briarholter_kurblatt', ['Wäschereikeller seufzt nicht mehr', 'Laundry cellar sighs no more'],
    ['Im Keller der verlassenen Wäscherei hat sich der Atemkessel aus zurückgehaltenen Seufzern aufgelöst. Anwohner schlafen ruhiger, sagen sie, und wundern sich, wie laut die Stille ist. Das Kurblatt rät: Wer seufzen muss, möge es oben tun, in Gesellschaft. Das ist gesünder.',
      'In the cellar of the abandoned laundry, the breathing boiler made of held-back sighs has dissolved. Residents sleep more peacefully, they say, and are surprised how loud the silence is. The Spa Sheet advises: whoever must sigh should do so upstairs, in company. It is healthier.']],
  ['vg_bh_boss_mutterwurzel_phase3', 'briarholter_kurblatt', ['Wurzelkammer: Blüte beendet', 'Root chamber: flowering over'],
    ['In der warmen Wurzelkammer blüht es nicht mehr ohne Lampe. Der Blütenmund, der dort am Hunger saugte, ist verwelkt. Die Klinik versichert, die Grundwärme sei nicht unterbrochen. Kurgäste, die in der letzten Nacht fröstelten, mögen sich eine zweite Decke geben lassen und keine Fragen stellen.',
      'In the warm root chamber, nothing flowers without a lamp any more. The blossom mouth that fed on the hunger there has withered. The clinic assures everyone that the base heat has not been interrupted. Spa guests who shivered last night may ask for a second blanket and should not ask questions.']],
  ['k5s_sammler', 'briarholter_kurblatt', ['Letzte Lieferung nicht verschickt', 'Final delivery not dispatched'],
    ['An der Verteilanlage steht kein Mann im hellen Mantel mehr. Die Kapsel, die er gegen das Licht hielt, wurde nicht nach oben geschickt. Das Kurblatt bestätigt nur, dass die Linie heute ohne Fracht fuhr. Leserinnen fragen, was in den Kapseln war. Das Kurblatt bittet, Ruhe zu bewahren. Diesmal meint es das ernst.',
      'No man in a pale coat stands at the distribution plant any more. The capsule he held up to the light was not sent upward. The Spa Sheet only confirms that the line ran without freight today. Readers ask what was in the capsules. The Spa Sheet asks you to remain calm. This time it means it.']],
  // Varrowmouth
  ['wrackmutter', PEGELBLATT, ['Wrackfeld: Rumpf atmet nicht mehr', 'Wreck field: hull breathes no more'],
    ['Pegel bei Ebbe: niedrig. Im Wrackfeld atmet der große Rumpf nicht mehr. Die Gestalt aus Netzen, Tauen und den Namen alter Planken hat ihre Seite losgelassen. Der Kielraum ist wieder zugänglich. Wer dort einen Namen auf einer Planke wiedererkennt, melde ihn nicht beim Pegelrat, sondern bei Dessa Orren.',
      'Level at low tide: low. In the wreck field, the great hull breathes no more. The figure made of nets, ropes and the names on old planks has let go of its page. The Keel Room is accessible again. Anyone who recognises a name on a plank there should report it not to the Tide Council but to Dessa Orren.']],
  ['leuchtfeuerwaechter', PEGELBLATT, ['Glockenseil nach vierzig Jahren bewegt', 'Bell rope moved after forty years'],
    ['Pegel unverändert. Auf der Leuchtbank hat zum ersten Mal seit vierzig Jahren jemand am Glockenseil gezogen, nur am Prüfseil, sagt der Pater. Der eigentliche Schlag komme nach dem letzten Namen. Der Wächter aus Messing und Glas, der sie hütete, steht still. Das Pegelblatt hat lange keinen Satz gedruckt, der mit „zum ersten Mal“ beginnt. Wir drucken ihn jetzt.',
      'Level unchanged. On the Lightbank, someone has pulled the bell rope for the first time in forty years, only the test rope, says the priest. The real stroke will come after the last name. The guardian of brass and glass who kept it stands still. The Tide Sheet has not printed a sentence beginning with "for the first time" in a long while. We print it now.']],
];
/**
 * Fehler 10 (Seb 07.12.): „Leuchtturm dunkel“ stimmt nur bei den Enden rein und moor; Lichtmeister und Meer bekommen eigene Meldungen.
 * Prüfung NY (15.12.): Der Sieg über das Leuchtfeuer kommt VOR Brandts Wahl. Die Dunkel-Meldung wartet deshalb auf das gewählte Ende,
 * sonst stand sie im Archiv neben „brennt weiter“.
 */
// Codex PP S1 (21.12.): Beim Ende rein brennt der Turm mit Öl weiter (Hale), „dunkel“ gilt nur beim Moor-Ende; rein hat eine eigene Meldung.
const NUR_BEI_ENDE = { leuchtfeuer: { requires_flags: ['k2_end_moor'] } };
for (const [enc, blatt, titel, text] of BOSSE) {
  const extra = NUR_BEI_ENDE[enc] ?? {};
  meldung(`boss_${enc}`, blatt, { ...extra, requires_flags: [`won_${enc}`, ...(extra.requires_flags ?? [])] }, titel, text);
}
meldung('k2_rein', 'bote', { requires_flags: ['won_leuchtfeuer', 'k2_end_rein'] }, ['Leuchtturm brennt mit Öl, Stimmen still', 'Lighthouse burns on oil, voices silent'],
  ['Das Licht im Leuchtturm brennt weiter, kleiner als früher und nur mit Öl. Das Lichtamt spricht von einer „Umstellung der Versorgung“. Fischer sprechen davon, dass die Stimmen im Licht endlich schweigen. Wer den Turm hinaufgestiegen ist, sagt keiner laut. Der Bote hat nachgezählt: Seit gestern Nacht wurde niemand mehr vermisst gemeldet.',
    'The light in the lighthouse burns on, smaller than before and on oil alone. The Lamp Office speaks of a "change of supply". Fishermen speak of the voices in the light finally falling silent. Nobody says aloud who climbed the tower. The Messenger has counted: since last night, nobody else has been reported missing.']);
meldung('k2_lichtmeister', 'bote', { requires_flags: ['k2_end_lichtmeister'] }, ['Der Leuchtturm brennt weiter, ein neuer Wärter', 'The lighthouse burns on, a new keeper'],
  ['Das Licht im Leuchtturm brennt, ruhiger als zuvor. Das Lichtamt meldet einen Wechsel im Amt und nennt einen Namen, den in Wexmoor bis vor Kurzem niemand kannte. Magistra Brandt sei „aus gesundheitlichen Gründen“ zurückgetreten. Der Bote hat nachgezählt: Vermisst wird weiter. Nur fragt jetzt keiner mehr, wohin.',
    'The light in the lighthouse burns, calmer than before. The Lamp Office reports a change in office and gives a name that nobody in Wexmoor knew until recently. Magistra Brandt is said to have stepped down "for reasons of health". The Messenger has counted: people still go missing. Only now nobody asks where.']);
meldung('k2_meer', 'bote', { requires_flags: ['k2_end_meer'] }, ['Fremder aus Kettlegate spurlos verschwunden', 'Stranger from Kettlegate vanished without a trace'],
  ['Der Leuchtturm brennt weiter, und Magistra Brandt bleibt im Amt. Der Fremde aus Kettlegate, nach dem die Grauspäher fahnden, ist dagegen fort. Fischer wollen einen Kohlekahn gesehen haben, der nachts ins offene Moor hinausfuhr, ohne Licht. Das Lichtamt erklärt, es suche niemanden. Der Bote fragt sich, warum es das so laut erklärt.',
    'The lighthouse burns on, and Magistra Brandt remains in office. The stranger from Kettlegate whom the Grey Scouts are hunting, on the other hand, is gone. Fishermen claim to have seen a coal barge heading out into the open moor at night, without a light. The Lamp Office declares it is looking for no one. The Messenger wonders why it declares this so loudly.']);

// Calderwick-Pfadviertel: das Herz jeder Gilde (o3_<pfad>_herz)
const HERZEN = {
  laterne: ['Orden der stillen Flamme', 'Order of the Silent Flame', 'Die Sonne unter dem Pflaster', 'The Sun beneath the Paving'],
  faden: ['Spinnergilde', 'Spinners\' Guild', 'Das Garn, aus dem alle sind', 'The Yarn All Are Made Of'],
  maske: ['Gesellschaft der hundert Gesichter', 'Society of a Hundred Faces', 'Das erste Gesicht', 'The First Face'],
  echo: ['Chor der Schweigenden', 'Choir of the Silent', 'Der erste Laut', 'The First Sound'],
  kessel: ['Brühgilde', 'Brewers\' Guild', 'Der Kessel unter der Stadt', 'The Cauldron beneath the City'],
  eisen: ['Ambossbruderschaft', 'Anvil Brotherhood', 'Das Gewicht der Stadt', 'The Weight of the City'],
  schluessel: ['Gilde der offenen Türen', 'Guild of Open Doors', 'Die erste Tür', 'The First Door'],
  sq_waage: ['Haus der rechten Waage', 'House of the True Scale', 'Die Waage, die alles wiegt', 'The Scale That Weighs Everything'],
  sq_moor: ['Torfgemeinde', 'Peat Congregation', 'Das Moor, das sich erinnert', 'The Moor That Remembers'],
  sq_uhr: ['Zunft der stehenden Stunde', 'Guild of the Standing Hour', 'Die Stunde, die nicht schlägt', 'The Hour That Does Not Strike'],
};
for (const [pfad, [gilde, gildeEn, herz, herzEn]] of Object.entries(HERZEN)) {
  meldung(`herz_${pfad}`, 'calderwicker_anzeiger', { requires_flags: [`won_o3_${pfad}_herz`] },
    [`Pfadviertel-Herz „${herz}“ gestrichen`, `Path quarter heart "${herzEn}" struck off`],
    [`Eintrag: Im Viertel der Gilde „${gilde}“ ist das, was die Mitglieder „${herz}“ nannten, nicht mehr verzeichnet. Ein Gefallener aus einer anderen Stadt sei bis ganz nach unten gegangen und allein zurückgekommen. Die Gilde widerspricht dem Eintrag. Der Anzeiger vermerkt den Widerspruch und lässt den Eintrag stehen.`,
      `Entry: In the quarter of the guild "${gildeEn}", what its members called "${herzEn}" is no longer on record. A fallen one from another city is said to have gone all the way down and come back alone. The guild objects to the entry. The Gazette notes the objection and lets the entry stand.`]);
}

// --- Kapitel 4 und 6 in Calderwick (data/calderwickStory.js, data/zweiterAufstieg.js) ---------------------------------
meldung('k4_ida', 'calderwicker_anzeiger', { requires_flags: ['k4s_ida'] }, ['Gefallene aus der Kiste geholt', 'Fallen woman taken out of the crate'],
  ['Eintrag: Eine gefallene Halbengel namens Ida, in der Sortiergrube in einer Kiste verwahrt, ist wieder unter Lebenden verzeichnet. Noel Bellcross bestätigt die Identität. Der Erntehelfer, der die Kiste bewachte, ist aus dem Register gestrichen. Vera Darnell lehnt es ab, Idas Eintrag im Fallbuch zu ändern: „Gefallen ist gefallen. Verloren ist etwas anderes.“',
    'Entry: A fallen half-angel named Ida, kept in a crate in the Sorting Pit, is once again listed among the living. Noel Bellcross confirms her identity. The harvest hand who guarded the crate has been struck from the register. Vera Darnell declines to change Ida\'s entry in the Book of the Fallen: "Fallen is fallen. Lost is something else."']);
meldung('k4_kasse', 'calderwicker_anzeiger', { requires_n_flags: { of: ['won_k4s_kg_aschmann', 'won_k4s_kg_vell', 'won_k4s_kg_dorn', 'won_k4s_kg_hollin'], n: 4 } },
  ['Pritchs Kasse: alle Gesuchten gestellt', 'Pritch\'s ledger: all wanted taken down'],
  ['Eintrag: Alle vier Gesuchten an Pritchs Brett sind gestellt. Aschmann, Vell, Dorn und Hollin laufen nicht mehr frei herum. Wer die Kopfgelder noch nicht abgeholt hat, soll sich bei Pritch melden, lässt er mitteilen, das Brett bleibe hängen. Der Anzeiger vermerkt: Ein leeres Brett in Calderwick ist eine Nachricht, kein Zustand.',
    'Entry: All four wanted on Pritch\'s board have been taken down. Aschmann, Vell, Dorn and Hollin no longer walk free. Whoever has not yet collected the bounties should report to Pritch, he lets it be known; the board stays up. The Gazette notes: an empty board in Calderwick is a piece of news, not a state of affairs.']);
meldung('k4_wetherby', 'calderwicker_anzeiger', { requires_flags: ['won_k4s_wetherby'] }, ['Die Ernte ist eingestellt', 'The harvest is discontinued'],
  ['Eintrag: Oswin Wetherby, verzeichnet als gefallener Engel, betreibt keine Ernte mehr. Die Kisten zum Kronenarchiv fahren leer, niemand liegt mehr darin. Hesk trägt seit heute jeden nur noch einmal. Der Anzeiger druckt die zwölf gestrichenen Namen aus dem Fallbuch auf der Rückseite, in derselben Tinte, aber ohne Strich.',
    'Entry: Oswin Wetherby, listed as a fallen angel, runs no harvest any more. The crates to the Crown Archive travel empty, nobody lies in them any more. As of today, Hesk carries everyone only once. The Gazette prints the twelve struck names from the Book of the Fallen on the back page, in the same ink, but without the line through them.']);
meldung('k6_schaffner', 'calderwicker_anzeiger', { requires_flags: ['won_k6_schaffner2', 'k6_oben'] }, ['Der zweite Zug ist abgefahren', 'The second train has departed'],
  ['Eintrag: Am Kronenarchiv hat der Schaffner ohne Gesicht einen Bürgschein angenommen und einen Fahrgast nach oben gelassen. Fünf Calderwicker haben unterschrieben. Der Anzeiger veröffentlicht ihre Namen nicht. Sie wissen, wer sie sind, und oben weiß man es jetzt auch.',
    'Entry: At the Crown Archive, the Conductor Without a Face has accepted a surety and let a passenger go up. Five people of Calderwick signed. The Gazette does not publish their names. They know who they are, and up there they know now too.']);
meldung('k6_starling', 'calderwicker_anzeiger', { requires_flags: ['kapitel6_done'] }, ['Neuer Eintrag im Fallbuch: L. Starling', 'New entry in the Book of the Fallen: L. Starling'],
  ['Eintrag: Professor Lucius Starling ist gefallen, zum zweiten Mal in einundvierzig Jahren. Vera Darnell hat ihn eingetragen, ohne aufzusehen. Diesmal, vermerkt sie, ist er nach der Ankunft verstorben. Der Fahrgast, der ihn gestellt hat, kam ebenfalls herunter, aber nicht verbrannt. Das Fallbuch führt dafür keine Spalte. Vera hat eine gezogen.',
    'Entry: Professor Lucius Starling has fallen, for the second time in forty-one years. Vera Darnell entered him without looking up. This time, she notes, he died after arrival. The passenger who confronted him also came down, but not burned. The Book of the Fallen has no column for that. Vera has drawn one.']);

// --- Varrowmouth: das Pegelblatt (Kapitel 7, data/varrowmouth.js) ------------------------------------------------------
meldung('vm_akt1', PEGELBLATT, { requires_flags: ['k6_akt1_done'] }, ['Name vor Ankunft verzeichnet', 'Name recorded before arrival'],
  ['Pegel: steigend. Im Register steht ein Name, dessen Träger erst Tage später an Land ging. Der Pegelrat nennt das einen Verwaltungsvorgriff. Das Pegelblatt druckt, was der Rat freigibt, und der Rat gibt frei, dass alles in Ordnung ist.',
    'Level: rising. The register holds a name whose bearer only came ashore days later. The Tide Council calls this an administrative anticipation. The Tide Sheet prints what the Council releases, and the Council releases that everything is in order.']);
meldung('vm_akt2', PEGELBLATT, { requires_flags: ['k6_akt2_done'] }, ['Bei Ebbe fehlen Häuser', 'Houses missing at low tide'],
  ['Pegel bei Ebbe: tiefer als verzeichnet. In den Schlickgassen fehlen Türen, an die sich Nachbarn erinnern. Wo ein Name vergessen wird, geht mit ihm, was er hielt. Das Pegelblatt bittet Leser, die Namen ihrer Nachbarn laut zu sagen. Das ist keine Anweisung des Rates. Es ist eine Bitte.',
    'Level at low tide: lower than recorded. In the Silt Lanes, doors are missing that neighbours remember. Where a name is forgotten, what it held goes with it. The Tide Sheet asks readers to say their neighbours\' names aloud. This is not an instruction from the Council. It is a request.']);
meldung('vm_akt3', PEGELBLATT, { requires_flags: ['k6_akt3_done'] }, ['Pegelrat tagt mit Gast', 'Tide Council sits with a guest'],
  ['Pegel: gehalten. Der Pegelrat hat erstmals einen Fremden zur Sitzung zugelassen. Sieben Ämter, sieben Stimmen, ein Gast, der Fragen stellte, die in keinem Protokoll vorgesehen sind. Das Pegelblatt druckt das Protokoll. Die Fragen hat es selbst mitgeschrieben.',
    'Level: held. For the first time, the Tide Council has admitted a stranger to its session. Seven offices, seven votes, one guest who asked questions no minutes provide for. The Tide Sheet prints the minutes. The questions it wrote down itself.']);
meldung('vm_akt4', PEGELBLATT, { requires_flags: ['k6_akt4_done'] }, ['Der Mensch im Rad ist frei', 'The man in the wheel is free'],
  ['Pegel: unruhig. Im alten Leuchtfeuer drehte jemand vierzig Jahre lang ein Rad, damit die Flut draußen blieb. Er dreht es nicht mehr. Die Flut ist trotzdem nicht gekommen. Das Pegelblatt fragt, was der Rat uns sonst noch als notwendig verkauft hat.',
    'Level: restless. In the old beacon, someone turned a wheel for forty years so that the flood stayed out. He turns it no longer. The flood has not come anyway. The Tide Sheet asks what else the Council has sold us as necessary.']);
meldung('vm_akt5', PEGELBLATT, { requires_flags: ['k6_akt5_done'] }, ['Harrows Register vor der Schließung', 'Harrow\'s register about to close'],
  ['Pegel: Höchststand erwartet. Ismay Harrow, die Pegelherrin, hält das Register nicht mehr allein. Wer die Namen künftig trägt, ist nicht entschieden. Das Pegelblatt erscheint morgen, falls es ein Morgen mit trockener Druckerei gibt.',
    'Level: peak expected. Ismay Harrow, the Tide Mistress, no longer holds the register alone. Who will carry the names from now on is undecided. The Tide Sheet will appear tomorrow, provided there is a tomorrow with a dry press.']);
const VM_ENDEN = {
  k6_ende_schliessen: [['Register geschlossen, Namen getragen', 'Register closed, names carried'],
    ['Pegel: frei. Die ersten Ausreisen werden ohne Ersatznamen eingetragen. Die Namen, die das Register hielt, trägt jetzt ein Fremder, freiwillig, wie er sagt. Das Pegelblatt druckt heute keine Gezeitentafel. Das Meer weiß wieder selbst, wann es kommt.',
      'Level: free. The first departures are being recorded without substitute names. The names the register held are now carried by a stranger, voluntarily, so they say. The Tide Sheet prints no tide table today. The sea knows again by itself when to come.']],
  k6_ende_verbrennen: [['Register verbrannt, Stadt unter Wasser', 'Register burned, town under water'],
    ['Pegel: über allen Marken. Das Register ist Asche, und Varrowmouth steht im Wasser. Die Boote sind voll, niemand ist ertrunken. Wer das Register verbrannte, hat dafür etwas Höheres ausgeschlagen, heißt es. Das Pegelblatt erscheint diese Woche vom Dach der Druckerei.',
      'Level: above all marks. The register is ash, and Varrowmouth stands in the water. The boats are full, nobody has drowned. Whoever burned the register turned down something higher for it, they say. This week the Tide Sheet appears from the roof of the print shop.']],
  k6_ende_uebergeben: [['Nell Quarrie trägt die Namen', 'Nell Quarrie carries the names'],
    ['Pegel: ruhig. Nell Quarrie hat die Namen aus dem Register übernommen, mit eigener Zustimmung und vor Zeugen. Der Fremde, der ihr dazu riet, schreibt nun für sie. Das Pegelblatt vermerkt: Es ist kein leichtes Ende. Aber jemand hat Ja gesagt.',
      'Level: calm. Nell Quarrie has taken over the names from the register, with her own consent and before witnesses. The stranger who advised her now writes for her. The Tide Sheet notes: it is not an easy ending. But somebody said yes.']],
  k6_ende_koenig: [['Die Krone über der Stadt ist fort', 'The crown over the town is gone'],
    ['Pegel: ruhig. Eine Nacht lang standen Ebbe und Flut still, seit gestern läuft das Wasser wieder. Am alten Leuchtfeuer hat ein Fremder die Pegelherrin besiegt, heißt es. Der Fremde soll nach einem Fels gefragt haben. Das Pegelblatt kennt keinen Fels, der eine Frage wert wäre.',
      'Level: calm. For one night ebb and flood stood still; since yesterday the water runs again. At the old lighthouse a stranger defeated the tide mistress, they say. The stranger is said to have asked about a rock. The Tide Sheet knows no rock worth a question.']],
  k6_ende_ismay: [['Ismay Harrow verlässt die Stadt', 'Ismay Harrow leaves the town'],
    ['Pegel: fallend. Die Pegelherrin wurde zuletzt am alten Leuchtfeuer gesehen, danach nirgends mehr. Ein Fremder wurde aus dem Wasser gezogen, lebend. Über der Stadt hängt keine Krone mehr. Das Pegelblatt vermerkt: Sie ist nicht verschwunden. Sie ist aufgestiegen.',
      'Level: falling. The tide mistress was last seen at the old lighthouse, and nowhere since. A stranger was pulled from the water, alive. No crown hangs over the town anymore. The Tide Sheet notes: she has not vanished. She has ascended.']],
  k6_ende_wuerdig: [['Ein Name im Schlick', 'A name in the mud'],
    ['Pegel: still. Bei Ebbe steht vor dem alten Leuchtfeuer ein Name im Schlick, den jede Ebbe wiederbringt. Wer dort war, sagt, es habe keinen Kampf gegeben, nur Schläge, die niemand abwehrte. Das Pegelblatt druckt den Namen nicht. Die Stadt kennt ihn ohnehin.',
      'Level: still. At low tide a name stands in the mud before the old lighthouse that every low tide brings back. Those who were there say there was no fight, only blows nobody blocked. The Tide Sheet does not print the name. The town knows it anyway.']],
  k6_ende_teilen: [['Zwei Hände halten das Register offen', 'Two hands hold the register open'],
    ['Pegel: geteilt. Das Register ist weder geschlossen noch verbrannt. Zwei halten es gemeinsam offen, und keiner von beiden steigt höher. Sie bleiben, solange die Stadt sie braucht. Das Pegelblatt druckt ihre Sprechzeiten. Es sind dieselben wie die der Flut.',
      'Level: shared. The register is neither closed nor burned. Two people hold it open together, and neither climbs higher. They stay as long as the town needs them. The Tide Sheet prints their office hours. They are the same as the tide\'s.']],
};
for (const [flag, [titel, text]] of Object.entries(VM_ENDEN)) meldung(`vm_${flag.replace('k6_ende_', 'ende_')}`, PEGELBLATT, { requires_flags: [flag] }, titel, text);
// Und daheim? Der Kurier bekommt die Nachricht aus Varrowmouth, gleich welches Ende.
meldung('vm_heimat', 'kurier', { requires_n_flags: { of: Object.keys(VM_ENDEN), n: 1 } }, ['Nachricht von der Küste', 'News from the coast'],
  ['Aus Varrowmouth erreicht uns ein Brief mit einer Kopie des alten Versandvermerks aus Fall 9. Der Ermittler, der einst für Inspektorin Marlowe Akten trug, hat dort eine Stadt vor dem Vergessen bewahrt, je nachdem, wen man fragt. Das Revier lässt ausrichten, das Büro im hinteren Flügel stehe noch leer.',
    'A letter reaches us from Varrowmouth with a copy of the old shipping note from Case 9. The investigator who once carried files for Inspector Marlowe has saved a town there from being forgotten, depending on whom you ask. The precinct sends word that the office in the back wing is still empty.']);

// --- Ruf beim Revier (Ansehen, campaign.json ranks) --------------------------------------------------------------------
const RAENGE = [
  [20, ['Neuer Hilfsermittler im Revier', 'New assistant investigator at the precinct'],
    ['Das Revier an der Ashgrove Lane hat einen Hilfsermittler mehr. Die Constables zeigen ihm ihre Dienstbücher, was sie nach eigener Aussage „nicht bei jedem“ tun. Der Kurier hat nachgefragt, bei wem sonst. Die Antwort war ein Schulterzucken.',
      'The precinct has one more assistant investigator. The constables show the newcomer their duty books, which by their own account they do "not do for everyone". The Courier asked who else. The answer was a shrug.']],
  [35, ['Revier befördert Ermittler', 'Precinct promotes investigator'],
    ['Inspektorin Marlowe hat einem jungen Ermittler die Unglücksakten des Archivs geöffnet. Zeugen, die früher die Tür zuschlugen, bitten ihn jetzt herein. Der Kurier begrüßt jede Beförderung, die auf Arbeit beruht, und hofft, dass es diesmal eine ist.',
      'Inspector Marlowe has opened the archive\'s misfortune files to a young investigator. Witnesses who used to slam the door now invite the investigator in. The Courier welcomes any promotion based on work, and hopes this is one.']],
  [50, ['Vertrauter der Inspektorin', 'In the Inspector\'s confidence'],
    ['Wer im Revier hinter verschlossener Tür mit der Inspektorin spricht, ist selten jemand, über den man schreibt. Diesmal schon: Ein Ermittler, den vor einem Jahr niemand kannte, liest versiegelte Akten. Verdächtige, so hört man, gestehen bei ihm schneller. Der Kurier hofft, nur die richtigen.',
      'Whoever speaks with the Inspector behind closed doors at the precinct is rarely someone one writes about. This time it is: an investigator nobody knew a year ago reads sealed files. Suspects, one hears, confess faster in front of this investigator. The Courier hopes only the right ones.']],
  [70, ['Ganz Kettlegate kennt den Namen', 'All of Kettlegate knows the name'],
    ['Inspektorin Marlowe hat einem Ermittler ein eigenes Büro im hinteren Flügel überlassen, mit Lagerschrank. Für das Revier ist das ungefähr so viel wie ein Orden. Am Altmarkt wird der Name inzwischen genannt, wenn Kinder Detektiv spielen. Der Kurier rät dennoch zur Vorsicht: Berühmte Leute haben berühmte Feinde.',
      'Inspector Marlowe has given an investigator an office of their own in the back wing, with a storage cupboard. For the precinct, that is about as much as a medal. At the Old Market, the name is now called out when children play detective. The Courier nonetheless advises caution: famous people have famous enemies.']],
];
// Nach Fall 9 wirst du gesucht: keine Beförderungsmeldungen mehr (Ansehen aus dem Fall-9-Ende käme sonst mit dem Steckbrief)
for (const [min, titel, text] of RAENGE) meldung(`ruf_${min}`, 'kurier', { requires_honor: min, hide_if_flags: ['kapitel1_done'] }, titel, text);

// --- Fahndung und Festnahme (core/Wanted.js) ---------------------------------------------------------------------------
meldung('gesucht_kettlegate', 'kurier', { requires_flags: ['kapitel1_done', 'hg_in_kettlegate'], requires_wanted: 3, sets_flags: ['ze_gesucht_kettlegate'], hide_if_flags: ['ze_gesucht_kettlegate'] },
  ['Revier sucht einen der eigenen Leute', 'Precinct seeks one of its own'],
  ['Seit gestern hängen Steckbriefe an den Laternen der Ashgrove Lane, und das Gesicht darauf kennt man aus dem Revier. Constable Price spricht von „notwendiger Sorgfalt“. Leser, die den Gesuchten sehen, sollen das Revier verständigen. Leser, die ihn kennen, schreiben uns, er habe ihnen einmal geholfen.',
    'Since yesterday, wanted posters have been hanging on the lamps of Ashgrove Lane, and the face on them is known from the precinct. Constable Price speaks of "necessary diligence". Readers who see the wanted person should inform the precinct. Readers who know them write to us that this person once helped them.']);
meldung('gesucht_wexmoor', 'bote', { requires_flags: ['hg_in_wexmoor'], requires_wanted: 3, sets_flags: ['ze_gesucht_wexmoor'], hide_if_flags: ['ze_gesucht_wexmoor'] },
  ['Grauspäher suchen Fremden', 'Grey Scouts seek a stranger'],
  ['Das Lichtamt hat die Grauspäher verdoppelt. Gesucht wird ein Fremder aus Kettlegate, der den Laternen ausweicht. Der Bote erinnert daran, dass Fremde in Wexmoor immer zuerst verdächtig sind und erst später nützlich. Wer ihn beherbergt, möge wenigstens die Fensterläden schließen.',
    'The Lamp Office has doubled the Grey Scouts. They are looking for a stranger from Kettlegate who avoids the lamps. The Messenger reminds readers that strangers in Wexmoor are always suspicious first and useful only later. Whoever shelters the stranger should at least close the shutters.']);
meldung('festnahme_wexmoor', 'bote', { requires_flags: ['ze_festnahme', 'hg_in_wexmoor'], sets_flags: ['ze_festnahme_bericht'], hide_if_flags: ['ze_festnahme_bericht'] },
  ['Fremder im Wachhaus', 'Stranger in the watch house'],
  ['Die Grauspäher melden eine Festnahme. Der Fremde aus Kettlegate verbrachte die Nacht im Wachhaus, das nach nassem Wachs und kaltem Ruß riecht. Ob er noch dort ist, wollte das Lichtamt nicht sagen. Der Bote vermutet: eher nicht. Die Zellen in Wexmoor waren nie so dicht wie ihr Ruf.',
    'The Grey Scouts report an arrest. The stranger from Kettlegate spent the night in the watch house, which smells of wet wax and cold soot. The Lamp Office would not say whether the stranger is still there. The Messenger suspects: probably not. The cells in Wexmoor were never as tight as their reputation.']);
meldung('festnahme_kettlegate', 'kurier', { requires_flags: ['ze_festnahme', 'hg_in_kettlegate'], sets_flags: ['ze_festnahme_bericht'], hide_if_flags: ['ze_festnahme_bericht'] },
  ['Festnahme vor dem eigenen Revier', 'Arrest outside one\'s own precinct'],
  ['Constables haben jemanden festgenommen, der bis vor Kurzem selbst Akten durch dieses Revier trug. Die Zelle kannte der Festgenommene nach eigener Aussage bisher nur von außen. Das Revier äußert sich nicht. Der Kurier erinnert: Festgenommen ist nicht verurteilt.',
    'Constables have arrested someone who until recently carried files through this very precinct. By their own account, the detainee had only ever seen the cell from the outside. The precinct makes no comment. The Courier reminds readers: arrested is not convicted.']);

// --- Sequenz: Stadtgespräch, im Blatt der Stadt, in der man gerade ist -------------------------------------------------
// Eine Meldung je Stufe (`ze_seq<n>`); nur solange Spieler 1 noch auf dieser Stufe steht (kein Nachtrag alter Stufen).
const SEQ = {
  7: { kurier: [['Seltsame Begabung am Altmarkt', 'Strange talent at the Old Market'],
    ['Händler am Altmarkt berichten von einem Kunden, der Dinge bemerkt, die man nicht bemerken sollte: einen falschen Boden in der Kiste, eine Lüge im Lächeln. Der Kurier hält das für gute Ermittlungsarbeit. Die Händler halten es für etwas anderes und rücken ihre Waren zurecht.',
      'Traders at the Old Market report a customer who notices things one should not notice: a false bottom in a crate, a lie in a smile. The Courier considers it good detective work. The traders consider it something else and straighten their wares.']] },
  6: {
    kurier: [['Gerede um einen Ermittler', 'Talk about an investigator'],
      ['In den Gassen um St. Ebba erzählt man sich von einem Ermittler, der im Dunkeln sicherer geht als andere bei Tag. Der Kurier hat nachgefragt. Die Leute, die es erzählen, wollen dabei nicht genannt werden. Die Leute, die es bestreiten, auch nicht.',
        'In the alleys around St. Ebba, people tell of an investigator who walks more surely in the dark than others by day. The Courier asked around. Those who tell the story do not want to be named. Neither do those who deny it.']],
    bote: [['Der Fremde ist mehr als fremd', 'The stranger is more than strange'],
      ['Am Bojenhafen sagen die Alten, der Fremde aus Kettlegate werfe zwei Schatten, wenn die Laternen flackern. Das Lichtamt nennt das eine optische Täuschung. Der Bote rät trotzdem, ihm nicht auf den Schatten zu treten.',
        'At the Buoy Harbour the old folk say the stranger from Kettlegate casts two shadows when the lamps flicker. The Lamp Office calls it an optical illusion. The Messenger nonetheless advises against stepping on that shadow.']],
  },
  5: {
    kurier: [['Revier dementiert Gerüchte', 'Precinct denies rumours'],
      ['Das Revier dementiert, dass einer seiner Ermittler „nicht mehr ganz gewöhnlich“ sei. Ein Dementi dieser Art hat der Kurier zuletzt vor dem Brand der Gießerei gedruckt. Wir drucken es wieder und behalten den Ermittler im Auge.',
        'The precinct denies that one of its investigators is "no longer entirely ordinary". The Courier last printed a denial of this kind before the foundry fire. We print it again and keep an eye on the investigator.']],
    bote: [['Moorleute sprechen von einem Pfadgänger', 'Moor folk speak of a Pathwalker'],
      ['In den Torfbrüchen sagt man das Wort jetzt laut: Pfadgänger. Der Fremde aus Kettlegate, heißt es, habe das Moor nicht mehr gefürchtet, sondern das Moor ihn. Der Bote druckt solche Sätze nur, wenn drei Leute sie unabhängig sagen. Es waren elf.',
        'In the Peat Pits the word is said aloud now: Pathwalker. The stranger from Kettlegate, they say, no longer fears the moor; the moor fears the stranger. The Messenger only prints such sentences when three people say them independently. It was eleven.']],
    dunscarer_kalkblatt: [['Berichtigung: kein gewöhnlicher Besucher', 'Correction: no ordinary visitor'],
      ['Wir schrieben letzte Woche von einem gewöhnlichen Besucher aus dem Norden. Das berichtigen wir hiermit. Arbeiter im Klopfbruch sahen ihn Stein mit bloßen Händen halten, der für vier Mann gedacht war. Mabel lässt ausrichten, er esse trotzdem wie einer.',
        'Last week we wrote of an ordinary visitor from the north. We hereby correct that. Workers in the Knock Quarry saw the visitor hold stone meant for four men with bare hands. Mabel sends word that the visitor still eats like anyone else.']],
  },
  3: {
    kurier: [['Ein Heiliger in der Ashgrove Lane?', 'A saint on Ashgrove Lane?'],
      ['Die Kirche von St. Ebba weigert sich, das Wort zu benutzen. Die Leute in der Ashgrove Lane benutzen es trotzdem. Wer früher hier Akten trug, kehrt als etwas zurück, das Laternen ohne Gas zum Leuchten bringt. Der Kurier bleibt nüchtern. Es fällt schwer.',
        'The church of St. Ebba refuses to use the word. The people on Ashgrove Lane use it anyway. Whoever used to carry files here returns as something that makes lamps glow without gas. The Courier remains sober. It is not easy.']],
    bote: [['Das Moor verneigt sich', 'The moor bows'],
      ['Torfstecher schwören, das Schilf habe sich geneigt, als der Fremde aus Kettlegate vorüberging. Das Lichtamt hat keine Erklärung, nur eine Bitte: niemand möge ihm folgen. Der Bote empfiehlt, die Bitte zu befolgen und hinterher alles aufzuschreiben.',
        'Peat cutters swear the reeds bent as the stranger from Kettlegate passed. The Lamp Office has no explanation, only a request: nobody should follow the stranger. The Messenger recommends obeying the request and writing everything down afterwards.']],
    dunscarer_kalkblatt: [['Berichtigung zur Sequenz eines Besuchers', 'Correction concerning a visitor\'s sequence'],
      ['Wir nannten ihn Halbgott. Das war, wie uns die Kirche schriftlich mitteilt, zu wenig. Das Kalkblatt korrigiert: Heiliger. Die Schicht im Klopfbruch hat beschlossen, an seinem Weg nicht mehr zu klopfen. Es sei unhöflich, und es antworte jemand.',
        'We called the visitor a demigod. That, as the church informs us in writing, was too little. The Lime Sheet corrects: saint. The shift in the Knock Quarry has decided to stop knocking along that path. It is impolite, and something answers.']],
    calderwicker_anzeiger: [['Eintrag: Heiliger, nicht gefallen', 'Entry: saint, not fallen'],
      ['Eintrag unter „Besucher“: ein Heiliger, Herkunft Kettlegate, Zustand nicht gefallen. Vera Darnell hat die Zeile zweimal geprüft. Der Anzeiger vermerkt, dass in Calderwick bisher nur Heilige verzeichnet waren, die von oben kamen. Dieser kam von unten.',
        'Entry under "visitors": a saint, origin Kettlegate, condition not fallen. Vera Darnell checked the line twice. The Gazette notes that so far Calderwick has only recorded saints who came from above. This one came from below.']],
    briarholter_kurblatt: [['Ein besonderer Kurgast', 'A special spa guest'],
      ['Briarholt begrüßt einen Kurgast, der keine Kur braucht. Die Kessel laufen ruhiger, wenn er in der Nähe ist, berichtet die Klinik, und die Patienten schlafen besser. Das Kurblatt bittet, ihn nicht um Heilung anzusprechen. Er hat es schon dreimal getan, und die Klinik ist besorgt um ihre Preise.',
        'Briarholt welcomes a spa guest who needs no cure. The boilers run more quietly when the guest is near, the clinic reports, and the patients sleep better. The Spa Sheet asks that the guest not be approached for healing. It has already happened three times, and the clinic is concerned about its prices.']],
    [PEGELBLATT]: [['Pegel schwankt bei Besuch', 'Level fluctuates during visit'],
      ['Pegel: unregelmäßig. Seit ein Heiliger aus dem Binnenland in der Stadt ist, weicht die Flut um eine Handbreit von der Tafel ab. Der Pegelrat hat eine Kommission eingesetzt. Das Pegelblatt hat eine Frage: Warum erst jetzt?',
        'Level: irregular. Since a saint from inland arrived in town, the tide deviates from the table by a hand\'s breadth. The Tide Council has appointed a commission. The Tide Sheet has one question: why only now?']],
  },
  1: {
    kurier: [['Kettlegate hat einen Erzengel', 'Kettlegate has an Archangel'],
      ['Der Kurier hat lange überlegt, ob er diese Überschrift druckt. Die Glocken von St. Ebba haben heute Morgen ohne Läuter geschlagen, und der Nebel über dem Kanal hat sich geteilt, als jemand die Ashgrove Lane hinunterging. Wir drucken sie. Inspektorin Marlowe lässt ausrichten, das Büro im hinteren Flügel bleibe trotzdem reserviert.',
        'The Courier thought long about whether to print this headline. The bells of St. Ebba rang this morning without a ringer, and the fog over the canal parted when someone walked down Ashgrove Lane. We print it. Inspector Marlowe sends word that the office in the back wing remains reserved regardless.']],
    bote: [['Das Moor schweigt vor Ehrfurcht', 'The moor falls silent in awe'],
      ['Seit gestern quaken keine Frösche, läuten keine Bojen, flüstert kein Schilf. Wexmoor hält den Atem an, weil ein Erzengel durch die Stadt ging. Der Bote rät, nicht hinzusehen. Der Bote hat selbst hingesehen und bereut nichts.',
        'Since yesterday no frogs croak, no buoys ring, no reeds whisper. Wexmoor holds its breath because an Archangel walked through the town. The Messenger advises against looking. The Messenger looked anyway and regrets nothing.']],
    dunscarer_kalkblatt: [['Keine Berichtigung nötig', 'No correction necessary'],
      ['Zum ersten Mal in seiner Geschichte druckt das Kalkblatt eine Meldung, die es nicht berichtigen wird: Ein Erzengel steht in Dunscar. Der Kalk an den Wänden der Schächte leuchtet, wo er vorbeiging. Mabel stellt einen Teller hin. Ob er isst, ist nicht bekannt.',
        'For the first time in its history, the Lime Sheet prints a report it will not correct: an Archangel stands in Dunscar. The lime on the walls of the shafts glows along the Archangel\'s path. Mabel puts out a plate. Whether it will be eaten is not known.']],
    calderwicker_anzeiger: [['Eintrag ohne Spalte', 'Entry without a column'],
      ['Eintrag: ein Erzengel, nicht gefallen. Das Register hat keine Spalte für diesen Fall, und der Anzeiger hat keine Vorlage für diese Überschrift. Wir setzen sie trotzdem, in der größten Type, die die Setzergasse hergibt. Gegenzeichnung: nicht erforderlich.',
        'Entry: an Archangel, not fallen. The register has no column for this case, and the Gazette has no template for this headline. We set it anyway, in the largest type the Typesetters\' Lane can provide. Countersignature: not required.']],
    briarholter_kurblatt: [['Ruhe ist jetzt wirklich erforderlich', 'Calm is now truly required'],
      ['Das Kurblatt hat oft um Ruhe gebeten. Heute bitten wir mit Nachdruck: Ein Erzengel weilt in Briarholt. Die Kessel stehen still, die Wärme kommt trotzdem. Kurgäste werden gebeten, nicht zu knien. Die Böden sind kalt.',
        'The Spa Sheet has often asked for calm. Today we ask emphatically: an Archangel is staying in Briarholt. The boilers stand still, yet the warmth comes anyway. Spa guests are asked not to kneel. The floors are cold.']],
    [PEGELBLATT]: [['Das Meer hält inne', 'The sea pauses'],
      ['Pegel: angehalten. Seit heute Morgen bewegt sich die Flut nicht, weder hinein noch hinaus. Ein Erzengel steht am Anleger und sieht aufs Wasser. Das Pegelblatt druckt keine Tafel, bis er weitergeht.',
        'Level: halted. Since this morning the tide has not moved, neither in nor out. An Archangel stands at the landing and looks at the water. The Tide Sheet will print no table until the Archangel moves on.']],
  },
};
for (const [n, blaetter] of Object.entries(SEQ)) {
  for (const [blatt, [titel, text]] of Object.entries(blaetter)) {
    const stadt = Object.keys(ECHO_BLATT).find((c) => ECHO_BLATT[c] === blatt);
    meldung(`seq${n}_${stadt}`, blatt, { requires_einer_seq: Number(n), requires_seq_ab: Number(n), requires_flags: [`hg_in_${stadt}`], hide_if_flags: [`ze_seq${n}`], sets_flags: [`ze_seq${n}`] }, titel, text);
  }
}

// --- Ankunft: der Ruf eilt voraus (Ansehen ab 50 = berühmt) ------------------------------------------------------------
// [Stadt, Flag des vorigen Kapitels, Flag des eigenen Kapitels (danach kein Nachtrag mehr), berühmt, unbekannt]
const ANKUNFT = [
  ['wexmoor', 'kapitel1_done', 'kapitel2_done',
    [[{ requires_flags: [K1_SIEG] }, ['Berühmter Ermittler in Wexmoor', 'Famous investigator in Wexmoor'],
      ['Der Ermittler, der in Kettlegate Starling zu Fall brachte, ist mit dem Zug in Wexmoor angekommen. Das Lichtamt lässt ihn freundlich grüßen und genau beobachten. Der Bote hält das für die gewohnte Wexmoorer Gastfreundschaft.',
        'The investigator who brought Starling down in Kettlegate has arrived in Wexmoor by train. The Lamp Office sends its friendly greetings and watches the visitor closely. The Messenger considers this the customary Wexmoor hospitality.']],
    // Codex PP S3: Ohne Sieg über Starling kein „zu Fall brachte“ (Niederlage, Razzia, Vey)
    [{ hide_if_flags: [K1_SIEG] }, ['Berühmter Ermittler in Wexmoor', 'Famous investigator in Wexmoor'],
      ['Der Ermittler, von dem in Kettlegate jede Schenke spricht, ist mit dem Zug in Wexmoor angekommen. Das Lichtamt lässt ihn freundlich grüßen und genau beobachten. Der Bote hält das für die gewohnte Wexmoorer Gastfreundschaft.',
        'The investigator every tavern in Kettlegate is talking about has arrived in Wexmoor by train. The Lamp Office sends its friendly greetings and watches the visitor closely. The Messenger considers this the customary Wexmoor hospitality.']]],
    [['Ein Fremder mit dem Zug', 'A stranger by train'],
      ['Mit dem Zug kam ein Fremder aus Kettlegate. Niemand kennt seinen Namen, und er stellt Fragen, als hätte er ein Recht darauf. Der Bote empfiehlt, ihm freundlich zu antworten und nichts zu sagen.',
        'A stranger from Kettlegate came by train. Nobody knows the stranger\'s name, and the stranger asks questions as though entitled to answers. The Messenger recommends answering kindly and saying nothing.']]],
  ['dunscar', 'kapitel2_done', 'kapitel3_done',
    // Logikprüfung QA-K3-05: Verhaftung und gelöschtes Feuer getrennt melden (das Moor schweigt nach keinem der beiden)
    [[{ hide_if_flags: ['k2_end_lichtmeister', 'k2_end_meer', 'k2_end_moor'] }, ['Ein Name aus dem Norden', 'A name from the north'],
      ['Mit dem Zug kam heute ein Besucher, dessen Name sogar bis Dunscar gedrungen ist: der Ermittler aus Kettlegate, der in Wexmoor die Lichtmeisterin hinter Gitter brachte. Das Kalkblatt druckt den Namen nicht. Hier unten zählt, was einer tut, nicht was über ihn geschrieben steht. Das gilt auch für uns.',
        'A visitor came by train today whose name has reached even Dunscar: the investigator from Kettlegate who put the Lightmistress behind bars in Wexmoor. The Lime Sheet does not print the name. Down here, what counts is what someone does, not what is written about them. That goes for us too.']],
    // Codex PP M4: Beim Ring und bei der Flucht schweigt das Moor nicht
    [{ requires_flags: ['k2_end_lichtmeister'] }, ['Ein Name aus dem Norden', 'A name from the north'],
      ['Mit dem Zug kam heute ein Besucher, dessen Name sogar bis Dunscar gedrungen ist: der Ermittler aus Kettlegate, der in Wexmoor das Lichtamt übernahm. Das Kalkblatt druckt den Namen nicht. Hier unten zählt, was einer tut, nicht welches Amt er trägt. Das gilt auch für uns.',
        'A visitor came by train today whose name has reached even Dunscar: the investigator from Kettlegate who took over the Lamp Office in Wexmoor. The Lime Sheet does not print the name. Down here, what counts is what someone does, not which office they hold. That goes for us too.']],
    [{ requires_flags: ['k2_end_meer'] }, ['Ein Name aus dem Norden', 'A name from the north'],
      ['Mit dem Zug kam heute ein Besucher, dessen Name sogar bis Dunscar gedrungen ist: der Ermittler aus Kettlegate, der den Grauspähern in Wexmoor übers Moor entwischte. Das Kalkblatt druckt den Namen nicht. Hier unten zählt, was einer tut, nicht was über ihn geschrieben steht. Das gilt auch für uns.',
        'A visitor came by train today whose name has reached even Dunscar: the investigator from Kettlegate who slipped away from the Grey Scouts across the moor in Wexmoor. The Lime Sheet does not print the name. Down here, what counts is what someone does, not what is written about them. That goes for us too.']],
    [{ requires_flags: ['k2_end_moor'] }, ['Ein Name aus dem Norden', 'A name from the north'],
      ['Mit dem Zug kam heute ein Besucher, dessen Name sogar bis Dunscar gedrungen ist: der Ermittler aus Kettlegate, der in Wexmoor das Leuchtfeuer löschte. Das Kalkblatt druckt den Namen nicht. Hier unten zählt, was einer tut, nicht was über ihn geschrieben steht. Das gilt auch für uns.',
        'A visitor came by train today whose name has reached even Dunscar: the investigator from Kettlegate who put out the beacon in Wexmoor. The Lime Sheet does not print the name. Down here, what counts is what someone does, not what is written about them. That goes for us too.']]],
    [['Neuer Fahrgast ohne Schicht', 'New passenger without a shift'],
      ['Am Endbahnhof stieg ein Fahrgast aus, der keiner Schicht zugeteilt ist. Er kommt von oben, aus dem Norden, und sieht sich um wie jemand, der etwas sucht. Berichtigung vorab: Wir wissen nicht, was.',
        'At the terminus a passenger got off who is not assigned to any shift. The passenger comes from up north and looks around like someone searching for something. Correction in advance: we do not know what.']]],
  ['calderwick', 'kapitel3_done', 'kapitel4_done',
    [['Eintrag: Gefallener mit Ruf', 'Entry: fallen one with a reputation'],
      ['Eintrag ins Fallbuch: ein Gefallener aus Kettlegate, über den in drei Städten geschrieben wurde. Vera Darnell vermerkt, dass Ruf beim Fallen nicht bremst. Der Anzeiger vermerkt, dass er beim Aufstehen hilft.',
        'Entry in the Book of the Fallen: a fallen one from Kettlegate who has been written about in three cities. Vera Darnell notes that reputation does not slow a fall. The Gazette notes that it helps when getting up.']],
    [['Eintrag: ein weiterer Gefallener', 'Entry: another fallen one'],
      ['Eintrag ins Fallbuch: ein Gefallener, Herkunft Kettlegate, sonst ohne Vermerk. Der Anzeiger führt ihn unter „neu“, bis jemand etwas Besseres einträgt.',
        'Entry in the Book of the Fallen: a fallen one, origin Kettlegate, otherwise without remark. The Gazette files the newcomer under "new" until somebody enters something better.']]],
  ['briarholt', 'kapitel4_done', 'kapitel5_done',
    [['Prominenter Gast eingetroffen', 'Prominent guest arrived'],
      ['Briarholt begrüßt einen Gast, dessen Name aus Kettlegate bis zur Kur vorausgeeilt ist. Die Klinik bittet, ihn nicht zu stören. Das Kurblatt bittet ihn, die Klinik nicht zu stören. Beides dient der Ruhe.',
        'Briarholt welcomes a guest whose name has hurried ahead from Kettlegate all the way to the spa. The clinic asks that the guest not be disturbed. The Spa Sheet asks the guest not to disturb the clinic. Both serve calm.']],
    [['Neuer Gast mit der Linie', 'New guest by the line'],
      ['Mit der Linie aus Calderwick kam ein Gast, der nicht krank aussieht. Das Kurblatt erinnert: Auch Gesunde sind willkommen, solange sie sich ruhig verhalten.',
        'A guest who does not look ill came on the line from Calderwick. The Spa Sheet reminds readers: the healthy are welcome too, as long as they behave calmly.']]],
  ['varrowmouth', 'kapitel6_done', 'kapitel7_done',
    [['Ankunft aus dem Binnenland', 'Arrival from inland'],
      ['Pegel: steigend. Mit der Fähre kam jemand, über den im Binnenland gesprochen wird: Kettlegate, Wexmoor, Dunscar, ein Thron. Der Pegelrat hat den Namen schon im Register gefunden, bevor die Fähre anlegte. Das Pegelblatt fragt nicht, wie.',
        'Level: rising. Someone people talk about inland came by ferry: Kettlegate, Wexmoor, Dunscar, a throne. The Tide Council found the name in the register before the ferry docked. The Tide Sheet does not ask how.']],
    [['Neuer Name am Anleger', 'New name at the landing'],
      ['Pegel: steigend. Am Anleger ist jemand von der Fähre gestiegen. Der Name stand schon im Register. Das Pegelblatt vermerkt das ohne Kommentar, wie alles, was im Register steht.',
        'Level: rising. Someone has stepped off the ferry at the landing. The name was already in the register. The Tide Sheet records this without comment, like everything in the register.']]],
];
for (const [stadt, vorher, eigen, beruehmt, unbekannt] of ANKUNFT) {
  const blatt = ECHO_BLATT[stadt];
  const b = (extra) => ({ requires_flags: [vorher, `hg_in_${stadt}`], hide_if_flags: [`ze_ankunft_${stadt}`, eigen], sets_flags: [`ze_ankunft_${stadt}`], ...extra });
  // berühmt: [titel, text] oder Varianten [[bedingung, titel, text], …] (Codex PP 21.12.: Ruf passt zum tatsächlichen Ausgang)
  const varianten = beruehmt[0]?.[0] && typeof beruehmt[0][0] === 'object' && !Array.isArray(beruehmt[0][0]) ? beruehmt : [[{}, ...beruehmt]];
  varianten.forEach(([bed, titel, text], i) => {
    const basis = b({ requires_honor: 50 });
    meldung(`ankunft_${stadt}_beruehmt${i ? `_${i}` : ''}`, blatt, { ...basis, ...bed, requires_flags: [...basis.requires_flags, ...(bed.requires_flags ?? [])], hide_if_flags: [...basis.hide_if_flags, ...(bed.hide_if_flags ?? [])] }, titel, text);
  });
  meldung(`ankunft_${stadt}`, blatt, b({ max_honor: 50 }), ...unbekannt);
}

/** Alle Meldungen als Zeitungsausgaben (deutsch, wie die übrigen Daten). */
export function zeitungEcho() {
  return ECHO.map(({ id, zeitung, b, titel, text }) => ({ id, zeitung, ...b, title: titel[0], text: text[0], kurz: [FUSS[zeitung][0]], echo: true }));
}

/** Wörterbuch deutsch → englisch (tools/i18n-zeitung-echo.mjs). */
export function zeitungEchoWoerterbuch() {
  const w = {};
  for (const [de, en] of Object.values(ECHO_NAMEN)) w[de] = en;
  for (const [de, en] of Object.values(FUSS)) w[de] = en;
  for (const { titel, text } of ECHO) { w[titel[0]] = titel[1]; w[text[0]] = text[1]; }
  return w;
}

/** Abgeleitete Flaggen (core/Newspapers.js): `ze_festnahme` nach der ersten Festnahme. */
export function echoFlaggen(state) {
  return { ze_festnahme: (state.arrests ?? 0) > 0 };
}
