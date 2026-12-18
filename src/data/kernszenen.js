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
 * - Bilder der Folgen: ui/scenes/kernszenen/, je 40 Bilder (K1: OV–OZ, K2–K4: PA–PC).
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
    { folge: k1('pc_k3_zug_himmel'), ort: 'Über Dunscar', zeilen: [z('Ihr fahrt Starling nach, hinauf, durch Rauch und Wolken.')] },
    { folge: k1('pc_k3_thron'), fx: ['licht'], zeilen: [z('Ein Thron, auf dem niemand sitzt. Hier wiegt man, was man geerntet hat.'), z('Ihr habt nur gewonnen, nicht geerntet. Ihr seid zu leicht, und ihr brennt.')] },
  ] : [
    { folge: k1('pc_k3_zug_himmel'), ort: 'Über Dunscar', zeilen: [z('Starling trägt euch in den Zug. Er durfte euch nicht töten, ihr solltet wachsen.')] },
    { folge: k1('pc_k3_thron'), fx: ['licht'], zeilen: [z('Oben steht ein Thron, auf dem niemand sitzt. Jemand wollte euch als Halbgötter sehen.'), z('Das Licht wiegt euch. Ihr seid zu leicht, und ihr brennt.')] },
  ];
  return sieg ? [
    { folge: k1('pc_k3_zug_himmel'), ort: 'Über Dunscar', zeilen: [z('Du fährst Starling nach, hinauf, durch Rauch und Wolken.')] },
    { folge: k1('pc_k3_thron'), fx: ['licht'], zeilen: [z('Ein Thron, auf dem niemand sitzt. Hier wiegt man, was man geerntet hat.'), z('Du hast nur gewonnen, nicht geerntet. Du bist zu leicht, und du brennst.')] },
  ] : [
    { folge: k1('pc_k3_zug_himmel'), ort: 'Über Dunscar', zeilen: [z('Starling trägt dich in den Zug. Er durfte dich nicht töten, du solltest wachsen.')] },
    { folge: k1('pc_k3_thron'), fx: ['licht'], zeilen: [z('Oben steht ein Thron, auf dem niemand sitzt. Jemand wollte dich als Halbgott sehen.'), z('Das Licht wiegt dich. Du bist zu leicht, und du brennst.')] },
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
    ['e10', ['d9_falle'], 'oz_e10_briefe', 'Starling selbst hat die anonymen Briefe geschrieben. Sein Stern steckt im Papier.'],
  ].map(([id, schluss, name, zeile]) => ({
    id, schluss, wann: (f) => !f('kapitel1_done'),
    shots: () => [{ folge: k1(name), zeilen: [z(zeile)] }],
  })),
  // Kapitel 2–4 (Pakete PA–PC, Seb 17.12.: je Szene 40 Bilder, ersetzen die kurzen OT-Folgen)
  ...[
    ['k2_a1', 'k2_akt1', 'pa_k2_ankunft', 'Wexmoor, Güterbahnhof', ['regen'], ['Wexmoor. Dein Steckbrief war schneller als du.', 'Zunder von der Rußgesellschaft versteckt dich auf ihrem Torfkahn.']],
    ['k2_a2', 'k2_akt2', 'pa_k2_schueler', 'Wexmoor', ['nebel'], ['Alles führt zu Starling.', 'Er hat hier bei Magistra Brandt studiert und wurde hinausgeworfen.']],
    ['k2_a3', 'k2_akt3', 'pa_k2_lichtmann', 'Wexmoor, Oberstadt', [], ['Starling lebt als Mr. Lucent in der Oberstadt.', 'Er ist halb Licht und braucht Öl.']],
    ['k2_a4', 'k2_akt4', 'pa_k2_wache', 'Wexmoor, Lichtamt', ['nebel'], ['Lucent hat nur gezählt. Gebrannt hat jemand im Lichtamt.', 'Und dem Lichtamt gehört die Wache.']],
    ['k2_a5', 'k2_akt5', 'pb_k2_leuchtfeuer', 'Der Leuchtturm', [], ['L. ist Ilse Brandt, und das Feuer gehorcht ihr.', 'Ihr Leuchtturm brennt mit Fremden, und du bist der nächste.']],
    ['k3_auftakt', 'k3_rache', 'pb_k3_auftakt', 'Dunscar, Endbahnhof', ['staub'], ['Dunscar, Endstation. Starling ist dir entkommen.', 'So wie du bist, kommst du nicht an ihn heran. Werde ein Halbgott.'], 'kapitel3_done'],
    ['k3z_1', 'k3z_akt1', 'pb_k3z_billett', 'Dunscar, Endbahnhof', [], ['Der Schalter gibt ein Billett auf deinen Namen aus.', 'Für eine Strecke, die seit siebzig Jahren stillliegt.'], 'kapitel3_done'],
    ['k3z_2', 'k3z_akt2', 'pb_k3z_schicht', 'Dunscar', ['staub'], ['Der Nachtzug fährt, weil Lebende ihn am Laufen halten.', 'Er sucht Antworten für eine Schicht, die nie zu Ende ging.'], 'kapitel3_done'],
    ['k3z_3', 'k3z_akt3', 'pc_k3z_stimmen', 'Im Nachtzug', [], ['Im Zug antworten vertraute Stimmen, aber nur mit alten Sätzen.', 'Und der Fahrmeister weiß nicht, dass er tot ist.'], 'kapitel3_done'],
    ['k3z_4', 'k3z_akt4', 'pc_k3z_rundruf', 'Dunscar', ['staub'], ['Die alte Leitung hat die Verschollenen vertuscht.', 'Und mit jedem Ruf wächst die Schlucht unter der Stadt.'], 'kapitel3_done'],
    ['k3z_5', 'k3z_akt5', 'pc_k3z_feierabend', 'Dunscar', [], ['Hol die Lebenden heraus.', 'Am letzten Bahnsteig entscheidest du über den Nachtzug.'], 'kapitel3_done'],
    ['k3_nacht', 'k3_starling', 'pc_k3_nacht', 'Dunscar, Signalhang', [], ['In der Nacht deines Aufstiegs springen alle Signale auf Grün.', 'Ein Zug ohne Lok ruft zum ersten Mal deinen echten Namen. Starling weiß es.'], 'kapitel3_done'],
    ['k4_auftakt', 'k4_aufstieg', 'pc_k4_auftakt', 'Calderwick', ['staub'], ['Calderwick, die Stadt der Gefallenen.', 'Zwölf sind dieses Jahr verschwunden, gestrichen mit derselben Tinte. Die Spur führt zu Starling.'], 'kapitel4_done'],
  ].map(([id, quest, name, ort, fx, zeilen, bis = 'kapitel2_done']) => ({
    id, quest, wann: (f) => !f(bis),
    shots: () => [{ folge: k1(name), ort, fx, zeilen: zeilen.map(z) }],
  })),
  {
    id: 'k3_bahnsteig', flag: 'k3r_spuren_meldung', wann: (f) => !f('kapitel3_done') && !f('auf_starling_gesehen'),
    shots: () => [{ folge: k1('pc_k3_bahnsteig'), ort: 'Dunscar', fx: ['staub'], zeilen: [z('Drei Spuren, ein Gleis. Der helle Mantel ist wieder da.'), z('Endbahnhof, letztes Gleis. Dort wartet Starling.')] }],
  },
  // Enthüllungen Kapitel 2 und 3: sobald die Schlussfolgerung gezogen ist
  ...[
    ['k2e_erwartet', 'dk2_erwartet', 'pa_k2e_erwartet', ['Dein Steckbrief und die Briefe aus Kettlegate tragen dasselbe Stern-Wasserzeichen.', 'Deine Fahrkarte war eine Einladung.']],
    ['k2e_turm', 'dk2_turm', 'pa_k2e_turm', ['Die Lichter aus deinen Fällen sind nicht verloschen.', 'Sie brennen jetzt im Leuchtturm von Wexmoor.']],
    ['k2e_rechnung', 'dk2_rechnung', 'pa_k2e_rechnung', ['Wexmoor sank jedes Jahr einen Zoll, bis das Licht kam.', 'Jemand hat die Rechnung bezahlt, mit Licht.']],
    ['k2e_jagd', 'dk2_jagd', 'pa_k2e_jagd', ['Ohne Öl verblasst Starling. Er ist mit einem Boot ins Vergessmoor geflohen.', 'Jetzt oder nie.']],
    ['k2e_brandt', 'dk2_brandt', 'pb_k2e_brandt', ['L. ist Ilse Brandt, Lichtmeisterin und Starlings alte Lehrerin.', 'Starling gibt die Anweisungen, sie liefert.']],
    ['k2e_ausgeliefert', 'dk2_ausgeliefert', 'pb_k2e_ausgeliefert', ['Der Nachtzug bringt sie, der Steckbrief macht sie bekannt.', 'Die Wache fängt sie, das Lichtamt holt sie ab. Danach brennt der Turm heller.']],
    ['k2e_fremde', 'dk2_fremde', 'pb_k2e_fremde', ['Du bist nicht der erste Fremde, der in Wexmoor erwartet wurde.', 'Und keiner fuhr zurück.']],
    ['k2e_warum', 'dk2_warum', 'pb_k2e_warum', ['Dich soll Brandt nicht verbrennen, sondern reif brennen.', 'Du bist der hellste Fremde, den Starling je gefunden hat.']],
    ['k3e_vorhauer', 'k3a_33_d', 'pc_k3e_vorhauer', ['Die Verschollenen warteten noch auf Hilfe.', 'Dann hat jemand den Ausgang absichtlich verschlossen.'], 'kapitel3_done'],
  ].map(([id, schluss, name, zeilen, bis = 'kapitel2_done']) => ({
    id, schluss: [schluss], wann: (f) => !f(bis),
    shots: () => [{ folge: k1(name), zeilen: zeilen.map(z) }],
  })),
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
