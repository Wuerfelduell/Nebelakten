/**
 * Mehr Geplauder der Einwohner (2026-11-29): In allen Städten reden die Leute mehr, untereinander und im Vorbeigehen,
 * und sie reagieren auf das, was gerade ist: Tageszeit, Wetter, Nebelnacht, Jahreszeit und Feste, das Kapitel (wer schon
 * weiter war, wird darauf angesprochen), die eigenen Taten (erledigte Fälle, Nebenaufgaben, Kapitelenden), das Ansehen,
 * die Fahndung, die Sequenz, der Mitspieler und der Rivale.
 *
 * Reine Kulisse, keine Werte: Es kommen nur Sätze dazu, alle bestehenden Systeme bleiben, wie sie sind.
 *  - Sätze (EG_SAETZE) laufen zweimal: als Gerede der stehenden Figuren (content.gossip, WorldScene.updateGossip) auf den
 *    öffentlichen Karten der Stadt (EG_KARTEN) und als Gemurmel der Passanten (world/DunscarPassanten.js).
 *  - Gespräche (EG_GESPRAECHE) führen zwei Passanten, die sich begegnen, oder zwei Gäste in der Schenke.
 *  - Bedingungen je Eintrag: `wann` (morgen/mittag/abend/nacht, wie tagesabschnitt), `wetter` (Arten aus core/Wetter.js),
 *    `nebelnacht`, `ende` (eines dieser Kapitel-/Fallenden erreicht), `rivalenstand` (Stand des eigenen Rivalen) und `if`
 *    (alles, was GameState.meets kennt: Flags, Quests, Ansehen, Fahndung, Sequenz, Mitspieler …).
 *  - Gegen Wiederholung: Bedingte Sätze werden bevorzugt, die Welt merkt sich die zuletzt gehörten Sätze und Gespräche.
 *
 * Texte stehen als [deutsch, englisch]; egWoerterbuch() erzeugt src/i18n/en/einwohner_geplauder.json (der Test prüft Gleichheit).
 */
import { tagesabschnitt } from './dunscarPassanten.js';

const T = (de, en) => [de, en];
const NACHT = ['nacht'];
const MORGEN = ['morgen'];
const ABEND = ['abend'];
const TAG = ['morgen', 'mittag'];
const NASS = ['regen', 'sturm'];

/** Öffentliche Karten je Stadt, auf denen die stehenden Figuren das neue Gerede sprechen (Briarholt auch __warm). */
export const EG_KARTEN = {
  kettlegate: ['ashgrove', 'docks', 'altmarkt', 'tavern', 'nachtmarkt', 'nordtor', 'ankerhof', 'revier', 'pfandhaus', 'bestatter', 'theater'],
  wexmoor: ['wx_bahnhof', 'wx_salzmarkt', 'wx_bojenhafen', 'wx_oberstadt', 'wx_pfahldorf', 'wx_glocke', 'wx_torfstich'],
  dunscar: ['ds_endbahnhof', 'ds_schwellenring', 'ds_arbeiterbogen', 'ds_kalkmarkt', 'ds_speisewagen', 'ds_teesaal', 'ds_gasthaus', 'ds_lohnbuero', 'ds_bruchstufen', 'ds_signalhang'],
  calderwick: ['cw_gleisfuss', 'cw_setzergasse', 'cw_quittungsmarkt', 'cw_roehrenhof', 'cw_witwenterrasse', 'cw_kueche', 'cw_pfandhaus', 'cw_gepaeckhalle'],
  briarholt: ['bh_kutschenhof', 'bh_kesselgrund', 'bh_winterpromenade', 'bh_glasgaerten', 'bh_stillenhaeuser', 'bh_speisesaal'],
  varrowmouth: ['vm_zollhafen', 'vm_stegviertel', 'vm_schlickgassen', 'vm_oberstrasse'],
};

/** Ankunfts-Flag je Stadt: vorher redet dort niemand über dich (Kettlegate ab Spielbeginn). */
const ANKUNFT = { kettlegate: null, wexmoor: 'k2_arrived', dunscar: 'k3_arrived', calderwick: 'k4_arrived', briarholt: 'k5_arrived', varrowmouth: 'k6_arrived' };

/** Sätze, die in jeder Stadt passen (Wetter, Nacht, Ruf, Fahndung, Sequenz, Mitspieler, Rivale). */
const ALLE = [
  { text: T('Bei dem Wetter bleibt man besser, wo man ist.', 'In this weather you’d better stay where you are.'), wetter: NASS },
  { text: T('Der Regen findet jede Ritze. Und jeden Kragen.', 'The rain finds every crack. And every collar.'), wetter: ['regen'] },
  { text: T('Hörst du, wie der Wind an den Dachrinnen reißt?', 'Hear the wind tearing at the gutters?'), wetter: ['sturm'] },
  { text: T('Heute friert sogar der Atem fest.', 'Today even your breath freezes solid.'), wetter: ['frost'] },
  { text: T('Bei Nebel sind alle Gesichter gleich. Das gefällt nicht jedem.', 'In fog all faces look the same. Not everyone likes that.'), wetter: ['nebel'] },
  { text: T('Endlich mal klarer Himmel. Ich trau ihm nicht.', 'Clear skies for once. I don’t trust them.'), wetter: ['klar'], wann: TAG },
  { text: T('Heute Nacht ist der Nebel anders. Dicker. Hungriger.', 'The fog is different tonight. Thicker. Hungrier.'), nebelnacht: true },
  { text: T('Nebelnacht. Wer jetzt noch draußen ist, hat einen Grund.', 'A fog night. Anyone still out now has a reason.'), nebelnacht: true },
  { text: T('Man sagt, in solchen Nächten zahlen die Biester doppelt. Mit Blut, meistens.', 'They say on nights like this the beasts pay double. In blood, mostly.'), nebelnacht: true },
  { text: T('So spät noch unterwegs? Ich auch. Fragen wir uns nicht.', 'Out this late? Me too. Let’s not ask each other.'), wann: NACHT },
  { text: T('Früh auf den Beinen, was? Die Stadt schläft noch halb.', 'Up early, eh? The town’s still half asleep.'), wann: MORGEN },
  { text: T('Bald gehen die Lampen an. Dann wird’s ehrlicher hier.', 'The lamps go on soon. Then it gets more honest round here.'), wann: ABEND },
  { text: T('Schau, da drüben. Von dem Gesicht reden alle. Freundlich gucken.', 'Look over there. That’s the face everyone talks about. Look friendly.'), if: { requires_honor: 50 } },
  { text: T('Mit dir legt sich keiner mehr an, hört man.', 'Nobody picks a fight with you anymore, so I hear.'), if: { requires_honor: 70 } },
  { text: T('Neu hier? Dann pass auf deine Taschen auf.', 'New here? Then mind your pockets.'), if: { max_honor: 20 } },
  { text: T('Dein Gesicht hängt am Brett bei der Wache. Gut getroffen.', 'Your face is on the board at the watch house. Good likeness.'), if: { requires_wanted: 1 } },
  { text: T('Ich hab dich nicht gesehen. Du mich auch nicht.', 'I didn’t see you. You didn’t see me either.'), if: { requires_wanted: 2 } },
  { text: T('Seltsam. Wenn du vorbeigehst, flackern die Lampen.', 'Strange. When you walk past, the lamps flicker.'), if: { requires_seq: 4 } },
  { text: T('Mein Hund jault, sobald du in der Nähe bist.', 'My dog howls as soon as you’re near.'), if: { requires_seq: 3 } },
  { text: T('Ich träume von dir. Ich kenne dich gar nicht.', 'I dream of you. I don’t even know you.'), if: { requires_seq: 2 } },
  { text: T('Ihr zwei seid immer zusammen unterwegs, oder?', 'You two always go about together, don’t you?'), if: { requires_flags: ['koop_aktiv'] } },
  { text: T('Vorhin hat einer nach dir gefragt. Sah dir ähnlich, nur eiliger.', 'Someone asked after you earlier. Looked like you, only in more of a hurry.'), rivalenstand: 'rivale' },
  { text: T('Dein Schatten von neulich war hier. Soll dir sagen: Rücken ist frei.', 'Your shadow from the other day was here. Said to tell you: your back is covered.'), rivalenstand: 'verbuendet' },
];

/** Sätze je Stadt. */
const SAETZE = {
  kettlegate: [
    { text: T('Die Gaslaternen in Ashgrove brennen wieder. Wer hätte das gedacht.', 'The gas lamps in Ashgrove are burning again. Who’d have thought.'), if: { requires_quests_done: ['case_01'], hide_if_flags: ['c1_wrong'] } }, // falsch gelöst: die zweite Laterne erlischt
    { text: T('Man redet vom neuen Gesicht im Revier. Bringt die Toten zum Reden, sagt man.', 'People talk about the new face at the station. Makes the dead talk, they say.'), if: { requires_quests_done: ['case_02'] } },
    { text: T('Das Revier hat gründlich ausgemistet. Keiner singt mehr für Vey.', 'The station’s had a proper clear-out. Nobody sings for Vey anymore.'), if: { requires_quests_done: ['case_03'], hide_if_flags: ['c3_wrong'] } }, // falsch gelöst: Holt fliegt, Rook bleibt
    { text: T('Die Uhr am Nordtor schlägt wieder richtig. Um 3:33 schau ich trotzdem weg.', 'The North Gate clock strikes right again. At 3:33 I still look away.'), if: { requires_quests_done: ['case_04'], requires_flags: ['voices_returned'] } }, // Codex PP M5: sonst singt die Uhr weiter
    { text: T('Die Gießerei am Kanal ist kalt. Endlich schläft man wieder.', 'The foundry by the canal has gone cold. You can finally sleep again.'), if: { requires_quests_done: ['case_05'], hide_if_flags: ['bell_rang'] } }, // bei c5_early/c5_rust hat die Glocke geschlagen
    { text: T('Die Ashcombes werfen wieder Schatten. Sagt das Dienstmädchen.', 'The Ashcombes cast shadows again. So the maid says.'), if: { requires_quests_done: ['case_06'], requires_flags: ['shadows_returned'] } }, // Codex PP M6
    { text: T('Ertrunken im trockenen Kontor. Und Price wollte den Neffen hängen.', 'Drowned in a dry counting house. And Price wanted to hang the nephew.'), if: { requires_quests_done: ['case_07'] } },
    { text: T('Die Kinder von St. Brigid schlafen wieder. In ihren Betten.', 'The St Brigid children sleep again. In their own beds.'), if: { requires_quests_done: ['case_08'], requires_flags: ['wren_arrested'] } }, // Codex PP S2: mit dem Rattenfänger wandern sie weiter
    { text: T('Der Neue Stern ist weg. Der Himmel sieht wieder leer aus. Ordentlich leer.', 'The New Star is gone. The sky looks empty again. Properly empty.'), ende: ['c9_perfect', 'c9_good'] },
    { text: T('Sie suchen Miriam Vey. Für was, weiß keiner so genau.', 'They’re looking for Miriam Vey. For what, nobody quite knows.'), ende: ['c9_vey'] },
    { text: T('Seit „Funzel“ Moe weg ist, bleiben die Gasstrümpfe drin.', 'Since “Glim” Moe is gone, the gas mantles stay put.'), if: { requires_quests_done: ['kopfgeld_laternendieb'] } },
    { text: T('Mag Ashdown ist erledigt? Dann wird Schnaps bald teurer.', 'Mag Ashdown is finished? Then gin will be dearer soon.'), if: { requires_quests_done: ['kopfgeld_koenigin'] } },
    { text: T('Unten in den Gaskanälen quakt nichts mehr. Mott ist ganz gerührt.', 'Nothing croaks down in the gas canals anymore. Mott’s quite touched.'), if: { requires_quests_done: ['toad'] } },
    { text: T('Greta hat wieder einen Hund. Und schließt nachts trotzdem ab.', 'Greta has a dog again. And still locks up at night.'), if: { requires_quests_done: ['fog_hound'] } },
    { text: T('Marlowe grüßt dich auf der Straße. Das macht sie sonst bei keinem.', 'Marlowe greets you in the street. She doesn’t do that for anyone else.'), if: { requires_flags: ['marlowe_trusts', 'k2_arrived'] } }, // erst bei der Rückkehr, vorher wirst du gesucht
    { text: T('Du warst doch fort, in Wexmoor? Man riecht das Moor noch an dir.', 'Weren’t you gone, to Wexmoor? You still smell of the bog.'), if: { requires_flags: ['kapitel2_done'] } },
    { text: T('Man erzählt, du warst oben. Ganz oben. Erzähl mir nichts, ich will’s nicht wissen.', 'They say you’ve been up. All the way up. Don’t tell me, I don’t want to know.'), if: { requires_flags: ['k4_arrived'] } },
    { text: T('Der Kanal stinkt heute nach Wachs. Das tut er nur, wenn wieder einer fehlt.', 'The canal stinks of wax today. It only does that when someone else is missing.'), wann: ['morgen', 'abend'] },
    { text: T('Am Altmarkt ist um diese Zeit kein Durchkommen.', 'At this hour there’s no getting through the Old Market.'), wann: ['mittag'] },
    { text: T('Nachts klingt Kettlegate wie eine Uhr, die rückwärts läuft.', 'At night Kettlegate sounds like a clock running backwards.'), wann: NACHT },
    { text: T('Die Constables gehen nachts nur noch zu zweit.', 'The constables only go out in pairs at night now.'), wann: NACHT },
    { text: T('Regen auf Ruß. Morgen ist die ganze Stadt grau gestreift.', 'Rain on soot. Tomorrow the whole town will be streaked grey.'), wetter: ['regen'] },
    { text: T('Bei dem Nebel findet sogar der Fluss nicht nach Hause.', 'In this fog even the river can’t find its way home.'), wetter: ['nebel'] },
    { text: T('Bald hängen die Papierlaternen. Dann ist Laternennacht.', 'Soon the paper lanterns go up. Then it’s Lantern Night.'), if: { requires_flags: ['fs_laternennacht_ankuendigung'] } },
    { text: T('Mein Kerzenboot ist bis zur zweiten Brücke gekommen. Rekord!', 'My candle boat made it to the second bridge. A record!'), if: { requires_flags: ['fs_laternennacht_nachlese'] } },
    { text: T('Im Winter frieren die Toten im Kanal fest. Dann findet man sie wenigstens.', 'In winter the dead freeze fast in the canal. At least then you find them.'), if: { requires_flags: ['saison_winter'] } },
  ],
  wexmoor: [
    { text: T('Keinem Licht folgen. Das lernen hier die Kinder vor dem Laufen.', 'Follow no light. Children here learn that before they learn to walk.') },
    { text: T('Das Salz wird nicht trocken. Nie. Wir verkaufen es nass.', 'The salt never gets dry. Never. We sell it wet.'), wann: TAG },
    { text: T('Die Grauspäher zählen heute wieder Köpfe am Bahnhof.', 'The Grey Scouts are counting heads at the station again today.'), wann: ['morgen'] },
    { text: T('Nachts läutet unter dem Wasser die Glocke. Bloß nicht mitzählen.', 'At night the bell rings under the water. Whatever you do, don’t count along.'), wann: NACHT },
    { text: T('Bei Nebel draußen auf dem Moor? Nur wer einen Namen zu viel hat.', 'Out on the moor in fog? Only someone with a name to spare.'), wetter: ['nebel'] },
    { text: T('Regen in Wexmoor ist kein Wetter. Es ist der Normalfall.', 'Rain in Wexmoor isn’t weather. It’s the norm.'), wetter: ['regen'] },
    { text: T('Der Sturm drückt das Moorwasser in die Keller. Wieder.', 'The storm is pushing bog water into the cellars. Again.'), wetter: ['sturm'] },
    { text: T('Das Leuchtfeuer ist aus. Und trotzdem sieht man nachts Lichter.', 'The beacon is out. And still you see lights at night.'), ende: ['k2_moor'] },
    { text: T('Brandt vor Gericht. Ich hätte nie gedacht, dass ich das erlebe.', 'Brandt in court. I never thought I’d live to see it.'), ende: ['k2_rein'] },
    { text: T('Der Ring des Lichtmeisters. Du trägst ihn, oder? Ich seh lieber weg.', 'The Lightmaster’s ring. You wear it, don’t you? I’d rather look away.'), ende: ['k2_lichtmeister'] },
    { text: T('Ein Boot ohne Licht ist übers Wasser fort. Mehr sag ich nicht.', 'A boat without a light went off across the water. That’s all I’ll say.'), ende: ['k2_meer'] },
    { text: T('Zunder ist wieder draußen. Die Grauspäher kochen.', 'Tinder is out again. The Grey Scouts are fuming.'), if: { requires_flags: ['k2_zunder_free'] } },
    { text: T('Im Vergessmoor hat einer den Schreiber gefunden. Das Schilf ist still seitdem.', 'Someone found the scribe in the Forgetting Moor. The reeds have been quiet since.'), if: { requires_quests_done: ['nba_schreiber'] } },
    { text: T('Die Torfbrüche brennen nicht mehr nach. Danke, wer’s auch war.', 'The peat pits don’t smoulder anymore. Thanks, whoever it was.'), if: { requires_quests_done: ['nba_torfstecherin'] } },
    { text: T('Die Ratsakte ist wieder da. Jetzt streiten sie, wer sie lesen darf.', 'The council record is back. Now they argue over who may read it.'), if: { requires_quests_done: ['nba_ratsakte'] } },
    { text: T('Du warst doch damals draußen im Moor? Hast dich verändert. Unheimlich.', 'Weren’t you out on the moor back then? You’ve changed. Uncanny.'), if: { requires_flags: ['kapitel3_done'] } },
    { text: T('Bald ist Salzsegen. Die Kähne kriegen schon ihre Kränze.', 'Salt Blessing soon. The barges are already getting their wreaths.'), if: { requires_flags: ['fs_salzsegen_ankuendigung'] } },
    { text: T('Die Salzkönigin hat dieses Jahr fast nicht geweint.', 'The Salt Queen almost didn’t cry this year.'), if: { requires_flags: ['fs_salzsegen_nachlese'] } },
    { text: T('Am Bojenhafen schaukeln die Bojen ohne Wind. Das ist kein gutes Zeichen.', 'At the Buoy Harbour the buoys rock without wind. That’s never a good sign.'), wann: ['abend', 'nacht'] },
    { text: T('Im Pfahldorf hängen sie Zwiebeln gegen das Moor auf. Hilft nicht, riecht aber gut.', 'In the stilt village they hang onions against the moor. Doesn’t help, but it smells nice.') },
  ],
  dunscar: [
    { text: T('Schichtwechsel. Die einen gehen rein, die anderen kommen raus. Hoffentlich gleich viele.', 'Shift change. Some go in, others come out. Hopefully the same number.'), wann: ['morgen', 'abend'] },
    { text: T('Mittags ist der Kalk am heißesten. Und die Laune am kürzesten.', 'At noon the lime is hottest. And tempers shortest.'), wann: ['mittag'] },
    { text: T('Nachts klopft es im Fels. Das sind nur die Rohre. Sagen sie.', 'At night something knocks in the rock. It’s only the pipes. So they say.'), wann: NACHT },
    { text: T('Regen in Dunscar? Dann wird der Kalk zu Brei. Bleib aus dem Bruch.', 'Rain in Dunscar? Then the lime turns to porridge. Stay out of the quarry.'), wetter: ['regen'] },
    { text: T('Der Sturm treibt Kalk durch jede Ritze. Morgen husten alle.', 'The storm drives lime through every crack. Tomorrow everyone coughs.'), wetter: ['sturm'] },
    { text: T('Klarer Tag. Dann sieht man von hier oben die Gleise bis ans Ende.', 'A clear day. Then from up here you can see the tracks right to the end.'), wetter: ['klar'], wann: TAG },
    { text: T('Unter dem Fels schläft was. Und wer zu laut gräbt, weckt es.', 'Something sleeps under the rock. And whoever digs too loud wakes it.'), if: { requires_flags: ['k3r_gott_gehoert'] } },
    { text: T('Du suchst den Professor, hört man. Such leise.', 'You’re looking for the professor, I hear. Look quietly.'), if: { requires_flags: ['k3_starling_suche'], hide_if_flags: ['auf_starling_gesehen'] } },
    { text: T('Man sagt, du hast ihn am Bahnsteig gesehen. Starling. Und lebst noch.', 'They say you saw him on the platform. Starling. And you’re still alive.'), if: { requires_flags: ['auf_starling_gesehen'] } },
    { text: T('Der Hauer aus dem Klopfbruch ist wieder oben. Er redet nicht drüber.', 'The hewer from the Knock Quarry is back up. He won’t talk about it.'), if: { requires_quests_done: ['nba_hauer'] } },
    { text: T('Die Lohntüten haben wieder Namen. Meine stimmt sogar.', 'The pay packets have names again. Mine’s even right.'), if: { requires_quests_done: ['nba_lohntueten'] } },
    { text: T('Der Kalkprediger ist still. Der Markt ist es noch nicht.', 'The lime preacher has gone quiet. The market hasn’t yet.'), if: { requires_quests_done: ['nba_prediger'] } },
    { text: T('Aus der Schlackengrube steigt kein Funke mehr. Endlich.', 'No more sparks rise from the slag pit. Finally.'), if: { requires_quests_done: ['nba_glutnest'] } },
    { text: T('Die Krähen sitzen dort, wo du gestern warst. Als würden sie warten.', 'The crows sit where you were yesterday. As if they were waiting.'), if: { requires_seq: 5 } },
    { text: T('Bald ist Schichtwechsel-Fest. Dann fragt keiner nach der Uhr.', 'The Shift Change festival is coming. Then nobody asks the time.'), if: { requires_flags: ['fs_schichtwechsel_ankuendigung'] } },
    { text: T('Mir tut noch alles weh vom Boxring. Hab trotzdem gewonnen.', 'Everything still hurts from the boxing ring. Won anyway.'), if: { requires_flags: ['fs_schichtwechsel_nachlese'] } },
    { text: T('Im Prellbock gibt’s heute Eintopf. Gestern auch. Morgen auch.', 'There’s stew at the Buffer Stop today. Yesterday too. Tomorrow too.'), wann: ['mittag', 'abend'] },
  ],
  calderwick: [
    { text: T('Wieder einer von oben gefallen. Die Witwen decken schon den Teller.', 'Another one fell from above. The widows are already setting the plate.') },
    { text: T('Die Narbe am Himmel leuchtet heute heller. Schlechtes Zeichen oder gutes, keiner weiß.', 'The scar in the sky glows brighter today. Bad sign or good, no one knows.'), wann: NACHT },
    { text: T('Die Rohrpost spuckt seit dem Morgen nur Quittungen.', 'The pneumatic post has spat out nothing but receipts since morning.'), wann: ['morgen', 'mittag'] },
    { text: T('Auf dem Quittungsmarkt zahlt man mit Belegen. Wer keinen hat, zahlt mit Geduld.', 'At the Receipt Market you pay with receipts. Those without pay with patience.'), wann: ['mittag'] },
    { text: T('In der Setzergasse setzen sie nachts Namen, die tagsüber keiner kennt.', 'In Typesetters’ Lane they set names at night that no one knows by day.'), wann: NACHT },
    { text: T('Bei Regen läuft die Druckerschwärze in die Gosse. Ganz Calderwick schreibt dann schwarz.', 'When it rains the ink runs into the gutter. Then all of Calderwick writes in black.'), wetter: ['regen'] },
    { text: T('Bei Nebel verwechselt die Rohrpost die Adressen. Mit Absicht, glaub ich.', 'In fog the pneumatic post mixes up the addresses. On purpose, I reckon.'), wetter: ['nebel'] },
    { text: T('Ida ist wieder in der Küche. Noel hat drei Tage nur gelächelt.', 'Ida’s back in the kitchen. Noel did nothing but smile for three days.'), if: { requires_flags: ['k4s_ida'], hide_if_flags: ['cwa_ida_fort'] } },
    { text: T('Jemand hat die gestohlene Zeile zurückgesetzt. Mein Name steht wieder drin.', 'Someone set the stolen line back. My name is in it again.'), if: { requires_quests_done: ['nba_namenszeile'] } },
    { text: T('Die Kapseln kommen wieder an. Sogar die an Tote. Die liest dann eben die Witwe.', 'The capsules arrive again. Even the ones to the dead. The widow reads those, then.'), if: { requires_quests_done: ['nba_kapseln'] } },
    { text: T('Die Witwentafel hat frische Tinte. Man liest wieder jeden Namen.', 'The widows’ board has fresh ink. You can read every name again.'), if: { requires_quests_done: ['nba_witwentinte'] } },
    { text: T('Drei Geschichten über dasselbe. Ich glaub die mittlere.', 'Three stories about the same thing. I believe the middle one.'), ende: ['cwa_widerspruch'] },
    { text: T('Der neue Direktor kommt manchmal runter zum Essen. Das hatte der alte nie nötig.', 'The new director sometimes comes down to eat. The old one never needed to.'), ende: ['cwa_amtsinhaber'] },
    { text: T('Die halbe Terrasse ist fort. Mit eigenem Namen auf dem Fahrschein.', 'Half the terrace has left. With their own names on the ticket.'), ende: ['cwa_buecher'] },
    { text: T('Alle Briefe sind an die Bürgerschaft. Meiner auch. Ich mach ihn nicht auf.', 'All letters go to the citizenry. Mine too. I won’t open it.'), ende: ['cwa_ordnung'] },
    { text: T('Du bist vom Himmel gefallen wie wir. Aber du stehst wieder auf. Das ist neu.', 'You fell from the sky like us. But you get back up. That’s new.'), if: { requires_flags: ['auf_verbrannt'] } },
    { text: T('Man sagt, du warst ein zweites Mal oben. Und bist zurückgekommen.', 'They say you went up a second time. And came back.'), if: { requires_flags: ['k6_thron'] } },
    { text: T('In den Pfadvierteln beten sie lauter, seit du da bist.', 'In the path quarters they pray louder since you came.'), if: { requires_seq: 4 } },
  ],
  briarholt: [
    { text: T('Zur Kur? Natürlich. Hier sind alle zur Kur.', 'Here for the cure? Of course. Everyone here is.') },
    { text: T('Die Kurglocke läutet gleich. Dann wird es wieder still in den Gängen.', 'The spa bell will ring soon. Then the corridors go quiet again.'), wann: TAG },
    { text: T('Nachts zählt jemand die Fenster. Ich hab ihn nie gesehen, nur gehört.', 'At night someone counts the windows. I’ve never seen them, only heard.'), wann: NACHT },
    { text: T('Frost auf der Promenade. Der Arzt nennt das heilsam.', 'Frost on the promenade. The doctor calls it healing.'), wetter: ['frost'] },
    { text: T('Bei Sturm klirren die Glasgärten wie ein ganzes Teeservice.', 'In a storm the glass gardens rattle like an entire tea service.'), wetter: ['sturm'] },
    { text: T('Bei Nebel sieht man die Stillenhäuser nicht. Man hört sie aber.', 'In fog you can’t see the Silent Houses. But you can hear them.'), wetter: ['nebel'] },
    { text: T('Mir fehlt ein Dienstag. Ich weiß, dass ich einen hatte.', 'I’m missing a Tuesday. I know I had one.') },
    { text: T('Man darf jetzt Nein sagen, wenn sie nach einem Tag fragen. Ich hab’s ausprobiert.', 'You can say no now when they ask for a day. I tried it.'), ende: ['bha_wahl'] },
    { text: T('Der Garten ist stillgelegt. Kalt ist es. Aber ehrlich kalt.', 'The garden’s shut down. It’s cold. But honestly cold.'), ende: ['bha_winter'] },
    { text: T('Meine Tage liegen jetzt gekühlt in einer Klappe. Ordentlich beschriftet.', 'My days are kept chilled in a hatch now. Neatly labelled.'), ende: ['bha_verwahrt'] },
    { text: T('Hier weint keiner mehr. Ist das nicht wunderbar? Ist das nicht … wunderbar?', 'Nobody cries here anymore. Isn’t that wonderful? Isn’t that … wonderful?'), ende: ['bha_schmerzlos'] },
    { text: T('Die warmen Postkarten sind angekommen. Meine Schwester schreibt, es geht ihr gut. Glaub ich.', 'The warm postcards arrived. My sister writes she’s well. I think.'), if: { requires_quests_done: ['nba_postkarten'] } },
    { text: T('Im Palmhaus sind neue Scheiben. Die Palmen sehen beleidigt aus, aber lebendig.', 'There are new panes in the palm house. The palms look offended, but alive.'), if: { requires_quests_done: ['nba_glasscherben'] } },
    { text: T('Die Mangel in der alten Wäscherei läuft nicht mehr von selbst.', 'The mangle in the old laundry doesn’t run by itself anymore.'), if: { requires_quests_done: ['nba_mangelfrau'] } },
    { text: T('Du kommst von oben, aus Calderwick? Dann brauchst du die lange Kur.', 'You’ve come down from Calderwick? Then you need the long cure.'), if: { requires_flags: ['k5_arrived'] }, wann: ['morgen', 'mittag'] },
  ],
  varrowmouth: [
    { text: T('Im Register steht, wer ertrinkt. Manchmal bevor es passiert.', 'The register says who drowns. Sometimes before it happens.') },
    { text: T('Morgens zählt der Pegelrat die Boote. Abends zählt er sie nochmal.', 'In the morning the tide council counts the boats. In the evening it counts them again.'), wann: ['morgen', 'abend'] },
    { text: T('Nachts ruft das Wasser Namen. Wer seinen hört, geht nicht ans Fenster.', 'At night the water calls names. Whoever hears theirs stays away from the window.'), wann: NACHT },
    { text: T('Bei Sturm bleibt jedes Boot drin. Nur die Toten fahren raus.', 'In a storm every boat stays in. Only the dead go out.'), wetter: ['sturm'] },
    { text: T('Nebel über dem Wrackfeld. Dann leuchten da draußen Lampen, die keiner trägt.', 'Fog over the wreck field. Then lamps glow out there that nobody carries.'), wetter: ['nebel'] },
    { text: T('Regen und Flut zugleich. Die Schlickgassen werden zum Fluss.', 'Rain and high tide at once. The mud lanes turn into a river.'), wetter: ['regen'] },
    { text: T('Das Register ist zu. Die Namen bleiben bei dir, sagt man.', 'The register is closed. The names stay with you, they say.'), ende: ['k6_ende_schliessen'] },
    { text: T('Das Register ist verbrannt. Das Wasser steigt. Aber wir leben alle noch.', 'The register burned. The water is rising. But we’re all still alive.'), ende: ['k6_ende_verbrennen'] },
    { text: T('Nell liest jetzt die Namen vor. Abends, am Hafen. Das Meer hört zu.', 'Nell reads out the names now. In the evenings, at the harbour. The sea listens.'), ende: ['k6_ende_uebergeben'] },
    { text: T('Ihr zwei haltet das Register offen. Danke. Wir halten euch dafür die Suppe warm.', 'The two of you keep the register open. Thank you. We keep the soup warm for you in return.'), ende: ['k6_ende_teilen'] },
    { text: T('Das Wasser läuft wieder. Und die Krone über uns ist weg.', 'The water runs again. And the crown above us is gone.'), ende: ['k6_ende_koenig'] },
    { text: T('Die Pegelherrin ist fort. Nach oben, sagt man. Wir sind noch hier unten.', 'The tide mistress is gone. Upwards, they say. We are still down here.'), ende: ['k6_ende_ismay'] },
    { text: T('Bei Ebbe steht ein Name im Schlick. Keiner wischt ihn weg.', 'At low tide a name stands in the mud. Nobody wipes it away.'), ende: ['k6_ende_wuerdig'] },
    { text: T('Das Netz ist leer und sauber. Keine Namen mehr darin, nur Fisch.', 'The net is empty and clean. No more names in it, only fish.'), if: { requires_quests_done: ['nba_netz'] } },
    { text: T('Die Flutlaternen brennen wieder. Man sieht die Stege auch bei Nacht.', 'The tide lanterns are burning again. You can see the jetties at night too.'), if: { requires_quests_done: ['nba_lampenoel'] } },
    { text: T('Der Sarg ist fort aus den Schlickgassen. Wohin, will keiner wissen.', 'The coffin is gone from the mud lanes. Where to, nobody wants to know.'), if: { requires_quests_done: ['nba_sarg'] } },
    { text: T('Die Möwen schreien heute heiser. Gibt Sturm.', 'The gulls are screaming hoarse today. Storm’s coming.'), wetter: ['klar'], wann: TAG },
  ],
};

/** Gespräche zweier Passanten je Stadt (zwei bis drei Zeilen, abwechselnd). */
const GESPRAECHE = {
  kettlegate: [
    { zeilen: [T('Hast du die Laterne an der Brücke gesehen?', 'Seen the lantern at the bridge?'), T('Brennt wieder. Elias hätte sich gefreut.', 'Burning again. Elias would have been pleased.')], if: { requires_quests_done: ['case_01'], requires_flags: ['elias_dead'], hide_if_flags: ['c1_wrong'] } }, // „hätte sich gefreut“ passt nur, wenn Elias tot ist und die Laterne trotzdem wieder brennt
    { zeilen: [T('Price war heut wieder auf dem Markt.', 'Price was at the market again today.'), T('Hat er jemanden verhaftet?', 'Arrest anyone?'), T('Einen Apfel. Ohne zu zahlen.', 'An apple. Without paying.')], wann: TAG },
    { zeilen: [T('Hörst du das? Die Glocke, die es nicht gibt.', 'Hear that? The bell that doesn’t exist.'), T('Ich hör nichts. Ich hör schon lange nichts mehr.', 'I hear nothing. I haven’t heard anything for a long time.')], wann: NACHT, hide: { requires_quests_done: ['case_05'] } },
    { zeilen: [T('Marlowe hat heute ihre Tür offen gelassen.', 'Marlowe left her door open today.'), T('Für wen?', 'For whom?'), T('Für jemand Bestimmten. Hab ich noch nie erlebt.', 'For someone in particular. Never seen that before.')], if: { requires_honor: 35 } },
    { zeilen: [T('Wer ist das da?', 'Who’s that?'), T('Keiner. Noch keiner.', 'Nobody. Not yet anybody.')], if: { max_honor: 20 } },
    { zeilen: [T('Wieder Regen.', 'Rain again.'), T('In Kettlegate regnet es nicht. Der Nebel wird nur schwer.', 'It doesn’t rain in Kettlegate. The fog just gets heavy.')], wetter: ['regen'] },
    { zeilen: [T('Bleib im Licht heute.', 'Stay in the light today.'), T('Welches Licht?', 'What light?'), T('Eben.', 'Exactly.')], wetter: ['nebel'] },
    { zeilen: [T('Silas schenkt heute aus, bis der Letzte umfällt.', 'Silas is pouring tonight till the last one falls over.'), T('Dann bin ich der Letzte.', 'Then I’ll be the last.')], wann: ABEND },
    { zeilen: [T('Hast du den neuen Stern gesehen?', 'Have you seen the new star?'), T('Sieht aus wie ein Auge.', 'Looks like an eye.'), T('Schau nicht so lange hin.', 'Don’t look at it too long.')], if: { requires_quests_active: ['case_09'] } },
    { zeilen: [T('Die Kinder im Waisenhaus schlafen wieder durch.', 'The children at the orphanage sleep through again.'), T('Und Benji?', 'And Benji?'), T('Frag lieber nicht.', 'Better not ask.')], if: { requires_quests_done: ['case_08'], requires_flags: ['wren_arrested'], hide_if_flags: ['benji_found'] } },
    { zeilen: [T('Wo ist eigentlich das neue Gesicht aus dem Revier hin?', 'Where did that new face from the station go, anyway?'), T('Mit dem Nachtzug fort, heißt es. Ins Moor.', 'Off on the night train, they say. Into the moor.')], if: { requires_flags: ['k2_arrived'] } }, // erst nach der Abreise (kapitel1_done fällt schon am Ende von Fall 9)
    { zeilen: [T('Bald ist Laternennacht.', 'Lantern Night soon.'), T('Ich bau dieses Jahr ein Kerzenboot mit Segel.', 'This year I’m building a candle boat with a sail.'), T('Das sinkt.', 'That’ll sink.')], if: { requires_flags: ['fs_laternennacht_ankuendigung'] } },
  ],
  wexmoor: [
    { zeilen: [T('Hast du die Lichter gesehen, draußen überm Moor?', 'Seen the lights out over the moor?'), T('Nein.', 'No.'), T('Gut. Ich auch nicht.', 'Good. Me neither.')], wann: ['abend', 'nacht'] },
    { zeilen: [T('Die Grauspäher waren bei Tilde.', 'The Grey Scouts were at Tilde’s.'), T('Was hat sie getan?', 'What did she do?'), T('Ein Licht angemacht. Zu spät am Abend.', 'Lit a lamp. Too late in the evening.')] },
    { zeilen: [T('Nass heute.', 'Wet today.'), T('Nass gestern.', 'Wet yesterday.'), T('Nass morgen.', 'Wet tomorrow.')], wetter: ['regen'] },
    { zeilen: [T('Das Leuchtfeuer brennt nicht mehr.', 'The beacon isn’t burning anymore.'), T('Und die Lichter im Moor?', 'And the lights in the moor?'), T('Ziehen weg. Wie Vögel im Herbst.', 'Moving away. Like birds in autumn.')], ende: ['k2_moor'] },
    { zeilen: [T('Ich war beim Prozess.', 'I was at the trial.'), T('Und?', 'And?'), T('Starling hat ausgesagt. Wie ein Pfarrer bei der Predigt.', 'Starling testified. Like a parson at a sermon.')], ende: ['k2_rein'], if: { requires_flags: ['k2_starling_witness'] } }, // Codex PP M7: nur mit der Hülle als Zeugen
    { zeilen: [T('Ich war beim Prozess.', 'I was at the trial.'), T('Und?', 'And?'), T('Brandts eigene Bücher haben gegen sie ausgesagt. Seite für Seite, wie ein Pfarrer bei der Predigt.', 'Brandt’s own ledgers testified against her. Page by page, like a parson at a sermon.')], ende: ['k2_rein'], if: { hide_if_flags: ['k2_starling_witness'] } },
    { zeilen: [T('Wer trägt jetzt den Ring?', 'Who wears the ring now?'), T('Psst. Da hinten. Schau nicht hin.', 'Shh. Back there. Don’t look.')], ende: ['k2_lichtmeister'] },
    { zeilen: [T('Kit war gestern am Kai.', 'Kit was at the quay yesterday.'), T('Kit ist doch übers Moor fort?', 'Didn’t Kit go off across the moor?'), T('Eben. Und war trotzdem da.', 'Exactly. And was there anyway.')], ende: ['k2_meer'] },
    { zeilen: [T('Die Zelle im Wachhaus ist leer.', 'The cell in the guardhouse is empty.'), T('Zunder?', 'Tinder?'), T('Wer sonst. Grinst bestimmt irgendwo.', 'Who else. Bet she’s grinning somewhere.')], if: { requires_flags: ['k2_zunder_free'] } },
    { zeilen: [T('Der Zug ist da.', 'The train’s in.'), T('Steigt jemand aus?', 'Anyone getting off?'), T('Immer einer zu wenig.', 'Always one too few.')], wann: MORGEN },
    { zeilen: [T('Kennst du das Gesicht im Mantel da drüben?', 'Know that face in the coat over there?'), T('Das, was das Moor nicht frisst?', 'The one the moor won’t eat?'), T('Genau das.', 'That one.')], if: { requires_honor: 35 } },
  ],
  dunscar: [
    { zeilen: [T('Wie viele waren heute unten?', 'How many were down today?'), T('Vierzig.', 'Forty.'), T('Und oben?', 'And back up?'), T('Frag nicht.', 'Don’t ask.')], wann: ABEND },
    { zeilen: [T('Hast du den Alten unter dem Fels schon mal gehört?', 'Ever heard the Old One under the rock?'), T('Einmal. Seitdem schlaf ich mit Licht.', 'Once. I’ve slept with a light ever since.')], if: { requires_flags: ['k3r_gott_gehoert'] } },
    { zeilen: [T('Da fragt jemand nach Starling.', 'Someone’s asking about Starling.'), T('Mutig.', 'Brave.'), T('Oder dumm.', 'Or daft.')], if: { requires_flags: ['k3_starling_suche'], hide_if_flags: ['auf_starling_gesehen'] } },
    { zeilen: [T('Ganz schön kalt heute.', 'Pretty cold today.'), T('Im Bruch ist es wärmer.', 'It’s warmer in the quarry.'), T('Im Bruch ist alles wärmer. Auch das Sterben.', 'Everything’s warmer in the quarry. Dying too.')], wetter: ['frost'] },
    { zeilen: [T('Regnet’s?', 'Raining?'), T('Hier? In Dunscar?', 'Here? In Dunscar?'), T('Dann ist es Kalk, der vom Himmel fällt.', 'Then it’s lime falling from the sky.')], wetter: ['regen'] },
    { zeilen: [T('Die Lohntüten stimmen wieder.', 'The pay packets are right again.'), T('Wer hat das gerichtet?', 'Who fixed that?'), T('Jemand Fremdes. Hat nicht mal was dafür genommen.', 'Some outsider. Didn’t even take anything for it.')], if: { requires_quests_done: ['nba_lohntueten'] } },
    { zeilen: [T('Die Krähen machen Platz, wenn jemand Bestimmtes vorbeigeht.', 'The crows make way when a certain someone walks past.'), T('Wer?', 'Who?'), T('Sag ich nicht laut.', 'Not saying it out loud.')], if: { requires_seq: 5 } },
    { zeilen: [T('Morgen ist Fest.', 'Festival tomorrow.'), T('Morgen ist Schicht.', 'Tomorrow’s a shift.'), T('Dann eben Fest auf Schicht.', 'Then a festival on shift.')], if: { requires_flags: ['fs_schichtwechsel_ankuendigung'] } },
    { zeilen: [T('Noch ein Bier im Prellbock?', 'Another beer at the Buffer Stop?'), T('Eins. Dann zähl ich meine Finger.', 'One. Then I count my fingers.')], wann: ['abend', 'nacht'] },
    { zeilen: [T('Was ist in deiner Dose?', 'What’s in your tin?'), T('Brot mit Kalk.', 'Bread with lime.'), T('Tauschen wir?', 'Swap?'), T('Gegen Kalk mit Brot? Nein.', 'For lime with bread? No.')], wann: ['mittag'] },
    { zeilen: [T('Hast du den Vorarbeiter heut lachen sehen?', 'Did you see the foreman laugh today?'), T('Dann ist einer gestorben, der ihm Geld schuldet.', 'Then someone who owed him money has died.')], wann: ['mittag', 'abend'] },
    { zeilen: [T('Wach?', 'Awake?'), T('Nein. Aber auf dem Weg.', 'No. But on the way.')], wann: MORGEN },
  ],
  calderwick: [
    { zeilen: [T('Wieder einer gefallen heute Nacht.', 'Another one fell last night.'), T('Lebt er?', 'Alive?'), T('Er isst. Das reicht hier.', 'He eats. That’s enough here.')], wann: MORGEN },
    { zeilen: [T('Hast du einen Beleg dafür?', 'Got a receipt for that?'), T('Für das Brot?', 'For the bread?'), T('Für dich.', 'For you.')], wann: TAG },
    { zeilen: [T('Die Rohrpost hat gerade gezischt.', 'The pneumatic post just hissed.'), T('Für mich?', 'For me?'), T('Für einen, der seit Jahren fort ist. Ich leg’s zu den anderen.', 'For someone who’s been gone for years. I’ll put it with the others.')] },
    { zeilen: [T('Ida ist zurück.', 'Ida’s back.'), T('Wirklich? Dann gibt’s heut den großen Topf.', 'Really? Then it’s the big pot tonight.')], if: { requires_flags: ['k4s_ida'], hide_if_flags: ['cwa_ida_fort'] } },
    { zeilen: [T('Auf welcher Fassung stehst du?', 'Which version are you on?'), T('Auf der dritten.', 'The third.'), T('Ich auf der ersten. Wir reden trotzdem noch.', 'I’m on the first. We still talk, though.')], ende: ['cwa_widerspruch'] },
    { zeilen: [T('Gehst du mit der Frachtbahn?', 'Are you leaving on the freight train?'), T('Mit meinem Namen auf dem Schein. Ja.', 'With my name on the ticket. Yes.')], ende: ['cwa_buecher'] },
    { zeilen: [T('Wer hat den Brief an die Bürgerschaft aufgemacht?', 'Who opened the letter to the citizenry?'), T('Keiner. Keiner darf.', 'No one. No one’s allowed.')], ende: ['cwa_ordnung'] },
    { zeilen: [T('Das neue Gesicht ist auch gefallen, oder?', 'The new face fell too, didn’t it?'), T('Gefallen und aufgestanden. Ich hab’s gesehen.', 'Fell and got up. I saw it.')], if: { requires_flags: ['auf_verbrannt'] } },
    { zeilen: [T('Regen. Die Tinte läuft.', 'Rain. The ink’s running.'), T('Dann schreib ich eben morgen weiter.', 'Then I’ll write more tomorrow.')], wetter: ['regen'] },
  ],
  briarholt: [
    { zeilen: [T('Wie war deine Anwendung?', 'How was your treatment?'), T('Ich erinnere mich nicht.', 'I don’t remember.'), T('Dann war sie gut.', 'Then it was good.')], wann: TAG },
    { zeilen: [T('Ist dir auch kalt?', 'Are you cold too?'), T('Hier ist es immer kalt. Bis jemand heizt.', 'It’s always cold here. Until someone heats it.')], wetter: ['frost', 'nebel'] },
    { zeilen: [T('Sie haben mich heute nach einem Tag gefragt.', 'They asked me for a day today.'), T('Und?', 'And?'), T('Ich hab Nein gesagt. Es ging einfach.', 'I said no. It was easy.')], ende: ['bha_wahl'] },
    { zeilen: [T('Hast du heute geweint?', 'Did you cry today?'), T('Nein. Nie mehr.', 'No. Never again.'), T('Ich auch nicht. Ich vermisse es.', 'Me neither. I miss it.')], ende: ['bha_schmerzlos'] },
    { zeilen: [T('Die Suppe im Palmhaus war warm.', 'The soup in the palm house was warm.'), T('Das einzige Warme hier.', 'The only warm thing here.')], ende: ['bha_winter'] },
    { zeilen: [T('Wo ist mein Mittwoch?', 'Where’s my Wednesday?'), T('In der Klappe. Mit deinem Namen dran.', 'In the hatch. With your name on it.')], ende: ['bha_verwahrt'] },
    { zeilen: [T('Wer geht da nachts über die Promenade?', 'Who walks the promenade at night?'), T('Die, die nicht schlafen dürfen.', 'The ones not allowed to sleep.')], wann: NACHT },
    { zeilen: [T('Hast du Frau Pell gesehen?', 'Have you seen Mrs. Pell?'), T('Beim Frühstück. Zweimal.', 'At breakfast. Twice.')], wann: MORGEN },
  ],
  varrowmouth: [
    { zeilen: [T('Steht dein Name schon drin?', 'Is your name in it yet?'), T('Im Register? Hoffentlich nicht.', 'In the register? I hope not.'), T('Meiner schon. Seit gestern.', 'Mine is. Since yesterday.')] },
    { zeilen: [T('Alle Boote drin?', 'All boats in?'), T('Bis auf eins.', 'All but one.'), T('Immer bis auf eins.', 'Always all but one.')], wann: ABEND },
    { zeilen: [T('Wind dreht.', 'Wind’s turning.'), T('Dann kommt die Flut früher.', 'Then the tide comes early.')], wetter: ['sturm'] },
    { zeilen: [T('Siehst du die Lampe da draußen?', 'See the lamp out there?'), T('Im Nebel? Da draußen ist niemand.', 'In the fog? There’s nobody out there.'), T('Eben.', 'Exactly.')], wetter: ['nebel'] },
    { zeilen: [T('Nell liest heute Abend vor.', 'Nell is reading tonight.'), T('Ich geh hin. Vielleicht kommt meiner dran.', 'I’ll go. Maybe mine comes up.')], ende: ['k6_ende_uebergeben'] },
    { zeilen: [T('Das Wasser steht schon an der dritten Stufe.', 'The water’s already at the third step.'), T('Aber wir stehen noch.', 'But we’re still standing.')], ende: ['k6_ende_verbrennen'] },
    { zeilen: [T('Die zwei Fremden halten das Buch offen.', 'The two strangers are holding the book open.'), T('Dann schreib ich heut noch meinen Bruder rein.', 'Then I’ll write my brother in today.')], ende: ['k6_ende_teilen'] },
    { zeilen: [T('Die Kielwirtin hat Fischsuppe.', 'The keel landlady has fish soup.'), T('Mit Fisch?', 'With fish?'), T('Diesmal ja.', 'This time, yes.')], wann: ['mittag', 'abend'] },
  ],
  schenke: [
    { zeilen: [T('Weißt du, wer da hinten sitzt?', 'Know who’s sitting back there?'), T('Das Gesicht, von dem alle reden.', 'The face everyone talks about.'), T('Dann red leiser.', 'Then talk quieter.')], if: { requires_honor: 50 } },
    { zeilen: [T('Draußen schüttet es wie aus Kübeln.', 'It’s bucketing down outside.'), T('Dann noch eine Runde. Wegen dem Wetter.', 'Then another round. On account of the weather.')], wetter: NASS },
    { zeilen: [T('Heute Nacht geh ich nicht mehr raus.', 'I’m not going out again tonight.'), T('Nebelnacht?', 'Fog night?'), T('Nebelnacht.', 'Fog night.')], nebelnacht: true },
    { zeilen: [T('Was trinkst du?', 'What are you drinking?'), T('Was Warmes.', 'Something warm.'), T('Es gibt nur Kaltes.', 'There’s only cold.'), T('Dann was Starkes.', 'Then something strong.')], wetter: ['frost'] },
    { zeilen: [T('Die zwei da kommen immer zusammen.', 'Those two always come in together.'), T('Wie ein altes Ehepaar. Nur bewaffnet.', 'Like an old married couple. Only armed.')], if: { requires_flags: ['koop_aktiv'] } },
    { zeilen: [T('Da hat einer nach dir gefragt.', 'Someone was asking after you.'), T('Nach mir?', 'After me?'), T('Nicht nach dir. Nach dem Gesicht da drüben.', 'Not you. After that face over there.')], rivalenstand: 'rivale' },
    { zeilen: [T('Ist das nicht das Gesicht vom Aushang?', 'Isn’t that the face from the poster?'), T('Sieht dem nicht ähnlich.', 'Doesn’t look like it.'), T('Dann eben nicht. Prost.', 'Then it isn’t. Cheers.')], if: { requires_wanted: 1 } },
    { zeilen: [T('Guten Morgen.', 'Good morning.'), T('Ist noch nicht gut.', 'Not good yet.'), T('Dann eben Morgen.', 'Then just morning.')], wann: MORGEN },
    { zeilen: [T('Letzte Runde!', 'Last round!'), T('Das sagst du seit einer Stunde.', 'You’ve been saying that for an hour.')], wann: NACHT },
    { zeilen: [T('Siehst du die volle Börse da drüben? Vielleicht zahlt die heute für alle.', 'See that fat purse over there? Maybe it pays for everyone tonight.'), T('Wirklich?', 'Really?'), T('Nein. Aber man darf hoffen.', 'No. But one can hope.')], if: { requires_money: 5000 } },
  ],
};

// --- Bedingungen --------------------------------------------------------------------------------------------------------
const EG_KEYS = ['wann', 'wetter', 'nebelnacht', 'ende', 'rivalenstand', 'hide'];

/** Lage jetzt: Tagesabschnitt, Wetter, Nebelnacht. */
export function egLage(state) {
  return {
    abschnitt: tagesabschnitt(state?.playTime ?? 0),
    wetter: state?.wetter?.() ?? 'klar',
    nebelnacht: !!state?.nebelnacht?.(),
  };
}

/** Prüft die zusätzlichen Bedingungen (wann, wetter, nebelnacht, ende, rivalenstand, hide). Einträge ohne sie passen immer. */
export function egPasst(state, e, lage = egLage(state)) {
  if (!e) return true;
  if (e.wann && !e.wann.includes(lage.abschnitt)) return false;
  if (e.wetter && (lage.nebelnacht || !e.wetter.includes(lage.wetter))) return false;
  if (e.nebelnacht !== undefined && e.nebelnacht !== lage.nebelnacht) return false;
  if (e.ende && !Object.values(state?.endings ?? {}).some((id) => e.ende.includes(id))) return false;
  if (e.rivalenstand) {
    const r = state?.rivalen?.p1;
    if (!r?.getroffen || r.status !== e.rivalenstand) return false;
  }
  if (e.hide && state?.meets && (Object.keys(e.hide).length && state.meets(e.hide))) return false;
  return true;
}

/** Eintrag erfüllt alles: meets(if) und die eigenen Bedingungen. */
const passt = (state, e, lage) => (!e.if || !state?.meets || state.meets(e.if)) && egPasst(state, e, lage);

const ankunftOk = (state, stadt) => !ANKUNFT[stadt] || !!state?.flags?.has?.(ANKUNFT[stadt]);

/** Sätze, die jetzt in dieser Stadt passen (deutsch). Schenke: Sätze der Stadt und die allgemeinen. */
export function egSaetze(state, stadt) {
  if (!ankunftOk(state, stadt)) return [];
  const lage = egLage(state);
  return [...(SAETZE[stadt] ?? []), ...ALLE].filter((e) => passt(state, e, lage)).map((e) => e.text[0]);
}

/** Gespräche, die jetzt passen (je ein Array deutscher Zeilen). Schenke: eigene Gespräche plus die der Stadt. */
export function egGespraeche(state, stadt, schenke = false) {
  if (!ankunftOk(state, stadt)) return [];
  const lage = egLage(state);
  const pool = [...(schenke ? GESPRAECHE.schenke : []), ...(GESPRAECHE[stadt] ?? [])];
  return pool.filter((g) => passt(state, g, lage)).map((g) => g.zeilen.map((z) => z[0]));
}

/** Aus einer Liste eine Wahl, die nicht unter den zuletzt gehörten ist (Schlüssel: erste Zeile bzw. Satz). */
export function egFrisch(liste, gehoert = [], key = (x) => (Array.isArray(x) ? x[0] : x)) {
  if (!liste.length) return null;
  const frisch = liste.filter((x) => !gehoert.includes(key(x)));
  const aus = frisch.length ? frisch : liste;
  return aus[Math.floor(Math.random() * aus.length)];
}

// --- Einbau (Daten) ---------------------------------------------------------------------------------------------------
/** Gerede-Eintrag für content.gossip: Text plus flache Bedingungen (meets liest sie direkt, egPasst den Rest). */
function geredeEintrag(stadt, e) {
  const own = {};
  for (const k of EG_KEYS) if (e[k] !== undefined) own[k] = e[k];
  const flags = [...(e.if?.requires_flags ?? []), ...(ANKUNFT[stadt] ? [ANKUNFT[stadt]] : [])];
  const bedingt = !!e.if || Object.keys(own).length > 0;
  return { text: e.text[0], ...(e.if ?? {}), ...(flags.length ? { requires_flags: flags } : {}), ...own, eg: bedingt ? 'bedingt' : true };
}

/** Hängt die Sätze an das Gerede der öffentlichen Karten jeder Stadt (Briarholt auch an die warme Fassung). */
export function applyEinwohnerGeplauder(content) {
  content.gossip ??= {};
  for (const [stadt, karten] of Object.entries(EG_KARTEN)) {
    const own = (content.gossip[stadt] = { ...(content.gossip[stadt] ?? {}) });
    const eintraege = [...(SAETZE[stadt] ?? []), ...ALLE].map((e) => geredeEintrag(stadt, e));
    for (const k of karten) for (const id of [k, `${k}__warm`]) {
      if (!content.maps?.[id]) continue;
      own[id] = [...(own[id] ?? []), ...eintraege];
    }
  }
  return content;
}

// --- Englisch ----------------------------------------------------------------------------------------------------------
/** Alle Texte als [de, en]. */
export function egAllePaare() {
  const out = [];
  for (const e of ALLE) out.push(e.text);
  for (const l of Object.values(SAETZE)) for (const e of l) out.push(e.text);
  for (const l of Object.values(GESPRAECHE)) for (const g of l) out.push(...g.zeilen);
  return out;
}

/** Englisches Wörterbuch (Inhalt von src/i18n/en/einwohner_geplauder.json). */
export function egWoerterbuch() {
  const out = {};
  for (const [d, e] of egAllePaare()) out[d] = e;
  return out;
}

/** Rohdaten für Tests. */
export const EG_DATEN = { ALLE, SAETZE, GESPRAECHE, ANKUNFT };
