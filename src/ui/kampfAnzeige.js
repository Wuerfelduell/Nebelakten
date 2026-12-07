// Kampfanzeige für Neulinge (Seb 2026-11-29, Playtest): Zugfolge, Gegnerabsicht, Schadensvorschau beim Zielen und
// erklärte Zustände. Reine Textbausteine ohne DOM, die Werte kommen aus Combat (turnOrder, intentOf, previewSkill) und
// ändern nichts am Kampf. Deutsche Sätze, Englisch über das Wörterbuch (src/i18n/en/kampfanzeige.json).
import { esc } from './uiShared.js';

/** Symbol je Absicht bzw. Kniff. */
export const INTENT_ICON = { attack: '⚔', charge: '⚡', stunned: 'Zz', confused: '?', hidden: '…', act: '✦' };

/** Was ein Kniff (enemyAct) bewirkt: kurzer Name und ganzer Satz. */
const ACT_TEXT = {
  guard: ['Panzer aufbauen', 'Baut Panzer auf, der deinen nächsten Schaden abfängt.'],
  heal: ['Heilung', 'Heilt sich.'],
  veil: ['Schleier', 'Verschleiert sich: danach zählen nur präzise Treffer.'],
  taunt: ['Einschüchtern', 'Schüchtert ein: kostet Nerven.'],
  drain: ['Entzug', 'Entzieht Konzentration und heilt sich damit.'],
};

/**
 * Absicht eines Gegners als { kind, icon, label, meta, long, warn }: label + meta (nur Zahlen, „×3 ≈12“) für die Zugfolge-Leiste,
 * long (ganze Sätze, einzeln übersetzbar) für die Zeile unter dem Namen, den Hinweis und die Erklärtafel.
 * Schaden ist der Wert je Schlag vor Schutz und Rüstung.
 */
export function intentText(it) {
  const t = intentTextRaw(it);
  return t ? { kind: it.kind, meta: '', warn: false, ...t } : null;
}

function intentTextRaw(it) {
  if (!it) return null;
  if (it.kind === 'hidden') return { icon: INTENT_ICON.hidden, label: 'unbekannt', long: 'Du hörst nichts. Was er vorhat, siehst du erst am Ring.' };
  if (it.kind === 'stunned') return { icon: INTENT_ICON.stunned, label: 'setzt aus', long: 'Betäubt: setzt den nächsten Zug aus.' };
  if (it.kind === 'confused') return { icon: INTENT_ICON.confused, label: 'verwirrt', long: 'Verwirrt: der nächste Angriff trifft ihn selbst.' };
  if (it.kind === 'act') {
    const [label, long] = ACT_TEXT[it.action] ?? ['Kniff', 'Setzt einen Kniff ein.'];
    return { icon: INTENT_ICON.act, label, long: `${long} Kein Angriff, nichts abzuwehren.` };
  }
  const meta = `${it.hits > 1 ? `×${it.hits} ` : ''}≈${it.damage}`;
  const what = it.hits > 1 ? `${it.name}, ${it.hits} Schläge, je etwa ${it.damage} Schaden.` : `${it.name}, je etwa ${it.damage} Schaden.`;
  if (it.kind === 'charge') {
    return { icon: INTENT_ICON.charge, label: 'Aufladeschlag', meta, warn: true, long: `Aufladeschlag: ${what}${it.all ? ' Trifft euch beide.' : ''} Ausweichen, parieren oder Schutz aufbauen!` };
  }
  const notes = [
    it.sweep ? 'Trifft beide.' : '',
    it.unparryable ? 'Nicht parierbar: ausweichen!' : '',
    it.nur_parade ? 'Nicht ausweichbar: parieren!' : '',
    it.slowed ? 'Kommt langsamer.' : '',
    it.enraged ? 'In Rage.' : '',
    it.bleed ? 'Treffer bluten nach.' : '',
    it.nerves ? `Treffer kosten ${it.nerves} Nerven.` : '',
  ].filter(Boolean);
  return { icon: INTENT_ICON.attack, label: it.name, meta, long: `Nächster Angriff: ${what}${notes.length ? ` ${notes.join(' ')}` : ''}`, warn: !!(it.unparryable || it.nur_parade) };
}

/** Kurzer Schadens- bzw. Wirkungswert für Menüeintrag und Kachel (auch am Handy sichtbar, wo es kein Darüberfahren gibt). */
export function previewShort(p) {
  if (!p) return '';
  if (p.hits) {
    const r = p.low === p.high ? `≈${p.low}` : `≈${p.low}–${p.high}`;
    return p.aoe && p.targets > 1 ? `${r} ×${p.targets}` : r;
  }
  const f = p.fx.find((x) => ['heal', 'heal_all', 'shield', 'shield_all', 'weaken', 'burn'].includes(x.k));
  return f ? fxText(f) : '';
}

/** Eine Wirkung aus previewSkill als kurzer Text. */
export function fxText(f) {
  const lock = { immune: 'lässt sich nicht', locked: 'noch nicht' };
  switch (f.k) {
    case 'stun': return f.v === 'immune' ? 'lässt sich nicht betäuben' : 'betäubt bei präzisem Takt';
    case 'confuse': return f.v === 'ok' ? 'verwirrt' : f.v === 'locked' ? 'Verwirrung greift noch nicht' : `${lock.immune} verwirren`;
    case 'bury': return f.v === 'ok' ? 'begräbt ihn eine Runde' : f.v === 'locked' ? 'gräbt sich noch frei' : `${lock.immune} begraben`;
    case 'burn': return `Brand ${f.r}×${f.v}`;
    case 'extend_burn': return `Brand +${f.v} Runden`;
    case 'weaken': return `−${f.v} % Gegnerschaden (${f.r} Runden)`;
    case 'weak': return 'deckt die Schwachstelle auf';
    case 'heal': return `+${f.v} Leben`;
    case 'heal_all': return `+${f.v} Leben für alle`;
    case 'shield': return `Schutz ${f.v}`;
    case 'shield_all': return `Schutz ${f.v} für alle`;
    case 'drain': return `heilt ${f.v} % des Schadens`;
    case 'slow': return 'nächster Angriff langsamer';
    case 'read': return 'nächster Angriff lesbar';
    case 'evade': return 'nächster Angriff geht ins Leere';
    case 'focus': return 'nächste Fertigkeit im Fokus';
    case 'guard_break': return `bricht Panzer ${f.v}`;
    case 'armor_break': return `Rüstung −${f.v}`;
    case 'ap': return f.r ? `+${f.v} Konzentration (präzise +${f.r})` : `+${f.v} Konzentration`;
    case 'nerves': return `+${f.v} Nerven`;
    default: return '';
  }
}

/** Ausführliche Vorschau (Beschreibung beim Darüberfahren bzw. am Gamepad markiert), als HTML aus Satz-Spans. */
export function previewHtml(p) {
  if (!p) return '';
  const s = [];
  if (p.hits) {
    s.push(p.precise
      ? `Vorschau: ${p.high} Schaden präzise, ${p.master} meisterhaft, ungenau nur ${p.low}.`
      : `Vorschau: ${p.low} Schaden bei gutem Takt, ${p.high} präzise, ${p.master} meisterhaft.`);
    if (p.aoe && p.targets > 1) s.push(`Je Gegner, trifft alle ${p.targets}.`);
    if (p.kills) s.push('Ein guter Takt reicht für den Todesstoß.');
    else if (p.killsHigh) s.push('Präzise getroffen fällt das Ziel.');
    if (p.veiled) s.push('Verschleiert: nur präzise Treffer zählen.');
    if (p.armor) s.push(`Rüstung ${p.armor} ist schon abgezogen.`);
    if (p.focused) s.push('Im Fokus: eine Stufe besser getroffen.');
  }
  const fx = p.fx.map(fxText).filter(Boolean);
  if (fx.length) s.push(`Wirkung: ${fx.join(' · ')}.`);
  return s.length ? `<span class="cb-preview">${s.map((x) => `<span>${esc(x)}</span>`).join(' ')}</span>` : '';
}

/**
 * Erklärung je Zustand (Abzeichen am Gegner, Symbole am Spieler). Zahlen kommen als {0}, {1} herein (fill).
 * Diese Sätze stehen 1:1 im Wörterbuch.
 */
export const STATUS_TIPS = {
  okkult: 'Okkultes Wesen: Bannwort und heilige Fertigkeiten treffen doppelt.',
  schwachstelle: 'Schwachstelle bekannt: alle deine Treffer richten 50 % mehr Schaden an.',
  uebung: 'Übungskampf: die Ringe kommen gleichmäßig, gut zum Lernen.',
  elite: 'Elite: zäher und härter, engeres Parierfenster, setzt manchmal nach und kann aufladen.',
  boss: 'Boss: sehr zäh, Rüstung, engeres Parierfenster, setzt nach und kann aufladen.',
  brand: 'Brennt: verliert am Rundenende {0} Leben, noch {1} Runden.',
  gift: 'Vergiftet: verliert am Rundenende {0} Leben, noch {1} Runden.',
  aetzend: 'Zerfressen: verliert am Rundenende {0} Leben, noch {1} Runden.',
  laedt: 'Lädt auf: nächste Runde kommt ein Schlag mit voller Wucht. Ausweichen, parieren oder Schutz aufbauen!',
  betaeubt: 'Betäubt: setzt die nächste Runde aus.',
  rueckzug: 'Rückzug läuft: noch so lange durchhalten, dann seid ihr weg.',
  verwirrt: 'Verwirrt: der nächste Angriff trifft ihn selbst.',
  panzer: 'Panzer: fängt die nächsten {0} Schaden ab, bevor er Leben verliert.',
  verschleiert: 'Verschleiert: bei deiner nächsten Aktion zählen nur präzise Treffer.',
  ruestung: 'Rüstung: zieht von jeder deiner Aktionen {0} Schaden ab. Durchbohrende Fertigkeiten ignorieren sie.',
  geschwaecht: 'Geschwächt: schlägt {0} % schwächer zu, noch {1} Runden.',
  langsam: 'Verlangsamt: sein nächster Angriff kommt langsamer.',
  lesbar: 'Durchschaut: sein nächster Angriff lässt sich parieren, auch wenn er sonst nicht parierbar wäre.',
  rage: 'In Rage: unter 40 % Leben schlägt er schneller und härter zu.',
  ko: 'K.o.: kämpft nicht mehr mit, bis der Kampf vorbei ist.',
  schutz: 'Schutz: fängt die nächsten {0} Schaden ab.',
  ausweichen: 'Der nächste Angriff geht ins Leere.',
  blutung: 'Blutung: {0} Schaden pro Runde, noch {1} Runden.',
  fokus: 'Fokus: die nächste Fertigkeit trifft eine Bewertungsstufe besser.',
  torf: 'Torf-Retter: fällst du, hält dich der Torf einmal mit 1 Leben.',
  gestalt: 'Pfadgestalt: noch {0} Runden, diese mitgezählt, dann fällt sie ab. Nur einmal je Kampf.',
  gestalt_weg: 'Pfadgestalt: in diesem Kampf schon genutzt.',
};

/** Erklärung mit Zahlen. */
export function tipText(key, ...nums) {
  return (STATUS_TIPS[key] ?? '').replace(/\{(\d)\}/g, (_, i) => String(nums[Number(i)] ?? ''));
}

/** Grundbegriffe für die Erklärtafel (Taste H, Gamepad Y, Knopf „?“). */
export const BASICS = [
  ['Konzentration (K)', 'Fertigkeiten kosten Konzentration. Der einfache Angriff füllt sie wieder auf und beendet den Zug.'],
  ['Nerven', 'Ausweichen kostet Nerven, Parieren und Angreifen geben welche zurück.'],
  ['Takt', 'Drücke, wenn der Zeiger im goldenen Bereich ist: präzise. Im roten Kern: meisterhaft.'],
  ['Abwehr', 'Wenn der Ring sich schließt: ausweichen (sicher, kostet Nerven) oder parieren (enger, gibt Konzentration und kontert).'],
  ['≈ Zahlen', 'Geschätzter Schaden: im Menü deiner, in der Zugfolge der des Gegners je Schlag.'],
  ['Zugende', 'Der einfache Angriff beendet deinen Zug, Fertigkeiten nicht, solange die Konzentration reicht.'],
];
