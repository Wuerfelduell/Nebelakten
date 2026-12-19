/**
 * Kapitel 7, Finale (Seb 2026-12-02, Story-Umbau): Ismay Harrow ist ein verteilter Erzengel (Sequenz 1).
 *
 * - Akt V: Wer die Schlusszeile vollständig vorliest, schließt das Register und setzt Ismay wieder zusammen. Die Bezeichnung
 *   wächst Zeile für Zeile bis „Erzengel, Sequenz 1“. Sie dankt dir, erkennt Starlings Rest und die Formel in dir
 *   („Du brauchst meine Überreste. Ich brauche deine.“) und gibt dir drei Tage.
 * - Die drei Tage (Tams Lotsenkammer): je Tag zwei Vorbereitungen, man schafft bewusst nicht alles. Stadt schützen
 *   (STADT) oder das Duell vorbereiten (KAMPF, ab zwei davon die Schwachstelle im Duell). Jeder Abend verändert die Stadt.
 * - Das Duell gegen Ismay am alten Leuchtfeuer, im Koop gemeinsam. Dort stehen Ebbe und Flut still (keine Gezeitenregel); in der Stadt
 *   wechselt die Gezeit weiter, damit offene Aufträge erreichbar bleiben (Prüfbericht HT).
 *   Sieg: Ismays Rest und das Ende „Der Letzte von uns“ mit dem Schluss-Twist (der Alte hat kein Ritual gegeben).
 *   Niederlage: echtes Ende „Ismay siegt“, sie nimmt Starlings Rest (keine Wiederholung).
 * - Romanze (Seb 2026-12-02): an jedem der drei Tage ein Treffen mit Ismay, es kostet einen Platz. Sie greift trotzdem an,
 *   und nach der Romanze kennt sie deine Deckung (stark_if, keine Schwachstelle). Geheimes Ende „Würdig“: Wer im Duell keinen
 *   ihrer Schläge pariert oder ihm ausweicht und ihr keinen Schaden macht (im Koop beide; dafür „Zug aussetzen“ in jedem Kampf), den verschont sie nach WUERDIG_RUNDEN Runden und tötet sich für dich.
 * - Die vier alten Enden (k6_ende_schliessen …) bleiben als Daten für alte Spielstände, sind aber nicht mehr wählbar.
 * - Storybericht 02.12.: Nells Antwort aus Akt V gilt am Pult (mit ihr, gegen ihr Nein oder ungefragt; LESEN), Ismay und
 *   die Epiloge greifen sie auf. Die Stadt-Texte hängen an der einzelnen Handlung (geräumte Schlickgassen bleiben leer),
 *   Tams Vorbereitung aus der Akte zählt als halbe Handlung. Jedes Treffen hat eine Frage mit zwei Antworten (ANTWORT),
 *   im zweiten erzählt Ismay, wie sie die Krone schon einmal abgelegt hat (Hintergrund fürs geheime Ende; es hängt an ROMANZE und der Abwehr-Regel).
 * Grafik: Ismays Gestalt aus Codex FJ (enemy_ismay_koenigin); die drei Schlussbilder sind in ENDING_IMAGES ihren Enden zugeordnet.
 * Interne Flags behalten wie das ganze Kapitel die Codex-Namen `k6_*`. Englisch: src/i18n/en/vm_finale.json (VM_FINALE_EN).
 */
import { freieKachel } from './calderwickStory.js';
import { ABSPANN_OFFEN } from './abspann.js';

/** Englisch zu jedem Text dieses Bausteins (tests/vm_finale.test.js prüft das Wörterbuch). */
export const VM_FINALE_EN = {};
const L = (de, en) => { VM_FINALE_EN[de] = en; return de; };
/** Mehrere Absätze, jeder schon mit L() übersetzt. */
const LJ = (...teile) => { const t = teile.filter(Boolean); return L(t.join('\n\n'), t.map((x) => VM_FINALE_EN[x]).join('\n\n')); };

export const ISMAY = 'ismay_koenigin';
export const ENDE_SIEG = 'k6_ende_koenig';
export const ENDE_ISMAY = 'k6_ende_ismay';
/** Geheimes Ende (Seb 2026-12-02): nach der Romanze im ganzen Duell nichts pariert und nichts ausgewichen. */
export const ENDE_WUERDIG = 'k6_ende_wuerdig';
export const ROMANZE = 'k6_romanze';
/** Nach so vielen vollen Runden ohne Abwehr hält Ismay inne. */
export const WUERDIG_RUNDEN = 3;
export const ENTHUELLT = 'k6_enthuellt';
/** Auftrag fürs Finale nach Bilanz V (Prüfung K4–K7, 16.12.). */
export const K7_FINALE = 'k7_schlusszeile';
export const TAGE = ['k6_tag1_done', 'k6_tag2_done', 'k6_tag3_done'];
const HALB = 'k6_tag_halb';
/** Wie am Pult gelesen wurde: mit Nell, gegen ihr Nein oder ohne sie gefragt zu haben. */
export const LESEN = { ja: 'k6_lesen_ja', nein: 'k6_lesen_nein', ohne: 'k6_lesen_ohne' };
const NELL_JA = 'k6_nell_stimmt_zu';
const NELL_NEIN = 'k6_nell_lehnt_ab';
/** Tams Vorbereitung aus der Register-Akte (k6_tam_raeumung): zählt für die Stadt als halbe Handlung. */
const BOOTE_BEREIT = 'k6_raeumung_bereit';
/** Antwort auf Ismays Frage im n-ten Treffen ('a' oder 'b'). Schaltet nichts frei, wird im Duell zitiert. */
export const ANTWORT = (n, x) => `k6_ismay${n}_${x}`;

/** Vorbereitungen: [id, Wahl, Text]. STADT rettet Leben, KAMPF hilft im Duell. */
const STADT_V = [
  ['raeumen', L('Das Küstenviertel räumen lassen', 'Have the coastal quarter evacuated'),
    L('Der Pegelrat zögert, bis du die Aussagen aus dem Pegelrat auf den Tisch legst. Dann läuten sie die Glocke. Bis zum Abend leeren sich die Schlickgassen; wer bleiben will, bekommt ein Bett in der Oberstraße.',
      'The Tide Council hesitates until you lay the statements from the Tide Council on the table. Then they ring the bell. By evening the Silt Lanes are empty; whoever wants to stay gets a bed on the High Street.')],
  ['nell', L('Nells Namen und Sprache schützen', 'Protect Nell\'s name and voice'),
    L('Du schreibst Nells Namen auf ein Blatt, das in keinem Register steht, und Osric segnet es. Nell hält es mit beiden Händen fest. „Wenn sie mich sucht, findet sie nur Papier“, sagt sie.',
      'You write Nell\'s name on a sheet that stands in no register, and Osric blesses it. Nell holds it tight with both hands. “If she looks for me, she will only find paper,” she says.')],
  ['tam', L('Tam einen Fluchtweg vorbereiten lassen', 'Have Tam prepare an escape route'),
    L('Tam legt drei Boote an den Oststeg und eins hinter das Wrackfeld, wo keiner hinsieht. „Wenn das Meer aufsteht, fahren wir quer, nicht weg“, sagt sie.',
      'Tam moors three boats at the East Pier and one behind the wreck field, where nobody looks. “When the sea stands up, we sail across it, not away,” she says.')],
  ['retten', L('Gefährdete Einwohner retten', 'Rescue residents in danger'),
    L('Stundenlang trägst du Leute aus Häusern, die das Wasser schon kennt: die Taucherin, den alten Zollknecht, Kinder aus den tiefsten Gassen. Danach sind die Häuser leer, und das Wasser steht in den Fenstern.',
      'For hours you carry people out of houses the water already knows: the diver, the old customs hand, children from the deepest lanes. Afterwards the houses are empty, and the water stands in the windows.')],
  ['wracks', L('Die Namen der Wracks rekonstruieren', 'Reconstruct the names of the wrecks'),
    L('Mit Dessa Orren gehst du die Rümpfe ab und schreibst jedem Schiff seinen Namen zurück an den Bug. Das Wrackfeld bleibt, wo es ist. Was einen Namen hat, wandert nicht.',
      'With Dessa Orren you walk the hulls and write each ship\'s name back onto its bow. The wreck field stays where it is. What has a name does not wander.')],
];
const KAMPF_V = [
  ['eintrag', L('Den eigenen Eintrag aus dem Register lösen', 'Remove your own entry from the register'),
    L('Im Registerkeller kratzt du deinen Namen aus der Zeile, die mit dem Brief aus Kettlegate kam. Es tut weh wie ein gezogener Zahn. Über deinen Eintrag findet Ismay dich jetzt nicht mehr.',
      'In the register cellar you scrape your name out of the line that came with the letter from Kettlegate. It hurts like a pulled tooth. Ismay can no longer find you through your entry.')],
  ['untersuchen', L('Ismays zurückgekehrte Fähigkeiten untersuchen', 'Study Ismay\'s returning powers'),
    L('Du folgst Ismay einen halben Tag lang. Sie weiß, dass du da bist, und lässt dich trotzdem zusehen: wie sie Wasser beim Namen ruft, wie die Flut ihr kurz gehorcht und dann wieder nicht. Du lernst, wo die Krone noch nicht sitzt.',
      'You follow Ismay for half a day. She knows you are there and lets you watch anyway: how she calls water by its name, how the tide obeys her for a moment and then does not. You learn where the crown does not sit yet.')],
  ['zeichen', L('Schutzzeichen am Leuchtfeuer anbringen', 'Paint wards at the lighthouse'),
    L('Osric gibt dir Kreide, Salz und die Zeichen, die er vor vierzig Jahren auf die Liste schrieb. Du malst sie auf die Stufen des alten Leuchtfeuers. Sie halten keine Königin auf. Aber sie bremsen das Meer, das ihr folgt.',
      'Osric gives you chalk, salt and the signs he wrote on the list forty years ago. You paint them on the steps of the old lighthouse. They will not stop a queen. But they slow the sea that follows her.')],
  ['starling', L('Starlings Rest für den Kampf öffnen', 'Open Starling\'s remnant for the fight'),
    L('Du öffnest Starlings Rest einen Spalt. Kaltes Licht läuft dir in die Hände, genug für einen Kampf. Zusammen mit einer zweiten Vorbereitung zeigt es dir im Duell, wo Ismay offen ist. Der Rest bleibt, aber er hat jetzt einen Riss. Für den Trank wird er schwerer zu tragen sein.',
      'You open Starling\'s remnant a crack. Cold light runs into your hands, enough for one fight. Together with a second preparation it shows you in the duel where Ismay is open. The remnant remains, but it is cracked now. It will be harder to carry into the potion.')],
  ['behaelter', L('Ein Behältnis für Ismays Rest vorbereiten', 'Prepare a vessel for Ismay\'s remnant'),
    L('Die Apothekerin der Oberstraße gießt dir ein Gefäß aus Bleiglas und Pegelsalz. „Für etwas, das schwer ist und fließt“, sagt sie und fragt nicht weiter. Was Ismay hinterlässt, wird nicht ins Meer zurücklaufen.',
      'The apothecary on the High Street casts you a vessel of lead glass and tide salt. “For something heavy that flows,” she says, and asks nothing more. What Ismay leaves behind will not run back into the sea.')],
];
/** Die Romanze: ein Treffen je Tag, nur in Reihenfolge. Das dritte setzt ROMANZE. */
// Koop: Ismay trifft euch nur zu zweit, die Romanze gilt für beide (und damit auch der Nachteil im Duell)
const TREFFEN_KOOP = L('Ihr seid beide da. Ismay sieht von einem zum anderen und lässt keinen aus. „Zwei“, sagt sie. „Das Meer hat auch zwei Gezeiten.“',
  'You are both there. Ismay looks from one of you to the other and leaves no one out. “Two,” she says. “The sea has two tides as well.”');
const TREFFEN = [
  [L('Zeit mit Ismay verbringen', 'Spend time with Ismay'),
    L('Ismay sitzt auf dem Kai und lässt die Füße über dem Wasser hängen, das sie nicht mehr nass macht. „Ich erinnere mich an die Sturmflut“, sagt sie. „Nicht an das Wasser. An die Leute auf den Dächern. Ich habe jeden Namen gehört.“ Sie sieht dich an. „Und du? Wie viele trägst du mit dir herum?“',
      'Ismay sits on the quay with her feet hanging over water that no longer wets her. “I remember the storm flood,” she says. “Not the water. The people on the roofs. I heard every name.” She looks at you. “And you? How many do you carry around with you?”'),
    [[L('„Jeden. Ich habe keinen abgelegt.“', '“Every one. I have not laid a single one down.”'),
      L('„Dann weißt du, wie schwer vierzig Jahre sind“, sagt sie. Ihr redet, bis die Ebbe kommt.', '“Then you know how heavy forty years are,” she says. You talk until the ebb comes.')],
    [L('„Nur die, bei denen ich zu spät kam.“', '“Only those I came too late for.”'),
      L('„Das sind die lautesten“, sagt sie. „Ich kenne sie.“ Ihr redet, bis die Ebbe kommt.', '“Those are the loudest,” she says. “I know them.” You talk until the ebb comes.')]]],
  [L('Wieder zu Ismay gehen', 'Go to Ismay again'),
    L('„Wie war es oben?“, fragt sie. Du erzählst vom Bahnsteig über den Wolken, vom Licht, das verbrennt, von Starling auf den Stufen. Sie hört zu wie jemand, dem man die Stadt beschreibt, in der sie geboren wurde.\n\n„Ich habe ihr einmal nicht gehorcht“, sagt sie dann. „Der Krone. Als ich fiel, wollte sie, dass ich aufschlage, hier, mitten im Hafen, mit meinem ganzen Gewicht. Auf den Dächern standen Leute. Also habe ich sie abgelegt und mich verteilt, bis nichts an mir mehr schwer genug war. Eine Krone verzeiht das nicht. Sie wartet nur.“ Sie sieht aufs Wasser. „Hättest du es getan?“',
      '“What was it like up there?” she asks. You tell her about the platform above the clouds, the light that burns, Starling on the steps. She listens like someone hearing about the town she was born in.\n\n“I disobeyed it once,” she says then. “The crown. When I fell, it wanted me to strike, here, in the middle of the harbour, with all my weight. There were people standing on the roofs. So I laid it down and spread myself out until nothing of me was heavy enough any more. A crown does not forgive that. It only waits.” She looks at the water. “Would you have done it?”'),
    [[L('„Ja.“', '“Yes.”'),
      L('„Das sagt sich leicht mit trockenen Füßen.“ Sie lächelt trotzdem. Als du gehst, hält sie deine Hand fest, so lange wie eine Welle.', '“That is easy to say with dry feet.” She smiles anyway. When you leave, she holds your hand for as long as a wave.')],
    [L('„Ich weiß es nicht.“', '“I do not know.”'),
      L('„Ich wusste es auch nicht. Ich habe es erst gemerkt, als die Krone schon neben mir im Wasser lag.“ Als du gehst, hält sie deine Hand fest, so lange wie eine Welle.', '“Neither did I. I only noticed when the crown was already lying in the water beside me.” When you leave, she holds your hand for as long as a wave.')]]],
  [L('Den letzten Abend mit Ismay verbringen', 'Spend the last evening with Ismay'),
    L('Am dritten Abend wartet sie schon in Tams Kammer. „Ich weiß nicht, ob ich kämpfen will“, sagt sie. „Aber ich weiß, dass ich es tun werde. Eine Krone fragt nicht, und diesmal sitzt sie fest.“ Sie dreht sich zu dir. „Wenn ich morgen die Hand hebe: Was tust du?“',
      'On the third evening she is already waiting in Tam\'s chamber. “I do not know whether I want to fight,” she says. “But I know I will. A crown does not ask, and this time it sits tight.” She turns to you. “When I raise my hand tomorrow: what will you do?”'),
    [[L('„Ich wehre mich.“', '“I will defend myself.”'),
      L('„Gut. Dann muss ich mich für nichts entschuldigen.“ Sie bleibt, bis die Uhren stehen bleiben.', '“Good. Then I need not apologise for anything.” She stays until the clocks stop.')],
    [L('„Das weiß ich erst, wenn ich dich sehe.“', '“I will only know when I see you.”'),
      L('„Dann sind wir zwei, die es noch nicht wissen.“ Sie bleibt, bis die Uhren stehen bleiben.', '“Then that makes two of us who do not know yet.” She stays until the clocks stop.')]]],
];
const vflag = (id) => `k6_v_${id}`;
export const STADT = STADT_V.map(([id]) => vflag(id));
/** Zwei davon geben im Duell die Schwachstelle (das Gefäß zählt nicht, es hilft erst danach). */
export const KAMPF = KAMPF_V.filter(([id]) => id !== 'behaelter').map(([id]) => vflag(id));
export const STADT_STUFE = { gut: 'k6_stadt_gut', mittel: 'k6_stadt_mittel', schlecht: 'k6_stadt_schlecht' };
/** Seb 19.12. (Codex OE NS102): Schlechter Ausgang ohne Räumung und ohne Rettung: Das Meer nimmt die Schlickgassen mit ihren Leuten.
 * Nell, ihre Mutter und Nim Corrow sterben und sind danach weg. Gesetzt in GameState.setEnding (und beim Laden für Altstände). */
export const SCHLICK_TOT = 'k6_schlick_tot';
export const SCHLICK_TOT_BEDINGUNG = { requires_flags: ['k6_stadt_schlecht'], hide_if_flags: ['k6_v_raeumen', 'k6_v_retten'] };

// ---------------------------------------------------------------------------------------------------------------------
// Akt V: das Vorlesen

const LESEBEREIT = ['k6_akt5_done', 'k6_pegelherrin_geloest'];
const GELESEN = [ENTHUELLT, 'k6_done'];
const lesen = (k, text) => ({ text, sets_flags: [LESEN[k]], clears_flags: Object.values(LESEN).filter((f) => f !== LESEN[k]),
  choices: [{ text: L('Lesen.', 'Read.'), next: 'k6_vorlesen_1' }, { text: L('Das Blatt wieder zudecken.', 'Cover the sheet again.') }] });
const V4_DANK = L('„Ich schulde dir Dank, also bekommst du ihn: drei Tage. Ich greife dich nicht an, und ich stehle dir nichts. In drei Tagen steht am alten Leuchtfeuer das Wasser still. Dort treffen wir uns.“',
  '“I owe you thanks, so you shall have it: three days. I will not attack you, and I will not steal from you. In three days the water will stand still at the old lighthouse. That is where we meet.”');
const V4_TREPPE = L('Sie geht die Treppe hinauf, und das Wasser weicht vor ihr zurück wie vor jemandem, den es kennt.', 'She climbs the stairs, and the water draws back before her like before someone it knows.');
const V4_TAM = L('Tam wartet oben mit einem Licht. „Drei Tage“, sagt sie. „Komm in meine Kammer. Wir sollten sie nicht verschlafen.“', 'Tam waits above with a light. “Three days,” she says. “Come to my chamber. We should not sleep through them.”');
/** Ismay spricht Nells Antwort an, bevor sie geht. */
const V4_NELL = {
  ja: L('Bevor sie geht, sieht sie Nell an, die noch neben dem Pult steht. „Du hast mitgelesen, Kind. Dann gehört ein Teil von dem, was jetzt kommt, auch dir. Das hat dir vorher keiner gesagt.“ Nell hält deinen Ärmel fest und sagt nichts.',
    'Before she leaves, she looks at Nell, who is still standing beside the lectern. “You read along, child. Then part of what comes now belongs to you as well. Nobody told you that beforehand.” Nell holds on to your sleeve and says nothing.'),
  nein: L('An der Treppe bleibt sie vor Nell stehen. „Du hast Nein gesagt. Ich habe es durch vierzig Jahre Wasser gehört.“ Dann, über die Schulter, zu dir: „Du hast trotzdem gelesen. Ich danke dir dafür. Sie wird es nicht tun.“',
    'At the stairs she stops in front of Nell. “You said no. I heard it through forty years of water.” Then, over her shoulder, to you: “You read anyway. I thank you for it. She will not.”'),
  ohne: L('An der Treppe bleibt sie vor Nell stehen. „Dein Name hing an meiner Zeile“, sagt sie. „Hat dich jemand gefragt?“ Nell schüttelt den Kopf. Ismay sieht dich an und geht weiter.',
    'At the stairs she stops in front of Nell. “Your name hung on my line,” she says. “Did anyone ask you?” Nell shakes her head. Ismay looks at you and walks on.'),
};

/**
 * Story-Review 03.12.2026: Im Koop wählt die Station im Registerkeller, wer liest (k6_schliessender_p1/p2, data/varrowmouth.js).
 * Das Pult und Ismay greifen die Wahl jetzt auf.
 */
const LESER = (n) => `k6_schliessender_p${n}`;
const KOOP_LIEST = {
  1: L('Spieler 1 liest. Spieler 2 hält das Licht über die Zeile und liest stumm mit.', 'Player 1 reads. Player 2 holds the light over the line and reads along in silence.'),
  2: L('Spieler 2 liest. Spieler 1 hält das Licht über die Zeile und liest stumm mit.', 'Player 2 reads. Player 1 holds the light over the line and reads along in silence.'),
};
const KOOP_BLICK = {
  1: L('Ihr Blick geht zuerst zu Spieler 1. „Du hast mich ausgesprochen“, sagt sie. „Deine Stimme kenne ich jetzt.“ Erst dann sieht sie den anderen an.',
    'Her gaze goes to Player 1 first. “You spoke me aloud,” she says. “I know your voice now.” Only then does she look at the other.'),
  2: L('Ihr Blick geht zuerst zu Spieler 2. „Du hast mich ausgesprochen“, sagt sie. „Deine Stimme kenne ich jetzt.“ Erst dann sieht sie den anderen an.',
    'Her gaze goes to Player 2 first. “You spoke me aloud,” she says. “I know your voice now.” Only then does she look at the other.'),
};
/** Koop-Fassungen eines Pult-Knotens: vorn der Satz zum Leser, danach die bisherigen Fassungen. */
const mitLeser = (satz, basis, texte = []) => [
  ...[1, 2].flatMap((n) => [
    ...texte.map((v) => ({ requires_flags: ['koop_aktiv', LESER(n), ...v.requires_flags], text: LJ(satz[n], v.text) })),
    { requires_flags: ['koop_aktiv', LESER(n)], text: LJ(satz[n], basis) },
  ]),
  ...texte,
];
const VORLESEN_1 = L('Du liest. Die Zeile, die vierzig Jahre offen stand, füllt sich mit jedem Teil, das du dazulegst.\n\nIsmay Harrow.\n\nErste der Gezeiten.',
  'You read. The line that stood open for forty years fills with every piece you lay beside it.\n\nIsmay Harrow.\n\nFirst of the Tides.');
const VORLESEN_1_JA = L('Du liest. Vor jedem Namen siehst du zu Nell, und sie nickt, bevor du ihn sagst. Die Zeile, die vierzig Jahre offen stand, füllt sich mit jedem Teil, das du dazulegst.\n\nIsmay Harrow.\n\nErste der Gezeiten.',
  'You read. Before each name you look at Nell, and she nods before you say it. The line that stood open for forty years fills with every piece you lay beside it.\n\nIsmay Harrow.\n\nFirst of the Tides.');
const VORLESEN_3_A = L('Harrow steht auf. Sie ist nicht größer geworden, aber der Keller ist kleiner. „Vierzig Jahre war ich weniger als ein Name“, sagt sie. „Du hast mir meine Krone zurückgegeben.“',
  'Harrow stands up. She has not grown taller, but the cellar has grown smaller. “For forty years I was less than a name,” she says. “You gave me back my crown.”');
const VORLESEN_3_B = L('Sie sieht dich an, und diesmal sieht sie hinein. Starlings Rest. Die Formel, die der Alte dir gegeben hat. Drei Reste von Erzengeln. Sie versteht, warum du ihr geholfen hast.\n\n„Du brauchst meine Überreste.“\n\nEine Pause, so lang wie eine Ebbe.\n\n„Ich brauche deine.“',
  'She looks at you, and this time she looks inside. Starling\'s remnant. The formula the Old One gave you. Three remnants of Archangels. She understands why you helped her.\n\n“You need my remains.”\n\nA pause, as long as an ebb.\n\n“I need yours.”');

const VORLESEN = {
  start: 'k6_ende_start',
  nodes: {
    k6_ende_start: {
      text: L('Die Schlusszeile ist offen. Auf dem trockenen Rand liegt, was du in Varrowmouth zusammengetragen hast: das Kronenband aus dem Wrackfeld, die Aussagen aus dem Pegelrat, die Stimme aus dem Leuchtfeuer, Osrics verbrannte Liste. Es sind keine getrennten Rätsel. Es ist eine einzige Zeile.',
        'The closing line is open. On the dry edge lies what you have gathered in Varrowmouth: the crown band from the wreck field, the statements from the Tide Council, the voice from the lighthouse, Osric\'s burned list. They are not separate riddles. They are a single line.'),
      // Nells Antwort aus Akt V (k6_nell) entscheidet, wie du am Pult stehst. Lesen kannst du in jedem Fall.
      choices: [
        { text: L('Mit Nell neben dir vorlesen.', 'Read aloud with Nell beside you.'), next: 'k6_lesen_ja', requires_flags: [...LESEBEREIT, NELL_JA], hide_if_flags: GELESEN },
        { text: L('Gegen Nells Nein vorlesen.', 'Read aloud against Nell\'s no.'), next: 'k6_lesen_nein', requires_flags: [...LESEBEREIT, NELL_NEIN], hide_if_flags: GELESEN },
        { text: L('Den Eintrag vollständig vorlesen.', 'Read the entry aloud in full.'), next: 'k6_lesen_ohne', requires_flags: LESEBEREIT, hide_if_flags: [...GELESEN, NELL_JA, NELL_NEIN] },
        { text: L('Noch nicht.', 'Not yet.') },
      ],
    },
    k6_lesen_ja: lesen('ja', L('Nell stellt sich neben das Pult, so nah, dass ihre Mütze deinen Ärmel streift. „Jeden Namen“, sagt sie. „Du hast es versprochen.“ Du nickst und fängst oben an.',
      'Nell steps up beside the lectern, so close that her cap brushes your sleeve. “Every name,” she says. “You promised.” You nod and begin at the top.')),
    k6_lesen_nein: lesen('nein', L('Nell bleibt an der Treppe stehen und kommt nicht näher. „Ich habe Nein gesagt“, sagt sie, nicht laut. Du schlägst die Zeile trotzdem auf.',
      'Nell stops at the stairs and comes no closer. “I said no,” she says, not loudly. You open the line anyway.')),
    k6_lesen_ohne: { ...lesen('ohne', L('Niemand hat Nell gefragt. Sie steht an der Treppe und sieht dir zu, wie Kinder Erwachsenen zusehen, die schon wissen werden, was sie tun.',
      'Nobody has asked Nell. She stands at the stairs and watches you the way children watch grown-ups who surely know what they are doing.')),
      // Codex OE NL9: gefragt, aber keine Antwort verlangt
      texte: [{ requires_flags: ['k6_nell_gefragt'], text: L('Nell hat dir noch keine Antwort gegeben, und du hast keine verlangt. Sie steht an der Treppe und sieht dir zu, wie Kinder Erwachsenen zusehen, die schon wissen werden, was sie tun.',
        'Nell has not given you an answer yet, and you did not ask for one. She stands at the stairs and watches you the way children watch grown-ups who surely know what they are doing.') }] },
    k6_vorlesen_1: {
      text: VORLESEN_1,
      texte: mitLeser(KOOP_LIEST, VORLESEN_1, [{ requires_flags: [LESEN.ja], text: VORLESEN_1_JA }]),
      choices: [{ text: L('Weiterlesen.', 'Read on.'), next: 'k6_vorlesen_2' }],
    },
    k6_vorlesen_2: {
      text: L('Trägerin des versunkenen Hafens.\n\nErzengel.\n\nSequenz 1.\n\nVon der Leuchtbank herunter kommt ein einzelner Glockenschlag. Osric hat gewartet, bis der letzte Name gefallen war.\n\nDas Register schließt sich mit einem Laut wie eine Tür unter Wasser. In den Fugen bleibt das Wasser stehen.',
        'Bearer of the Sunken Harbour.\n\nArchangel.\n\nSequence 1.\n\nFrom the Lightbank comes a single stroke of the bell. Osric waited until the last name had fallen.\n\nThe register closes with a sound like a door under water. In the joints the water stands still.'),
      choices: [{ text: L('Zu Harrow sehen.', 'Look at Harrow.'), next: 'k6_vorlesen_3' }],
    },
    k6_vorlesen_3: {
      text: LJ(VORLESEN_3_A, VORLESEN_3_B),
      texte: [1, 2].map((n) => ({ requires_flags: ['koop_aktiv', LESER(n)], text: LJ(VORLESEN_3_A, KOOP_BLICK[n], VORLESEN_3_B) })),
      choices: [{ text: L('Warten, was sie tut.', 'Wait to see what she does.'), next: 'k6_vorlesen_4' }],
    },
    k6_vorlesen_4: {
      text: LJ(V4_DANK, V4_TREPPE, V4_TAM),
      texte: Object.entries(V4_NELL).map(([k, nell]) => ({ requires_flags: [LESEN[k]], text: LJ(V4_DANK, nell, V4_TREPPE, V4_TAM) })),
      sets_flags: [ENTHUELLT],
      choices: [{ text: L('Für jetzt genug.', 'Enough for now.') }],
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------------
// Die drei Tage

const TAG_ENDE = [
  L('Der erste Tag geht zu Ende. Das Meer erinnert sich.\n\nIm Schlick stehen Namen, die vierzig Jahre gelöscht waren. Bei Ebbe liegen Schiffe im Hafen, die niemand hat einlaufen sehen. Das Hafenregister schreibt in der Nacht von selbst weiter, und die Möwen rufen Namen. Die Flut steigt höher als sonst.',
    'The first day ends. The sea remembers.\n\nIn the mud stand names that were erased for forty years. At low tide ships lie in the harbour that nobody saw come in. At night the harbour register keeps writing by itself, and the gulls call out names. The tide rises higher than usual.'),
  L('Der zweite Tag geht zu Ende. Die Stadt wird zu ihrem Körper.\n\nDie Straßen verschieben sich mit den Gezeiten. Die Abflüsse atmen. Ankerketten ziehen sich wie Adern durch die Gassen, und die Fenster zeigen Erinnerungen, die nicht ihren Bewohnern gehören. Die namenlosen Trümmer am Rand des Wrackfelds sind ein Stück näher an die Stadt gerückt. Das alte Leuchtfeuer brennt, ohne dass jemand Öl nachgießt.',
    'The second day ends. The town becomes her body.\n\nThe streets shift with the tides. The drains breathe. Anchor chains run through the lanes like veins, and the windows show memories that do not belong to the people inside. The nameless debris at the edge of the wreck field has crept a little closer to the town. The old lighthouse burns without anyone pouring oil.'),
  L('Der dritte Tag geht zu Ende. Du schläfst, und als du aufwachst, ist kein Morgen gekommen: Es ist schon der Abend des Duells. Die Krone kehrt zurück.\n\nEbbe und Flut stehen gleichzeitig. Über der Stadt hängt eine Krone aus Wolken und Wrackholz. Alle Uhren zeigen dieselbe Stunde. Wer einen Namen ausspricht, sieht ihn auf dem Wasser stehen. Am Horizont steht das Meer wie eine Wand.\n\nIsmay spricht nicht mehr mit ihrer eigenen Stimme. Es regnet, und der Regen sagt: das alte Leuchtfeuer. Jetzt.',
    'The third day ends. You sleep, and when you wake no morning has come: it is already the evening of the duel. The crown returns.\n\nEbb and flood stand at the same time. Above the town hangs a crown of clouds and wreck timber. Every clock shows the same hour. Whoever speaks a name sees it standing on the water. On the horizon the sea stands like a wall.\n\nIsmay no longer speaks with her own voice. It rains, and the rain says: the old lighthouse. Now.'),
];
const TAG_START = [
  L('Der erste von drei Tagen. Bis zum Abend schaffst du zwei Dinge, nicht mehr. Bereitest du dich auf das Duell vor, oder schützt du die Stadt?',
    'The first of three days. By evening you can manage two things, no more. Do you prepare for the duel, or do you protect the town?'),
  L('Der zweite Tag. Varrowmouth ist nicht mehr ganz Varrowmouth. Zwei Dinge schaffst du heute.', 'The second day. Varrowmouth is no longer quite Varrowmouth. You can manage two things today.'),
  L('Der letzte Tag. Morgen steht am alten Leuchtfeuer das Wasser still. Zwei Dinge noch.', 'The last day. Tomorrow the water stands still at the old lighthouse. Two more things.'),
];
/** Storybericht 02.12.: Dass Zeit mit Ismay die Stadt kostet, sagt Tam am ersten Abend einmal. */
const TAM_ABEND = L('Tam sitzt noch auf dem Steg, als du zurückkommst. „Du warst bei ihr“, sagt sie. „Ich sage nicht, dass du es lassen sollst. Ich sage nur, was es kostet. Jede Stunde am Kai ist eine Gasse, in der keiner geläutet hat. Für beides reichen drei Tage nicht.“',
  'Tam is still sitting on the pier when you come back. “You were with her,” she says. “I am not saying you should stop. I am only saying what it costs. Every hour on the quay is a lane where nobody rang the bell. Three days are not enough for both.”');
const TAG_HALB = L('Der Tag ist halb vorbei. Eine Sache schaffst du noch.', 'Half the day is gone. You can still manage one thing.');

function tageDialog() {
  const alle = [...STADT_V, ...KAMPF_V];
  // Der „letzte Abend“ ist erst die zweite Handlung des dritten Tages (HALB), nicht der Mittag
  const treffen = TREFFEN.map(([text], i) => ({ text, next: `k6_v_treffen${i + 1}`, ...(i ? { requires_flags: [TAGE[i - 1], vflag(`treffen${i}`), ...(i === 2 ? [HALB] : [])] } : {}), hide_if_flags: [TAGE[i], vflag(`treffen${i + 1}`)] }));
  const wahl = [...alle.map(([id, text]) => ({ text, next: `k6_v_${id}`, hide_if_flags: [vflag(id)] })), ...treffen];
  const nodes = {
    k6_tage_start: {
      text: TAG_START[0], texte: [{ requires_flags: [TAGE[1]], text: TAG_START[2] }, { requires_flags: [TAGE[0]], text: TAG_START[1] }],
      choices: [...wahl, { text: L('Später.', 'Later.') }],
    },
    k6_tage_halb: { text: TAG_HALB, sets_flags: [HALB], choices: wahl },
    k6_tage_abend: {
      text: L('Die Gezeit wechselt, und die Nacht kommt über die Stege.', 'The tide turns, and night comes over the piers.'), clears_flags: [HALB],
      choices: TAGE.map((f, i) => ({ text: L('Schlafen.', 'Sleep.'), next: `k6_tag${i + 1}_ende`, ...(i ? { requires_flags: [TAGE[i - 1]] } : {}), hide_if_flags: [f] })),
    },
    k6_tage_voll: { text: L('Die drei Tage sind vorbei. Ismay wartet am alten Leuchtfeuer.', 'The three days are over. Ismay is waiting at the old lighthouse.'), choices: [{ text: L('Für jetzt genug.', 'Enough for now.') }] },
  };
  const weiter = [
    { text: L('Weiter.', 'Go on.'), next: 'k6_tage_halb', hide_if_flags: [HALB] },
    { text: L('Der Abend kommt.', 'Evening comes.'), next: 'k6_tage_abend', requires_flags: [HALB] },
  ];
  for (const [id, , text] of alle) nodes[`k6_v_${id}`] = { text, sets_flags: [vflag(id)], choices: weiter };
  // Treffen: Ismay stellt eine Frage, du antwortest. Die Antwort schaltet nichts frei; die dritte zitiert das Duell, die ersten beiden der Epilog (TREFFEN_NACHKLANG).
  TREFFEN.forEach(([, text, antworten], i) => {
    const id = `treffen${i + 1}`;
    // Prüfbericht HT: Treffen und Romanze zählen erst mit der Antwort. Die Effekte eines Knotens gelten schon beim Anzeigen;
    // wer vor der Antwort speichert und lädt, bekommt die Frage so noch einmal statt eines verlorenen Treffens.
    nodes[`k6_v_${id}`] = { text, texte: [{ requires_flags: ['koop_aktiv'], text: LJ(TREFFEN_KOOP, text) }],
      choices: antworten.map(([wahlText], k) => ({ text: wahlText, next: `k6_v_${id}_${'ab'[k]}` })) };
    antworten.forEach(([, antwort], k) => {
      nodes[`k6_v_${id}_${'ab'[k]}`] = { text: antwort, sets_flags: [vflag(id), ...(i === 2 ? [ROMANZE] : []), ANTWORT(i + 1, 'ab'[k])], clears_flags: [ANTWORT(i + 1, 'ba'[k])], choices: weiter };
    });
  });
  TAGE.forEach((f, i) => { nodes[`k6_tag${i + 1}_ende`] = { text: TAG_ENDE[i], sets_flags: [f], schlaf: true, // Codex OE NS10: echter Schlaf, die Übermüdung geht weg
    choices: [{ text: L('Für jetzt genug.', 'Enough for now.') }] }; });
  nodes.k6_tag1_ende.texte = [{ requires_flags: [vflag('treffen1')], text: LJ(TAG_ENDE[0], TAM_ABEND) }];
  // Story-Review 03.12.2026: Neuladen gab neue Handlungen (die Abend-Seite löschte HALB, der Tag war aber noch nicht vorbei).
  // Der Einstieg zählt jetzt die erledigten Handlungen aller Tage: Tag i hat 2i hinter sich; eine mehr = Mittag, zwei mehr = Abend.
  const AKTIONEN = [...alle.map(([id]) => vflag(id)), ...TREFFEN.map((_, i) => vflag(`treffen${i + 1}`))];
  const start = [{ node: 'k6_tage_voll', requires_flags: [TAGE[2]] }];
  for (let i = 2; i >= 0; i--) {
    const tag = { ...(i ? { requires_flags: [TAGE[i - 1]] } : {}), hide_if_flags: [TAGE[i]] };
    start.push({ node: 'k6_tage_abend', ...tag, requires_n_flags: { n: 2 * i + 2, of: AKTIONEN } });
    start.push({ node: 'k6_tage_halb', ...tag, requires_n_flags: { n: 2 * i + 1, of: AKTIONEN } });
  }
  start.push({ node: 'k6_tage_start' });
  return { start, nodes };
}

// ---------------------------------------------------------------------------------------------------------------------
// Das Duell

const DUELL_GRUSS = {
  gut: L('Hinter dir ist Varrowmouth leer und trocken. Die Boote liegen weit draußen, voll mit Leuten, die dir nachsehen.', 'Behind you Varrowmouth is empty and dry. The boats lie far out, full of people watching after you.'),
  mittel: L('Hinter dir ist Varrowmouth halb geräumt. In manchen Fenstern brennt noch Licht.', 'Behind you Varrowmouth is half evacuated. Lights still burn in some windows.'),
  schlecht: L('Hinter dir schläft Varrowmouth. Niemand ist gegangen. Du hattest andere Dinge zu tun.', 'Behind you Varrowmouth is asleep. Nobody has left. You had other things to do.'),
};
const DUELL_TEXT = L('Ebbe und Flut stehen still. Eine Welle hängt über dem Steg wie ein Dach. Ismay steht auf den Stufen des alten Leuchtfeuers, allein, wie sie gesagt hat.\n\n„Du hast mir meine Krone und meine Zukunft zurückgegeben“, sagt sie. „Nun entscheiden wir, wem morgen noch etwas davon gehört.“',
  'Ebb and flood stand still. A wave hangs over the pier like a roof. Ismay stands on the steps of the old lighthouse, alone, as she said she would.\n\n“You gave me back my crown and my future,” she says. “Now we decide who still owns any of it tomorrow.”');

const DUELL_ROMANZE = L('Dann, leiser, nur für dich: „Ich hätte gern mehr als drei Tage gehabt.“', 'Then, more quietly, only for you: “I would have liked more than three days.”');
/** Sie zitiert deine Antwort vom letzten Abend. */
const DUELL_ANTWORT = {
  a: L('„Du wolltest dich wehren. Halt dein Wort.“', '“You meant to defend yourself. Keep your word.”'),
  b: L('„Du wolltest es wissen, wenn du mich siehst. Jetzt siehst du mich.“', '“You said you would know once you saw me. Now you see me.”'),
};
/**
 * Storybericht 02.12.: Auf der untersten Stufe hängt der Text an der einzelnen Handlung statt an der Summe. Geräumte
 * Schlickgassen bleiben leer, auch wenn sonst nichts geschah. Die erste passende Fassung gilt.
 */
const GRUSS_SCHLECHT = [
  [[vflag('raeumen')], L('Hinter dir sind die Schlickgassen leer und dunkel. Der Rest von Varrowmouth schläft. Für mehr hat die Zeit nicht gereicht.', 'Behind you the Silt Lanes are empty and dark. The rest of Varrowmouth is asleep. There was no time for more.')],
  [[vflag('retten')], L('Hinter dir stehen die tiefsten Häuser leer. Der Rest von Varrowmouth schläft. Für mehr hat die Zeit nicht gereicht.', 'Behind you the lowest houses stand empty. The rest of Varrowmouth is asleep. There was no time for more.')],
  [[vflag('tam')], L('Hinter dir schläft Varrowmouth. Tams Boote liegen bereit, und niemand sitzt darin. Du hattest andere Dinge zu tun.', 'Behind you Varrowmouth is asleep. Tam\'s boats lie ready, and nobody sits in them. You had other things to do.')],
];
GRUSS_SCHLECHT.push([[BOOTE_BEREIT], GRUSS_SCHLECHT[2][1]]);
GRUSS_SCHLECHT.push(
  [[vflag('nell')], L('Hinter dir schläft Varrowmouth. Nells Name steht auf einem Blatt, das in keinem Register steht. Für mehr hat die Zeit nicht gereicht.', 'Behind you Varrowmouth is asleep. Nell\'s name stands on a sheet that is in no register. There was no time for more.')],
  [[vflag('wracks')], L('Hinter dir schläft Varrowmouth. Die Wracks tragen ihre Namen wieder. Für mehr hat die Zeit nicht gereicht.', 'Behind you Varrowmouth is asleep. The wrecks bear their names again. There was no time for more.')],
);
/** Jede Stadt-Handlung zählt zwei Punkte, Tams Vorbereitung aus der Akte einen: gut ab sieben, mittel ab drei. */
const STADT_PUNKTE = [...STADT, ...STADT, BOOTE_BEREIT];
/** Nur diese Handlungen bringen Leute aus der Stadt. */
const RAUS = [vflag('raeumen'), vflag('retten')];

function duellDialog() {
  const stufe = (k) => {
    const texte = [];
    for (const [flags, gruss] of [...(k === 'schlecht' ? GRUSS_SCHLECHT : []), [[], DUELL_GRUSS[k]]]) {
      for (const x of 'ab') texte.push({ requires_flags: [...flags, ROMANZE, ANTWORT(3, x)], text: LJ(gruss, DUELL_TEXT, DUELL_ROMANZE, DUELL_ANTWORT[x]) });
      texte.push({ requires_flags: [...flags, ROMANZE], text: LJ(gruss, DUELL_TEXT, DUELL_ROMANZE) });
      if (flags.length) texte.push({ requires_flags: flags, text: LJ(gruss, DUELL_TEXT) });
    }
    return { text: LJ(DUELL_GRUSS[k], DUELL_TEXT), texte, sets_flags: [STADT_STUFE[k]], clears_flags: Object.values(STADT_STUFE).filter((f) => f !== STADT_STUFE[k]),
      choices: [{ text: L('Kämpfen.', 'Fight.'), next: 'k6_duell_kampf' }, { text: L('Noch nicht.', 'Not yet.') }] };
  };
  return {
    // Story-Review 03.12.2026: Volle Boote und „niemand ertrank“ nur, wenn wirklich jemand gegangen ist (räumen oder retten);
    // Boote, Nell und Wracks allein bringen keinen aus den Gassen.
    start: [
      ...RAUS.map((f) => ({ node: 'k6_duell_gut', requires_flags: [f], requires_n_flags: { n: 7, of: STADT_PUNKTE } })),
      ...RAUS.map((f) => ({ node: 'k6_duell_mittel', requires_flags: [f], requires_n_flags: { n: 3, of: STADT_PUNKTE } })),
      { node: 'k6_duell_schlecht' }],
    nodes: {
      k6_duell_gut: stufe('gut'), k6_duell_mittel: stufe('mittel'), k6_duell_schlecht: stufe('schlecht'),
      k6_duell_kampf: { text: L('Ismay hebt die Hand, und die stehende Welle senkt sich hinter ihr zu einer Krone.', 'Ismay raises her hand, and the standing wave lowers behind her into a crown.'), combat: ISMAY, choices: [{ text: L('Für jetzt genug.', 'Enough for now.') }] },
    },
  };
}

const schlag = (name, damage, hits, extra = {}) => ({ name, damage, hits, ...extra });
/** Werte wie das lebende Register (bisheriger Endgegner), nur ohne Gezeitenregel und ohne Begleiter: sie kommt allein. */
function ismayKampf(base) {
  const { gezeit: _g, flut_text: _f, begleiter: _b, ...rest } = base;
  return {
    ...rest, id: ISMAY, name: L('Ismay Harrow, Erzengel', 'Ismay Harrow, Archangel'), sheet: 'enemy_ismay_koenigin', // Codex FJ
    fleeable: false, tier_seq: 1, min_seq: 2,
    intro: L('Dann ist sie keine kleine Frau mehr. Sie ist die Flut, die vierzig Jahre gewartet hat, mit einer Krone aus Wrackholz. Hinter ihr steht das Meer auf.',
      'Then she is no longer a small woman. She is the tide that waited forty years, with a crown of wreck timber. Behind her the sea stands up.'),
    attacks: [schlag(L('Gezeitenkrone', 'Tide Crown'), 120, [800, 1300], { nerves: 10 }), schlag(L('Beim Namen gerufen', 'Called by Name'), 146, [1000, 1600]),
      schlag(L('Möwenschrei', 'Gull Cry'), 84, [500, 900, 1300], { nerves: 20 }), schlag(L('Stehende Flut', 'Standing Tide'), 250, [2500], { unparryable: true })],
    phase2: { meldung: L('Ismay nimmt die Krone ab und setzt sie wieder auf. Diesmal sitzt sie.', 'Ismay takes off the crown and puts it back on. This time it fits.'),
      attacks: [schlag(L('Die Sturmflut von damals', 'The Storm Flood of Old'), 170, [900, 1400]), schlag(L('Vierzigtausend Namen', 'Forty Thousand Names'), 80, [300, 600, 900, 1200, 1500, 1800], { nerves: 14 }),
        schlag(L('Senkrechtes Meer', 'Vertical Sea'), 270, [2400], { unparryable: true })] },
    weak_if: { requires_n_flags: { n: 2, of: KAMPF }, hide_if_flags: [ROMANZE] }, // nach der Romanze zögerst du: keine Schwachstelle
    stark_if: { requires_flags: [ROMANZE] }, // und sie kennt deine Deckung
    ohne_abwehr: { runden: WUERDIG_RUNDEN, requires_flags: [ROMANZE], on_win: { sets_flags: ['k6_ismay_besiegt', 'k6_ismay_wuerdig'], ending: ENDE_WUERDIG },
      // Solange du weder zuschlägst noch abwehrst, zögert sie sichtbar (Meldung zu Beginn der Runde, CombatRunde.ruf)
      zoegern: {
        2: L('Ismays nächster Schlag kommt später, als er müsste. Sie sieht auf deine Hände. Du hebst sie nicht.', 'Ismay\'s next blow comes later than it should. She looks at your hands. You do not raise them.'),
        3: L('„Wehr dich“, sagt Ismay. Es klingt nicht wie ein Befehl. Die Krone über ihr sitzt schief.', '“Defend yourself,” says Ismay. It does not sound like an order. The crown above her sits askew.'),
      },
      text: L('Ismay hält mitten im Schlag inne. Die Krone über ihr zittert.', 'Ismay stops in the middle of a blow. The crown above her trembles.') },
    weak_text: L('Du bist vorbereitet. Wo die Krone noch nicht sitzt, triffst du sie.', 'You came prepared. Where the crown does not sit yet, you strike her.'),
    on_win: { sets_flags: ['k6_ismay_besiegt'], ending: ENDE_SIEG },
    on_lose: { ending: ENDE_ISMAY },
    story_niederlage: true, // Seb 14.12.: „Ismay siegt“ ist ein Ende, kein Albtraum-Tod
    win_text: L('Die Krone bricht. Ismay sinkt auf die Stufen, und das Meer sinkt mit ihr, langsam, als hätte es Zeit.', 'The crown breaks. Ismay sinks onto the steps, and the sea sinks with her, slowly, as if it had time.'),
    lose_text: L('Die stehende Welle fällt auf dich.', 'The standing wave falls on you.'),
    lose_to: { map: 'vm_stegviertel', spawn: 'default' },
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Enden und Epilog

const SIEG_TEXT = L('Ismay fällt nicht wie Starling. Sie setzt sich auf die Stufen des alten Leuchtfeuers, und das Meer setzt sich mit ihr. „Dann sorge dafür, dass du mehr wirst als nur der Letzte von uns.“\n\nIhr Rest liegt in deiner Hand, kalt und schwer wie eine Flut, die stillsteht. Zwei von dreien. Das Ritual hat der Alte dir verschwiegen, das weißt du seit dem Thron. Wo es steht, weißt du nicht.\n\nIsmay weiß es. Ihr letzter Satz ist schon halb Wasser: „Er nennt dir die Zutaten und verschweigt das Ritual. Mit Starling hat er es genauso gemacht. Es steht nicht bei ihm. Es steht unter dem Fels, wo er es selbst gelernt hat.“',
  'Ismay does not fall like Starling. She sits down on the steps of the old lighthouse, and the sea sits down with her. “Then make sure you become more than just the last of us.”\n\nHer remnant lies in your hand, cold and heavy like a tide standing still. Two of three. The Old One kept the ritual from you; you have known that since the throne. Where it is written, you do not know.\n\nIsmay knows. Her last sentence is already half water: “He names you the ingredients and keeps the ritual from you. He did the same with Starling. It is not with him. It lies beneath the rock, where he learned it himself.”');
const ISMAY_TEXT = L('Du liegst auf den Stufen des alten Leuchtfeuers, und das Wasser steht über dir still wie Glas. Ismay kniet sich neben dich. Sie nimmt, was in dir schon nach der Krone griff, wie man einen Brief aus einem nassen Umschlag zieht. Dann Starlings Rest.\n\n„Danke“, sagt sie, und sie meint es. „Vierzig Jahre war ich weniger als ein Name. Jetzt bin ich die, die als Nächste vor den Thron tritt.“\n\nDie Flut setzt wieder ein. Als Tam dich aus dem Wasser zieht, hängt über Varrowmouth keine Krone mehr. Sie ist auf dem Weg nach oben.',
  'You lie on the steps of the old lighthouse, and the water stands still above you like glass. Ismay kneels beside you. She takes what in you was already reaching for the crown, the way one draws a letter from a wet envelope. Then Starling\'s remnant.\n\n“Thank you,” she says, and she means it. “For forty years I was less than a name. Now I am the one who stands before the throne next.”\n\nThe tide begins to move again. When Tam pulls you out of the water, no crown hangs over Varrowmouth any more. It is on its way up.');

const WUERDIG_TEXT = L('Du hast nicht zugeschlagen. Du hast nicht pariert. Du bist nicht ausgewichen. Jeden ihrer Schläge hast du genommen, und du stehst noch.\n\nIsmay lässt die Hand sinken. Die stehende Welle über dem Steg hält den Atem an. „Du hättest dich wehren können“, sagt sie. „Du hast mich gelassen.“ Sie berührt dein Gesicht mit nasser Hand. „Du bist einer Göttlichkeit würdig. Ich war es nie. Ich habe nur vierzig Jahre gewartet.“\n\n„Eine Krone fragt nicht“, sagt sie. „Aber ich habe sie schon einmal abgelegt, für Leute auf Dächern, die ich nicht kannte. Dich kenne ich.“ Sie nimmt die Krone vom Kopf und legt sie ins Wasser, wie man etwas zurückgibt. Bevor du sie aufhalten kannst, ruft sie ihren eigenen Namen hinterher, und das Wasser nimmt ihn.\n\nIhren Rest musst du ihr nicht abnehmen. Sie hat ihn dir in die Hände gelegt und deine Finger darum geschlossen, kalt und schwer. Ihr letzter Satz: „Der Alte hat dir das Ritual verschwiegen. Es steht unter dem Fels, wo er es selbst gelernt hat. Geh nicht allein hin.“',
  'You did not strike. You did not parry. You did not dodge. You took every one of her blows, and you are still standing.\n\nIsmay lowers her hand. The standing wave above the pier holds its breath. “You could have defended yourself,” she says. “You let me.” She touches your face with a wet hand. “You are worthy of divinity. I never was. I only waited forty years.”\n\n“A crown does not ask,” she says. “But I laid it down once before, for people on roofs whom I did not know. You I know.” She takes the crown from her head and lays it in the water, the way one gives something back. Before you can stop her, she calls her own name after it, and the water takes it.\n\nYou do not have to take her remnant from her. She has laid it in your hands and closed your fingers around it, cold and heavy. Her last sentence: “The Old One kept the ritual from you. It lies beneath the rock, where he learned it himself. Do not go there alone.”');

/** Auftrag fürs Finale (K7_FINALE): Texte auf Modulebene, damit VM_FINALE_EN sie beim Laden kennt. */
const FT = {
  titel: L('Kapitel 7: Die Schlusszeile', 'Chapter 7: The Closing Line'),
  text: L('Die Zeile im Register steht offen. Nur wer sie zu Ende liest, erfährt, wessen Name sie schließt. Danach bleiben drei Tage bis zum Duell.',
    'The line in the register stands open. Only whoever reads it to the end learns whose name closes it. After that, three days remain until the duel.'),
  s1: L('Lies im Registerkeller die Schlusszeile zu Ende', 'Read the closing line to the end in the register cellar'),
  s2: L('Nutze die drei Tage bis zum Duell', 'Use the three days until the duel'),
  s3: L('Stell dich Ismay am alten Leuchtfeuer', 'Face Ismay at the old lighthouse'),
  z1: L('Das Pult mit der Schlusszeile', 'The desk with the closing line'),
  z2: L('Tams Kammer', 'Tam\'s chamber'),
  z3: L('Ismay am alten Leuchtfeuer', 'Ismay at the old lighthouse'),
};

// Codex OB L10: Die Kapitelkarte wiederholte das Schlussbild wortgleich. Jetzt zeigt sie die Stadt am Morgen danach.
const STADT_DANACH = {
  sieg: L('Am Morgen nach dem Duell läuft das Wasser wieder. Die Uhren in Varrowmouth gehen nach, und niemand stellt sie. Im Hafenregister steht eine Zeile mehr, und keiner liest sie laut.',
    'On the morning after the duel the water runs again. The clocks in Varrowmouth are slow, and nobody sets them. The harbour register has one line more, and nobody reads it aloud.'),
  wuerdig: L('Am Morgen nach dem Duell liegt vor dem alten Leuchtfeuer ein Name im Schlick. Die Stadt geht daran vorbei, ohne ihn auszusprechen. Wer dabei war, erzählt von Schlägen, die niemand abwehrte.',
    'On the morning after the duel a name lies in the mud before the old lighthouse. The town walks past it without saying it. Those who were there speak of blows nobody blocked.'),
  ismay: L('Am Morgen nach dem Duell ist die Krone über der Stadt fort, und mit ihr Ismay. Die Gezeiten laufen wieder, nur anders als früher. Am Leuchtfeuer findet man dich, lebend und leichter als zuvor.',
    'On the morning after the duel the crown over the town is gone, and Ismay with it. The tides run again, only differently than before. At the lighthouse they find you, alive and lighter than before.'),
};

export const VM_FINALE_ENDEN = {
  [ENDE_WUERDIG]: { case: 'kapitel6', title: L('Würdig', 'Worthy'), text: WUERDIG_TEXT, honor: 6,
    sets_flags: ['k6_done', ENDE_WUERDIG],
    chapter: { title: L('Ende von Kapitel 7: Würdig', 'End of Chapter 7: Worthy'), text: STADT_DANACH.wuerdig,
      footer: L('Ein geheimes Ende. Zwei Reste von dreien, einer davon geschenkt. Das Ritual der Sequenz 0 fehlt dir noch.', 'A secret ending. Two remnants of three, one of them a gift. You still lack the ritual of Sequence 0.') } },
  [ENDE_SIEG]: { case: 'kapitel6', title: L('Der Letzte von uns', 'The Last of Our Kind'), text: SIEG_TEXT, honor: 6,
    sets_flags: ['k6_done', ENDE_SIEG],
    chapter: { title: L('Ende von Kapitel 7: Der Letzte von uns', 'End of Chapter 7: The Last of Our Kind'), text: STADT_DANACH.sieg,
      footer: L('Zwei Reste von dreien. Das Ritual der Sequenz 0 hat dir niemand gegeben.', 'Two remnants of three. Nobody has given you the ritual of Sequence 0.') } },
  [ENDE_ISMAY]: { case: 'kapitel6', title: L('Ismay siegt', 'Ismay Wins'), text: ISMAY_TEXT, honor: 0,
    sets_flags: ['k6_done', ENDE_ISMAY], takes_items: { rest_koenig_starling: 1 },
    chapter: { title: L('Ende von Kapitel 7: Ismay siegt', 'End of Chapter 7: Ismay Wins'), text: STADT_DANACH.ismay,
      footer: L('Ismay ist auf dem Weg zum Thron. Dieses Ende bleibt bestehen.', 'Ismay is on her way to the throne. This ending stands.') } },
};

const KAI = L('Auf dem Kai', 'On the quay');
const FRAGE = L('Ismays Frage', 'Ismay\'s question');
const TREFFEN_NACHKLANG = [
  [1, 'a', KAI, L('Auf dem Kai hast du Ismay gesagt, dass du jeden Namen trägst. In den Nächten danach merkst du, dass sie dir einen dazugelegt hat: ihren.',
    'On the quay you told Ismay that you carry every name. In the nights afterwards you notice that she has added one to them: hers.')],
  [1, 'b', KAI, L('Auf dem Kai hast du Ismay gesagt, du trägst nur die Namen, bei denen du zu spät kamst. Ihren trägst du trotzdem. Du weißt nicht, in welche Reihe er gehört.',
    'On the quay you told Ismay that you only carry the names you came too late for. You carry hers anyway. You do not know which row it belongs in.')],
  [2, 'a', FRAGE, L('Du hast Ismay gesagt, du hättest die Krone abgelegt wie sie. Manchmal, wenn du über den Hafen gehst, prüfst du, ob deine Füße noch trocken sind.',
    'You told Ismay you would have laid the crown down as she did. Sometimes, when you walk across the harbour, you check whether your feet are still dry.')],
  [2, 'b', FRAGE, L('Du hast Ismay gesagt, du wüsstest nicht, ob du die Krone abgelegt hättest. Seit Varrowmouth denkst du öfter darüber nach, als dir lieb ist. Die Antwort ist noch nicht gekommen.',
    'You told Ismay you did not know whether you would have laid the crown down. Since Varrowmouth you think about it more often than you would like. The answer has not come yet.')],
];
const ep = (id, ending, flags, title, text, hide = []) => ({ id: `k6_epilog_${id}`, ending, requires_flags: flags, hide_if_flags: hide, title, text });
const GUT_UNGERAEUMT = L('Als das Meer sich wieder bewegt, liegen alle Boote voll und trocken draußen auf der Reede. Niemand ist ertrunken. Die Schlickgassen stehen noch, nass bis an die Fensterbänke, und ihre Leute wohnen weiter darin.',
  'When the sea moves again, every boat lies full and dry out in the roads. Nobody drowned. The Silt Lanes still stand, wet up to the windowsills, and their people still live in them.');
function epiloge() {
  const out = [];
  const stadt = {
    gut: [L('Die Stadt danach', 'The town afterwards'), L('Als das Meer sich wieder bewegt, liegen alle Boote voll und trocken draußen auf der Reede. Niemand ist ertrunken. Die Schlickgassen sind fort, aber ihre Leute nicht.', 'When the sea moves again, every boat lies full and dry out in the roads. Nobody has drowned. The Silt Lanes are gone, but not their people.')],
    mittel: [L('Die Stadt danach', 'The town afterwards'), L('Als das Meer sich wieder bewegt, nimmt es drei Gassen mit. Die meisten waren leer. In der Oberstraße liest der Pegelrat am Abend die Namen derer, die es nicht waren.', 'When the sea moves again, it takes three lanes with it. Most were empty. In the evening the Tide Council on the High Street reads out the names of those who were not.')],
    schlecht: [L('Die Stadt danach', 'The town afterwards'), L('Als das Meer sich wieder bewegt, nimmt es die Schlickgassen mit, und niemand hatte sie geräumt. Unter denen, die es mitnahm, waren Nell, ihre Mutter und Nim Corrow, die schneller als jedes Boot über den Schlick lief. Varrowmouth wird lange brauchen, um dir das zu verzeihen.', 'When the sea moves again, it takes the Silt Lanes with it, and nobody had evacuated them. Among those it took were Nell, her mother, and Nim Corrow, who ran across the mud faster than any boat. Varrowmouth will need a long time to forgive you for that.')],
  };
  // Unterste Stufe nach der einzelnen Handlung: was du geräumt oder gerettet hast, bleibt geräumt und gerettet
  const geraeumt = L('Als das Meer sich wieder bewegt, findet es die Schlickgassen leer und nimmt sich die Gassen daneben. Dort hatte niemand geläutet. Varrowmouth wird lange brauchen, um dir zu verzeihen, dass es bei einer Glocke blieb.',
    'When the sea moves again, it finds the Silt Lanes empty and takes the lanes beside them. Nobody had rung the bell there. Varrowmouth will need a long time to forgive you for leaving it at one bell.');
  const gerettet = L('Als das Meer sich wieder bewegt, nimmt es die Schlickgassen mit. Die tiefsten Häuser standen leer, weil du ihre Leute hinausgetragen hast. Die Reihen dahinter hatte niemand gewarnt. Varrowmouth zählt beides.',
    'When the sea moves again, it takes the Silt Lanes with it. The lowest houses stood empty because you carried their people out. Nobody had warned the rows behind them. Varrowmouth counts both.');
  // Nells Antwort am Pult, am Morgen danach
  const nellNein = [L('Nells Nein', 'Nell\'s no'), L('Nell redet wieder mit dir, aber sie fragt dich nichts mehr. Tam sagt, das gehe vorbei. Dann sagt sie: „Ein Kind hat Nein gesagt, und du hast gelesen. Ich hätte es auch getan. Deshalb sage ich es dir.“',
    'Nell talks to you again, but she no longer asks you anything. Tam says it will pass. Then she says: “A child said no, and you read. I would have done the same. That is why I am telling you.”')];
  const nellJa = [L('Nells Ja', 'Nell\'s yes'), L('Nell fragt Tam, ob das, was das Meer mitgenommen hat, auch ihre Schuld ist. Tam sagt Nein und sieht dabei dich an. Nell hat jeden Namen mitgelesen, auch den letzten. Sie weiß, was ihr Ja gekostet hat, und sie nimmt es nicht zurück.',
    'Nell asks Tam whether what the sea took is her fault as well. Tam says no, and looks at you as she says it. Nell read along with every name, the last one too. She knows what her yes cost, and she does not take it back.')];
  for (const e of [ENDE_SIEG, ENDE_ISMAY, ENDE_WUERDIG]) {
    const kurz = { [ENDE_SIEG]: 'koenig', [ENDE_ISMAY]: 'ismay', [ENDE_WUERDIG]: 'wuerdig' }[e];
    const eigen = [vflag('raeumen'), vflag('retten')];
    for (const [k, [t, x]] of Object.entries(stadt)) out.push(ep(`${kurz}_stadt_${k}`, e, [e, STADT_STUFE[k], ...(k === 'gut' ? [eigen[0]] : [])], t, x, k === 'schlecht' ? eigen : []));
    // Codex OE S6: gutes Ende ohne Räumung: die Gassen stehen noch, ihre Leute wohnen weiter dort
    out.push(ep(`${kurz}_stadt_gut_ungeraeumt`, e, [e, STADT_STUFE.gut], stadt.gut[0], GUT_UNGERAEUMT, [eigen[0]]));
    out.push(ep(`${kurz}_stadt_geraeumt`, e, [e, STADT_STUFE.schlecht, eigen[0]], stadt.schlecht[0], geraeumt));
    out.push(ep(`${kurz}_stadt_gerettet`, e, [e, STADT_STUFE.schlecht, eigen[1]], stadt.schlecht[0], gerettet, [eigen[0]]));
    out.push(ep(`${kurz}_nell_nein`, e, [e, LESEN.nein], ...nellNein, [SCHLICK_TOT]));
    out.push(ep(`${kurz}_nell_ja`, e, [e, LESEN.ja], ...nellJa, [SCHLICK_TOT]));
    // Seb 03.12.2026: die Antworten aus Treffen 1 und 2 klingen im Epilog nach (die dritte zitiert schon das Duell)
    for (const [n, x, t, text] of TREFFEN_NACHKLANG) out.push(ep(`${kurz}_treffen${n}_${x}`, e, [e, ANTWORT(n, x)], t, text));
  }
  const S = ENDE_SIEG;
  out.push(
    ep('koenig_register', S, [S], L('Das Register', 'The register'), L('Das Hafenregister ist geschlossen und bleibt es. Neue Namen schreibt der Zollschreiber wieder mit Tinte, und Tinte verläuft, wenn es regnet. Niemand beschwert sich darüber.', 'The harbour register is closed and stays closed. The customs clerk writes new names in ink again, and ink runs when it rains. Nobody complains.')),
    ep('koenig_osric', S, [S], L('Osric Dale', 'Osric Dale'), L('Osric läutet die Glocke des alten Leuchtfeuers einmal am Tag, zur Stunde, auf der die Uhren am Duellabend stehen blieben. Er sagt, er habe vierzig Jahre lang einen Namen verschwiegen. Jetzt sagt er ihn jeden Tag laut.', 'Osric rings the bell of the old lighthouse once a day, at the hour the clocks stopped on the night of the duel. He says he kept a name silent for forty years. Now he says it aloud every day.')),
    ep('koenig_tam', S, [S], L('Tam Verrin', 'Tam Verrin'), L('Tam zeichnet die Küste neu. Die Karte stimmt zum ersten Mal mit dem Wasser überein. „Sie hat ihr Wort gehalten“, sagt Tam. „Drei Tage. Keinen mehr, keinen weniger.“', 'Tam draws the coast anew. For the first time the chart matches the water. “She kept her word,” says Tam. “Three days. Not one more, not one less.”')),
    ep('koenig_nell', S, [S], L('Nell Quarrie', 'Nell Quarrie'), L('Nell vergisst wieder Dinge, wie Kinder Dinge vergessen: Schals, Schlüssel, die Zeit. Niemand vergisst mehr sie.', 'Nell forgets things again, the way children forget things: scarves, keys, the time. Nobody forgets her any more.')),
    ep('koenig_rat', S, [S], L('Der Pegelrat', 'The Tide Council'), L('Die sieben Ämter haben ihre Vollmachten zurückgegeben. Der Pegelrat entscheidet wieder selbst, und er entscheidet langsamer. Das Pegelblatt findet das beruhigend.', 'The seven offices have returned their authority. The Tide Council decides for itself again, and it decides more slowly. The Tide Sheet finds that reassuring.')),
    ep('koenig_wrackmutter', S, [S], L('Das Wrackfeld', 'The Wreck Field'), L('Bei Ebbe liegen die Wracks still. Die Wrackgänger sagen, eines fehle seit dem Duell: das, in dem einmal eine Krone lag.', 'At low tide the wrecks lie still. The wreck walkers say one has been missing since the duel: the one that once held a crown.')),
    ep('koenig_reste', S, [S], L('Zwei Reste', 'Two remnants'), L('Starlings Rest und Ismays Rest liegen nebeneinander in deinem Gepäck. Sie berühren sich nicht. Der dritte fehlt, und das Ritual auch. Unter dem Fels, hat sie gesagt.', 'Starling\'s remnant and Ismay\'s remnant lie side by side in your pack. They do not touch. The third is missing, and so is the ritual. Beneath the rock, she said.')),
    ep('koenig_behaelter', S, [S, vflag('behaelter')], L('Das Gefäß', 'The vessel'), L('Ismays Rest liegt im Gefäß aus Bleiglas, und nichts davon ist ins Meer zurückgelaufen. Es ist voll bis zum Rand.', 'Ismay\'s remnant lies in the vessel of lead glass, and none of it has run back into the sea. It is full to the brim.')),
    ep('koenig_ohne_behaelter', S, [S], L('Was ins Meer lief', 'What ran into the sea'), L('Ohne Gefäß ist ein Teil von Ismays Rest zurück ins Meer gelaufen, bevor du ihn halten konntest. Was bleibt, reicht. Aber es ist weniger, als sie war.', 'Without a vessel, part of Ismay\'s remnant ran back into the sea before you could hold it. What remains is enough. But it is less than she was.'), [vflag('behaelter')]),
    ep('koenig_riss', S, [S, vflag('starling')], L('Der Riss', 'The crack'), L('Starlings Rest hat einen Riss, seit du ihn geöffnet hast. Manchmal leuchtet es darin, kalt, wie in seiner Sternwarte. Je ferner ein Rest deinem eigenen Pfad ist, desto eher bricht das Ritual. Ein Riss macht es nicht leichter.', 'Starling\'s remnant has had a crack since you opened it. Sometimes something glows inside it, cold, as in his observatory. The farther a remnant lies from your own path, the likelier the ritual breaks. A crack does not make it easier.')),
    ep('koenig_wracks', S, [S, vflag('wracks')], L('Namen am Bug', 'Names on the bow'), L('Die Wracks tragen ihre Namen wieder. Dessa Orren schenkt im Kielraum jedem einen aus, der einen davon vorlesen kann.', 'The wrecks bear their names again. In the keel room Dessa Orren pours a drink for anyone who can read one of them aloud.')),
    ep('koenig_koop', S, [S, 'koop_aktiv'], L('Zwei Hände', 'Two hands'), L('Ihr habt sie zu zweit gestellt, wie sie euch allein gegenüberstand. Ein Rest, zwei, die ihn tragen wollen. Darüber werdet ihr noch reden müssen.', 'The two of you faced her together, as she faced you alone. One remnant, two who want to carry it. You will have to talk about that.')),
  );
  const W = ENDE_WUERDIG;
  out.push(
    ep('wuerdig_wasser', W, [W], L('Ihr Name im Wasser', 'Her name in the water'), L('Bei Ebbe steht ein Name im Schlick vor dem alten Leuchtfeuer. Die Flut nimmt ihn mit, die Ebbe bringt ihn zurück. Niemand wischt ihn weg.', 'At low tide a name stands in the mud before the old lighthouse. The flood takes it, the ebb brings it back. Nobody wipes it away.')),
    ep('wuerdig_tam', W, [W], L('Tam Verrin', 'Tam Verrin'), L('Tam fragt nicht, was am Leuchtfeuer geschah. Sie hat dich gesehen, als du zurückkamst, nass bis zum Hals und ohne eine einzige Abwehrwunde. Das reichte ihr als Antwort.', 'Tam does not ask what happened at the lighthouse. She saw you come back, wet to the neck and without a single defensive wound. That was answer enough for her.')),
    ep('wuerdig_osric', W, [W], L('Osric Dale', 'Osric Dale'), L('Osric trägt ihren vollständigen Titel ins Kirchenbuch ein, alle fünf Zeilen, und darunter: freiwillig.', 'Osric enters her full title in the church register, all five lines, and beneath it: by her own will.')),
    ep('wuerdig_nell', W, [W], L('Nell Quarrie', 'Nell Quarrie'), L('Nell sagt, die Frau mit der Krone habe ihr am letzten Abend den Namen zurückgegeben, ganz, ohne Lücken. „Sie hat gesagt, sie weiß noch nicht, was sie am Leuchtfeuer tut“, sagt Nell. „Aber vorher wollte sie niemandem mehr etwas schulden.“', 'Nell says the woman with the crown gave her back her name on the last evening, whole, without gaps. “She said she did not know yet what she would do at the lighthouse,” says Nell. “But she did not want to owe anyone anything before that.”')),
    ep('wuerdig_reste', W, [W], L('Zwei Reste', 'Two remnants'), L('Ismays Rest liegt nicht neben Starlings Rest in deinem Gepäck. Du trägst ihn für sich, in der Innentasche. Der dritte fehlt, und das Ritual auch. Unter dem Fels, hat sie gesagt. Nicht allein.', 'Ismay\'s remnant does not lie beside Starling\'s in your pack. You carry it separately, in an inside pocket. The third is missing, and so is the ritual. Beneath the rock, she said. Not alone.')),
    ep('wuerdig_koop', W, [W, 'koop_aktiv'], L('Zwei Hände', 'Two hands'), L('Ihr habt beide die Hände unten gelassen, die ganze Zeit. Ihr habt nie darüber gesprochen, ob ihr euch abgesprochen hattet.', 'You both kept your hands down, the whole time. You never talked about whether you had agreed on it.')),
  );
  const I = ENDE_ISMAY;
  out.push(
    ep('ismay_krone', I, [I], L('Die Krone', 'The crown'), L('Über Varrowmouth hängt keine Krone mehr. Die Fischer sagen, sie sei bei Ebbe nach Norden gezogen, dorthin, wo die Gleise in die Wolken führen.', 'No crown hangs over Varrowmouth any more. The fishers say it drifted north at low tide, to where the rails lead into the clouds.')),
    ep('ismay_tam', I, [I], L('Tam Verrin', 'Tam Verrin'), L('Tam hat dich aus dem Wasser gezogen und sagt nichts darüber. Sie zeichnet die Küste neu, und auf die Karte setzt sie ein kleines Zeichen am alten Leuchtfeuer, ohne Erklärung.', 'Tam pulled you out of the water and says nothing about it. She draws the coast anew, and on the chart she puts a small mark at the old lighthouse, without explanation.')),
    ep('ismay_du', I, [I], L('Was bleibt', 'What remains'), L('Du bist noch da. Deine Sequenz steht noch auf dem Papier, aber was sie schwer gemacht hat, fehlt. Nachts träumst du von einem Thron, auf dem eine kleine Frau sitzt und nicht friert.', 'You are still here. Your sequence still stands on paper, but what made it heavy is missing. At night you dream of a throne where a small woman sits and does not freeze.')),
    ep('ismay_register', I, [I], L('Das Register', 'The register'), L('Das Hafenregister ist geschlossen, und niemand traut sich, es wieder aufzuschlagen. Auf der letzten Seite steht ein Name, der nicht mehr in der Stadt wohnt.', 'The harbour register is closed, and nobody dares to open it again. On the last page stands a name that no longer lives in the town.')),
    ep('ismay_osric', I, [I], L('Osric Dale', 'Osric Dale'), L('Osric läutet die Glocke nicht mehr. Er sagt, er habe vierzig Jahre lang einen Namen verschwiegen, damit genau das nicht geschieht. Dann sagt er nichts mehr.', 'Osric no longer rings the bell. He says he kept a name silent for forty years so that exactly this would not happen. Then he says nothing more.')),
    ep('ismay_nell', I, [I], L('Nell Quarrie', 'Nell Quarrie'), L('Nell sitzt jeden Abend am Oststeg und sieht nach Norden. Sie sagt, die Frau mit der Krone habe ihr zum Abschied den Namen zurückgegeben, ganz, ohne Lücken.', 'Every evening Nell sits on the East Pier and looks north. She says the woman with the crown gave her back her name when she left, whole, without gaps.')),
    ep('ismay_rat', I, [I], L('Der Pegelrat', 'The Tide Council'), L('Die sieben Ämter haben ihre Vollmachten verloren, ohne sie zurückzubekommen. Der Pegelrat tagt trotzdem, aus Gewohnheit, und vertagt sich jedes Mal.', 'The seven offices lost their authority without getting it back. The Tide Council meets anyway, out of habit, and adjourns every time.')),
    ep('ismay_wrackfeld', I, [I], L('Das Wrackfeld', 'The Wreck Field'), L('Bei Ebbe liegt das Wrackfeld still. Ein Rumpf ist leer, der, in dem einmal eine Krone lag. Die Wrackgänger machen einen Bogen darum.', 'At low tide the wreck field lies still. One hull is empty, the one that once held a crown. The wreck walkers give it a wide berth.')),
    ep('ismay_kielraum', I, [I], L('Der Kielraum', 'The Keel Room'), L('Dessa Orren schenkt dir im Kielraum ein, ohne dass du fragst, und rechnet es nicht ab. „Gegen eine Königin verliert man nicht“, sagt sie. „Man kommt nur nicht mit.“', 'In the keel room Dessa Orren pours you a drink without being asked and does not put it on your tab. “You don\'t lose against a queen,” she says. “You just don\'t get to come along.”')),
    ep('ismay_koop', I, [I, 'koop_aktiv'], L('Zwei Hände', 'Two hands'), L('Ihr seid beide gefallen. Sie hat sich verbeugt, bevor sie ging, vor jedem von euch einzeln.', 'You both fell. She bowed before she left, to each of you in turn.')),
  );
  return out;
}

export const REST_ISMAY = {
  rest_koenig_ismay: { name: L('Ismays Rest', 'Ismay\'s Remnant'), kind: 'key', weight: 1,
    desc: L('Der Rest eines Erzengels, kalt und schwer wie eine Flut, die stillsteht. Eine der drei Hauptzutaten für Sequenz 0. Reste fremder Pfade tragen auch, aber je ferner ihr Pfad deinem ist, desto eher bricht das Ritual.',
      'The remnant of an Archangel, cold and heavy like a tide standing still. One of the three main ingredients for Sequence 0. Remnants of other paths will bear it too, but the farther their path from yours, the likelier the ritual breaks.') },
};

// ---------------------------------------------------------------------------------------------------------------------

/**
 * Codex-Gesamtprüfung 12.12. (Nr. 6), Seb 14.12.: Nach „Würdig“ steht Nell am alten Leuchtfeuer. Kein erzwungenes Gespräch:
 * Wer sie anspricht, hört ihre Antwort aus Akt V gegen Ismays Urteil. Vor allem nach ihrem Nein soll der Widerspruch stehen bleiben.
 */
const NELL_WUERDIG = 'k6_nell_wuerdig';
const NELL_W_START = {
  nein: L('Nell sitzt auf der untersten Stufe des alten Leuchtfeuers, wo das Wasser wieder kommt und geht. Sie sieht auf deine Hände, nicht in dein Gesicht.\n\n„Ich hab Nein gesagt, und du hast trotzdem gelesen“, sagt sie. „Und jetzt nennt sie dich würdig.“ Sie zählt die Stufen bis zum Wasser, laut, bis sieben. „Beides stimmt. Das gefällt mir nicht.“',
    'Nell sits on the lowest step of the old lighthouse, where the water comes and goes again. She looks at your hands, not at your face.\n\n“I said no, and you read anyway,” she says. “And now she calls you worthy.” She counts the steps down to the water, out loud, up to seven. “Both are true. I do not like that.”'),
  ja: L('Nell sitzt auf der untersten Stufe des alten Leuchtfeuers, wo das Wasser wieder kommt und geht. Sie hält ihre Mütze mit beiden Händen.\n\n„Ich hab jeden Namen mitgelesen“, sagt sie. „Auch ihren. Jetzt hat sie ihn selbst ins Wasser gerufen.“ Sie nickt, als hätte sie etwas nachgezählt. „Das war ihrer. Den durfte sie.“',
    'Nell sits on the lowest step of the old lighthouse, where the water comes and goes again. She holds her cap in both hands.\n\n“I read along with every name,” she says. “Hers too. Now she called it into the water herself.” She nods, as if she had counted something again. “That one was hers. She was allowed to.”'),
  ohne: L('Nell sitzt auf der untersten Stufe des alten Leuchtfeuers, wo das Wasser wieder kommt und geht. Sie sieht auf deine Hände.\n\n„Am Pult hat mich keiner gefragt“, sagt sie. „Sie hat dich gefragt, ob du dich wehrst, und du hast Nein gesagt. Mit den Händen.“ Sie zieht die Mütze tiefer. „Nächstes Mal fragst du mich auch.“',
    'Nell sits on the lowest step of the old lighthouse, where the water comes and goes again. She looks at your hands.\n\n“At the lectern nobody asked me,” she says. “She asked you whether you would defend yourself, and you said no. With your hands.” She pulls her cap lower. “Next time you ask me too.”'),
};
const NELL_W_BASIS = L('Nell sitzt auf der untersten Stufe des alten Leuchtfeuers, wo das Wasser wieder kommt und geht. „Sie hat dich würdig genannt“, sagt sie. „Ich weiß noch nicht, was das heißt.“',
  'Nell sits on the lowest step of the old lighthouse, where the water comes and goes again. “She called you worthy,” she says. “I do not know yet what that means.”');
function nellWuerdigDialog() {
  return {
    start: 'k6_nw_start',
    nodes: {
      k6_nw_start: {
        text: NELL_W_BASIS,
        texte: Object.entries(NELL_W_START).map(([k, text]) => ({ requires_flags: [LESEN[k]], frueher: false, text })), // Codex OB L7: nur beim ersten Gespräch
        text_wieder: L('Nell sitzt noch auf der Stufe und zählt die Wellen. Sie sieht kurz auf, dann wieder aufs Wasser.', 'Nell is still sitting on the step, counting the waves. She looks up briefly, then back at the water.'),
        choices: [
          { text: L('„Ich weiß.“', '“I know.”'), next: 'k6_nw_weiss', requires_flags: [LESEN.nein] },
          { text: L('Dich neben sie setzen.', 'Sit down beside her.'), next: 'k6_nw_sitzen' },
          { text: L('Sie in Ruhe lassen.', 'Leave her be.') },
        ],
      },
      k6_nw_weiss: {
        text: L('„Gut“, sagt Nell. „Dann musst du es dir nicht von mir merken.“ Sie steht auf, klopft sich den Schlick vom Rock und geht nicht weg.',
          '“Good,” says Nell. “Then you do not have to remember it from me.” She gets up, brushes the mud off her skirt and does not walk away.'),
        choices: [{ text: L('Für jetzt genug.', 'Enough for now.') }],
      },
      k6_nw_sitzen: {
        text: L('Du setzt dich eine Stufe über sie. Eine Weile sagt keiner etwas. Unten im Schlick steht ein Name, und die Flut nimmt ihn mit.',
          'You sit down one step above her. For a while nobody says anything. Down in the mud a name stands written, and the tide takes it away.'),
        choices: [{ text: L('Für jetzt genug.', 'Enough for now.') }],
      },
    },
  };
}

/** In buildContent nach dem Varrowmouth-Paket und seinen Einwohnern. */
const T_VORLESEN = L('Die Schlusszeile vorlesen', 'Read the closing line aloud');
const FLUT_GERAEUMT = L('Die Leiter endet im Wasser. Unten treiben Kisten durch die leeren Gassen, auf den Dächern sitzen nur Möwen. Bei Ebbe geht es wieder hinab.',
  'The ladder ends in the water. Below, crates drift through the empty lanes; only gulls sit on the roofs. At low tide the way leads down again.');
const FLUT_TOT = L('Die Leiter endet im Wasser. Unten treiben Kisten durch die Gassen. Auf den Dächern sitzt niemand mehr. Bei Ebbe geht es wieder hinab.',
  'The ladder ends in the water. Below, crates drift through the lanes. Nobody sits on the roofs any more. At low tide the way leads down again.');
const T_TAGE = L('Die drei Tage', 'The three days');
const T_TAGE_P = L('Die drei Tage planen', 'Plan the three days');
const T_DUELL = L('Das alte Leuchtfeuer', 'The old lighthouse');
const T_DUELL_P = L('Ismay am alten Leuchtfeuer', 'Ismay at the old lighthouse');

/** Tam am Steg: Begrüßung je Ende (ihre Sätze vom Lagerfeuer) und während der drei Tage. */
const TAM_GRUSS = [
  [[ENDE_SIEG], L('Tam hat eine Seekarte über den Pfahl gelegt. „Du hast nach einem Fels gefragt. Ich kenne die Küste. Wenn du gehst, zeichne ich dir den Weg. Aber du gehst nicht allein.“',
    'Tam has spread a sea chart over the post. “You asked about a rock. I know the coast. When you go, I will draw you the way. But you are not going alone.”')],
  [[ENDE_ISMAY], L('Tam flickt ein Netz und sieht nicht auf. „Ich hab dich aus dem Wasser gezogen. Das mach ich nur einmal pro Mensch. Merk dir das.“',
    'Tam is mending a net and does not look up. “I pulled you out of the water. I only do that once per person. Remember that.”')],
  [[ENDE_WUERDIG], L('Tam stellt einen zweiten Becher auf den Pfahl. „Du bist zurückgekommen ohne eine einzige Abwehrwunde. Ich frag nicht. Ich koch nur Tee.“',
    'Tam sets a second mug on the post. “You came back without a single defensive wound. I am not asking. I am just making tea.”')],
  [[ENTHUELLT, TAGE[2]], L('Tam sieht zum alten Leuchtfeuer hinüber. „Draußen am Leuchtfeuer steht das Wasser still. Hier unten kommt und geht es weiter, als wüsste es nichts davon. Sie wartet auf dich.“', 'Tam looks across at the old lighthouse. “Out at the lighthouse the water stands still. Down here it keeps coming and going as if it knew nothing. She is waiting for you.”')],
  [[ENTHUELLT], L('Tam sieht zum alten Leuchtfeuer hinüber. „Drei Tage. Die Kammer ist offen. Verschlaf sie nicht.“', 'Tam looks across at the old lighthouse. “Three days. The chamber is open. Do not sleep through them.”')],
];
const TAM_KOJE = [L('Was wird aus der Koje?', 'What about the berth?'),
  L('„Die Koje gehört dir auch dann noch, wenn du weiterziehst. Ein Lotse hält immer einen Platz frei.“', '“The berth stays yours, even if you move on. A pilot always keeps a place free.”')];

export function applyVmFinale(content) {
  const keller = content.maps.vm_registerkeller;
  const bank = content.maps.vm_leuchtbank;
  const steg = content.maps.vm_stegviertel;
  if (!keller || !bank || !steg || !content.encounters.pegelherrin_register) return;
  content.dialogues.k6_ende = VORLESEN;
  const station = keller.interactables.find((i) => i.id === 'k6_ende_station');
  if (station) station.prompt = T_VORLESEN;
  // Nach dem Vorlesen ist Harrow nicht mehr im Keller
  const harrow = keller.npcs.find((n) => n.id === 'vmn_pegelherrin');
  if (harrow) harrow.visible_if = { ...harrow.visible_if, hide_if_flags: [...(harrow.visible_if?.hide_if_flags ?? []), ENTHUELLT] };

  // Codex OB S5: Nach dem Vorlesen bot das Pult nur „Noch nicht.“, und die beiden Harrow-Szenen im Keller liefen noch einmal
  // (mit einer Harrow, die längst fort ist). Alle drei Stationen sind danach weg.
  for (const id of ['k6_ende_station', 'k6_szene_erster_widerstand_station', 'k6_szene_stille_zeile_station']) {
    const i = keller.interactables.find((x) => x.id === id);
    if (i) i.visible_if = { ...i.visible_if, hide_if_flags: [...new Set([...(i.visible_if?.hide_if_flags ?? []), ENTHUELLT])] };
  }
  // Codex OB S4: Nells Ja oder Nein gilt ab dem Vorlesen; danach fragt man sie nicht mehr um (sonst galten beide zugleich)
  for (const d of Object.values(content.dialogues)) for (const n of Object.values(d?.nodes ?? {})) for (const c of n.choices ?? [])
    if (c.next === 'k6_nell_folgen' || c.next === 'k6_nell_nein' || c.next === 'k6_nell_ja') c.hide_if_flags = [...new Set([...(c.hide_if_flags ?? []), ENTHUELLT])];

  // Tam kennt das Ende: eigene Begrüßung, und die Vorbereitungen aus der Akte sind nach dem Vorlesen vorbei
  // (Tams Knoten stehen im Akten-Dialog und im Figuren-Dialog; den Startknoten teilen sich beide.)
  const gepatcht = new Set();
  for (const d of Object.values(content.dialogues)) {
    const st = d?.nodes?.k6_tam_start;
    if (!st) continue;
    d.nodes.k6_tam_koje = { text: TAM_KOJE[1], choices: [{ text: L('Für jetzt genug.', 'Enough for now.') }] };
    if (gepatcht.has(st)) continue;
    gepatcht.add(st);
    st.texte = [...TAM_GRUSS.map(([requires_flags, text]) => ({ requires_flags, text })), ...(st.texte ?? [])];
    st.choices = st.choices.map((c) => (['k6_tam_finale', 'k6_tam_raeumung'].includes(c.next) ? { ...c, hide_if_flags: [...(c.hide_if_flags ?? []), ...GELESEN] } : c));
    st.choices.splice(st.choices.length - 1, 0, { text: TAM_KOJE[0], next: 'k6_tam_koje', requires_flags: ['k6_done'] });
  }

  // Nach den drei neuen Enden hatten die Einwohner keinen Gesprächseinstieg mehr: Ihre Alltagszeilen enden mit k6_done,
  // ihre Schlusszeilen kennen nur die vier alten Enden. Sie reden wieder wie im Alltag, Tam beginnt bei ihrer Begrüßung.
  const neuesEnde = { requires_n_flags: { n: 1, of: [ENDE_SIEG, ENDE_ISMAY, ENDE_WUERDIG] } };
  for (const [id, d] of Object.entries(content.dialogues)) {
    if (!id.startsWith('vmn_') || !Array.isArray(d.start)) continue;
    const alltag = d.start.filter((e) => e.hide_if_flags?.includes('k6_done'));
    if (!alltag.length) continue;
    const danach = alltag.map((e) => ({ ...e, hide_if_flags: e.hide_if_flags.filter((f) => f !== 'k6_done'), ...neuesEnde }));
    d.start = [...(d.nodes.k6_tam_start ? [{ node: 'k6_tam_start', ...neuesEnde }] : []), ...d.start, ...danach, { node: alltag[0].node, ...neuesEnde }];
  }

  // Codex OB S6: Nach der Räumung („wer bleiben will, bekommt ein Bett in der Oberstraße“) stehen Nell und ihre Mutter nicht
  // mehr in den Schlickgassen, sondern in der Oberstraße. Nach „Würdig“ steht Nell nur noch an der Leuchtbank.
  const schlick = content.maps.vm_schlickgassen;
  const ober = content.maps.vm_oberstrasse;
  if (schlick && ober) {
    for (const n of schlick.npcs.filter((x) => ['vmn_mutter', 'vmn_nell_quarrie'].includes(x.id))) {
      const nell = n.id === 'vmn_nell_quarrie';
      const weg = [vflag('raeumen'), ...(nell ? [ENDE_WUERDIG] : [])];
      const req = n.visible_if?.requires_flags ?? [];
      n.visible_if = { ...n.visible_if, hide_if_flags: [...new Set([...(n.visible_if?.hide_if_flags ?? []), ...weg])] };
      const tile = freieKachel(ober, { seed: `k6_raeumung_${n.id}`, minDist: 6 });
      if (tile) ober.npcs.push({ ...n, tile, visible_if: { requires_flags: [...new Set([...req, vflag('raeumen')])], ...(nell ? { hide_if_flags: [ENDE_WUERDIG] } : {}) } });
    }
  }

  // Codex OE NL7: Der Schlussklang fällt beim letzten Namen (k6_vorlesen_2); danach erzählt das Glockenseil nicht mehr, er stehe aus
  for (const m of Object.values(content.maps)) for (const i of m.interactables ?? []) {
    if (i.id !== 'k6_szene_glockenseil_station') continue;
    i.visible_if = { ...i.visible_if, hide_if_flags: [...new Set([...(i.visible_if?.hide_if_flags ?? []), ...Object.values(LESEN)])] };
  }

  // Codex OE S6: Nach der Räumung wohnt Nell in der Oberstraße; die Szene am Küchenfenster der Schlickgassen gibt es dann nicht mehr
  for (const m of Object.values(content.maps)) for (const i of m.interactables ?? []) {
    if (i.dialogue !== 'k6_szene_portion') continue;
    i.visible_if = { ...i.visible_if, hide_if_flags: [...new Set([...(i.visible_if?.hide_if_flags ?? []), vflag('raeumen')])] };
  }

  // Die Flut-Leiter erzählt nach der Räumung nicht mehr von Leuten auf den Dächern
  for (const m of Object.values(content.maps)) for (const i of [...(m.interactables ?? [])]) {
    if (!i.id?.endsWith('_flut') || !i.text?.includes('auf den Dächern')) continue;
    i.visible_if = { ...i.visible_if, hide_if_flags: [...new Set([...(i.visible_if?.hide_if_flags ?? []), vflag('raeumen')])] };
    m.interactables.push({ ...i, id: `${i.id}_geraeumt`, visible_if: { requires_flags: [...(i.visible_if?.requires_flags ?? []), vflag('raeumen')], hide_if_flags: ['gezeit_ebbe'] },
      text: FLUT_GERAEUMT });
  }

  // Seb 19.12. (Codex OE NS102): Nach dem schlechten Ausgang ohne Räumung und Rettung sind Nell, ihre Mutter und Nim tot und weg,
  // auch Nell an der Leuchtbank („Würdig“), die Szene am Küchenfenster, und auf den Dächern sitzt niemand mehr
  const ausblenden = (o) => { o.visible_if = { ...o.visible_if, hide_if_flags: [...new Set([...(o.visible_if?.hide_if_flags ?? []), SCHLICK_TOT])] }; };
  for (const m of Object.values(content.maps)) {
    for (const n of m.npcs ?? []) if (['vmn_mutter', 'vmn_nell_quarrie', 'vme_schlicklaeuferin', 'nba_botschaften_geber'].includes(n.id) || n.einwohner === 'vme_schlicklaeuferin') ausblenden(n);
    for (const i of [...(m.interactables ?? [])]) {
      if (i.dialogue === 'k6_szene_portion') ausblenden(i);
      if (i.id?.endsWith('_flut') && i.text?.includes('auf den Dächern')) {
        ausblenden(i);
        m.interactables.push({ ...i, id: `${i.id}_tot`, visible_if: { requires_flags: [SCHLICK_TOT], hide_if_flags: ['gezeit_ebbe'] }, text: FLUT_TOT });
      }
    }
  }

  content.dialogues.k6_tage = tageDialog();
  const koje = steg.interactables.find((i) => i.id === 'vm_koje');
  steg.interactables.push({ id: 'k6_tage_station', kind: 'dialogue', dialogue: 'k6_tage', title: T_TAGE, prompt: T_TAGE_P, marker: true,
    tile: freieKachel(steg, { near: koje?.tile ?? steg.spawns.default, seed: 'k6_tage' }) ?? steg.spawns.default, visible_if: { requires_flags: [ENTHUELLT], hide_if_flags: ['k6_done'] } });

  content.dialogues.k6_duell = duellDialog();
  content.encounters[ISMAY] = ismayKampf(content.encounters.pegelherrin_register);
  content.loot[ISMAY] = { money: [20000, 20000], drops: [{ item: 'rest_koenig_ismay', chance: 1 }] };
  Object.assign(content.items, REST_ISMAY);
  const turm = bank.interactables.find((i) => i.id === 'k6_kampf_leuchtfeuerwaechter_station');
  bank.interactables.push({ id: 'k6_duell_station', kind: 'dialogue', dialogue: 'k6_duell', title: T_DUELL, prompt: T_DUELL_P, marker: true,
    tile: freieKachel(bank, { near: turm?.tile ?? bank.spawns.default, seed: 'k6_duell' }) ?? bank.spawns.default, visible_if: { requires_flags: [TAGE[2]], hide_if_flags: ['k6_done'] } });

  // Nach „Würdig“ (Codex-Gesamtprüfung 12.12. Nr. 6, Seb 14.12.): Nell am alten Leuchtfeuer, ansprechbar, aber ohne Zwang
  content.dialogues[NELL_WUERDIG] = nellWuerdigDialog();
  const duellPlatz = bank.interactables.find((i) => i.id === 'k6_duell_station')?.tile;
  bank.npcs = bank.npcs ?? [];
  bank.npcs.push({ id: 'vmn_nell_quarrie', dialogue: NELL_WUERDIG, facing: 'down',
    tile: freieKachel(bank, { near: duellPlatz ?? bank.spawns.default, seed: 'k6_nell_wuerdig' }) ?? bank.spawns.default,
    visible_if: { requires_flags: [ENDE_WUERDIG], hide_if_flags: [SCHLICK_TOT] } });

  // Szenenbilder (Codex FM2, 02.12.): Enthüllung, drei Tage, Treffen, Duell
  const szenen = { k6_ende: { k6_vorlesen_2: 'vm_szene_ismay_erwacht', k6_vorlesen_3: 'k7_szene_starlings_rest', k6_vorlesen_4: 'k7_szene_drei_tage' },
    k6_tage: { k6_tage_start: 'vm_szene_vorbereitung', k6_v_treffen1: 'vm_szene_ismay_treffen', k6_v_treffen2: 'vm_szene_ismay_treffen', k6_v_treffen3: 'vm_szene_ismay_letzter_abend' },
    // Treffen 3 spielt in Tams Kammer (Story-Review 03.12.): eigenes Bild aus Codex OC (Seb 16.12.)
    k6_duell: { k6_duell_gut: 'vm_szene_ismay_wartet', k6_duell_mittel: 'vm_szene_ismay_wartet', k6_duell_schlecht: 'vm_szene_ismay_wartet' } };
  for (const [d, m] of Object.entries(szenen)) for (const [n, sc] of Object.entries(m)) if (content.dialogues[d]?.nodes?.[n]) content.dialogues[d].nodes[n].scene = sc;
  content.encounters[ISMAY].scene = 'k7_szene_duell_beginn';

  // Enden: wie die übrigen Varrowmouth-Enden mit Spielende und Abspann
  for (const [id, e] of Object.entries(VM_FINALE_ENDEN)) content.endings[id] = { ...e, sets_flags: [...e.sets_flags, 'kapitel7_done', ABSPANN_OFFEN] };
  content.epiloge = [...(content.epiloge ?? []), ...epiloge()];

  // Prüfung K4–K7 (16.12.): Nach Bilanz V lief kein Auftrag mehr, der Wegweiser zeigte auf Pfiff in Dunscar und die Akte lag schon
  // im Archiv. Das Finale (Schlusszeile, drei Tage, Duell) ist jetzt ein eigener Auftrag der Akte; jedes Ende schließt ihn.
  content.quests[K7_FINALE] = {
    title: FT.titel, kind: 'main', case: 'kapitel6', verfolgen: true,
    summary: FT.text,
    steps: [
      { text: FT.s1, done: { requires_flags: [ENTHUELLT] }, target: { map: 'vm_registerkeller', id: 'k6_ende_station', label: FT.z1 } },
      { text: FT.s2, done: { requires_flags: [TAGE[2]] }, target: { map: 'vm_stegviertel', id: 'k6_tage_station', label: FT.z2 } },
      { text: FT.s3, done: { requires_flags: ['k6_done'] }, target: { map: 'vm_leuchtbank', id: 'k6_duell_station', label: FT.z3 } }, // Codex OB L12: Zielname statt „Leuchtbank · Leuchtbank“
    ],
  };
  const bilanz = content.dialogues.k6_bilanz5?.nodes?.k6_bilanz5_ja ?? Object.values(content.dialogues).find((d) => d.nodes?.k6_bilanz5_ja)?.nodes.k6_bilanz5_ja;
  if (bilanz) bilanz.start_quests = [...new Set([...(bilanz.start_quests ?? []), K7_FINALE])];
  for (const id of Object.keys(VM_FINALE_ENDEN)) content.endings[id].complete_quests = [...new Set([...(content.endings[id].complete_quests ?? []), K7_FINALE])];

}

// Alle Texte einmal bauen, damit VM_FINALE_EN schon beim Import vollständig ist (Wörterbuch-Erzeugung und Test)
tageDialog(); duellDialog(); epiloge(); ismayKampf({}); nellWuerdigDialog();
