/**
 * Pfadviertel beleben (2026-11-28): Die zehn Calderwicker Pfadviertel (o3_<pfad>) wirkten trotz Gildenzeichen (PR #665) leer.
 * Je Viertel kommt dazu:
 *   1. Gläubige des Pfades als Passanten im Gildenhof und am Anfang des Boulevards (world/DunscarPassanten.js mit `passanten.pfadviertel`),
 *      mit eigenem Gemurmel, Tratsch, einer Andacht als Ereignis und Sätzen, die auf den Fortschritt im Viertel reagieren
 *      (Herde, Oberhaupt, Herz, Pfadviertel-Geschichte, Weihe). Weiter trauen sie sich nicht, dort streifen die Monster.
 *   2. Eine Vorbeterin oder ein Vorbeter im Gildenhof (eigene Figur aus vorhandenen Laufblättern, Dialog je Fortschritt).
 *   3. Eine kleine Nebenaufgabe „Weihe“: vier erloschene Gildenzeichen (Halle, Boulevard, erster und letzter Hof der Gassen) neu weihen.
 *      Jedes geweihte Zeichen leuchtet danach in der Pfadfarbe; ist alles geweiht, kommen mehr Gläubige in den Hof, und es gibt Lohn.
 *   4. Requisiten aus vorhandenen Grafiken passend zum Pfad im Gildenhof und am Boulevard (Kerzenstände, Maskenständer, Torfpresse …).
 * Die Vorbeter tragen Laufblätter, die auf keiner anderen Karte stehen (tests/figuren_eigen*.test.js: eigene Blätter teilt niemand).
 * Läuft nach applyPfadviertelRequisiten (alle Plätze stehen fest). Texte [de, en]; src/i18n/en/pfadviertel_leben.json wird daraus erzeugt
 * (pvlWoerterbuch, der Test prüft Gleichheit).
 */
import { setzeNahe } from './innen2.js';
import { PVG } from './pfadviertelGeschichte.js';
import { PFADVIERTEL_ZEICHEN } from './pfadviertelRequisiten.js';

export const PVL_LOHN = { money: 10000, items: { geisteressenz: 2, silberstaub: 2 } };

/** Wo die vier erloschenen Zeichen stehen (Zielfelder, setzeNahe sucht das nächste freie): Halle, Boulevard, erster Hof, letzter Hof. */
export const PVL_STELLEN = [[24, 7], [37, 13], [19, 25], [40, 24]];
export const PVL_ORTE = [['in der Gildenhalle', 'in the guild hall'], ['am Boulevard', 'on the boulevard'], ['im ersten Hof', 'in the first yard'], ['im letzten Hof', 'in the last yard']];
/** Vorbeter: gleich neben dem Eingang, gut zu sehen. */
export const PVL_VORBETER_FELD = [8, 16];
/** Requisiten im Gildenhof (freie Ecken), am Boulevard, im Gang der Halle, in den Höfen der Gassen und am Rand der Herz-Arena. */
const REQ_ORTE = [[6, 9], [2, 10], [10, 10], [6, 31], [2, 24], [10, 25], [20, 13], [33, 20], [19, 9], [37, 9], [17, 32], [22, 24], [27, 29], [39, 32], [44, 26], [48, 13], [56, 32]];
/** Bereich der Passanten: Gildenhof und der Anfang des Boulevards (dahinter streifen die Viertel-Monster). */
export const PVL_BEREICH = [[1, 1, 11, 32], [12, 15, 13, 19], [14, 12, 17, 21]];

/** Fest-Maße der Requisiten (Breite, Tiefe in Pixeln). */
const REQ_FEST = {
  kgm_kerzenstand: [24, 8], bhk_stillenlaterne: [8, 5], wxr_lichtmessbank: [36, 8], kgm_amulettgestell: [22, 6], cwk_heftlade: [36, 8], fasserin_werkbank: [24, 8],
  kgm_maskenstaender: [16, 6], cwk_siegelpresse: [36, 8], dsk_laeutewerk: [14, 6], dsk_telegrafenpult: [24, 8], bhk_rohrlaterne: [8, 5],
  dsk_glasblaeserbank: [24, 8], kgm_gewuerzstand: [24, 8], cwk_anrichte: [36, 8], dsk_kalkkarren: [36, 8], dsk_schlackenkuebel: [36, 8], dsk_prellbock: [24, 8],
  dsk_hebelbank: [36, 8], bhk_glashauslaterne: [8, 5], cwk_quittungsstand: [36, 8], kgm_kaesestand: [24, 8], wxr_torfpresse: [24, 8], wxr_versunkener_karren: [24, 6],
  wxr_totenfloss: [24, 6], dsk_stempeluhr: [10, 5], bhk_reissbrett: [22, 6], bhk_probenkiste: [24, 8],
};
const KERZE = { dy: -18, radius: 52, intensity: 0.8, color: '#ffb860' };
const LAMPE = { dy: -38, radius: 50, intensity: 0.7, color: '#f0d8a0' };
const REQ_LICHT = { kgm_kerzenstand: KERZE, bhk_stillenlaterne: LAMPE, bhk_rohrlaterne: LAMPE, bhk_glashauslaterne: LAMPE, wxr_totenfloss: { dy: -10, radius: 30, intensity: 0.55, color: '#ffb860' } };

/** Feste Texte ohne Pfad. [de, en] */
export const PVL_UI = {
  zusage: ['Ich kümmere mich darum.', 'I\'ll see to it.'],
  spaeter: ['Später.', 'Later.'],
  gehen: ['Gehen.', 'Leave.'],
  unterwegs: ['„Die Zeichen warten. Vier sind es: eins in der Gildenhalle, eins am Boulevard, eins im ersten und eins im letzten Hof der Gassen. Geh mit Vorsicht, dort unten streift die Verderbnis.“',
    '"The signs are waiting. There are four: one in the guild hall, one on the boulevard, one in the first and one in the last yard of the alleys. Go carefully, the corruption prowls down there."'],
  zusage_text: ['„Dann geh mit unserem Segen. Wir warten hier und beten, dass du wiederkommst.“', '"Then go with our blessing. We will wait here and pray that you come back."'],
  geweiht: ['Geweiht', 'Consecrated'],
  zurueck: ['Zurück zu', 'Back to'],
  erloschen: ['Erloschenes Zeichen', 'Extinguished sign'],
};

/** Gemurmel in allen Vierteln. [de, en] */
export const PVL_ALLGEMEIN = [
  ['Weiter als bis zum Boulevard trau ich mich nicht.', 'I don\'t dare go further than the boulevard.'],
  ['Die Gilde da oben hat uns vergessen. Die Verderbnis nicht.', 'The guild up there has forgotten us. The corruption hasn\'t.'],
  ['Du bist vom Pfad, oder? Man sieht es an den Augen.', 'You\'re of the pathway, aren\'t you? It shows in the eyes.'],
  ['Hier im Gildenhof ist man sicher. Sagt man.', 'Here in the guild yard you\'re safe. So they say.'],
  ['Wir beten noch. Was sollen wir sonst tun?', 'We still pray. What else are we supposed to do?'],
];
export const PVL_NACHT = [['Nachts beten wir leiser. Die Gassen hören zu.', 'At night we pray more quietly. The alleys are listening.']];

/** Sätze, die auf den Fortschritt reagieren: [Bedingung (pid) → if, [de, en]]. */
export const PVL_BEDINGT = [
  [(p) => ({ requires_flags: [`won_o3_${p}_herd3`] }), ['Seit der dritte Herd aus ist, schlafen die Kinder wieder durch.', 'Since the third hearth went out, the children sleep through the night again.']],
  [(p) => ({ requires_flags: [`won_o3_${p}_herd6`], hide_if_flags: [`won_o3_${p}_herz`] }), ['Alle sechs Herde aus? Dann schlägt nur noch das Herz.', 'All six hearths out? Then only the heart is still beating.']],
  [(p) => ({ requires_flags: [`won_o3_${p}_herz`] }), ['Das Herz schlägt nicht mehr. Hörst du, wie still es ist?', 'The heart has stopped beating. Can you hear how quiet it is?']],
  [(p) => ({ requires_flags: [`won_o3_${p}_tiefe`] }), ['Das Oberhaupt ist gefallen. Wer führt die Gilde jetzt?', 'The guild head has fallen. Who leads the guild now?']],
  [(p) => ({ requires_flags: [`pvg_${p}_fertig`] }), ['Du hast im Gildenhof geholfen, sagen sie. Das ganze Viertel redet davon.', 'You helped in the guild yard, they say. The whole quarter is talking about it.']],
  [(p) => ({ requires_flags: [pvlFlag(p, 'start')], hide_if_flags: [pvlFlag(p, 'fertig')] }), ['Gehst du die Zeichen weihen? Pass auf dich auf.', 'Are you going to consecrate the signs? Take care of yourself.']],
  [(p) => ({ requires_flags: [pvlFlag(p, 'fertig')] }), ['Die Zeichen leuchten wieder. Ich hab meine Mutter mitgebracht.', 'The signs are shining again. I brought my mother along.']],
];

/**
 * Je Pfad: Gläubige, Vorbeter (Name, Rolle, Laufblatt), Figuren der Passanten (Textur-Keys vorhandener Laufblätter), Requisiten,
 * Gemurmel, Tratsch, Andacht-Rufe und die Weihe (Titel, Ding, Handlung, Bitte, vier Stellen, Lohn, Dank). Texte [de, en].
 */
export const PVL = {
  laterne: {
    glaeubige: ['Lichtgläubige', 'Light-Faithful'],
    vorbeter: { id: 'pvl_vb_laterne', name: 'Schwester Odila Wachs', nameEn: 'Sister Odila Wachs', rolle: ['Vorbeterin der Lichtgläubigen', 'Prayer leader of the Light-Faithful'], blatt: 'i_ow_schleier_seherin' },
    figuren: ['npc_kgl_e_laternenanzuender', 'npc_cwn_e_laternenwart', 'npc_k3h_lampenwart', 'npc_tm_ds_lampe'],
    requisiten: ['kgm_kerzenstand', 'bhk_stillenlaterne', 'wxr_lichtmessbank'],
    gemurmel: [
      ['Man sieht heute Abend ja die Hand vor Augen. Fast.', 'You can actually see your hand in front of your face tonight. Almost.'],
      ['Nicht in die schwarzen Laternen schauen. Nie.', 'Don\'t look into the black lanterns. Never.'],
      ['Mein Docht brennt grün. Ist das schlimm?', 'My wick burns green. Is that bad?'],
      ['Wer Licht macht, sieht. Wer sieht, leidet. So war das schon immer.', 'Whoever makes light, sees. Whoever sees, suffers. It has always been so.'],
      ['Ich habe gestern gesehen, wie ich morgen stolpere. Heute pass ich auf.', 'Yesterday I saw myself tripping tomorrow. Today I\'m being careful.'],
    ],
    tratsch: [
      [['Hast du gesehen, was morgen kommt?', 'Have you seen what is coming tomorrow?'], ['Ich schau nicht mehr hin.', 'I don\'t look any more.'], ['Klug.', 'Wise.']],
      [['Die Laterne vor meinem Haus brennt wieder schwarz.', 'The lantern outside my house is burning black again.'], ['Dann zieh die Vorhänge zu und bete im Dunkeln.', 'Then draw the curtains and pray in the dark.']],
    ],
    rufe: [['Lichter hoch! Die Abendandacht beginnt!', 'Lights up! Evening prayers are beginning!'], ['Ein Docht für jeden, der nicht heimkam!', 'A wick for everyone who never came home!']],
    weihe: {
      titel: ['Die vier Dochte', 'The Four Wicks'], ding: ['Andachtslaterne', 'Prayer lantern'], verb: ['Hellen Docht entzünden', 'Light a bright wick'],
      bitte: ['„Früher haben wir vier Andachtslaternen im Viertel gehütet. Seit die Verderbnis kam, brennen sie schwarz, und wer davor betet, sieht nur noch, wie es schlimmer wird. Zünde sie mit hellem Docht neu an, dann trauen sich die Leute wieder auf die Straße.“',
        '"We used to tend four prayer lanterns in the quarter. Since the corruption came they burn black, and whoever prays before them only sees how things get worse. Light them anew with a bright wick, and people will dare to go out on the street again."'],
      stellen: [
        ['Die Laterne vor den Nischen flackert, wird hell und zeigt für einen Augenblick die Prüflinge, die hier einmal knieten.', 'The lantern before the niches flickers, grows bright and for a moment shows the candidates who once knelt here.'],
        ['Am Brunnen fängt der neue Docht Feuer. Eine alte Frau am Fenster gegenüber stellt eine Kerze dazu.', 'By the fountain the new wick catches fire. An old woman at the window opposite sets out a candle beside it.'],
        ['Der Ruß fällt endlich nach unten, wie es sich gehört. Die Laterne brennt warm und gelb.', 'The soot finally falls downwards, as it should. The lantern burns warm and yellow.'],
        ['Die letzte Laterne zögert, dann brennt sie hell. Irgendwo hinter dir atmet das Viertel aus.', 'The last lantern hesitates, then burns bright. Somewhere behind you the quarter breathes out.'],
      ],
      lohn: ['Odila zählt die Lichter von der Hofmauer aus, zweimal. „Vier. Hell.“ Am Abend kommen die ersten Familien mit Kerzen in den Hof. Sie gibt dir die Opferkasse und einen Segen, den du nicht verstehst, aber spürst.',
        'Odila counts the lights from the yard wall, twice. "Four. Bright." In the evening the first families come into the yard with candles. She gives you the offering box and a blessing you don\'t understand but can feel.'],
      dank: ['„Schau, wie viele wieder kommen. Das Licht hält. Solange es hält, beten wir für dich mit.“', '"Look how many are coming back. The light holds. As long as it holds, we pray for you too."'],
    },
  },
  faden: {
    glaeubige: ['Fadengläubige', 'Thread-Faithful'],
    vorbeter: { id: 'pvl_vb_faden', name: 'Meister Arvid Knoll', nameEn: 'Master Arvid Knoll', rolle: ['Knotenhüter der Fadengläubigen', 'Knot keeper of the Thread-Faithful'], blatt: 'fa2_bieter_zirkel' },
    figuren: ['npc_ez_spinnerin', 'npc_vn_hausiererin', 'npc_vn_kartenzeichnerin'],
    requisiten: ['kgm_amulettgestell', 'cwk_heftlade', 'kgm_kerzenstand'],
    gemurmel: [
      ['Ich hab heute geträumt, ich sei Bäcker. Ich bin kein Bäcker.', 'Today I dreamt I was a baker. I am not a baker.'],
      ['Fass keinen fremden Faden an. Du weißt nie, wessen Leben dranhängt.', 'Don\'t touch a stranger\'s thread. You never know whose life hangs on it.'],
      ['Meine Erinnerungen sind wieder meine. Glaub ich.', 'My memories are mine again. I think.'],
      ['Wer knotet, betet. Wer reißt, flucht.', 'Whoever knots, prays. Whoever tears, curses.'],
      ['Die Wäscheleinen hier tragen keine Wäsche.', 'The washing lines here carry no washing.'],
    ],
    tratsch: [
      [['Kennen wir uns?', 'Do we know each other?'], ['Ich erinnere mich an deine Hochzeit.', 'I remember your wedding.'], ['Ich war nie verheiratet.', 'I was never married.'], ['Dann an die eines anderen.', 'Then someone else\'s.']],
      [['Hast du deinen Faden wieder?', 'Did you get your thread back?'], ['Halb. Die andere Hälfte träumt noch woanders.', 'Half of it. The other half is still dreaming somewhere else.']],
    ],
    rufe: [['Knotenandacht! Bringt eure Fäden!', 'Knot prayers! Bring your threads!'], ['Ein Knoten für jeden Namen, der fehlt!', 'A knot for every name that is missing!']],
    weihe: {
      titel: ['Die verhedderten Gebete', 'The Tangled Prayers'], ding: ['Gebetsrahmen', 'Prayer frame'], verb: ['Fäden neu spannen', 'Restring the threads'],
      bitte: ['„Vier Gebetsrahmen hingen hier, jeder Faden ein Name, jeder Knoten ein Gebet. Die Verderbnis hat sie verheddert. Wer jetzt betet, betet für Fremde. Spann sie neu, dann finden die Gebete wieder heim.“',
        '"Four prayer frames hung here, every thread a name, every knot a prayer. The corruption has tangled them. Whoever prays now prays for strangers. Restring them, and the prayers will find their way home again."'],
      stellen: [
        ['Die Fäden ordnen sich unter deinen Fingern. Auf einem Knoten steht der Name eines Prüflings, der nie zurückkam.', 'The threads sort themselves under your fingers. On one knot is the name of a candidate who never came back.'],
        ['Am Boulevard spannst du den Rahmen neu. Ein Kind zupft daran und lacht über einen Ton, den nur es hört.', 'On the boulevard you restring the frame. A child plucks at it and laughs at a note only it can hear.'],
        ['Die verhedderten Fäden lassen sich lösen, wenn man sie nicht zwingt. Einer davon kennt deinen Namen.', 'The tangled threads come loose if you don\'t force them. One of them knows your name.'],
        ['Der letzte Rahmen summt, als die Fäden straff sind. Alle vier Rahmen antworten.', 'The last frame hums once the threads are taut. All four frames answer.'],
      ],
      lohn: ['Arvid streicht über einen Faden und nickt. „Jetzt beten sie wieder für die Richtigen.“ Er knüpft dir einen Knoten ums Handgelenk, der nicht reißt, und drückt dir das Knotengeld der Gemeinde in die Hand.',
        'Arvid runs a finger along a thread and nods. "Now they pray for the right people again." He ties a knot around your wrist that will not tear and presses the congregation\'s knot money into your hand.'],
      dank: ['„Die Rahmen halten. Jeden Abend kommt ein neuer Name dazu. Diesmal ein lebender.“', '"The frames hold. Every evening a new name is added. A living one, this time."'],
    },
  },
  maske: {
    glaeubige: ['Maskengläubige', 'Mask-Faithful'],
    vorbeter: { id: 'pvl_vb_maske', name: 'Mutter Ysabeau Gips', nameEn: 'Mother Ysabeau Gips', rolle: ['Maskenhüterin der Maskengläubigen', 'Mask keeper of the Mask-Faithful'], blatt: 'c_cultist' },
    figuren: ['npc_ez_maskenwirt', 'npc_maskenmacher', 'npc_vn_fahrender_richter'],
    requisiten: ['kgm_maskenstaender', 'kgm_kerzenstand', 'cwk_siegelpresse'],
    gemurmel: [
      ['Steht mir das Gesicht? Ich hab es gestern gefunden.', 'Does this face suit me? I found it yesterday.'],
      ['Nie das Gesicht ins offene Fenster hängen. Nie.', 'Never hang your face in an open window. Never.'],
      ['Meine Tochter erkennt mich nur noch an der Stimme.', 'My daughter only knows me by my voice now.'],
      ['Wer hier lächelt, lächelt mit geliehenem Mund.', 'Whoever smiles here smiles with a borrowed mouth.'],
      ['Unter jeder Maske ist noch eine. Ganz unten ist man selbst. Hoffentlich.', 'Under every mask there is another. At the very bottom is yourself. Hopefully.'],
    ],
    tratsch: [
      [['Du siehst heute anders aus.', 'You look different today.'], ['Anderes Gesicht. Meins ist in der Wäsche.', 'Different face. Mine is in the wash.']],
      [['Hast du meinen Mann gesehen?', 'Have you seen my husband?'], ['Wie sieht er aus?', 'What does he look like?'], ['Das wechselt.', 'That varies.']],
    ],
    rufe: [['Maskenandacht! Zeigt eure Gesichter!', 'Mask prayers! Show your faces!'], ['Ein Gesicht für jeden, der keins mehr hat!', 'A face for everyone who has none left!']],
    weihe: {
      titel: ['Gesichter, die herschauen', 'Faces That Look Back'], ding: ['Andachtsmaske', 'Prayer mask'], verb: ['Maske richtig aufhängen', 'Hang the mask the right way'],
      bitte: ['„An vier Stelen haben wir unsere Andachtsmasken aufgehängt, Gesichter für die, die keins mehr haben. Die Verderbnis hat sie umgedreht, jetzt schauen sie weg. Häng sie richtig herum, damit uns wieder jemand ansieht.“',
        '"On four steles we hung our prayer masks, faces for those who have none left. The corruption turned them around, and now they look away. Hang them the right way round, so that someone looks at us again."'],
      stellen: [
        ['Du drehst die Maske um. Für einen Augenblick trägt sie das Gesicht eines Prüflings, dann ihr eigenes.', 'You turn the mask around. For a moment it wears the face of a candidate, then its own.'],
        ['Die Maske am Boulevard lächelt, als sie wieder nach vorn schaut. Ein Mann gegenüber lächelt zurück, mit fremdem Mund.', 'The mask on the boulevard smiles as it faces forward again. A man opposite smiles back, with a stranger\'s mouth.'],
        ['Hinter der Maske klebt ein Zettel: „Ich war hier. Ich hatte ein Gesicht.“ Du hängst sie wieder auf.', 'A note is stuck behind the mask: "I was here. I had a face." You hang it back up.'],
        ['Die letzte Maske sieht dich an und nickt. Masken nicken nicht. Diese schon.', 'The last mask looks at you and nods. Masks don\'t nod. This one does.'],
      ],
      lohn: ['„Sie schauen wieder her“, sagt Ysabeau, und zum ersten Mal sieht man ihr eigenes Gesicht lächeln. Sie gibt dir das Kollektengeld und eine kleine Gipsmaske für die Tasche. „Falls du deins mal verlierst.“',
        '"They look at us again," says Ysabeau, and for the first time you see her own face smile. She gives you the collection money and a small plaster mask for your pocket. "In case you ever lose yours."'],
      dank: ['„Die Leute zeigen ihre Gesichter wieder am Fenster. Nicht alle die eigenen. Aber es wird.“', '"People show their faces at the windows again. Not all of them their own. But it\'s getting there."'],
    },
  },
  echo: {
    glaeubige: ['Hallgläubige', 'Echo-Faithful'],
    vorbeter: { id: 'pvl_vb_echo', name: 'Kantorin Mirella Ton', nameEn: 'Cantor Mirella Ton', rolle: ['Kantorin der Hallgläubigen', 'Cantor of the Echo-Faithful'], blatt: 'j_lilian_echo' },
    figuren: ['npc_ez_glockenfischer', 'npc_vn_wanderprediger', 'npc_vn_landarzt'],
    requisiten: ['dsk_laeutewerk', 'dsk_telegrafenpult', 'kgm_kerzenstand'],
    gemurmel: [
      ['Psst. Sonst kommt es wieder.', 'Shh. Or it will come back.'],
      ['Ich hab Guten Morgen gesagt. Das dritte Echo hat was anderes gesagt.', 'I said good morning. The third echo said something else.'],
      ['Sprich leise. Die Mauern sammeln.', 'Speak softly. The walls collect.'],
      ['Hier gibt es keine Geheimnisse. Nur Verspätung.', 'There are no secrets here. Only delay.'],
      ['Die Glocke unter dem Viertel? Sag das nicht laut.', 'The bell beneath the quarter? Don\'t say that out loud.'],
    ],
    tratsch: [
      [['Hallo.', 'Hello.'], ['Hallo.', 'Hello.'], ['… Hallo?', '… Hello?'], ['Das war nicht ich.', 'That wasn\'t me.']],
      [['Hast du das gehört?', 'Did you hear that?'], ['Was?', 'What?'], ['Eben. Ich auch nicht.', 'Exactly. Neither did I.']],
    ],
    rufe: [['Hallandacht! Ein Ton, ein Gebet!', 'Echo prayers! One note, one prayer!'], ['Singt leise, singt einmal!', 'Sing softly, sing once!']],
    weihe: {
      titel: ['Ein einziges Echo', 'A Single Echo'], ding: ['Schalltrichter', 'Sound horn'], verb: ['Trichter neu stimmen', 'Retune the horn'],
      bitte: ['„Vier Schalltrichter tragen unsere Gebete in die Stadt. Seit der Verderbnis kommt jedes Gebet dreimal zurück, das dritte Mal als Fluch. Stimm sie neu, dann klingt das Viertel wieder nach uns.“',
        '"Four sound horns carry our prayers into the city. Since the corruption every prayer comes back three times, the third time as a curse. Retune them, and the quarter will sound like us again."'],
      stellen: [
        ['Du drehst die Stellschraube, bis der Trichter summt. Aus den Nischen kommt ein leises Echo zurück, das erste ehrliche seit Langem.', 'You turn the tuning screw until the horn hums. A soft echo comes back from the niches, the first honest one in a long time.'],
        ['Am Boulevard stimmst du den Trichter. Ein Lied, das jemand vor Jahren gesungen hat, kommt heraus und verweht.', 'On the boulevard you tune the horn. A song someone sang years ago comes out and drifts away.'],
        ['Der Trichter im ersten Hof schweigt zuerst, dann sagt er deinen Namen, nur einmal.', 'The horn in the first yard is silent at first, then it says your name, just once.'],
        ['Der letzte Trichter antwortet den drei anderen. Zum ersten Mal kommt kein drittes Echo.', 'The last horn answers the other three. For the first time no third echo comes.'],
      ],
      lohn: ['Mirella singt einen Ton in den Hof, und er kommt genau einmal zurück. Sie weint nicht, sie lacht. Aus der Sammelbüchse zahlt sie dich aus. „Und wenn dich je etwas ruft: Antworte nicht dreimal.“',
        'Mirella sings a note into the yard, and it comes back exactly once. She doesn\'t weep, she laughs. She pays you from the collection tin. "And if anything ever calls you: don\'t answer three times."'],
      dank: ['„Hörst du? Einmal. Nur einmal. Die Kinder üben wieder Lieder.“', '"Do you hear? Once. Only once. The children are practising songs again."'],
    },
  },
  kessel: {
    glaeubige: ['Sudgläubige', 'Brew-Faithful'],
    vorbeter: { id: 'pvl_vb_kessel', name: 'Mutter Hilde Schöpfer', nameEn: 'Mother Hilde Schöpfer', rolle: ['Suppenpriesterin der Sudgläubigen', 'Soup priestess of the Brew-Faithful'], blatt: 'fa2_bieter_witwe' }, // vorher Dessa Orrens Blatt; die steht jetzt im Kielraum von Varrowmouth
    figuren: ['npc_vn_hausiererin', 'npc_k3e_wagenputzer_schicht', 'npc_vn_landarzt'],
    requisiten: ['dsk_glasblaeserbank', 'kgm_gewuerzstand', 'cwk_anrichte'],
    gemurmel: [
      ['Riechst du das? Lorbeer. Oder Nachbar.', 'Can you smell that? Bay leaf. Or neighbour.'],
      ['Nie aus einer Pfütze trinken. Auch nicht, wenn sie dich darum bittet.', 'Never drink from a puddle. Not even if it asks you to.'],
      ['Meine Suppe hat heute zurückgewunken.', 'My soup waved back today.'],
      ['Was im Kessel ist, gehört allen. Was im Gully ist, gehört keinem.', 'What is in the cauldron belongs to everyone. What is in the drain belongs to no one.'],
      ['Die Dampfwitwe hat wieder gesungen. Ganz leise.', 'The steam widow was singing again. Very quietly.'],
    ],
    tratsch: [
      [['Was gibt es heute?', 'What\'s on today?'], ['Suppe.', 'Soup.'], ['Und gestern?', 'And yesterday?'], ['Auch Suppe. Andere Zutaten.', 'Soup as well. Different ingredients.']],
      [['Hast du Hannes gesehen?', 'Have you seen Hannes?'], ['Nur seine Brille. Im Rinnstein.', 'Only his spectacles. In the gutter.']],
    ],
    rufe: [['Suppenandacht! Bringt eure Schüsseln!', 'Soup prayers! Bring your bowls!'], ['Ein Löffel für jeden, der hungert!', 'A spoonful for everyone who goes hungry!']],
    weihe: {
      titel: ['Suppe für alle', 'Soup for Everyone'], ding: ['Opferkessel', 'Offering cauldron'], verb: ['Glut neu schüren', 'Stoke the embers'],
      bitte: ['„Vier Opferkessel standen im Viertel, und an jedem gab es Suppe für alle, die beten wollten. Die Verderbnis hat die Glut erstickt, jetzt kocht der Sud in den Gullys. Schür die Glut neu, dann kocht wieder etwas, das man essen kann.“',
        '"Four offering cauldrons stood in the quarter, and at each there was soup for everyone who wanted to pray. The corruption smothered the embers, and now the brew boils in the drains. Stoke the embers anew, and something you can eat will cook again."'],
      stellen: [
        ['Du schürst die Glut. Der Kessel blubbert und riecht nach Lorbeer statt nach Gully.', 'You stoke the embers. The cauldron bubbles and smells of bay leaf instead of drain.'],
        ['Am Boulevard wirft jemand hinter dir einen Kanten Brot in den Kessel. Für die Andacht, sagt er.', 'On the boulevard someone behind you throws a crust of bread into the cauldron. For the prayers, he says.'],
        ['Die Glut im ersten Hof war fast aus. Jetzt dampft es grün, dann weiß, dann ehrlich.', 'The embers in the first yard were almost out. Now it steams green, then white, then honest.'],
        ['Der letzte Kessel kocht über. Diesmal ist es nur Suppe.', 'The last cauldron boils over. This time it is only soup.'],
      ],
      lohn: ['Hilde rührt in jedem Kessel einmal um und kostet. „Salz fehlt. Sonst gut.“ Am Abend steht das halbe Viertel mit Schüsseln im Hof. Sie zahlt dich aus der Suppenkasse und füllt dir eine Flasche ab, die nach Hoffnung schmeckt.',
        'Hilde stirs every cauldron once and tastes. "Needs salt. Otherwise good." In the evening half the quarter stands in the yard with bowls. She pays you from the soup fund and fills you a bottle that tastes of hope.'],
      dank: ['„Jeden Abend Suppe. Keiner fragt mehr, was drin ist. Das ist ein gutes Zeichen.“', '"Soup every evening. No one asks what\'s in it any more. That\'s a good sign."'],
    },
  },
  eisen: {
    glaeubige: ['Eisengläubige', 'Iron-Faithful'],
    vorbeter: { id: 'pvl_vb_eisen', name: 'Altgeselle Brun Hammerschlag', nameEn: 'Senior Journeyman Brun Hammerschlag', rolle: ['Vorbeter der Eisengläubigen', 'Prayer leader of the Iron-Faithful'], blatt: 'i_ow_rost_schmied' },
    figuren: ['npc_rost_schlaeger', 'npc_dsz_sb_vorarbeiterin', 'npc_vn_kutscherin'],
    requisiten: ['dsk_kalkkarren', 'dsk_schlackenkuebel', 'fasserin_werkbank'],
    gemurmel: [
      ['Jeder Schritt wiegt doppelt. Gewöhnt man sich dran.', 'Every step weighs double. You get used to it.'],
      ['Nicht an die Wände lehnen. Die lehnen zurück.', 'Don\'t lean on the walls. They lean back.'],
      ['Mein Arm ist schon halb Rost. Die andere Hälfte arbeitet.', 'My arm is half rust already. The other half works.'],
      ['Ein Hammerschlag, ein Gebet. So einfach ist das.', 'One hammer blow, one prayer. It\'s that simple.'],
      ['Nachts rücken die Wände. Morgens zählen wir die Häuser.', 'At night the walls move. In the morning we count the houses.'],
    ],
    tratsch: [
      [['Wie viele Häuser heute?', 'How many houses today?'], ['Zwölf.', 'Twelve.'], ['Gestern waren es dreizehn.', 'Yesterday there were thirteen.'], ['Dann bete lauter.', 'Then pray louder.']],
      [['Dein Arm quietscht.', 'Your arm squeaks.'], ['Öl ist teuer. Beten nicht.', 'Oil is expensive. Praying isn\'t.']],
    ],
    rufe: [['Hammerandacht! Drei Schläge für die Gilde!', 'Hammer prayers! Three blows for the guild!'], ['Schlagt laut, damit die Wände es hören!', 'Strike loud, so the walls can hear!']],
    weihe: {
      titel: ['Wir stehen noch', 'We Still Stand'], ding: ['Andachtsamboss', 'Prayer anvil'], verb: ['Den Amboss freischlagen', 'Strike the anvil clean'],
      bitte: ['„An vier Ambossen haben wir gebetet, mit dem Hammer, Schlag für Schlag. Seit der Verderbnis klingen sie dumpf, und der Rost frisst die Gebete. Schlag sie frei, dann hören wir wieder, dass wir noch stehen.“',
        '"We prayed at four anvils, with the hammer, blow by blow. Since the corruption they ring dull, and the rust eats the prayers. Strike them clean, and we will hear again that we still stand."'],
      stellen: [
        ['Drei Schläge, und der Rost springt ab. Der Amboss klingt hell durch die Halle.', 'Three blows, and the rust flakes off. The anvil rings bright through the hall.'],
        ['Am Boulevard schlägst du den Amboss frei. Aus den Fenstern antworten Hämmer, einer nach dem anderen.', 'On the boulevard you strike the anvil clean. Hammers answer from the windows, one after another.'],
        ['Der Amboss im ersten Hof war fast zusammengerostet. Jetzt klingt er wie ein Versprechen.', 'The anvil in the first yard had almost rusted solid. Now it rings like a promise.'],
        ['Der letzte Amboss singt. Die Wände ringsum rücken ein Stück zurück.', 'The last anvil sings. The walls around it move back a little.'],
      ],
      lohn: ['Brun legt die Hand auf den Amboss und lauscht dem Nachklang. „Wir stehen noch.“ Er zahlt dich aus der Zunftlade und schlägt dir zum Abschied auf die Schulter, dass es nachhallt.',
        'Brun lays his hand on the anvil and listens to the ringing. "We still stand." He pays you from the guild chest and claps you on the shoulder in farewell so hard it echoes.'],
      dank: ['„Hörst du die Hämmer? Jeden Morgen. Der Rost wächst langsamer, seit sie klingen.“', '"Do you hear the hammers? Every morning. The rust grows more slowly since they started ringing."'],
    },
  },
  schluessel: {
    glaeubige: ['Schlüsselgläubige', 'Key-Faithful'],
    vorbeter: { id: 'pvl_vb_schluessel', name: 'Pförtnerin Agathe Riegel', nameEn: 'Gatekeeper Agathe Riegel', rolle: ['Pförtnerin der Schlüsselgläubigen', 'Porter of the Key-Faithful'], blatt: 'aj_kg_kopfgeld_siegelbrecher' },
    figuren: ['npc_k3e_aufseher_a', 'npc_vn_zoellner', 'npc_vn_waisenjunge'],
    requisiten: ['dsk_hebelbank', 'bhk_glashauslaterne', 'bhk_probenkiste'],
    gemurmel: [
      ['Ich wohne hier. Glaube ich. Gestern wohnte ich drüben.', 'I live here. I think. Yesterday I lived over there.'],
      ['Nie eine Tür aufmachen, die gestern noch nicht da war.', 'Never open a door that wasn\'t there yesterday.'],
      ['Mein Schlüssel passt überall. Das ist ja das Problem.', 'My key fits everywhere. That\'s the problem.'],
      ['Klopf zweimal. Dann weiß die Tür, dass du es ernst meinst.', 'Knock twice. Then the door knows you mean it.'],
      ['Sieben Jahre sucht Pölz seine Küche. Wir haben aufgehört zu lachen.', 'Pölz has been looking for his kitchen for seven years. We\'ve stopped laughing.'],
    ],
    tratsch: [
      [['Wo willst du hin?', 'Where are you going?'], ['Heim.', 'Home.'], ['Welche Tür?', 'Which door?'], ['Die, die gerade dahin führt.', 'Whichever one leads there right now.']],
      [['Hast du meinen Schlüssel gesehen?', 'Have you seen my key?'], ['Welchen?', 'Which one?'], ['Den für die Tür, die ich suche.', 'The one for the door I\'m looking for.']],
    ],
    rufe: [['Schlüsselandacht! Klopft zweimal!', 'Key prayers! Knock twice!'], ['Ein Schloss für jede Tür, die heimführt!', 'A lock for every door that leads home!']],
    weihe: {
      titel: ['Vier Türen nach Hause', 'Four Doors Home'], ding: ['Schlüsselpfahl', 'Key post'], verb: ['Das Schloss neu schließen', 'Relock the lock'],
      bitte: ['„Vier Schlüsselpfähle stehen im Viertel, an jedem hängt ein Schlüssel für die, die heimfinden wollen. Die Verderbnis hat die Schlösser vertauscht. Schließ sie neu, dann führen wenigstens diese vier Türen dahin, wo sie hingehören.“',
        '"Four key posts stand in the quarter, and on each hangs a key for those who want to find their way home. The corruption has swapped the locks. Relock them, and at least these four doors will lead where they belong."'],
      stellen: [
        ['Das Schloss klickt. Hinter einer Nische fällt eine Tür ins Schloss, die seit Jahren offen stand.', 'The lock clicks. Behind a niche a door that has stood open for years swings shut.'],
        ['Am Boulevard schließt du den Pfahl neu. Ein alter Mann geht durch die nächste Tür und kommt nicht verwirrt wieder heraus.', 'On the boulevard you relock the post. An old man walks through the nearest door and does not come back out confused.'],
        ['Der Schlüssel im ersten Hof will zuerst nicht. Dann dreht er sich von selbst, als hätte er dich erkannt.', 'The key in the first yard won\'t turn at first. Then it turns by itself, as if it had recognised you.'],
        ['Der letzte Schlüssel passt. Für einen Moment führen alle Türen im Viertel nach Hause.', 'The last key fits. For a moment every door in the quarter leads home.'],
      ],
      lohn: ['Agathe zieht einen Schlüssel aus der Schürze und schließt die Opferkasse auf. „Die ging seit der Verderbnis nicht mehr auf.“ Sie gibt dir, was darin ist. „Und wenn dich je eine Tür nicht reinlässt: Klopf zweimal.“',
        'Agathe draws a key from her apron and unlocks the offering box. "It hasn\'t opened since the corruption." She gives you what is inside. "And if a door ever won\'t let you in: knock twice."'],
      dank: ['„Vier Türen, die halten. Das klingt nach wenig. Hier ist es ein Wunder.“', '"Four doors that hold. It sounds like little. Here it is a miracle."'],
    },
  },
  sq_waage: {
    glaeubige: ['Waagegläubige', 'Scale-Faithful'],
    vorbeter: { id: 'pvl_vb_sq_waage', name: 'Zählmeisterin Hedwig Pfund', nameEn: 'Tallymistress Hedwig Pfund', rolle: ['Zählmeisterin der Waagegläubigen', 'Tally mistress of the Scale-Faithful'], blatt: 'aj_kg_kopfgeld_pfandvogt' },
    figuren: ['npc_fa2_bieter_witwe', 'npc_vn_fahrender_richter', 'npc_vn_zoellner'],
    requisiten: ['cwk_quittungsstand', 'kgm_kaesestand', 'kgm_kerzenstand'],
    gemurmel: [
      ['Atme sparsam. Hier kostet alles.', 'Breathe sparingly. Everything costs here.'],
      ['Ich hab heute zwei Pfund verloren. Und meinen Nachbarn.', 'I lost two pounds today. And my neighbour.'],
      ['Nie eine Münze vom Boden aufheben. Nie.', 'Never pick a coin up off the ground. Never.'],
      ['Was du schuldest, wiegt. Was du vergibst, auch.', 'What you owe has weight. So does what you forgive.'],
      ['Die Kinder tragen Steine in den Taschen. Damit der Wind sie nicht holt.', 'The children carry stones in their pockets. So the wind won\'t take them.'],
    ],
    tratsch: [
      [['Was schulde ich dir?', 'What do I owe you?'], ['Einen Atemzug.', 'One breath.'], ['Den hab ich gerade gebraucht.', 'I just needed that one.']],
      [['Du bist leichter geworden.', 'You\'ve got lighter.'], ['Ich hab gezahlt.', 'I paid.'], ['Dann iss mehr.', 'Then eat more.']],
    ],
    rufe: [['Waagenandacht! Legt euer Gewicht dazu!', 'Scale prayers! Add your weight!'], ['Ein Gewicht für jeden, der davonwehte!', 'A weight for everyone who blew away!']],
    weihe: {
      titel: ['Das Gleichgewicht', 'The Balance'], ding: ['Andachtswaage', 'Prayer scale'], verb: ['Die Waage ausgleichen', 'Balance the scale'],
      bitte: ['„Vier Waagen standen im Viertel, und wer betete, legte ein Gewicht dazu, damit keiner davonweht. Die Verderbnis hat sie aus dem Lot gebracht. Gleich sie aus, dann bleibt jeder, wo er hingehört.“',
        '"Four scales stood in the quarter, and whoever prayed added a weight, so that no one would blow away. The corruption has thrown them off balance. Balance them, and everyone will stay where they belong."'],
      stellen: [
        ['Du legst ein Gewicht in die leichte Schale. Die Waage pendelt aus, und in der Halle wird es spürbar schwerer, auf gute Art.', 'You place a weight in the light pan. The scale settles, and the hall grows noticeably heavier, in a good way.'],
        ['Am Boulevard gleichst du die Waage aus. Eine Frau, die eben noch auf Zehenspitzen schwebte, steht wieder mit beiden Füßen.', 'On the boulevard you balance the scale. A woman who was just floating on tiptoe stands on both feet again.'],
        ['Die Schalen im ersten Hof waren voller Schuldscheine. Du nimmst sie heraus. Die Waage atmet auf.', 'The pans in the first yard were full of IOUs. You take them out. The scale breathes a sigh of relief.'],
        ['Die letzte Waage steht still und gerade. Für einen Augenblick schuldet hier niemand etwas.', 'The last scale stands still and level. For a moment no one here owes anything.'],
      ],
      lohn: ['Hedwig prüft jede Waage mit einem Gewicht aus ihrer Tasche. „Genau. Nicht ein Gran daneben.“ Sie zahlt dich aus der Gemeindekasse, auf den Schilling genau, und legt einen dazu. „Für das Gleichgewicht.“',
        'Hedwig checks every scale with a weight from her pocket. "Exact. Not a grain off." She pays you from the congregation\'s fund, to the shilling, and adds one more. "For the balance."'],
      dank: ['„Keiner ist mehr davongeflogen, seit die Waagen stimmen. Wir binden die Kinder trotzdem noch an.“', '"No one has blown away since the scales were set right. We still tie the children down, though."'],
    },
  },
  sq_moor: {
    glaeubige: ['Moorgläubige', 'Bog-Faithful'],
    vorbeter: { id: 'pvl_vb_sq_moor', name: 'Ahnin Wibke Reet', nameEn: 'Elder Wibke Reet', rolle: ['Ahnin der Moorgläubigen', 'Elder of the Bog-Faithful'], blatt: 'sk_flut_novize' },
    figuren: ['npc_wxn_torfgraeber', 'npc_ez_torfmutter', 'npc_vn_landarzt'],
    requisiten: ['wxr_torfpresse', 'wxr_versunkener_karren', 'wxr_totenfloss'],
    gemurmel: [
      ['Bleib nicht stehen. Die Straße merkt sich, wo du stehst.', 'Don\'t stand still. The street remembers where you stand.'],
      ['Meine Schuhe stecken noch vor dem Brunnen. Ich hol sie im Frühling.', 'My shoes are still stuck by the fountain. I\'ll fetch them in spring.'],
      ['Was das Moor nimmt, gibt es irgendwann zurück. Nicht unbedingt dir.', 'What the bog takes it gives back eventually. Not necessarily to you.'],
      ['Riecht nach Regen. Oder nach Torva.', 'Smells like rain. Or like Torva.'],
      ['Gieß die Wurzeln, dann gießt das Moor dich nicht.', 'Water the roots, and the bog won\'t water you.'],
    ],
    tratsch: [
      [['Steckst du fest?', 'Are you stuck?'], ['Nur ein bisschen.', 'Only a little.'], ['Das sagen sie alle. Am Anfang.', 'That\'s what they all say. At first.']],
      [['Die Straße hat gestern meinen Namen gesagt.', 'The street said my name yesterday.'], ['Freundlich?', 'Kindly?'], ['Hungrig.', 'Hungrily.']],
    ],
    rufe: [['Moorandacht! Wasser für die Wurzeln!', 'Bog prayers! Water for the roots!'], ['Ein Name für jeden, den die Straße behielt!', 'A name for everyone the street kept!']],
    weihe: {
      titel: ['Was die Wurzeln trinken', 'What the Roots Drink'], ding: ['Wurzelaltar', 'Root altar'], verb: ['Den Altar wässern', 'Water the altar'],
      bitte: ['„Vier Wurzelstümpfe sind unsere Altäre, an jedem steht ein Name von denen, die das Moor behalten hat. Die Verderbnis hat sie vertrocknen lassen, jetzt erinnert sich die Straße an die Falschen. Wässere sie neu, dann lässt sie los, was sie nicht halten soll.“',
        '"Four root stumps are our altars, and on each stands the name of someone the bog has kept. The corruption let them dry out, and now the street remembers the wrong people. Water them anew, and it will let go of what it should not hold."'],
      stellen: [
        ['Das Wasser versickert, und die Wurzel treibt einen neuen Trieb. Der Name auf dem Band wird wieder lesbar.', 'The water seeps away, and the root puts out a new shoot. The name on the band becomes legible again.'],
        ['Am Boulevard wässerst du den Stumpf. Der Torf ringsum wird weich und lässt einen Schuh los, der lange feststeckte.', 'On the boulevard you water the stump. The peat around it softens and lets go of a shoe that had been stuck for a long time.'],
        ['Die Wurzel im ersten Hof trinkt gierig. Unter ihr flüstert es Namen, diesmal freundlich.', 'The root in the first yard drinks greedily. Beneath it something whispers names, kindly this time.'],
        ['Der letzte Altar blüht, ganz klein, eine einzige Moosblüte. Die Straße seufzt.', 'The last altar blooms, very small, a single moss flower. The street sighs.'],
      ],
      lohn: ['Wibke kniet an jedem Altar und legt die Hand auf die Wurzel. „Sie erinnern sich wieder an die Richtigen.“ Sie gibt dir den Torfzins der Gemeinde und ein Säckchen Erde. „Für den Fall, dass dich eines Tages jemand festhalten soll.“',
        'Wibke kneels at every altar and lays her hand on the root. "They remember the right people again." She gives you the congregation\'s peat rent and a little bag of earth. "In case someone should hold on to you one day."'],
      dank: ['„Die Straße hält nur noch, wer gehalten werden will. Das ist mehr, als ein Moor sonst verspricht.“', '"The street only holds those who want to be held now. That is more than a bog usually promises."'],
    },
  },
  sq_uhr: {
    glaeubige: ['Stundengläubige', 'Hour-Faithful'],
    vorbeter: { id: 'pvl_vb_sq_uhr', name: 'Küster Benedikt Takt', nameEn: 'Sexton Benedikt Takt', rolle: ['Küster der Stundengläubigen', 'Sexton of the Hour-Faithful'], blatt: 'fa2_bieter_reeder' },
    figuren: ['npc_uhrmacherin', 'npc_kgl_e_uhrlehrling', 'npc_ez_schleusenuhr'],
    requisiten: ['dsk_stempeluhr', 'bhk_reissbrett', 'kgm_kerzenstand'],
    gemurmel: [
      ['Wie spät ist es? Bei mir ist noch gestern.', 'What time is it? For me it\'s still yesterday.'],
      ['Nicht zu schnell gehen. Sonst kommst du an, bevor du losgegangen bist.', 'Don\'t walk too fast. Or you\'ll arrive before you set off.'],
      ['Mein Frühstück dauert seit Dienstag.', 'My breakfast has been going on since Tuesday.'],
      ['Wer wartet, betet. Hier wartet jeder.', 'Whoever waits, prays. Everyone waits here.'],
      ['Die Turmuhr hat keine Zeiger mehr. Sie zeigt trotzdem was.', 'The tower clock has no hands any more. It still shows something.'],
    ],
    tratsch: [
      [['Guten Morgen.', 'Good morning.'], ['Es ist Abend.', 'It\'s evening.'], ['Bei dir vielleicht.', 'For you, maybe.']],
      [['Wie lange stehst du schon hier?', 'How long have you been standing here?'], ['Einen Schritt lang.', 'One step long.'], ['Seit wann?', 'Since when?'], ['Seit dem Frühling.', 'Since spring.']],
    ],
    rufe: [['Stundenandacht! Alle zur selben Zeit!', 'Hour prayers! Everyone at the same time!'], ['Die volle Stunde! Wer da ist, betet mit!', 'The full hour! Whoever is here, pray along!']],
    weihe: {
      titel: ['Dieselbe Stunde', 'The Same Hour'], ding: ['Pendelsäule', 'Pendulum column'], verb: ['Das Pendel anstoßen', 'Set the pendulum swinging'],
      bitte: ['„Vier Pendelsäulen gaben dem Viertel den Takt. Wer betete, betete zur vollen Stunde, alle zusammen. Die Verderbnis hat sie angehalten, jetzt betet jeder in seiner eigenen Zeit, allein. Stoß sie neu an, damit wir wieder gemeinsam warten können.“',
        '"Four pendulum columns gave the quarter its rhythm. Whoever prayed prayed on the full hour, all together. The corruption stopped them, and now everyone prays in their own time, alone. Set them swinging again, so that we can wait together once more."'],
      stellen: [
        ['Du stößt das Pendel an. Es schwingt, und in der Halle schlägt irgendwo eine Uhr, die seit Jahren schwieg.', 'You push the pendulum. It swings, and somewhere in the hall a clock that has been silent for years strikes.'],
        ['Am Boulevard tickt die Säule wieder. Ein Mann, der mitten im Gruß erstarrt war, beendet ihn.', 'On the boulevard the column ticks again. A man who had frozen mid-greeting finishes it.'],
        ['Das Pendel im ersten Hof ist schwer, als hielte es die Zeit fest. Dann gibt es nach.', 'The pendulum in the first yard is heavy, as if it were holding time fast. Then it gives way.'],
        ['Die letzte Säule schlägt, und alle vier schlagen mit. Zum ersten Mal ist im Viertel überall dieselbe Stunde.', 'The last column strikes, and all four strike with it. For the first time it is the same hour everywhere in the quarter.'],
      ],
      lohn: ['Benedikt zieht seine Taschenuhr auf und vergleicht. „Gleich. Alle vier gleich.“ Er zahlt dich aus dem Opferstock und schenkt dir eine Minute, sagt er. Du weißt nicht, was er meint, bis du sie brauchst.',
        'Benedict winds his pocket watch and compares. "Equal. All four equal." He pays you from the offering box and gives you a minute, he says. You don\'t know what he means until you need it.'],
      dank: ['„Jeden Abend zur vollen Stunde beten wir alle zusammen. Nicht alle kommen pünktlich an. Aber sie kommen.“', '"Every evening on the full hour we all pray together. Not everyone arrives on time. But they come."'],
    },
  },
};

export const pvlFlag = (pid, was) => `pvl_${pid}_${was}`;

/** Passanten-Dichte je Tageszeit; +3, wenn die Weihe vollbracht ist, +1 nach dem Herz. */
export const PVL_DICHTE = { morgen: 4, mittag: 5, abend: 6, nacht: 2 };

const de = (x) => x[0];

/** Gemurmel für die Welt (deutsch; Englisch kommt über das Wörterbuch). */
export function pvlGemurmelFuer(state, pid, abschnitt) {
  const g = PVL[pid];
  const normal = [...PVL_ALLGEMEIN, ...(g?.gemurmel ?? []), ...(abschnitt === 'nacht' ? PVL_NACHT : [])].map(de);
  const bedingt = PVL_BEDINGT.filter(([c]) => state?.meets?.(c(pid))).map(([, t]) => t[0]);
  return { normal, bedingt };
}

export function pvlTratsch(pid) { return (PVL[pid]?.tratsch ?? []).map((z) => z.map(de)); }

/** Ereignisse im Viertel: die Andacht (alle schauen auf, einer ruft). Form wie CW_EREIGNISSE. */
export function pvlEreignisse(pid) {
  return { andacht: { wann: ['morgen', 'mittag', 'abend', 'nacht'], arten: [], ton: 'ds_schichtglocke', typ: 'ausruf', rufe: (PVL[pid]?.rufe ?? []).map(de) } };
}

/** Alle Texte eines Viertels in einer Sprache (0 = de, 1 = en). */
function texte(pid, l) {
  const g = PVL[pid];
  const w = g.weihe;
  const viertel = PVG[pid]?.viertel?.[l] ?? pid;
  const t = {
    quest: `${viertel}: ${w.titel[l]}`, rolle: g.vorbeter.rolle[l], bitte: w.bitte[l], lohn: w.lohn[l], dank: w.dank[l], verb: w.verb[l],
    ding: w.ding[l], erloschen: `${PVL_UI.erloschen[l]}: ${w.ding[l]}`, geweiht: `${w.ding[l]} (${PVL_UI.geweiht[l]})`,
    zurueck: `${PVL_UI.zurueck[l]} ${l ? g.vorbeter.nameEn : g.vorbeter.name}`,
  };
  w.stellen.forEach((s, i) => {
    t[`stelle${i + 1}`] = s[l];
    t[`stelle${i + 1}_titel`] = `${w.ding[l]} ${PVL_ORTE[i][l]}`;
    t[`stelle${i + 1}_schritt`] = `${w.verb[l]}: ${PVL_ORTE[i][l]}`;
  });
  return t;
}

/** Englisches Wörterbuch (src/i18n/en/pfadviertel_leben.json). */
export function pvlWoerterbuch() {
  const out = {};
  const paar = ([d, e]) => { out[d] = e; };
  for (const x of Object.values(PVL_UI)) paar(x);
  for (const x of [...PVL_ALLGEMEIN, ...PVL_NACHT, ...PVL_BEDINGT.map(([, t]) => t)]) paar(x);
  for (const pid of Object.keys(PVL)) {
    const g = PVL[pid];
    paar(g.glaeubige);
    for (const x of [...g.gemurmel, ...g.rufe, ...g.tratsch.flat()]) paar(x);
    const d = texte(pid, 0);
    const e = texte(pid, 1);
    for (const k of Object.keys(d)) out[d[k]] = e[k];
  }
  return out;
}

/** Laufblätter der Vorbeter (world/assets.js legt sie als npc_<id> an). */
export const PVL_BLAETTER = Object.fromEntries(Object.values(PVL).map((g) => [g.vorbeter.id, g.vorbeter.blatt]));

export function applyPfadviertelLeben(content) {
  for (const pid of Object.keys(PVL)) {
    const m = content.maps?.[`o3_${pid}`];
    if (!m?.rows?.length || m.city !== 'calderwick') continue;
    beleben(content, m, pid);
  }
  return content;
}

function beleben(content, m, pid) {
  const g = PVL[pid];
  const t = texte(pid, 0);
  const f = (s) => pvlFlag(pid, s);
  const stellen = [1, 2, 3, 4].map((n) => f(`stelle${n}`));
  const farbe = content.pathways?.[pid]?.color ?? '#b78cff';
  m.interactables ??= [];
  m.npcs ??= [];

  // Vorbeter im Gildenhof
  const vb = g.vorbeter;
  content.npcs[vb.id] = { name: vb.name, role: t.rolle, dialogue: vb.id, city: 'calderwick',
    palette: { coat: farbe, hat: '#252b38', skin: '#cfb18a', hair: '#58433c', legs: '#2d2629' } };
  content.dialogues[vb.id] = {
    start: [
      { node: 'dank', requires_flags: [f('fertig')] },
      { node: 'lohn', requires_flags: stellen },
      { node: 'unterwegs', requires_flags: [f('start')] },
      { node: 'bitte' },
    ],
    nodes: {
      bitte: { text: t.bitte, choices: [{ text: PVL_UI.zusage[0], next: 'zusage' }, { text: PVL_UI.spaeter[0] }] },
      zusage: { text: PVL_UI.zusage_text[0], sets_flags: [f('start')], start_quests: [`pvl_${pid}`], choices: [{ text: PVL_UI.gehen[0] }] },
      unterwegs: { text: PVL_UI.unterwegs[0], choices: [{ text: PVL_UI.gehen[0] }] },
      lohn: { text: t.lohn, sets_flags: [f('fertig')], gives_money: PVL_LOHN.money, gives_items: { ...PVL_LOHN.items }, complete_quests: [`pvl_${pid}`], choices: [{ text: PVL_UI.gehen[0] }] },
      dank: { text: t.dank, choices: [{ text: PVL_UI.gehen[0] }] },
    },
  };
  m.npcs.push({ id: vb.id, tile: [...PVL_VORBETER_FELD], facing: 'down' });

  // Vier erloschene Gildenzeichen: blass (erloschen) bis geweiht, dann voll und mit Licht in der Pfadfarbe
  const sprite = PFADVIERTEL_ZEICHEN[pid];
  stellen.forEach((flag, i) => {
    const [d] = setzeNahe(m, [[sprite, ...PVL_STELLEN[i], {}]], 'pvl', '.', 4);
    if (!d) return;
    d.alpha = 0.42;
    d.visible_if = { hide_if_flags: [flag] };
    m.decor.push({ ...d, alpha: 1, visible_if: { requires_flags: [flag] }, light: { dy: -20, radius: 64, intensity: 0.75, color: farbe, glow: 0.3, flicker: 0.12, if: { requires_flags: [flag] } } });
    m.interactables.push({ id: `${m.id}_pvl_stelle${i + 1}`, kind: 'read', tile: [...d.tile], prompt: t.verb, title: t[`stelle${i + 1}_titel`], text: t[`stelle${i + 1}`], marker: true,
      done_flag: flag, effects: { sets_flags: [flag] }, visible_if: { requires_flags: [f('start')], hide_if_flags: [flag] } });
  });

  // Requisiten des Pfades im Gildenhof und am Boulevard
  setzeNahe(m, REQ_ORTE.map(([x, y], i) => {
    const s = g.requisiten[i % g.requisiten.length];
    return [s, x, y, { fest: REQ_FEST[s] ?? [20, 6], ...(REQ_LICHT[s] ? { licht: REQ_LICHT[s] } : {}) }];
  }), 'pvl', '.', 3);

  // Passanten: Gläubige im Gildenhof und am Anfang des Boulevards
  const frei = (x, y) => m.rows[y]?.[x] === '.';
  const tueren = [[4, 6], [9, 6], [4, 30], [9, 30]].filter(([x, y]) => frei(x, y)).map((tile) => ({ tile, seite: 'H' }));
  const raender = [[[2, 17], 'W'], [[17, 17], 'E']].filter(([tl]) => frei(...tl)).map(([tile, seite]) => ({ tile, seite }));
  m.passanten = { art: 'pv', pfadviertel: pid, frei: true, stadt: 'calderwick', raender, tueren, bereich: PVL_BEREICH,
    mehr: [{ if: { requires_flags: [f('fertig')] }, plus: 3 }, { if: { requires_flags: [`won_o3_${pid}_herz`] }, plus: 1 }] };

  // Auftrag
  const ziel = (id, label) => ({ map: m.id, id, label });
  content.quests[`pvl_${pid}`] = {
    title: t.quest, kind: 'side', case: 'side',
    steps: [
      ...[1, 2, 3, 4].map((n) => ({ text: t[`stelle${n}_schritt`], done: { requires_flags: [stellen[n - 1]] }, target: ziel(`${m.id}_pvl_stelle${n}`, m.name) })),
      { text: t.zurueck, done: { requires_flags: [f('fertig')] }, target: ziel(vb.id, m.name) },
    ],
  };
}
