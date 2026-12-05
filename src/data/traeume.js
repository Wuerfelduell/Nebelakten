/**
 * Träume erzählerisch ausgebaut (Seb 2026-11-29). Reine Texte, keine Spielwerte: Wirkung, Chancen und Albtraum-Regeln
 * stehen unverändert in core/Wetter.js (traeumen). Hier liegen die Bilder, aus denen ein Traum gebaut wird:
 *  - TRAUM_STADT: stille Träume je Stadt (statt „traumlos“),
 *  - TRAUM_VORAHNUNG: Bilder des Kommenden (nächster Fall in Kettlegate, danach die nächste Stadt), ohne harte Spoiler,
 *  - TRAUM_RUECKBLICK: Erinnerungen an Entscheidungen (Fallenden, Flags) und an den eigenen Rivalen,
 *  - TRAUM_PFAD_MEHR: weitere Wesen je Pfad (zu den alten in Wetter.js), TRAUM_VISION: Visionen je Pfad ab Seq 4,
 *  - TRAUM_RAHMEN: Rahmen für den Hinweis zum Fall bzw. zu einer offenen Spur je Stadt.
 * Texte [Deutsch, Englisch]; das englische Wörterbuch (src/i18n/en/traeume.json) wird daraus erzeugt (traeumeWoerterbuch).
 */
import { RIVALEN } from './rivale.js';

/** Stille Träume je Stadt: kein Hinweis, keine Wirkung, nur Stimmung. */
export const TRAUM_STADT = {
  kettlegate: [
    ['Du träumst von den Gaslaternen in Ashgrove Lane. Eine nach der anderen geht an, und niemand trägt die Leiter.', 'You dream of the gas lamps on Ashgrove Lane. One after another they light up, and no one carries the ladder.'],
    ['Im Traum sitzt du im Revier und tippst einen Bericht. Die Tasten klappern im Takt des Regens, und Marlowe nickt, ohne aufzusehen.', 'In the dream you sit in the precinct typing a report. The keys clatter in time with the rain, and Marlowe nods without looking up.'],
    ['Du träumst vom Altmarkt am frühen Morgen, als die Stände noch unter Planen schlafen. Es riecht nach nassem Holz und Kaffee.', 'You dream of the Old Market in the early morning, while the stalls still sleep under tarpaulins. It smells of wet wood and coffee.'],
  ],
  wexmoor: [
    ['Du träumst vom Torfkahn. Wasser gluckst unter den Planken, und irgendwo zählt Zunder leise Münzen.', 'You dream of the peat barge. Water gurgles beneath the planks, and somewhere Tinder is quietly counting coins.'],
    ['Im Traum gehst du über den Salzmarkt. Alle Stände verkaufen Licht in Gläsern, und keiner will Geld dafür.', 'In the dream you cross the salt market. Every stall sells light in jars, and no one wants money for it.'],
    ['Du träumst vom Moor bei Ebbe. Die Pfähle des Pfahldorfs stehen wie Finger im Schlick und zeigen alle in dieselbe Richtung.', 'You dream of the bog at low water. The stilts of the stilt village stand like fingers in the mud, all pointing the same way.'],
  ],
  dunscar: [
    ['Du träumst vom Schichtwechsel. Hunderte Lampen ziehen in den Berg, und hundert andere kommen heraus. Niemand sagt ein Wort.', 'You dream of the change of shift. Hundreds of lamps file into the mountain, and a hundred others come out. Nobody says a word.'],
    ['Im Traum liegt Kalkstaub auf allem, auch auf deinen Händen. Er fühlt sich warm an, wie etwas, das noch atmet.', 'In the dream lime dust lies on everything, even your hands. It feels warm, like something that is still breathing.'],
    ['Du träumst vom Speisewagen. Der Tee wird kalt, die Landschaft zieht nicht vorbei, und trotzdem fährt der Zug.', 'You dream of the dining car. The tea goes cold, the landscape does not pass by, and still the train is moving.'],
  ],
  himmel: [
    ['Du träumst von einer Stadt aus Licht. Jeder Schritt dort tut ein wenig weh, als wäre die Luft zu dünn für dich.', 'You dream of a city made of light. Every step there hurts a little, as if the air were too thin for you.'],
  ],
  calderwick: [
    ['Du träumst vom Sturz. Diesmal fällst du langsam, an Terrassen vorbei, auf denen Menschen sitzen und dir zuwinken.', 'You dream of the fall. This time you fall slowly, past terraces where people sit and wave at you.'],
    ['Im Traum stempelt jemand im Quittungsmarkt Quittungen für Dinge, die nie gekauft wurden. Eine trägt deinen Namen.', 'In the dream someone at the receipt market stamps receipts for things that were never bought. One of them bears your name.'],
    ['Du träumst von den Rohrpostleitungen. In jeder Kapsel liegt ein Brief, und alle fangen mit „Als ich noch oben war“ an.', 'You dream of the pneumatic tubes. Every capsule holds a letter, and every one begins with “When I was still up there”.'],
  ],
  briarholt: [
    ['Du träumst von einem Glasgarten im Schnee. Die Blumen drinnen blühen, die draußen sind aus Eis, und beide sehen dich an.', 'You dream of a glass garden in the snow. The flowers inside are in bloom, the ones outside are made of ice, and both look at you.'],
    ['Im Traum fehlt dir ein Tag. Du suchst ihn in deinen Taschen und findest nur einen Pfirsichkern.', 'In the dream a day is missing. You search your pockets for it and find only a peach stone.'],
    ['Du träumst von der Winterpromenade. Kurgäste in weißen Mänteln grüßen dich, als wärt ihr alte Bekannte.', 'You dream of the winter promenade. Spa guests in white coats greet you as if you were old acquaintances.'],
  ],
  varrowmouth: [
    ['Du träumst von der Flut. Sie kommt leise, Stufe um Stufe, und klopft an jede Tür, bevor sie hereinkommt.', 'You dream of the tide. It comes quietly, step by step, and knocks at every door before it comes in.'],
    ['Im Traum läutet die Pegelglocke. Mit jedem Schlag liest jemand am Hafen einen Namen vor, und keiner davon ist deiner.', 'In the dream the gauge bell rings. With every stroke someone at the harbour reads out a name, and none of them is yours.'],
    ['Du träumst von Möwen über dem Wrackfeld. Sie kreisen, als suchten sie etwas, das das Meer vergessen hat.', 'You dream of gulls over the wreck field. They circle as if searching for something the sea has forgotten.'],
  ],
};

/**
 * Vorahnungen: Kettlegate je laufendem Fall ein Bild vom nächsten, danach je Kapitel eines von der nächsten Stadt.
 * Nur Stimmung und Gegenstände, keine Namen von Tätern und keine Lösungen.
 */
export const TRAUM_VORAHNUNG = {
  arrival: [['Du träumst von einer Laterne an einer Brücke. Sie flackert, als wollte sie dir etwas sagen, und geht aus.', 'You dream of a lantern by a bridge. It flickers as if it wanted to tell you something, and goes out.']],
  case_01: [['Im Traum fällt Asche wie Schnee auf einen kleinen Grabstein. Ein Kinderlied klingt von unter der Erde, sehr leise.', 'In the dream ash falls like snow on a small headstone. A children\'s song rises from under the earth, very quietly.']],
  report_01: [['Im Traum fällt Asche wie Schnee auf einen kleinen Grabstein. Ein Kinderlied klingt von unter der Erde, sehr leise.', 'In the dream ash falls like snow on a small headstone. A children\'s song rises from under the earth, very quietly.']],
  case_02: [['Du träumst vom Revier. Jemand singt in den Akten, und als du die Schublade aufziehst, verstummt das Lied.', 'You dream of the precinct. Someone is singing inside the files, and when you pull open the drawer, the song falls silent.']],
  case_03: [['Im Traum schlägt eine Turmuhr drei falsche Töne. Auf einer Bühne öffnet eine Frau den Mund, und heraus kommt nur Stille.', 'In the dream a tower clock strikes three wrong notes. On a stage a woman opens her mouth, and only silence comes out.']],
  case_04: [['Du träumst von einer Glocke, die es nicht gibt. Sie läutet unter Wasser, und am Kanal glüht ein Ofen bis in den Himmel.', 'You dream of a bell that does not exist. It rings under water, and by the canal a furnace glows up into the sky.']],
  case_05: [['Im Traum blitzt eine Kamera. Auf dem Bild stehen alle Gäste eines Balls, und einer von ihnen hat kein Gesicht.', 'In the dream a camera flashes. The picture shows all the guests at a ball, and one of them has no face.']],
  case_06: [['Du träumst von einem trockenen Zimmer, in dem jemand ertrinkt. Das Wasser ist nirgends, und trotzdem hörst du es tropfen.', 'You dream of a dry room in which someone is drowning. The water is nowhere, and still you hear it dripping.']],
  case_07: [['Im Traum gehen Kinder im Nachthemd durch Ashgrove, mit geschlossenen Augen. Sie gehen alle zu einem Ort, den du nicht kennst.', 'In the dream children in nightshirts walk through Ashgrove with their eyes closed. They are all walking to a place you do not know.']],
  case_08: [['Du träumst von einem neuen Stern über Kettlegate. Er ist schön, und er sieht dich an. Auf deinem Schreibtisch liegen Briefe ohne Absender.', 'You dream of a new star over Kettlegate. It is beautiful, and it is looking at you. On your desk lie letters without a sender.']],
  case_09: [['Im Traum fährt ein Zug durch Moor und Nebel. Am Ende der Gleise brennt ein Leuchtfeuer, und Lichtkegel tasten die Gassen nach dir ab.', 'In the dream a train runs through bog and fog. At the end of the tracks a beacon burns, and cones of light search the alleys for you.']],
  k1_abreise: [['Im Traum fährt ein Zug durch Moor und Nebel. Am Ende der Gleise brennt ein Leuchtfeuer, und Lichtkegel tasten die Gassen nach dir ab.', 'In the dream a train runs through bog and fog. At the end of the tracks a beacon burns, and cones of light search the alleys for you.']],
  kapitel2: [
    ['Du träumst von einem Zug, der in einen Berg fährt. Drinnen rufen Stimmen Schichtnummern aus, und unter dem Fels atmet etwas Altes.', 'You dream of a train that runs into a mountain. Inside, voices call out shift numbers, and beneath the rock something old is breathing.'],
    ['Im Traum pfeift jemand ein Signal, das du nicht kennst. Der Kalk unter deinen Füßen antwortet.', 'In the dream someone whistles a signal you do not know. The lime beneath your feet answers.'],
  ],
  kapitel3: [
    ['Du träumst von Gleisen, die nach oben führen, durch die Wolken. Oben ist es hell, so hell, dass es brennt, und dann fällst du.', 'You dream of tracks that lead upwards, through the clouds. Up there it is bright, so bright it burns, and then you fall.'],
    ['Im Traum steht ein Thron am Ende einer Treppe aus Licht. Jemand sitzt darauf und lacht, ohne dich anzusehen.', 'In the dream a throne stands at the end of a staircase of light. Someone sits on it and laughs without looking at you.'],
  ],
  kapitel4: [
    ['Du träumst von Gärten unter Glas, mitten im Winter. Dort wachsen Tage, die Menschen verloren haben, und jemand pflückt sie.', 'You dream of gardens under glass in the middle of winter. Days that people have lost grow there, and someone is picking them.'],
    ['Im Traum riecht alles nach Pfirsich und Desinfektion. Eine Schwester legt dir die Hand auf die Stirn und fragt, welchen Tag du nicht mehr brauchst.', 'In the dream everything smells of peach and disinfectant. A nurse lays her hand on your forehead and asks which day you no longer need.'],
  ],
  kapitel5: [
    ['Du träumst von einer Leitung, die nach oben führt. An ihrem Ende wartet ein Thron, und diesmal reicht deine Kraft fast.', 'You dream of a line that leads upwards. At its end a throne is waiting, and this time your strength is almost enough.'],
  ],
  kapitel6: [
    ['Du träumst vom Meer. Es kommt und geht, und mit jeder Flut bringt es Namen mit, die irgendwo aufgeschrieben werden müssen.', 'You dream of the sea. It comes and goes, and with every tide it brings names that must be written down somewhere.'],
    ['Im Traum steht ein Hafen bis zu den Knien im Wasser. In einem Keller liegt ein Buch, das jeden kennt, der je ertrunken ist.', 'In the dream a harbour stands knee-deep in water. In a cellar lies a book that knows everyone who ever drowned.'],
  ],
};

/** Rückblicke auf Entscheidungen. Schlüssel = Ende-Id (state.endings) oder `flag:<name>`. Jeder kommt höchstens einmal. */
export const TRAUM_RUECKBLICK = {
  'flag:vey_fled': ['Du träumst von Miriam Vey, wie sie im Regen davongeht. Sie dreht sich einmal um, und du weißt bis heute nicht, ob sie dir danken oder dich verfluchen wollte.', 'You dream of Miriam Vey walking away in the rain. She turns around once, and to this day you do not know whether she meant to thank you or curse you.'],
  c9_perfect: ['Im Traum stehst du wieder in der Sternwarte. Die gestohlenen Träume fliegen heim wie Tauben, und einer streift dich im Vorbeiflug.', 'In the dream you stand in the observatory again. The stolen dreams fly home like pigeons, and one brushes past you on its way.'],
  c9_good: ['Du träumst von der Scherbennacht. Der Himmel bricht, und irgendwo in den Splittern läuft Starling mit seinem Hauptbuch davon.', 'You dream of the Night of Shards. The sky breaks, and somewhere in the splinters Starling runs off with his ledger.'],
  c9_early: ['Im Traum ist die Kuppel wieder leer. Du kommst zu früh, immer wieder zu früh, und der Stern fällt trotzdem.', 'In the dream the dome is empty again. You arrive too early, again and again too early, and the star falls anyway.'],
  c9_vey: ['Du träumst von Prices Akte. Auf jeder Seite steht Veys Name, und auf der letzten, ganz klein, deiner.', 'You dream of Price\'s file. Vey\'s name is on every page, and on the last one, very small, yours.'],
  'flag:k2_zunder_free': ['Im Traum sperrst du wieder die Zelle im Wachhaus auf. Zunder grinst, als hätte sie nie daran gezweifelt, und die Glocken der Grauspäher läuten hinter euch.', 'In the dream you unlock the cell in the guardhouse again. Tinder grins as if she had never doubted it, and the Grey Scouts\' bells ring behind you.'],
  k2_rein: ['Du träumst vom Gerichtssaal in Wexmoor. Brandt sieht dich an, und der Richter liest die Namen vor wie ein Gedicht, das er auswendig kann.', 'You dream of the courtroom in Wexmoor. Brandt looks at you, and the judge reads the names like a poem he knows by heart.'],
  k2_moor: ['Im Traum erlischt das Leuchtfeuer. Hunderte kleine Lichter steigen aus der Asche und verschwinden über dem Moor, ohne sich umzusehen.', 'In the dream the beacon goes out. Hundreds of small lights rise from the ashes and vanish over the bog without looking back.'],
  k2_lichtmeister: ['Du träumst von Brandts Ring an deinem Finger. Weit weg dreht sich ein Feuer zu dir um, wie ein Hund, der seinen Namen hört.', 'You dream of Brandt\'s ring on your finger. Far away a fire turns towards you, like a dog that hears its name.'],
  k2_meer: ['Im Traum sitzt du wieder im Boot mit Kit und Zunder. Hinter euch tastet das Leuchtfeuer über das Wasser und findet euch nicht.', 'In the dream you are in the boat with Kit and Tinder again. Behind you the beacon sweeps across the water and does not find you.'],
  k3_feierabend: ['Du träumst vom letzten Zug. Die Toten steigen aus, nehmen die Mützen ab und gehen nach Hause. Einer nickt dir zu.', 'You dream of the last train. The dead get off, take off their caps and walk home. One of them nods to you.'],
  k3_stilllegung: ['Im Traum stürzt die Rufbrücke wieder ein. Danach ist es so still, dass du deinen eigenen Herzschlag im Fels hörst.', 'In the dream the call bridge collapses again. Afterwards it is so quiet that you hear your own heartbeat in the rock.'],
  k3_gegenstimme: ['Du träumst, du rufst in die Schlucht, und deine Stimme hält etwas fest. Sie wird nicht müde. Du schon.', 'You dream that you call into the gorge, and your voice holds something in place. It does not tire. You do.'],
  k3_vollzaehlig: ['Im Traum zählst du die Schicht durch. Alle sind da, alle tragen Lampen, und auf deiner Karte steht ein Wort, das du nicht lesen willst.', 'In the dream you count the shift. Everyone is there, everyone carries a lamp, and on your card is a word you do not want to read.'],
  bha_wahl: ['Du träumst von Briarholt. Jemand fragt dich höflich, ob er einen deiner Tage behalten darf, und du darfst Nein sagen.', 'You dream of Briarholt. Someone politely asks whether they may keep one of your days, and you are allowed to say no.'],
  bha_winter: ['Im Traum fällt Schnee in den stillgelegten Garten. In einem einzigen Fenster brennt Licht, und drinnen wärmt jemand Suppe.', 'In the dream snow falls into the shut-down garden. Light burns in a single window, and inside someone is warming soup.'],
  bha_verwahrt: ['Du träumst von einer gekühlten Klappe voller Tage. Daneben hängt eine Liste, und jeder Eintrag ist sauber gegengezeichnet.', 'You dream of a chilled hatch full of days. Beside it hangs a list, and every entry is neatly countersigned.'],
  bha_schmerzlos: ['Im Traum blüht Briarholt, und niemand weint. Ein Brief von Orla liegt auf deinem Kissen, ohne Anrede.', 'In the dream Briarholt is in bloom, and no one is crying. A letter from Orla lies on your pillow, without a greeting.'],
  k6_ende_schliessen: ['Du träumst vom Register. Du schlägst es zu, und tausend fremde Namen bleiben bei dir, leicht wie Federn.', 'You dream of the register. You close it, and a thousand strangers\' names stay with you, light as feathers.'],
  k6_ende_verbrennen: ['Im Traum brennt das Register, und das Wasser steigt. Die Boote sind voll, und niemand winkt dir, aber alle leben.', 'In the dream the register burns, and the water rises. The boats are full, and nobody waves to you, but everyone is alive.'],
  k6_ende_uebergeben: ['Du träumst von Nell, die die Namen trägt. Du schreibst, sie liest vor, und das Meer hört zu.', 'You dream of Nell carrying the names. You write, she reads aloud, and the sea listens.'],
  k6_ende_koenig: ['Du träumst von einem Fels über dem Meer. Darunter steht etwas geschrieben, aber jedes Mal, wenn du dich bückst, steigt die Flut.', 'You dream of a rock above the sea. Something is written beneath it, but every time you bend down, the tide rises.'],
  k6_ende_ismay: ['Im Traum steigt eine Krone aus Wolken und Wrackholz über Varrowmouth auf. Sie dreht sich einmal nach dir um und geht weiter.', 'In the dream a crown of clouds and wreck wood rises over Varrowmouth. It turns back to you once and keeps going.'],
  k6_ende_wuerdig: ['Du träumst von Ismay auf den Stufen des Leuchtfeuers. Sie hebt die Hand, und du wartest auf den Schlag. Er kommt nie.', 'You dream of Ismay on the lighthouse steps. She raises her hand, and you wait for the blow. It never comes.'],
  k6_ende_teilen: ['Im Traum haltet ihr zu zweit das Register offen. Keine Hand steigt höher, und keine lässt los.', 'In the dream the two of you hold the register open together. No hand climbs higher, and neither lets go.'],
};

/** Rückblick auf den eigenen Rivalen je Stand ({name}); nur wenn man ihm begegnet ist. */
export const TRAUM_RIVALE = {
  rivale: [
    ['Du träumst von {name}. Ihr lauft auf demselben Pfad, Schulter an Schulter, und keiner will als Erster langsamer werden.', 'You dream of {name}. The two of you run along the same pathway, shoulder to shoulder, and neither wants to be the first to slow down.'],
    ['Im Traum kauft {name} auf dem Markt genau die Zutat, die du brauchst, und hält sie dir lächelnd unter die Nase.', 'In the dream {name} buys exactly the ingredient you need at the market and holds it under your nose with a smile.'],
  ],
  verbuendet: [['Du träumst von einer Nachtwache mit {name}. Ihr redet kaum, aber jeder schläft ein bisschen ruhiger, weil der andere wach ist.', 'You dream of a night watch with {name}. You barely talk, but each of you sleeps a little more easily because the other is awake.']],
  erledigt: [['Im Traum hörst du wieder das leise Lachen vom Ende eures letzten Kampfes. {name} ist fort, und der Pfad vor dir ist sehr leer.', 'In the dream you hear the quiet laugh from the end of your last fight again. {name} is gone, and the pathway ahead of you is very empty.']],
  fort: [['Du träumst davon, wie {name} den Pfad verlässt, ohne sich umzudrehen. Was du dafür bezahlt hast, ziehst du im Traum noch einmal aus der Tasche.', 'You dream of {name} leaving the pathway without turning around. In the dream you take what you paid for it out of your pocket once more.']],
};

/** Weitere Wesen je Pfad (zum alten Satz in core/Wetter.js TRAUM_PFAD). */
export const TRAUM_PFAD_MEHR = {
  laterne: [
    ['Ein Leuchtturm steht mitten in einer Stadt. Sein Licht dreht sich nicht über das Meer, sondern über die Fenster, und es bleibt an deinem hängen.', 'A lighthouse stands in the middle of a city. Its light does not sweep the sea but the windows, and it lingers on yours.'],
    ['Motten umschwirren dich, als wärst du die Flamme. Eine flüstert, dass sie dich gern verbrennen sähe, nur ein bisschen.', 'Moths swarm around you as if you were the flame. One whispers that it would like to see you burn, just a little.'],
  ],
  schluessel: [
    ['Du findest ein Schlüsselloch in deiner eigenen Handfläche. Auf der anderen Seite schaut jemand hindurch.', 'You find a keyhole in the palm of your own hand. On the other side someone is looking through.'],
    ['Ein Pförtner ohne Gesicht reicht dir einen Ring mit tausend Schlüsseln. Nur einer passt nirgends, und der ist warm.', 'A faceless porter hands you a ring with a thousand keys. Only one fits nowhere, and that one is warm.'],
  ],
  echo: [
    ['Du rufst in einen Brunnen, und dein Name kommt dreimal zurück, jedes Mal in einer anderen Stimme.', 'You call into a well, and your name comes back three times, each time in a different voice.'],
    ['Ein Chor ohne Sänger übt ein Lied über dich. Sie haben die letzte Strophe noch nicht geschrieben.', 'A choir without singers is rehearsing a song about you. They have not written the last verse yet.'],
  ],
  maske: [
    ['Du stehst in einem Spiegelsaal. Alle Spiegelbilder tragen Masken, nur eines nicht, und das ist nicht deines.', 'You stand in a hall of mirrors. Every reflection wears a mask except one, and that one is not yours.'],
    ['Auf einem Maskenball tanzt jemand mit dir, der deine Schritte kennt, bevor du sie machst. Zum Abschied küsst er die Maske, nicht dich.', 'At a masked ball someone dances with you who knows your steps before you make them. In farewell they kiss the mask, not you.'],
  ],
  faden: [
    ['Eine Spinne so groß wie ein Haus webt deinen Lebenslauf. Sie hält inne, als sie merkt, dass du zusiehst.', 'A spider as big as a house is weaving the story of your life. It pauses when it notices you are watching.'],
    ['Du ziehst an einem Faden an deinem Ärmel, und eine ganze Straße kommt mit. Am Ende hält jemand die Schere bereit.', 'You pull a thread on your sleeve, and a whole street comes with it. At the end someone holds the scissors ready.'],
  ],
  sq_uhr: [
    ['Alle Uhren der Stadt schlagen gleichzeitig, nur deine nicht. Eine Stimme fragt freundlich, ob du noch Zeit hast.', 'All the clocks in the city strike at once, except yours. A voice asks kindly whether you still have time.'],
    ['Ein Pendel schwingt über deinem Bett, und mit jedem Schlag wirst du einen Tag jünger. Dann hält es an und wartet.', 'A pendulum swings above your bed, and with every stroke you grow a day younger. Then it stops and waits.'],
  ],
  sq_waage: [
    ['Ein Richter ohne Augen wiegt deine Taten mit Sand ab. Der Sand reicht nie ganz.', 'An eyeless judge weighs your deeds against sand. There is never quite enough sand.'],
    ['Du hältst eine Waage in jeder Hand. Sobald die eine ruhig wird, kippt die andere, und jemand zählt mit.', 'You hold a scale in each hand. As soon as one settles, the other tips, and someone is keeping count.'],
  ],
  eisen: [
    ['Du stehst in einer Schmiede, und die Hämmer schlagen deinen Herzschlag. Ein Meister prüft die Klinge und sagt: „Noch nicht.“', 'You stand in a forge, and the hammers beat out your heartbeat. A master inspects the blade and says: “Not yet.”'],
    ['Eine Rüstung ohne Träger salutiert vor dir. Als du sie anziehst, passt sie, als wäre sie für dich gegossen worden.', 'A suit of armour without a wearer salutes you. When you put it on, it fits as if it had been cast for you.'],
  ],
  kessel: [
    ['Du sitzt in einer Küche ohne Wände. Eine Köchin rührt in einem Topf, in dem Sterne schwimmen, und reicht dir den Löffel.', 'You sit in a kitchen without walls. A cook stirs a pot in which stars are swimming and hands you the spoon.'],
    ['Aus jeder Phiole in deinem Regal schaut ein Auge. Alle blinzeln gleichzeitig, als hätten sie dir etwas zu sagen.', 'An eye looks out of every vial on your shelf. They all blink at once, as if they had something to tell you.'],
  ],
  sq_moor: [
    ['Wurzeln wachsen dir aus den Füßen in den Torf. Es tut nicht weh. Es fühlt sich an wie nach Hause kommen.', 'Roots grow from your feet into the peat. It does not hurt. It feels like coming home.'],
    ['Ein Irrlicht führt dich über den Sumpf und bleibt an einer Stelle stehen. Darunter liegt jemand, der dir sehr ähnlich sieht.', 'A will-o\'-the-wisp leads you across the marsh and stops at one spot. Beneath it lies someone who looks very much like you.'],
  ],
};

/** Visionen je Pfad ab Seq 4 (Halbgott), Seq 3 (Heiliger) und Seq 2/1 (Engel). Ersetzen das Wesen, Wirkung bleibt gleich. */
export const TRAUM_VISION = {
  laterne: {
    4: ['Du bist die Laterne. Die Stadt liegt dunkel unter dir, und jeder, der zu dir aufsieht, wirft keinen Schatten mehr.', 'You are the lantern. The city lies dark beneath you, and everyone who looks up at you no longer casts a shadow.'],
    3: ['Im Traum beten Menschen in einer Kapelle zu einem Licht. Es dauert eine Weile, bis du merkst, dass du dieses Licht bist.', 'In the dream people pray to a light in a chapel. It takes a while before you realise that you are that light.'],
    2: ['Du siehst die Welt von so hoch oben, dass Städte wie Glut aussehen. Du könntest sie alle anfachen. Oder auslöschen.', 'You see the world from so high above that cities look like embers. You could fan them all into flame. Or put them out.'],
  },
  schluessel: {
    4: ['Jede Tür der Welt steht dir offen, und hinter jeder steht eine Version von dir, die einen anderen Weg gegangen ist.', 'Every door in the world stands open to you, and behind each one stands a version of you that took another path.'],
    3: ['Du stehst vor einer Tür ohne Schloss. Die Gläubigen dahinter klopfen, und du entscheidest, wer eintreten darf.', 'You stand before a door with no lock. The faithful behind it are knocking, and you decide who may enter.'],
    2: ['Du hältst einen Schlüssel aus Sternenlicht. Er schließt keine Tür auf, sondern die Grenze zwischen dem, was ist, und dem, was sein könnte.', 'You hold a key made of starlight. It does not unlock a door but the border between what is and what could be.'],
  },
  echo: {
    4: ['Jedes Wort, das je in dieser Stadt gesprochen wurde, hallt durch dich hindurch. Eines davon war ein Versprechen an dich.', 'Every word ever spoken in this city echoes through you. One of them was a promise made to you.'],
    3: ['Tausend Stimmen beten zu dir, und du hörst sie alle gleichzeitig. Wenn du dich konzentrierst, wird eine davon lauter.', 'A thousand voices pray to you, and you hear them all at once. When you concentrate, one of them grows louder.'],
    2: ['Du sprichst ein einziges Wort, und es hallt so weit, dass es noch in hundert Jahren jemand hören wird.', 'You speak a single word, and it echoes so far that someone will still hear it in a hundred years.'],
  },
  maske: {
    4: ['Du ziehst dein Gesicht ab wie eine Maske. Darunter ist nichts, und dieses Nichts lächelt.', 'You peel off your face like a mask. Beneath it is nothing, and that nothing smiles.'],
    3: ['Im Traum tragen alle Gläubigen dein Gesicht. Sie sehen dich an, und du weißt nicht mehr, welches das echte ist.', 'In the dream all the faithful wear your face. They look at you, and you no longer know which one is real.'],
    2: ['Du bist jeder auf einem Maskenball zugleich. Wenn die Musik endet, nimmst du alle Masken auf einmal ab.', 'You are everyone at a masked ball at once. When the music ends, you take off all the masks at the same time.'],
  },
  faden: {
    4: ['Du siehst die Fäden zwischen allen Menschen der Stadt. Wenn du an einem ziehst, dreht sich jemand in einer fernen Gasse um.', 'You see the threads between everyone in the city. When you pull on one, someone turns around in a distant alley.'],
    3: ['Deine Gläubigen hängen an Fäden aus Gebet. Sie halten dich so fest wie du sie.', 'Your faithful hang on threads of prayer. They hold you as tightly as you hold them.'],
    2: ['Du webst einen Teppich, der die ganze Welt zeigt. Ganz am Rand ist noch ein Stück frei, und die Farbe dafür bist du.', 'You weave a tapestry that shows the whole world. At the very edge a piece is still bare, and the colour for it is you.'],
  },
  sq_uhr: {
    4: ['Die Zeit steht still, und du gehst zwischen den eingefrorenen Menschen hindurch. Eine Frau blinzelt. Sie sieht dich.', 'Time stands still, and you walk among the frozen people. A woman blinks. She sees you.'],
    3: ['Gebete erreichen dich, bevor sie gesprochen werden. Du antwortest auf Fragen, die noch niemand gestellt hat.', 'Prayers reach you before they are spoken. You answer questions no one has asked yet.'],
    2: ['Du hältst das Zifferblatt der Welt in der Hand. Ein Zeiger fehlt, und alle warten, ob du ihn einsetzt.', 'You hold the clock face of the world in your hand. One hand is missing, and everyone waits to see whether you will put it in.'],
  },
  sq_waage: {
    4: ['Du wiegst eine ganze Stadt in deiner Hand. Sie ist leichter, als du dachtest, und schwerer, als du tragen willst.', 'You weigh an entire city in your hand. It is lighter than you thought and heavier than you want to carry.'],
    3: ['Deine Gläubigen bringen dir ihre Streitigkeiten. Wo du hinsiehst, gleichen sich die Schalen aus, und keiner widerspricht.', 'Your faithful bring you their quarrels. Wherever you look, the scales level out, and no one objects.'],
    2: ['Du stehst selbst in einer Waagschale. In der anderen liegt nichts, und trotzdem hält sie dich in der Schwebe.', 'You stand in one of the scales yourself. The other holds nothing, and still it keeps you suspended.'],
  },
  eisen: {
    4: ['Deine Haut ist Stahl, dein Blut ist Glut. Ein Heer aus Eisen steht hinter dir und wartet auf ein Wort.', 'Your skin is steel, your blood is embers. An army of iron stands behind you, waiting for a word.'],
    3: ['In einer Schmiede beten Arbeiter zu dir, während sie Klingen härten. Jeder Hammerschlag ist ein Amen.', 'In a forge workers pray to you while they temper blades. Every hammer blow is an amen.'],
    2: ['Du schmiedest einen Berg zu einer einzigen Klinge. Sie ist so schwer, dass nur du sie heben kannst.', 'You forge a mountain into a single blade. It is so heavy that only you can lift it.'],
  },
  kessel: {
    4: ['Du bist der Kessel. Alles, was in dich fällt, wird zu etwas anderem, und manches davon schreit dabei.', 'You are the cauldron. Everything that falls into you becomes something else, and some of it screams as it does.'],
    3: ['Deine Gläubigen trinken aus deiner Hand und werden gesund. Einer trinkt zu viel, und du siehst zu, was aus ihm wird.', 'Your faithful drink from your hand and are healed. One drinks too much, and you watch what becomes of him.'],
    2: ['Du rührst ein Meer um wie eine Suppe. Was daraus aufsteigt, hat noch keinen Namen, und es wartet auf deinen.', 'You stir an ocean like a soup. What rises from it has no name yet, and it is waiting for yours.'],
  },
  sq_moor: {
    4: ['Das ganze Moor ist dein Körper. Du spürst jeden Schritt eines Wanderers und jede Leiche, die du behalten hast.', 'The whole bog is your body. You feel every step of every wanderer and every corpse you have kept.'],
    3: ['Pilger legen Blumen an den Rand des Sumpfes. Was du nimmst, kehrt verwandelt zu ihnen zurück, und sie danken dir dafür.', 'Pilgrims lay flowers at the edge of the marsh. What you take returns to them transformed, and they thank you for it.'],
    2: ['Du atmest, und das Land atmet mit. Städte versinken langsam und werden fruchtbar. Niemand hat dich darum gebeten.', 'You breathe, and the land breathes with you. Cities slowly sink and become fertile. No one asked you to.'],
  },
};

/** Rahmen für den Hinweis im Traum je Stadt: [vorher, nachher]. Kettlegate nutzt die alten Sätze aus core/Wetter.js. */
export const TRAUM_RAHMEN = {
  wexmoor: [['Im Traum sitzt du im Torfkahn und liest im Schein einer Öllampe. Auf einem nassen Zettel steht:', 'In the dream you sit in the peat barge reading by the light of an oil lamp. On a damp slip of paper it says:'], ['Als du aufwachst, ist der Zettel fort, aber die Worte sind noch da.', 'When you wake, the slip is gone, but the words are still there.']],
  dunscar: [['Im Traum ruft jemand aus der Tiefe des Bergs. Zwischen den Schichtnummern hörst du deutlich:', 'In the dream someone calls from deep in the mountain. Between the shift numbers you hear clearly:'], ['Du wachst mit Kalkstaub auf den Lippen auf und erinnerst dich an jedes Wort.', 'You wake with lime dust on your lips and remember every word.']],
  calderwick: [['Im Traum fällt eine Rohrpostkapsel neben dein Kissen. Darin liegt eine Quittung mit einer Notiz:', 'In the dream a pneumatic capsule drops beside your pillow. Inside is a receipt with a note:'], ['Als du aufwachst, kannst du die Notiz noch auswendig.', 'When you wake, you still know the note by heart.']],
  briarholt: [['Im Traum reicht dir eine Kurschwester ein Krankenblatt. Unter deinem Namen steht:', 'In the dream a spa nurse hands you a patient chart. Below your name it says:'], ['Du wachst auf, und der Satz ist nicht verschwunden wie die anderen Tage.', 'You wake, and the sentence has not vanished like the other days.']],
  varrowmouth: [['Im Traum spült die Flut eine Flaschenpost an. Auf dem Zettel darin steht:', 'In the dream the tide washes up a message in a bottle. The note inside says:'], ['Du wachst mit Salz auf der Haut auf und weißt noch, was dort stand.', 'You wake with salt on your skin and still know what it said.']],
  himmel: [['Im Traum steht ein Satz in Licht geschrieben über dir:', 'In the dream a sentence is written in light above you:'], ['Er brennt noch hinter deinen Lidern, als du aufwachst.', 'It still burns behind your eyelids when you wake.']],
};

/** Hinweis auf eine offene Nebenspur (keine Wirkung). */
export const TRAUM_SPUR = [
  ['Im Traum taucht eine Sache wieder auf, die du angefangen und nicht zu Ende gebracht hast:', 'In the dream something you started and never finished comes back to you:'],
  ['Du wachst mit dem Gefühl auf, etwas vergessen zu haben. Dann fällt es dir ein.', 'You wake with the feeling that you have forgotten something. Then it comes back to you.'],
];

/** Überschriften und Oberfläche. */
export const TRAUM_UI = {
  vorahnung: ['Eine Vorahnung', 'A premonition'],
  rueckblick: ['Erinnerung im Traum', 'A memory in a dream'],
  vision: ['Eine Vision', 'A vision'],
  spur: ['Ein Traum', 'A dream'],
  ruhig: ['Ein stiller Traum', 'A quiet dream'],
  partner: ['Spieler 2 träumt', 'Player 2 dreams'],
  partner1: ['Spieler 1 träumt', 'Player 1 dreams'],
  partner_wach: ['Spieler 2 wacht ebenfalls ausgeruht auf.', 'Player 2 also wakes up rested.'],
};

const de = (p) => p?.[0] ?? '';

/** Deutscher Text mit eingesetztem Namen. */
export const traumDe = (pair, name = '') => de(pair).replaceAll('{name}', name);

/** Englisches Wörterbuch aller Traumtexte (Rivalennamen für beide Spieler eingesetzt). */
export function traeumeWoerterbuch() {
  const out = {};
  const add = (p) => { if (p?.[0] && p[1]) out[p[0]] = p[1]; };
  for (const list of Object.values(TRAUM_STADT)) list.forEach(add);
  for (const list of Object.values(TRAUM_VORAHNUNG)) list.forEach(add);
  Object.values(TRAUM_RUECKBLICK).forEach(add);
  for (const list of Object.values(TRAUM_PFAD_MEHR)) list.forEach(add);
  for (const v of Object.values(TRAUM_VISION)) Object.values(v).forEach(add);
  for (const [a, b] of Object.values(TRAUM_RAHMEN)) { add(a); add(b); }
  TRAUM_SPUR.forEach(add);
  Object.values(TRAUM_UI).forEach(add);
  for (const r of Object.values(RIVALEN)) {
    for (const name of [r.name, r.name2]) for (const list of Object.values(TRAUM_RIVALE)) for (const [d, e] of list) out[d.replaceAll('{name}', name)] = e.replaceAll('{name}', name);
  }
  return out;
}
