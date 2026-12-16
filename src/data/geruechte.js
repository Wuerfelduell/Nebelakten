/**
 * Gerüchte beim Wirt (Ideensammlung, Seb 16.12.: „kleine Systeme“). Regeln in core/Geruechte.js.
 *
 * Wer bei einer Wirtin oder einem Wirt ein Getränk bezahlt, hört ein Gerücht: einmal je Versorgungstakt (30 Minuten Spielzeit)
 * und Wirt. Ein Teil kommt aus der laufenden Welt und stimmt (Kopfgeldjäger heute, benannte Gegner, Fahrende Auktion, ein Wesen,
 * das man noch nicht kennt). Der Rest ist Stadtgerede (GER_STADT): Stimmung, Aberglaube und ein paar Dinge, die schlicht falsch
 * sind (`falsch: true`, nur Gerede ohne Spielwirkung, die Wirte sagen selbst, dass sie es nicht glauben).
 * Keine Fall-Tipps: die gibt Marlowe (PR #479). Keine Spielwerte außer dem Preis des Getränks.
 *
 * Texte stehen als [deutsch, englisch]. Namen von Orten und Gegnern stehen als eigener Absatz, damit sie das vorhandene
 * Wörterbuch übersetzt. Das Wörterbuch src/i18n/en/geruechte.json erzeugt `node tools/i18n-geruechte.mjs`.
 */

/** Wirte, die Gerüchte kennen: Stadt und Preis des Getränks in Schilling. */
export const GER_WIRTE = {
  maud: { city: 'kettlegate', preis: 10 },
  grubenwirt: { city: 'kettlegate', preis: 10 },
  hesper: { city: 'wexmoor', preis: 25 },
  k3_mabel: { city: 'dunscar', preis: 60 },
  dsg_wirtin: { city: 'dunscar', preis: 60 },
  vmn_kantinenwirt: { city: 'varrowmouth', preis: 150 },
  vmn_kielwirtin: { city: 'varrowmouth', preis: 150 },
};

/** Wie oft (0–1) ein wahres Gerücht aus der laufenden Welt kommt, wenn es eines gibt. */
export const GER_WELT_ANTEIL = 0.6;

/** Feste Sätze der Oberfläche und der Weltgerüchte. */
export const GER_TEXT = {
  frage: ['Was erzählt man sich? ({0} Schilling)', 'What are people saying? ({0} shillings)'],
  nochmal: ['Was war das noch mal mit dem Gerücht?', 'What was that rumour again?'],
  kein_geld: ['Du zählst deine Münzen. Für ein Getränk reicht es nicht, und ohne Getränk redet hier niemand.', 'You count your coins. Not enough for a drink, and without a drink nobody talks here.'],
  einschenken: ['Du legst die Münzen auf den Tresen. Ein Glas wird hingeschoben, dann senkt sich die Stimme.', 'You put the coins on the counter. A glass slides over, then the voice drops.'],
  wieder: ['Ein Schulterzucken. „Hab ich doch schon gesagt.“', 'A shrug. "I told you already."'],
  leer: ['„Heute nichts Neues. Komm später wieder, dann hat sich wieder etwas herumgesprochen.“', '"Nothing new today. Come back later, something will have got around by then."'],
  kgj: ['„Heute war jemand mit einem Steckbrief hier. Hat nicht nach deinem Namen gefragt, sondern nach deinem Gesicht. Gesucht wird heute dort:“', '"Someone came in today with a wanted poster. Didn\'t ask for your name, asked for your face. Today they\'re searching here:"'],
  bn_a: ['„Nachts geht in der Gegend etwas um, das einen Namen hat. Die Leute sagen ihn nur leise:“', '"At night something walks out there that has a name. People only say it quietly:"'],
  bn_b: ['„Zuletzt gesehen hat man es hier:“', '"It was last seen here:"'],
  bst_a: ['„Wer draußen war, erzählt von etwas, das du noch nicht kennst. Die Leute nennen es so:“', '"People who have been out there talk about something you haven\'t met yet. They call it this:"'],
  bst_b: ['„Es haust dort:“', '"It lives over there:"'],
  fa_jetzt: ['„Der Wagen der Fahrenden Auktion steht gerade in der Stadt. Wer Geld hat, sollte sich beeilen. Lange bleibt er nie.“', '"The Travelling Auction\'s wagon is in town right now. If you have money, hurry. It never stays long."'],
  fa_morgen: ['„Der Wagen der Fahrenden Auktion kommt morgen wieder, sagt der Kutscher. Der lügt selten.“', '"The Travelling Auction\'s wagon is back tomorrow, says the coachman. He rarely lies."'],
  fa_bald: ['„Der Wagen der Fahrenden Auktion kommt in ein paar Tagen wieder. Spar dein Geld bis dahin.“', '"The Travelling Auction\'s wagon is back in a few days. Save your money until then."'],
};

/** Stadtgerede je Stadt: { id, t: [de, en], falsch? }. */
export const GER_STADT = {
  kettlegate: [
    { id: 'kg_laternen', t: ['„Die Laternenanzünder gehen neuerdings zu zweit. Einer zündet an, der andere zählt die Schatten. Frag mich nicht, wozu.“', '"The lamplighters go in pairs these days. One lights, the other counts the shadows. Don\'t ask me why."'] },
    { id: 'kg_kanal', t: ['„Am Kanal haben sie wieder einen Mantel rausgefischt. Ohne jemanden darin. Das ist der dritte diesen Monat.“', '"They fished another coat out of the canal. Nobody inside it. That\'s the third this month."'] },
    { id: 'kg_revier', t: ['„Das Revier zahlt Informanten jetzt besser. Nicht gut. Besser.“', '"The precinct pays informants better now. Not well. Better."'] },
    { id: 'kg_pfand', t: ['„Im Pfandhaus liegt eine Taschenuhr, die keiner auslösen will. Sie geht rückwärts, wenn man sie ansieht.“', '"There\'s a pocket watch at the pawnshop nobody wants to redeem. It runs backwards when you look at it."'] },
    { id: 'kg_nebel', t: ['„Wer im Nebel seinen Namen hört, soll nicht antworten. Sagt meine Großmutter. Die hat auch nie geantwortet und ist neunzig geworden.“', '"If you hear your name in the fog, don\'t answer. My grandmother says so. She never answered and lived to ninety."'] },
    { id: 'kg_theater', t: ['„Im Theater spielen sie ein Stück über einen Ermittler, der zu viel sieht. Am Ende sieht er gar nichts mehr. Die Leute klatschen trotzdem.“', '"The theatre has a play about an investigator who sees too much. At the end he sees nothing at all. People clap anyway."'] },
    { id: 'kg_gold', falsch: true, t: ['„Unter dem Nordtor soll ein ganzer Sack Gold liegen, sagt mein Schwager. Mein Schwager sagt aber auch, er hätte mal einen Hai im Kanal gesehen.“', '"There\'s supposed to be a whole sack of gold under the North Gate, says my brother-in-law. My brother-in-law also says he once saw a shark in the canal."'] },
    { id: 'kg_katzen', falsch: true, t: ['„Die Katzen am Hafen können angeblich lesen. Ich hab\'s probiert. Die können es nicht. Oder sie wollen nicht.“', '"The harbour cats can supposedly read. I tried it. They can\'t. Or they won\'t."'] },
  ],
  wexmoor: [
    { id: 'wx_glocken', t: ['„Im Moor läuten wieder Glocken, wo keine Kirche steht. Zähl sie nicht laut mit. Wer mitzählt, verzählt sich irgendwann, und dann zählt das Moor weiter.“', '"Bells are ringing in the moor again where no church stands. Don\'t count them aloud. Whoever counts along loses count eventually, and then the moor keeps counting."'] },
    { id: 'wx_salz', t: ['„Das Salz ist teurer geworden. Die Fischer sagen, es liegt am Wetter. Die Salzhändler sagen, es liegt an den Fischern.“', '"Salt\'s got dearer. The fishermen say it\'s the weather. The salt traders say it\'s the fishermen."'] },
    { id: 'wx_leuchtturm', t: ['„Der Leuchtturm hat letzte Nacht zweimal geblinkt, wo er nur einmal blinken soll. Der Wärter schwört, er hat geschlafen.“', '"The lighthouse blinked twice last night where it should blink once. The keeper swears he was asleep."'] },
    { id: 'wx_kahn', t: ['„Ein Kahn ist ohne Fährmann zurückgekommen. Die Ruder waren nass, das Boot war trocken. Wie soll das gehen?“', '"A punt came back without its ferryman. The oars were wet, the boat was dry. How does that work?"'] },
    { id: 'wx_masken', t: ['„In der Oberstadt tragen sie wieder Masken zum Essen. Angeblich wegen des Nebels. Ich glaube, die wollen nur nicht erkannt werden.“', '"Up in the upper town they wear masks to dinner again. Supposedly because of the fog. I think they just don\'t want to be recognised."'] },
    { id: 'wx_torf', t: ['„Die Torfstecher arbeiten nur noch bei Tag. Nachts zieht der Torf angeblich zurück, was man ihm genommen hat.“', '"The peat cutters only work by day now. At night the peat supposedly takes back what you took from it."'] },
    { id: 'wx_aal', falsch: true, t: ['„Es gibt einen Aal im Hafenbecken, der so lang ist wie die Mole. Hat noch keiner gesehen, weil er immer gerade untertaucht. Praktisch, oder?“', '"There\'s an eel in the harbour basin as long as the pier. Nobody\'s seen it, because it always dives just then. Convenient, eh?"'] },
    { id: 'wx_koenigin', falsch: true, t: ['„Die Salzkönigin vom letzten Fest soll in Wahrheit eine Meerjungfrau sein. Sie hat Füße. Ich hab nachgesehen. Leider.“', '"Last festival\'s Salt Queen is supposedly a mermaid. She has feet. I checked. Sadly."'] },
  ],
  dunscar: [
    { id: 'ds_schicht', t: ['„In der Unterschicht hört man wieder Klopfen hinter den Wänden. Die Hauer klopfen zurück. Man soll immer zurückklopfen, sonst klopft es näher.“', '"Down in the lower shift you can hear knocking behind the walls again. The hewers knock back. Always knock back, or it knocks closer."'] },
    { id: 'ds_lohn', t: ['„Die Lohntüten waren diese Woche leichter. Das Lohnbüro sagt, es ist der Kalkstaub. Der wiegt wohl was.“', '"The pay packets were lighter this week. The pay office says it\'s the lime dust. Must weigh something."'] },
    { id: 'ds_zug', t: ['„Gestern Nacht hat einer einen Zug gehört, der nicht im Fahrplan steht. Kein Licht, keine Pfeife. Nur Räder.“', '"Last night someone heard a train that isn\'t on the timetable. No light, no whistle. Just wheels."'] },
    { id: 'ds_kalk', t: ['„Wer zu lange im Kalk steht, wird weiß bis in die Knochen. Die Alten sagen das. Die Alten sind auch alle weiß. Also stimmt\'s vielleicht.“', '"Stand too long in the lime and you go white to the bone. The old folk say so. The old folk are all white too. So maybe it\'s true."'] },
    { id: 'ds_pruefhaus', t: ['„Im Prüfhaus stempeln sie jetzt auch nachts. Wer weiß, was die da prüfen, wenn keiner hinsieht.“', '"At the testing house they stamp at night now too. Who knows what they test when nobody\'s watching."'] },
    { id: 'ds_rangier', t: ['„In der Rangierwüste stehen Waggons, die gestern noch nicht da waren. Keiner hat sie gebracht. Die Weichen stehen trotzdem richtig.“', '"There are wagons in the shunting waste that weren\'t there yesterday. Nobody brought them. The points are set right all the same."'] },
    { id: 'ds_kaffee', falsch: true, t: ['„Wer drei Becher Kaffee von mir trinkt, kann im Dunkeln sehen. Behauptet zumindest der Heizer. Der hat aber auch noch nie bezahlt.“', '"Drink three cups of my coffee and you can see in the dark. The stoker claims that, anyway. Mind you, he\'s never paid."'] },
    { id: 'ds_tunnel', falsch: true, t: ['„Es gibt einen Tunnel von hier bis ans Meer. Sagen die Kinder. Die Kinder sagen auch, der Schaffner wäre ein Bär.“', '"There\'s a tunnel from here all the way to the sea. The children say so. The children also say the conductor is a bear."'] },
  ],
  varrowmouth: [
    { id: 'vm_pegel', t: ['„Der Pegel steigt, wenn jemand lügt. Deshalb steht er hier immer so hoch.“', '"The tide rises when someone lies. That\'s why it\'s always so high here."'] },
    { id: 'vm_namen', t: ['„Im Register fehlen wieder Namen. Nicht gestrichen. Einfach weg, als hätte es die Leute nie gegeben.“', '"Names are missing from the register again. Not struck out. Just gone, as if the people never existed."'] },
    { id: 'vm_wrack', t: ['„Im Wrackfeld leuchtet nachts etwas unter dem Wasser. Wer hinrudert, kommt mit nassen Ärmeln zurück und weiß nicht mehr, warum.“', '"Something glows under the water in the wreck field at night. Whoever rows out comes back with wet sleeves and no idea why."'] },
    { id: 'vm_zoll', t: ['„Der Zoll verlangt jetzt auch für Erinnerungen eine Abgabe. Wer nichts mehr weiß, zahlt nichts. Klingt fair, bis man drüber nachdenkt.“', '"Customs charges a duty on memories now. Remember nothing, pay nothing. Sounds fair until you think about it."'] },
    { id: 'vm_kohle', t: ['„Wenn der Zug Kohlen bringt, gibt es Suppe. Wenn er keine bringt, gibt es Tee und Geschichten. Heute gibt es Tee.“', '"When the train brings coal, there\'s soup. When it doesn\'t, there\'s tea and stories. Today there\'s tea."'] },
    { id: 'vm_wal', falsch: true, t: ['„Draußen vor der Leuchtbank soll ein Wal schlafen, der die ganze Stadt auf dem Rücken trägt. Wenn er aufwacht, sind wir alle nass. Prost.“', '"Out past the light bank there\'s supposedly a whale asleep, carrying the whole town on its back. When it wakes up, we\'re all wet. Cheers."'] },
  ],
};

/** Alle Texte als Wörterbuch deutsch → englisch (tools/i18n-geruechte.mjs). */
export function geruechteWoerterbuch() {
  const out = {};
  for (const [de, en] of Object.values(GER_TEXT)) out[de] = en;
  for (const liste of Object.values(GER_STADT)) for (const g of liste) out[g.t[0]] = g.t[1];
  return { ...out, ...paktWoerterbuch() };
}

/**
 * Koop-Pakt (Ideensammlung, Seb 16.12.): Zu zweit schließt man beim Wirt einen Schwur für den nächsten Elite- oder Bosskampf,
 * den beide gemeinsam bestreiten. Freiwillige Härte statt eines Buffs: gewinnt ihr ihn und haltet die Bedingung, gibt es
 * Schilling (gemeinsamer Geldbeutel, nach Stadt) und Ruhe; verliert ihr, flieht ihr oder brecht die Bedingung, steigt bei beiden die Unruhe
 * (wer noch keinen Pfad hat, verliert Nerven). Regeln in core/Geruechte.js (paktMethods).
 */
export const PAKTE = {
  keiner_weicht: {
    name: ['Keiner weicht', 'No one yields'],
    bedingung: ['Den nächsten Elite- oder Bosskampf gewinnen, ohne an Flucht auch nur zu denken.', 'Win the next elite or boss fight without so much as thinking of running.'],
    schwur: ['Ihr stoßt die Gläser an. „Wer zurückweicht, zahlt.“ Der Wirt sieht weg, als hätte er das schon zu oft gehört.', 'You clink glasses. "Whoever backs off, pays." The landlord looks away as if he has heard it too often.'],
  },
  ohne_flaschen: {
    name: ['Ohne Flaschen', 'No bottles'],
    bedingung: ['Den nächsten Elite- oder Bosskampf gewinnen, ohne einen einzigen Gegenstand zu benutzen.', 'Win the next elite or boss fight without using a single item.'],
    schwur: ['Ihr stellt eure Flaschen auf den Tresen und schiebt sie weg. „Nur wir zwei.“', 'You set your bottles on the counter and push them away. "Just the two of us."'],
  },
  seite_an_seite: {
    name: ['Seite an Seite', 'Side by side'],
    bedingung: ['Den nächsten Elite- oder Bosskampf gewinnen, ohne dass einer von euch zu Boden geht.', 'Win the next elite or boss fight without either of you going down.'],
    schwur: ['Ihr legt die Hände übereinander auf das nasse Holz. „Keiner bleibt liegen.“', 'You lay your hands on top of each other on the wet wood. "Nobody stays down."'],
  },
};

/** Belohnung in Schilling nach Stadt (der Geldbeutel ist gemeinsam), Ruhe und Strafe (Unruhe bzw. Nerven) für beide. */
export const PAKT_GELD = { kettlegate: 300, wexmoor: 800, dunscar: 2000, calderwick: 4000, briarholt: 4000, varrowmouth: 6000 };
export const PAKT_RUHE = 20;
export const PAKT_STRAFE = 25;

export const PAKT_TEXT = {
  frage: ['Einen Pakt schließen …', 'Make a pact …'],
  aktiv: ['Euer Pakt …', 'Your pact …'],
  titel: ['Einen Pakt schließen', 'Make a pact'],
  erklaerung: ['Ein Schwur für den nächsten Elite- oder Bosskampf, den ihr zu zweit bestreitet. Haltet ihr ihn, gibt es Schilling und für beide etwas Ruhe. Brecht ihr ihn, verliert ihr oder flieht ihr, werden die Stimmen bei euch beiden lauter.', 'An oath for the next elite or boss fight you take on together. Keep it, and you get shillings and some calm for both. Break it, lose or run, and the voices grow louder for both of you.'],
  zurueck: ['Doch nicht', 'Never mind'],
  steht: ['Euer Pakt steht noch:', 'Your pact still stands:'],
  gehalten: ['Pakt gehalten. Ihr seht euch kurz an und nickt. Ihr bekommt {0} Schilling, und die Stimmen werden leiser.', 'Pact kept. You glance at each other and nod. You get {0} shillings, and the voices grow quieter.'],
  gebrochen: ['Pakt gebrochen. Der Schwur hängt noch zwischen euch, schwer wie nasse Wolle. Die Stimmen werden bei euch beiden lauter.', 'Pact broken. The oath still hangs between you, heavy as wet wool. The voices grow louder for both of you.'],
};

/** Wörterbuch des Pakts (tools/i18n-geruechte.mjs schreibt beides in eine Datei). */
export function paktWoerterbuch() {
  const out = {};
  for (const p of Object.values(PAKTE)) for (const k of ['name', 'bedingung', 'schwur']) out[p[k][0]] = p[k][1];
  for (const [de, en] of Object.values(PAKT_TEXT)) out[de] = en;
  return out;
}
