/**
 * Zwischenszenen beim Kapitelwechsel (Seb 2026-11-29): Die Reise in die nächste Stadt läuft als kurze Szene im Pixel-Stil,
 * bevor das Ladebild kommt. Zug, Kahn, Fähre oder der Sturz, je nach Ziel, mit den vorhandenen Bildern (Reise-Ladebilder,
 * Kapitel-Szenen) und eigenen, im Code gezeichneten Fahrten (ui/Zwischenszene.js). Ein paar Zeilen der Begleiter, des
 * Mitspielers und des Rivalen passen sich an die Entscheidungen an (Kapitelenden, Wahl auf der Fahrt, Bündnis).
 *
 * - Jede Szene läuft einmal (Flag `zw_<id>`), nur beim ersten Weg in die neue Stadt und nur im richtigen Kapitel
 *   (alte Spielstände, Heimkehr ab Sequenz 3 und Pendelzüge lösen nichts aus).
 * - Überspringbar: Esc / Gamepad B überspringt alles, E / Enter / Leertaste / A / Tippen nimmt die nächste Zeile.
 * - Reine Erzählung: keine Werte, keine Belohnungen, keine neuen Story-Fakten (nur, was die Übergänge schon erzählen).
 *
 * Texte deutsch, englisch über src/i18n/en/zwischenszenen.json (Test prüft, dass jede Zeile dort steht).
 * Namen (Marlowe, Hale, Zunder, Kit, Noel, Rivalen) sind Eigennamen und werden nicht übersetzt (`name: true`).
 */
import { rivaleName } from './rivale.js';
import { thronShots } from './kernszenen.js';

/** Bilder: `laden` = Ladebild ui/laden_<n>.png (19 Bahnhof bei Nacht, 20 Kahn im Moor, 21 Küstenbahn, 22 Dampfer), `szene` = sceneUrl. */
const BILD = {
  kgBahnhof: { laden: 19 },
  moorKahn: { laden: 20 },
  kuestenbahn: { laden: 21 },
  dampfer: { laden: 22 },
  wxBahnhof: { szene: 'r_ankunft' },
  wxLeuchtturm: { szene: 'r_brandt' },
  wxLichter: { szene: 'r_lichter' },
  dsNachtzug: { szene: 'ds_nachtzug' },
  dsBahnhof: { laden: 7 },
  cwTerrassen: { laden: 12 },
  cwStube: { laden: 11 },
  hsThronsaal: { szene: 'hs_szene_thron_knarrt' },
  hsThron: { szene: 'hs_szene_rezept' },
  cwZugfenster: { szene: 'cw_aufzug' },
  bhKutschenhof: { szene: 'bh_ankunft' },
  vmHafen: { laden: 16 },
  // Codex IK (08.12.): eigene Reisebilder
  moorZug: { szene: 'zw_moor_zug' },
  sturz: { szene: 'zw_sturz' },
  linieUnten: { szene: 'zw_linie_unten' },
};

/** Oberflächentexte (Deutsch; Englisch im Wörterbuch). */
export const ZW_TEXTE = {
  weiter: 'Weiter',
  ueberspringen: 'Überspringen',
  du: 'Du',
  spieler2: 'Spieler 2',
};

const du = (text) => ({ wer: ZW_TEXTE.du, p: 1, text });
const p2 = (text) => ({ wer: ZW_TEXTE.spieler2, p: 2, text });
const npc = (wer, text, name = false) => ({ wer, text, ...(name ? { name: true } : {}) });

/** Zeilen des Rivalen je Szene: feindlich oder verbündet (erledigte und fortgegangene Rivalen schweigen). */
const RIVALE_ZEILEN = {
  k2k3: {
    rivale: '„Dunscar also. Ich war schneller am Fahrkartenschalter. Ich bin auch schneller beim nächsten Trank.“',
    verbuendet: '„Ich nehme den Wagen hinter dir. Wenn dir jemand folgt, merkt er es nicht lange.“',
  },
  k4k5: {
    rivale: '„Hinunter statt hinauf? Du machst es mir leicht.“',
    verbuendet: '„Ich sitze auf der Kiste hinter dir. Weck mich, wenn es nach Kräutern riecht.“',
  },
  k6k7: {
    rivale: '„Am Meer verliert man leicht eine Spur. Ich nicht.“',
    verbuendet: '„Ich stehe an der Reling und zähle die Möwen. Sag Bescheid, wenn du mich brauchst.“',
  },
};

/** Lage für die Zeilen: Flags, Mitspieler, Rivalen (nur getroffene, die noch da sind). */
export function zwLage(state) {
  const flags = state?.flags instanceof Set ? state.flags : new Set(state?.flags ?? []);
  const koop = !!state?.hasP2?.();
  const rivalen = [];
  for (const [nr, key] of [[1, 'p1'], [2, 'p2']]) {
    if (nr === 2 && !koop) continue;
    const r = state?.rivalen?.[key];
    if (!r?.getroffen || !['rivale', 'verbuendet'].includes(r.status)) continue;
    rivalen.push({ nr, status: r.status, name: rivaleName(r.pid, nr) });
  }
  return { f: (x) => flags.has(x), koop, rivalen };
}

function rivaleZeilen(lage, id) {
  const z = RIVALE_ZEILEN[id];
  return z ? lage.rivalen.map((r) => ({ wer: r.name, name: true, rival: true, text: z[r.status] })) : [];
}

/**
 * Die Szenen. `von`/`nach`: Städte (maps[].city), `wann(f)`: Kapitel-Flags, `shots(lage)`: Einstellungen.
 * Einstellung: { bild } (Standbild mit langsamer Fahrt) oder { welt, fahrzeug } (gezeichnete Fahrt; bild nur als Rückfall),
 * Seb 07.12.: Moor, Kalkberge und Fähre zeigen ihr echtes Bild statt der gezeichneten Fahrt (fahrzeug bleibt für den Klang);
 * Der Thron zeigt den Thronsaal (hs_szene_thron_knarrt). Moor, Sturz und Linie nach unten haben seit Codex IK eigene Bilder (zw_*).
 * ort / zeit für die Einblendung oben, fx für Partikel, zeilen (wer, text).
 */
export const ZWISCHENSZENEN = [
  {
    id: 'k1k2', von: 'kettlegate', nach: 'wexmoor',
    wann: (f) => f('kapitel1_done') && !f('kapitel2_done'),
    shots: (l) => [
      { bild: BILD.kgBahnhof, ort: 'Kettlegate, Bahnhof', zeit: 'Kurz vor fünf', fx: ['regen', 'dampf'],
        zeilen: [l.f('marlowe_trusts') ? npc('Marlowe', '„Steig ein, bevor Price es sich anders überlegt.“', true)
          : l.f('c9_wrong') ? du('Miriam Vey ist in Abwesenheit verurteilt worden, für etwas, das ein anderer getan hat. Das nehme ich mit, bis es bezahlt ist.')
            : npc('Schaffner', '„Einsteigen, bitte. Der Nachtzug wartet auf niemanden.“')] },
      { fahrzeug: 'zug', bild: BILD.moorZug, ort: 'Über das Moor', zeit: 'Nacht', fx: ['nebel'],
        zeilen: [
          l.f('k2_reise_torf') ? npc('Torfstecherin', '„Siehst du das Licht da draußen? Schau nicht zu lange hin.“')
            : l.f('k2_reise_briefe') ? du('L. Jemand, der Starling zuliefert. Jemand, der am Ende dieser Strecke wartet.')
              : npc('Torfstecherin', '„Schlaf nur. Das Moor weckt dich früh genug.“'),
          ...(l.koop ? [p2('„Kein Licht, keine Häuser, nur Wasser. Wohin bringt uns dieser Zug?“')] : []),
        ] },
      { bild: BILD.wxBahnhof, ort: 'Wexmoor, Güterbahnhof', zeit: 'Morgengrauen', fx: ['nebel', 'dampf'],
        zeilen: [npc('Schaffner', '„Wexmoor. Alles aussteigen.“')] },
    ],
  },
  {
    id: 'k2k3', von: 'wexmoor', nach: 'dunscar',
    wann: (f) => f('kapitel2_done') && !f('kapitel3_done'),
    shots: (l) => [
      l.f('k2_end_rein') ? { bild: BILD.wxBahnhof, ort: 'Wexmoor, Güterbahnhof', zeit: 'Abend', fx: ['nebel', 'dampf'],
        zeilen: [npc('Hale', '„Lebend, hörst du? Ich will ihn vor Gericht sehen.“', true)] }
        : l.f('k2_end_moor') ? { bild: BILD.moorKahn, ort: 'Wexmoor, Kanäle', zeit: 'Abend', fx: ['nebel'],
          zeilen: [npc('Zunder', '„Die genaue Zahl. Vergiss nicht, sie mir mitzubringen.“', true)] }
          : l.f('k2_end_lichtmeister') ? { bild: BILD.wxLeuchtturm, ort: 'Wexmoor, Leuchtturm', zeit: 'Abend', fx: ['funken'],
            zeilen: [npc('Zunders Zettel', '„Fahr ruhig. Hier vermisst dich keiner.“')] }
            : l.f('k2_end_meer') ? { bild: BILD.moorKahn, ort: 'Wexmoor, Verladestelle', zeit: 'Abend', fx: ['nebel'],
              zeilen: [npc('Kit', '„Wir halten den Fluchtweg warm. Und du bringst den Kerl mit.“', true), npc('Zunder', '„Und iss den Hering, bevor er kalt wird.“', true)] }
              : { bild: BILD.wxBahnhof, ort: 'Wexmoor, Güterbahnhof', zeit: 'Abend', fx: ['nebel', 'dampf'], zeilen: [du('Wexmoor bleibt im Nebel zurück.')] },
      { fahrzeug: 'zug', bild: BILD.dsNachtzug, ort: 'Durch die Kalkberge', zeit: 'Nacht', fx: ['staub'],
        zeilen: [
          ...(rivaleZeilen(l, 'k2k3').length ? rivaleZeilen(l, 'k2k3') : [l.f('k3a_bergmann_gehoert') ? du('Der Bergmann schläft mit dem Gesicht zur Wand. Unter Dunscar schläft etwas, hat er gesagt.') : npc('Bergmann', '„Erste Fahrt nach Dunscar? Halt die Lampe nah am Körper. Da unten wird es früh dunkel.“')]),
          ...(l.koop ? [p2('„Weiß wie Knochen, diese Berge. Ich mag den Ort jetzt schon nicht.“')] : []),
        ] },
      { bild: BILD.dsBahnhof, ort: 'Dunscar, Endbahnhof', zeit: 'Nach Mitternacht', fx: ['staub'],
        zeilen: [du('Die Gleise enden hier. Für jeden Zug.')] },
    ],
  },
  {
    // Seb 02.12.2026: Der erste Zug hält nicht mehr in der Himmelsstadt, der Sturz beginnt am Endbahnhof von Dunscar (Ende von Kapitel 3).
    // Vom Endbahnhof nur der Sturz selbst (Marke k3_ende_karte, data/aufstieg.js), nicht der Pendelzug alter Stände.
    id: 'sturz', von: ['himmel', 'dunscar'], nach: 'calderwick',
    wann: (f, von) => f('auf_verbrannt') && !f('kapitel4_done') && (von !== 'dunscar' || f('k3_ende_karte')),
    shots: (l) => [
      // Kernszene (Paket OT, 17.12.): erst der Zug nach oben, der Thron und das Verbrennen, dann der Sturz
      ...thronShots(l.f('starling_k3_sieg'), l.koop),
      // Codex IK: echtes Sturzbild (vorher der Thron mit dem gesprungenen Boden)
      { bild: BILD.sturz, ort: 'Die Himmelsstadt', fx: ['glut'],
        zeilen: [du('Zu leicht für diesen Ort. Der Boden lässt mich los.'), ...(l.koop ? [p2('„Halt dich fest! Nein … hier gibt es nichts zum Festhalten!“')] : [])] },
      { bild: BILD.cwTerrassen, ort: 'Calderwick', zeit: 'Nacht', fx: ['glut', 'staub'],
        zeilen: [du('Stein fängt mich auf. Über mir hängt kein Himmel, nur eine Narbe aus Licht.')] },
    ],
  },
  {
    id: 'k4k5', von: 'calderwick', nach: 'briarholt',
    wann: (f) => f('kapitel4_done') && !f('kapitel5_done'),
    shots: (l) => [
      { bild: BILD.cwZugfenster, ort: 'Calderwick, hinter dem Archivsaal', zeit: 'Abend', fx: ['staub'],
        zeilen: [l.f('cwa_ida_fort') ? npc('Noel', '„Ich decke weiter zwei Teller. Such sie, wenn du zurückkommst.“', true)
          : l.f('k4s_ida') ? npc('Noel', '„Der große Topf ist für alle. Komm wieder, wenn du Hunger hast.“', true)
          : du('Calderwick bleibt oben zurück. Der Zug rollt nicht hinauf, sondern hinunter.')] },
      // Codex IK: die Linie nach unten als eigenes Bild (die dünne gezeichnete Frost-Fahrt bleibt raus)
      { fahrzeug: 'fracht', bild: BILD.linieUnten, ort: 'Die Linie nach unten', zeit: 'Nacht', fx: ['schnee', 'nebel'],
        zeilen: [du('Der Güterzug rollt hinunter, Kurve um Kurve. Unten im Tal leuchten Glaskuppeln.')] },
      { fahrzeug: 'fracht', bild: BILD.bhKutschenhof, ort: 'Briarholt, Kutschenhof', zeit: 'Morgen', fx: ['schnee', 'nebel'],
        zeilen: [
          ...(rivaleZeilen(l, 'k4k5').length ? rivaleZeilen(l, 'k4k5') : [du('Erst Nebel, dann Frost. Dann riecht die Luft nach Kräutersud.')]),
          ...(l.koop ? [p2('„Wenigstens sitzen wir auf den Kisten und nicht darin.“')] : []),
          du('Ein Kurort, in dem Gefallene geheilt werden. Angeblich.'),
        ].slice(0, 3) },
    ],
  },
  {
    id: 'thron', von: 'himmel', nach: 'calderwick',
    wann: (f) => f('k6_thron') && f('kapitel6_done') && !f('kapitel7_done'),
    shots: (l) => [
      { bild: BILD.hsThronsaal, ort: 'Vor dem Thron des Alten', fx: ['licht'],
        zeilen: [du('Diesmal brenne ich nicht. Ich werde hinuntergeschickt.'), ...(l.koop ? [p2('„Er hat uns angesehen wie ein Werkstück, das noch nicht fertig ist.“')] : [])] },
      { bild: BILD.cwStube, ort: 'Calderwick', zeit: 'Nacht', fx: ['staub'],
        zeilen: [du('Drei Reste von Erzengeln. Einen trage ich schon. Wo die anderen liegen, hat der Thron nicht gesagt. Vera führt das Fallbuch, vielleicht steht es dort.')] },
    ],
  },
  {
    id: 'k6k7', von: 'briarholt', nach: 'varrowmouth',
    wann: (f) => f('kapitel6_done') && !f('kapitel7_done'),
    shots: (l) => [
      { bild: BILD.kuestenbahn, ort: 'Die Küstenbahn', zeit: 'Tag', fx: ['gischt'],
        zeilen: [l.f('bha_end_winter') ? du('Die Kälte Briarholts steckt noch in meinem Mantel.')
          : l.f('bha_end_verwahrt') ? du('Die versiegelten Bestände bleiben zurück. Ich trage nur die Abschrift.')
            : l.f('bha_end_schmerzlos') ? du('An der Küste klappert eine lose Scheibe ganz ohne Takt. Wie sehr mir dieses Geräusch gefehlt hat.')
              : du('Einzeln beschriftete Abschriften, kein allgemeines Heilversprechen. Briarholt bleibt hinter dem Zug zurück.')] },
      { fahrzeug: 'faehre', bild: BILD.dampfer, ort: 'Auf der Fähre', zeit: 'Abend', fx: ['gischt', 'nebel'],
        zeilen: [
          ...(rivaleZeilen(l, 'k6k7').length ? rivaleZeilen(l, 'k6k7') : [npc('Matrose', '„Ab hier gibt es keine Rückfahrkarten. Nur Gezeiten.“')]),
          ...(l.koop ? [p2('„Zwei Plätze in der Bahn, eine Bank auf der Fähre. Rück ein Stück.“')] : []),
        ] },
      { bild: BILD.vmHafen, ort: 'Varrowmouth, Zollhafen', zeit: 'Abend', fx: ['nebel'],
        zeilen: [du('Die Pegeluhr zeigt keine Uhrzeit. Nur, wie hoch das Wasser steht.')] },
    ],
  },
];

export const ZW_FLAG = (id) => `zw_${id}`;

/** Szene zum Stadtwechsel (oder null): richtige Strecke, richtiges Kapitel, noch nicht gesehen. */
export function zwischenszeneFuer(state, vonCity, nachCity) {
  if (!state || vonCity === nachCity) return null;
  const lage = zwLage(state);
  const def = ZWISCHENSZENEN.find((z) => [].concat(z.von).includes(vonCity) && z.nach === nachCity && !lage.f(ZW_FLAG(z.id)) && z.wann(lage.f, vonCity));
  return def ? { id: def.id, shots: def.shots(lage) } : null;
}

/** Szene nach Id bauen (Testmodus: ansehen, ohne zu reisen). */
export function zwischenszeneBauen(state, id) {
  const def = ZWISCHENSZENEN.find((z) => z.id === id);
  return def ? { id: def.id, shots: def.shots(zwLage(state)) } : null;
}

/** Alle deutschen Texte (für den Wörterbuch-Test), mit jeder Variante der Zeilen. */
export function zwAlleTexte() {
  const out = new Set(Object.values(ZW_TEXTE));
  const varianten = [];
  const alleFlags = ['marlowe_trusts', 'c9_wrong', 'k2_reise_torf', 'k2_reise_briefe', 'k2_end_rein', 'k2_end_moor', 'k2_end_lichtmeister', 'k2_end_meer',
    'k4s_ida', 'bha_end_winter', 'bha_end_verwahrt', 'bha_end_schmerzlos'];
  for (const fl of [[], ...alleFlags.map((x) => [x])]) for (const koop of [false, true]) varianten.push({ f: (x) => fl.includes(x), koop, rivalen: [] });
  for (const status of ['rivale', 'verbuendet']) varianten.push({ f: () => false, koop: false, rivalen: [{ nr: 1, status, name: 'X' }] });
  for (const z of ZWISCHENSZENEN) for (const l of varianten) for (const s of z.shots(l)) {
    if (s.kern) continue; // Kernszenen-Einstellungen: Wörterbuch kernszenen.json
    for (const k of ['ort', 'zeit']) if (s[k]) out.add(s[k]);
    for (const zl of s.zeilen) { out.add(zl.text); if (!zl.name) out.add(zl.wer); }
  }
  return out;
}
