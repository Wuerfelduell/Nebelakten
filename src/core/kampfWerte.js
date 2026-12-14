// Kampfwerte und reine Hilfsfunktionen des Kampfes (Stellschrauben, Fenster, Fertigkeiten-Tabelle). Combat.js exportiert alles weiter.
import { PERFECT_DODGE } from './Seq4.js';

export const WINDOW = { parry: 80, dodge: 140 }; // ± Millisekunden um den Einschlag

export const ELITE_PARRY = 65; // Eliten und Bosse: noch engeres Parierfenster

// Schwierigkeit: echte Gegner (keine Übung) halten mehr aus und schlagen härter.
/** Niederlage im Kampf (Seb 07.12.): so viel Unruhe (vor Grad/Seq-5-Faktor), ohne Pfad so viele Nerven. Nicht auf Albtraum. */
export const TOD_UNRUHE = 15;
export const ENEMY_HP_MULT = 1.4;

export const ENEMY_DMG_MULT = 1.4;

export const ELITE_HP_MULT = 1.0; // zusätzlich zu den Daten (Elite ×1,5 der Grundform)

export const ELITE_DMG_MULT = 0.9; // Eliten haben in den Daten schon +30 % Schaden, so bleibt es bei etwa +60 %

// Zu zweit: der Gegner hält mehr aus, je nachdem wie stark Spieler 2 zuschlägt: mindestens +70 %
// (Spieler 2 halb so stark oder schwächer), bei gleich starkem Spieler 2 +150 %, dazwischen linear,
// bei einem stärkeren Spieler 2 bis +190 %. Er greift jede Runde jeden stehenden Spieler einmal an,
// dafür etwas schwächer pro Schlag. So muss sich jeder selbst verteidigen, und keiner steht nur daneben.
export const DUO_HP_SHARE_MIN = 0.7; // Zusatzleben, wenn Spieler 2 höchstens halb so stark ist

export const DUO_HP_SHARE = 1.5; // Zusatzleben bei gleich starkem Spieler 2

export const DUO_POWER_MIN = 0.5; // Spieler 2 zählt mindestens halb ...

export const DUO_POWER_MAX = 1.25; // ... und höchstens so viel wie 1,25 Ermittler

export const DUO_HP_MULT = 1 + DUO_HP_SHARE; // bei gleich starken Spielern

export const DUO_DMG_MULT = 0.85;

// Ab Kapitel 3 (nach dem Leuchtfeuer): Untergrenze der Gegnerleben je Rang, allein gespielt (vor dem Koop-Aufschlag).
// Zu zweit (gleich starke Spieler, ×2,5) ergibt das 2000 / 4000 / 8000. Wächter, Spiegel, Übungen und Ausreißer (flees_after) ausgenommen.
export const HP_FLOOR_FROM_CHAPTER = 3;

export const HP_FLOOR = { normal: 800, elite: 1600, boss: 3200 }; // Seb 2026-11-12: Duo mit Seq 5 macht ~1050/Runde → normal ~2, Elite ~4, Boss ~8 Runden

// Ab Kapitel 3 schlagen reguläre Gegner (die mit Lebens-Untergrenze) härter zu als in Wexmoor (dort ×1,5) und zu zweit ohne Abschlag.
// Die Untergrenze macht sie nur zäher, nicht sanfter. Kapitel 4/5 tragen ihren Aufschlag schon in den Rohdaten (halbgott_skaliert).
// Seb 2026-11-12: Ziel je Gegnerzug (nach Schadensminderung, Seq 5) normal ~40, Elite ~60, Boss 70–90. Bosse schafft man allein erst mit Seq 4.
// Kapitel 4 (Calderwick/Briarholt, Seq 4): Halbgötter machen gut doppelt so viel Schaden und haben doppelt so viel Leben
// wie Seq 5 in Dunscar. Gleiche Untergrenze wie Kapitel 3 hieß: Kapitel 4 ist leichter als Dunscar. Darum dort ×2 Leben, ×1,4 Schaden.
export const LATE_DMG_MULT = { 3: { normal: 2.1, elite: 2.35, boss: 2.6 }, 4: { normal: 1.4, elite: 1.4, boss: 1.4 } };

export const HP_FLOOR_CHAPTER_MULT = { 4: 2 };

export function hpFloor(enc) {
  if (enc.practice || enc.mirror || enc.waechter || enc.flees_after || !(enc.chapter >= HP_FLOOR_FROM_CHAPTER)) return 0;
  return HP_FLOOR[enc.boss ? 'boss' : enc.elite ? 'elite' : 'normal'] * (HP_FLOOR_CHAPTER_MULT[enc.chapter] ?? 1);
}

// Flächenangriff: zu zweit holt der Gegner manchmal zu einem Schlag aus, der beide Spieler zugleich trifft.
// Jeder muss dann im selben Takt für sich abwehren. Eliten und Bosse tun das öfter.
export const SWEEP_CHANCE = 0.3;

export const SWEEP_CHANCE_TOUGH = 0.45;

export const SWEEP_DMG_MULT = 1.0; // Stellschraube: Schaden je Getroffenem beim Flächenangriff

export const ARMOR = { elite: 2, boss: 3 }; // zieht jedem Treffer so viel ab (mindestens 1 bleibt)

/**
 * Rüstungsdurchbruch (`armor_break`): Die Werte 1 und 2 stammen aus der Zeit, als Bosse 3 Rüstung hatten, und meinen
 * „eine Stufe“ bzw. „zwei Stufen“ (Text der Laterne: „der Panzer verliert eine Stufe“). Gegen gepanzerte Gegner wie
 * Starling (40) nahmen sie nur 1 bis 2 Punkte, also fast nichts (Seb 08.12.: „Rüstungsdurchbruch funktioniert nicht“).
 * Jetzt nimmt jede Stufe ein Drittel der Anfangsrüstung, mindestens so viele Punkte wie angegeben.
 */
/**
 * Stufen Rüstungsdurchbruch einer Fertigkeit. Seb 09.12. (Tester Hoa): „Panzerbruch funktioniert nicht“. `guard_break`
 * brach nur den aufgebauten Panzer (enemyGuard), den Starling & Co. meist gar nicht haben; gegen 40 Rüstung blieb der
 * Schlag wirkungslos. Panzerbrecher zählen jetzt mindestens als eine Stufe Rüstungsdurchbruch.
 */
export function bruchStufen(sk) {
  return Math.max(sk?.armor_break ?? 0, sk?.guard_break ? 1 : 0);
}

export function ruestungsBruch(stufen, ruestung, anfang = ruestung) {
  if (!stufen || !ruestung) return 0;
  return Math.min(ruestung, Math.max(stufen, Math.round((anfang || ruestung) * stufen / ARMOR.boss)));
}

export const COUNTER_MULT = 0.3; // Konter nach einer Parade

export const RIPOSTE_MULT = 1.0; // Gegenschlag nach voll parierter Attacke

export const FOLLOWUP_CHANCE = 0.3; // Eliten und Bosse hängen manchmal einen Schlag an

export const RING_GAP = 80; // ms Pause zwischen Einschlag und nächstem Ring

export const RING_FOLLOW_LEAD = 500; // Vorlauf der Folgeringe in der Übung

export const JITTER = 160; // Schläge kommen zufällig bis zu so viel früher/später

// Wie sich der Ring zusammenzieht: u = vergangene Zeit (0..1) -> Anteil geschlossen (0..1).
// Der Einschlag bleibt immer bei u = 1, nur das Tempo des Rings täuscht.
export const RING_CURVES = {
  linear: (u) => u,
  schnell_langsam: (u) => 1 - (1 - u) ** 2.6, // schließt erst schnell, kriecht dann
  langsam_schnell: (u) => u ** 2.6, // trödelt, dann schnappt er zu
  stocken: (u) => (u < 0.35 ? u * 1.6 : u < 0.65 ? 0.56 : 0.56 + (u - 0.65) * (0.44 / 0.35)), // hält in der Mitte an
  finte: (u) => (u < 0.45 ? u * 1.7 : u < 0.7 ? 0.765 - (u - 0.45) * 1.4 : 0.415 + (u - 0.7) * (0.585 / 0.3)), // zuckt zurück
  // Seb 2026-11-27: mehr Muster
  letzte_pause: (u) => (u < 0.55 ? u * (0.86 / 0.55) : u < 0.86 ? 0.86 : 0.86 + (u - 0.86) * (0.14 / 0.14)), // rast fast zu, hält kurz vor dem Einschlag still, dann zu
  spaeter_start: (u) => (u < 0.4 ? 0.04 * Math.sin(u * 40) : (u - 0.4) / 0.6), // lauert offen, dann zieht er durch
  doppelfinte: (u) => (u < 0.25 ? u * 2.4 : u < 0.4 ? 0.6 - (u - 0.25) * 2.4 : u < 0.6 ? 0.24 + (u - 0.4) * 3 : u < 0.75 ? 0.84 - (u - 0.6) * 3 : 0.39 + (u - 0.75) * (0.61 / 0.25)), // zuckt zweimal zurück
  pulsieren: (u) => Math.min(1, u + 0.14 * Math.sin(u * Math.PI * 5) * (1 - u)), // atmet ein und aus, während er sich schließt
  ruck: (u) => { const s = Math.floor(u * 4) / 4; return s + Math.min(1, (u - s) * 4 / 0.3) * 0.25; }, // schließt in vier Rucken
  ausholen: (u) => (u < 0.45 ? 0 - 0.35 * Math.sin((u / 0.45) * Math.PI / 2) + 0 : -0.35 + ((u - 0.45) / 0.55) ** 1.6 * 1.35), // weitet sich erst, dann stürzt er zu
};

// Seb 2026-11-30: die neuen Muster (ab letzte_pause) und die Kombo-Takte sind zu hart für Neulinge.
// Gewöhnliche Gegner und Eliten nutzen wieder nur die alten fünf Kurven im gleichmäßigen Takt;
// alles darüber hinaus bleibt Bossen und ähnlichen Prüfungen vorbehalten (siehe harteMuster()).
export const RING_CURVES_SANFT = ['linear', 'schnell_langsam', 'langsam_schnell', 'stocken', 'finte'];

/**
 * Takt mehrteiliger Attacken (Seb 2026-11-27: "mal langsam, dann wird's schneller, mal mit Pause"):
 * verändert je Schlag die Vorlaufzeit (lead ×) und hängt vor einem Schlag eine Pause an (gap in ms).
 * i: Nummer des Schlags (0 = erster), n: Anzahl Schläge.
 */
export const RHYTHMS = {
  gleich: () => ({ lead: 1, gap: 0 }),
  anziehen: (i) => ({ lead: Math.max(0.6, 1.3 - 0.28 * i), gap: 0 }), // wird von Schlag zu Schlag schneller
  bremsen: (i) => ({ lead: Math.min(1.6, 0.75 + 0.3 * i), gap: i ? 60 * i : 0 }), // beginnt hastig, wird zäh
  zoegern: (i, n) => (i === n - 1 && n > 1 ? { lead: 1.15, gap: 380 } : { lead: 0.9, gap: 0 }), // Pause vor dem letzten Schlag
  salve: (i) => ({ lead: i ? 0.78 : 1, gap: 0 }), // die Folgeschläge prasseln
};

export const RING_LEAD_MIN = 300;

// Aufladeschlag (Seb 2026-11-27, ab 2026-11-30 nur noch Bosse und Mittelbosse): starke Gegner holen sichtbar zu einem großen Angriff aus.
// Die Aufladung lässt sich NICHT unterbrechen (Betäubung/Verwirrung warten bis danach), man begegnet ihr mit
// Ausweichen, Parieren, Schutz, Heilung oder Rückzug. Im Koop trifft der Schlag alle Stehenden.
export const CHARGE_CHANCE = { elite: 0.15, boss: 0.15 }; // je Gegnerzug ab Runde 2 (Daten: `charge`: Zahl oder false)

export const CHARGE_COOLDOWN = 3; // so viele Runden nach dem Schlag keine neue Aufladung

export const CHARGE_MULT = 1.8; // Schaden je Schlag der aufgeladenen Attacke

export const CHARGE_HP_CAP = 0.55; // ein einzelner aufgeladener Schlag nimmt höchstens so viel der maximalen Leben (kein Sofort-K.o. aus vollen Leben)

export const CHARGE_LEAD = 1100; // langer, gut lesbarer Ring

// Eigener Zufall für Takt und Aufladung, damit der bisherige Kampfzufall (Ringkurven, Nachsetzen, Flächenangriffe) unverändert bleibt.
// Tests setzen TAKT.seed für reproduzierbare Abläufe.
export const TAKT = { seed: null };

export function taktRng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DODGE_COST = 3; // Ausweichen kostet Nerven (Artefakte: dodge_cost dazu), Paraden geben welche zurück (parry_nerves dazu)

export const PARRY_GAIN = 2;

export const ATTACK_NERVES = 4; // der einfache Angriff lässt dich Atem holen: Nerven zurück, mehr bei präzisem Treffer

export const ATTACK_NERVES_PERFECT = 6;

export const ENRAGE_AT = 0.4; // unter 40 % Leben wird der Gegner schneller und härter

/**
 * Seb 2026-12-07: Nach einer Verwandlung steht der Gegner wieder mit vollem Leben da (sonst fiel er nach einem Hieb).
 * Gilt für jede zweite Phase (`phase2`, bei halben Leben) und für die Verwandlung in Rage (diese Gegner, Kampfblatt in
 * world/assets.js BOSS_FORMS). Nie in Übungskämpfen.
 */
export const RAGE_VERWANDLUNG = new Set(['rost_vater', 'schleier_mutter', 'miriam', 'dreizehnter_gast', 'miss_wren', 'leuchtfeuer']);
export const VERWANDLUNG_TEXT = 'Die Verwandlung heilt alle Wunden.';
export const VERWANDLUNG_TEXT_TEIL = 'Die Verwandlung heilt einen Teil der Wunden.';
/** Ritual-Wächter verwandeln sich nicht, ihre zweite Phase ist nur ein Angriffswechsel: keine Heilung danach. */
export const KEINE_VERWANDLUNG = /^hg_\w+waechter_/;
/**
 * Seb 14.12.: Heilung bei der Verwandlung gibt es immer; wie weit, ist Balance je Boss. Wert = Anteil des maximalen
 * Lebens, auf den der Balken nach der Verwandlung steigt (1 = voll). Erster passender Eintrag gilt, sonst 1.
 * Abgestimmt mit tools/balance/verwandlung-heilung.mjs, Tabelle docs/balance/verwandlung-volles-leben.md.
 */
export const VERWANDLUNG_HEIL = [
  // K1: Lernbosse, Starling (zwei Kämpfe, Sternwarte) bleibt der härteste Boss des Kapitels
  [/^(miss_wren|miriam|dreizehnter_gast)$/, 0.75],
  // K2: direkt nach dem Leuchtfeuer kommt Brandt ohne Rast; die Sektenhäupter sind schon die längsten Kämpfe
  [/^(leuchtfeuer|wx_brandt_(rein|moor|meister)|enemy_sk_\w+_haupt)$/, 0.65],
  // Rivalen kommen immer wieder (bis zu einmal am Tag), Starling am Thron hat danach noch seine Gestalt
  [/^(rivale2?_\w+|hs2_starling)$/, 0.65],
  // Engel des Thrones: Laterne, Faden und Uhr sollen ihn auf Seq 2 allein meistens schlagen (seq2_engel_balance.test.js)
  [/^hs2_engel_\d$/, 0.6],
  // Varrowmouth-Kette ohne Rast dazwischen (Wrackmutter, Leuchtfeuerwächter, Pegelherrin): Laterne allein auf Seq 2 muss durch
  [/^(wrackmutter|leuchtfeuerwaechter|pegelherrin(_register)?)$/, 0.65],
  // Seq-1-Pfadgänger: Endspiel
  [/^s1b_\w+$/, 0.75],
  // Ismay als Königin: das Duell hat keinen zweiten Versuch (Niederlage = Ende „Ismay siegt“)
  [/^ismay_koenigin$/, 0.65],
];
/** Auf welchen Anteil des maximalen Lebens heilt die Verwandlung dieses Gegners (Begegnungs-Id)? 0 = gar nicht. */
export const verwandlungsAnteil = (id) => {
  if (KEINE_VERWANDLUNG.test(id ?? '')) return 0;
  const treffer = VERWANDLUNG_HEIL.find(([muster]) => muster.test(id ?? ''));
  return treffer ? treffer[1] : 1;
};
export const verwandlungHeilt = (id) => verwandlungsAnteil(id) > 0;

export const EARLY_LIMIT = 450; // frühere Tastendrücke zählen noch nicht

export const AP_MAX = 6;

export const AP_START = 1;

export const SEQ5_AP_SEQ = 5; // ab Sequenz 5 (alle Pfade) …

export const SEQ5_AP_BONUS = 1; // … +1 maximale Konzentration

export const AP_MAX_CAP = 10; // mehr Pips passen nicht in die Leiste

// Meistertreffer (Seb 2026-11-13): ein winziger roter Kern mitten im Gold, so klein wie das alte Präzisionsfenster,
// bei jeder Fertigkeit und beim Angriff. Trifft stärker als Gold und zählt sonst wie ein präziser Treffer.
export const MEISTER_WINDOW = 0.2; // Anteil des normalen Gold-Fensters

export const GRADE_MULT = { meister: 1.6, perfect: 1.3, good: 1, miss: 0.4 };

/** Zählt die Bewertung als präziser Treffer (Gold oder Meister)? */
export const isPerfectGrade = (g) => g === 'perfect' || g === 'meister';

/**
 * Präzise Fertigkeiten: alles, was betäubt oder richtig viel Schaden macht, wirkt nur bei einem präzisen Treffer voll.
 * Ein guter Treffer richtet nur noch einen Bruchteil an und betäubt nicht; dafür ist das goldene Fenster auf ein Fünftel
 * geschrumpft (PRECISE_WINDOW, seit 2026-11-13 zwei Fünftel: Betäuben war kaum zu treffen). So lässt sich Betäuben + Angriff nicht endlos wiederholen.
 * Als „richtig viel Schaden“ gilt: Treffer × Waffenfaktor ≥ HEAVY_MULT oder Treffer × Grundschaden ≥ HEAVY_FLAT.
 * In den Daten lässt sich das je Fertigkeit mit `precise: true/false` überschreiben.
 */
/** Taktbalken der Angriffe (CombatScene): Dauer je Balken in ms (erster, weitere), Goldfenster und Silberfenster als Anteil des Balkens, Lage der Mitte. */
export const QTE = { dur: [950, 750], perfect: 0.045, good: 0.13, centerMin: 0.55, centerSpan: 0.3 };

export const PRECISE_WINDOW = 0.4; // Anteil des normalen Perfect-Fensters

export const PRECISE_GRADE_MULT = { meister: 1.6, perfect: 1.3, good: 0.45, miss: 0.25 };

export const HEAVY_MULT = 3.5;

export const HEAVY_FLAT = 24;

export const WEAK_MULT = 1.5;
/** `stark_if` (Seb 2026-12-02, Ismay nach der Romanze): Der Gegner kennt deine Deckung, seine Treffer wiegen so viel mehr. */
export const STARK_MULT = 1.25;

/**
 * Sequenz-Schranke: Gegner mit `min_seq` (z. B. Starling 7, die Namenlose 6, das Leuchtfeuer 5) sind höhere Wesen.
 * Wer eine schwächere Sequenz hat (oder gar keinen Pfad), richtet nur einen Bruchteil seines Schadens an.
 * Je Gegner überschreibbar mit `ward_mult` (Leuchtfeuer: 0.2).
 */
export const SEQ_WARD_MULT = 0.08;

/**
 * Flucht vor starken Gegnern: Eliten, Bosse und die Grauspäher lassen dich nicht einfach gehen. Wer „Fliehen“ wählt,
 * beendet seinen Zug und muss noch so viele Gegnerrunden durchhalten, erst dann ist er weg. Normale Gegner: sofort.
 * In den Daten je Gegner `flee_rounds` (0 = sofort) oder je Gebiet als Zahl bzw. { normal, elite, boss }.
 */
export const FLEE_ROUNDS_TOUGH = 2;

// Zweite Pfadfertigkeiten (faehigkeiten2.json): `slow` dehnt den nächsten gegnerischen Angriff (Ringe laufen langsamer),
// `weaken` [mult, rounds] dämpft seinen Schaden, `focus` hebt die Bewertung der nächsten eigenen Fertigkeit um eine Stufe.
export const SLOW_MULT = 1.35;

// Laterne ist Okkultjäger (Seb 2026-11-13): ab Seq 8 gegen Okkultes stark (occult_mult), dafür gegen
// nicht-okkulte Gegner (Menschen, Tiere, Schichtgänger) nur 70 % Schaden. Mal ein Hoch, mal ein Tief.
export const LATERNE_PROFAN_MULT = 0.7;

export const LATERNE_PROFAN_SEQ = 8;

// Verwirrung (Seb 2026-11-13: Schlüssel schaffte jeden Gebietsboss, weil er ihn jede Runde verwirren konnte):
// Eliten und Bosse durchschauen die Täuschung danach so viele Runden lang, bevor sie wieder greift.
export const CONFUSE_LOCK = { elite: 1, boss: 2 };

// Moor Seq 4 (Seb 2026-11-26): Begraben (`bury`) lässt den Gegner eine Runde aussetzen. Eliten und Bosse graben sich danach
// so viele Runden lang frei, bevor es wieder greift (wie die Verwirrung). Bei mehreren Gegnern springt das Gift des
// Begrabenen auf den nächsten Gegner über, der keines (oder ein schwächeres) trägt.
export const BURY_LOCK = { elite: 1, boss: 2 };

// Moor Seq 4 hat drei Kampffertigkeiten (Seb 2026-11-26): Torfschicht (Hauptfertigkeit, `overheal_shield`: Überheilung wird
// Schutz für den Geheilten), Begraben (`bury`) und Torf-Retter (`torf_ward`, `once`: einmal je Kampf gewirkt, legt sich auf jeden
// Stehenden; der erste tödliche Treffer an ihm wird abgefangen: 1 Leben, dazu Schutz in Höhe von TORF_RETTER_SHIELD des Höchstlebens).
export const TORF_RETTER_SHIELD = 0.25;

export const GRADE_UP = { miss: 'good', good: 'perfect', perfect: 'perfect', meister: 'meister' };

/**
 * Gegnergruppen (Seb 2026-11-26): ein Kampf kann gegen 1 bis 3 Gegner gehen. Der erste ist der Anführer (seine Daten
 * bestimmen Kulisse, Flucht, Gebiet und Prüfungsregeln), die übrigen sind Begleiter. Begleiter haben nur einen Teil
 * ihres Lebens und Schadens und greifen je Runde einmal an (der Anführer zu zweit wie gewohnt jeden Spieler).
 * Beute würfelt jeder Gegner selbst, Verdauung zählt Begleiter zu GROUP_REWARD.
 */
export const MAX_FOES = 3;

export const GROUP_HP_SHARE = 0.5;

export const GROUP_DMG_SHARE = 0.55;

export const GROUP_REWARD = 0.5;

/** Gruppenbonus (Seb 2026-11-26): je Begleiter +25 % Geld und Beutechance auf jede Beute der Gruppe, zusätzlich zur eigenen Beute jedes Begleiters. */
export const GROUP_LOOT_BONUS = 0.25;

/**
 * Flächenfertigkeiten (`aoe: true`, data/flaechenFaehigkeiten.js): treffen alle stehenden Gegner, dafür richten sie
 * immer (auch gegen einen einzelnen Gegner) nur AOE_DMG_MULT ihres Schadens an, Brand eingeschlossen.
 */
export const AOE_DMG_MULT = 0.75;

// Werte, die jeder Gegner für sich hat (Gruppen); lesen und schreiben sich über `this.fi` (aktueller Gegner).
export const PER_FOE = ['id', 'enc', 'enemy', 'armor', 'armorStart', 'unparryable', 'weak', 'stunned', 'confused', 'confuseLock', 'burn', 'enemyGuard', 'veiled',
  'weakened', 'slowed', 'readNext', 'attackIndex', 'phase2', 'phased', 'phaseNote', 'roundDmg', 'capped', 'selfHit', 'struck',
  'hpMult', 'dmgMult', 'duoFull', 'maxRoundDmg', 'share', 'zoneTier', 'buryLock', 'charging', 'chargeCool', 'lernt', 'verwandelt'];

/** Gesperrte Paraden der aktuellen Attackenfolge, für Kampf und Bestiarium. */
export function unparierbar(enc) {
  const attacks = enc?.attacks ?? [];
  const flagged = attacks.some((a) => a.unparryable !== undefined);
  const heavy = attacks.filter((a) => a.hits?.length === 1).sort((a, b) => b.damage - a.damage)[0];
  return attacks.filter((a) => (flagged ? a.unparryable : a === heavy && attacks.length > 2)).map((a) => a.name);
}

export const SKILLS = {
  attack: { name: 'Angriff', cost: 0, hits: 1, mult: 1, desc: 'Ein Schlag im Takt. +1 Konzentration, +2 bei präzisem Treffer.' },
  double: { name: 'Doppelschlag', cost: 2, hits: 2, mult: 0.85, desc: 'Zwei schnelle Schläge, beide im Takt.' },
  blind: { name: 'Laternenblende', cost: 2, hits: 1, mult: 0.3, stun: true, desc: 'Blendet den Gegner. Nur ein präziser Treffer lässt ihn eine Runde aussetzen.' },
  ward: { name: 'Bannwort', cost: 3, hits: 1, flat: 12, composure: 15, desc: 'Ein Wort aus den Archivakten. 12 Schaden, doppelt gegen Okkultes. Kostet 15 Nerven.' },
};

// Fertigkeiten ohne eigene `composure`-Kosten zahlen nach Konzentration (Pathways.js: SKILL_COMPOSURE_BY_COST),
// mit höherer Sequenz gewöhnt man sich an die älteren (skillHabit). Der einfache Angriff kostet nie Nerven.

/** Ist die Fertigkeit präzise (voller Effekt nur bei perfektem Takt)? */
export function isPrecise(sk) {
  if (!sk) return false;
  if (sk.precise !== undefined) return !!sk.precise;
  if (sk.stun) return true;
  const hits = sk.hits || 0;
  if (sk.flat) return hits * sk.flat >= HEAVY_FLAT;
  return hits * (sk.mult ?? 0) >= HEAVY_MULT;
}

/** Wie viele Takt-Drücke eine Fertigkeit verlangt: ihre Treffer, bei präzisen Fertigkeiten ohne Treffer (z. B. Fangnetz) einer für die Betäubung. */
export function skillBars(sk) {
  return sk.hits || (isPrecise(sk) ? 1 : 0);
}

/** Bewertet einen Verteidigungsdruck. offset = Drückzeit - Einschlagzeit (ms). */
export function judgeDefense(kind, offset, dodgeMult = 1, parryWindow = WINDOW.parry, zuschlag = 0) {
  const a = Math.abs(offset);
  if (kind === 'parry' && a <= parryWindow + zuschlag) return 'parry';
  if (kind === 'dodge' && a <= WINDOW.dodge * dodgeMult + zuschlag) return 'dodge';
  return 'miss';
}

/** Perfektes Ausweichen (Ritual der Uhr): Druck höchstens PERFECT_DODGE ms neben dem Einschlag. */
export function isPerfectDodge(kind, offset, zuschlag = 0) {
  return kind === 'dodge' && Math.abs(offset) <= PERFECT_DODGE + zuschlag / 2;
}

/** Offensive Fertigkeit (Ritual des Kessels verbietet sie): Schaden, Brand, Betäuben, Verwirren, Schwächen, Stehlen. */
export function isOffensive(sk) {
  return !!(sk.hits || sk.flat || sk.burn || sk.extend_burn || sk.stun || sk.confuse || sk.weaken || sk.steal || sk.guard_break || sk.armor_break || sk.drain || sk.weak);
}

/** Bewertet einen Angriffs-Takt. pos und zone.center liegen zwischen 0 und 1. */
export function judgeTiming(pos, zone, zuschlag = 0) {
  if (pos === null || pos === undefined) return 'miss';
  const d = Math.abs(pos - zone.center);
  if (zone.meister && d <= zone.meister + zuschlag / 2) return 'meister';
  if (d <= zone.perfect + zuschlag / 2) return 'perfect';
  if (d <= zone.good + zuschlag) return 'good';
  return 'miss';
}

// Werte, die jeder Spieler im Kampf für sich hat (zu zweit: Spieler 1 und 2).
export const PER_FIGHTER = ['ap', 'shield', 'evading', 'bleed', 'actions', 'itemUsed', 'focused'];

/** Schlagkraft eines Spielers: Waffe mal Schadens-Passiven (Durchbrüche, Artefakte). */
export function playerPower(state, n) {
  return state.withPlayer(n, () => state.weaponStats().atk * state.passive('dmg_mult'), { quiet: true });
}

/** Zusatzleben des Gegners zu zweit: richtet sich danach, wie stark Spieler 2 im Vergleich zuschlägt. */
export function duoHpMult(state) {
  const ratio = playerPower(state, 2) / Math.max(1, playerPower(state, 1));
  const r = Math.min(DUO_POWER_MAX, Math.max(DUO_POWER_MIN, ratio));
  // Gerade durch (0,5 | +70 %) und (1 | +150 %), darüber weiter steigend bis 1,25
  const share = DUO_HP_SHARE_MIN + (DUO_HP_SHARE - DUO_HP_SHARE_MIN) * (r - DUO_POWER_MIN) / (1 - DUO_POWER_MIN);
  return 1 + share;
}

/** Pfade, deren Einzelheilung im Koop auch den Partner treffen kann (Seb 2026-11-17: Moor). */
export const HEAL_TARGET_PATHS = new Set(['sq_moor']);

/**
 * Heiler-Pfade (Moor): Fertigkeitsheilung wächst mit dem eigenen Höchstleben (Grundwert + Anteil von maxHp),
 * sonst fällt sie ab Seq 5 weit hinter den Gegnerschaden zurück. Präzise/meisterhafte Takte heilen etwas mehr.
 */
export const HEAL_SCALE_PATHS = new Set(['sq_moor']);

export const HEAL_HP_PCT = 0.08;

export const HEAL_GRADE_MULT = { meister: 1.3, perfect: 1.15 };

/**
 * Seb (2026-11-26): Schutz-Fertigkeiten (shield, shield_all) wachsen mit dem Leben des Wirkenden mit,
 * sonst fangen sie ab Dunscar kaum einen Bruchteil eines Schlags ab. Die Datenwerte gelten bis SHIELD_HP_REF Leben
 * (etwa Seq 7/6); darüber steigt der Schutz im selben Verhältnis wie das Höchstleben. Gestapelt höchstens SHIELD_CAP_PCT des Lebens.
 */
export const SHIELD_HP_REF = 80;

export const SHIELD_CAP_PCT = 0.75;

/** Pfadgänger-Gegner (gegnerBeyonder.js): Pfad, Sequenz, Farbe für Kennzeichnung und Ankündigung. */
export function beyonderInfo(content, enc) {
  if (!enc?.beyonder_pfad) return null;
  const p = content?.pathways?.[enc.beyonder_pfad];
  const seq = enc.beyonder_seq ?? enc.tier_seq ?? null;
  return { pid: enc.beyonder_pfad, seq, pfad: p?.name ?? enc.beyonder_pfad, rang: p?.seqs?.[seq]?.name ?? '', color: p?.color ?? '#c8b0e8' };
}

/** Kampfprotokoll: „Name: Fertigkeit“ (Seb 2026-11-27: den Pfad verrät nur ein Gespräch, nicht der Kampf). */
export function pfadZeile(enemy, atk) {
  return `${enemy?.name ?? '?'}: ${atk.name}`;
}
