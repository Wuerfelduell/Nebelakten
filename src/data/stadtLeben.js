/**
 * Tagesabläufe der Einwohner (2026-11-29): Kettlegate, Wexmoor, Briarholt und Varrowmouth bekommen Passanten wie
 * Dunscar und Calderwick (world/DunscarPassanten.js, Modus `frei`): tagsüber unterwegs zur Arbeit und zum Markt,
 * abends heim oder in die Schenke, nachts nur wenige. Bei Regen und Sturm sind weniger Leute draußen, sie eilen und
 * stellen sich in Hauseingänge unter. Dazu Sätze je Stadt und Tageszeit, Wettersätze für alle Städte und Gäste in den
 * Schenken (je später der Abend und je nasser das Wetter, desto voller).
 *
 * Reine Kulisse: Passanten und Gäste haben keinen Körper und kein Dialogfenster. Händler, Auftraggeber und alle
 * Figuren mit Dialog bleiben unverändert an ihrem Platz (keine Sackgassen). Das Kartenfeld heißt `stadtleben`
 * (nicht `passanten`), damit nichts anderes daran hängt (z. B. Rivalen-Begegnungen in core/Rivale.js).
 *
 * Texte stehen als [deutsch, englisch]; slWoerterbuch() erzeugt src/i18n/en/stadt_leben.json (der Test prüft Gleichheit).
 */
import { FIGUREN, DSP_FIGUREN } from './dunscarPassanten.js';
import { CW_FIGUREN } from './calderwickLeben.js';
/** Codex GY (05.12.): eigene Passanten für Briarholt und Varrowmouth. */
const GY = (pre, liste) => liste.map(([n, ...rollen]) => ({ sheet: `npc_${pre}_${n}`, rollen }));
const BH_FIGUREN = GY('bhp', [['kurgast_herr', 'wohnen', 'markt'], ['kurgast_dame', 'markt', 'wohnen'], ['krankenschwester', 'arbeiter', 'nacht'],
  ['rollstuhlschieber', 'arbeiter'], ['kutscher', 'arbeiter', 'nacht'], ['heizer', 'arbeiter', 'wohnen'], ['glasgaertnerin', 'markt', 'arbeiter'],
  ['blumenmaedchen', 'markt', 'kind'], ['kapellmusiker', 'markt', 'nacht'], ['stiller_patient', 'wohnen', 'nacht']]);
const VM_FIGUREN = GY('vmp', [['fischer', 'arbeiter'], ['netzfrau', 'arbeiter', 'wohnen'], ['zollknecht', 'arbeiter', 'nacht'], ['muschelverkaeuferin', 'markt'],
  ['schauerfrau', 'arbeiter'], ['salzsiederin', 'arbeiter', 'markt'], ['oberstadt_kaufmann', 'markt', 'wohnen'], ['kielwirtin_gast', 'nacht', 'wohnen'],
  ['wattlaeufer', 'arbeiter', 'nacht'], ['botenjunge', 'kind', 'markt']]);

/** Straßenkarten je Stadt mit Art (Dichte). Briarholt-Karten gelten auch für ihre __warm-Fassung. */
export const SL_KARTEN = {
  ashgrove: ['kettlegate', 'wohnen'], altmarkt: ['kettlegate', 'markt'], nordtor: ['kettlegate', 'werk'],
  docks: ['kettlegate', 'hafen'], ankerhof: ['kettlegate', 'wohnen'],
  wx_bahnhof: ['wexmoor', 'werk'], wx_salzmarkt: ['wexmoor', 'markt'], wx_bojenhafen: ['wexmoor', 'hafen'],
  wx_oberstadt: ['wexmoor', 'wohnen'], wx_pfahldorf: ['wexmoor', 'wohnen'],
  bh_kutschenhof: ['briarholt', 'werk'], bh_kesselgrund: ['briarholt', 'wohnen'], bh_winterpromenade: ['briarholt', 'markt'],
  bh_glasgaerten: ['briarholt', 'markt'], bh_stillenhaeuser: ['briarholt', 'still'],
  vm_zollhafen: ['varrowmouth', 'hafen'], vm_stegviertel: ['varrowmouth', 'hafen'], vm_schlickgassen: ['varrowmouth', 'wohnen'],
  vm_oberstrasse: ['varrowmouth', 'markt'],
};

/** Schenken (Innenräume): Gäste je Tageszeit. */
export const SL_SCHENKEN = {
  tavern: 'kettlegate', wx_glocke: 'wexmoor', ds_gasthaus: 'dunscar', ds_teesaal: 'dunscar', cw_kueche: 'calderwick', bh_speisesaal: 'briarholt',
};

export const SL_DICHTE = {
  wohnen: { morgen: 5, mittag: 5, abend: 7, nacht: 2 },
  markt: { morgen: 5, mittag: 9, abend: 6, nacht: 1 },
  werk: { morgen: 7, mittag: 5, abend: 6, nacht: 2 },
  hafen: { morgen: 7, mittag: 6, abend: 5, nacht: 2 },
  still: { morgen: 3, mittag: 4, abend: 3, nacht: 1 },
};

/** Gäste in der Schenke je Tageszeit; bei Regen oder Sturm draußen kommen GAESTE_REGEN dazu. */
export const GAESTE = { morgen: 1, mittag: 2, abend: 4, nacht: 5 };
export const GAESTE_REGEN = 2;

/** Weniger Leute draußen bei schlechtem Wetter (Faktor auf die Dichte, für alle Städte mit Passanten). */
export const WETTER_DICHTE = { klar: 1, regen: 0.55, sturm: 0.35, nebel: 0.8, frost: 0.75 };
/** Bei Regen und Sturm eilen die Leute. */
export const WETTER_TEMPO = { regen: 1.3, sturm: 1.45 };
/** Bei Regen und Sturm: Anteil der Wege, die an einer Haustür enden, und Chance, dort unterzustehen (statt gleich hineinzugehen). */
export const UNTERSTAND = { tuerWeg: 0.7, bleiben: 0.55, ms: [5000, 14000], start: 3 };
/** Abends und nachts: Anteil der Wege, die zur Schenkentür führen (falls die Straße eine hat). */
export const SCHENKE_WEG = { abend: 0.3, nacht: 0.4 };

/** Figuren je Stadt: Lauf-Blätter aus dem Vorrat, mit leichtem Farbstich je Stadt. */
const FEST = (n) => [1, 2, 3, 4].map((i) => ({ sheet: `npc_fs_${n}_gast_${i}`, rollen: ['markt', 'wohnen', 'nacht'] }));
export const SL_STADT = {
  kettlegate: { stich: [0xffffff, 0xf0ece4, 0xe2e0dc, 0xece4d8, 0xdcdfe6], figuren: [...FIGUREN.slice(0, 18), ...FEST('laternennacht')] },
  wexmoor: { stich: [0xe6ece0, 0xd8e2d6, 0xdfe0cc, 0xc9d6d0, 0xeef0e6], figuren: [...FIGUREN, ...FEST('salzsegen')] },
  briarholt: { stich: [0xf2f0f6, 0xe4e8f0, 0xdcd6e6, 0xf0e8e0, 0xd4dce4], figuren: [...BH_FIGUREN, ...FEST('laternennacht')] },
  varrowmouth: { stich: [0xdce6ec, 0xc8d6e0, 0xe0e4d8, 0xd0dcd6, 0xbccad4], figuren: [...VM_FIGUREN, ...FEST('schichtwechsel')] },
  dunscar: { stich: [0xe4ddcf, 0xd2cabb, 0xb9b2a8], figuren: [...(DSP_FIGUREN.length ? DSP_FIGUREN : FIGUREN), ...FEST('schichtwechsel')] }, // Codex HC/IL: eigene Dunscarer, solange DSP_AKTIV aus ist die Leihblätter
  calderwick: { stich: [0xe8e4f0, 0xd6dbe6, 0xc8c3d6], figuren: [...CW_FIGUREN] },
};

/** Städte mit dem älteren Figurenstil (K1–K3): leihen sich Passanten nur untereinander. */
export const SL_STIL_K1K3 = ['kettlegate', 'wexmoor', 'dunscar'];

export const SL_ROLLEN = {
  morgen: ['arbeiter', 'arbeiter', 'markt', 'wohnen', 'kind'],
  mittag: ['markt', 'markt', 'wohnen', 'arbeiter', 'kind'],
  abend: ['arbeiter', 'wohnen', 'wohnen', 'markt', 'nacht'],
  nacht: ['nacht', 'nacht', 'wohnen'],
};

const T = (de, en) => [de, en];

/** Sätze im Vorbeigehen je Stadt: allgemein, je Tageszeit und je Art der Straße. */
export const SL_GEMURMEL = {
  kettlegate: {
    allgemein: [
      T('Der Nebel kommt heute früh vom Fluss.', 'The fog is coming off the river early today.'),
      T('Wer in Kettlegate nicht hustet, wohnt nicht hier.', 'If you don’t cough in Kettlegate, you don’t live here.'),
      T('Halt dich von den Kanälen fern, Fremder.', 'Keep away from the canals, stranger.'),
      T('Die Gaslaternen flackern schon wieder.', 'The gas lamps are flickering again.'),
    ],
    morgen: [
      T('Erste Schicht in der Gießerei. Ohne Frühstück.', 'First shift at the foundry. No breakfast.'),
      T('Zeitung! Wo ist der Junge mit der Zeitung?', 'Paper! Where’s the boy with the paper?'),
      T('Der Nebel hängt noch in den Gassen.', 'The fog still hangs in the alleys.'),
    ],
    mittag: [
      T('Am Altmarkt gibt’s heute Hering. Billig, weil alt.', 'Herring at the Old Market today. Cheap, because it’s old.'),
      T('Mittag. Die Uhr am Nordtor schlägt zu spät.', 'Noon. The clock at the North Gate strikes late.'),
      T('Zwei Stunden noch, dann hab ich Ruhe.', 'Two more hours, then I can rest.'),
    ],
    abend: [
      T('Feierabend. Ab in den Ertrunkenen Mond.', 'Done for the day. Off to the Drowned Moon.'),
      T('Der Laternenanzünder ist spät dran.', 'The lamplighter is running late.'),
      T('Heim, bevor der Nebel dichter wird.', 'Home, before the fog gets thicker.'),
    ],
    nacht: [
      T('Nachts gehört die Straße den Ratten. Und Schlimmerem.', 'At night the street belongs to the rats. And worse.'),
      T('Im Mond brennt noch Licht. Silas schenkt bis spät aus.', 'The Moon’s still lit. Silas pours till late.'),
      T('Schneller. Hier draußen ist keiner gern allein.', 'Faster. Nobody likes being alone out here.'),
    ],
    hafen: [T('Die Schuten liegen tief heute. Schwere Ladung.', 'The barges ride low today. Heavy cargo.'), T('Riechst du das? Teer und Fisch.', 'Smell that? Tar and fish.')],
    markt: [T('Feilschen, Fremder. Sonst lachen sie dich aus.', 'Haggle, stranger. Or they’ll laugh at you.'), T('Wer am Altmarkt nicht aufpasst, ist die Börse los.', 'Don’t watch yourself at the Old Market and your purse is gone.')],
    werk: [T('Im Schlachthof brüllen sie schon wieder.', 'They’re bellowing at the slaughterhouse again.'), T('Das Theater sucht Statisten. Keiner will.', 'The theatre wants extras. Nobody will go.')],
    wohnen: [T('Die Witwe von gegenüber schaut schon wieder raus.', 'The widow across the way is staring out again.'), T('Kinder, weg vom Kanal!', 'Children, away from the canal!')],
  },
  wexmoor: {
    allgemein: [
      T('Das Moor riecht heute süßer. Kein gutes Zeichen.', 'The moor smells sweeter today. Not a good sign.'),
      T('Hörst du die Glocke unter dem Wasser? Nein? Gut.', 'Hear the bell under the water? No? Good.'),
      T('Salz in den Schuhen, Torf unter den Nägeln.', 'Salt in your shoes, peat under your nails.'),
      T('Bleib auf den Planken, Fremder.', 'Stay on the boards, stranger.'),
    ],
    morgen: [
      T('Die Torfstecher sind schon draußen.', 'The peat cutters are already out.'),
      T('Erster Zug aus dem Süden. Wieder leer.', 'First train from the south. Empty again.'),
      T('Morgennebel. Man sieht die eigene Hand kaum.', 'Morning fog. You can barely see your own hand.'),
    ],
    mittag: [
      T('Am Salzmarkt ist das Salz wieder teurer.', 'Salt’s gone up again at the Salt Market.'),
      T('Mittag. Die Bojen läuten, obwohl kein Wind geht.', 'Noon. The buoys are ringing though there’s no wind.'),
      T('Aal und Brot. Wie jeden Tag.', 'Eel and bread. Like every day.'),
    ],
    abend: [
      T('Feierabend. In der Glocke ist noch ein Platz frei.', 'Done for the day. There’s still a seat at the Bell.'),
      T('Das Lichtamt zündet die Moorlichter an. Oder auch nicht.', 'The Light Office lights the moor lamps. Or doesn’t.'),
      T('Heim, bevor die Lichter im Moor wandern.', 'Home, before the lights on the moor start wandering.'),
    ],
    nacht: [
      T('Nachts folgt man keinem Licht. Keinem.', 'At night you follow no light. None.'),
      T('In der Ertrunkenen Glocke singen sie wieder.', 'They’re singing again at the Drowned Bell.'),
      T('Wer jetzt noch draußen ist, hat einen Grund.', 'Anyone still out now has a reason.'),
    ],
    hafen: [T('Die Bojen zählen die Ertrunkenen, sagt man.', 'The buoys count the drowned, they say.'), T('Heute kein Fang. Das Wasser war zu still.', 'No catch today. The water was too still.')],
    markt: [T('Drei Pfund Salz für einen Schilling? Wucher.', 'Three pounds of salt for a shilling? Robbery.'), T('Die Fischfrau schuldet mir noch Wechselgeld.', 'The fishwife still owes me change.')],
    werk: [T('Der Telegraf tickt den ganzen Tag. Keiner liest es.', 'The telegraph ticks all day. Nobody reads it.'), T('Torf auf den Zug, Torf vom Zug.', 'Peat onto the train, peat off the train.')],
    wohnen: [T('Die Pfähle knarren. Das Dorf sinkt, langsam.', 'The stilts creak. The village is sinking, slowly.'), T('Häng die Netze rein, es wird feucht.', 'Bring the nets in, it’s getting damp.')],
  },
  briarholt: {
    allgemein: [
      T('Atme tief, sagt der Kurarzt. Hier? Lieber nicht.', 'Breathe deeply, says the spa doctor. Here? Better not.'),
      T('Leise, bitte. Die Stillenhäuser hören mit.', 'Quietly, please. The Still Houses are listening.'),
      T('Die Kur dauert so lange, wie sie dauert.', 'The cure lasts as long as it lasts.'),
      T('Hast du deine Tropfen schon genommen?', 'Have you taken your drops yet?'),
    ],
    morgen: [
      T('Die Kurglocke. Zeit für den ersten Spaziergang.', 'The spa bell. Time for the first stroll.'),
      T('Die Kutschen bringen neue Gäste. Bleich, alle.', 'The coaches bring new guests. Pale, all of them.'),
      T('Morgenluft. Sehr gesund. Angeblich.', 'Morning air. Very healthy. Supposedly.'),
    ],
    mittag: [
      T('Im Glasgarten ist es warm. Zu warm.', 'It’s warm in the glass garden. Too warm.'),
      T('Mittagsruhe. Wer spricht, wird notiert.', 'Midday rest. Whoever talks gets written down.'),
      T('Die Kapelle spielt wieder dasselbe Stück.', 'The band is playing the same piece again.'),
    ],
    abend: [
      T('Abendtee im Speisesaal. Pünktlich, bitte.', 'Evening tea in the dining hall. Punctually, please.'),
      T('Die Promenade wird leer. Wie jeden Abend.', 'The promenade empties. Like every evening.'),
      T('Zurück ins Zimmer, bevor die Schwestern zählen.', 'Back to the room before the nurses count.'),
    ],
    nacht: [
      T('Nachts geht hier niemand spazieren. Niemand.', 'Nobody takes a walk here at night. Nobody.'),
      T('Im Speisesaal brennt noch eine Lampe.', 'There’s still a lamp burning in the dining hall.'),
      T('Hast du das gehört? … Nichts. Gar nichts.', 'Did you hear that? … Nothing. Nothing at all.'),
    ],
    werk: [T('Die Kutscher warten. Sie warten immer.', 'The coachmen are waiting. They always wait.'), T('Noch eine Kiste für das Labor.', 'Another crate for the laboratory.')],
    markt: [T('Ein Veilchen fürs Knopfloch, gnädige Frau?', 'A violet for your buttonhole, madam?'), T('Die Promenade ist schöner, wenn man nicht hinsieht.', 'The promenade is prettier if you don’t look.')],
    wohnen: [T('Der Kessel heizt die ganze Straße. Und riecht.', 'The boiler heats the whole street. And smells.'), T('Meine Nachbarin ist seit drei Tagen auf Kur. Im Keller.', 'My neighbour’s been on the cure for three days. In the cellar.')],
    still: [T('Psst.', 'Shh.'), T('Hier spricht man nicht. Hier wartet man.', 'You don’t talk here. You wait.')],
  },
  varrowmouth: {
    allgemein: [
      T('Die Flut kommt, die Flut geht. Das Register bleibt.', 'The tide comes, the tide goes. The register stays.'),
      T('Zoll auf alles. Sogar auf Fragen.', 'Duty on everything. Even on questions.'),
      T('Pass auf den Schlick auf. Der behält, was er kriegt.', 'Mind the mud. It keeps what it gets.'),
      T('Möwen, Teer und Salz. Willkommen am Ende der Welt.', 'Gulls, tar and salt. Welcome to the end of the world.'),
    ],
    morgen: [
      T('Die Fischer sind seit vier draußen.', 'The fishermen have been out since four.'),
      T('Der Zollschreiber öffnet. Schlange stehen.', 'The customs clerk is opening. Get in line.'),
      T('Ebbe am Morgen, Fang am Abend.', 'Ebb in the morning, catch in the evening.'),
    ],
    mittag: [
      T('In der Kantine gibt’s Muscheln. Wieder.', 'Mussels in the canteen. Again.'),
      T('Mittag. Die Stege sind heiß vom Teer.', 'Noon. The piers are hot with tar.'),
      T('Wer jetzt ins Watt geht, kommt nass zurück. Oder gar nicht.', 'Go out on the flats now and you come back wet. Or not at all.'),
    ],
    abend: [
      T('Die Boote kommen rein. Zählt mal nach.', 'The boats are coming in. Count them.'),
      T('Feierabend. Die Kielwirtin schenkt schon aus.', 'Done for the day. The keel landlady is already pouring.'),
      T('Netze flicken, dann schlafen.', 'Mend the nets, then sleep.'),
    ],
    nacht: [
      T('Nachts singt das Wrackfeld. Hör nicht hin.', 'At night the wreck field sings. Don’t listen.'),
      T('Das Leuchtfeuer dreht sich. Für wen eigentlich?', 'The beacon turns. For whom, really?'),
      T('Leise. Die Zollknechte schlafen nie ganz.', 'Quiet. The customs men never quite sleep.'),
    ],
    hafen: [T('Wieder ein Boot ohne Namen im Register.', 'Another boat with no name in the register.'), T('Die Taue sind nass. Die Hände auch.', 'The ropes are wet. So are the hands.')],
    markt: [T('Oben an der Straße kaufen die Reichen. Unten die anderen.', 'Up the street the rich buy. Down here the rest.'), T('Frischer Fisch! Fast frisch!', 'Fresh fish! Almost fresh!')],
    wohnen: [T('Die Gassen stehen bei Flut knöcheltief.', 'At high tide the lanes are ankle-deep.'), T('Mein Junge läuft wieder Botschaften. Gefährlich.', 'My boy is running messages again. Dangerous.')],
  },
};

/** Wettersätze für alle Städte mit Passanten (draußen) und für Gäste in den Schenken. */
export const SL_WETTER = {
  regen: [
    T('Schon wieder Regen. Rein hier, unters Dach.', 'Rain again. In here, under the roof.'),
    T('Nass bis auf die Knochen.', 'Soaked to the bone.'),
    T('Ich warte hier, bis es nachlässt.', 'I’ll wait here till it eases.'),
    T('Wer hat seinen Schirm verliehen? Ich.', 'Who lent out their umbrella? Me.'),
    T('Der Regen spült den Dreck in die Keller.', 'The rain washes the muck into the cellars.'),
  ],
  sturm: [
    T('Halt deinen Hut fest!', 'Hold on to your hat!'),
    T('Bei dem Wetter jagt man keinen Hund vor die Tür.', 'You wouldn’t put a dog out in this weather.'),
    T('Die Fensterläden! Mach die Läden zu!', 'The shutters! Close the shutters!'),
  ],
  nebel: [
    T('Man sieht keine drei Schritte weit.', 'You can’t see three steps ahead.'),
    T('Wer da? … Ach, nur du.', 'Who’s there? … Oh, just you.'),
    T('Im Nebel klingt alles näher.', 'Everything sounds closer in the fog.'),
  ],
  frost: [
    T('Brr. Die Pfützen sind gefroren.', 'Brr. The puddles have frozen.'),
    T('Meine Finger spüre ich nicht mehr.', 'I can’t feel my fingers anymore.'),
    T('Vorsicht, es ist glatt.', 'Careful, it’s slippery.'),
  ],
};

/** Gäste in den Schenken: Sätze je Tageszeit und je Stadt. */
export const SL_SCHENKE = {
  morgen: [T('Einen Kaffee. Stark. Sehr stark.', 'A coffee. Strong. Very strong.'), T('Noch zu früh für alles.', 'Too early for everything.')],
  mittag: [T('Suppe und Brot, mehr brauch ich nicht.', 'Soup and bread, that’s all I need.'), T('Nur kurz sitzen. Die Füße.', 'Just sitting for a bit. My feet.')],
  abend: [T('Noch eine Runde! Ich zahl … morgen.', 'Another round! I’ll pay … tomorrow.'), T('Endlich Feierabend.', 'Finally done for the day.'), T('Rück mal, hier ist noch Platz.', 'Shove over, there’s room here.')],
  nacht: [T('Einer geht noch.', 'One more.'), T('Ich geh gleich. Gleich.', 'I’m going soon. Soon.'), T('Draußen ist es mir zu dunkel.', 'It’s too dark out there for me.')],
  kettlegate: [T('Im Mond fragt keiner, woher du kommst.', 'At the Moon nobody asks where you’re from.'), T('Silas’ Bier schmeckt nach Kanal. Ich trink’s trotzdem.', 'Silas’ beer tastes of canal. I drink it anyway.')],
  wexmoor: [T('Hier drin hört man die Glocke nicht. Deshalb sitz ich hier.', 'In here you can’t hear the bell. That’s why I sit here.'), T('Moorschnaps. Wärmt von innen.', 'Moor schnapps. Warms you from the inside.')],
  dunscar: [T('Kalk im Bier, Kalk im Brot.', 'Lime in the beer, lime in the bread.'), T('Schicht vorbei. Jetzt bin ich wieder ein Mensch.', 'Shift over. Now I’m human again.')],
  calderwick: [T('Die Witwen kochen gut. Für Gefallene.', 'The widows cook well. For the fallen.'), T('Hier unten teilt man die Suppe.', 'Down here you share the soup.')],
  briarholt: [T('Tee mit Tropfen. Ohne Tropfen gibt es keinen.', 'Tea with drops. There’s none without.'), T('Sprich leiser, man hört uns.', 'Speak more quietly, they can hear us.')],
};

/** Zu zweit am Tisch oder im Vorbeigehen. */
export const SL_TRATSCH = {
  kettlegate: [
    [T('Hast du gehört, wieder einer im Kanal.', 'Did you hear, another one in the canal.'), T('Hat das Revier ihn rausgeholt?', 'Did the station fish him out?'), T('Die holen keinen raus. Die schreiben auf.', 'They don’t fish anyone out. They write it down.')],
    [T('Gehst du heut Abend in den Mond?', 'Going to the Moon tonight?'), T('Wenn Silas anschreibt.', 'If Silas lets me run a tab.')],
    [T('Das Theater spielt wieder das Stück mit dem Geist.', 'The theatre’s doing the ghost play again.'), T('Ist das ein Stück?', 'Is that a play?')],
  ],
  wexmoor: [
    [T('Die Glocke hat letzte Nacht geläutet.', 'The bell rang last night.'), T('Unter dem Wasser?', 'Under the water?'), T('Wo sonst.', 'Where else.')],
    [T('Torf ist teurer geworden.', 'Peat’s gone up.'), T('Und das Moor holt sich mehr.', 'And the moor takes more.')],
    [T('Kommst du heut in die Glocke?', 'Coming to the Bell tonight?'), T('Wenn’s nicht regnet.', 'If it doesn’t rain.'), T('Es regnet immer.', 'It always rains.')],
  ],
  briarholt: [
    [T('Wie lange bist du schon zur Kur?', 'How long have you been taking the cure?'), T('Ich weiß es nicht mehr.', 'I don’t remember anymore.')],
    [T('Der Arzt sagt, es wird besser.', 'The doctor says it’s getting better.'), T('Das sagt er allen.', 'He says that to everyone.')],
    [T('Hast du Frau Pell gesehen?', 'Have you seen Mrs. Pell?'), T('Seit dem Tee nicht mehr.', 'Not since tea.')],
  ],
  varrowmouth: [
    [T('Die Flut war heut höher als im Register.', 'High tide was higher than the register says.'), T('Dann ändern sie das Register.', 'Then they’ll change the register.')],
    [T('Wieder ein Wrack draußen.', 'Another wreck out there.'), T('Mit Leuten?', 'With people?'), T('Frag nicht.', 'Don’t ask.')],
    [T('Gehst du heut zur Kielwirtin?', 'Going to the keel landlady’s tonight?'), T('Wenn die Boote alle drin sind.', 'Once the boats are all in.')],
  ],
  schenke: [
    [T('Prost!', 'Cheers!'), T('Auf was?', 'To what?'), T('Darauf, dass wir noch hier sind.', 'To still being here.')],
    [T('Noch eine?', 'Another?'), T('Eine noch. Dann geh ich.', 'One more. Then I’m off.')],
    [T('Hast du den Fremden gesehen?', 'Seen the stranger?'), T('Psst. Sitzt gleich da drüben.', 'Shh. Sitting right over there.')],
    [T('Draußen schüttet es.', 'It’s pouring outside.'), T('Dann bleiben wir eben.', 'Then we stay.')],
  ],
};

/** Straßenereignisse je Stadt (Typen wie in world/DunscarPassanten.js: ausruf, zeitung, streit, nachtwache). */
export const SL_EREIGNISSE = {
  kettlegate: {
    zeitung: { wann: ['morgen', 'mittag'], arten: [], ton: 'ui_zeitung', typ: 'zeitung', rufe: [T('Extrablatt! Wieder ein Toter im Nebel!', 'Extra! Another body in the fog!'), T('Die Kettlegate Post, druckfrisch!', 'The Kettlegate Post, hot off the press!')] },
    glocke: { wann: ['morgen', 'mittag', 'abend'], arten: [], ton: 'glocke_fern', typ: 'ausruf', rufe: [T('Die Uhr am Nordtor schlägt.', 'The North Gate clock is striking.'), T('Schon so spät?', 'That late already?')] },
    streit: { wann: ['mittag', 'abend'], arten: ['markt', 'wohnen'], ton: null, typ: 'streit', zeilen: [[T('Das ist mein Platz am Stand!', 'That’s my spot at the stall!'), T('Seit wann?', 'Since when?'), T('Seit immer!', 'Since forever!')]] },
    nachtwache: { wann: ['nacht'], arten: [], ton: null, typ: 'nachtwache', rufe: [T('Zwölf Uhr, alles … ruhig.', 'Twelve o’clock, all is … quiet.'), T('Licht aus, Türen zu!', 'Lights out, doors shut!')] },
  },
  wexmoor: {
    glocke: { wann: ['morgen', 'mittag', 'abend', 'nacht'], arten: [], ton: 'glocke_fern', typ: 'ausruf', rufe: [T('Die Glocke! Hört ihr sie?', 'The bell! Do you hear it?'), T('Das ist nur der Wind. Nur der Wind.', 'That’s just the wind. Just the wind.')] },
    zug: { wann: ['morgen', 'abend'], arten: ['werk'], ton: 'zug_pfeife', typ: 'ausruf', rufe: [T('Der Zug! Pünktlich, ausnahmsweise.', 'The train! On time, for once.')] },
    streit: { wann: ['mittag'], arten: ['markt', 'hafen'], ton: null, typ: 'streit', zeilen: [[T('Dein Salz ist nass!', 'Your salt is wet!'), T('Hier ist alles nass!', 'Everything here is wet!')]] },
    nachtwache: { wann: ['nacht'], arten: [], ton: null, typ: 'nachtwache', rufe: [T('Keinem Licht folgen! Keinem!', 'Follow no light! None!'), T('Lichtamt. Alles an seinem Platz.', 'Light Office. Everything in its place.')] },
  },
  briarholt: {
    kurglocke: { wann: ['morgen', 'mittag', 'abend'], arten: [], ton: 'bh_kurglocke', typ: 'ausruf', rufe: [T('Die Kurglocke. Alle zur Anwendung.', 'The spa bell. Everyone to treatment.'), T('Schon wieder? Ich war doch eben erst.', 'Again? I only just went.')] },
    kutsche: { wann: ['morgen', 'mittag', 'abend'], arten: ['werk', 'markt'], ton: 'kutsche', typ: 'ausruf', rufe: [T('Eine Kutsche! Neue Gäste.', 'A coach! New guests.')] },
    nachtwache: { wann: ['nacht'], arten: [], ton: null, typ: 'nachtwache', rufe: [T('Bettruhe! Zurück in die Zimmer!', 'Bed rest! Back to your rooms!'), T('Wer ist da noch wach?', 'Who’s still awake out there?')] },
  },
  varrowmouth: {
    horn: { wann: ['morgen', 'abend'], arten: [], ton: 'fest_kahn_horn', typ: 'ausruf', rufe: [T('Das Hafenhorn! Die Flut kommt.', 'The harbour horn! The tide is coming.'), T('Alle Boote rein!', 'All boats in!')] },
    moewen: { wann: ['morgen', 'mittag'], arten: ['hafen'], ton: 'moewe', typ: 'ausruf', rufe: [T('Verdammte Möwen! Mein Fisch!', 'Damn gulls! My fish!')] },
    streit: { wann: ['mittag', 'abend'], arten: ['hafen', 'markt'], ton: null, typ: 'streit', zeilen: [[T('Das steht so nicht im Register!', 'That’s not what the register says!'), T('Dann steht’s falsch drin!', 'Then the register’s wrong!')]] },
    nachtwache: { wann: ['nacht'], arten: [], ton: null, typ: 'nachtwache', rufe: [T('Zollwache. Wer ist da?', 'Customs watch. Who goes there?'), T('Nach der Glocke keine Boote mehr!', 'No boats after the bell!')] },
  },
  schenke: {
    prost: { wann: ['morgen', 'mittag', 'abend', 'nacht'], arten: [], ton: null, typ: 'gaeste' },
  },
};

// --- Zugriff (Welt) ---------------------------------------------------------------------------------------------------
const de = (e) => e[0];
const alle = (liste) => liste.map(de);

/** Sätze im Vorbeigehen: { normal, wetter }. wetter: Sätze zum aktuellen Wetter (nur wenn nicht klar). */
export function slGemurmelFuer(stadt, art, abschnitt, wetter = 'klar') {
  const g = SL_GEMURMEL[stadt] ?? {};
  return { normal: alle([...(g.allgemein ?? []), ...(g[abschnitt] ?? []), ...(g[art] ?? [])]), wetter: alle(SL_WETTER[wetter] ?? []) };
}

/** Sätze der Gäste in einer Schenke. */
export function slSchenkeFuer(stadt, abschnitt, wetter = 'klar') {
  return { normal: alle([...(SL_SCHENKE[abschnitt] ?? []), ...(SL_SCHENKE[stadt] ?? [])]), wetter: alle(SL_WETTER[wetter] ?? []) };
}

export function slTratsch(stadt) { return (SL_TRATSCH[stadt] ?? SL_TRATSCH.schenke).map(alle); }

/** Ereignisse mit deutschen Texten (rufe als Liste, zeilen als Listen). */
export function slEreignisse(stadt) {
  const out = {};
  for (const [id, e] of Object.entries(SL_EREIGNISSE[stadt] ?? {})) {
    out[id] = { ...e, ...(e.rufe ? { rufe: alle(e.rufe) } : {}), ...(e.zeilen ? { zeilen: e.zeilen.map(alle) } : {}) };
  }
  return out;
}

/** Alle Texte als [de, en]. */
function allePaare() {
  const out = [];
  for (const g of Object.values(SL_GEMURMEL)) for (const l of Object.values(g)) out.push(...l);
  for (const l of Object.values(SL_WETTER)) out.push(...l);
  for (const l of Object.values(SL_SCHENKE)) out.push(...l);
  for (const l of Object.values(SL_TRATSCH)) for (const z of l) out.push(...z);
  for (const s of Object.values(SL_EREIGNISSE)) for (const e of Object.values(s)) { out.push(...(e.rufe ?? [])); for (const z of e.zeilen ?? []) out.push(...z); }
  return out;
}

/** Englisches Wörterbuch (Inhalt von src/i18n/en/stadt_leben.json). */
export function slWoerterbuch() {
  const out = {};
  for (const [d, e] of allePaare()) out[d] = e;
  return out;
}

// --- Einbau (Daten) ---------------------------------------------------------------------------------------------------
const FEST_ZEICHEN = /[I#WDRf~]/; // wie WorldScene: diese Kacheln sind kein Boden

/** Nächstes Bodenfeld um eine Kachel (die Kachel selbst zuerst, dann unten, oben, links, rechts). */
function boden(rows, [x, y]) {
  for (const [dx, dy] of [[0, 0], [0, 1], [0, -1], [-1, 0], [1, 0], [0, 2]]) {
    const ch = rows[y + dy]?.[x + dx];
    if (ch && !FEST_ZEICHEN.test(ch)) return [x + dx, y + dy];
  }
  return null;
}

/**
 * Plätze zum Stehenbleiben (Schaufenster, Brunnen, Ecken): Bodenfelder im Abstand von mindestens 8 Feldern,
 * nicht neben ansprechbaren Figuren (die bleiben frei zugänglich). Wer dort ankommt, bleibt kurz stehen und geht weiter.
 */
function plaetzeFuer(m, max = 6) {
  const rows = m.rows;
  const npcs = (m.npcs ?? []).map((n) => n.tile);
  const out = [];
  for (let y = 2; y < rows.length - 1; y += 3) {
    for (let x = 2; x < rows[y].length - 2; x += 5) {
      const ch = rows[y][x];
      if (!ch || FEST_ZEICHEN.test(ch) || ch === '=' || ch === 'L') continue;
      if (npcs.some(([nx, ny]) => Math.abs(nx - x) + Math.abs(ny - y) < 3)) continue;
      if (out.some(([ox, oy]) => Math.abs(ox - x) + Math.abs(oy - y) < 8)) continue;
      out.push([x, y]);
    }
  }
  // gleichmäßig auswählen (nicht alle oben links)
  if (out.length <= max) return out;
  const step = out.length / max;
  return Array.from({ length: max }, (_, i) => out[Math.floor(i * step)]);
}

/**
 * Setzt `stadtleben` auf die Straßenkarten (Ränder = Ankunftsstellen und Stadtkarten-Ausgänge, Türen = Feld vor jeder
 * Fassadentür und vor jeder Tür zu einem Innenraum; dazu die Schenkentür) und auf die Schenken. Die Welt prüft beim
 * Betreten noch einmal, ob die Felder frei und erreichbar sind.
 */
export function applyStadtLeben(content) {
  const maps = content.maps ?? {};
  // Figuren, die in derselben Stadt als ansprechbare Person stehen, laufen dort nicht als Passanten herum (keine Verwechslung)
  const stadtVon = (id, m) => (SL_KARTEN[id.replace(/__warm$/, '')]?.[0] ?? SL_SCHENKEN[id] ?? m.city ?? 'kettlegate');
  const besetzt = {};
  for (const [id, m] of Object.entries(maps)) for (const n of m.npcs ?? []) (besetzt[stadtVon(id, m)] ??= new Set()).add(`npc_${n.id}`);
  // Geliehen wird nur aus Städten desselben Zeichenstils: K1–K3 (ältere Blätter, harte Kontur, Gesichter) bleiben unter sich,
  // die weicheren GY-Passanten ab K4 laufen nicht durch Kettlegate/Wexmoor/Dunscar.
  const vorratFuer = (stadt) => {
    const staedte = SL_STIL_K1K3.includes(stadt) ? SL_STIL_K1K3 : Object.keys(SL_STADT);
    return [...new Map(staedte.flatMap((s) => SL_STADT[s]?.figuren ?? []).map((f) => [f.sheet, f])).values()];
  };
  const figuren = (stadt) => {
    const ok = (f) => !besetzt[stadt]?.has(f.sheet);
    const eigen = (SL_STADT[stadt]?.figuren ?? []).filter(ok);
    if (eigen.length >= 8) return eigen;
    return [...eigen, ...vorratFuer(stadt).filter((f) => ok(f) && !eigen.includes(f))]; // zu wenige eigene: aus den anderen Städten leihen (mit Stadtfarbe)
  };
  for (const [id, m] of Object.entries(maps)) {
    const basis = id.replace(/__warm$/, '');
    const eintrag = SL_KARTEN[basis];
    if (eintrag && m.rows?.length && !m.passanten) {
      const [stadt, art] = eintrag;
      const rows = m.rows;
      const key = (t) => t.join(',');
      const raender = [];
      const tueren = [];
      const dazu = (liste, t, seite) => { if (t && !raender.concat(tueren).some((e) => key(e.tile) === key(t))) liste.push({ tile: t, seite }); };
      let schenkeTuer = null;
      for (const i of m.interactables ?? []) {
        if (i.kind !== 'door' || i.visible_if) continue; // nur Türen, die immer da sind
        const t = boden(rows, i.tile);
        if (!t) continue;
        if (SL_SCHENKEN[i.to]) schenkeTuer = { tile: t, seite: 'H' };
        dazu(tueren, t, 'H');
      }
      rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== 'D' || !rows[y + 1]?.[x] || FEST_ZEICHEN.test(rows[y + 1][x])) return;
        if (tueren.some((t) => t.tile[1] === y + 1 && Math.abs(t.tile[0] - x) <= 1)) return; // breite Tür nur einmal
        dazu(tueren, [x, y + 1], 'H');
      }));
      for (const i of m.interactables ?? []) if (i.kind === 'travel') dazu(raender, boden(rows, i.tile), 'E');
      for (const t of Object.values(m.spawns ?? {})) dazu(raender, boden(rows, t), 'W');
      const plaetze = plaetzeFuer(m).filter((t) => !raender.concat(tueren).some((e) => Math.abs(e.tile[0] - t[0]) + Math.abs(e.tile[1] - t[1]) < 4)).map((tile) => ({ tile, seite: 'P' }));
      maps[id] = { ...m, stadtleben: { art, stadt, frei: true, sl: true, figuren: figuren(stadt), raender, tueren, plaetze, ...(schenkeTuer ? { schenkeTuer } : {}) } };
    }
    if (SL_SCHENKEN[id] && m.rows?.length) maps[id] = { ...maps[id], stadtleben: { art: 'schenke', stadt: SL_SCHENKEN[id], frei: true, schenke: true, figuren: figuren(SL_SCHENKEN[id]) } };
  }
}
