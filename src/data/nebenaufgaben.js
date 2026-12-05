// Nebenaufgaben in Kettlegate, Wexmoor, Dunscar, Calderwick, Briarholt und Varrowmouth (Seb 2026-11-29: Verdauung bleibt langsam, dafür mehr Inhalt).
// Je vier kleine, freiwillige Aufgaben pro Stadt: Begegnungen mit Beyondern, Funde in den Gefahrengebieten,
// Liefergesuche. Alles offen ab Ankunft (keine Freischaltung über Quests): Ziel-Gegner stehen von Anfang an im
// Gebiet, Funde liegen offen herum, und wer schon erledigt hat, worum man ihn bittet, bekommt den Lohn sofort.
// Lohn: Geld, Zutaten und feste Verdauung (`digest_pct`, gilt für beide Spieler). Wer die Aufgabe nach seinem Pfad
// löst (Pfadhandlung, je Aufgabe zwei Nachbarpaare), bekommt mehr Verdauung und Pfad-Zutaten obendrauf.
// Alle Texte zweisprachig: t(de, en) sammelt das Wörterbuch (src/i18n/en/nebenaufgaben.json, Test prüft Gleichheit).

import { LATE_DMG_MULT } from '../core/Combat.js';
import { ZIEL_HAERTE } from './dunscarAnschlag.js';
import { freieKachel } from './calderwickStory.js';
import { machBeyonder, wilderPfad, WILDE_SEQ, WILDE_REST_CHANCE } from './gegnerBeyonder.js';

const DICT = {};
/** Deutscher Text fürs Spiel, englischer fürs Wörterbuch. */
const t = (de, en) => { DICT[de] = en; return de; };

/** Nachbarpaare (dnd-nachbarpfade): eine Pfadhandlung gilt für beide Pfade eines Paares. */
export const PAARE = {
  licht: ['laterne', 'schluessel'],
  stimme: ['echo', 'maske'],
  faden: ['faden', 'sq_uhr'],
  last: ['sq_waage', 'eisen'],
  sud: ['kessel', 'sq_moor'],
};

/** Nebenzutaten der Seq-4-Tränke je Pfad (Dunscar-Pfadlohn: je 2 Stück). */
export const PFAD_ZUTATEN_4 = {
  laterne: ['gluehwurmasche', 'leuchtmoos'], faden: ['spinnenseide', 'eulenfeder'], maske: ['wachsbluete', 'mondmohn'],
  echo: ['grabmoos', 'glockenstaub'], kessel: ['bitterwurz', 'kroetenschleim'], eisen: ['eisenkraut', 'ochsenblut'],
  schluessel: ['kraehenfeder', 'schattenpilz'], sq_waage: ['sq_zutat_waage_9', 'sq_zutat_waage_8'],
  sq_moor: ['sq_zutat_moor_9', 'sq_zutat_moor_8'], sq_uhr: ['sq_zutat_uhr_9', 'sq_zutat_uhr_8'],
};

/** Stadtdaten: Ankunftsflag, Kapitel, Journal-Fall, Pfadlohn. */
const STADT = {
  wx: { flag: 'k2_arrived', chapter: 2, fall: 'kapitel2', pfadItems: () => ({ nebelherz: 1, nebeltau: 1 }) },
  ds: { flag: 'k3_arrived', chapter: 3, fall: 'kapitel3', pfadItems: (pid) => Object.fromEntries((PFAD_ZUTATEN_4[pid] ?? []).map((i) => [i, 2])) },
  // Kettlegate: offen nach Marlowes Einweisung; Pfadlohn = Hauptzutat Seq 8 beider Paar-Pfade (Gefahrengebiete öffnen sich mit den Fällen)
  kg: { flag: 'briefed_01', chapter: 1, fall: 'side', pfadItems: (pid) => (PFAD_ZUTATEN_4[pid] ? { [PFAD_ZUTATEN_4[pid][1]]: 1 } : {}) },
  // Briarholt: offen ab Ankunft (Frost am Kutschenhof); Pfadlohn = Beigaben des Seq-3-Tranks; jede Karte hat eine warme Zwillingskarte
  bh: { flag: 'k5_arrived', chapter: 5, fall: 'kapitel5', pfadItems: () => ({ nebeltau: 2, geisteressenz: 3, silberstaub: 3 }), zwilling: '__warm' },
  // Varrowmouth (Kapitel 7, interne Flags k6_*): offen ab Ankunft; Geber sind die Einwohner der Stadt, Ziele die Elite-Spielart
  // der Gezeiten-Gegner (unverändert, nur benannt), Funde teils nur bei Ebbe. Pfadlohn wie Briarholt, eine Stufe mehr.
  vm: { flag: 'k6_arrived', chapter: 7, fall: 'kapitel6', pfadItems: () => ({ nebeltau: 3, geisteressenz: 4, silberstaub: 4 }) },
  // Calderwick (Kapitel 4): offen ab Ankunft; Ziele wie in Varrowmouth die Elite-Spielart der Gefahrengebiet-Gegner (Werte unverändert,
  // nur benannt), Pfadlohn = Beigaben des Seq-3-Tranks, eine Stufe unter Briarholt.
  cw: { flag: 'k4_arrived', chapter: 4, fall: 'kapitel4_aufstieg', pfadItems: () => ({ nebeltau: 1, geisteressenz: 2, silberstaub: 2 }) },
};

/** Härte der Wexmoorer Ziele gegenüber dem Grundgegner (Wexmoor-Zonen skalieren danach noch selbst). */
export const WX_ZIEL = { hp: 2.2, dmg: 1.6 };
/** Härte der Kettlegater Ziele (Kapitel 1, etwa wie die benannten Eliten der Gefahrengebiete). */
export const KG_ZIEL = { hp: 1.8, dmg: 1.3 };

const P = (coat, hat, scarf, skin = '#d8b494', hair = '#5a4030', legs = '#2a2622') => ({ coat, hat, scarf, skin, hair, legs });

export const AUFGABEN = [
  // --- Wexmoor -----------------------------------------------------------------------------------------------
  {
    id: 'schreiber', stadt: 'wx', karte: 'wx_vergessmoor',
    geber: { art: 'npc', sheet: 'fest_salzsegen_gast_2_walk', name: t('Fadenschreiber Ivo Brenn', 'Thread-Scribe Ivo Brenn'), rolle: t('Verwundeter Beyonder im Vergessmoor', 'Wounded Beyonder in the Forgetting Moor'),
      palette: P('#4a5a4a', '#2a3028', '#b0a070') },
    titel: t('Der Schreiber im Schilf', 'The Scribe in the Reeds'),
    kurz: t('Ein verwundeter Beyonder liegt im Schilf des Vergessmoors. Ein Weißlicht, größer als die anderen, frisst ihm jede Nacht ein Stück Erinnerung.',
      'A wounded Beyonder lies in the reeds of the Forgetting Moor. A white light, bigger than the others, eats a piece of his memory every night.'),
    anfang: t('Ein Mann sitzt im nassen Schilf, ein Notizbuch auf den Knien, und schreibt seinen eigenen Namen immer wieder auf. „Brenn. Ivo Brenn. Ich muss es aufschreiben, sonst nimmt es mir das Licht. Da draußen schwebt eins, größer als die anderen. Jede Nacht kommt es näher und frisst eine Seite.“',
      'A man sits in the wet reeds, a notebook on his knees, writing his own name over and over. "Brenn. Ivo Brenn. I have to write it down or the light takes it. There\'s one out there, bigger than the others. Every night it comes closer and eats a page."'),
    annehmen: t('Ich kümmere mich um das Licht.', 'I\'ll deal with the light.'),
    annahme: t('„Es heißt hier Schilflicht. Es schwebt über dem tiefen Wasser. Wenn du es triffst, schreib dir vorher deinen Namen auf die Hand.“',
      '"They call it the Reed Light here. It floats over the deep water. If you go after it, write your name on your hand first."'),
    ziel: { base: 'weisslicht', name: t('Das Schilflicht', 'The Reed Light'),
      intro: t('Das Schilflicht hängt über dem Wasser wie ein zweiter Mond. Für einen Moment weißt du nicht mehr, warum du hier bist.', 'The Reed Light hangs over the water like a second moon. For a moment you forget why you came.'),
      sieg: t('Das Schilflicht zerplatzt in tausend Funken. Irgendwo im Schilf lacht Ivo Brenn erleichtert auf.', 'The Reed Light bursts into a thousand sparks. Somewhere in the reeds Ivo Brenn laughs with relief.') },
    abschluss: { wahl: t('Das Schilflicht ist erloschen.', 'The Reed Light is out.'),
      text: t('Ivo Brenn blättert durch sein Notizbuch, und die Seiten bleiben voll. „Ich weiß noch, wer ich bin. Das ist mehr, als ich zahlen kann, aber nimm das hier.“',
        'Ivo Brenn leafs through his notebook, and the pages stay full. "I still know who I am. That\'s more than I can pay for, but take this."') },
    pfade: [
      { paar: 'faden', wahl: t('Pfadhandlung: Seine losen Erinnerungen wieder festknoten.', 'Pathway action: Knot his loose memories back in place.'),
        text: t('Du nimmst die losen Enden seines Gedächtnisses und knotest sie fest, eine Frist nach der anderen. Brenn starrt dich an. „So hat das noch keiner gemacht.“ Dein Trank in dir wird ruhiger.',
          'You take the loose ends of his memory and tie them down, one deadline after another. Brenn stares at you. "Nobody\'s ever done it like that." The potion inside you settles.') },
      { paar: 'sud', wahl: t('Pfadhandlung: Seine Wunde mit Moor und Sud schließen.', 'Pathway action: Close his wound with bog and brew.'),
        text: t('Du kochst aus Schilf und Moorwasser einen Umschlag und legst ihn auf die Wunde. Sie schließt sich, als hätte das Moor sich entschuldigt. Dein Trank in dir wird ruhiger.',
          'You brew a poultice from reeds and bog water and lay it on the wound. It closes as if the moor were apologising. The potion inside you settles.') },
    ],
    lohn: { geld: 360, items: { nebeltau: 2, geisteressenz: 1 }, digest: 1.5 },
  },
  {
    id: 'salzkiste', stadt: 'wx', karte: 'wx_salzwatt',
    geber: { art: 'fund', sprite: 'G_loot_truhe', name: t('Salzversiegelte Kiste', 'Salt-Sealed Chest'), prompt: t('Kiste untersuchen', 'Examine chest') },
    titel: t('Die salzversiegelte Kiste', 'The Salt-Sealed Chest'),
    kurz: t('Im Salzwatt steht eine Seemannskiste, rundum mit Salz verkrustet. Eine Salzwitwe wacht über sie und lässt niemanden nah heran.',
      'A sailor\'s chest stands in the Salt Flats, crusted with salt all round. A Salt Widow guards it and lets no one near.'),
    anfang: t('Eine Seemannskiste, so dick mit Salz überkrustet, dass das Schloss nur noch eine Beule ist. In den Deckel ist ein Name geschnitzt, den das Salz halb gefressen hat. Hinter dir singt es. Eine Salzwitwe treibt über das Watt und lässt die Kiste nicht aus den Augen.',
      'A sailor\'s chest, so thickly crusted with salt that the lock is only a bump. A name is carved into the lid, half eaten by salt. Behind you something sings. A Salt Widow drifts over the flats and never takes her eyes off the chest.'),
    annehmen: t('Erst die Witwe, dann die Kiste.', 'The widow first, then the chest.'),
    annahme: t('Du merkst dir die Stelle. Solange die Witwe singt, bekommst du den Deckel nicht auf.', 'You mark the spot. As long as the widow sings, the lid won\'t open.'),
    ziel: { base: 'salzgeist', name: t('Die Salzwitwe', 'The Salt Widow'),
      intro: t('Die Salzwitwe dreht sich zu dir um. Ihr Gesicht ist eine Kruste aus Salz, und darunter weint jemand.', 'The Salt Widow turns towards you. Her face is a crust of salt, and beneath it someone is weeping.'),
      sieg: t('Die Salzwitwe zerfällt zu weißem Staub. Auf dem Watt wird es still, und die Kruste auf der Kiste bekommt Risse.', 'The Salt Widow crumbles to white dust. The flats fall silent, and the crust on the chest begins to crack.') },
    abschluss: { wahl: t('Die Kiste aufbrechen.', 'Break the chest open.'),
      text: t('Das Salz bricht in Platten ab. In der Kiste liegen ein Beutel Münzen, sorgfältig gewickelte Zutaten und ein Brief an eine Frau, die schon lange nicht mehr wartet.',
        'The salt breaks off in slabs. Inside lie a purse of coins, carefully wrapped ingredients and a letter to a woman who stopped waiting long ago.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Das Schloss mit deinem Pfad öffnen, ohne die Kiste zu zerstören.', 'Pathway action: Open the lock with your pathway without breaking the chest.'),
        text: t('Du legst die Hand auf die Kruste. Licht oder Schlüssel, das Schloss erkennt dich und gibt nach. Die Kiste bleibt heil, und im Deckel findest du ein zweites Fach. Dein Trank in dir wird ruhiger.',
          'You lay your hand on the crust. Light or key, the lock recognises you and gives way. The chest stays whole, and in the lid you find a second compartment. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Die Schuld des Toten begleichen und den Brief zustellen lassen.', 'Pathway action: Settle the dead man\'s debt and have the letter delivered.'),
        text: t('Du wiegst ab, was der Tote schuldig blieb, und legst es auf die Kiste zurück, damit der Brief seinen Weg findet. Das Watt nimmt den Handel an. Dein Trank in dir wird ruhiger.',
          'You weigh what the dead man still owed and lay it back on the chest so the letter finds its way. The flats accept the bargain. The potion inside you settles.') },
    ],
    lohn: { geld: 640, items: { silberstaub: 2, geisteressenz: 2 }, digest: 1.5 },
  },
  {
    id: 'torfstecherin', stadt: 'wx', karte: 'wx_torfbrueche',
    geber: { art: 'npc', sheet: 'ds_schichtgaenger_4', name: t('Torfstecherin Wenna Sod', 'Peat Cutter Wenna Sod'), rolle: t('Torfstecherin in den Torfbrüchen', 'Peat cutter in the Peat Pits'),
      palette: P('#5a4a32', '#3a2a1a', '#8a6a3a') },
    titel: t('Asche für die Brüche', 'Ash for the Pits'),
    kurz: t('Wenna Sod sticht als Letzte noch Torf in den Brüchen. Sie braucht Torfasche, um die Stollen gegen die Leichen im Moor zu versiegeln.',
      'Wenna Sod is the last one still cutting peat in the pits. She needs peat ash to seal the tunnels against the corpses in the bog.'),
    anfang: t('Eine Frau mit Torfspaten und verbundenen Händen steht am Rand einer frischen Grube. „Sod. Ich bin die Letzte, die hier noch sticht. Die anderen sind entweder weggezogen oder liegen da unten und stehen nachts wieder auf. Mit Torfasche streiche ich die Stollen zu, dann bleiben sie drin. Bring mir vier Hände voll, und ich zahle, was ich habe.“',
      'A woman with a peat spade and bandaged hands stands at the edge of a fresh pit. "Sod. I\'m the last one cutting here. The others either moved away or lie down there and get up again at night. I seal the tunnels with peat ash, then they stay in. Bring me four handfuls and I\'ll pay what I have."'),
    annehmen: t('Vier Hände voll Torfasche. Abgemacht.', 'Four handfuls of peat ash. Deal.'),
    annahme: t('„Die Torfgänger im Vergessmoor tragen sie mit sich herum. Und die Pfahlbohrer in der Altstadt. Frag nicht, warum.“', '"The Peat Walkers in the Forgetting Moor carry it around. And the Stake Borers in the Old Town. Don\'t ask why."'),
    liefern: { items: { torfasche: 4 }, was: t('4× Torfasche', '4× Peat Ash') },
    abschluss: { wahl: t('Vier Hände voll Torfasche abgeben.', 'Hand over four handfuls of peat ash.'),
      text: t('Wenna streicht die Asche mit dem Spaten in die Stollenmünder. Von unten klopft es, dann nicht mehr. „Heute Nacht schlafe ich“, sagt sie und drückt dir ihren Lohn in die Hand.',
        'Wenna spreads the ash into the tunnel mouths with her spade. Something knocks from below, then stops. "Tonight I sleep," she says, pressing her wages into your hand.') },
    pfade: [
      { paar: 'stimme', wahl: t('Pfadhandlung: Die Stimmen in den Stollen zum Schweigen bringen.', 'Pathway action: Silence the voices in the tunnels.'),
        text: t('Du lauschst in die Stollen, nimmst das Rufen der Toten auf dich und gibst ihnen ein anderes Gesicht, eins, das schlafen will. Unten wird es still. Dein Trank in dir wird ruhiger.',
          'You listen into the tunnels, take the calling of the dead upon yourself and give them another face, one that wants to sleep. Below, it goes quiet. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Das Stützjoch über dem Hauptstollen halten, bis sie fertig ist.', 'Pathway action: Hold the support yoke over the main tunnel until she\'s done.'),
        text: t('Das alte Stützjoch knarrt. Du stemmst dich darunter und trägst die Last, Schaufel um Schaufel, bis Wenna den Stollen versiegelt hat. Dein Trank in dir wird ruhiger.',
          'The old support yoke creaks. You brace yourself beneath it and carry the weight, shovel after shovel, until Wenna has sealed the tunnel. The potion inside you settles.') },
    ],
    lohn: { geld: 300, items: { nebeltau: 2, silberstaub: 1 }, digest: 1 },
  },
  {
    id: 'ratsakte', stadt: 'wx', karte: 'wx_oberstadt',
    geber: { art: 'npc', sheet: 'fest_salzsegen_gast_4_walk', name: t('Ratsdiener a. D. Corwin Lusk', 'Retired Council Clerk Corwin Lusk'), rolle: t('Alter Ratsdiener in der Oberstadt', 'Old council clerk in the Upper Town'),
      palette: P('#3a3a4a', '#1a1a22', '#a09070', '#d8c0a0', '#c0c0c0') },
    titel: t('Die treibende Ratsakte', 'The Drifting Council Record'),
    kurz: t('Seiten aus der Ratsakte der versunkenen Altstadt treiben durch Wexmoor. Corwin Lusk, der letzte Ratsdiener, will sie wieder beisammen haben.',
      'Pages from the council record of the sunken Old Town are drifting through Wexmoor. Corwin Lusk, the last council clerk, wants them back together.'),
    anfang: t('Ein alter Mann in einem Rock mit abgewetzten Ratsknöpfen hält eine leere Mappe. „Lusk. Ich habe dem Rat gedient, bis er ertrank. Die Akte ist mit ihm untergegangen, und jetzt treiben die Seiten herum. Eine in der Altstadt, eine im Pfahldorf, eine am Bojenhafen. Bring sie mir. Was darin steht, sollte nicht im Wasser verfaulen.“',
      'An old man in a coat with worn council buttons holds an empty folder. "Lusk. I served the council until it drowned. The record went down with it, and now the pages are drifting about. One in the Old Town, one in Old Stilt Village, one at the Buoy Harbour. Bring them to me. What\'s written there shouldn\'t rot in the water."'),
    annehmen: t('Ich halte die Augen offen.', 'I\'ll keep my eyes open.'),
    annahme: t('„Sie sind nass und schwer und sehen aus wie Abfall. Darum hebt sie keiner auf.“', '"They\'re wet and heavy and look like rubbish. That\'s why nobody picks them up."'),
    seiten: [
      { karte: 'wx_altstadt', titel: t('Aufgequollene Ratsseite', 'Swollen Council Page'),
        text: t('„Beschluss des Rates: Die Pfähle der Unterstadt werden nicht erneuert. Wer dort wohnt, möge selbst schwimmen lernen.“ Darunter neun Unterschriften, und eine zehnte, die jemand ausgekratzt hat.',
          '"Resolution of the council: the piles of the lower town shall not be renewed. Those who live there may learn to swim." Below it nine signatures, and a tenth that someone has scratched out.') },
      { karte: 'wx_pfahldorf', titel: t('Ratsseite im Schlick', 'Council Page in the Silt'),
        text: t('Eine Liste von Namen aus dem Pfahldorf, säuberlich nummeriert. Am Rand in roter Tinte: „Umgesiedelt.“ Darunter, in anderer Hand: „Nein. Ertrunken.“',
          'A list of names from Old Stilt Village, neatly numbered. In the margin in red ink: "Resettled." Below, in another hand: "No. Drowned."') },
      { karte: 'wx_bojenhafen', titel: t('Ratsseite an der Boje', 'Council Page by the Buoy'),
        text: t('Die letzte Seite der Sitzung. „Der Bürgermeister bleibt im Ratssaal, bis das Wasser fällt.“ Das Wasser ist nie gefallen. Am unteren Rand ein Siegel, das noch warm wirkt.',
          'The last page of the session. "The mayor shall remain in the council hall until the water falls." The water never fell. At the bottom edge a seal that still seems warm.') },
    ],
    abschluss: { wahl: t('Die drei Ratsseiten abgeben.', 'Hand over the three council pages.'),
      text: t('Lusk legt die Seiten in die Mappe und streicht jede glatt. „Jetzt ist es wieder eine Akte. Jemand wird sie lesen müssen, wenn ich nicht mehr bin.“ Er gibt dir, was er für diesen Tag aufgehoben hat.',
        'Lusk lays the pages in the folder and smooths each one. "Now it\'s a record again. Someone will have to read it when I\'m gone." He gives you what he set aside for this day.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Die ausgekratzte zehnte Unterschrift sichtbar machen.', 'Pathway action: Make the scratched-out tenth signature visible.'),
        text: t('Du hältst die Seite gegen dein Licht, oder du schließt die Stelle auf, an der die Tinte war. Der zehnte Name tritt hervor: Lusk. Der alte Mann setzt sich schwer. Dein Trank in dir wird ruhiger.',
          'You hold the page against your light, or unlock the place where the ink once was. The tenth name emerges: Lusk. The old man sits down heavily. The potion inside you settles.') },
      { paar: 'sud', wahl: t('Pfadhandlung: Das Moorwasser aus den Seiten ziehen.', 'Pathway action: Draw the bog water out of the pages.'),
        text: t('Du kochst die Nässe aus dem Papier, ohne die Tinte mitzunehmen. Die Seiten werden trocken und lesbar, als wären sie nie untergegangen. Dein Trank in dir wird ruhiger.',
          'You boil the damp out of the paper without taking the ink with it. The pages dry and become readable, as if they had never gone under. The potion inside you settles.') },
    ],
    lohn: { geld: 480, items: { geisteressenz: 2, nebelherz: 1 }, digest: 1.5, seiteDigest: 0.5 },
  },

  // --- Dunscar -----------------------------------------------------------------------------------------------
  {
    id: 'hauer', stadt: 'ds', karte: 'ds_klopfbruch',
    geber: { art: 'npc', sheet: 'ds_schichtgaenger_1', name: t('Hauer Bertil Grund', 'Hewer Bertil Grund'), rolle: t('Verschütteter Beyonder im Klopfbruch', 'Buried Beyonder in the Knock Quarry'),
      palette: P('#5a5a4a', '#2a2a22', '#a0a090') },
    titel: t('Der verschüttete Hauer', 'The Buried Hewer'),
    kurz: t('Im Klopfbruch steckt ein Hauer unter einem eingestürzten Gerüst fest. Ein Gerüstklang hat sich darauf eingenistet und singt die Balken immer weiter zusammen.',
      'In the Knock Quarry a hewer is stuck beneath a collapsed scaffold. A Scaffold Clang has nested on it and keeps singing the beams tighter.'),
    anfang: t('Unter einem Haufen Balken ragen ein Arm und ein Helm hervor. „Grund. Bertil Grund. Sequenz sechs, falls es jemanden interessiert. Ich hätte mich selbst rausgehoben, aber da oben sitzt so ein Klang und singt das Gerüst fester, jedes Mal wenn ich mich bewege. Schaff ihn weg, dann kriege ich den Rest allein hin.“',
      'An arm and a helmet stick out from beneath a pile of beams. "Grund. Bertil Grund. Sequence six, if anyone cares. I\'d have lifted myself out, but there\'s a clang sitting up there singing the scaffold tighter every time I move. Get rid of it and I\'ll manage the rest myself."'),
    annehmen: t('Halt durch. Ich hole den Klang runter.', 'Hold on. I\'ll bring the clang down.'),
    annahme: t('„Wir nennen sie die Schachtglocke. Sie hat schon drei Schichten gefressen. Pass auf deine Ohren auf.“', '"We call it the Shaft Bell. It\'s eaten three shifts already. Mind your ears."'),
    ziel: { base: 'geruestklang', name: t('Die Schachtglocke', 'The Shaft Bell'), haerte: 'stufe1',
      intro: t('Die Schachtglocke hängt zwischen den Balken, eine Glocke aus Holz und Draht. Als sie dich sieht, singt sie die Wände näher.', 'The Shaft Bell hangs between the beams, a bell of wood and wire. When it sees you, it sings the walls closer.'),
      sieg: t('Die Schachtglocke verstummt mit einem letzten, falschen Ton. Unter den Balken flucht Bertil Grund erleichtert.', 'The Shaft Bell falls silent on one last, wrong note. Beneath the beams Bertil Grund swears with relief.') },
    abschluss: { wahl: t('Die Schachtglocke ist still.', 'The Shaft Bell is silent.'),
      text: t('Bertil stemmt die Balken hoch, als wären sie Brennholz, und klopft sich den Kalk vom Helm. „Das hier hab ich für meine Witwe gespart. Ich bin aber noch nicht tot. Nimm es.“',
        'Bertil heaves the beams up as if they were firewood and knocks the lime off his helmet. "I saved this for my widow. But I\'m not dead yet. Take it."') },
    pfade: [
      { paar: 'last', wahl: t('Pfadhandlung: Die Balken selbst tragen, damit er ohne Verletzung rauskommt.', 'Pathway action: Carry the beams yourself so he gets out unhurt.'),
        text: t('Du nimmst das Gewicht des ganzen Gerüsts auf dich. Es drückt, es zählt, und du hältst. Bertil kriecht heraus, ohne einen Kratzer. Dein Trank in dir wird ruhiger.',
          'You take the weight of the whole scaffold upon yourself. It presses, it counts, and you hold. Bertil crawls out without a scratch. The potion inside you settles.') },
      { paar: 'sud', wahl: t('Pfadhandlung: Sein zerquetschtes Bein mit einem Sud richten.', 'Pathway action: Set his crushed leg with a brew.'),
        text: t('Aus Kalkwasser und dem, was du bei dir trägst, braust du einen Umschlag. Der Knochen knirscht zurück an seinen Platz. Bertil steht auf und staunt. Dein Trank in dir wird ruhiger.',
          'From lime water and what you carry, you brew a poultice. The bone grinds back into place. Bertil stands up in amazement. The potion inside you settles.') },
    ],
    lohn: { geld: 1600, items: { geisteressenz: 2, silberstaub: 2 }, digest: 1.5 },
  },
  {
    id: 'lohntueten', stadt: 'ds', karte: 'ds_arbeiterbogen',
    geber: { art: 'npc', sheet: 'ds_schichtgaenger_2', name: t('Witwe Ilse Kerb', 'Widow Ilse Kerb'), rolle: t('Witwenkasse am Arbeiterbogen', 'Widows\' fund at the Workers\' Arch'),
      palette: P('#4a3a4a', '#2a1a2a', '#9a8a9a', '#d8b494', '#3a2a2a') },
    titel: t('Lohntüten ohne Namen', 'Pay Packets Without Names'),
    kurz: t('In Dunscar liegen Lohntüten herum, auf denen kein Name mehr steht. Ilse Kerb von der Witwenkasse will sie den richtigen Familien zurückgeben.',
      'Pay packets lie around Dunscar with no names left on them. Ilse Kerb of the widows\' fund wants to return them to the right families.'),
    anfang: t('Eine Frau in Schwarz sitzt vor einer Blechkasse und zählt Münzen, die nicht reichen. „Kerb, Witwenkasse. Die Lohnlistenmotten fressen die Namen von den Lohntüten. Die Tüten bleiben liegen, und keiner traut sich, sie aufzuheben, weil man nicht weiß, wem sie gehören. Bring sie mir. Ich weiß noch, wer fehlt.“',
      'A woman in black sits before a tin cash box counting coins that aren\'t enough. "Kerb, widows\' fund. The payroll moths eat the names off the pay packets. The packets stay where they fall, and nobody dares pick them up because nobody knows whose they are. Bring them to me. I still remember who\'s missing."'),
    annehmen: t('Ich sammle sie ein.', 'I\'ll collect them.'),
    annahme: t('„Am Schwellenring, an den Bruchstufen, am Signalhang und hier bei uns am Bogen. Wo die Schichten heimgehen.“', '"At the Sleeper Ring, the Quarry Steps, the Signal Slope and here at the Arch. Where the shifts walk home."'),
    seiten: [
      { karte: 'ds_schwellenring', titel: t('Lohntüte am Lokschuppen', 'Pay Packet by the Engine Shed'),
        text: t('Eine braune Lohntüte, noch zugeklebt. Wo der Name stand, ist das Papier angefressen. Innen klimpert ein Wochenlohn.', 'A brown pay packet, still sealed. Where the name was, the paper has been gnawed away. Inside a week\'s wages jingle.') },
      { karte: 'ds_bruchstufen', titel: t('Lohntüte unter dem Gerüst', 'Pay Packet Under the Scaffold'),
        text: t('Die Tüte ist voller Kalkstaub. Auf der Rückseite hat jemand mit Bleistift „für Mia“ geschrieben. Die Motte hat nur die Vorderseite gefressen.', 'The packet is full of lime dust. On the back someone has written "for Mia" in pencil. The moth only ate the front.') },
      { karte: 'ds_signalhang', titel: t('Lohntüte am Hörrohr', 'Pay Packet by the Listening Horn'),
        text: t('Zwischen zwei Hörrohren eingeklemmt, als hätte sie jemand verstecken wollen. Die Schichtnummer ist noch lesbar: 114.', 'Wedged between two listening horns, as if someone wanted to hide it. The shift number is still legible: 114.') },
      { karte: 'ds_arbeiterbogen', titel: t('Lohntüte an der Wäscheleine', 'Pay Packet on the Washing Line'),
        text: t('Mit einer Klammer an die Wäscheleine gehängt, zwischen Hemden, die keiner mehr abnimmt. Kein Name, nur ein kleiner Fingerabdruck aus Kalk.', 'Pegged to the washing line between shirts nobody takes down any more. No name, only a small fingerprint of lime.') },
    ],
    abschluss: { wahl: t('Die vier Lohntüten abgeben.', 'Hand over the four pay packets.'),
      text: t('Ilse Kerb legt die Tüten nebeneinander und schreibt mit zitternder Hand Namen darauf. Einen weiß sie nicht. Den legt sie zurück in deine Hand. „Für dich. Und das aus der Kasse dazu.“',
        'Ilse Kerb lays the packets side by side and writes names on them with a trembling hand. One she doesn\'t know. That one she puts back in your hand. "For you. And this from the fund as well."') },
    pfade: [
      { paar: 'stimme', wahl: t('Pfadhandlung: Den fehlenden Namen aus dem Nachhall der Tüte hören.', 'Pathway action: Hear the missing name in the packet\'s echo.'),
        text: t('Du hältst die vierte Tüte ans Ohr. Darin hallt noch die Stimme dessen, der sie zuletzt gehalten hat. Du sprichst den Namen aus, und Ilse schreibt ihn auf. Dein Trank in dir wird ruhiger.',
          'You hold the fourth packet to your ear. The voice of whoever held it last still echoes inside. You speak the name aloud and Ilse writes it down. The potion inside you settles.') },
      { paar: 'faden', wahl: t('Pfadhandlung: Den Faden von der Tüte zur Familie verfolgen.', 'Pathway action: Follow the thread from the packet to the family.'),
        text: t('Von der Tüte geht ein dünner Faden aus, der nur dir auffällt, und er führt drei Häuser weiter. Dort wartet eine Familie seit acht Wochen. Dein Trank in dir wird ruhiger.',
          'A thin thread runs from the packet that only you can see, and it leads three houses down. A family has been waiting there for eight weeks. The potion inside you settles.') },
    ],
    lohn: { geld: 2200, items: { geisteressenz: 2, nebeltau: 2 }, digest: 1.5, seiteDigest: 0.5 },
  },
  {
    id: 'prediger', stadt: 'ds', karte: 'ds_kalkmarkt',
    geber: { art: 'npc', sheet: 'ds_schichtgaenger_3', name: t('Kalkprediger Orm', 'Lime Preacher Orm'), rolle: t('Wilder Beyonder am Kalkmarkt', 'Wild Beyonder at the Lime Market'),
      palette: P('#c8c0a8', '#8a8070', '#e0d8c0', '#e8e0d0', '#e0e0e0') },
    titel: t('Der Kalkprediger', 'The Lime Preacher'),
    kurz: t('Am Kalkmarkt predigt ein wilder Beyonder ohne Zirkel für den Alten unter dem Fels. Die Leute hören ihm zu, und einige gehen nach der Predigt in die Gruben und kommen nicht wieder.',
      'At the Lime Market a wild Beyonder without a circle preaches for the Old One beneath the rock. People listen to him, and some go down into the pits after the sermon and never come back.'),
    anfang: t('Ein Mann, weiß von Kalk bis in die Wimpern, steht auf einem leeren Grabsteinsockel und spricht ruhig, als würde er Lohn verteilen. „Der Alte unter dem Fels gibt jedem, der hinabsteigt, eine Schicht, die nie endet. Keine Listen mehr, keine Motten, kein Hunger.“ Als er dich sieht, lächelt er. „Du riechst nach Trank. Du verstehst mich.“',
      'A man white with lime down to his eyelashes stands on an empty gravestone plinth, speaking calmly, as if handing out wages. "The Old One beneath the rock gives everyone who descends a shift that never ends. No more lists, no moths, no hunger." When he sees you, he smiles. "You smell of potion. You understand me."'),
    annehmen: t('Ich höre mir das genauer an.', 'I\'ll hear this out.'),
    annahme: t('Orm nickt dir zu, als hätte er nichts anderes erwartet, und predigt weiter. Die Zuhörer rücken ein Stück näher an ihn heran.', 'Orm nods at you as if he expected nothing else and keeps preaching. The listeners shuffle a little closer to him.'),
    kampfDirekt: { base: 'schichtgaenger', pfad: 'echo', name: t('Kalkprediger Orm', 'Lime Preacher Orm'), haerte: 'bote',
      wahl: t('Die Predigt beenden. Mit Gewalt.', 'End the sermon. By force.'),
      intro: t('Orm steigt vom Sockel. Der Kalk auf seiner Haut beginnt zu glühen, und unter deinen Füßen klopft es von unten zurück.', 'Orm steps down from the plinth. The lime on his skin begins to glow, and beneath your feet something knocks back from below.'),
      sieg: t('Orm sinkt auf die Knie. „Er hat mir eine Schicht versprochen“, flüstert er. Die Zuhörer gehen nach Hause, einer nach dem anderen. Unter Orms Sockel liegt, was er von ihnen genommen hat.',
        'Orm sinks to his knees. "He promised me a shift," he whispers. The listeners go home, one after another. Under Orm\'s plinth lies what he took from them.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Ihm zeigen, was unten im Fels wirklich wartet.', 'Pathway action: Show him what really waits down in the rock.'),
        text: t('Du leuchtest in die Spalte unter dem Markt, oder du schließt sie einen Atemzug lang auf. Orm sieht hinein, und sein Lächeln zerbricht. Er steigt vom Sockel und lässt seine Kollekte liegen. Dein Trank in dir wird ruhiger.',
          'You shine a light into the crack beneath the market, or unlock it for the space of a breath. Orm looks inside and his smile breaks. He steps off the plinth and leaves his collection behind. The potion inside you settles.') },
      { paar: 'faden', wahl: t('Pfadhandlung: Die Fäden zeigen, die vom Alten zu seinen Zuhörern laufen.', 'Pathway action: Reveal the threads running from the Old One to his listeners.'),
        text: t('Du ziehst an den Fäden, die von Orms Mund zu jedem Zuhörer laufen, und rechnest ihnen vor, wie viel Zeit ihnen der Alte schon genommen hat. Einer nach dem anderen geht. Orm bleibt allein zurück und gibt auf. Dein Trank in dir wird ruhiger.',
          'You pull the threads running from Orm\'s mouth to every listener and count out for them how much time the Old One has already taken. One by one they leave. Orm is left alone and gives up. The potion inside you settles.') },
    ],
    lohn: { geld: 2600, items: { geisteressenz: 2, silberstaub: 2 }, digest: 2 },
  },
  {
    id: 'glutnest', stadt: 'ds', karte: 'ds_schlackengrube',
    geber: { art: 'fund', sprite: 'cauldron', name: t('Gesprungener Schlackenkessel', 'Cracked Slag Kettle'), prompt: t('Kessel untersuchen', 'Examine kettle') },
    titel: t('Das Glutnest', 'The Ember Nest'),
    kurz: t('In der Schlackengrube brütet eine Glutmutter in einem gesprungenen Schlackenkessel. Darin liegen Glutperlen, so viele wie nirgends sonst.',
      'In the Slag Pit an Ember Mother is brooding in a cracked slag kettle. Inside lie ember pearls, more than anywhere else.'),
    anfang: t('Ein Schlackenkessel, längs gesprungen, und durch den Riss glüht es rot. Darin liegen Glutperlen, Dutzende, warm wie frisches Brot. Um den Kessel kreist Glutstaub, und über allem schwebt etwas Größeres, das jeden Funken zählt.',
      'A slag kettle, split lengthwise, and red light glows through the crack. Inside lie ember pearls, dozens of them, warm as fresh bread. Ember dust circles the kettle, and above it all hovers something bigger that counts every spark.'),
    annehmen: t('Die Glutmutter muss weg.', 'The Ember Mother has to go.'),
    annahme: t('Du ziehst dich zurück. Solange die Glutmutter über dem Kessel schwebt, verbrennt jede Hand, die hineingreift.', 'You back away. As long as the Ember Mother hovers over the kettle, any hand that reaches in will burn.'),
    ziel: { base: 'sg_glutstaub', name: t('Die Glutmutter', 'The Ember Mother'), haerte: 'stufe2',
      intro: t('Die Glutmutter bläht sich auf, bis die Luft flimmert. Jeder Funke um sie herum dreht sich nach dir um.', 'The Ember Mother swells until the air shimmers. Every spark around her turns towards you.'),
      sieg: t('Die Glutmutter fällt in sich zusammen wie ein ausgebranntes Feuer. Der Kessel kühlt ab, nur die Perlen darin glühen weiter.', 'The Ember Mother collapses like a burnt-out fire. The kettle cools; only the pearls inside keep glowing.') },
    abschluss: { wahl: t('Die Glutperlen aus dem Kessel holen.', 'Take the ember pearls out of the kettle.'),
      text: t('Mit umwickelten Händen holst du die Perlen aus dem Kessel. Die meisten zerfallen an der Luft. Ein paar bleiben ganz und brennen dir durch den Handschuh, nicht schmerzhaft, sondern wie ein Versprechen.',
        'With wrapped hands you take the pearls from the kettle. Most crumble in the air. A few stay whole and burn through your glove, not painfully, but like a promise.') },
    pfade: [
      { paar: 'sud', wahl: t('Pfadhandlung: Die Glut im Kessel einkochen, bevor die Perlen zerfallen.', 'Pathway action: Boil down the embers in the kettle before the pearls crumble.'),
        text: t('Du nutzt die letzte Hitze des Kessels und kochst die Glut ein, bis sich die Perlen setzen. Diesmal zerfällt keine. Dein Trank in dir wird ruhiger.',
          'You use the kettle\'s last heat and boil the embers down until the pearls settle. This time none crumble. The potion inside you settles.') },
      { paar: 'licht', wahl: t('Pfadhandlung: Das Licht der Perlen bannen, damit es nicht verlischt.', 'Pathway action: Bind the pearls\' light so it doesn\'t go out.'),
        text: t('Du nimmst das Glühen der Perlen in dein eigenes Licht, oder du schließt es in ihnen ein. Sie bleiben ganz und hell. Dein Trank in dir wird ruhiger.',
          'You take the pearls\' glow into your own light, or lock it inside them. They stay whole and bright. The potion inside you settles.') },
    ],
    lohn: { geld: 3000, items: { ds_schlacke_glutperle: 2, geisteressenz: 3 }, digest: 2, pfadExtra: { ds_schlacke_glutperle: 1 } },
  },

  // --- Kettlegate (Kapitel 1) --------------------------------------------------------------------------------
  {
    id: 'lockfeuer', stadt: 'kg', karte: 'marsch',
    geber: { art: 'npc', sheet: 'fest_laternennacht_gast_2_walk', name: t('Aalfänger Jory Pell', 'Eel-Catcher Jory Pell'), rolle: t('Aalfänger am Bohlenweg der Marsch', 'Eel-catcher on the marsh boardwalk'),
      palette: P('#4a4a3a', '#2a2a22', '#8a7a4a') },
    titel: t('Das Lockfeuer', 'The Lure Fire'),
    kurz: t('Jory Pells Bruder ist einem Licht in die Marsch gefolgt und nicht zurückgekommen. Jory sagt, es ist kein gewöhnliches Irrlicht. Es ruft mit seiner Stimme.',
      'Jory Pell\'s brother followed a light into the marsh and never came back. Jory says it is no ordinary will-o\'-the-wisp. It calls with his brother\'s voice.'),
    anfang: t('Ein Mann mit Aalreusen über der Schulter hält eine Sturmlaterne hoch, obwohl es noch hell ist. „Pell. Jory Pell. Mein Bruder Tam ist letzte Woche einem Licht nachgegangen. Seitdem ruft es jede Nacht, und es ruft mit seiner Stimme. Ich trau mich nicht hinterher. Wenn du es ausmachst, kriegt Tam vielleicht seine Ruhe.“',
      'A man with eel traps over his shoulder holds up a storm lantern although it is still light. "Pell. Jory Pell. My brother Tam went after a light last week. Since then it calls every night, and it calls with his voice. I don\'t dare follow. If you put it out, maybe Tam gets his rest."'),
    annehmen: t('Ich mache das Licht aus.', 'I\'ll put the light out.'),
    annahme: t('„Es heißt hier das Lockfeuer. Es hängt tiefer als die anderen, gleich über dem Schlick. Hör nicht hin, wenn es deinen Namen sagt.“', '"Out here they call it the Lure Fire. It hangs lower than the others, just above the silt. Don\'t listen when it says your name."'),
    ziel: { base: 'irrlicht', name: t('Das Lockfeuer', 'The Lure Fire'),
      intro: t('Das Lockfeuer schwebt über dem Schlick und flüstert. Erst klingt es wie Tam Pell, dann wie jemand, den du kennst.', 'The Lure Fire floats above the silt and whispers. First it sounds like Tam Pell, then like someone you know.'),
      sieg: t('Das Lockfeuer erlischt mit einem Seufzer. Im Schilf darunter liegt eine Mütze mit den Initialen T. P.', 'The Lure Fire goes out with a sigh. In the reeds below lies a cap with the initials T. P.') },
    abschluss: { wahl: t('Das Lockfeuer ist aus.', 'The Lure Fire is out.'),
      text: t('Jory dreht die Mütze lange in den Händen. „Dann ruft er wenigstens nicht mehr.“ Er drückt dir ein Säckchen Münzen und ein Fläschchen in die Hand, das er für schlechte Nächte aufgehoben hat.',
        'Jory turns the cap over in his hands for a long time. "At least he won\'t call any more." He presses a pouch of coins and a little bottle into your hand, one he had saved for bad nights.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Tams letzten Weg durch das Moor sichtbar machen.', 'Pathway action: Make Tam\'s last path through the marsh visible.'),
        text: t('Du leuchtest über den Schlick, oder du schließt die Spur auf, die das Lockfeuer verwischt hat. Fußstapfen treten hervor und enden an einer Stelle, an der Jory jetzt Blumen ins Wasser werfen kann. Dein Trank in dir wird ruhiger.',
          'You shine a light across the silt, or unlock the trail the Lure Fire wiped away. Footprints emerge and end at a spot where Jory can now throw flowers into the water. The potion inside you settles.') },
      { paar: 'stimme', wahl: t('Pfadhandlung: Tams Stimme ein letztes Mal für Jory sprechen lassen.', 'Pathway action: Let Tam\'s voice speak one last time for Jory.'),
        text: t('Das Lockfeuer hat die Stimme zurückgelassen, und du fängst den letzten Nachhall auf. Mit Tams Stimme sagst du, was er seinem Bruder noch sagen wollte. Jory weint und lacht zugleich. Dein Trank in dir wird ruhiger.',
          'The Lure Fire left the voice behind, and you catch the last echo. In Tam\'s voice you say what he still wanted to tell his brother. Jory weeps and laughs at once. The potion inside you settles.') },
    ],
    lohn: { geld: 90, items: { tonikum: 1, nebeltau: 1 }, digest: 1 },
  },
  {
    id: 'sargschilder', stadt: 'kg', karte: 'ashgrove',
    geber: { art: 'npc', sheet: 'fest_laternennacht_gast_1_walk', name: t('Sargträgerin Lene Dorn', 'Pallbearer Lene Dorn'), rolle: t('Sargträgerin in Ashgrove Lane', 'Pallbearer in Ashgrove Lane'),
      palette: P('#3a3a3a', '#1a1a1a', '#7a6a5a', '#d8b494', '#2a2020') },
    titel: t('Drei verlorene Sargschilder', 'Three Lost Coffin Plates'),
    kurz: t('Lene Dorn trägt die Toten von Kettlegate zu Grabe. Drei Messingschilder sind ihr abhandengekommen, und ohne Schild bekommt keiner einen Stein.',
      'Lene Dorn carries Kettlegate\'s dead to their graves. Three brass plates have gone missing, and without a plate nobody gets a headstone.'),
    anfang: t('Eine Frau in schwarzem Mantel lehnt an einer Laterne und zählt an den Fingern ab. „Dorn, Sargträgerin. Drei Särge, drei Schilder, und alle drei weg. Eins hat der Leichenkarren in der Marsch verloren, eins ist in den Katakomben unter St. Ebba geblieben, und eins hat jemand in den Pestgassen liegen lassen, als die Quarantäne kam. Ohne Schild kein Name, ohne Namen kein Stein.“',
      'A woman in a black coat leans against a lamppost and counts on her fingers. "Dorn, pallbearer. Three coffins, three plates, and all three gone. The corpse cart lost one in the marsh, one stayed in the catacombs under St. Ebba, and someone left one in the Plague Lanes when the quarantine came. No plate, no name; no name, no stone."'),
    annehmen: t('Ich bringe dir die Schilder.', 'I\'ll bring you the plates.'),
    annahme: t('„Sie sind klein und grün angelaufen. Leicht zu übersehen, wenn man nicht weiß, wonach man sucht.“', '"They\'re small and gone green. Easy to miss if you don\'t know what you\'re looking for."'),
    seiten: [
      { karte: 'marsch', titel: t('Sargschild im Schilf', 'Coffin Plate in the Reeds'),
        text: t('„Agnes Thrale, Wäscherin, 41 Jahre.“ Das Schild steckt schräg im Schlamm, als hätte es sich selbst festgehalten.', '"Agnes Thrale, laundress, aged 41." The plate sticks slantwise in the mud, as if it had held on by itself.') },
      { karte: 'katakomben', titel: t('Sargschild im Beinhaus', 'Coffin Plate in the Ossuary'),
        text: t('„Unbekannt, aus dem Kanal geborgen.“ Darunter hat jemand mit einem Nagel nachträglich einen Namen eingeritzt: Willem.', '"Unknown, recovered from the canal." Below it someone has scratched a name with a nail afterwards: Willem.') },
      { karte: 'pestgassen', titel: t('Sargschild an der Sperre', 'Coffin Plate at the Barrier'),
        text: t('„Hollis Venn, Kind, 7 Jahre.“ Das Schild ist blank geputzt, als hätte es jemand jeden Tag in der Hand gehabt.', '"Hollis Venn, child, aged 7." The plate is polished bright, as if someone had held it every day.') },
    ],
    abschluss: { wahl: t('Die drei Sargschilder abgeben.', 'Hand over the three coffin plates.'),
      text: t('Lene reibt jedes Schild mit dem Ärmel ab und liest die Namen leise vor. „Jetzt kriegen sie ihre Steine.“ Sie zahlt dich aus der Kasse der Sargträger, ohne zu feilschen.',
        'Lene rubs each plate with her sleeve and reads the names quietly. "Now they get their stones." She pays you from the pallbearers\' fund without haggling.') },
    pfade: [
      { paar: 'faden', wahl: t('Pfadhandlung: Den Faden des unbekannten Toten bis zu seiner Familie verfolgen.', 'Pathway action: Follow the unknown dead man\'s thread to his family.'),
        text: t('Vom Schild ohne Namen läuft ein dünner Faden durch die Stadt, und am Ende wartet eine Schwester, die seit Monaten nach Willem fragt. Dein Trank in dir wird ruhiger.',
          'A thin thread runs from the nameless plate through the city, and at its end waits a sister who has been asking after Willem for months. The potion inside you settles.') },
      { paar: 'sud', wahl: t('Pfadhandlung: Das Messing mit einem Sud reinigen, damit die Namen nie wieder verblassen.', 'Pathway action: Clean the brass with a brew so the names never fade again.'),
        text: t('Du kochst aus Essig, Asche und etwas aus deiner Tasche einen Sud. Das Messing wird klar wie am ersten Tag, und die Namen stehen tiefer als zuvor. Dein Trank in dir wird ruhiger.',
          'You brew vinegar, ash and something from your pocket into a wash. The brass comes up clear as the first day, and the names stand deeper than before. The potion inside you settles.') },
    ],
    lohn: { geld: 140, items: { nebeltau: 1, silberstaub: 1 }, digest: 1, seiteDigest: 0.3 },
  },
  {
    id: 'rattenschwaenze', stadt: 'kg', karte: 'altmarkt',
    geber: { art: 'npc', sheet: 'fest_laternennacht_gast_4_walk', name: t('Pestarzt a. D. Selwyn Hask', 'Retired Plague Doctor Selwyn Hask'), rolle: t('Alter Pestarzt am Altmarkt', 'Old plague doctor at the Old Market'),
      palette: P('#2a2a2a', '#1a1a1a', '#6a5a4a', '#d0b090', '#b0b0b0') },
    titel: t('Ein Mittel aus Rattenschwänzen', 'A Remedy of Rat Tails'),
    kurz: t('Der alte Pestarzt Selwyn Hask braut ein Mittel gegen das Fieber aus den Pestgassen. Dafür braucht er drei Rattenschwänze, und zwar von den Ratten, die dort leben.',
      'Old plague doctor Selwyn Hask is brewing a remedy against the fever from the Plague Lanes. For that he needs three rat tails, from the rats that live there.'),
    anfang: t('Ein hagerer Mann mit einer Schnabelmaske um den Hals sortiert Fläschchen auf einem umgedrehten Fass. „Hask. Ich war Pestarzt, bevor sie uns verboten haben. Das Fieber in den Gassen kommt von den Ratten, und gegen die Ratten hilft nur, was in den Ratten ist. Drei Schwänze, frisch. Ich zahle, und das Mittel verteile ich umsonst.“',
      'A gaunt man with a beaked mask around his neck sorts little bottles on an upturned barrel. "Hask. I was a plague doctor before they banned us. The fever in the lanes comes from the rats, and against the rats only what\'s in the rats will help. Three tails, fresh. I pay, and I give the remedy away for free."'),
    annehmen: t('Drei Rattenschwänze. Abgemacht.', 'Three rat tails. Deal.'),
    annahme: t('„Die Pestratten in der Quarantäne. Nicht die vom Markt, die sind zu gut genährt.“', '"The plague rats in the quarantine. Not the market ones, they\'re too well fed."'),
    liefern: { items: { rattenschwanz: 3 }, was: t('3× Rattenschwanz', '3× Rat Tail') },
    abschluss: { wahl: t('Drei Rattenschwänze abgeben.', 'Hand over three rat tails.'),
      text: t('Hask schneidet, zerstößt und kocht, ohne dich anzusehen. Am Ende füllt er zwölf Fläschchen ab. „Die gehen morgen in die Gassen. Das hier ist für dich.“',
        'Hask cuts, grinds and boils without looking at you. In the end he fills twelve little bottles. "These go into the lanes tomorrow. This is for you."') },
    pfade: [
      { paar: 'stimme', wahl: t('Pfadhandlung: In den Gassen ausrufen, wo das Mittel zu holen ist, mit einer Stimme, der man glaubt.', 'Pathway action: Announce in the lanes where to get the remedy, in a voice people trust.'),
        text: t('Du leihst dir die Stimme des alten Stadtarztes, oder du hallst so, dass jede Tür es hört. Am nächsten Morgen steht eine Schlange vor Hasks Fass. Dein Trank in dir wird ruhiger.',
          'You borrow the voice of the old city physician, or you echo so that every door hears it. Next morning there is a queue in front of Hask\'s barrel. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Das Mittel gerecht verteilen, Fläschchen für Fläschchen.', 'Pathway action: Share out the remedy fairly, bottle by bottle.'),
        text: t('Du wiegst ab, wer es am nötigsten hat, und trägst die Kiste selbst durch die Sperre. Keiner geht leer aus, und keiner bekommt zwei. Dein Trank in dir wird ruhiger.',
          'You weigh who needs it most and carry the crate through the barrier yourself. Nobody leaves empty-handed, and nobody gets two. The potion inside you settles.') },
    ],
    lohn: { geld: 110, items: { tonikum: 2, riechsalz: 1 }, digest: 1 },
  },
  {
    id: 'kraehennest', stadt: 'kg', karte: 'kraterwald',
    geber: { art: 'fund', sprite: 'G_loot_truhe', name: t('Glitzerndes Krähennest', 'Glittering Crow\'s Nest'), prompt: t('Nest untersuchen', 'Examine nest') },
    titel: t('Das Nest der Glasmutter', 'The Glass Mother\'s Nest'),
    kurz: t('Im Kraterwald hat eine riesige Glaskrähe ein Nest aus gestohlenen Dingen gebaut. Ringe, Löffel, Brillen, und dazwischen etwas, das wie Sternglas aussieht.',
      'In the Crater Wood a huge glass crow has built a nest of stolen things. Rings, spoons, spectacles, and among them something that looks like star glass.'),
    anfang: t('Zwischen den Wurzeln eines verkohlten Baumes liegt ein Nest, so groß wie ein Wagenrad. Es glitzert: Eheringe, Taschenuhren, ein Monokel, Silberlöffel aus halb Kettlegate. Über dir knackt es wie zerspringendes Glas. Die Besitzerin ist nicht weit.',
      'Between the roots of a charred tree lies a nest as big as a cartwheel. It glitters: wedding rings, pocket watches, a monocle, silver spoons from half of Kettlegate. Above you something cracks like breaking glass. The owner is not far away.'),
    annehmen: t('Erst die Krähe, dann das Nest.', 'The crow first, then the nest.'),
    annahme: t('Du ziehst dich zurück. Solange die Glasmutter über dem Nest kreist, kommst du nicht heran.', 'You back away. As long as the Glass Mother circles above the nest, you can\'t get close.'),
    ziel: { base: 'glaskraehe', name: t('Die Glasmutter', 'The Glass Mother'),
      intro: t('Die Glasmutter stößt aus dem Geäst herab. Ihre Federn klirren, und in ihren Augen spiegelst du dich hundertmal.', 'The Glass Mother swoops down from the branches. Her feathers clink, and in her eyes you see yourself reflected a hundred times.'),
      sieg: t('Die Glasmutter zerspringt in tausend Splitter. Im Wald wird es still, nur das Nest glitzert weiter.', 'The Glass Mother shatters into a thousand splinters. The wood falls silent; only the nest keeps glittering.') },
    abschluss: { wahl: t('Das Nest durchsuchen.', 'Search the nest.'),
      text: t('Du wühlst dich durch Ringe und Löffel. Das meiste ist wertloser Tand, aber ein paar Stücke lassen sich verkaufen, und ganz unten liegen Glasfedern, so fein wie Spinnweben.',
        'You dig through rings and spoons. Most of it is worthless trinkets, but a few pieces will sell, and right at the bottom lie glass feathers as fine as cobwebs.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Das Diebesgut den Besitzern zuordnen, die du darin siehst.', 'Pathway action: Match the stolen goods to the owners you can see in them.'),
        text: t('Im Licht zeigt jedes Stück das Gesicht, dem es gehörte, oder es öffnet sich wie ein Schloss und verrät seinen Namen. Du schreibst eine Liste für das Revier. Dein Trank in dir wird ruhiger.',
          'In the light every piece shows the face it belonged to, or it opens like a lock and gives up its name. You write a list for the station. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Das ganze Nest tragen und im Revier abgeben.', 'Pathway action: Carry the whole nest and hand it in at the station.'),
        text: t('Du stemmst das Nest auf den Rücken und trägst es den ganzen Weg zurück. Im Revier staunen sie, und am Abend holen die ersten Leute ihre Eheringe ab. Dein Trank in dir wird ruhiger.',
          'You heave the nest onto your back and carry it all the way back. At the station they stare, and by evening the first people come for their wedding rings. The potion inside you settles.') },
    ],
    lohn: { geld: 200, items: { glasfeder: 2, silberstaub: 1 }, digest: 1.5 },
  },

  // --- Briarholt (Kapitel 5) ---------------------------------------------------------------------------------
  {
    id: 'postkarten', stadt: 'bh', karte: 'bh_kesselgrund',
    geber: { art: 'npc', sheet: 'fest_salzsegen_gast_3_walk', name: t('Postbotin Henni Lark', 'Postwoman Henni Lark'), rolle: t('Postbotin der Kuranstalt', 'Postwoman of the spa'),
      palette: P('#3a4a5a', '#22303a', '#c0a060') },
    titel: t('Warme Postkarten', 'Warm Postcards'),
    kurz: t('In Briarholt tauchen Postkarten ohne Absender auf, warm wie eine Hand. Henni Lark will wissen, wer sie schreibt, bevor die Kurgäste anfangen, ihnen zu antworten.',
      'Postcards without a sender keep turning up in Briarholt, warm as a hand. Henni Lark wants to know who writes them before the spa guests start writing back.'),
    anfang: t('Eine Frau mit Posttasche und Fäustlingen steht am Dampfrohr und wärmt sich die Finger. „Lark, Post. Seit dem Winter finde ich Karten, die keiner aufgegeben hat. Kein Absender, keine Marke, und sie sind warm. Die Gäste lesen sie und werden still. Vier liegen noch irgendwo: am Kutschenhof, auf der Promenade, bei den Stillenhäusern und in den Glasgärten. Bring sie mir, bevor jemand antwortet.“',
      'A woman with a post bag and mittens stands by the steam pipe warming her fingers. "Lark, post. Since winter I keep finding cards nobody sent. No sender, no stamp, and they\'re warm. The guests read them and go quiet. Four are still lying about: at the Coach Yard, on the promenade, by the Still Houses and in the Glass Gardens. Bring them to me before anyone writes back."'),
    annehmen: t('Ich sammle die Karten ein.', 'I\'ll collect the cards.'),
    annahme: t('„Lies sie nicht zu genau. Wer sie zu genau liest, will hinschreiben, wo sie herkommen.“', '"Don\'t read them too closely. Whoever reads them too closely wants to write to where they came from."'),
    seiten: [
      { karte: 'bh_kutschenhof', titel: t('Postkarte am Kutschenhof', 'Postcard at the Coach Yard'),
        text: t('„Hier ist es warm. Komm nach, die Kur hilft. Du wirst ganz leicht.“ Die Schrift ist schön und gleichmäßig, wie gedruckt.', '"It\'s warm here. Come after me, the cure helps. You become so light." The handwriting is beautiful and even, as if printed.') },
      { karte: 'bh_winterpromenade', titel: t('Postkarte auf der Promenade', 'Postcard on the Promenade'),
        text: t('„Ich wiege fast nichts mehr. Sie sind so freundlich zu uns.“ Auf der Vorderseite ist die Verteilanlage gemalt, mit Sonnenstrahlen.', '"I weigh almost nothing now. They are so kind to us." On the front the distribution plant is painted, with sunbeams.') },
      { karte: 'bh_stillenhaeuser', titel: t('Postkarte bei den Stillenhäusern', 'Postcard by the Still Houses'),
        text: t('„Bitte komm nicht. Bitte komm nicht. Bitte komm nicht.“ Dieselbe schöne Schrift, aber die Feder hat das Papier durchstoßen.', '"Please don\'t come. Please don\'t come. Please don\'t come." The same beautiful hand, but the nib has pierced the paper.') },
      { karte: 'bh_glasgaerten', titel: t('Postkarte in den Glasgärten', 'Postcard in the Glass Gardens'),
        text: t('Keine Worte, nur eine Zeichnung: ein Rohr, das nach oben führt, und daran eine winzige Figur, die sich festhält.', 'No words, only a drawing: a pipe leading upwards, and a tiny figure clinging to it.') },
    ],
    abschluss: { wahl: t('Die vier Postkarten abgeben.', 'Hand over the four postcards.'),
      text: t('Henni legt die Karten nebeneinander auf den Rand des Dampfrohrs, und sie werden kalt, eine nach der anderen. „Sie schreiben von oben“, sagt sie leise. „Die, die gegangen sind.“ Sie zahlt dich aus der Portokasse und noch ein bisschen mehr.',
        'Henni lays the cards side by side on the rim of the steam pipe, and one by one they go cold. "They write from above," she says quietly. "The ones who left." She pays you from the postage box and a little more besides.') },
    pfade: [
      { paar: 'stimme', wahl: t('Pfadhandlung: Den Nachhall der Schreiber aus den Karten hören.', 'Pathway action: Hear the writers\' echo in the cards.'),
        text: t('Du hältst die Karten ans Ohr. Aus jeder spricht eine andere Stimme, und alle sagen am Ende dasselbe: Wir sind nicht leicht, wir sind leer. Henni schreibt die Namen auf. Dein Trank in dir wird ruhiger.',
          'You hold the cards to your ear. A different voice speaks from each one, and in the end they all say the same: we are not light, we are empty. Henni writes down the names. The potion inside you settles.') },
      { paar: 'faden', wahl: t('Pfadhandlung: Den Faden der Karten bis zur Leitung verfolgen.', 'Pathway action: Follow the cards\' thread to the pipe.'),
        text: t('Von jeder Karte geht ein warmer Faden aus, und alle vier laufen in dasselbe Rohr hinter der Verteilanlage. Du knotest sie dort fest, damit keine Karte mehr herunterkommt. Dein Trank in dir wird ruhiger.',
          'A warm thread runs from every card, and all four lead into the same pipe behind the distribution plant. You knot them fast there so no more cards come down. The potion inside you settles.') },
    ],
    lohn: { geld: 6000, items: { geisteressenz: 2, nebeltau: 2 }, digest: 2, seiteDigest: 0.5 },
  },
  {
    id: 'mangelfrau', stadt: 'bh', karte: 'bh_verlassene_waescherei',
    geber: { art: 'npc', sheet: 'fest_salzsegen_gast_1_walk', name: t('Kurgast Edwina Marsh', 'Spa Guest Edwina Marsh'), rolle: t('Kurgast vor der verlassenen Wäscherei', 'Spa guest outside the abandoned laundry'),
      palette: P('#6a5a6a', '#3a2a3a', '#c0b0c0', '#e0c8b0', '#8a8a8a') },
    titel: t('Der Mantel in der Mangel', 'The Coat in the Mangle'),
    kurz: t('Edwina Marshs Mann hat seinen Mantel zur Kurwäsche gegeben und ist nie wiedergekommen. Jetzt trägt ihn ein Wäschegeist in der verlassenen Wäscherei.',
      'Edwina Marsh\'s husband gave his coat to the spa laundry and never came back. Now a laundry ghost in the abandoned laundry wears it.'),
    anfang: t('Eine ältere Dame im Kurmantel steht zwischen den Leinen, an denen nichts mehr hängt. „Marsh. Mein Mann hat seinen Wintermantel hier abgegeben, am Tag bevor er zur Kur ging. Er kam nicht zurück. Der Mantel schon. Ich sehe ihn nachts durch die Halle gehen, mit nichts darin. Die Mangelfrau trägt ihn. Ich will ihn wiederhaben.“',
      'An elderly lady in a spa robe stands among washing lines with nothing left on them. "Marsh. My husband handed in his winter coat here the day before he went for the cure. He never came back. The coat did. I see it walking through the hall at night with nothing inside. The Mangle Woman wears it. I want it back."'),
    annehmen: t('Ich hole dir den Mantel.', 'I\'ll get you the coat.'),
    annahme: t('„Sie steht immer bei den großen Walzen. Sie faltet alles, was sie greifen kann. Lass dich nicht falten.“', '"She always stands by the big rollers. She folds everything she can grab. Don\'t let her fold you."'),
    ziel: { base: 'vg_bh_waeschegeist', pfad: 'kessel', name: t('Die Mangelfrau', 'The Mangle Woman'),
      intro: t('Die Mangelfrau dreht sich langsam um. Sie trägt einen Herrenmantel, der ihr viel zu groß ist, und aus den Ärmeln steigt Dampf.', 'The Mangle Woman turns slowly. She wears a man\'s coat far too big for her, and steam rises from the sleeves.'),
      sieg: t('Die Mangelfrau sackt in sich zusammen, und übrig bleibt ein Haufen heißer Wäsche. Obenauf liegt ein Wintermantel, frisch gebügelt.', 'The Mangle Woman slumps into herself, leaving a heap of hot laundry. On top lies a winter coat, freshly pressed.') },
    abschluss: { wahl: t('Den Mantel zurückbringen.', 'Bring the coat back.'),
      text: t('Edwina drückt den Mantel an sich und riecht daran. „Er riecht nach ihm, nicht nach Dampf.“ Sie gibt dir eine Börse und eine Flasche, die ihr Mann für den Heimweg gekauft hatte.',
        'Edwina hugs the coat and breathes it in. "It smells of him, not of steam." She gives you a purse and a bottle her husband had bought for the journey home.') },
    pfade: [
      { paar: 'sud', wahl: t('Pfadhandlung: Den Dampf der Wäscherei aus dem Mantel kochen.', 'Pathway action: Boil the laundry\'s steam out of the coat.'),
        text: t('Du kochst den fremden Dampf aus dem Stoff, bis nur noch der Mann darin bleibt: Pfeifentabak, Regen, ein bisschen Lampenöl. Edwina schließt die Augen. Dein Trank in dir wird ruhiger.',
          'You boil the foreign steam out of the cloth until only the man remains: pipe tobacco, rain, a little lamp oil. Edwina closes her eyes. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Das Gewicht in den Taschen wiegen und ihr sagen, was er zurückließ.', 'Pathway action: Weigh what is in the pockets and tell her what he left behind.'),
        text: t('In den Taschen liegt etwas Schweres, das nicht dort sein dürfte: ein Kurschein mit seinem Gewicht, vor und nach der Behandlung. Die Zahlen sagen alles. Edwina nickt nur. Dein Trank in dir wird ruhiger.',
          'Something heavy lies in the pockets that should not be there: a spa slip with his weight before and after treatment. The numbers say it all. Edwina only nods. The potion inside you settles.') },
    ],
    lohn: { geld: 7000, items: { geisteressenz: 2, silberstaub: 2 }, digest: 2 },
  },
  {
    id: 'glasscherben', stadt: 'bh', karte: 'bh_glasgaerten',
    geber: { art: 'npc', sheet: 'fest_schichtwechsel_gast_1_walk', name: t('Glasgärtnerin Ysolde Pike', 'Glass Gardener Ysolde Pike'), rolle: t('Gärtnerin in den Glasgärten', 'Gardener in the Glass Gardens'),
      palette: P('#4a5a3a', '#2a3a22', '#a0b080') },
    titel: t('Scheiben für das Palmhaus', 'Panes for the Palm House'),
    kurz: t('Ysolde Pike flickt die Glasgärten mit beschlagenen Scherben aus dem kalten Palmhaus. Nur dieses Glas hält die Kälte draußen, sagt sie.',
      'Ysolde Pike patches the Glass Gardens with fogged shards from the cold palm house. Only that glass keeps the cold out, she says.'),
    anfang: t('Eine Frau mit Kittschürze und Glaserdiamant steht vor einer zersprungenen Scheibe, durch die der Nebel hereinkriecht. „Pike. Die Gärten erfrieren mir, Scheibe für Scheibe. Gewöhnliches Glas hält nicht. Nur das beschlagene aus dem kalten Palmhaus, das die Glasmotten mit sich herumtragen. Drei Scherben, dann ist das Südhaus wieder dicht.“',
      'A woman with a putty apron and a glazier\'s diamond stands before a cracked pane the fog creeps through. "Pike. My gardens are freezing, pane by pane. Ordinary glass won\'t hold. Only the fogged glass from the cold palm house, the kind the glass moths carry about. Three shards, and the south house is sealed again."'),
    annehmen: t('Drei Scherben. Abgemacht.', 'Three shards. Deal.'),
    annahme: t('„Die Glasmotten im kalten Palmhaus. Zerdrück sie nicht zu fest, sonst springt das Glas.“', '"The glass moths in the cold palm house. Don\'t crush them too hard or the glass cracks."'),
    liefern: { items: { vi_m_glasscherbe_beschlagen: 3 }, was: t('3× Beschlagene Glasscherbe', '3× Fogged Glass Shard') },
    abschluss: { wahl: t('Drei beschlagene Glasscherben abgeben.', 'Hand over three fogged glass shards.'),
      text: t('Ysolde setzt die Scherben ein, kittet und haucht dagegen. Das Glas beschlägt von innen, und draußen bleibt der Nebel stehen, als wäre er gegen eine Wand gelaufen. „Das Südhaus lebt“, sagt sie und zahlt.',
        'Ysolde sets the shards, putties them and breathes on them. The glass fogs from the inside, and outside the fog stops as if it had walked into a wall. "The south house lives," she says, and pays.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Licht in das neue Glas legen, damit die Pflanzen den Winter überstehen.', 'Pathway action: Lay light into the new glass so the plants survive the winter.'),
        text: t('Du legst ein wenig von deinem Licht in die Scheiben, oder du schließt die Wärme darin ein. Das Südhaus glimmt von innen, und die Palmen richten sich auf. Dein Trank in dir wird ruhiger.',
          'You lay a little of your light into the panes, or you lock the warmth inside them. The south house glows from within, and the palms straighten up. The potion inside you settles.') },
      { paar: 'faden', wahl: t('Pfadhandlung: Die Risse mit Fäden nähen, bevor sie weiterlaufen.', 'Pathway action: Stitch the cracks with threads before they spread.'),
        text: t('Du siehst, wie die Risse in den anderen Scheiben weiterlaufen wollen, und nähst sie fest, eine Frist nach der anderen. Kein Glas springt mehr, auch nicht im nächsten Winter. Dein Trank in dir wird ruhiger.',
          'You see how the cracks in the other panes want to spread and stitch them fast, one deadline after another. No more glass will crack, not even next winter. The potion inside you settles.') },
    ],
    lohn: { geld: 5500, items: { geisteressenz: 2, nebeltau: 1 }, digest: 2 },
  },
  {
    id: 'kurkoffer', stadt: 'bh', karte: 'bh_wurzelkammer',
    geber: { art: 'fund', sprite: 'G_loot_truhe', name: t('Eingewachsener Kurkoffer', 'Overgrown Spa Trunk'), prompt: t('Koffer untersuchen', 'Examine trunk') },
    titel: t('Der eingewachsene Kurkoffer', 'The Overgrown Spa Trunk'),
    kurz: t('In der Wurzelkammer steckt ein Kurkoffer, durch den warme Wurzeln gewachsen sind. Ein Wurzelgänger hat sich darum gelegt und lässt niemanden an das Gepäck der Gefallenen.',
      'In the Root Chamber sits a spa trunk with warm roots grown right through it. A Root Walker has curled around it and lets no one near the luggage of the fallen.'),
    anfang: t('Ein Lederkoffer mit Kuraufkleber, halb von Wurzeln verschlungen. Die Wurzeln sind warm und pochen langsam, wie ein Puls. Auf dem Namensschild steht nur noch „Zimmer 12, abgereist“. Hinter dir knarrt es: Ein Wurzelgänger, größer als die anderen, hat dich bemerkt.',
      'A leather trunk with a spa sticker, half swallowed by roots. The roots are warm and throb slowly, like a pulse. The name tag only says "Room 12, departed". Behind you something creaks: a Root Walker, larger than the others, has noticed you.'),
    annehmen: t('Erst der Wurzelgänger, dann der Koffer.', 'The Root Walker first, then the trunk.'),
    annahme: t('Du ziehst dich zurück. Solange der Kofferwurzler sich um den Koffer legt, bekommst du ihn nicht frei.', 'You back away. As long as the Trunk Root curls around the trunk, you can\'t free it.'),
    ziel: { base: 'vg_bh_wurzelgaenger', pfad: 'sq_moor', name: t('Der Kofferwurzler', 'The Trunk Root'),
      intro: t('Der Kofferwurzler richtet sich auf, und mit ihm hebt sich der halbe Boden. In seinen Wurzeln hängen Kofferriemen und Namensschilder.', 'The Trunk Root rises, and half the floor rises with it. Trunk straps and name tags hang in its roots.'),
      sieg: t('Der Kofferwurzler sinkt zurück in die Erde. Die Wurzeln um den Koffer werden kalt und lassen los.', 'The Trunk Root sinks back into the earth. The roots around the trunk go cold and let go.') },
    abschluss: { wahl: t('Den Koffer öffnen.', 'Open the trunk.'),
      text: t('Im Koffer liegen säuberlich gefaltete Kleider, ein Sparbuch und ein Brief an die Kurverwaltung: „Ich fühle mich schon viel leichter.“ Das Sparbuch ist auf den Überbringer ausgestellt.',
        'Inside lie neatly folded clothes, a savings book and a letter to the spa administration: "I already feel so much lighter." The savings book is payable to the bearer.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Das Schloss mit deinem Pfad öffnen und den Namen auf dem Schild zurückholen.', 'Pathway action: Open the lock with your pathway and bring back the name on the tag.'),
        text: t('Licht oder Schlüssel, das Schild gibt seinen Namen preis: Harriet Gale, Zimmer 12. Im Futter des Koffers steckt ein zweites Fach. Dein Trank in dir wird ruhiger.',
          'Light or key, the tag gives up its name: Harriet Gale, Room 12. In the lining of the trunk there is a second compartment. The potion inside you settles.') },
      { paar: 'stimme', wahl: t('Pfadhandlung: Die Stimme der Besitzerin aus dem Koffer sprechen lassen.', 'Pathway action: Let the owner\'s voice speak from the trunk.'),
        text: t('Du nimmst ihr Gesicht an, oder den Nachhall, der noch im Leder steckt, und sie spricht durch dich: wo sie hingegangen ist und wer sie geschickt hat. Du merkst dir jedes Wort. Dein Trank in dir wird ruhiger.',
          'You take on her face, or the echo still caught in the leather, and she speaks through you: where she went and who sent her. You remember every word. The potion inside you settles.') },
    ],
    lohn: { geld: 9000, items: { geisteressenz: 3, silberstaub: 2 }, digest: 2.5 },
  },
  // --- Calderwick (Kapitel 4) --------------------------------------------------------------------------------
  {
    id: 'namenszeile', stadt: 'cw', karte: 'cw_setzergasse',
    geber: { art: 'npc', sheet: 'fest_schichtwechsel_gast_2_walk', name: t('Setzerin Greta Holm', 'Typesetter Greta Holm'), rolle: t('Setzerin in der Setzergasse', 'Typesetter in Setter Lane'),
      palette: P('#3a3a42', '#22222a', '#a08a60') },
    titel: t('Die gestohlene Zeile', 'The Stolen Line'),
    kurz: t('Greta Holm hat den Namen ihres gefallenen Bruders in Blei gesetzt, damit er nicht verbrennt. Ein Letternläufer hat die Zeile in die Alte Setzerei geschleppt und trägt sie im Rücken.',
      'Greta Holm set the name of her fallen brother in lead so it could not burn. A Letter Runner dragged the line off into the Old Print Shop and carries it in its back.'),
    anfang: t('Eine Frau mit Bleistaub an den Fingern sitzt vor einem leeren Winkelhaken und dreht ihn hin und her. „Holm. Mein Bruder ist vor drei Wintern heruntergefallen, und oben haben sie ihm den Namen gleich mit abgenommen. Ich habe ihn neu gesetzt, in Blei, wie Arvo das Fallbuch setzt. Blei brennt nicht. Gestern war die Zeile weg. Ein Letternläufer hat sie in die Alte Setzerei geschleppt, ich habe die Buchstaben in seinem Rücken stecken sehen wie Stacheln. Holst du sie mir zurück?“',
      'A woman with lead dust on her fingers sits before an empty composing stick, turning it over and over. "Holm. My brother fell three winters ago, and up there they took his name off him along with everything else. I set it again, in lead, the way Arvo sets the Fall Book. Lead doesn\'t burn. Yesterday the line was gone. A Letter Runner dragged it into the Old Print Shop, I saw the letters stuck in its back like spines. Will you bring it back to me?"'),
    annehmen: t('Ich hole dir die Zeile zurück.', 'I\'ll bring the line back to you.'),
    annahme: t('„Er frisst keine Buchstaben, er sammelt sie. Wenn er genug hat, setzt er sich selbst einen Namen. Lass ihn nicht so weit kommen.“',
      '"It doesn\'t eat the letters, it collects them. When it has enough, it will set itself a name. Don\'t let it get that far."'),
    ziel: { base: 'vg_cw_letternlaeufer', karte: 'cw_alte_setzerei', name: t('Der Zeilenfresser', 'The Line Eater'),
      intro: t('Der Zeilenfresser huscht zwischen den Setzkästen hervor. In seinem Rücken stecken Bleibuchstaben, und einer davon glänzt frischer als die anderen: ein H, sauber gegossen.',
        'The Line Eater scuttles out from between the type cases. Lead letters are stuck in its back, and one gleams fresher than the rest: an H, cleanly cast.'),
      sieg: t('Der Zeilenfresser fällt auseinander wie ein umgekippter Setzkasten. Zwischen den losen Lettern liegt eine gebundene Zeile, noch ganz.',
        'The Line Eater falls apart like an upturned type case. Among the loose letters lies a tied-up line, still whole.') },
    abschluss: { wahl: t('Die Zeile zurückgeben.', 'Give the line back.'),
      text: t('Greta streicht mit dem Daumen über die Buchstaben, spiegelverkehrt, wie Setzer lesen. „Tobias Holm.“ Sie legt die Zeile in den Winkelhaken und bindet sie doppelt. Dann zahlt sie dich aus der Kasse der Setzergasse.',
        'Greta runs her thumb over the letters, back to front, the way typesetters read. "Tobias Holm." She lays the line in the composing stick and ties it twice. Then she pays you from the Setter Lane fund.') },
    pfade: [
      { paar: 'stimme', wahl: t('Pfadhandlung: Den Namen aus dem Blei sprechen lassen, damit er wieder jemandem gehört.', 'Pathway action: Let the name speak from the lead so it belongs to someone again.'),
        text: t('Du hörst den Nachhall in den Lettern, oder du nimmst für einen Atemzug sein Gesicht an, und Tobias Holm sagt seinen eigenen Namen, laut, in der Gasse. Greta weint und lacht zugleich. Dein Trank in dir wird ruhiger.',
          'You hear the echo in the letters, or wear his face for the space of a breath, and Tobias Holm says his own name, out loud, in the lane. Greta cries and laughs at once. The potion inside you settles.') },
      { paar: 'licht', wahl: t('Pfadhandlung: Die Zeile so einschließen, dass sie keiner mehr herausnehmen kann.', 'Pathway action: Lock the line away so nobody can take it out again.'),
        text: t('Du legst Licht in das Blei, bis die Buchstaben von innen glimmen, oder du schließt den Winkelhaken mit einem Schloss, das nur Greta öffnen kann. Kein Läufer wird diese Zeile mehr tragen. Dein Trank in dir wird ruhiger.',
          'You lay light into the lead until the letters glow from within, or you lock the composing stick with a lock only Greta can open. No runner will ever carry this line again. The potion inside you settles.') },
    ],
    lohn: { geld: 5000, items: { geisteressenz: 2, silberstaub: 2 }, digest: 2 },
  },
  {
    id: 'kapseln', stadt: 'cw', karte: 'cw_roehrenhof',
    geber: { art: 'npc', sheet: 'fest_schichtwechsel_gast_3_walk', name: t('Rohrpostmeisterin Wanda Steeg', 'Tube Post Mistress Wanda Steeg'), rolle: t('Rohrpostmeisterin am Röhrenhof', 'Tube post mistress at Tube Court'),
      palette: P('#2a3a4a', '#1a2430', '#b08a40') },
    titel: t('Kapseln ohne Empfänger', 'Capsules Without Recipients'),
    kurz: t('Vier Rohrpostkapseln sind durch den Schacht nach unten gefallen statt nach oben. Sie liegen in der Sortiergrube und im Nullfundament, und Wanda Steeg will sie zustellen, bevor sie jemand anderes öffnet.',
      'Four tube post capsules fell down the shaft instead of up. They lie in the Sorting Pit and the Null Foundation, and Wanda Steeg wants to deliver them before anyone else opens them.'),
    anfang: t('Eine Frau in Uniform steht vor einer Wand aus Messingrohren und klopft eines nach dem anderen ab. „Steeg, Rohrpost. Jede Kapsel aus Calderwick geht nach oben, so ist das gebaut. Letzte Woche sind vier nach unten gefallen. Ich höre sie noch klappern, drei in der Sortiergrube, eine tief im Nullfundament. Es sind Kapseln von Gefallenen an die, die oben geblieben sind. Wenn sie da unten liegen bleiben, stellt sie keiner zu.“',
      'A woman in uniform stands before a wall of brass pipes, tapping them one after another. "Steeg, tube post. Every capsule from Calderwick goes up, that\'s how it\'s built. Last week four fell down. I can still hear them rattling, three in the Sorting Pit, one deep in the Null Foundation. They\'re capsules from the fallen to the ones who stayed up there. If they stay down there, nobody delivers them."'),
    annehmen: t('Ich hole die vier Kapseln herauf.', 'I\'ll bring the four capsules up.'),
    annahme: t('„Öffne sie ruhig, wenn du musst. Ich frage nur, ob du sie wieder zugeschraubt hast.“', '"Open them if you must. I\'ll only ask whether you screwed them shut again."'),
    seiten: [
      { karte: 'cw_sortiergrube', titel: t('Kapsel im Sortierschacht', 'Capsule in the Sorting Shaft'),
        text: t('„An Lisbeth, Turmgasse 4, oben. Ich bin unten gut angekommen. Es ist kalt, aber sie geben einem Arbeit. Sag den Kindern, ich bin auf Reisen.“ Die Kapsel ist verbeult, als hätte jemand sie lange festgehalten.',
          '"To Lisbeth, Tower Lane 4, up above. I arrived safely down here. It\'s cold, but they give you work. Tell the children I\'m travelling." The capsule is dented, as if someone held on to it for a long time.') },
      { karte: 'cw_sortiergrube', titel: t('Kapsel zwischen den Säcken', 'Capsule among the Sacks'),
        text: t('Ein Antrag an das Kronenarchiv: „Ich bitte um Rückgabe meines Namens. Ich habe ihn nicht verwirkt, ich bin nur gefallen.“ Quer darüber gestempelt: „Zurück an Absender. Absender unbekannt.“',
          'A petition to the Crown Archive: "I request the return of my name. I did not forfeit it, I only fell." Stamped across it: "Return to sender. Sender unknown."') },
      { karte: 'cw_sortiergrube', titel: t('Kapsel unter der Rutsche', 'Capsule under the Chute'),
        text: t('Keine Nachricht, nur ein Ring und ein Zettel: „Falls ich es nicht nach oben schaffe, gib ihn jemandem, der es schafft.“',
          'No message, only a ring and a slip: "If I don\'t make it up, give it to someone who does."') },
      { karte: 'cw_nullfundament', titel: t('Kapsel im Nullfundament', 'Capsule in the Null Foundation'),
        text: t('„An die Verwaltung der Himmelsstadt. Wir wissen, was ihr mit den Namen macht. Wir zählen mit.“ Darunter zwölf Striche und eine Unterschrift, die das Fundament halb gefressen hat.',
          '"To the administration of the Sky City. We know what you do with the names. We are counting too." Below it twelve strokes and a signature the foundation has half eaten.') },
    ],
    abschluss: { wahl: t('Die vier Kapseln abgeben.', 'Hand over the four capsules.'),
      text: t('Wanda schraubt jede Kapsel auf, nickt und schraubt sie wieder zu. Drei schiebt sie ins Rohr nach oben, die vierte steckt sie in ihre Jackentasche. „Die stelle ich persönlich zu“, sagt sie. Sie zahlt dich aus dem Portofonds und legt einen Satz Freimarken dazu.',
        'Wanda unscrews each capsule, nods and screws it shut again. Three she pushes into the pipe going up, the fourth she tucks into her jacket pocket. "That one I\'ll deliver in person," she says. She pays you from the postage fund and adds a sheet of free stamps.') },
    pfade: [
      { paar: 'faden', wahl: t('Pfadhandlung: Jeder Kapsel ihren Faden nach oben anknoten, damit sie ankommt.', 'Pathway action: Knot each capsule its thread upwards so it arrives.'),
        text: t('Von jeder Kapsel geht ein dünner Faden zu dem Menschen, an den sie gerichtet ist. Drei führen nach oben, einer ist schon abgerissen. Du knotest die drei an die Rohre, damit nichts mehr herunterfällt. Dein Trank in dir wird ruhiger.',
          'A thin thread runs from each capsule to the person it is meant for. Three lead upwards, one has already snapped. You knot the three to the pipes so nothing falls down again. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Die Kapseln selbst hinauftragen, bis zur obersten Station.', 'Pathway action: Carry the capsules up yourself, to the topmost station.'),
        text: t('Du wiegst ab, was jede Kapsel trägt, und schleppst sie die Leitern hinauf bis zur obersten Rohrpoststation, wo der Schacht nach oben anfängt. Wanda sieht dir nach und salutiert. Dein Trank in dir wird ruhiger.',
          'You weigh what each capsule carries and haul them up the ladders to the topmost tube post station, where the shaft upwards begins. Wanda watches you go and salutes. The potion inside you settles.') },
    ],
    lohn: { geld: 4500, items: { geisteressenz: 2, nebeltau: 2 }, digest: 2, seiteDigest: 0.5 },
  },
  {
    id: 'witwentinte', stadt: 'cw', karte: 'cw_witwenterrasse',
    geber: { art: 'npc', sheet: 'fest_laternennacht_gast_3_walk', name: t('Witwe Agathe Rusk', 'Widow Agathe Rusk'), rolle: t('Hüterin der Witwentafel', 'Keeper of the Widows\' Board'),
      palette: P('#2a2a2e', '#18181c', '#8a7a8a', '#e0c8b0', '#9a9a9a') },
    titel: t('Tinte für die Witwentafel', 'Ink for the Widows\' Board'),
    kurz: t('Auf der Witwenterrasse verblassen die Namen auf der Tafel der Gefallenen, kaum dass sie geschrieben sind. Agathe Rusk sagt, nur die Tinte aus den Durchschlägen der Sortiergrube hält.',
      'On the Widows\' Terrace the names on the board of the fallen fade almost as soon as they are written. Agathe Rusk says only the ink from the Carbon Copies in the Sorting Pit will hold.'),
    anfang: t('Eine alte Frau in Schwarz steht vor einer Holztafel voller blasser Striche und hält eine leere Feder. „Rusk. Hier schreiben wir die Namen an, die oben gestrichen werden. Jeden Morgen sind sie blasser, und nach einer Woche sind sie fort. Gewöhnliche Tinte vergisst. Aber die Durchschläge unten in der Sortiergrube, die tragen Tinte in sich, die nichts vergisst, weil sie alles kopiert. Drei Tintenkuchen, und die Tafel hält wieder.“',
      'An old woman in black stands before a wooden board full of faded strokes, holding an empty pen. "Rusk. Here we write up the names that are struck off up there. Every morning they are paler, and after a week they are gone. Ordinary ink forgets. But the Carbon Copies down in the Sorting Pit carry ink that forgets nothing, because it copies everything. Three ink cakes, and the board will hold again."'),
    annehmen: t('Drei Tintenkuchen. Abgemacht.', 'Three ink cakes. Deal.'),
    annahme: t('„Die Durchschläge in der Sortiergrube. Sie sehen aus wie du, wenn du lange genug hinsiehst. Sieh nicht zu lange hin.“', '"The Carbon Copies in the Sorting Pit. They look like you if you stare long enough. Don\'t stare too long."'),
    liefern: { items: { vi_m_tintenkuchen: 3 }, was: t('3× Tintenkuchen', '3× Ink Cake') },
    abschluss: { wahl: t('Drei Tintenkuchen abgeben.', 'Hand over three ink cakes.'),
      text: t('Agathe reibt die Tinte an, taucht die Feder ein und zieht den ersten Namen nach. Er wird schwarz und bleibt es. Die anderen Witwen kommen aus den Türen, eine nach der anderen, und stellen sich hinter sie. Agathe zahlt dich aus der Kasse der Terrasse.',
        'Agathe grinds the ink, dips the pen and traces the first name. It turns black and stays that way. The other widows come out of their doors, one after another, and stand behind her. Agathe pays you from the terrace fund.') },
    pfade: [
      { paar: 'sud', wahl: t('Pfadhandlung: Die Tinte einkochen, bis sie in das Holz zieht.', 'Pathway action: Boil the ink down until it soaks into the wood.'),
        text: t('Du kochst die Tinte mit Ruß und einem Rest Moorwasser ein, bis sie dick wird wie Teer, und streichst sie in die Maserung. Die Namen sitzen jetzt im Holz, nicht mehr darauf. Dein Trank in dir wird ruhiger.',
          'You boil the ink down with soot and a dash of bog water until it is thick as tar, and brush it into the grain. The names now sit inside the wood, no longer on top of it. The potion inside you settles.') },
      { paar: 'faden', wahl: t('Pfadhandlung: Jeden Namen an den Menschen knüpfen, der ihn trug.', 'Pathway action: Tie every name to the person who bore it.'),
        text: t('Hinter jedem blassen Strich hängt ein Faden ins Leere. Du knüpfst ihn an den Namen auf der Tafel, einen nach dem anderen, bis die Tafel voller feiner Linien ist, die nur du siehst. Dein Trank in dir wird ruhiger.',
          'Behind every faded stroke a thread hangs into nothing. You tie it to the name on the board, one after another, until the board is full of fine lines only you can see. The potion inside you settles.') },
    ],
    lohn: { geld: 4000, items: { silberstaub: 2, nebeltau: 2, geisteressenz: 1 }, digest: 2 },
  },
  {
    id: 'kabinenkasse', stadt: 'cw', karte: 'cw_nullfundament',
    geber: { art: 'fund', sprite: 'G_loot_truhe', name: t('Kasse der abgestürzten Kabine', 'Fare Box of the Fallen Cabin'), prompt: t('Kasse untersuchen', 'Examine fare box') },
    titel: t('Die Kasse der abgestürzten Kabine', 'The Fare Box of the Fallen Cabin'),
    kurz: t('Im Nullfundament liegen die Reste einer Seilbahnkabine, die nie oben ankam. Ihre Kasse ist noch verschlossen, und ein Seilbahnwächter lässt niemanden an sie heran.',
      'In the Null Foundation lie the remains of a cable car cabin that never arrived at the top. Its fare box is still locked, and a Cable Warden lets no one near it.'),
    anfang: t('Zwischen zerborstenen Fensterrahmen und einem Knäuel Stahlseil steht eine Kassenkiste mit Messingbeschlag. Auf dem Deckel: „Fahrt 7, aufwärts. Fahrgäste: 12.“ Die Kiste ist schwer, und von unten klappert Münzgeld. Hinter dir surrt ein Seil. Ein Seilbahnwächter hat sich zwischen dich und den Ausgang gestellt.',
      'Among shattered window frames and a tangle of steel cable stands a fare box with brass fittings. On the lid: "Run 7, upward. Passengers: 12." The box is heavy, and coins rattle inside. Behind you a cable hums. A Cable Warden has placed itself between you and the exit.'),
    annehmen: t('Erst der Wächter, dann die Kasse.', 'The warden first, then the fare box.'),
    annahme: t('Du ziehst dich zurück. Solange der Kabinenhüter seine Runde dreht, bekommst du die Kasse nicht auf.', 'You back away. As long as the Cabin Keeper makes its rounds, you won\'t get the box open.'),
    ziel: { base: 'vg_cw_seilbahnwaechter', name: t('Der Kabinenhüter', 'The Cabin Keeper'),
      intro: t('Der Kabinenhüter klinkt sich aus dem Seil und kommt auf dich zu. An seinem Gurt hängt eine Fahrkartenzange, und er hält sie dir hin, als wolle er deine Karte sehen.',
        'The Cabin Keeper unhooks itself from the cable and comes towards you. A ticket punch hangs from its belt, and it holds it out as if it wanted to see your ticket.'),
      sieg: t('Der Kabinenhüter fällt in sich zusammen, und das Seil hört auf zu summen. Die Fahrkartenzange rollt bis vor die Kasse.',
        'The Cabin Keeper collapses, and the cable stops humming. The ticket punch rolls up to the fare box.') },
    abschluss: { wahl: t('Die Kasse aufbrechen.', 'Break open the fare box.'),
      text: t('In der Kasse liegen zwölf Fahrkarten, alle gelocht, und ein Beutel mit dem Fahrgeld. Unter den Karten ein Zettel des Kontrolleurs: „Fahrt 7 nicht aufwärts freigegeben. Trotzdem abgefahren.“ Das Geld gehört niemandem mehr.',
        'Inside the box lie twelve tickets, all punched, and a bag of fares. Beneath the tickets a note from the inspector: "Run 7 not cleared for ascent. Departed anyway." The money belongs to no one any more.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Das Schloss mit deinem Pfad öffnen und die zwölf Namen lesen.', 'Pathway action: Open the lock with your pathway and read the twelve names.'),
        text: t('Licht oder Schlüssel, die Kasse gibt nach, und auf der Rückseite jeder Fahrkarte erscheint ein Name, den die Tinte bis eben verborgen hielt. Du bringst sie den Witwen auf der Terrasse. Dein Trank in dir wird ruhiger.',
          'Light or key, the box gives way, and on the back of each ticket a name appears that the ink kept hidden until now. You take them to the widows on the terrace. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Die Kabinentür aus dem Schutt stemmen und darunter nachsehen.', 'Pathway action: Heave the cabin door out of the rubble and look beneath it.'),
        text: t('Du stemmst die Kabinentür hoch, die keiner allein heben sollte. Darunter liegt der Kontrolleur, oder was das Fundament von ihm übrig ließ, und in seiner Hand ein Fahrtenbuch mit allen Abfahrten des Tages. Dein Trank in dir wird ruhiger.',
          'You heave up the cabin door that no one should lift alone. Beneath it lies the inspector, or what the foundation left of him, and in his hand a logbook with every departure of the day. The potion inside you settles.') },
    ],
    lohn: { geld: 6500, items: { geisteressenz: 3, silberstaub: 2 }, digest: 2.5 },
  },
  // --- Varrowmouth (Kapitel 7)-------------------------------------------------------------------------------
  {
    id: 'netz', stadt: 'vm', karte: 'vm_stegviertel',
    geber: { art: 'npc', einwohner: 'vme_netzflickerin', name: t('Netzflickerin Ama Sorr', 'Net Mender Ama Sorr'), rolle: t('Netzflickerin im Stegviertel', 'Net mender in the Pier Quarter') },
    titel: t('Das Netz voller Namen', 'The Net Full of Names'),
    kurz: t('Ama Sorrs bestes Netz treibt im Wrackfeld. Ein Ankertau hat es sich um die Haken gewickelt und zieht es bei jeder Ebbe tiefer in den Schlick.',
      'Ama Sorr\'s best net is drifting in the Wreck Field. An Anchor Rope has wound it round its hooks and drags it deeper into the mud with every low tide.'),
    anfang: t('Ama Sorr sitzt zwischen leeren Netzrahmen und flickt nichts. „Mein großes Netz ist weg. Kein Sturm, kein Dieb. Ein Tau ist bei Ebbe über den Steg gekrochen, hat es gepackt und ins Wrackfeld gezogen. In dem Netz hängen vierzig Jahre Knoten, und in jedem Knoten ein Name, den ich mir merken wollte. Hol es zurück, bevor die Flut es ganz nimmt.“',
      'Ama Sorr sits among empty net frames, mending nothing. "My big net is gone. No storm, no thief. A rope crawled over the pier at low tide, grabbed it and dragged it into the Wreck Field. Forty years of knots hang in that net, and in every knot a name I wanted to remember. Bring it back before the tide takes it for good."'),
    annehmen: t('Ich hole dein Netz aus dem Wrackfeld.', 'I\'ll get your net out of the Wreck Field.'),
    annahme: t('„Geh bei Ebbe über den Oststeg. Das Tau erkennst du an meinem Netz, es trägt es wie einen Mantel. Und schneid nichts durch, was du nicht wieder knoten kannst.“',
      '"Go over the east pier at low tide. You\'ll know the rope by my net, it wears it like a coat. And don\'t cut anything you can\'t knot again."'),
    ziel: { base: 'vme_tauwerk', karte: 'vm_wrackfeld', name: t('Der Netzräuber', 'The Net Thief'),
      intro: t('Ein Ankertau richtet sich aus dem Schlick auf, eingewickelt in ein Netz voller Knoten. Die Haken an seinen Enden tasten nach dir wie Finger, die etwas zählen.',
        'An anchor rope rises from the mud, wrapped in a net full of knots. The hooks at its ends feel for you like fingers counting something.'),
      sieg: t('Der Netzräuber fällt schlaff in den Schlick. Das Netz bleibt heil, und in den Knoten glitzert das Salz wie Schrift.',
        'The Net Thief falls limp into the mud. The net stays whole, and the salt glitters in the knots like writing.') },
    abschluss: { wahl: t('Das Netz ist zurück.', 'The net is back.'),
      text: t('Ama breitet das Netz über die Rahmen und fährt mit dem Daumen über die Knoten, einen nach dem anderen. Bei manchen lächelt sie, bei einem hält sie inne. „Alle noch da.“ Sie zahlt dich aus ihrer Flickkasse und legt Trockenfisch für den Weg dazu.',
        'Ama spreads the net over the frames and runs her thumb over the knots, one after another. At some she smiles, at one she pauses. "All still there." She pays you from her mending box and adds dried fish for the road.') },
    pfade: [
      { paar: 'faden', wahl: t('Pfadhandlung: Die Knoten, die das Tau gelockert hat, wieder festziehen.', 'Pathway action: Tighten the knots the rope has loosened.'),
        text: t('Du siehst, welche Knoten nachgeben werden und wann, und ziehst sie fest, bevor die Frist abläuft. Ama sieht dir zu und sagt kein Wort, bis du fertig bist. Dein Trank in dir wird ruhiger.',
          'You see which knots will give and when, and pull them tight before their time runs out. Ama watches you and says nothing until you are done. The potion inside you settles.') },
      { paar: 'stimme', wahl: t('Pfadhandlung: Die Namen in den Knoten laut aussprechen.', 'Pathway action: Speak the names in the knots aloud.'),
        text: t('Jeder Knoten hat einen Nachhall, und du gibst ihm eine Stimme. Name um Name sprichst du in die Halle, bis Ama mitspricht. Die Netzrahmen summen. Dein Trank in dir wird ruhiger.',
          'Every knot has an echo, and you give it a voice. Name after name you speak into the hall until Ama speaks along. The net frames hum. The potion inside you settles.') },
    ],
    lohn: { geld: 6000, items: { vmi_trockenfisch: 3, geisteressenz: 2 }, digest: 2 },
  },
  {
    id: 'lampenoel', stadt: 'vm', karte: 'vm_stegviertel',
    geber: { art: 'npc', einwohner: 'vme_fischer', name: t('Fischer Joss Brack', 'Fisherman Joss Brack'), rolle: t('Fischer im Stegviertel', 'Fisherman in the Pier Quarter') },
    titel: t('Öl für die Flutlaternen', 'Oil for the Tide Lanterns'),
    kurz: t('Joss Brack fischt bei Flut im Laternenschein. Seit die Gezeitenläufer über die Stege staken, saufen sie ihm das Lampenöl aus den Kannen.',
      'Joss Brack fishes by lantern light at high tide. Since the Tide Runners started stalking over the piers, they drink the lamp oil out of his cans.'),
    anfang: t('Joss Brack hält eine leere Ölkanne hoch und schüttelt sie. „Nichts. Bei Flut fangen wir im Licht, die Fische kommen zur Laterne. Aber seit die Stelzendinger über die Stege laufen, ist jede Kanne morgens leer. Die trinken das Öl, glaub ich. Bring mir drei Kannen voll, dann fahr ich wieder raus.“',
      'Joss Brack holds up an empty oil can and shakes it. "Nothing. At high tide we fish by light, the fish come to the lantern. But since those stilt things started walking the piers, every can is empty by morning. They drink the oil, I reckon. Bring me three full cans and I\'ll go out again."'),
    annehmen: t('Drei Kannen Lampenöl. Abgemacht.', 'Three cans of lamp oil. Deal.'),
    annahme: t('„Die Gezeitenläufer tragen es in sich, wenn sie fallen, läuft es aus. Bei Flut, auf den Stegen. Oder draußen auf der Leuchtbank, wenn du je dahin kommst.“',
      '"The Tide Runners carry it inside them, when they fall it runs out. At high tide, on the piers. Or out on the Lighthouse Bank, if you ever get there."'),
    liefern: { items: { lampenoel: 3 }, was: t('3× Lampenöl', '3× Lamp Oil') },
    abschluss: { wahl: t('Drei Kannen Lampenöl abgeben.', 'Hand over three cans of lamp oil.'),
      text: t('Joss füllt die Laternen, hängt sie an den Bug und zündet sie an. Unter dem Steg sammeln sich die ersten Fische im Licht. „Heute Nacht wird gegessen“, sagt er und drückt dir sein Erspartes in die Hand.',
        'Joss fills the lanterns, hangs them at the bow and lights them. Under the pier the first fish gather in the light. "Tonight we eat," he says, pressing his savings into your hand.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Ein Licht in seine Laternen legen, das kein Läufer trinken kann.', 'Pathway action: Put a light in his lanterns that no runner can drink.'),
        text: t('Du legst ein Stück deines Lichts in die Laternen, oder du schließt die Flamme darin ein, sodass nur Joss sie öffnen kann. Sie brennen ohne Öl weiter. Dein Trank in dir wird ruhiger.',
          'You lay a piece of your light into the lanterns, or lock the flame inside so only Joss can open them. They burn on without oil. The potion inside you settles.') },
      { paar: 'sud', wahl: t('Pfadhandlung: Aus Fischtran ein Öl kochen, das die Läufer meiden.', 'Pathway action: Boil an oil from fish tran that the runners avoid.'),
        text: t('Aus Tran, Salz und Schlick kochst du ein Öl, das brennt wie gewöhnliches, aber nach Moor riecht. Joss schnuppert und verzieht das Gesicht. „Die Biester auch“, sagst du. Dein Trank in dir wird ruhiger.',
          'From tran, salt and mud you brew an oil that burns like any other but smells of bog. Joss sniffs and pulls a face. "So will the beasts," you say. The potion inside you settles.') },
    ],
    lohn: { geld: 5000, items: { vmi_reeder_tinktur: 2, nebeltau: 2 }, digest: 2 },
  },
  {
    id: 'botschaften', stadt: 'vm', karte: 'vm_schlickgassen',
    geber: { art: 'npc', einwohner: 'vme_schlicklaeuferin', name: t('Schlickläuferin Nim Corrow', 'Mud Runner Nim Corrow'), rolle: t('Botenläuferin in den Schlickgassen', 'Message runner in the Mud Lanes') },
    titel: t('Botschaften im Schlick', 'Messages in the Mud'),
    kurz: t('Nim Corrow hat auf ihrem letzten Lauf vier Botschaften verloren. Sie liegen irgendwo in der Stadt, zwei davon nur bei Ebbe zu sehen.',
      'Nim Corrow lost four messages on her last run. They lie somewhere in the city, two of them only visible at low tide.'),
    anfang: t('Eine junge Frau mit schlammverschmierten Beinen bis zu den Knien sitzt auf einer Treppe und zählt an den Fingern ab. „Corrow. Ich laufe die Botschaften, schneller als jedes Boot. Gestern bin ich stehen geblieben, nur einmal, und die Tasche ist aufgegangen. Vier Briefe. Einer am Zollhafen unter dem Kai, einer zwischen den Pfählen im Stegviertel, einer oben in der Oberstraße, einer hier unten. Die unter den Stegen siehst du nur bei Ebbe.“',
      'A young woman, mud up to her knees, sits on a stair counting on her fingers. "Corrow. I run messages, faster than any boat. Yesterday I stopped, just once, and the bag came open. Four letters. One at the Customs Harbour under the quay, one between the piles in the Pier Quarter, one up on the High Street, one down here. The ones under the piers you only see at low tide."'),
    annehmen: t('Ich sammle die Briefe ein.', 'I\'ll collect the letters.'),
    annahme: t('„Lies sie ruhig. Die Leute schreiben hier sowieso nur, was sie nicht sagen können.“', '"Go on and read them. People here only write what they can\'t say anyway."'),
    seiten: [
      { karte: 'vm_zollhafen', ebbe: true, titel: t('Brief unter dem Kai', 'Letter under the Quay'),
        text: t('„An den Zoll: Mein Bruder ist vor zwölf Jahren über diesen Steg gekommen. Sein Eintrag fehlt. Bitte noch einmal prüfen.“ Darunter ein Stempel: Geprüft. Kein Eintrag.',
          '"To Customs: My brother came over this pier twelve years ago. His entry is missing. Please check again." Below it a stamp: Checked. No entry.') },
      { karte: 'vm_stegviertel', ebbe: true, titel: t('Brief zwischen den Pfählen', 'Letter between the Piles'),
        text: t('„Liebe Ama, ich habe deinen Knoten nicht vergessen. Ich weiß nur nicht mehr, wofür er war.“ Unterschrieben mit einem Namen, den das Wasser ausgewaschen hat.',
          '"Dear Ama, I haven\'t forgotten your knot. I just don\'t remember what it was for." Signed with a name the water has washed out.') },
      { karte: 'vm_oberstrasse', titel: t('Brief im Rinnstein', 'Letter in the Gutter'),
        text: t('Ein Schreiben der Reederei an den Pegelrat: „Die Wasserlinie bleibt, wo sie im Register steht. Wer anderes misst, misst falsch.“ Am Rand eine Notiz in Bleistift: „Er misst richtig.“',
          'A letter from the shipping company to the Gauge Council: "The waterline stays where the register puts it. Whoever measures otherwise measures wrong." In the margin a pencil note: "He measures right."') },
      { karte: 'vm_schlickgassen', titel: t('Brief auf der Schlicktreppe', 'Letter on the Mud Stair'),
        text: t('„Mama, wir haben oben ein Zimmer. Komm herauf, bevor die nächste Flut kommt. Du musst nichts mitbringen, nur deinen Namen.“',
          '"Mum, we have a room up top. Come up before the next tide. You don\'t need to bring anything, only your name."') },
    ],
    abschluss: { wahl: t('Die vier Briefe abgeben.', 'Hand over the four letters.'),
      text: t('Nim streicht den Schlick von den Umschlägen und steckt sie in eine neue Tasche, die sie diesmal zuknotet. „Jetzt laufe ich sie zu Ende. Ohne stehen zu bleiben.“ Sie gibt dir ihren Botenlohn für eine ganze Woche.',
        'Nim wipes the mud off the envelopes and puts them in a new bag, which she knots shut this time. "Now I\'ll finish the run. Without stopping." She gives you a whole week of runner\'s wages.') },
    pfade: [
      { paar: 'stimme', wahl: t('Pfadhandlung: Die Stimmen der Schreiber hören und Nim sagen, wer auf Antwort wartet.', 'Pathway action: Hear the writers\' voices and tell Nim who is waiting for an answer.'),
        text: t('Du hältst jeden Brief ans Ohr oder nimmst für einen Atemzug das Gesicht des Schreibers an. Zwei warten noch, zwei nicht mehr. Nim läuft die beiden zuerst. Dein Trank in dir wird ruhiger.',
          'You hold each letter to your ear, or wear the writer\'s face for the space of a breath. Two are still waiting, two no longer. Nim runs those two first. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Den Lauf selbst übernehmen und jeden Brief bis vor die Tür tragen.', 'Pathway action: Take over the run yourself and carry every letter to the door.'),
        text: t('Du wiegst ab, was jeder Brief wert ist, und trägst die Last bis vor die richtige Tür, auch die schwerste, die an den Zoll. Nim läuft neben dir her und lacht zum ersten Mal. Dein Trank in dir wird ruhiger.',
          'You weigh what each letter is worth and carry the burden to the right door, even the heaviest, the one to Customs. Nim runs beside you and laughs for the first time. The potion inside you settles.') },
    ],
    lohn: { geld: 5500, items: { bannsalz: 2, geisteressenz: 2 }, digest: 2, seiteDigest: 0.5 },
  },
  {
    id: 'sarg', stadt: 'vm', karte: 'vm_schlickgassen',
    geber: { art: 'fund', sprite: 'G_loot_truhe', name: t('Versalzener Sarg', 'Salt-Crusted Coffin'), prompt: t('Sarg untersuchen', 'Examine coffin') },
    titel: t('Der Sarg in den Schlickgassen', 'The Coffin in the Mud Lanes'),
    kurz: t('Ein Sarg vom Zollhafen ist mit der Flut in die Schlickgassen getrieben. Ein Salzbootsmann hat sich daneben gesetzt und hält Wache, als gehöre der Tote ihm.',
      'A coffin from the Customs Harbour drifted into the Mud Lanes on the tide. A Salt Boatswain has sat down beside it and keeps watch as if the dead man were his.'),
    anfang: t('Ein schlichter Sarg, halb im Schlick versunken, das Holz weiß vom Salz. Auf dem Deckel klebt ein Frachtschein: „Zollhafen, Platz drei. Empfänger: K. Ebber.“ Darunter ein Schloss, das jemand mit Salz zugeschmiert hat. Ein paar Schritte weiter knirscht es. Eine Gestalt aus Salzkruste sitzt auf einem Fass und dreht den Kopf zu dir.',
      'A plain coffin, half sunk in the mud, the wood white with salt. A freight slip is stuck to the lid: "Customs Harbour, berth three. Recipient: K. Ebber." Below it a lock someone has smeared shut with salt. A few steps on, something crunches. A figure of salt crust sits on a barrel and turns its head towards you.'),
    annehmen: t('Erst der Wächter, dann der Sarg.', 'The guard first, then the coffin.'),
    annahme: t('Du merkst dir die Stelle. Solange der Bootsmann Wache hält, kommst du nicht an den Deckel, und bei Flut ist hier alles unter Wasser.',
      'You mark the spot. As long as the boatswain keeps watch you can\'t get at the lid, and at high tide all of this is under water.'),
    ziel: { base: 'vme_salzkruste', name: t('Der Sargwächter', 'The Coffin Warden'),
      intro: t('Der Sargwächter steht auf. Die Kruste auf seinen Schultern trägt noch die Streifen einer Bootsmannsjacke, und er hebt die Faust, als wolle er salutieren.',
        'The Coffin Warden stands. The crust on his shoulders still bears the stripes of a boatswain\'s jacket, and he raises his fist as if to salute.'),
      sieg: t('Der Sargwächter zerfällt zu nassem Salz. Auf dem Sargdeckel bricht die Kruste vom Schloss.',
        'The Coffin Warden crumbles to wet salt. On the coffin lid the crust breaks away from the lock.') },
    abschluss: { wahl: t('Den Sarg öffnen.', 'Open the coffin.'),
      text: t('Im Sarg liegt kein Toter. Er ist bis oben gefüllt mit Zollware, die nie verzollt wurde: Münzen, Salzsäcke, Flaschen mit Reedersiegel. Jemand hat einen Sarg gewählt, weil ihn keiner öffnet. Du nimmst, was du tragen kannst.',
        'There is no corpse in the coffin. It is filled to the brim with goods that never paid duty: coins, salt sacks, bottles with the shipping company\'s seal. Someone chose a coffin because nobody opens one. You take what you can carry.') },
    pfade: [
      { paar: 'licht', wahl: t('Pfadhandlung: Das Schloss mit deinem Pfad öffnen und den wahren Absender finden.', 'Pathway action: Open the lock with your pathway and find the true sender.'),
        text: t('Licht oder Schlüssel, das Schloss gibt nach, und unter dem Frachtschein liegt ein zweiter: Absender die Reederei, Prüfer der Pegelrat. Du steckst ihn ein. Dein Trank in dir wird ruhiger.',
          'Light or key, the lock gives way, and beneath the freight slip lies a second one: sender the shipping company, inspector the Gauge Council. You pocket it. The potion inside you settles.') },
      { paar: 'last', wahl: t('Pfadhandlung: Den Sarg zum Zollhafen tragen und ihn Kolt Ebber übergeben.', 'Pathway action: Carry the coffin to the Customs Harbour and hand it to Kolt Ebber.'),
        text: t('Du stemmst den Sarg auf die Schultern und trägst ihn die Leiter hinauf, über die Stege, bis an Platz drei. Kolt Ebber sieht dich kommen und nimmt die Mütze ab. „Gestern war es umgekehrt“, sagt er. Dein Trank in dir wird ruhiger.',
          'You heave the coffin onto your shoulders and carry it up the ladder, over the piers, to berth three. Kolt Ebber sees you coming and takes off his cap. "Yesterday it was the other way round," he says. The potion inside you settles.') },
    ],
    lohn: { geld: 8000, items: { laeutersalz: 2, geisteressenz: 3 }, digest: 2.5 },
  },  // --- Varrowmouth, zweite Reihe: Entscheidungen mit Folgen ------------------------------------------------
  // Geber sind die übrigen Einwohner, jeder nur zu seiner Gezeit am Platz (geber.zeit). Am Ende steht eine Entscheidung
  // (wege): jeder Weg zahlt anders aus, setzt ein Folge-Flag und ändert den Alltagssatz des Einwohners und das Gerede der Stadt.
  // Die Zollbuch-Entscheidung öffnet in der Reederei-Kiste einen eigenen Weg.
  {
    id: 'zollbuch', stadt: 'vm', karte: 'vm_zollhafen',
    geber: { art: 'npc', einwohner: 'vme_zoellnerin', zeit: ['gezeit_flut'], name: t(`Zöllnerin Hesk Marr`, `Customs Officer Hesk Marr`), rolle: t(`Zöllnerin am Zollhafen, bucht bei Flut`, `Customs officer at the harbour, books at high tide`) },
    titel: t(`Ein Eintrag zu wenig`, `One Entry Short`),
    kurz: t(`Hesk Marr schließt bei Flut das Zollbuch, aber eine Kiste am Kai hat keinen Eintrag. Drei Zollmarken, verstreut über die Stadt, erzählen, wem sie gehört.`,
      `Hesk Marr closes the customs book at high tide, but a crate on the quay has no entry. Three customs tags, scattered across the city, tell whom it belongs to.`),
    anfang: t(`Hesk Marr steht am Zollpult, die Feder über dem Buch, und schreibt nicht. „Bei Flut kommen die Boote, bei Flut wird gebucht. Heute stimmt die Zahl nicht. Am Kai steht eine Kiste, die keiner gebracht hat und keiner abholt. Ohne Eintrag darf ich sie weder öffnen noch wegwerfen. Die Marken, die an ihr hingen, hat der Wind verteilt: eine unter dem Kai, eine im Stegviertel, eine oben in der Oberstraße. Bring sie mir, dann weiß ich, wohin mit ihr.“`,
      `Hesk Marr stands at the customs desk, pen above the book, not writing. "At high tide the boats come in, at high tide we book. Today the count is wrong. There's a crate on the quay that nobody brought and nobody collects. Without an entry I may neither open it nor throw it away. The tags that hung on it, the wind has scattered: one under the quay, one in the Pier Quarter, one up on the High Street. Bring them to me and I'll know where it belongs."`),
    annehmen: t(`Ich suche die Zollmarken.`, `I'll look for the customs tags.`),
    annahme: t(`„Die unter dem Kai siehst du nur bei Ebbe. Und mich findest du nur bei Flut hier am Pult. So ist das in Varrowmouth: Man trifft sich immer dazwischen.“`,
      `"The one under the quay you'll only see at low tide. And you'll only find me here at the desk at high tide. That's Varrowmouth: we always meet in between."`),
    seiten: [
      { karte: 'vm_zollhafen', ebbe: true, titel: t(`Zollmarke unter dem Kai`, `Customs Tag under the Quay`),
        text: t(`„Eingang: eine Kiste, Leinen, Seemannsgut. Absender: T. Wale, Deckhand, Stegviertel. Fahrgeld: entrichtet.“ Das Wort „Fahrgeld“ ist zweimal unterstrichen.`,
          `"Entry: one crate, linen, sailor's goods. Sender: T. Wale, deckhand, Pier Quarter. Fare: paid." The word "fare" is underlined twice.`) },
      { karte: 'vm_stegviertel', titel: t(`Zollmarke am Netzrahmen`, `Customs Tag on the Net Frame`),
        text: t(`Auf der Rückseite, in Kinderschrift: „Teo kommt zurück, wenn die Flut zurückkommt.“ Jemand hat später darunter geschrieben: „Zwölf Fluten. Dann hören wir auf zu zählen.“`,
          `On the back, in a child's hand: "Teo comes back when the tide comes back." Later someone wrote beneath it: "Twelve tides. Then we stop counting."`) },
      { karte: 'vm_oberstrasse', titel: t(`Zollmarke im Rinnstein der Oberstraße`, `Customs Tag in the High Street Gutter`),
        text: t(`Ein Stempel der Reederei: „Unverzollt. Eigentümer ohne Registerzeile. Ware fällt an die Reederei.“ Darunter die Unterschrift eines Schreibers, der sich nicht die Mühe gemacht hat, den Namen richtig zu schreiben.`,
          `A shipping company stamp: "Duty unpaid. Owner without register line. Goods fall to the company." Below it the signature of a clerk who didn't bother to spell the name right.`) },
    ],
    abschluss: { wahl: t(`Die drei Zollmarken vorlegen.`, `Present the three customs tags.`),
      text: t(`Hesk legt die Marken nebeneinander aufs Buch. „Teo Wale. Er hat sein Fahrgeld bezahlt, mit seinem Namen, wie alle hier. Und weil sein Name jetzt im Register liegt und nicht mehr bei ihm, sagt die Reederei, die Kiste gehört niemandem.“ Sie tippt mit der Feder auf die leere Zeile. „Seine Schwester schreibt jedes Jahr an den Zoll. Ich könnte ihn nachtragen. Oder ich tue, was die Vorschrift sagt. Was meinst du?“`,
        `Hesk lays the tags side by side on the book. "Teo Wale. He paid his fare with his name, like everyone here. And because his name now lies in the register and no longer with him, the company says the crate belongs to nobody." She taps the empty line with her pen. "His sister writes to Customs every year. I could enter him after the fact. Or I do what the rules say. What do you think?"`) },
    pfade: [],
    wege: [
      { key: 'nachtragen', folge: ['nba_zollbuch_nachgetragen'],
        wahl: t(`„Trag ihn nach. Die Kiste geht an seine Schwester.“`, `"Enter him. The crate goes to his sister."`),
        text: t(`Hesk taucht die Feder ein und schreibt, langsam, Buchstabe für Buchstabe: Teo Wale, Deckhand, angekommen. Draußen schlägt die Flut gegen den Kai, als hätte sie es gelesen. „Das kostet mich meine Prämie“, sagt sie. „Und es war jede Münze wert.“ Sie gibt dir, was in ihrer Pultlade liegt.`,
          `Hesk dips the pen and writes, slowly, letter by letter: Teo Wale, deckhand, arrived. Outside the tide slaps against the quay as if it had read it. "That costs me my bonus," she says. "And it was worth every coin." She gives you what's in her desk drawer.`),
        lohn: { geld: 4500, items: { bannsalz: 2, geisteressenz: 2 }, digest: 2.5 },
        satz: t(`„Ein Eintrag mehr im Buch. Es ist schwerer geworden, und ich schlafe besser.“`, `"One more entry in the book. It's got heavier, and I sleep better."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Die Marr hat einen nachgetragen, der seit zwölf Jahren fehlt. Die Reederei schäumt.`, `Marr entered someone who's been missing for twelve years. The company is fuming.`) } },
      { key: 'reederei',
        wahl: t(`„Halt dich an die Vorschrift. Die Kiste fällt an die Reederei.“`, `"Stick to the rules. The crate falls to the company."`),
        text: t(`Hesk nickt, als hätte sie die Antwort erwartet, und stempelt die Kiste ab. Ein Reedereiknecht holt sie noch vor der Ebbe. Er lässt einen Finderlohn da, mehr als Hesk im Monat verdient. Sie schiebt ihn dir hin, ohne hinzusehen. „Dein Fund. Nimm ihn mit.“`,
          `Hesk nods as if she had expected the answer and stamps the crate. A company hand collects it before low tide. He leaves a finder's fee, more than Hesk earns in a month. She pushes it across to you without looking. "Your find. Take it with you."`),
        lohn: { geld: 7500, items: { vmi_reeder_tinktur: 2, geisteressenz: 1 }, digest: 2 },
        satz: t(`„Alles nach Vorschrift. Die Schwester hat wieder geschrieben. Ich habe wieder gestempelt.“`, `"All by the rules. The sister wrote again. I stamped again."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Wieder eine Kiste an die Reederei. Was keinen Namen hat, hat bald einen Besitzer.`, `Another crate to the company. Whatever has no name soon has an owner.`) } },
      { key: 'stimme', paar: 'stimme', folge: ['nba_zollbuch_nachgetragen'],
        wahl: t(`Pfadhandlung: Teo Wales Stimme aus der Kiste holen und ihn selbst sagen lassen, wem sie gehört.`, `Pathway action: Draw Teo Wale's voice from the crate and let him say whose it is.`),
        text: t(`Du legst die Hand auf das Holz und hörst den Nachhall, den ein Mensch in seinen Sachen lässt, oder du trägst für einen Atemzug sein Gesicht. „Für Lin“, sagst du mit einer Stimme, die nicht deine ist. Hesk schreibt es ins Buch, Wort für Wort, und darunter seinen Namen. Dein Trank in dir wird ruhiger.`,
          `You lay your hand on the wood and hear the echo a person leaves in their things, or you wear his face for the space of a breath. "For Lin," you say in a voice that isn't yours. Hesk writes it into the book, word for word, and his name beneath. The potion inside you settles.`),
        lohn: { geld: 5000, items: { bannsalz: 2, geisteressenz: 2 }, digest: 2 },
        satz: t(`„Der Tote hat mir selbst diktiert, wohin die Kiste geht. Genau so steht es jetzt im Buch.“`, `"The dead man dictated to me himself where the crate goes. That's exactly how the book has it now."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Am Zollpult hat gestern ein Toter gesprochen, sagt die Marr. Sie hat mitgeschrieben.`, `A dead man spoke at the customs desk yesterday, Marr says. She took it down.`) } },
    ],
  },
  {
    id: 'muschel', stadt: 'vm', karte: 'vm_wrackfeld',
    geber: { art: 'npc', einwohner: 'vme_muschelsammlerin', zeit: ['gezeit_ebbe'], name: t(`Muschelsammlerin Wren Tally`, `Shell Gatherer Wren Tally`), rolle: t(`Muschelsammlerin im Wrackfeld, nur bei Ebbe draußen`, `Shell gatherer in the Wreck Field, out only at low tide`) },
    titel: t(`Die Muschel, die ruft`, `The Shell That Calls`),
    kurz: t(`Wren Tally hat im Wrackfeld eine Muschel gefunden, in der ein Kind nach seiner Mutter ruft. Eine Krähenkönigin hat sie ihr gestohlen und hütet sie oben im Mast.`,
      `Wren Tally found a shell in the Wreck Field in which a child calls for its mother. A Crow Queen stole it from her and guards it up on the mast.`),
    anfang: t(`Wren Tally kniet im Schlick, hält leere Muscheln ans Ohr, eine nach der anderen, und legt jede enttäuscht zurück. „Gestern hatte ich sie. Eine graue, unscheinbare. Wenn man sie ans Ohr hält, ruft ein Kind ‚Mama‘, immer wieder, und es klingt, als stünde es gleich hinter einem. Dann kam der Schwarm. Die Königin hat sie mir aus der Hand gerissen und in ihren Mast getragen. Krähen sammeln, was glänzt. Die da sammelt, was ruft.“`,
      `Wren Tally kneels in the mud holding empty shells to her ear, one after another, putting each back disappointed. "Yesterday I had it. A grey, plain one. When you hold it to your ear a child calls 'Mama', again and again, and it sounds as if it were standing right behind you. Then the flock came. The queen tore it out of my hand and carried it up her mast. Crows collect what glitters. That one collects what calls."`),
    annehmen: t(`Ich hole dir die Muschel.`, `I'll get you the shell.`),
    annahme: t(`„Ich bin nur bei Ebbe hier draußen. Bei Flut gehört das Feld dem Meer, und ich gehöre ins Bett. Bring sie mir, bevor das Wasser kommt.“`,
      `"I'm only out here at low tide. At high tide the field belongs to the sea and I belong in bed. Bring it to me before the water comes."`),
    ziel: { base: 'vme_hafenkraehe', name: t(`Die Muschelkönigin`, `The Shell Queen`),
      intro: t(`Die Krähen über dem Mast verstummen alle zugleich. Ihre Königin sitzt auf einem Nest aus Knöpfen, Ringen und Muscheln, und zwischen ihren Krallen ruft etwas leise nach seiner Mutter.`,
        `The crows above the mast all fall silent at once. Their queen sits on a nest of buttons, rings and shells, and between her claws something calls softly for its mother.`),
      sieg: t(`Die Muschelkönigin stürzt in den Schlick. Aus ihrem Nest rollt eine graue Muschel und ruft weiter, als wäre nichts geschehen.`,
        `The Shell Queen tumbles into the mud. A grey shell rolls out of her nest and keeps calling as if nothing had happened.`) },
    abschluss: { wahl: t(`Wren die Muschel zeigen.`, `Show Wren the shell.`),
      text: t(`Wren hält die Muschel ans Ohr und schließt die Augen. Lange sagt sie nichts. „Ich kenne die Stimme“, sagt sie dann. „Ich weiß nur nicht, woher. Pell sagt, solche Muscheln gehören zurück ins Meer, sonst erreicht das Kind nie die richtige Mutter. Die Apothekerin der Reederei zahlt gut für alles, was spricht. Und ich …“ Sie lacht unsicher. „Ich würde sie gern behalten.“`,
        `Wren holds the shell to her ear and closes her eyes. For a long time she says nothing. "I know the voice," she says then. "I just don't know where from. Pell says shells like this belong back in the sea, or the child never reaches the right mother. The company's apothecary pays well for anything that speaks. And I …" She laughs uncertainly. "I'd like to keep it."`) },
    pfade: [],
    wege: [
      { key: 'meer',
        wahl: t(`„Gib sie dem Meer zurück.“`, `"Give it back to the sea."`),
        text: t(`Ihr geht gemeinsam bis an die Kante, wo der Schlick in Wasser übergeht. Wren legt die Muschel hinein, und für einen Moment ruft es lauter, dann leiser, dann gar nicht mehr. Irgendwo draußen, sehr weit weg, antwortet jemand. Wren wischt sich die Hände an der Schürze ab und gibt dir ihren Tagesfund.`,
          `You walk together to the edge where the mud turns to water. Wren lays the shell in, and for a moment it calls louder, then softer, then not at all. Somewhere out there, very far away, someone answers. Wren wipes her hands on her apron and gives you her day's finds.`),
        lohn: { geld: 5000, items: { nebeltau: 2, geisteressenz: 2 }, digest: 2.5 },
        satz: t(`„Seit die Muschel im Meer ist, ruft keine mehr. Ich weiß nicht, ob mich das freut.“`, `"Since the shell went into the sea, none of them call any more. I don't know whether that pleases me."`),
        gerede: { karte: 'vm_stegviertel', text: t(`Draußen im Wrackfeld hat gestern das Wasser geantwortet. Wren Tally schwört es.`, `Out in the Wreck Field the water answered yesterday. Wren Tally swears it.`) } },
      { key: 'behalten',
        wahl: t(`„Behalt sie, Wren.“`, `"Keep it, Wren."`),
        text: t(`Wren steckt die Muschel in ihre Schürzentasche, ganz oben, wo sie sie hören kann. „Ich antworte ihr“, sagt sie. „Irgendwer muss.“ Sie drückt dir ihren Notgroschen in die Hand und dazu ein Säckchen Salz, das sie für schlechte Tage aufgehoben hat.`,
          `Wren slips the shell into her apron pocket, at the very top where she can hear it. "I'll answer it," she says. "Someone has to." She presses her rainy-day money into your hand, and with it a little bag of salt she had been saving for bad days.`),
        lohn: { geld: 6000, items: { laeutersalz: 2, geisteressenz: 2 }, digest: 2 },
        satz: t(`„Sie ruft immer noch. Ich antworte jetzt. Manchmal glaube ich, sie hört mich.“`, `"It still calls. I answer now. Sometimes I think it hears me."`),
        gerede: { karte: 'vm_stegviertel', text: t(`Die Muschelsammlerin redet mit ihrer Schürze. Lasst sie, sie ist glücklich.`, `The shell gatherer talks to her apron. Leave her be, she's happy.`) } },
      { key: 'apotheke',
        wahl: t(`„Verkauf sie an die Reederei-Apotheke.“`, `"Sell it to the company apothecary."`),
        text: t(`Wren zögert, dann gibt sie dir die Muschel. Die Apothekerin wiegt sie in der Hand, hält sie ans Ohr, und ihr Gesicht wird für einen Moment weich. Dann zahlt sie, ohne zu handeln. Wren nimmt ihren Anteil und sieht dich nicht an. „Es war nur eine Muschel“, sagt sie.`,
          `Wren hesitates, then hands you the shell. The apothecary weighs it in her hand, holds it to her ear, and for a moment her face goes soft. Then she pays without haggling. Wren takes her share and doesn't look at you. "It was only a shell," she says.`),
        lohn: { geld: 8000, items: { vmi_reeder_tinktur: 2 }, digest: 2 },
        satz: t(`„Ich halte keine Muscheln mehr ans Ohr. Die Apothekerin, hört man, hält ihre jede Nacht.“`, `"I don't hold shells to my ear any more. The apothecary, they say, holds hers every night."`),
        gerede: { karte: 'vm_oberstrasse', text: t(`Aus dem Fenster der Reederei-Apotheke ruft nachts ein Kind. Die Apothekerin sagt, das sei der Wind.`, `At night a child calls from the window of the company apothecary. The apothecary says it's the wind.`) } },
      { key: 'faden', paar: 'faden',
        wahl: t(`Pfadhandlung: Dem Ruf zurück folgen, bis zu dem Tag, an dem er gerufen wurde.`, `Pathway action: Follow the call back to the day it was called.`),
        text: t(`Du nimmst den Faden des Rufs auf und gehst ihn zurück, Flut um Flut, bis zu einem Steg vor vierzig Jahren. Ein kleines Mädchen steht dort und ruft nach seiner Mutter, die mit dem letzten Boot ohne Namen fortgefahren ist. Das Mädchen ist Wren. Du sagst es ihr, und sie hält die Muschel lange an die Brust. Dein Trank in dir wird ruhiger.`,
          `You pick up the thread of the call and walk it back, tide after tide, to a pier forty years ago. A little girl stands there calling for her mother, who left on the last boat without a name. The girl is Wren. You tell her, and she holds the shell against her chest for a long time. The potion inside you settles.`),
        lohn: { geld: 5500, items: { geisteressenz: 2, nebeltau: 1 }, digest: 2 },
        satz: t(`„Die Muschel ruft mit meiner Stimme. Das war ich, damals. Jetzt weiß ich wenigstens, wen ich suche.“`, `"The shell calls with my voice. That was me, back then. Now at least I know whom I'm looking for."`),
        gerede: { karte: 'vm_stegviertel', text: t(`Wren Tally sucht ihre Mutter. Nach vierzig Jahren. Sie fragt jedes Boot, das ohne Namen einläuft.`, `Wren Tally is looking for her mother. After forty years. She asks every boat that comes in without a name.`) } },
    ],
  },
  {
    id: 'ladung', stadt: 'vm', karte: 'vm_zollhafen',
    geber: { art: 'npc', einwohner: 'vme_schauermann', zeit: ['gezeit_ebbe'], name: t(`Schauermann Kolt Ebber`, `Docker Kolt Ebber`), rolle: t(`Schauermann am Zollhafen, lädt bei Ebbe`, `Docker at the harbour, loads at low tide`) },
    titel: t(`Die Kiste der Reederei`, `The Company Crate`),
    kurz: t(`Ein Springflutläufer hat Kolt Ebber bei Flut eine Reederei-Kiste vom Karren gerissen und ist damit ins Stegviertel gestakt. Bekommt die Reederei sie nicht zurück, streicht sie ihm den Monatslohn.`,
      `A Spring Tide Runner tore a company crate off Kolt Ebber's cart at high tide and stalked off into the Pier Quarter with it. If the company doesn't get it back, they'll dock his month's wages.`),
    anfang: t(`Kolt Ebber sitzt auf einem Poller und reibt sich die Schulter. „Bei Ebbe laden wir, wenn die Kähne trocken liegen. Gestern war ich zu langsam, und die Flut kam. Mit ihr so ein Stelzending, größer als die anderen. Hat sich eine Kiste von meinem Karren geschnappt und ist damit ins Stegviertel gestakt. Eine Reederei-Kiste, schwer wie Blei, und sie flüstert, wenn man sie trägt. Kriegt die Reederei sie nicht wieder, bin ich den Monat los.“`,
      `Kolt Ebber sits on a bollard rubbing his shoulder. "At low tide we load, when the barges lie dry. Yesterday I was too slow and the tide came in. With it one of those stilt things, bigger than the others. Snatched a crate off my cart and stalked off into the Pier Quarter with it. A company crate, heavy as lead, and it whispers when you carry it. If the company doesn't get it back, I lose the month."`),
    annehmen: t(`Ich hole die Kiste zurück.`, `I'll get the crate back.`),
    annahme: t(`„Das Ding kommt nur bei Flut, auf den Stegen im Stegviertel. Und mich findest du nur bei Ebbe am Kai. Bei Flut gibt es hier nichts zu laden.“`,
      `"The thing only comes at high tide, on the piers of the Pier Quarter. And you'll only find me at the quay at low tide. At high tide there's nothing to load here."`),
    ziel: { base: 'vme_gezeitenlaeufer', karte: 'vm_stegviertel', name: t(`Der Kistenläufer`, `The Crate Runner`),
      intro: t(`Auf Stelzen aus Treibholz stakt er über das Wasser, eine Kiste unter dem Arm wie einen Säugling. Die Kiste flüstert, und er neigt den Kopf, als höre er zu.`,
        `He stalks over the water on stilts of driftwood, a crate under his arm like an infant. The crate whispers, and he tilts his head as if listening.`),
      sieg: t(`Der Kistenläufer bricht zwischen den Pfählen ein. Die Kiste schlägt auf die Planken und springt auf. Darin liegen Pegelsteine, Dutzende, jeder mit einer eingemeißelten Wasserlinie, die höher steht als die im Register.`,
        `The Crate Runner crashes down between the piles. The crate hits the planks and bursts open. Inside lie gauge stones, dozens of them, each with a waterline chiselled into it that sits higher than the one in the register.`) },
    abschluss: { wahl: t(`Kolt von der Kiste erzählen.`, `Tell Kolt about the crate.`),
      text: t(`Kolt dreht einen Pegelstein in der Hand. „Die alten Marken vom Leuchtturmfuß. Die Reederei lässt sie zum Grenzzaun fahren und versenken.“ Er sieht zum Ratsgebäude hinauf. „Gebe ich sie zurück, behalte ich meinen Lohn, und keiner fragt. Wenn nicht, fragt bald jemand ganz anderes.“`,
        `Kolt turns a gauge stone in his hand. "The old marks from the lighthouse foot. The company has them carted to the border fence and sunk." He looks up at the council building. "If I give them back, I keep my wages and nobody asks. If not, soon someone quite different will be asking."`) },
    pfade: [],
    wege: [
      { key: 'zurueck',
        wahl: t(`„Gib sie der Reederei zurück. Dein Lohn geht vor.“`, `"Give them back to the company. Your wages come first."`),
        text: t(`Kolt nagelt die Kiste wieder zu, und ihr bringt sie gemeinsam zum Kontor. Der Reedereischreiber zählt die Steine, nickt und legt einen Schein für die Mühe dazu. Kolt teilt ihn mit dir, ehrlich bis auf die letzte Münze. „Ich frage nicht mehr“, sagt er. „Hab ich dir ja gesagt.“`,
          `Kolt nails the crate shut again, and together you take it to the counting house. The company clerk counts the stones, nods and adds a note for the trouble. Kolt splits it with you, honest to the last coin. "I've stopped asking," he says. "Told you so."`),
        lohn: { geld: 7000, items: { vmi_zollkantinen_tee: 3, geisteressenz: 1 }, digest: 2 },
        satz: t(`„Ich trage, was man mir gibt. Die Kisten flüstern noch, aber ich höre nicht mehr hin.“`, `"I carry what I'm given. The crates still whisper, but I've stopped listening."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Die Reederei fährt wieder Steine zum Zaun. Keiner weiß, wofür.`, `The company is carting stones to the fence again. Nobody knows what for.`) } },
      { key: 'aldo',
        wahl: t(`„Bring die Steine zu Aldo Fenn, dem Pegelwärter.“`, `"Take the stones to Aldo Fenn, the gauge keeper."`),
        text: t(`Ihr tragt die Kiste zu Tams Boot, und Tam fährt sie ohne ein Wort zur Leuchtbank hinaus. Aldo Fenn legt die Steine in einer Reihe aus, vom ältesten zum jüngsten, und die Linie steigt mit jedem. „Der Pegel lügt nie“, sagt er leise. Die Reederei streicht Kolt den Monat. Er zuckt die Schultern und gibt dir trotzdem, was er übrig hat.`,
          `You carry the crate to Tam's boat, and Tam ferries it out to the Lighthouse Bank without a word. Aldo Fenn lays the stones out in a row, oldest to youngest, and the line rises with each one. "The gauge never lies," he says quietly. The company docks Kolt the month. He shrugs and gives you what he has left anyway.`),
        lohn: { geld: 4000, items: { laeutersalz: 2, geisteressenz: 2 }, digest: 2.5 },
        satz: t(`„Die Reederei hat mir den Monat gestrichen. Ich trage jetzt Fisch für Joss. Der wiegt wenigstens, was draufsteht.“`, `"The company docked me the month. I carry fish for Joss now. At least it weighs what's written on it."`),
        gerede: { karte: 'vm_stegviertel', text: t(`Draußen auf der Leuchtbank liegen alte Pegelsteine in einer Reihe. Die Linie steigt.`, `Out on the Lighthouse Bank old gauge stones lie in a row. The line rises.`) } },
      { key: 'hesk', requires_flags: ['nba_zollbuch_nachgetragen'],
        wahl: t(`„Lass Hesk Marr die Kiste verzollen. Sie weiß inzwischen, wie man nachträgt.“`, `"Let Hesk Marr book the crate. By now she knows how to enter things after the fact."`),
        text: t(`Hesk Marr schlägt das Buch bei der nächsten Flut auf und trägt die Kiste ein: Pegelsteine, Absender Reederei, Ziel Grenzzaun, Zweck unbekannt. „Jetzt steht es im Buch“, sagt sie. „Was im Buch steht, kann keiner mehr versenken.“ Weil die Ware ordnungsgemäß verbucht ist, muss die Reederei Kolt den Lohn lassen. Er lacht zum ersten Mal, seit du ihn kennst.`,
          `Hesk Marr opens the book at the next high tide and enters the crate: gauge stones, sender the company, destination the border fence, purpose unknown. "Now it's in the book," she says. "What's in the book no one can sink." Because the goods are properly booked, the company has to let Kolt keep his wages. He laughs for the first time since you've known him.`),
        lohn: { geld: 6000, items: { bannsalz: 2, geisteressenz: 2 }, digest: 2.5 },
        satz: t(`„Die Marr hat meine Kiste ins Buch geschrieben. Jetzt flüstert sie nicht mehr, sie steht nur noch da.“`, `"Marr wrote my crate into the book. Now it doesn't whisper any more, it just stands there."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Im Zollbuch steht jetzt eine Kiste Pegelsteine. Der Pegelrat hat schon zweimal nachgefragt.`, `There's a crate of gauge stones in the customs book now. The Gauge Council has asked twice already.`) } },
      { key: 'last', paar: 'last',
        wahl: t(`Pfadhandlung: Die Steine auf die Kontorwaage legen und vorrechnen, was jeder bezeugt.`, `Pathway action: Put the stones on the counting-house scale and reckon out what each one testifies.`),
        text: t(`Du legst die Steine auf die Kontorwaage, einen nach dem anderen, und rechnest dem Schreiber vor, was jeder bezeugt. Er wird blass und rechnet mit. Am Ende behält Kolt seinen Lohn, die Steine bleiben im Zollhaus, und der Schreiber hat plötzlich sehr viel zu tun. Dein Trank in dir wird ruhiger.`,
          `You put the stones on the counting-house scale one after another and reckon out to the clerk what each one testifies. He turns pale and reckons along. In the end Kolt keeps his wages, the stones stay in the customs house, and the clerk suddenly has a great deal to do. The potion inside you settles.`),
        lohn: { geld: 6000, items: { geisteressenz: 2, bannsalz: 1 }, digest: 2 },
        satz: t(`„Du hast die Steine gewogen, und der Schreiber hat gerechnet. Seitdem grüßt er mich.“`, `"You weighed the stones and the clerk did the sums. Since then he greets me."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Im Kontor der Reederei rechnen sie seit Tagen. Es geht um Steine, sagt man.`, `They've been doing sums in the company counting house for days. It's about stones, they say.`) } },
    ],
  },
  {
    id: 'galion', stadt: 'vm', karte: 'vm_wrackfeld',
    geber: { art: 'npc', einwohner: 'vme_wrackgaenger', zeit: ['gezeit_ebbe'], name: t(`Wrackgänger Pell Udo`, `Wreck Walker Pell Udo`), rolle: t(`Wrackgänger, birgt bei Ebbe im Wrackfeld`, `Wreck walker, salvages in the Wreck Field at low tide`) },
    titel: t(`Die Galionsfigur ohne Namen`, `The Figurehead Without a Name`),
    kurz: t(`Pell Udo hat im Wrackfeld eine Galionsfigur freigelegt, doch das Namensbrett des Schiffs ist zerbrochen. Drei Planken liegen verstreut in der Stadt.`,
      `Pell Udo has dug a figurehead out in the Wreck Field, but the ship's name board is broken. Three planks lie scattered across the city.`),
    anfang: t(`Pell Udo lehnt an einer hölzernen Frau, die halb aus dem Schlick ragt, die Arme nach vorn, als wolle sie jemanden auffangen. „Hab sie heute früh freigegraben. Schönes Stück. Die Apotheke der Reederei zahlt für so was, die hängen sich die Dinger in den Flur. Aber ohne Namen ist sie nur Holz. Das Namensbrett ist zerbrochen, die Stücke hat die Flut verteilt: eins liegt hier draußen, eins in den Schlickgassen, eins am Zollhafen. Bring sie mir, dann wissen wir, wem sie gehört hat.“`,
      `Pell Udo leans against a wooden woman jutting halfway out of the mud, arms forward as if to catch someone. "Dug her out this morning. Fine piece. The company apothecary pays for things like this, they hang them in their hallway. But without a name she's just wood. The name board broke, the tide spread the pieces: one lies out here, one in the Mud Lanes, one at the Customs Harbour. Bring them to me and we'll know whose she was."`),
    annehmen: t(`Ich suche die Planken.`, `I'll look for the planks.`),
    annahme: t(`„Ich bin hier, solange Ebbe ist. Danach gehört sie dem Meer und ich der Kantine.“`, `"I'm here as long as the tide is out. After that she belongs to the sea and I belong to the canteen."`),
    seiten: [
      { karte: 'vm_wrackfeld', ebbe: true, titel: t(`Planke im Wrackschlick`, `Plank in the Wreck Mud`),
        text: t(`Drei Buchstaben, tief eingeschnitten und mit Blattgold ausgelegt: „VER“. Das Gold ist fast ganz abgewaschen.`, `Three letters, cut deep and laid with gold leaf: "VER". The gold has almost all washed away.`) },
      { karte: 'vm_schlickgassen', ebbe: true, titel: t(`Planke an der Schlicktreppe`, `Plank by the Mud Stair`),
        text: t(`„RIN“, und darunter, kleiner, ein Heimathafen: Varrowmouth, Stegviertel. Jemand hat mit einem Messer ein Kreuz danebengeritzt.`, `"RIN", and below it, smaller, a home port: Varrowmouth, Pier Quarter. Someone has scratched a cross beside it with a knife.`) },
      { karte: 'vm_zollhafen', titel: t(`Planke am Zollkai`, `Plank at the Customs Quay`),
        text: t(`Ein Stück mit einem Vornamen: „MAREN“. Am Rand ein Zollstempel: „Ausgelaufen ohne Registerzeile. Nicht zurückerwartet.“`, `A piece bearing a first name: "MAREN". In the margin a customs stamp: "Sailed without register line. Not expected back."`) },
    ],
    abschluss: { wahl: t(`Die drei Planken zusammenlegen.`, `Put the three planks together.`),
      text: t(`Pell legt die Planken auf den Schlick, und der Name setzt sich zusammen: MAREN VERRIN. Er pfeift leise durch die Zähne. „Verrin. Wie Tam, die Lotsin. Ihre Mutter ist ausgelaufen, als Tam noch nicht laufen konnte, und nie zurückgekommen.“ Er klopft der Figur auf die Schulter. „Die Apotheke zahlt trotzdem. Was machen wir mit ihr?“`,
        `Pell lays the planks on the mud and the name comes together: MAREN VERRIN. He whistles softly through his teeth. "Verrin. Like Tam, the pilot. Her mother sailed when Tam couldn't walk yet, and never came back." He pats the figure on the shoulder. "The apothecary pays all the same. What do we do with her?"`) },
    pfade: [],
    wege: [
      { key: 'tam',
        wahl: t(`„Bring sie Tam Verrin.“`, `"Take her to Tam Verrin."`),
        text: t(`Ihr zieht die Figur auf Tams Boot. Tam sieht sie lange an, dann legt sie die Hand auf das hölzerne Gesicht. „Sie sah nicht so aus“, sagt sie, und lacht trocken, weil gerade Ebbe ist. „Aber die Arme hielt sie genau so.“ Die Figur bekommt einen Platz am Bootssteg, mit Blick aufs Meer. Pell nimmt von Tam kein Geld und gibt dir aus der eigenen Tasche, was er für die Figur bekommen hätte.`,
          `You haul the figure onto Tam's boat. Tam looks at it for a long time, then lays her hand on the wooden face. "She didn't look like that," she says, and laughs dryly, because the tide is out. "But she held her arms just like that." The figure gets a place at the boat landing, looking out to sea. Pell takes no money from Tam and gives you, out of his own pocket, what he would have got for the figure.`),
        lohn: { geld: 5000, items: { nebeltau: 2, geisteressenz: 2 }, digest: 2.5 },
        satz: t(`„Die Figur steht jetzt am Bootssteg. Tam grüßt sie jeden Morgen. Ich auch, wenn keiner hinsieht.“`, `"The figure stands at the boat landing now. Tam greets her every morning. So do I, when no one's looking."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Am Bootssteg steht eine hölzerne Frau und schaut aufs Meer. Die Lotsin sagt, das sei ihre Mutter.`, `At the boat landing a wooden woman stands looking out to sea. The pilot says it's her mother.`) } },
      { key: 'apotheke',
        wahl: t(`„Verkauf die Figur an die Reederei-Apotheke.“`, `"Sell the figure to the company apothecary."`),
        text: t(`Die Apotheke schickt zwei Knechte und einen Karren. Die Figur verschwindet die Treppe zur Oberstraße hinauf, die Arme nach vorn. Pell zählt das Geld zweimal und teilt es mit dir. „Holz ist Holz“, sagt er, und es klingt, als müsse er sich selbst überzeugen.`,
          `The apothecary sends two hands and a cart. The figure disappears up the stairs to the High Street, arms forward. Pell counts the money twice and splits it with you. "Wood is wood," he says, and it sounds as though he has to convince himself.`),
        lohn: { geld: 8000, items: { vmi_reeder_tinktur: 2 }, digest: 2 },
        satz: t(`„Im Flur der Apotheke steht jetzt eine hölzerne Frau. Ich gehe da nicht mehr vorbei.“`, `"There's a wooden woman in the apothecary's hallway now. I don't walk past there any more."`),
        gerede: { karte: 'vm_oberstrasse', text: t(`Die Reederei hat eine neue Galionsfigur im Flur. Die Lotsin war da und hat nichts gesagt. Gar nichts.`, `The company has a new figurehead in its hallway. The pilot came by and said nothing. Nothing at all.`) } },
      { key: 'licht', paar: 'licht',
        wahl: t(`Pfadhandlung: Die Figur als Leuchtfeuer für die Namenlosen an die Kante stellen.`, `Pathway action: Set the figure at the edge as a beacon for the nameless.`),
        text: t(`Ihr stellt die Figur an die Kante des Wrackfelds, das Gesicht zum Meer. Du legst ein Licht in ihre ausgestreckten Hände, oder du schließt den Namen in ihr ein, sodass ihn keine Flut mehr nehmen kann. Bei der nächsten Flut steht sie bis zur Brust im Wasser und leuchtet. Tam fährt jede Nacht an ihr vorbei. Dein Trank in dir wird ruhiger.`,
          `You set the figure at the edge of the Wreck Field, face to the sea. You lay a light into her outstretched hands, or lock the name inside her so that no tide can take it again. At the next high tide she stands chest-deep in the water, shining. Tam sails past her every night. The potion inside you settles.`),
        lohn: { geld: 5000, items: { nebeltau: 2, geisteressenz: 2 }, digest: 2 },
        satz: t(`„Draußen an der Kante leuchtet sie jetzt, auch bei Flut. Die Boote ohne Namen halten auf sie zu.“`, `"Out at the edge she shines now, even at high tide. The boats without names steer towards her."`),
        gerede: { karte: 'vm_stegviertel', text: t(`Draußen vor dem Wrackfeld leuchtet nachts eine Frau im Wasser. Die Alten nehmen die Mütze ab.`, `At night a woman shines in the water beyond the Wreck Field. The old folk take their caps off.`) } },
      { key: 'sud', paar: 'sud',
        wahl: t(`Pfadhandlung: Das Holz mit Moor und Salz tränken, damit es den Namen nie mehr verliert.`, `Pathway action: Steep the wood in bog and salt so it never loses the name again.`),
        text: t(`Du kochst aus Schlick, Salz und Torf einen Sud und streichst die Figur damit ein, Schicht um Schicht, bis der Name im Holz sitzt statt auf ihm. Pell schnuppert und rümpft die Nase, dann hilft er dir, sie zu Tam zu bringen. Dein Trank in dir wird ruhiger.`,
          `You boil a brew of mud, salt and peat and paint the figure with it, layer upon layer, until the name sits inside the wood instead of on it. Pell sniffs and wrinkles his nose, then helps you take her to Tam. The potion inside you settles.`),
        lohn: { geld: 5000, items: { nebeltau: 2, geisteressenz: 2 }, digest: 2 },
        satz: t(`„Die Figur riecht nach Moor, aber der Name hält. Tam hat sie am Bootssteg aufgestellt.“`, `"The figure smells of bog, but the name holds. Tam set her up at the boat landing."`),
        gerede: { karte: 'vm_zollhafen', text: t(`Am Bootssteg steht eine Galionsfigur, die nach Moor riecht. Die Möwen meiden sie.`, `At the boat landing stands a figurehead that smells of bog. The gulls avoid it.`) } },
    ],
  },
];

/** Bonus-Verdauung für die Pfadhandlung (zusätzlich zum Lohn). */
export const PFAD_BONUS = 1;

const qid = (a) => `nba_${a.id}`;
const geberId = (a) => `nba_${a.id}_geber`;
const zielEnc = (a) => `nba_${a.id}_${a.stadt === 'ds' ? 'elite' : 'ziel'}`; // Endung _elite: K3-Balance misst Eliten mit Seq 4
const zielRoamer = (a) => `nba_${a.id}_ziel`;
const wonFlag = (a) => `won_nba_${a.id}`;
const doneFlag = (a) => `nba_${a.id}_erledigt`;
const seiteFlag = (a, i) => `nba_${a.id}_seite_${i + 1}`;
const seiteId = (a, i) => `nba_${a.id}_seite_${i + 1}`;
const wegFlag = (a, w) => `nba_${a.id}_weg_${w.key}`;

/** Gemeinsame Texte, die nicht in einer Aufgabe stehen (alle über t). */
const TX = {
  nicht: t('Noch nicht.', 'Not yet.'),
  ueberlegen: t('Ich muss noch darüber nachdenken.', 'I need to think about it.'),
  tschuess: t('Auf Wiedersehen.', 'Goodbye.'),
  zurueck: t('Zurück.', 'Back.'),
  kaempfen: t('Kämpfen.', 'Fight.'),
  bericht: (a) => t(`Zu ${a.geberName.de} zurückkehren.`, `Return to ${a.geberName.en}.`),
  besiegen: (a) => t(`${a.ziel.name.de} besiegen.`, `Defeat ${a.ziel.name.en}.`),
  stellen: (a) => t(`${a.kampfDirekt.name.de} stellen.`, `Confront ${a.kampfDirekt.name.en}.`),
  bringen: (a) => t(`${a.liefern.was.de} zu ${a.geberName.de} bringen.`, `Bring ${a.liefern.was.en} to ${a.geberName.en}.`),
  finden: (s) => t(`Finden: ${s.titel.de}.`, `Find: ${s.titel.en}.`),
  oeffnen: (a) => t(`${a.geberName.de} öffnen.`, `Open the ${a.geberName.en.replace(/^./, (c) => c.toLowerCase())}.`),
};

/** Aufgaben mit beiden Sprachen: t() hat den deutschen Text zurückgegeben, das Englische steht im Wörterbuch. */
const en = (de) => DICT[de];
for (const a of AUFGABEN) a.geberName = { de: a.geber.name, en: en(a.geber.name) };
for (const a of AUFGABEN) {
  if (a.ziel) a.ziel.name = { de: a.ziel.name, en: en(a.ziel.name) };
  if (a.kampfDirekt) a.kampfDirekt.name = { de: a.kampfDirekt.name, en: en(a.kampfDirekt.name) };
  if (a.liefern) a.liefern.was = { de: a.liefern.was, en: en(a.liefern.was) };
  for (const s of a.seiten ?? []) s.titel = { de: s.titel, en: en(s.titel) };
}
// abgeleitete Texte einmal erzeugen, damit das Wörterbuch vollständig ist
const ABGELEITET = new Map(AUFGABEN.map((a) => [a.id, {
  bericht: TX.bericht(a),
  ziel: a.ziel ? TX.besiegen(a) : null,
  stellen: a.kampfDirekt ? TX.stellen(a) : null,
  liefern: a.liefern ? TX.bringen(a) : null,
  oeffnen: a.geber.art === 'fund' ? TX.oeffnen(a) : null,
  seiten: (a.seiten ?? []).map(TX.finden),
}]));

/** Wörterbuch Deutsch → Englisch aller Texte dieser Datei (src/i18n/en/nebenaufgaben.json). */
export function nebenaufgabenWoerterbuch() { return { ...DICT }; }

/** Ziel-Gegner auf Grundlage eines vorhandenen Gegners. */
function zielGegner(content, a, spec, encId, on_win) {
  const b = content.encounters[spec.base];
  if (!b) return false;
  const name = spec.name.de;
  const common = { name, intro: spec.intro, win_text: spec.sieg, on_win, fleeable: true, respawn: undefined, roam: undefined, nebenaufgabe: true };
  if (a.stadt === 'ds') {
    const h = ZIEL_HAERTE[spec.haerte ?? 'stufe1'];
    const boss = false;
    content.encounters[encId] = { ...b, ...common, elite: true, boss, mittelboss: undefined, chapter: 3, city: 'dunscar', wild: undefined, zone: undefined,
      anschlag: true, hp_floor_mult: h.hp, dmg_mult: (b.dmg_mult ?? LATE_DMG_MULT[3][boss ? 'boss' : 'elite']) * h.dmg };
    // ab Dunscar ist jede Elite ein wilder Beyonder (gegnerBeyonder.js): Pfad-Fertigkeiten, keine Formel
    machBeyonder(content, encId, spec.pfad ?? wilderPfad(spec.base), WILDE_SEQ[3], { formel: false, rest_chance: WILDE_REST_CHANCE[WILDE_SEQ[3]] });
  } else if (a.stadt === 'bh') {
    // Briarholt: Gebietsgegner als Elite, wilder Beyonder auf Seq 3; Leben und Schaden setzt danach applyGegnerlebenSpaet (Zone bleibt)
    content.encounters[encId] = { ...b, ...common, elite: true, boss: false, mittelboss: undefined };
    machBeyonder(content, encId, spec.pfad ?? wilderPfad(spec.base), WILDE_SEQ[5], { formel: false, rest_chance: WILDE_REST_CHANCE[WILDE_SEQ[5]] });
  } else if (a.stadt === 'vm' || a.stadt === 'cw') {
    // Varrowmouth/Calderwick: die Elite-Spielart des Gebietsgegners mit ihren Werten (Leben, Schaden, Gezeit, Beyonder-Pfad, Beute) unverändert, nur benannt
    const e = content.encounters[`${spec.base}_elite`] ?? b;
    const beyonderSatz = e.beyonder ? e.intro.split('\n\n').slice(1).join('\n\n') : '';
    content.encounters[encId] = { ...structuredClone(e), ...common, id: encId, elite: true, boss: false, intro: beyonderSatz ? `${spec.intro}\n\n${beyonderSatz}` : spec.intro };
    content.loot[encId] = { ...(structuredClone(content.loot[`${spec.base}_elite`] ?? content.loot[spec.base] ?? { money: [0, 0], drops: [] })), repeat: false };
    return true;
  } else {
    const h = a.stadt === 'kg' ? KG_ZIEL : WX_ZIEL;
    content.encounters[encId] = { ...b, ...common, elite: true, boss: false, hp: Math.round(b.hp * h.hp),
      attacks: (b.attacks ?? []).map((x) => (x.damage ? { ...x, damage: Math.round(x.damage * h.dmg) } : x)) };
  }
  content.loot[encId] = { ...(structuredClone(content.loot[spec.base] ?? { money: [0, 0], drops: [] })), repeat: false };
  return true;
}

/** Kachel nahe dem ersten Gegner (Gefahrengebiet) oder irgendwo frei auf der Karte. */
function platz(m, seed, nahe, zwillinge = [m]) {
  // Briarholt: dieselbe Kachel muss auf der kalten und der warmen Karte frei sein (gleiche Zeilen, eigene Figuren)
  const belegt = zwillinge.length > 1 ? { ...m, npcs: zwillinge.flatMap((z) => z.npcs ?? []), interactables: zwillinge.flatMap((z) => z.interactables ?? []), roamers: zwillinge.flatMap((z) => z.roamers ?? []) } : m;
  return freieKachel(belegt, { near: nahe ?? null, seed, minDist: 6 }) ?? m.spawns?.default;
}

/** Karte und (Briarholt) ihre warme Zwillingskarte. */
const karten = (content, st, id) => [content.maps[id], st.zwilling ? content.maps[id + st.zwilling] : null].filter(Boolean);

/** Kettlegate, Wexmoor, Dunscar, Briarholt (vor der Wexmoor-Ordnung). */
export function applyNebenaufgaben(content) {
  for (const a of AUFGABEN) if (a.stadt !== 'vm' && a.stadt !== 'cw') baue(content, a);
  return content;
}

/** Calderwick: nach Stadtplan, Kulisse, Leben und dem späten Gegnerleben (die Ziele sind Kopien der fertigen Elite-Gegner). */
export function applyNebenaufgabenCalderwick(content) {
  for (const a of AUFGABEN) if (a.stadt === 'cw') baue(content, a);
  return content;
}

/** Varrowmouth: nach den Einwohnern (applyVarrowmouthEinwohner), weil die Geber Einwohner der Stadt sind. */
export function applyNebenaufgabenVarrowmouth(content) {
  for (const a of AUFGABEN) if (a.stadt === 'vm') baue(content, a);
  return content;
}

function baue(content, a) {
  {
    const st = STADT[a.stadt];
    const alle = karten(content, st, a.karte);
    const m = alle[0];
    if (!m) return;
    const abg = ABGELEITET.get(a.id);
    const zeigen = { requires_flags: [st.flag] };
    const nodes = {};
    const steps = [];

    // Bedingung für den Abschluss
    let fertig = {};
    if (a.ziel) {
      // Ziel auf eigener Karte (Varrowmouth: Geber im Stegviertel, Ziel im Wrackfeld), sonst auf der Karte des Gebers
      const zKarte = a.ziel.karte ?? a.karte;
      const zAlle = a.ziel.karte ? karten(content, st, zKarte) : alle;
      const map = zAlle[0];
      const ok = map && zielGegner(content, a, a.ziel, zielEnc(a), { sets_flags: [wonFlag(a)] });
      if (ok) {
        const vorbild = (map.roamers ?? [])[2]?.tile ?? (map.roamers ?? [])[0]?.tile;
        const tile = platz(map, `${a.id}_ziel`, vorbild, zAlle);
        // Gegner der Ebbe stehen nur bei Ebbe im Gebiet (wie die übrigen Streifgegner der Schlickgassen)
        const gezeit = content.encounters[zielEnc(a)].gezeit;
        const sicht = { ...zeigen, requires_flags: [...zeigen.requires_flags, ...(gezeit ? [`gezeit_${gezeit}`] : [])], hide_if_flags: [wonFlag(a)] };
        for (const z of zAlle) z.roamers = [...(z.roamers ?? []), { id: zielRoamer(a), encounter: zielEnc(a), tile: [...tile], visible_if: sicht }];
        fertig = { requires_flags: [wonFlag(a)] };
        steps.push({ text: abg.ziel, done: { requires_flags: [wonFlag(a)] }, target: { map: zKarte, id: zielRoamer(a), label: a.ziel.name.de } });
      }
    }
    if (a.liefern) {
      fertig = { requires_item_counts: a.liefern.items };
    }
    if (a.seiten?.length) {
      const flags = [];
      a.seiten.forEach((s, i) => {
        const sAlle = karten(content, st, s.karte);
        const sm = sAlle[0];
        if (!sm) return;
        const tile = platz(sm, `${a.id}_seite_${i}`, null, sAlle);
        for (const z of sAlle) z.interactables = [...(z.interactables ?? []), {
          id: seiteId(a, i), kind: 'read', sprite: 'paper', prompt: s.titel.de, title: s.titel.de, text: s.text, footer: a.titel, marker: true,
          done_flag: seiteFlag(a, i), effects: { start_quests: [qid(a)], ...(a.lohn?.seiteDigest ? { digest_pct: a.lohn.seiteDigest } : {}) },
          tile: [...tile], visible_if: { requires_flags: [...zeigen.requires_flags, ...(s.ebbe ? ['gezeit_ebbe'] : [])], hide_if_flags: [seiteFlag(a, i)] }, // Varrowmouth: manches liegt nur bei Ebbe frei
        }];
        flags.push(seiteFlag(a, i));
        steps.push({ text: abg.seiten[i], done: { requires_flags: [seiteFlag(a, i)] }, target: { map: s.karte, id: seiteId(a, i), label: s.titel.de } });
      });
      fertig = { requires_flags: flags };
    }

    // Lohn: allgemein oder als Pfadhandlung
    const lohnVon = (l) => ({ gives_money: l.geld, gives_items: { ...l.items }, digest_pct: l.digest });
    const lohn = a.lohn ? lohnVon(a.lohn) : null;
    const ende = { sets_flags: [doneFlag(a)], start_quests: [qid(a)], complete_quests: [qid(a)], choices: [{ text: TX.tschuess }] };
    const takes = a.liefern ? { takes_items: a.liefern.items } : {};
    // Pfadhandlung: gilt, wenn einer der Spieler (auch Spieler 2) einen Pfad des Paares geht; Pfad-Zutaten für beide Pfade des Paares
    const pfadLohn = (l, paar) => {
      const items = { ...l.items };
      const extra = [...PAARE[paar].map((pid) => st.pfadItems(pid)), l.pfadExtra ?? {}];
      for (const bonus of extra) for (const [i, n] of Object.entries(bonus)) if (content.items[i]) items[i] = Math.max(items[i] ?? 0, (l.items[i] ?? 0) + n);
      return { ...lohnVon(l), gives_items: items, digest_pct: l.digest + PFAD_BONUS };
    };
    const pfadWahl = [];
    for (const p of a.pfade) {
      nodes[`pfad_${p.paar}`] = { text: p.text, ...pfadLohn(a.lohn, p.paar), ...takes, ...ende };
      pfadWahl.push({ text: p.wahl, next: `pfad_${p.paar}`, requires_einer_pfad: PAARE[p.paar], ...fertig });
    }

    if (a.kampfDirekt) {
      // Begegnung mit einem wilden Beyonder: Kampf direkt aus dem Gespräch, Lohn im Sieg
      const k = a.kampfDirekt;
      const encId = zielEnc(a);
      zielGegner(content, a, k, encId, { ...lohn, sets_flags: [wonFlag(a), doneFlag(a)], start_quests: [qid(a)], complete_quests: [qid(a)] });
      nodes.kampf = { text: k.intro, combat: encId, choices: [{ text: TX.kaempfen }] };
      steps.push({ text: abg.stellen, done: { requires_flags: [doneFlag(a)] }, target: { map: a.karte, id: geberId(a), label: a.geberName.de } });
      nodes.start = { text: a.anfang, choices: [
        ...pfadWahl,
        { text: k.wahl, next: 'kampf' },
        { text: a.annehmen, next: 'an', hide_if_quests: [qid(a)] },
        { text: TX.tschuess }] };
      nodes.an = { text: a.annahme, start_quests: [qid(a)], choices: [{ text: TX.zurueck, next: 'start' }] };
    } else {
      if (a.wege) {
        // Entscheidung am Ende: jeder Weg zahlt anders aus und hinterlässt ein Folge-Flag (Alltagssatz, Gerede, spätere Aufgaben)
        nodes.ab = { text: a.abschluss.text, choices: [
          ...a.wege.map((w) => ({ text: w.wahl, next: `weg_${w.key}`, ...(w.paar ? { requires_einer_pfad: PAARE[w.paar] } : {}), ...(w.requires_flags ? { requires_flags: w.requires_flags } : {}) })),
          { text: TX.ueberlegen, next: 'start' }] };
        for (const w of a.wege) {
          nodes[`weg_${w.key}`] = { text: w.text, ...(w.paar ? pfadLohn(w.lohn, w.paar) : lohnVon(w.lohn)), ...takes, ...ende,
            sets_flags: [doneFlag(a), wegFlag(a, w), ...(w.folge ?? [])] };
        }
      } else nodes.ab = { text: a.abschluss.text, ...lohn, ...takes, ...ende };
      steps.push({ text: a.geber.art === 'fund' ? abg.oeffnen : a.liefern ? abg.liefern : abg.bericht, done: { requires_flags: [doneFlag(a)] },
        target: { map: a.karte, id: geberId(a), label: a.geberName.de } });
      nodes.start = { text: a.anfang, choices: [
        { text: a.abschluss.wahl, next: 'ab', ...fertig },
        ...pfadWahl,
        { text: a.annehmen, next: 'an', hide_if_quests: [qid(a)] },
        { text: a.geber.art === 'fund' ? TX.nicht : TX.tschuess }] };
      nodes.an = { text: a.annahme, start_quests: [qid(a)], choices: [{ text: TX.zurueck, next: 'start' }] };
    }
    const dlg = `nba_${a.id}`;
    content.dialogues[dlg] = { start: 'start', nodes };

    // Geber: Figur oder Fundstück
    // Einwohner als Geber (Varrowmouth): die Aufgabe übernimmt seinen Platz und sein Laufblatt, bis sie erledigt ist; danach steht er wieder mit seinem Alltagssatz da
    const einw = a.geber.einwohner ? m.npcs?.find((n) => n.id === a.geber.einwohner) : null;
    const gTile = einw ? [...einw.tile] : platz(m, `${a.id}_geber`, a.geber.art === 'fund' && a.ziel ? m.roamers?.find((r) => r.id === zielRoamer(a))?.tile : null, alle);
    // geber.zeit: Tagesablauf des Einwohners, er steht nur zu seiner Gezeit am Platz (Hesk bucht bei Flut, Kolt lädt bei Ebbe)
    const sichtbar = { ...zeigen, requires_flags: [...zeigen.requires_flags, ...(a.geber.zeit ?? [])], hide_if_flags: [doneFlag(a)] };
    if (einw) einw.visible_if = { ...(einw.visible_if ?? {}), requires_flags: [...(einw.visible_if?.requires_flags ?? []), doneFlag(a)] };
    if (a.geber.art === 'npc') {
      content.npcs[geberId(a)] = { name: a.geber.name, role: a.geber.rolle, palette: a.geber.palette ?? content.npcs[a.geber.einwohner]?.palette, dialogue: dlg,
        ...(einw ? { city: content.npcs[a.geber.einwohner]?.city } : {}) };
      for (const z of alle) z.npcs = [...(z.npcs ?? []), { id: geberId(a), tile: [...gTile], facing: 'down', visible_if: sichtbar }];
    } else {
      for (const z of alle) z.interactables = [...(z.interactables ?? []), { id: geberId(a), kind: 'dialogue', dialogue: dlg, title: a.geber.name, sprite: a.geber.sprite, frame: 0,
        prompt: a.geber.prompt, marker: true, tile: [...gTile], visible_if: sichtbar }];
    }

    // Folgen der Entscheidung: Alltagssatz des Einwohners und Gerede der Stadt je nach gewähltem Weg
    if (a.wege) {
      const start = einw ? content.dialogues[a.geber.einwohner]?.nodes?.start : null;
      if (start) start.texte = [...a.wege.filter((w) => w.satz).map((w) => ({ text: w.satz, requires_flags: [wegFlag(a, w)] })), ...(start.texte ?? [])];
      content.gossip ??= {};
      const ger = (content.gossip.varrowmouth = { ...(content.gossip.varrowmouth ?? {}) });
      for (const w of a.wege) if (w.gerede && content.maps[w.gerede.karte]) ger[w.gerede.karte] = [...(ger[w.gerede.karte] ?? []), { text: w.gerede.text, requires_flags: [st.flag, wegFlag(a, w)] }];
    }

    content.quests[qid(a)] = { title: a.titel, kind: 'side', case: st.fall, summary: a.kurz, reward: { gives_money: 0 }, steps };
  }
}

export { NBA_SHEETS, NBA_EINWOHNER } from './nebenaufgabenSheets.js';
