/**
 * Abspann nach dem Spielende (Seb 2026-11-29): nach einem der Enden von Varrowmouth (Kapitel 7, seit 02.12. drei neue, die vier alten nur noch für alte Spielstände) folgen
 * Epilog-Tafeln über den ganzen Weg (je nach Ende, Pfad, Sequenz, Rivale und den Entscheidungen in Kettlegate,
 * Wexmoor, Dunscar und Briarholt), danach die Mitwirkenden mit der Abspannmusik, dann zurück ins Hauptmenü oder
 * weiterspielen. Texte [Deutsch, Englisch]; das englische Wörterbuch (src/i18n/en/abspann.json) wird daraus erzeugt
 * (abspannWoerterbuch). Logik in core/Abspann.js, Oberfläche in ui/AbspannUi.js. Ändert keine Spielwerte.
 */

import { kontextSchluessel } from '../i18n/kontext.js';

/** Gesetzt von jedem Ende in Varrowmouth (data/varrowmouth.js); der Abspann läuft danach einmal von selbst. */
export const ABSPANN_OFFEN = 'abspann_offen';
export const ABSPANN_GESEHEN = 'abspann_gesehen';
export const SPIEL_ENDE = 'kapitel7_done';

/** Fall-Ids der Entscheidungen, die der Abspann aufgreift. */
export const ABSPANN_FAELLE = { varrowmouth: 'kapitel6', kettlegate: 'case_09', wexmoor: 'kapitel2', nachtzug: 'k3_nachtzug', briarholt: 'kapitel5' };

const WEITER = ['Hier ist, was du unterwegs zurückgelassen hast.', 'This is what you left behind along the way.'];

/** Tafeln je Stadt: Titel und Text je Ende (`_` = kein Ende erfasst, etwa nach der Testreise). */
export const ABSPANN_TAFELN = {
  reise: {
    titel: ['Was du hinterlässt', 'What you leave behind'],
    text: {
      k6_ende_schliessen: ['Du bist mit einer Laterne in Kettlegate losgegangen und kommst mit tausend fremden Namen an einem Hafen an, der das Meer wieder kennt. Was du trägst, trägst du freiwillig.', 'You set out from Kettlegate with a lantern and arrive at a harbour that remembers the sea again, carrying a thousand names that are not yours. What you carry, you carry by choice.'],
      k6_ende_verbrennen: ['Das Register ist Asche, Varrowmouth steht unter Wasser, und die Boote sind voll. Du hast auf Sequenz 1 verzichtet, damit andere einen trockenen Morgen haben.', 'The register is ash, Varrowmouth is under water, and the boats are full. You gave up Sequence 1 so that others would have a dry morning.'],
      k6_ende_uebergeben: ['Nell trägt die Namen, und du schreibst für sie. Es ist kein leichtes Ende, aber eines, dem jemand zugestimmt hat.', 'Nell carries the names, and you write for her. It is not an easy ending, but it is one somebody agreed to.'],
      k6_ende_teilen: ['Zwei Hände halten die Namen offen, und keine von beiden steigt höher. Ihr bleibt in Varrowmouth, solange die Stadt euch braucht.', 'Two hands keep the names open, and neither climbs any higher. You stay in Varrowmouth for as long as the city needs you.'],
      k6_ende_koenig: ['Du bist mit einer Laterne in Kettlegate losgegangen und stehst am Ende allein auf den Stufen eines alten Leuchtfeuers, mit zwei Resten in der Hand und einer Formel ohne Ritual. Der Weg nach oben führt unter den Fels.', 'You set out from Kettlegate with a lantern and end up alone on the steps of an old lighthouse, two remnants in your hand and a formula without a ritual. The way up leads beneath the rock.'],
      k6_ende_koenig__koop: ['Ihr seid mit einer Laterne in Kettlegate losgegangen und steht am Ende zu zweit auf den Stufen eines alten Leuchtfeuers, mit zwei Resten in der Hand und einer Formel ohne Ritual. Der Weg nach oben führt unter den Fels.', 'You set out from Kettlegate with a lantern and end up together on the steps of an old lighthouse, two remnants in hand and a formula without a ritual. The way up leads beneath the rock.'],
      k6_ende_ismay: ['Ismay trägt jetzt, was in dir König war. Du lebst, Varrowmouth lebt, und über der Stadt hängt keine Krone mehr. Sie ist auf dem Weg nach oben, ohne dich.', 'Ismay now carries what was king in you. You live, Varrowmouth lives, and no crown hangs over the town anymore. It is on its way up, without you.'],
      k6_ende_wuerdig: ['Du hast keinen einzigen Schlag abgewehrt, und sie hat dich dafür würdig genannt. Ihr Name steht bei Ebbe im Schlick. Was sie dir hinterlassen hat, wiegt schwerer als eine Krone.', 'You did not block a single blow, and she called you worthy for it. Her name stands in the mud at low tide. What she left you weighs more than a crown.'],
      _: ['Sieben Städte liegen hinter dir.', 'Seven cities lie behind you.'],
    },
    schluss: WEITER,
  },
  kettlegate: {
    titel: ['Kettlegate', 'Kettlegate'],
    text: {
      c9_perfect: ['Die gestohlenen Träume haben nach Hause gefunden. In Kettlegate schläft man wieder, und Marlowe hat deine erste Fallakte gerahmt ins Revier gehängt. Sie behauptet, nur wegen des Luftzugs.', 'The stolen dreams found their way home. Kettlegate sleeps again, and Marlowe has hung your first case file, framed, in the station. She claims it is only because of the draught.'],
      c9_good: ['Nicht jedes Licht kam heim, und Starling entkam mit dem Hauptbuch. Kettlegate erinnert sich an die Scherbennacht als die Nacht, in der der Himmel brach und trotzdem jemand zugeschlagen hat.', 'Not every light came home, and Starling escaped with the ledger. Kettlegate remembers the night of shards as the night the sky broke and someone struck anyway.'],
      c9_early: ['Die Kuppel war leer, als die Polizei kam, und der Stern fiel trotzdem. Kettlegate hat seine Träume nie ganz zurückbekommen. Du hast gelernt, dass zu früh auch eine Art von zu spät ist.', 'The dome was empty when the police arrived, and the star fell anyway. Kettlegate never got its dreams fully back. You learned that too early is also a kind of too late.'],
      c9_vey: ['Die Stadt hat die falsche Frau gejagt, und niemand sah nach oben. Dein Name stand in Prices Akte, lange bevor er in Varrowmouth auf einer Tafel stand. Bei Miriam Vey hat sich Kettlegate nie entschuldigt.', 'The city hunted the wrong woman, and nobody looked up. Your name was in Price\'s file long before it stood on a board in Varrowmouth. Kettlegate never apologised to Miriam Vey.'],
      _: ['Kettlegate liegt weit hinter dir, mit seinen Laternen und seinen Akten.', 'Kettlegate lies far behind you, with its lanterns and its files.'],
    },
  },
  wexmoor: {
    titel: ['Wexmoor', 'Wexmoor'],
    text: {
      k2_rein: ['Brandt stand vor Gericht. Wexmoor bekam ein Urteil statt eines Wunders. Das Leuchtfeuer brennt noch, aber jetzt führt jemand Buch darüber, wofür.', 'Brandt stood trial. Wexmoor got a verdict instead of a miracle. The beacon still burns, but now someone keeps a record of what for.'],
      k2_moor: ['Du hast das Feuer gelöscht und die Namen freigelassen. Wexmoor hat vierzig Jahre, um sich etwas Besseres auszudenken als ein Licht, das Menschen frisst. Das Moor rückt näher, und die Stadt baut Dämme.', 'You put out the fire and set the names free. Wexmoor has forty years to think of something better than a light that eats people. The bog creeps closer, and the town is building dykes.'],
      k2_lichtmeister: ['Du hast Brandts Ring genommen. Irgendwo in Wexmoor dreht sich das Feuer noch immer zu dir um, wenn du an es denkst. Ob es ein Hund ist oder eine Kette, hast du nie ganz entschieden.', 'You took Brandt\'s ring. Somewhere in Wexmoor the fire still turns towards you when you think of it. Whether it is a dog or a chain, you never quite decided.'],
      k2_meer: ['Du bist mit Kit und Zunder ins Moor geflohen, und das Leuchtfeuer hat euch nicht gefunden. Wexmoor blieb, wie es war. Manchmal fragst du dich, wer dort heute die Täfelchen zählt.', 'You fled out into the moor with Kit and Tinder, and the beacon never found you. Wexmoor stayed as it was. Sometimes you wonder who counts the little tablets there today.'],
      _: ['Wexmoor liegt hinter dir im Moor, mit seinem Leuchtfeuer.', 'Wexmoor lies behind you in the bog, with its beacon.'],
    },
  },
  dunscar: {
    titel: ['Dunscar', 'Dunscar'],
    grund: ['In Dunscar hast du Starling gejagt, bis die Gleise nach oben führten. Du bist ihm in den Zug gestiegen, und was dort oben geschah, hat dich bis nach Calderwick hinuntergeworfen.', 'In Dunscar you hunted Starling until the tracks led upwards. You followed him onto the train, and what happened up there threw you all the way down to Calderwick.'],
    // Story-Review 03.12.2026: Wer am Endbahnhof verlor, ist nicht nachgestiegen, Starling hat ihn hinaufgetragen (erste passende Marke gilt)
    grund_wenn: [['starling_k3_niederlage', ['In Dunscar hast du Starling gejagt, bis die Gleise nach oben führten. Am Endbahnhof war er dir eine Stufe voraus und hat dich selbst hinaufgetragen, und was dort oben geschah, hat dich bis nach Calderwick hinuntergeworfen.', 'In Dunscar you hunted Starling until the tracks led upwards. At the terminus he was one step ahead of you and carried you up himself, and what happened up there threw you all the way down to Calderwick.']]],
    text: {
      k3_feierabend: ['Den Toten im letzten Zug hast du Feierabend gegeben. Der Zug steht still, und niemand ruft mehr die Schicht aus.', 'You gave the dead on the last train their end of shift. The train stands still, and no one calls the shift any more.'],
      k3_stilllegung: ['Die Rufbrücke hast du zerstört. Dunscar ist sicherer und stiller geworden, und manche Stimme ist für immer fort.', 'You destroyed the call bridge. Dunscar has become safer and quieter, and some voices are gone for good.'],
      k3_gegenstimme: ['Deine eigene Stimme hält den Ruf. Pfiff verwahrt den Abschaltschlüssel, und ohne dich fährt dort nichts mehr los.', 'Your own voice holds the call. Whistle keeps the shut-off key, and nothing leaves there without you.'],
      k3_vollzaehlig: ['Du hast die Schicht vollzählig gemacht. Auf deiner Karte steht „Aufsicht“, und die Schlucht hat sechs neue Eingänge.', 'You made the shift complete. Your card reads “Supervision”, and the gorge has six new entrances.'],
    },
  },
  calderwick: {
    titel: ['Calderwick', 'Calderwick'],
    grund: ['In Calderwick, der Stadt der Gefallenen, bist du nach dem Sturz wieder aufgestanden. Von dort bist du ein zweites Mal hinaufgestiegen, bis zum Thron.', 'In Calderwick, the city of the fallen, you got back up after the fall. From there you climbed a second time, all the way to the throne.'],
    text: {},
  },
  briarholt: {
    titel: ['Briarholt', 'Briarholt'],
    text: {
      bha_wahl: ['In Briarholt behält jeder die Wahl über seine fehlenden Tage. Die Klinik arbeitet unter Aufsicht und nimmt nichts mehr, ohne zu fragen.', 'In Briarholt everyone keeps the choice over their missing days. The clinic works under supervision and takes nothing more without asking.'],
      bha_winter: ['Du hast den Garten stillgelegt, und der Winter kam nach Briarholt. Viele sind fortgezogen. In Frosts Wärmestube brennt trotzdem jeden Abend Licht.', 'You shut down the garden, and winter came to Briarholt. Many people moved away. Even so, a light burns every evening in Frost\'s warming room.'],
      bha_verwahrt: ['Die verwahrten Tage liegen gekühlt hinter einer Klappe, über die Enna öffentlich Buch führt. Niemand hat Heilung versprochen, aber es verkauft sie auch niemand mehr.', 'The kept days lie chilled behind a hatch that Enna keeps a public record of. No one has promised a cure, but no one sells one any more either.'],
      bha_schmerzlos: ['Briarholt blüht, und niemand dort leidet mehr. Orla ist gegangen. In ihren Briefen fehlen die Anreden, und du weißt, warum.', 'Briarholt is in bloom, and no one there suffers any more. Orla has left. Her letters are missing their greetings, and you know why.'],
      _: ['Briarholt liegt hinter dir, mit seinen Gärten und seinem Winter.', 'Briarholt lies behind you, with its gardens and its winter.'],
    },
  },
};

/** Rivale je Ausgang (core/Rivale.js: status). Erscheint nur, wenn man ihm begegnet ist. */
export const ABSPANN_RIVALE = {
  titel: { 1: ['Dein Rivale', 'Your rival'], 2: ['Der Rivale von Spieler 2', 'Player 2\'s rival'] },
  text: {
    erledigt: ['{name} hat dir nie wieder im Weg gestanden. Manchmal, wenn du auf deinem Pfad einen Schritt weiterkommst, hörst du das leise Lachen vom Ende eures letzten Kampfes.', '{name} never stood in your way again. Sometimes, when you take another step on your path, you hear the soft laugh from the end of your last fight.'],
    verbuendet: ['{name} ist geblieben. Ihr seid zu zweit weiter nach oben gegangen, habt euch Zutaten zugesteckt und füreinander Wache gehalten. Aus dem Rivalen ist etwas geworden, für das keiner von euch ein gutes Wort hat.', '{name} stayed. The two of you went on climbing together, slipping each other ingredients and keeping watch for one another. The rival became something neither of you has a good word for.'],
    fort: ['{name} hat den Pfad verlassen. Was du dafür bezahlt hast, spürst du noch. Ab und zu kommt ein Brief ohne Absender, und du weißt, von wem.', '{name} left the path. You can still feel what you paid for it. Now and then a letter arrives without a sender, and you know who it is from.'],
    rivale: ['{name} ist noch da draußen, einen Schritt hinter dir oder einen voraus. Euer Wettlauf ist nicht entschieden. Irgendwo kauft gerade jemand die Zutaten weg, die du morgen brauchst.', '{name} is still out there, a step behind you or a step ahead. Your race is not decided. Somewhere, someone is buying up the ingredients you will need tomorrow.'],
  },
};

/** Was aus dir (und Spieler 2) wurde: je Sequenz, dazu der Verzicht auf Sequenz 1. */
export const ABSPANN_DU = {
  titel: { 1: ['Was aus dir wurde', 'What became of you'], 2: ['Was aus Spieler 2 wurde', 'What became of player 2'] },
  seq: {
    1: ['Du stehst auf Sequenz 1, dort, wo dein Pfad kaum noch einen Namen hat. Von hier aus ist der nächste Schritt keiner, den man allein entscheidet.', 'You stand at Sequence 1, where your path barely has a name any more. From here, the next step is not one you decide alone.'],
    2: ['Du bist ein Engel geworden. Wo du gehst, wird die Luft dünner, und die Menschen senken den Blick, ohne zu wissen, warum.', 'You have become an angel. Where you walk, the air grows thinner, and people lower their eyes without knowing why.'],
    3: ['Du bist ein Heiliger deines Pfades. Man betet zu dir, auch wenn du es lieber nicht hättest, und manche Gebete hörst du nachts.', 'You are a saint of your path. People pray to you, even when you would rather they didn\'t, and some prayers you hear at night.'],
    4: ['Du bist ein Halbgott. Deine Gestalt gehört nicht mehr nur dir, und wenn du die Augen schließt, siehst du sie trotzdem.', 'You are a demigod. Your form no longer belongs only to you, and when you close your eyes you see it anyway.'],
    tiefer: ['Du bist weit gekommen, weiter als die meisten, die je einen Trank getrunken haben. Höher hinauf wollte oder konnte dein Pfad diesmal nicht.', 'You have come far, further than most who ever drank a potion. This time your path would not, or could not, take you higher.'],
    ohne: ['Du bist ohne Pfad bis ans Meer gekommen. Das hat vor dir noch niemand geschafft.', 'You reached the sea without a path. No one has managed that before you.'],
  },
  verzicht: ['Auf Sequenz 1 hast du in Varrowmouth verzichtet. Der Weg ganz nach oben ist zu, und du hast ihn selbst verschlossen.', 'You gave up Sequence 1 in Varrowmouth. The way to the very top is closed, and you closed it yourself.'],
  offen: ['Sequenz 1 wartet noch auf dich.', 'Sequence 1 is still waiting for you.'],
};

export const ABSPANN_KOOP = {
  titel: ['Zu zweit', 'Together'],
  text: ['Ihr seid zu zweit losgegangen und zu zweit angekommen. Geld, Ansehen und Fälle habt ihr geteilt, die Pfade nicht. Was einer von euch nicht tragen konnte, hat der andere gehalten.', 'You set out as two and arrived as two. You shared money, reputation and cases, but not your paths. What one of you could not carry, the other held.'],
};

/**
 * Mitwirkende, wahrheitsgemäß aus dem Repo: Grafik aus Codex-Paketen (docs/art, integrierter Bildgenerator), Grok-Paketen
 * (docs/art/…grok…, Grok GA) und pixelweise per Skript (tools/art, Pillow); Musik als Notendaten (docs/audio/musik-format.md,
 * Pakete Z/AY/DA von Codex, „eigen“ per Skript), Geräusche synthetisch (docs/audio/README-sfx.md, Paket Y).
 * Wird auch im Hauptmenü unter „Mitwirkende“ gezeigt (ui/TitleMenu.js).
 */
export const CREDITS = [
  [['Entwickelt von', 'Developed by'], [['Seb (Würfelduell)', 'Seb (Würfelduell)']]],
  [['Idee, Spielleitung und jede Entscheidung', 'Idea, direction and every decision'], [['Seb', 'Seb']]],
  [['Programmierung', 'Programming'], [['Claude (Claude Code)', 'Claude (Claude Code)']]],
  [['Geschichten, Fälle und Rätsel', 'Stories, cases and puzzles'], [['Claude', 'Claude'], ['Story-Pakete von Codex', 'Story packs by Codex']]],
  [['Pixelgrafik', 'Pixel art'], [['Codex (Bildgenerator)', 'Codex (image generator)'], ['Grok', 'Grok'], ['Claude, Pixel für Pixel per Skript', 'Claude, pixel by pixel via script']]],
  [['Musik', 'Music'], [['Notendaten von Codex und Claude, im Browser gespielt', 'Scores by Codex and Claude, played in the browser']]],
  [['Geräusche', 'Sounds'], [['Synthetisch erzeugt, ohne Aufnahmen und Samples', 'Synthesised, without recordings or samples']]],
  [['Technik', 'Technology'], [['Phaser 3', 'Phaser 3'], ['Vite', 'Vite'], ['Supabase (Online-Koop)', 'Supabase (online co-op)'], ['Schrift: Pixelify Sans (SIL Open Font License)', 'Font: Pixelify Sans (SIL Open Font License)']]],
  [['Dank', 'Thanks'], [['an alle, die nachts noch eine Laterne anzünden', 'to everyone who still lights a lantern at night']]],
];

/** Feste Oberflächentexte des Abspanns. */
export const ABSPANN_UI = {
  kopf: ['Epilog', 'Epilogue'],
  weiter: ['Weiter', 'Continue'],
  ueberspringen: ['Überspringen', 'Skip'],
  mitwirkende: ['Mitwirkende', 'Credits'],
  ende_titel: ['Die Akte ist geschlossen', 'The file is closed'],
  ende_text: ['Das Spiel geht weiter, wenn du willst: Varrowmouth, die Gezeiten und alles, was auf deinem Pfad noch offen ist, warten auf dich. Dein Spielstand bleibt erhalten.', 'The game goes on if you want it to: Varrowmouth, the tides and everything still open on your path are waiting for you. Your save is kept.'],
  weiterspielen: ['Weiterspielen', 'Keep playing'],
  hauptmenue: ['Zum Hauptmenü', 'Main Menu'],
  ansehen: ['Abspann ansehen', 'Watch the credits'],
  ansehen_sub: ['Epilog deines Weges und Mitwirkende', 'Epilogue of your journey and credits'],
  nach_ende: ['Weiterspielen nach dem Ende', 'Keep playing after the ending'],
  danke: ['Danke fürs Spielen.', 'Thank you for playing.'],
  titel: ['Nebelakten', 'Nebelakten'],
  sequenz: ['Sequenz {0}', 'Sequence {0}'],
};

export const ersetzeName = (t, name) => t.replaceAll('{name}', name);

/** Englisches Wörterbuch aller Abspann-Texte (Rivalen-Tafeln für jeden Namen). */
// Titel, die anderswo etwas anderes heißen („Zu zweit“ ist auch ein Gegnerangriff: Two of them) – nur im Abspann so übersetzt
const NUR_IM_ABSPANN = new Set(['Zu zweit']);

export function abspannWoerterbuch(rivalen = {}) {
  const out = {};
  const add = ([de, en]) => { out[NUR_IM_ABSPANN.has(de) ? kontextSchluessel('abspann', de) : de] = en; };
  for (const t of Object.values(ABSPANN_TAFELN)) {
    add(t.titel);
    if (t.grund) add(t.grund);
    for (const [, g] of t.grund_wenn ?? []) add(g);
    if (t.schluss) add(t.schluss);
    Object.values(t.text).forEach(add);
  }
  Object.values(ABSPANN_RIVALE.titel).forEach(add);
  for (const r of Object.values(rivalen)) for (const name of [r.name, r.name2]) for (const [de, en] of Object.values(ABSPANN_RIVALE.text)) out[ersetzeName(de, name)] = ersetzeName(en, name);
  Object.values(ABSPANN_DU.titel).forEach(add);
  Object.values(ABSPANN_DU.seq).forEach(add);
  add(ABSPANN_DU.verzicht);
  add(ABSPANN_DU.offen);
  add(ABSPANN_KOOP.titel);
  add(ABSPANN_KOOP.text);
  for (const [h, names] of CREDITS) { add(h); names.forEach(add); }
  Object.values(ABSPANN_UI).forEach(add);
  for (const k of Object.keys(out)) if (out[k] === k) delete out[k]; // Namen und gleiche Wörter brauchen keinen Eintrag
  return out;
}
