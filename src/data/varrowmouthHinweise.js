// Story-Umbau K7, Teil 2 (Seb 02.12.2026): Spuren auf Ismay Harrow in den Akten I–IV und eine geschwächte Harrow.
// Die Hinweise verschieben die Deutung Schritt für Schritt (gefälschte Vergangenheit → Teil des Schutzes →
// Heilige oder Engel → sehr hoher Rang). Bestätigt wird erst beim Vorlesen der Schlusszeile (varrowmouthFinale.js).
// Harrow selbst kämpft nicht mehr: Das Register kämpft durch sie. Werte bleiben unverändert (keine Balance-Änderung).
//
// Umsetzung: Jeder Zusatz hängt einen Satz an einen bestehenden Beleg an. Ersetzt wird überall, wo der alte Text
// im Inhalt steht (Fakt, Beleg, Fundstelle), damit Akte, Notizbuch und Fundort dasselbe zeigen.

export const VM_HINWEISE_EN = {};
const L = (de, en) => { VM_HINWEISE_EN[de] = en; return de; };

/** [Beleg, alter Text (DE), Zusatz (DE), Zusatz (EN)] – der EN-Grundtext kommt aus dem bestehenden Wörterbuch. */
const ZUSAETZE = [
  // Akt I: Der Eintrag – sie hat keine Vergangenheit vor der Sturmflut
  ['k6_12_c3', 'Die Rechnung berechnet Papiergewicht, keinen Sitzplatz. Der Schreiber hat den Brief als Eingang geführt.',
    'Im selben Eingangsbuch beginnt Ismay Harrows eigener Eintrag erst nach der Sturmflut. Geburt, Ankunft, Ernennung: Zu keinem davon gibt es eine Akte.',
    'In the same intake book, Ismay Harrow\'s own entry only begins after the storm flood. Birth, arrival, appointment: there is no file for any of them.'],
  ['k6_13_c2', 'Auf dem Dienstplan ist die Nummer seit drei Monaten gestrichen. Die Durchlassklappe prüft Metall, nicht den Menschen davor.',
    'Als Harrow vorbeigeht, schlägt die Marke aus wie vor einem Hafen, nicht wie vor einem Menschen.',
    'When Harrow walks past, the token swings as it would before a harbour, not before a person.'],
  ['k6_13_c3', 'Tam legt die Marke offen hin. „Geliehen wäre freundlicher. Gestohlen stimmt. Mein eigener Name würde die Klappe nicht öffnen.“',
    'Über Harrow sagt sie nur: „Meine Großmutter hat sie alt genannt. Ich nenne sie alt. Keiner von uns weiß, wie alt.“',
    'About Harrow she only says: “My grandmother called her old. I call her old. Neither of us knows how old.”'],
  ['k6_14_c1', 'Auf dem Löschblatt steht: Mündliche Abmeldung unzulässig. Darunter hat jemand wieder und wieder ein Ausreisegesuch abgeschrieben.',
    'Daneben liegt eine vierzig Jahre alte Liste der Ämter. Harrows Unterschrift steht darunter. Ihr Name fehlt darauf.',
    'Next to it lies a forty-year-old list of the offices. Harrow\'s signature stands beneath it. Her name is missing from it.'],
  // Akt II: Ebbe – sie gehört zum Schutz der Stadt, ihr Name ist leer
  ['k6_21_c3', 'Das Küchenbuch zählt dieselbe Portion seit gestern. Ein fehlender Name hat weder den Hunger noch den Platz am Tisch entfernt.',
    'Nur eine Bewohnerin taucht in vierzig Jahren nie darin auf, nicht einmal als zusätzliche Portion: Ismay Harrow.',
    'Only one resident never appears in it in forty years, not even as an extra portion: Ismay Harrow.'],
  ['k6_23_c3', 'Nach dem Versuch hält Nell die Mütze mit beiden Händen. „Ich kann das wieder machen. Ich will aber vorher gefragt werden.“',
    'Bei Harrows Namen versucht sie es auch. Kein Strich wird blasser. „Da ist nichts zum Lösen“, sagt sie. „Als wäre der Name schon leer.“',
    'She tries it on Harrow\'s name too. No stroke grows paler. “There is nothing to loosen,” she says. “As if the name were already empty.”'],
  ['k6_24_c1', 'Die Netze um den Rumpf spannen sich vor jedem Schlag. Sie hängen an den angenagelten Namensstreifen, nicht an einer lebenden Besatzung.',
    'Mit jedem Schlag ruft die Wrackmutter nach „der Kronenlosen“.',
    'With every blow the Wreck Mother calls out for “the crownless one”.'],
  ['k6_24_c2', 'Nach dem Kampf bleiben die Streifen lesbar. Im stillen Kielraum liegt ein Verzeichnis eingesammelter Seiten.',
    'Darunter ein korrodiertes Metallband mit Gezeitenzeichen, zu groß für einen menschlichen Kopf. Als du es berührst, sagt eine Stimme: „Nicht verloren. Verteilt.“ In Harrows Nähe dreht es sich von selbst zu ihr.',
    'Beneath it, a corroded metal band with tide marks, too large for a human head. When you touch it, a voice says: “Not lost. Distributed.” Near Harrow it turns towards her by itself.'],
  // Akt III: Der Pegelrat – die Ämter tragen Teile ihrer Befugnis, sie war mehr als ein Mensch
  ['k6_31_c3', 'Der Zollrat räumt ein, die Vorladung zurückdatiert zu haben. So erscheint dein Zutritt als Befehl des Rats und nicht als Tams Verstoß.',
    'Im Siegelbuch des Zollamts liegt eine Unterschrift, die keinem Ratsmitglied gehört. Sie hat vierzig Jahre lang jede Ausnahme gedeckt.',
    'In the customs office\'s seal book lies a signature that belongs to no council member. For forty years it has covered every exception.'],
  ['k6_32_c3', 'Die Zollherrin nennt die Glättung schließlich Schutzrechnung. In ihren Fingern zieht sich eine Wasserlinie hoch, ohne dass sie es bemerkt.',
    'Die Rechnung folgt Befehlen, deren Urheber im Protokoll fehlt. Als Harrow die Rohstreifen ansieht, steht die Flut vor dem Fenster einige Atemzüge lang still.',
    'The calculation follows orders whose author is missing from the minutes. When Harrow looks at the raw strips, the tide outside the window stands still for a few breaths.'],
  ['k6_33_c3', 'Der Registerrat kann seine letzte Mahlzeit nicht nennen. Er spricht weiter über Pensionen, als beträfe ihn diese Lücke nicht.',
    'Harrow selbst führt das Registeramt nur als Verwalterin auf Widerruf. Wer sie widerrufen dürfte, steht nirgends.',
    'Harrow herself is listed by the register office only as an administrator subject to revocation. Who could revoke her is written nowhere.'],
  ['k6_34_c3', 'Der Hafenrat bestätigt den fehlenden Widerspruch. Er hielt die Kette für Schutz und ließ ihre Verlängerung unangefochten.',
    'Als Harrow das Protokoll zurückbekommt, kniet er kurz vor ihr, ohne es zu merken. Sie nennt die Gasse vor dem Fenster bei einem Namen, den sie vor der Sturmflut trug, und spricht ein Wort in einer Sprache, die du nicht kennst.',
    'When Harrow receives the minutes back, he kneels before her for a moment without noticing. She calls the lane outside the window by a name it bore before the storm flood, and speaks a word in a language you do not know.'],
  // Akt IV: Das alte Leuchtfeuer – etwas fiel vom Himmel, sie hat sich selbst verteilt
  ['k6_41_c2', 'Auf der letzten Seite steht Harrows Bitte um eine einmalige Übertragung während der Sturmflut. Osric hat die Einleitung geschrieben.',
    'Osric gesteht: In der Nacht vor der Sturmflut fiel etwas vom Himmel ins Meer. Er half, Namen, Erinnerung und Befugnis dieser Person über die Stadt zu verteilen. Den Namen spricht er nicht aus.',
    'Osric confesses: on the night before the storm flood, something fell from the sky into the sea. He helped spread that person\'s name, memory and authority across the town. He does not say the name.'],
  ['k6_43_c1', 'Die Totenliste der Sturmflut ist älter als Harrows Aufnahme. Die ersten Namen wurden von Hinterbliebenen bestätigt.',
    'Ganz oben stand ein Titel. Verbrannt ist alles bis auf eine Zeile: „Erste der Gezeiten“.',
    'At the very top stood a title. All of it is burned away except for one line: “First of the Tides”.'],
  ['k6_44_c3', 'Nach dem Leuchtfeuerkampf fällt die Lichtblende vom Messstreifen. Die gespeicherte Höhe und der heutige Außenpegel sind verschiedene Linien.',
    'Die Stimme, die im Wächter gebunden war, sagt nur: „Ich legte die Krone ab. Ich teilte meinen Namen. Ich gab dem Meer alles, was es an mir erkennen konnte.“',
    'The voice that was bound in the warden only says: “I laid down the crown. I divided my name. I gave the sea everything it could recognise in me.”'],
];

/** Harrow kämpft nicht selbst: das Register kämpft durch sie (gleiche Werte, neue Texte). */
const HARROW = {
  name: L('Die Wasserzeichen der Pegelherrin', 'The Tide Mistress\'s Watermarks'),
  intro: L('Harrow steht auf, aber sie ist es nicht, die angreift. „Ich kann dich nicht aufhalten“, sagt sie leise. „Es kann.“ Die Wasserzeichen lösen sich von ihrer Haut und stellen sich zwischen euch. Sie selbst bleibt dahinter stehen wie eine Laterne, an der ein anderer zieht.',
    'Harrow stands up, but she is not the one who attacks. “I cannot stop you,” she says quietly. “It can.” The watermarks peel away from her skin and place themselves between you. She herself stays behind them like a lantern someone else is pulling on.'),
  win_text: L('Die Wasserzeichen fallen von ihr ab. Harrow setzt sich, wie man sich nach einer langen Schicht setzt. Sie hat keinen einzigen Schlag geführt. Aber das Register an den Wänden atmet weiter, ohne sie.',
    'The watermarks fall away from her. Harrow sits down the way one sits after a long shift. She has not struck a single blow. But the register on the walls keeps breathing, without her.'),
  flut_text: L('Wasser schießt durch die Fugen. Das Register hebt die Flut, und Harrow kann sie nicht halten. Du musst hinauf, bevor die Treppe unter Wasser steht. Bei Ebbe wartet es.',
    'Water shoots through the joints. The register raises the tide, and Harrow cannot hold it back. You have to go up before the stairs are under water. At low tide it waits.'),
  meldung: L('Harrow sinkt auf die Knie. Die Namen auf ihrer Haut stehen ohne sie auf und lesen sich selbst vor.',
    'Harrow sinks to her knees. The names on her skin rise without her and read themselves aloud.'),
  aufnahme: L('Das Register nimmt einen Namen auf. Die Wasserzeichen werden dichter: +13 Abwehr.',
    'The register takes in a name. The watermarks grow denser: +13 defence.'),
};
const PHASE1 = L('„Dann tritt in die Zeile. Ich halte sie nicht mehr.“ Harrow lässt die Hände sinken. Das Wasserzeichen schließt sich trotzdem, ohne sie.',
  '“Then step into the line. I no longer hold it.” Harrow lowers her hands. The watermark closes anyway, without her.');

const TEXTE = new Map(ZUSAETZE.map(([, alt, de, en]) => [alt, [de, en]]));

/** Ersetzt jeden String-Wert, der genau einem alten Belegtext entspricht (Fakt, Beleg, Fundstelle). */
function ersetze(obj, neu, seen = new WeakSet()) {
  if (!obj || typeof obj !== 'object' || seen.has(obj)) return;
  seen.add(obj);
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    if (typeof v === 'string') { if (neu.has(v)) obj[k] = neu.get(v); } else ersetze(v, neu, seen);
  }
}

/** Baut die neuen Belegtexte (DE → DE+Zusatz) und trägt die EN-Paare ein. `en` ist das bestehende Wörterbuch. */
export function hinweisTexte(en = {}) {
  const neu = new Map();
  for (const [alt, [de, zen]] of TEXTE) {
    const enAlt = en[alt];
    neu.set(alt, enAlt ? L(`${alt} ${de}`, `${enAlt} ${zen}`) : `${alt} ${de}`);
  }
  return neu;
}

export function applyIsmayHinweise(content, en = {}) {
  const neu = hinweisTexte(en);
  ersetze(content, neu);
  const e = content.encounters.pegelherrin;
  if (e) {
    Object.assign(e, { name: HARROW.name, intro: HARROW.intro, win_text: HARROW.win_text, flut_text: HARROW.flut_text });
    if (e.phase2) e.phase2.meldung = HARROW.meldung;
    const auf = e.attacks.find((a) => a.name === 'Aufnahme');
    if (auf) auf.text = HARROW.aufnahme;
  }
  const r = content.encounters.pegelherrin_register;
  if (r) r.flut_text = HARROW.flut_text;
  const p1 = content.dialogues.k6_harrow?.nodes?.k6_harrow_phase1;
  if (p1) p1.text = PHASE1;
}

export const ISMAY_HINWEIS_BELEGE = ZUSAETZE.map(([id]) => id);
