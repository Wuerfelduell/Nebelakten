/**
 * Kernszenen (Konzept „Story für Text-Skipper“, docs/roadmap/story_ohne_lesen_konzept.md, Seb 16./17.12.2026):
 * kurze Cutscenes aus Bildfolgen an Fallauftakten, Aktwechseln und Enthüllungen, damit auch wer Texte wegklickt
 * mitbekommt, worum es geht. Abgespielt mit ui/Zwischenszene.js (gleiche Oberfläche wie die Reiseszenen).
 *
 * - Einstellung: { bild } Standbild mit Kamerafahrt oder { folge: { bilder, takt } } Bildfolge mit harten Wechseln
 *   (Schlüsselbild → echte Zwischenbilder → Schlüsselbild, einmal vorwärts, letztes Bild bleibt stehen).
 * - Jede Szene läuft einmal je Spielstand (Flagge `ks_<id>`), nur im richtigen Kapitel.
 * - Zeilen ohne Sprecher (Untertitel), höchstens ~14 Wörter. Englisch über src/i18n/en/kernszenen.json.
 * - Überspringen erst nach 1 s (Dauerdrücker klicken die Szene nicht ungesehen weg), E nimmt die nächste Einstellung.
 * - Bilder der Folgen: Paket OT (K2–K4) unter ui/scenes/kernszenen/. K1 folgt mit Paket OS.
 * - Die Thron-Szene am Ende von Kapitel 3 hängt vorn an der Reiseszene „Sturz“ (data/zwischenszenen.js, thronShots).
 */
import { KS_TAKT } from './kernszenenTakt.js';

/** Bildfolge aus Paket OT/OS: <name>_1 … _n, Takt: Bild 1 hält, Zwischenbilder kurz (das letzte Bild hält bis zum Ende). */
export function folge(name, n = 6, { halten = 1200, schritt = 180, takt = null } = {}) {
  const nr = (i) => (n >= 10 ? String(i + 1).padStart(2, '0') : String(i + 1)); // ab 10 Bildern zweistellig (Pakete OV–OY: _01…_40)
  const bilder = Array.from({ length: n }, (_, i) => ({ kern: `${name}_${nr(i)}` }));
  // takt: feste Liste je Bild aus der Lieferung (takt.json, n Werte; der letzte Wert hält nur, er wird nicht gebraucht)
  return { bilder, takt: takt ? takt.slice(0, n - 1) : [halten, ...Array(n - 2).fill(schritt)] };
}

const z = (text) => ({ wer: '', text });
/** Kettlegate-Cutscene (OV–OY): 40 Bilder, Takt je Bild aus der Lieferung. */
const k1 = (name) => folge(name, 40, { takt: KS_TAKT[name] });

export const KS_FLAG = (id) => `ks_${id}`;

/** Die Thron-Einstellungen (Ende Kapitel 3), Sieg oder Niederlage gegen Starlings Gestalt. Vor dem Sturz. */
export function thronShots(sieg, koop = false) {
  return thronRoh(sieg, koop).map((s) => ({ ...s, kern: true })); // kern: Texte stehen in kernszenen.json, nicht in zwischenszenen.json
}

function thronRoh(sieg, koop) {
  if (koop) return sieg ? [
    { folge: folge('ot_k3_zug_himmel', 8, { schritt: 200 }), ort: 'Über Dunscar', zeilen: [z('Ihr fahrt Starling nach, hinauf, durch Rauch und Wolken.')] },
    { bild: { szene: 'hs_szene_thron_knarrt' }, fx: ['licht'], zeilen: [z('Ein Thron, auf dem niemand sitzt. Hier wiegt man, was man geerntet hat.')] },
    { folge: folge('ot_k3_mantel', 6, { schritt: 220 }), fx: ['glut'], zeilen: [z('Ihr habt nur gewonnen, nicht geerntet. Ihr seid zu leicht, und ihr brennt.')] },
  ] : [
    { folge: folge('ot_k3_zug_himmel', 8, { schritt: 200 }), ort: 'Über Dunscar', zeilen: [z('Starling trägt euch in den Zug. Er durfte euch nicht töten, ihr solltet wachsen.')] },
    { bild: { szene: 'hs_szene_thron_knarrt' }, fx: ['licht'], zeilen: [z('Oben steht ein Thron, auf dem niemand sitzt. Jemand wollte euch als Halbgötter sehen.')] },
    { folge: folge('ot_k3_mantel', 6, { schritt: 220 }), fx: ['glut'], zeilen: [z('Das Licht wiegt euch. Ihr seid zu leicht, und ihr brennt.')] },
  ];
  return sieg ? [
    { folge: folge('ot_k3_zug_himmel', 8, { schritt: 200 }), ort: 'Über Dunscar', zeilen: [z('Du fährst Starling nach, hinauf, durch Rauch und Wolken.')] },
    { bild: { szene: 'hs_szene_thron_knarrt' }, fx: ['licht'], zeilen: [z('Ein Thron, auf dem niemand sitzt. Hier wiegt man, was man geerntet hat.')] },
    { folge: folge('ot_k3_mantel', 6, { schritt: 220 }), fx: ['glut'], zeilen: [z('Du hast nur gewonnen, nicht geerntet. Du bist zu leicht, und du brennst.')] },
  ] : [
    { folge: folge('ot_k3_zug_himmel', 8, { schritt: 200 }), ort: 'Über Dunscar', zeilen: [z('Starling trägt dich in den Zug. Er durfte dich nicht töten, du solltest wachsen.')] },
    { bild: { szene: 'hs_szene_thron_knarrt' }, fx: ['licht'], zeilen: [z('Oben steht ein Thron, auf dem niemand sitzt. Jemand wollte dich als Halbgott sehen.')] },
    { folge: folge('ot_k3_mantel', 6, { schritt: 220 }), fx: ['glut'], zeilen: [z('Das Licht wiegt dich. Du bist zu leicht, und du brennst.')] },
  ];
}

/**
 * Die Szenen. `quest`: startet mit diesem Auftrag; `flag`: sobald die Flagge gesetzt ist; `schluss`: Liste von Schlussfolgerungen (Enthüllung, die erste gezogene löst aus). `wann(f)`: richtiges Kapitel.
 */
export const KERNSZENEN = [
  // Kapitel 1 (Pakete OV–OY, Seb 17.12.: je Szene 40 Bilder, Logik gegen die Falltexte geprüft)
  ...[
    ['f1', 'case_01', 'ov_f1_laterne', 'Kettlegate, an der Brücke', ['nebel'], 'Der Lampenanzünder Elias Thorne ist verschwunden. Seine Laterne an der Brücke ist erloschen.'],
    ['f2', 'case_02', 'ov_f2_kindergrab', 'Friedhof von St. Ebba', [], 'Hester Marsh, vierzehn, ist verschwunden. Auf dem Friedhof von St. Ebba liegt ein offenes Kindergrab.'],
    ['f3', 'case_03', 'ov_f3_spur_revier', 'Revier, nachts', [], 'Die Spur aus der Krypta führt ins Revier. Jemand dort arbeitet für Miriam Vey.'],
    ['f4', 'case_04', 'ov_f4_turmuhr', 'Lumen-Theater', [], 'Die Diva des Lumen-Theaters ist verstummt. Seitdem schlägt die Turmuhr um 3:33 falsch.'],
    ['f5', 'case_05', 'ov_f5_glocke', 'Kanalhafen', ['nebel'], 'Sieben Frauen aus Veys altem Chor sind fort. Unter der Stadt summt eine Glocke, die noch niemand geschlagen hat.'],
    ['f6', 'case_06', 'ow_f6_fotoplatte', 'Villa Ashcombe', [], 'Auf jeder Fotoplatte vom Ball steht ein Fremder. Die Abgelichteten werfen keinen Schatten mehr.'],
    ['f7', 'case_07', 'ow_f7_kontor', 'Bankkontor', [], 'Ein Bankier ist in seinem verschlossenen Kontor ertrunken. Seine Kleidung ist trocken.'],
    ['f8', 'case_08', 'ow_f8_schlafsaal', 'Waisenhaus St. Brigid', [], 'Die Waisenkinder von St. Brigid wandeln nachts. Ein Junge namens Benji ist verschwunden.'],
    ['f9', 'case_09', 'ow_f9_stern', 'Kettlegate', [], 'Über Kettlegate steht ein neuer Stern. Professor Starling ist verschwunden.'],
  ].map(([id, quest, name, ort, fx, zeile]) => ({
    id, quest, wann: (f) => !f('kapitel1_done'),
    shots: () => [{ folge: k1(name), ort, fx, zeilen: [z(zeile)] }],
  })),
  {
    id: 'k1_flucht', quest: 'k1_abreise', wann: (f) => !f('k2_arrived'),
    shots: () => [{ folge: k1('ow_k1_flucht'), ort: 'Kettlegate, nachts', zeilen: [z('Starlings anonyme Briefe haben gewirkt. Kettlegate sucht jetzt dich.'), z('Marlowe deckt dich ein letztes Mal. Der Nachtzug nach Wexmoor ist dein Ausweg.')] }],
  },
  // Enthüllungen: sobald die passende Schlussfolgerung gezogen ist (die erste der Liste, die fällt)
  ...[
    ['e1', ['elias_alive'], 'ox_e1_elias', 'Elias hat sich aus dem Kanal gezogen. Nasse Spuren führen zum Pfandhaus.'],
    ['e2', ['lured_by_vey', 'vey_motive'], 'ox_e2_wiegenlied', 'Miriam Vey singt für ihre tote Tochter Lilian. Ihr Wiegenlied hat Hester in die Ruine gelockt.'],
    ['e3', ['rook_mole'], 'ox_e3_rook', 'Constable Rook sang als Junge in Veys Chor. Er trug Hester in die Krypta.'],
    ['e4', ['felix_thief', 'tower_lair'], 'ox_e4_phiolen', 'Der Souffleur Felix sammelt Stimmen in Sternglas. Die Turmuhr soll sie alle zugleich singen lassen.'],
    ['e5', ['voice_bell', 'veiled_vey'], 'ox_e5_schleier', 'Die Stimmen der sieben Sängerinnen stecken in der neuen Glocke. Unter dem Schleier trägt Vey ein geliehenes Gesicht.'],
    ['e6', ['thirteenth', 'shadow_man'], 'oy_e6_schattenmann', 'Der dreizehnte Gast hat keinen eigenen Schatten. Er setzt sich aus den Schatten der Gäste zusammen.'],
    ['e7', ['d7_child', 'd7_canal'], 'oy_e7_kohlenschacht', 'Ein Kind kam durch den Kohlenschacht. Das Wasser in Thornes Lunge stammt aus dem Kanal von Ashgrove.'],
    ['e8', ['d8_thread', 'd8_tea'], 'oy_e8_traumfaden', 'Miss Wren gibt den Kindern Traumfaden in den Tee. Jeder Faden führt in den Keller.'],
    ['e9', ['d9_ernte'], 'oy_e9_ernte', 'Jeder deiner Fälle war eine Ernte. Alles, was du befreit hast, stieg zu einem neuen Stern auf.'],
  ].map(([id, schluss, name, zeile]) => ({
    id, schluss, wann: (f) => !f('kapitel1_done'),
    shots: () => [{ folge: k1(name), zeilen: [z(zeile)] }],
  })),
  {
    id: 'k2_a1', quest: 'k2_akt1', wann: (f) => !f('kapitel2_done'),
    shots: () => [
      { folge: folge('ot_k2_steckbrief'), ort: 'Wexmoor, Güterbahnhof', zeit: 'Morgengrauen', fx: ['regen'], zeilen: [z('Wexmoor. Dein Steckbrief war schneller als du.')] },
      { folge: folge('ot_k2_kahn'), ort: 'Torfstich', fx: ['nebel'], zeilen: [z('Zunder von der Rußgesellschaft versteckt dich auf ihrem Torfkahn.')] },
    ],
  },
  {
    id: 'k2_a2', quest: 'k2_akt2', wann: (f) => !f('kapitel2_done'),
    shots: () => [
      { folge: folge('ot_k2_sternkarte', 6, { schritt: 220 }), zeilen: [z('Die Briefe, der Stern, der Leuchtturm: Alles führt zu Starling.')] },
      { bild: { kern: 'ot_k2_moor_eroeffnung' }, ort: 'Wexmoor', fx: ['nebel'], zeilen: [z('Starling hat einmal hier in Wexmoor studiert.')] },
    ],
  },
  {
    id: 'k2_a3', quest: 'k2_akt3', wann: (f) => !f('kapitel2_done'),
    shots: () => [
      { bild: { szene: 'r_lucent' }, ort: 'Wexmoor, Oberstadt', zeilen: [z('Mr. Lucent lebt in der Oberstadt.')] },
      { folge: folge('ot_k2_oel', 6, { schritt: 200 }), zeilen: [z('Halb Licht, halb Mensch, und er braucht Öl.')] },
    ],
  },
  {
    id: 'k2_a4', quest: 'k2_akt4', wann: (f) => !f('kapitel2_done'),
    shots: () => [
      { bild: { kern: 'ot_k2_lichtamt_eroeffnung' }, ort: 'Wexmoor, Lichtamt', fx: ['nebel'], zeilen: [z('Lucent hat nur gezählt. Gebrannt hat jemand im Lichtamt.')] },
      { folge: folge('ot_k2_lichtamt', 6, { schritt: 220 }), zeilen: [z('Und dem Lichtamt gehört die Wache.')] },
    ],
  },
  {
    id: 'k2_a5', quest: 'k2_akt5', wann: (f) => !f('kapitel2_done'),
    shots: () => [
      { bild: { szene: 'r_brandt' }, ort: 'Der Leuchtturm', zeilen: [z('L. ist Ilse Brandt, die Lichtmeisterin.')] },
      { folge: folge('ot_k2_taefelchen', 6, { schritt: 220 }), fx: ['funken'], zeilen: [z('Ihr Leuchtturm brennt mit den Namen von Fremden. Deiner ist der nächste.')] },
    ],
  },
  {
    id: 'k3_auftakt', quest: 'k3_rache', wann: (f) => !f('kapitel3_done'),
    shots: () => [
      { folge: folge('ot_k3_prellbock', 6, { schritt: 220 }), ort: 'Dunscar, Endbahnhof', fx: ['staub'], zeilen: [z('Dunscar, Endstation. Starling ist dir entkommen.')] },
      { bild: { szene: 'kapitel3_karte' }, fx: ['staub'], zeilen: [z('So wie du bist, kommst du nicht an ihn heran. Werde ein Halbgott.')] },
    ],
  },
  {
    id: 'k3_nacht', quest: 'k3_starling', wann: (f) => !f('kapitel3_done'),
    shots: () => [
      { bild: { kern: 'ot_k3_signalhang_eroeffnung' }, ort: 'Dunscar, Signalhang', zeit: 'Die Nacht deines Aufstiegs' },
      { folge: folge('ot_k3_signale'), zeilen: [z('In der Nacht deines Aufstiegs springen alle Signale auf Grün.')] },
      { folge: folge('ot_k3_geisterzug', 8, { schritt: 160 }), fx: ['nebel'], zeilen: [z('Ein Zug ohne Lok ruft zum ersten Mal deinen echten Namen. Starling weiß es.')] },
    ],
  },
  {
    id: 'k3_bahnsteig', flag: 'k3r_spuren_meldung', wann: (f) => !f('kapitel3_done') && !f('auf_starling_gesehen'),
    shots: () => [
      { folge: folge('ot_k3_bahnsteig', 6, { schritt: 220 }), ort: 'Dunscar', fx: ['staub'], zeilen: [z('Drei Spuren, ein Bahnsteig, den es gestern noch nicht gab. Dort wartet Starling.')] },
    ],
  },
  {
    id: 'k4_auftakt', quest: 'k4_aufstieg', wann: (f) => !f('kapitel4_done'),
    shots: () => [
      { bild: { szene: 'kapitel4_karte' }, ort: 'Calderwick', fx: ['glut', 'staub'], zeilen: [z('Calderwick, die Stadt der Gefallenen.')] },
      { folge: folge('ot_k4_fallbuch'), zeilen: [z('Zwölf sind dieses Jahr verschwunden, gestrichen mit derselben Tinte. Die Spur führt zu Starling.')] },
    ],
  },
];

const flagsOf = (state) => (state?.flags instanceof Set ? state.flags : new Set(state?.flags ?? []));

/** Szene für einen Auslöser ({ quest } oder { flag }) oder null: richtiges Kapitel, noch nicht gesehen. */
export function kernszeneFuer(state, { quest = null, flag = null, schluss = null } = {}) {
  if (!state) return null;
  const fl = flagsOf(state);
  const f = (x) => fl.has(x);
  const def = KERNSZENEN.find((k) => ((quest && k.quest === quest) || (flag && k.flag === flag) || (schluss && k.schluss?.includes(schluss))) && !f(KS_FLAG(k.id)) && k.wann(f));
  return def ? { id: def.id, kern: true, shots: def.shots() } : null;
}

/** Alle offenen Flaggen-Szenen (nach Fenstern geprüft). */
export function kernszeneNachFlagge(state) {
  const fl = flagsOf(state);
  for (const k of KERNSZENEN) if (k.flag && fl.has(k.flag)) { const s = kernszeneFuer(state, { flag: k.flag }); if (s) return s; }
  return null;
}

/** Szene nach Id (Testmodus). */
export function kernszeneBauen(id) {
  const def = KERNSZENEN.find((k) => k.id === id);
  return def ? { id: def.id, kern: true, shots: def.shots() } : null;
}

/** Alle deutschen Texte (Wörterbuch-Test). */
export function ksAlleTexte() {
  const out = new Set();
  const shots = [...KERNSZENEN.flatMap((k) => k.shots()), ...thronShots(true), ...thronShots(false), ...thronShots(true, true), ...thronShots(false, true)];
  for (const s of shots) {
    for (const k of ['ort', 'zeit']) if (s[k]) out.add(s[k]);
    for (const zl of s.zeilen ?? []) out.add(zl.text);
  }
  return out;
}
