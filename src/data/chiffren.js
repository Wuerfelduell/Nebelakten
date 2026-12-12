/**
 * Geheimschriften (Minispiel „Chiffre entschlüsseln“, 2026-11-29). In jeder Stadt liegen ein oder zwei verschlüsselte
 * Zettel neben dem Ankunftsort eines Viertels. Wer sie mit dem Chiffrierschieber entziffert (core/Chiffre.js,
 * ui/ChiffreUi.js), erfährt ein kleines Geheimnis des Ortes und findet ein Versteck mit einem kleinen Fund.
 *  - Rein freiwillig, keine Story hängt daran. Belohnung je Zettel einmal: Geld in der Höhe eines gewöhnlichen
 *    Kampfes der Stadt und ein vorhandenes Verbrauchsgut (keine neuen Gegenstände, keine Balance-Änderung).
 *  - Ringe: 1 in Kettlegate und Wexmoor, 2 ab Dunscar, 3 in Varrowmouth. Buchstabe Nr. i (nur Buchstaben gezählt)
 *    gehört zu Ring i mod n, jeder Ring verschiebt um seinen eigenen Schlüssel (Cäsar bzw. Vigenère mit kurzem Wort).
 *  - Klartext je Sprache [de, en] in Großbuchstaben A–Z ohne Umlaute; die Anzeige der Buchstaben ist von der
 *    Übersetzung ausgenommen (data-no-tr), der Klartext folgt der gewählten Sprache.
 *  - Überspringen (Barrierefreiheit) zeigt die Lösung und gibt denselben Fund.
 * Das englische Wörterbuch (src/i18n/en/chiffren.json) wird aus diesen Daten erzeugt (chiffrenWoerterbuch).
 */

import { kontextSchluessel } from '../i18n/kontext.js';

export const CHIFFRE_FLAG = (id) => `chiffre_${id}`;

/** Zettel: Karte(n), Ringschlüssel (je 1–25), Texte [de, en], Fund. */
export const CHIFFREN = [
  {
    id: 'kg_docks',
    karten: ['docks'],
    schluessel: [3],
    titel: ['Schmugglerzettel', 'Smuggler\'s note'],
    fund: ['Ein feuchter Zettel, mit Teer an einen Poller geklebt. Die Buchstaben ergeben keinen Sinn, noch nicht.', 'Tar holds a damp note to a bollard. You can\'t make sense of the letters. Not yet.'],
    hinweis: null,
    klar: ['DIE KISTE MIT DEM ROTEN SIEGEL LIEGT UNTER DEM DRITTEN POLLER.', 'THE CRATE WITH THE RED SEAL LIES UNDER THE THIRD BOLLARD.'],
    nach: ['Unter dem dritten Poller klemmt eine kleine Blechdose. Die Kiste ist längst fort, aber jemand hat seinen Anteil vergessen.', 'A small tin is wedged under the third bollard. The crate is long gone, but someone forgot their share.'],
    lohn: { geld: 12, items: { lampenoel: 1 } },
  },
  {
    id: 'kg_tavern',
    karten: ['tavern'],
    schluessel: [7],
    titel: ['Bierdeckel mit Zeichen', 'Beer mat with markings'],
    fund: ['Auf der Rückseite eines Bierdeckels stehen Buchstaben in sauberen Reihen. Wer schreibt so ordentlich in einer Schenke?', 'Neat rows of letters cover the back of a beer mat. Who has such a steady hand in a tavern?'],
    hinweis: null,
    klar: ['DAS GELD FUER DEN SPITZEL STECKT HINTER DEM LOSEN STEIN AM KAMIN.', 'THE INFORMANT\'S MONEY IS HIDDEN BEHIND THE LOOSE STONE BY THE HEARTH.'],
    nach: ['Der Stein am Kamin wackelt tatsächlich. Dahinter: ein paar Münzen und ein Verband, sorgfältig gefaltet. Der Spitzel kam wohl nie zurück.', 'The stone by the hearth really is loose. Behind it: a few coins and a bandage, carefully folded. The informant never came back, it seems.'],
    lohn: { geld: 15, items: { verband: 1 } },
  },
  {
    id: 'wx_salzmarkt',
    karten: ['wx_salzmarkt'],
    schluessel: [11],
    titel: ['Notiz eines Salzwiegers', 'A salt weigher\'s note'],
    fund: ['Zwischen zwei Salzsäcken steckt ein gefalteter Zettel. Die Schrift ist verschoben, als hätte jemand das Alphabet verrückt.', 'A folded note is tucked between two sacks of salt. The letters look familiar, but the alphabet seems to have slipped out of place.'],
    hinweis: null,
    klar: ['ZWEI SAECKE SALZ SIND FALSCH GEWOGEN. DER UNTERSCHIED LIEGT IM LEEREN FASS AM STEG.', 'THE WEIGHTS ON TWO SACKS OF SALT WERE FALSIFIED. THE DIFFERENCE IS IN THE EMPTY BARREL BY THE JETTY.'],
    nach: ['Im leeren Fass am Steg liegt ein Lederbeutel. Der Wieger hat gut abgezweigt, und nie abgeholt.', 'A leather pouch lies in the empty barrel by the jetty. The weigher skimmed a tidy sum and never came back for it.'],
    lohn: { geld: 20, items: { verband: 1 } },
  },
  {
    id: 'ds_kalkmarkt',
    karten: ['ds_kalkmarkt'],
    schluessel: [4, 17],
    titel: ['Verschlüsselter Schichtzettel', 'Coded shift slip'],
    fund: ['Ein Schichtzettel mit Kalkstaub in den Falten. Jeder zweite Buchstabe scheint anders verschoben, zwei Ringe also.', 'Lime dust clings to the folds of a shift slip. Every other letter shifts by a different amount. You\'ll need two rings.'],
    hinweis: ['Unterschrieben ist der Zettel mit einem einzigen Wort: SCHICHT.', 'The slip is signed with a single word: SHIFT.'],
    klar: ['MORGEN KEINE KONTROLLE AM KALKTOR. DIE MARKEN LIEGEN IM KARREN OHNE RAD. SCHICHT', 'NO INSPECTION AT THE LIME GATE TOMORROW. THE TOKENS ARE IN THE CART WITHOUT A WHEEL. SHIFT'],
    nach: ['Im Karren ohne Rad liegt ein Bündel Schichtmarken und eine Flasche Tonikum. Die Schicht, für die sie gedacht waren, ist nie gekommen.', 'A bundle of shift tokens and a bottle of tonic lie in the cart with the missing wheel. The crew they were meant for never came.'],
    lohn: { geld: 60, items: { tonikum: 1 } },
  },
  {
    id: 'cw_setzergasse',
    karten: ['cw_setzergasse'],
    schluessel: [9, 2],
    titel: ['Verdrehter Bleisatz', 'Scrambled type'],
    fund: ['Ein Abzug aus der Setzerei, die Lettern absichtlich vertauscht. Zwei Setzkästen, zwei Verschiebungen.', 'A proof from the print shop, its type swapped on purpose. Two type cases, two shifts.'],
    hinweis: ['Die erste Zeile beginnt mit DIE ZEITUNG.', 'The first line begins with TOMORROW\'S PAPER.'],
    klar: ['DIE ZEITUNG VON MORGEN IST SCHON GESETZT. WER SIE LIEST, KENNT DEN TAG VORAUS. EIN ABZUG LIEGT UNTER DER PRESSE.', 'TOMORROW\'S PAPER IS ALREADY SET. WHOEVER READS IT KNOWS THE DAY AHEAD. A PROOF LIES UNDER THE PRESS.'],
    nach: ['Unter der Presse liegt kein Abzug mehr, nur das Geld, mit dem jemand ihn bezahlen wollte, und ein Fläschchen Nebeltau. Morgen steht vielleicht schon darin, dass du es gefunden hast.', 'There is no proof under the press any more, only the money someone meant to pay for it, and a vial of mist dew. Perhaps tomorrow\'s paper already says you found it.'],
    lohn: { geld: 400, items: { nebeltau: 1 } },
  },
  {
    id: 'bh_aktenraum',
    karten: ['bh_aktenraum', 'bh_aktenraum__warm'],
    schluessel: [14, 21],
    titel: ['Chiffrierte Kurakte', 'Coded patient record'],
    fund: ['Eine Karteikarte, deren Zeilen mit zwei Schlüsseln verschoben sind. Jemand wollte nicht, dass die Schwestern sie lesen.', 'Someone used two cipher keys on this index card. Whatever it says, the sisters weren\'t meant to read it.'],
    hinweis: ['Es geht um PATIENTIN ZWOELF.', 'It concerns PATIENT TWELVE.'],
    klar: ['PATIENTIN ZWOELF WURDE NIE ENTLASSEN. IHR GELD RUHT NOCH IM DOPPELTEN BODEN DER AKTENKISTE.', 'PATIENT TWELVE WAS NEVER DISCHARGED. HER MONEY STILL RESTS IN THE FALSE BOTTOM OF THE FILE BOX.'],
    nach: ['Der doppelte Boden lässt sich mit dem Fingernagel heben. Darunter: ein Umschlag mit Geld und ein Säckchen Silberstaub. Auf dem Umschlag steht nur eine Zwölf.', 'You prise up the false bottom with a fingernail. Underneath: an envelope of money and a pouch of silver dust. The only mark on the envelope is the number twelve.'],
    lohn: { geld: 900, items: { silberstaub: 1 } },
  },
  {
    id: 'vm_registerkeller',
    karten: ['vm_registerkeller'],
    schluessel: [6, 19, 12],
    titel: ['Lotsenregister, verschlüsselt', 'Pilot register, encrypted'],
    fund: ['Ein Blatt aus dem Lotsenregister, nass und in drei Takten verschoben. Die Lotsen schreiben ihre Geheimnisse wie die Gezeiten: immer im Wechsel.', 'A page from the pilot register, wet and shifted in three beats. The pilots write their secrets like the tides: always alternating.'],
    hinweis: ['Es beginnt mit DAS SCHIFF.', 'It begins with THE SHIP.'],
    klar: ['DAS SCHIFF OHNE NAMEN LIEF BEI EBBE EIN. SEIN REGISTERBLATT FEHLT, ABER DER LOTSENLOHN LIEGT NOCH IM FACH DREIZEHN.', 'THE SHIP WITHOUT A NAME CAME IN AT LOW TIDE. ITS REGISTER PAGE IS MISSING, BUT THE PILOT\'S FEE IS STILL IN DRAWER THIRTEEN.'],
    nach: ['Fach dreizehn klemmt, dann gibt es nach. Darin der Lotsenlohn, nie ausgezahlt, und eine Phiole Geisteressenz, die nach Salz riecht.', 'Drawer thirteen sticks, then gives. Inside is the pilot\'s fee, never paid out, and a phial of spirit essence that smells of salt.'],
    lohn: { geld: 900, items: { geisteressenz: 1 } },
  },
];

/** Texte der Oberfläche [de, en]. */
export const CHIFFRE_UI = {
  art: ['Geheimschrift', 'Cipher'],
  geheim: ['Geheim', 'Coded'],
  klar: ['Entziffert', 'Decoded'],
  ring: ['Ring', 'Ring'],
  pruefen: ['Entziffert!', 'Deciphered!'],
  skip: ['Überspringen', 'Skip'],
  leave: ['Abbrechen', 'Cancel'],
  tasten: ['← → drehen · ↑ ↓ Ring wählen · E prüfen · U überspringen', '← → turn · ↑ ↓ choose ring · E check · U skip'],
  pad: ['Steuerkreuz ← → drehen · ↑ ↓ Ring · A prüfen · X überspringen · B zurück', 'D-pad ← → turn · ↑ ↓ ring · A check · X skip · B back'],
  drehen: ['Dreh die Ringe des Chiffrierschiebers, bis der Text lesbar wird.', 'Turn the rings of the cipher slide until the text becomes readable.'],
  ringe: ['Jeder Ring verschiebt nur seine eigenen Buchstaben (gleiche Farbe und Linie).', 'Each ring only shifts its own letters (same colour and line).'],
  falsch: ['Das ergibt noch keinen Sinn. Dreh weiter.', 'That does not make sense yet. Keep turning.'],
  geloest: ['Entschlüsselt', 'Deciphered'],
  uebersprungen: ['Lösung gezeigt (übersprungen).', 'Solution shown (skipped).'],
  wieder: ['Du hast diesen Zettel schon entschlüsselt.', 'You have already deciphered this note.'],
  links: ['Ring nach links drehen', 'Turn ring left'],
  rechts: ['Ring nach rechts drehen', 'Turn ring right'],
};

const de = (p) => p?.[0] ?? '';
const en = (p) => p?.[1] ?? '';

export const chiffreDef = (id) => CHIFFREN.find((c) => c.id === id) ?? null;

/** Englisches Wörterbuch aller deutschen Texte der Geheimschriften (Klartext ausgenommen, der folgt der Sprache selbst). */
export function chiffrenWoerterbuch() {
  const out = {};
  const pair = (p) => { if (p && de(p) && en(p)) out[de(p)] = en(p); };
  for (const c of CHIFFREN) { pair(c.titel); pair(c.fund); pair(c.hinweis); pair(c.nach); pair([`${de(c.titel)} ansehen`, `Examine ${en(c.titel).toLowerCase()}`]); pair([`${de(CHIFFRE_UI.geloest)}: ${de(c.titel)}`, `${en(CHIFFRE_UI.geloest)}: ${en(c.titel)}`]); }
  for (const p of Object.values(CHIFFRE_UI)) pair(p);
  // „Geheim“ heißt bei den Erfolgen Secret; auf dem Zettel (Fensterart chiffre) ist die verschlüsselte Zeile gemeint
  out[kontextSchluessel('chiffre', de(CHIFFRE_UI.geheim))] = en(CHIFFRE_UI.geheim);
  delete out[de(CHIFFRE_UI.geheim)];
  for (let i = 1; i <= 3; i++) pair([`${de(CHIFFRE_UI.ring)} ${i}`, `${en(CHIFFRE_UI.ring)} ${i}`]);
  return out;
}

/** Freie Bodenkachel nahe dem Ankunftsort einer Karte (2–6 Felder entfernt, nichts darauf). */
export function chiffrePlatz(m) {
  const base = m?.spawns?.default ?? Object.values(m?.spawns ?? {})[0];
  if (!base || !m.rows?.length) return null;
  const taken = new Set([...(m.npcs ?? []), ...(m.interactables ?? []), ...(m.roamers ?? []), ...(m.decor ?? [])]
    .filter((o) => Array.isArray(o.tile)).map((o) => `${o.tile[0]},${o.tile[1]}`));
  const doors = (m.interactables ?? []).filter((o) => Array.isArray(o.tile) && (o.kind === 'door' || o.kind === 'travel' || o.kind === 'nebel'));
  const spawns = Object.values(m.spawns ?? {}).filter(Array.isArray);
  const boden = new Set(['.', 's', 'w', 'g', m.rows[base[1]]?.[base[0]]].filter((ch) => ch && !/[#IRWDBTCQ~|]/.test(ch)));
  let best = null;
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const x = base[0] + dx;
    const y = base[1] + dy;
    const d = Math.abs(dx) + Math.abs(dy);
    if (x < 2 || y < 2 || x > m.rows[0].length - 3 || y > m.rows.length - 3) continue; // nicht am Kartenrand (Ausgänge)
    if (d < 2 || d > 6 || !boden.has(m.rows[y]?.[x]) || taken.has(`${x},${y}`)) continue;
    // nicht direkt vor Türen oder auf einem anderen Ankunftsort, Nachbarn begehbar (kein Zettel in einer Nische)
    if (doors.some((o) => Math.abs(o.tile[0] - x) + Math.abs(o.tile[1] - y) < 2) || spawns.some((s) => s[0] === x && s[1] === y)) continue;
    const frei = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => boden.has(m.rows[y + b]?.[x + a])).length;
    if (frei < 3) continue;
    const score = Math.abs(d - 3) * 2 + (dy > 0 ? 0 : 1); // gut drei Felder entfernt, lieber vor als hinter der Figur
    if (!best || score < best.score) best = { score, tile: [x, y] };
  }
  return best?.tile ?? null;
}

/** Legt die Zettel auf ihre Karten (nach allen Kulissen und Platzierungen). Karten, die es nicht gibt, entfallen. */
export function applyChiffren(content) {
  for (const c of CHIFFREN) for (const id of c.karten) {
    const m = content.maps?.[id];
    const tile = chiffrePlatz(m);
    if (!tile) continue;
    content.maps[id] = {
      ...m,
      interactables: [...(m.interactables ?? []), {
        id: `chiffre_${c.id}`, kind: 'chiffre', chiffre: c.id, tile, sprite: 'paper', marker: true, reach: 20,
        prompt: `${de(c.titel)} ansehen`, title: de(c.titel),
      }],
    };
  }
}
