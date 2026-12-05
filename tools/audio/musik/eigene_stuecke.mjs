// Eigene Partituren (nebel-musik-1) für Orte, die bisher Stücke anderer Städte liehen:
// Varrowmouth-Kampf (neu, treibender als die DA-Fassung), Himmelsstadt, Calderwicker Pfadviertel (Ort + Gildenchef),
// Nebelseite, Nebelnacht und der Engelswächter der Sequenz 1.
// Aufruf: node tools/audio/musik/eigene_stuecke.mjs  → schreibt public/audio/musik/<id>.json; danach pruefen.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const out = path.join(root, 'public/audio/musik');

/** Oktave einer Note (oder eines Tons in einem Akkord) verschieben: up('a#2') → 'a#3'. */
const up = (n, k = 1) => n.replace(/(-?\d+)$/, (d) => String(Number(d) + k));
const chord = (tones, dur, vel) => `[${tones.join(',')}]:${dur}${vel ? `@${vel}` : ''}`;
const bars = (list) => list.join(' | ');
/** Jeder Takt aus einer Akkordfolge: fn(Akkordtöne, Grundton, Quinte) → Notenfolge eines Taktes. */
const perChord = (prog, CH, fn) => bars(prog.map((c) => fn(CH[c].tones, CH[c].root, CH[c].fifth)));
const n = (s) => s.trim().split(/\s*\|\s*/).length; // Takte einer Notenzeile

/**
 * Baut eine Partitur. sections: { intro: { a: 'noten', b: 'noten' }, A: {...}, ... } – je Spur eine Notenzeile; Spuren,
 * die in einem Abschnitt fehlen, pausieren dort (ganze Pausentakte in der Länge des Abschnitts).
 */
function piece({ id, titel, bpm, takt = [4, 4], loop = true, lautstaerke = 0.58, hall = 0.3, echo, spuren, sections, ablauf, loop_ab = 1 }) {
  const barLen = (takt[0] * 16) / takt[1];
  const muster = {}; const abschnitte = {};
  for (const [sec, tracks] of Object.entries(sections)) {
    const len = Math.max(...Object.values(tracks).map(n));
    abschnitte[sec] = [];
    for (const spur of Object.keys(spuren)) {
      const noten = tracks[spur] ?? bars(Array(len).fill(`r:${barLen}`));
      const key = `${sec}_${spur}`;
      muster[key] = { spur, takte: n(noten), noten };
      abschnitte[sec].push(key);
    }
  }
  return { format: 'nebel-musik-1', id, titel, bpm, takt, loop, lautstaerke, hall, ...(echo ? { echo } : {}), spuren, muster, abschnitte, ablauf: ablauf ?? Object.keys(sections), ...(loop ? { loop_ab } : {}) };
}

const S = (instrument, lautstaerke, pan = 0, extra = {}) => ({ instrument, lautstaerke, pan, ...extra });

// ---------------------------------------------------------------------------------------------------------------
// 1. Varrowmouth: Kampf in der Stadt. d-Moll, 132 BPM. Das Hafenmotiv D–A–F–E und seine Antwort D–G–F–A
//    (Codex DA) als treibende Streicherlinie über Kontrabass-Achteln wie Wellenschlag; im C-Teil das Nebelhorn.
// ---------------------------------------------------------------------------------------------------------------
const VM = {
  Dm: { tones: ['d3', 'f3', 'a3'], root: 'd2', fifth: 'a2' },
  Bb: { tones: ['a#2', 'd3', 'f3'], root: 'a#1', fifth: 'f2' },
  F: { tones: ['f3', 'a3', 'c4'], root: 'f2', fifth: 'c3' },
  A: { tones: ['a2', 'c#3', 'e3'], root: 'a1', fifth: 'e2' },
  Gm: { tones: ['g2', 'a#2', 'd3'], root: 'g1', fifth: 'd2' },
  C: { tones: ['c3', 'e3', 'g3'], root: 'c2', fifth: 'g2' },
};
const vmBass = (t, r, f) => `${r}:2@0.7 ${r}:2@0.45 ${up(r)}:2@0.55 ${r}:2@0.45 ${f}:2@0.6 ${r}:2@0.45 ${up(r)}:2@0.55 ${f}:2@0.45`;
const vmStab = (t) => `r:2 ${chord(t, 2, 0.5)} r:2 ${chord(t, 2, 0.4)} r:2 ${chord(t, 2, 0.5)} r:2 ${chord(t, 2, 0.4)}`;
const vmPauke = 'd2:4@0.75 r:4 d2:2@0.45 d2:2@0.55 r:2 a1:2@0.5';
const vmBlock = 'x:2@0.5 x:2@0.22 x:2@0.32 x:2@0.22 x:2@0.45 x:2@0.22 x:2@0.32 x:2@0.28';
const vmA = ['Dm', 'Dm', 'Bb', 'Bb', 'F', 'F', 'A', 'A'];
const vmB = ['Gm', 'Gm', 'Dm', 'Dm', 'Bb', 'C', 'A', 'A'];
const vmC = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'A', 'A'];
const vm_kampf = piece({
  id: 'vm_kampf', titel: 'Varrowmouth: Kampf am Kai', bpm: 132, lautstaerke: 0.6, hall: 0.3,
  spuren: { melodie: S('streicher', 0.34, 0.15), akkord: S('streicher_tief', 0.18, -0.2), bass: S('kontrabass', 0.3), pauke: S('pauke', 0.22, -0.1), block: S('holzblock', 0.12, 0.3), horn: S('nebelhorn', 0.16, -0.3) },
  sections: {
    intro: { bass: bars([vmBass(...Object.values(VM.Dm)), vmBass(...Object.values(VM.Dm))]), pauke: bars(['d2:2@0.4 d2:2@0.45 d2:2@0.5 d2:2@0.55 d2:2@0.6 d2:2@0.65 d2:2@0.7 d2:2@0.75', vmPauke]), horn: bars(['d3:16@0.5', 'a2:12@0.45 r:4']) },
    A: {
      melodie: 'd5:6 a4:2 f4:4 e4:4 | d4:4 r:2 d4:2 e4:2 f4:2 a4:4 | d5:6 g4:2 f4:4 a4:4 | a#4:8 a4:4 g4:4 | a4:6 c5:2 a4:4 g4:4 | f4:4 r:2 f4:2 g4:2 a4:2 c5:4 | e5:6 d5:2 c#5:4 a4:4 | e4:8 r:8',
      akkord: perChord(vmA, VM, vmStab), bass: perChord(vmA, VM, vmBass), pauke: vmPauke, block: vmBlock,
    },
    B: {
      melodie: 'g4:4 a#4:4 d5:6 a#4:2 | a4:4 g4:4 f4:4 d4:4 | a4:6 f4:2 e4:4 d4:4 | f4:8 e4:4 d4:4 | d5:4 f5:4 d5:4 a#4:4 | c5:4 e5:4 g5:4 e5:4 | e5:6 f5:2 e5:4 c#5:4 | a4:8 r:8',
      akkord: perChord(vmB, VM, vmStab), bass: perChord(vmB, VM, vmBass), pauke: vmPauke, block: vmBlock,
    },
    C: {
      melodie: 'd5:6 a5:2 f5:4 e5:4 | d5:6 g5:2 f5:4 a5:4 | a#5:4 a5:4 g5:4 f5:4 | e5:8 c#5:4 a4:4 | d5:6 a5:2 f5:4 e5:4 | d5:4 f5:4 a#5:4 a5:4 | a5:4 g5:4 f5:4 e5:4 | e5:16@0.6',
      akkord: perChord(vmC, VM, (t) => chord(t, 16, 0.45)), bass: perChord(vmC, VM, vmBass), pauke: vmPauke, block: vmBlock,
      horn: 'd3:16@0.5 | a#2:16@0.45 | g2:16@0.45 | a2:16@0.5 | d3:16@0.5 | a#2:16@0.45 | a2:16@0.5 | a2:8@0.45 r:8',
    },
  },
});

// ---------------------------------------------------------------------------------------------------------------
// 2. Himmelsstadt: E-lydisch, 63 BPM. Chor und Glasflächen, Celesta-Arpeggien, Flöte mit der erhöhten Quarte (Ais)
//    als schwebender Ton; ein E-Pedal hält alles am Boden, das es dort oben nicht gibt.
// ---------------------------------------------------------------------------------------------------------------
const HS = {
  E: { tones: ['e3', 'g#3', 'b3'], root: 'e2' }, Fs: { tones: ['f#3', 'a#3', 'c#4'], root: 'f#2' }, Csm: { tones: ['c#3', 'e3', 'g#3'], root: 'c#2' },
  A: { tones: ['a2', 'c#3', 'e3'], root: 'a1' }, B: { tones: ['b2', 'd#3', 'f#3'], root: 'b1' }, Eg: { tones: ['g#2', 'b2', 'e3'], root: 'g#1' },
};
const hsArp = (t) => { const [a, b, c] = t.map((x) => up(x)); const o = up(a); return `${a}:2@0.5 ${b}:2@0.4 ${c}:2@0.45 ${o}:2@0.5 ${c}:2@0.4 ${b}:2@0.35 ${c}:2@0.4 ${o}:2@0.45`; };
const hsA = ['E', 'E', 'Fs', 'Fs', 'Csm', 'Csm', 'A', 'B'];
const hsB = ['A', 'A', 'Eg', 'Eg', 'Fs', 'Fs', 'B', 'B'];
const hsC = ['E', 'Fs', 'Csm', 'A', 'E', 'Fs', 'A', 'B'];
const hsGlocke = (prog) => bars(prog.map((c, i) => (i % 2 ? 'r:16' : `${up(HS[c].tones[0], 2)}:16@0.3`)));
const hs_himmel = piece({
  id: 'hs_himmel', titel: 'Die Himmelsstadt', bpm: 63, lautstaerke: 0.56, hall: 0.6,
  spuren: { chor: S('chor_ah', 0.2, -0.1), glas: S('pad_glas', 0.12, 0.2), celesta: S('celesta', 0.2, 0.3), floete: S('floete', 0.26, -0.15), glocke: S('glocke', 0.12, 0.35), pedal: S('drone', 0.1) },
  sections: {
    intro: { glas: bars([chord(HS.E.tones, 16, 0.4), chord(HS.Fs.tones, 16, 0.4)]), pedal: 'e2:16@0.4 | e2:16@0.4', glocke: 'e5:16@0.3 | r:8 a#5:8@0.25' },
    A: {
      floete: 'b4:8 g#4:4 a#4:4 | b4:12 r:4 | c#5:8 a#4:4 c#5:4 | e5:12 r:4 | e5:6 d#5:2 c#5:8 | g#4:12 r:4 | a4:4 b4:4 c#5:4 e5:4 | d#5:12 r:4',
      chor: perChord(hsA, HS, (t) => chord(t, 16, 0.45)), celesta: perChord(hsA, HS, hsArp), glocke: hsGlocke(hsA), pedal: 'e2:16@0.4',
    },
    B: {
      floete: 'e5:8 c#5:4 a4:4 | b4:12 r:4 | g#4:4 b4:4 e5:4 f#5:4 | g#5:12 r:4 | a#5:8 f#5:4 c#5:4 | e5:8 c#5:8 | d#5:8 b4:8 | f#4:12 r:4',
      chor: perChord(hsB, HS, (t) => chord(t, 16, 0.45)), glas: perChord(hsB, HS, (t) => chord(t.map((x) => up(x)), 16, 0.35)), celesta: perChord(hsB, HS, hsArp), glocke: hsGlocke(hsB), pedal: 'e2:16@0.35',
    },
    C: {
      floete: 'r:16 | r:16 | r:16 | r:16 | e5:4 g#5:4 b5:8 | a#5:8 c#6:8 | c#6:6 b5:2 a5:8 | f#5:16@0.6',
      chor: perChord(hsC, HS, (t) => chord(t, 16, 0.4)), glas: perChord(hsC, HS, (t) => chord(t.map((x) => up(x)), 16, 0.3)), celesta: perChord(hsC, HS, hsArp), glocke: hsGlocke(hsC), pedal: 'e2:16@0.4',
    },
  },
});

// ---------------------------------------------------------------------------------------------------------------
// 3. Calderwicker Pfadviertel: c-Moll, 84 BPM. Harmonium wie ein Amtszimmer, Hackbrett-Ostinato wie eine
//    Setzmaschine, Holzblock als Stempeltakt, darüber ein Klavier, das sich in den Gilden verläuft.
// ---------------------------------------------------------------------------------------------------------------
const CW = {
  Cm: { tones: ['c3', 'd#3', 'g3'], root: 'c2', fifth: 'g2' }, Ab: { tones: ['g#2', 'c3', 'd#3'], root: 'g#1', fifth: 'd#2' },
  Fm: { tones: ['c3', 'f3', 'g#3'], root: 'f1', fifth: 'c2' }, G: { tones: ['b2', 'd3', 'g3'], root: 'g1', fifth: 'd2' },
  Bb: { tones: ['a#2', 'd3', 'f3'], root: 'a#1', fifth: 'f2' }, Gm: { tones: ['a#2', 'd3', 'g3'], root: 'g1', fifth: 'd2' },
  Eb: { tones: ['a#2', 'd#3', 'g3'], root: 'd#2', fifth: 'a#2' },
};
const cwHack = (t) => { const [a, b, c] = t.map((x) => up(x)); return `${a}:2@0.5 ${c}:2@0.35 ${b}:2@0.4 ${c}:2@0.35 ${a}:2@0.45 ${c}:2@0.35 ${b}:2@0.4 ${c}:2@0.3`; };
const cwBass = (t, r, f) => `${r}:4@0.6 ${r}:4@0.4 ${f}:4@0.5 ${r}:4@0.4`;
const cwStempel = 'x:4@0.3 x:4@0.16 x:4@0.24 x:4@0.16';
const cwA = ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'G', 'Cm', 'G'];
const cwB = ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Fm', 'G', 'G'];
const cwC = ['Cm', 'Eb', 'Ab', 'G', 'Cm', 'Fm', 'G', 'Cm'];
const cw_pfadviertel = piece({
  id: 'cw_pfadviertel', titel: 'Calderwick: Die Pfadviertel', bpm: 84, lautstaerke: 0.56, hall: 0.35,
  spuren: { klavier: S('klavier', 0.28, 0.1), harmonium: S('harmonium', 0.16, -0.2), hackbrett: S('hackbrett', 0.16, 0.3), bass: S('kontrabass', 0.24), stempel: S('holzblock', 0.1, -0.35), glocke: S('glocke', 0.12, 0.25) },
  sections: {
    intro: { harmonium: chord(CW.Cm.tones, 16, 0.4) + ' | ' + chord(CW.G.tones, 16, 0.4), stempel: cwStempel, glocke: 'c5:16@0.3 | r:16' },
    A: {
      klavier: 'g4:4 c5:4 d#5:6 d5:2 | c5:12 r:4 | c5:4 d#5:4 g#5:6 g5:2 | f5:12 r:4 | g#4:4 c5:4 f5:4 d#5:4 | d5:8 b4:8 | c5:4 d#5:4 g5:4 d#5:4 | d5:12 r:4',
      harmonium: perChord(cwA, CW, (t) => `${chord(t, 8, 0.4)} ${chord(t, 8, 0.32)}`), hackbrett: perChord(cwA, CW, cwHack), bass: perChord(cwA, CW, cwBass), stempel: cwStempel, glocke: 'c5:16@0.3 | r:16 | r:16 | r:16',
    },
    B: {
      klavier: 'd#5:8 c5:8 | d5:8 a#4:8 | a#4:4 d5:4 g5:8 | g5:4 f5:4 d#5:8 | g#5:6 g5:2 f5:4 c5:4 | d#5:4 d5:4 c5:8 | b4:4 d5:4 f5:4 d5:4 | g5:12 r:4',
      harmonium: perChord(cwB, CW, (t) => `${chord(t, 8, 0.4)} ${chord(t, 8, 0.32)}`), hackbrett: perChord(cwB, CW, cwHack), bass: perChord(cwB, CW, cwBass), stempel: cwStempel, glocke: 'g#4:16@0.3 | r:16 | r:16 | g4:16@0.3',
    },
    C: {
      klavier: 'g5:16@0.45 | g5:8@0.45 a#5:8@0.45 | g#5:16@0.45 | g5:8@0.45 f5:4@0.4 d5:4@0.4 | d#5:16@0.45 | c5:8@0.4 g#4:8@0.4 | b4:16@0.4 | c5:12@0.45 r:4',
      harmonium: perChord(cwC, CW, (t) => chord(t, 16, 0.38)), hackbrett: perChord(cwC, CW, cwHack), bass: perChord(cwC, CW, cwBass), glocke: 'c5:16@0.3 | r:16',
    },
  },
});

// ---------------------------------------------------------------------------------------------------------------
// 4. Gildenchef im Pfadviertel (o3_<pfad>_tiefe): c-Moll, 138 BPM. Sechzehntel-Ostinato der tiefen Streicher,
//    Amboss auf 2 und 4 wie eine Druckerpresse, Pauke, Chor im C-Teil.
// ---------------------------------------------------------------------------------------------------------------
const cbOst = (t, r, f) => { const R = up(r); const O = up(r, 2); const F = up(f); return [R, R, O, R, F, R, O, R, R, R, O, R, F, O, F, R].map((x, i) => `${x}:1@${i % 4 === 0 ? 0.6 : 0.38}`).join(' '); };
const cbBass = (t, r, f) => `${r}:2@0.7 r:2 ${r}:2@0.5 ${up(r)}:2@0.5 ${f}:2@0.6 r:2 ${r}:2@0.5 ${f}:2@0.45`;
const cbPauke = 'c2:4@0.75 r:4 r:2 c2:2@0.55 g1:4@0.6';
const cbAmboss = 'r:4 x:4@0.35 r:4 x:4@0.42';
const cbA = ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Fm', 'G', 'G'];
const cbB = ['Cm', 'Bb', 'Ab', 'G', 'Cm', 'Bb', 'Ab', 'G'];
const cbC = ['Fm', 'G', 'Cm', 'Cm', 'Ab', 'Bb', 'G', 'G'];
const cw_pfadviertel_boss = piece({
  id: 'cw_pfadviertel_boss', titel: 'Calderwick: Der Gildenchef', bpm: 138, lautstaerke: 0.6, hall: 0.3,
  spuren: { melodie: S('streicher', 0.32, 0.15), ostinato: S('streicher_tief', 0.16, -0.2), bass: S('kontrabass', 0.28), pauke: S('pauke', 0.22), amboss: S('amboss', 0.12, 0.3), chor: S('chor_oo', 0.16, -0.1) },
  sections: {
    intro: { ostinato: bars([cbOst(null, 'c2', 'g2'), cbOst(null, 'c2', 'g2')]), pauke: bars(['c2:2@0.4 c2:2@0.45 c2:2@0.5 c2:2@0.55 c2:2@0.6 c2:2@0.65 c2:2@0.7 c2:2@0.75', cbPauke]), amboss: 'r:16 | ' + cbAmboss },
    A: {
      melodie: 'c5:4 d#5:4 g5:6 f5:2 | d#5:4 d5:4 c5:8 | c5:4 d#5:4 g#5:6 g5:2 | f5:4 d#5:4 c5:8 | f5:6 g5:2 g#5:4 c6:4 | a#5:4 g#5:4 g5:4 f5:4 | g5:8 b4:4 d5:4 | f5:8 d5:8',
      ostinato: perChord(cbA, CW, cbOst), bass: perChord(cbA, CW, cbBass), pauke: cbPauke, amboss: cbAmboss,
    },
    B: {
      melodie: 'g5:2 g5:2 g5:4 d#5:8 | f5:2 f5:2 f5:4 d5:8 | d#5:2 d#5:2 d#5:4 c5:8 | d5:4 b4:4 g4:8 | c6:4 g5:4 d#5:4 c5:4 | d5:4 f5:4 a#5:8 | g#5:4 g5:4 f5:4 d#5:4 | d5:16',
      ostinato: perChord(cbB, CW, cbOst), bass: perChord(cbB, CW, cbBass), pauke: cbPauke, amboss: cbAmboss,
    },
    C: {
      melodie: 'g#5:8 g5:8 | f5:8 d5:8 | d#5:16 | r:16 | c6:8 a#5:8 | a#5:8 f5:8 | g5:8 b5:8 | d6:16@0.65',
      chor: perChord(cbC, CW, (t) => chord(t.map((x) => up(x)), 16, 0.45)), ostinato: perChord(cbC, CW, cbOst), bass: perChord(cbC, CW, cbBass), pauke: cbPauke, amboss: cbAmboss,
    },
  },
});

// ---------------------------------------------------------------------------------------------------------------
// 5. Nebelseite: a-Moll, 52 BPM. Spieluhr über Glas, Wind und einem A-Pedal. Der B-Teil spiegelt die Linie, der
//    C-Teil spielt sie rückwärts – die gespiegelte Stadt.
// ---------------------------------------------------------------------------------------------------------------
const NS = {
  Am: { tones: ['a3', 'c4', 'e4'] }, F: { tones: ['f3', 'a3', 'c4'] }, Dm: { tones: ['d3', 'f3', 'a3'] }, E: { tones: ['e3', 'g#3', 'b3'] },
  C: { tones: ['e3', 'g3', 'c4'] }, Gd: { tones: ['g#3', 'b3', 'd4'] }, D: { tones: ['d3', 'f#3', 'a3'] },
};
const nsA = ['Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E'];
const nsB = ['F', 'F', 'C', 'C', 'Dm', 'Dm', 'Gd', 'E'];
const nsC = ['Am', 'Am', 'D', 'D', 'F', 'F', 'E', 'E'];
const nsGlocke = 'a5:16@0.22 | r:16 | r:16 | r:16 | r:16 | r:16 | r:16 | r:16';
const nebelseite = piece({
  id: 'nebelseite', titel: 'Die Nebelseite', bpm: 52, lautstaerke: 0.55, hall: 0.6, echo: { verzoegerung_ms: 460, rueckkopplung: 0.4, tiefpass: 1600, nass: 0.35 },
  spuren: { spieluhr: S('spieluhr', 0.24, 0.2), glas: S('pad_glas', 0.14, -0.2), wind: S('wind', 0.08), pedal: S('drone', 0.1), glocke: S('glocke', 0.1, -0.3) },
  sections: {
    intro: { glas: chord(NS.Am.tones, 16, 0.35) + ' | ' + chord(NS.E.tones, 16, 0.35), wind: 'x:16@0.3 | x:16@0.3', pedal: 'a1:16@0.4 | a1:16@0.4' },
    A: {
      spieluhr: 'e5:4 a5:4 c6:4 b5:4 | a5:12 r:4 | c6:4 a5:4 f5:4 e5:4 | f5:12 r:4 | d5:4 f5:4 a5:4 g#5:4 | a5:12 r:4 | b5:4 g#5:4 e5:4 d5:4 | e5:12 r:4',
      glas: perChord(nsA, NS, (t) => chord(t, 16, 0.38)), wind: 'x:16@0.25', pedal: 'a1:16@0.4', glocke: nsGlocke,
    },
    B: {
      spieluhr: 'a5:4 f5:4 c5:4 e5:4 | f5:12 r:4 | g5:4 e5:4 c5:4 b4:4 | c5:12 r:4 | d5:4 a5:4 f5:4 d6:4 | c6:12 r:4 | b5:4 d6:4 g#5:4 b5:4 | g#5:12 r:4',
      glas: perChord(nsB, NS, (t) => chord(t, 16, 0.38)), wind: 'x:16@0.25', pedal: 'a1:16@0.35', glocke: nsGlocke,
    },
    C: {
      spieluhr: 'b5:4 c6:4 a5:4 e5:4 | e5:12 r:4 | f#5:4 a5:4 d6:4 a5:4 | f#5:12 r:4 | e5:4 f5:4 a5:4 c6:4 | a5:12 r:4 | d5:4 e5:4 g#5:4 b5:4 | b5:12 r:4',
      glas: perChord(nsC, NS, (t) => chord(t, 16, 0.35)), wind: 'x:16@0.3', pedal: 'a1:16@0.4', glocke: nsGlocke,
    },
  },
});

// ---------------------------------------------------------------------------------------------------------------
// 6. Nebelnacht (alle Städte, Nachtfassung im Freien): d-dorisch, 60 BPM. Nebelhorn alle vier Takte, Zither in
//    Vierteln, Wasser, eine Flöte, die zwischendurch verschwindet.
// ---------------------------------------------------------------------------------------------------------------
const NN = {
  Dm: { tones: ['d3', 'f3', 'a3'] }, C: { tones: ['c3', 'e3', 'g3'] }, G: { tones: ['b2', 'd3', 'g3'] },
  F: { tones: ['c3', 'f3', 'a3'] }, Am: { tones: ['c3', 'e3', 'a3'] },
};
const nnZither = (t) => { const [a, b, c] = t.map((x) => up(x)); return `${a}:4@0.45 ${b}:4@0.35 ${c}:4@0.4 ${b}:4@0.3`; };
const nnA = ['Dm', 'Dm', 'C', 'C', 'Dm', 'Dm', 'G', 'G'];
const nnB = ['F', 'F', 'C', 'C', 'G', 'G', 'Am', 'Am'];
const nnC = ['Dm', 'C', 'G', 'G', 'F', 'C', 'Dm', 'Dm'];
const nnHorn = 'a1:6@0.45 d2:10@0.5 | r:16 | r:16 | r:16';
const nebelnacht = piece({
  id: 'nebelnacht', titel: 'Nebelnacht', bpm: 60, lautstaerke: 0.55, hall: 0.55,
  spuren: { floete: S('floete', 0.22, -0.2), zither: S('zither', 0.2, 0.25), harmonium: S('harmonium', 0.1, -0.1), horn: S('nebelhorn', 0.14, -0.35), wasser: S('wasser', 0.08, 0.3), pedal: S('drone', 0.08) },
  sections: {
    intro: { horn: 'a1:6@0.45 d2:10@0.5 | r:16', wasser: 'x:16@0.3 | x:16@0.3', pedal: 'd2:16@0.4 | d2:16@0.4' },
    A: {
      floete: 'a4:8 c5:4 d5:4 | e5:12 r:4 | g5:8 e5:4 c5:4 | d5:12 r:4 | f5:6 e5:2 d5:4 a4:4 | b4:8 a4:8 | g4:4 b4:4 d5:4 b4:4 | a4:12 r:4',
      zither: perChord(nnA, NN, nnZither), harmonium: perChord(nnA, NN, (t) => chord(t, 16, 0.35)), horn: nnHorn, wasser: 'x:16@0.25', pedal: 'd2:16@0.35',
    },
    B: {
      floete: 'c5:8 a4:8 | f5:12 r:4 | e5:8 g5:8 | g5:12 r:4 | b5:8 a5:4 g5:4 | d5:12 r:4 | e5:4 d5:4 c5:4 b4:4 | a4:12 r:4',
      zither: perChord(nnB, NN, nnZither), harmonium: perChord(nnB, NN, (t) => chord(t, 16, 0.35)), horn: nnHorn, wasser: 'x:16@0.25', pedal: 'd2:16@0.3',
    },
    C: {
      zither: perChord(nnC, NN, nnZither), harmonium: perChord(nnC, NN, (t) => chord(t, 16, 0.3)), horn: nnHorn, wasser: 'x:16@0.3', pedal: 'd2:16@0.35',
    },
  },
});

// ---------------------------------------------------------------------------------------------------------------
// 7. Engelswächter (Seq-1-Ritual, hg_engelswaechter_<pfad>): e-phrygisch, 3/4, 104 BPM. Chor in punktierten
//    Halben, Glocke auf jeder Eins, Streicher-Achtel; im B-Teil reißt E-Dur auf.
// ---------------------------------------------------------------------------------------------------------------
const EW = {
  Em: { tones: ['e3', 'g3', 'b3'], root: 'e2', fifth: 'b2' }, F: { tones: ['f3', 'a3', 'c4'], root: 'f2', fifth: 'c3' },
  G: { tones: ['g3', 'b3', 'd4'], root: 'g2', fifth: 'd3' }, Am: { tones: ['a3', 'c4', 'e4'], root: 'a1', fifth: 'e2' },
  Dm: { tones: ['d3', 'f3', 'a3'], root: 'd2', fifth: 'a2' }, E: { tones: ['e3', 'g#3', 'b3'], root: 'e2', fifth: 'b2' },
};
const ewOst = (t, r, f) => `${up(r)}:2@0.55 ${up(r, 2)}:2@0.38 ${up(f)}:2@0.45 ${up(r, 2)}:2@0.38 ${up(r)}:2@0.5 ${up(r, 2)}:2@0.38`;
const ewBass = (t, r, f) => `${r}:4@0.65 ${r}:4@0.45 ${f}:4@0.5`;
const ewGlocke = (prog) => perChord(prog, EW, (t) => `${up(t[0], 2)}:12@0.28`);
const ewPauke = 'e2:4@0.7 r:4 b1:2@0.45 e2:2@0.55';
const ewAmboss = 'r:8 x:4@0.3';
const ewA = ['Em', 'Em', 'F', 'F', 'G', 'F', 'Em', 'Em'];
const ewB = ['Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E'];
const ewC = ['Em', 'F', 'G', 'Am', 'F', 'G', 'E', 'E'];
const hg_engelswaechter = piece({
  id: 'hg_engelswaechter', titel: 'Der Engelswächter', bpm: 104, takt: [3, 4], lautstaerke: 0.6, hall: 0.45,
  spuren: { melodie: S('streicher', 0.32, 0.15), chor: S('chor_ah', 0.2, -0.15), ostinato: S('streicher_tief', 0.15, -0.25), bass: S('kontrabass', 0.26), pauke: S('pauke', 0.22), glocke: S('glocke', 0.12, 0.3), amboss: S('amboss', 0.1, 0.35) },
  sections: {
    intro: { chor: chord(EW.Em.tones, 12, 0.4) + ' | ' + chord(EW.F.tones, 12, 0.45), pauke: 'e2:2@0.4 e2:2@0.45 e2:2@0.5 e2:2@0.55 e2:2@0.6 e2:2@0.65 | ' + ewPauke, glocke: 'e5:12@0.3 | f5:12@0.3' },
    A: {
      melodie: 'b4:4 e5:4 g5:4 | f5:8 e5:4 | a5:4 c6:4 a5:4 | g5:8 f5:4 | g5:4 b5:4 d6:4 | c6:6 a5:2 f5:4 | e5:4 g5:4 b5:4 | e5:12',
      chor: perChord(ewA, EW, (t) => chord(t, 12, 0.42)), ostinato: perChord(ewA, EW, ewOst), bass: perChord(ewA, EW, ewBass), pauke: ewPauke, glocke: ewGlocke(ewA), amboss: ewAmboss,
    },
    B: {
      melodie: 'c6:6 b5:2 a5:4 | e5:12 | f5:4 a5:4 c6:4 | b5:8 a5:4 | a5:4 f5:4 d5:4 | f5:8 a5:4 | g#5:4 b5:4 e6:4 | b5:12',
      chor: perChord(ewB, EW, (t) => chord(t, 12, 0.42)), ostinato: perChord(ewB, EW, ewOst), bass: perChord(ewB, EW, ewBass), pauke: ewPauke, glocke: ewGlocke(ewB), amboss: ewAmboss,
    },
    C: {
      melodie: 'e6:8 d6:4 | c6:8 a5:4 | b5:8 g5:4 | a5:8 e5:4 | f5:4 a5:4 c6:4 | d6:4 b5:4 g5:4 | g#5:6 b5:6 | e6:12@0.65',
      chor: perChord(ewC, EW, (t) => chord(t.map((x) => up(x)), 12, 0.45)), ostinato: perChord(ewC, EW, ewOst), bass: perChord(ewC, EW, ewBass), pauke: ewPauke, glocke: ewGlocke(ewC), amboss: ewAmboss,
    },
  },
});

export const EIGENE_STUECKE = [vm_kampf, hs_himmel, cw_pfadviertel, cw_pfadviertel_boss, nebelseite, nebelnacht, hg_engelswaechter];

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const p of EIGENE_STUECKE) {
    fs.writeFileSync(path.join(out, `${p.id}.json`), `${JSON.stringify(p, null, 2)}\n`);
    console.log(`${p.id}.json`);
  }
}
