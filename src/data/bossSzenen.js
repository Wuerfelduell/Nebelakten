/**
 * Boss-Zwischenszenen (Seb 04./05.12.2026, Codex GJ–GP): 2–4 Sekunden vor einem Bosskampf, beim Wechsel in die zweite Gestalt
 * oder nach dem Sieg. Bilder unter sprites/ui/zwischenszenen/<ordner>/cs_<ordner>_<szene>_*.png (alle 480x270):
 * sechs Figur-Ebenen (_01…_06, transparent, Füße auf derselben Stelle), zwei Effekt-Ebenen (_fx1, _fx2), wahlweise eine Nahaufnahme (_nah).
 * Hintergrund ist das vorhandene Kampfbild (kein eigener). Abgespielt von ui/BossSzene.js.
 *
 * Auslöser (world/WorldSceneAktion.startCombat und ui/UiKampf.closeCombat):
 *  - `vor`: bevor der Kampf mit dieser Begegnung beginnt (bei verketteten Kämpfen, z. B. Starling → Sternsammler, ist das der Phasenwechsel).
 *  - `nach`: nach einem Sieg, vor der Siegesmeldung.
 * Jede Szene läuft je Spielstand einmal von selbst (Flagge bs_<ordner>_<szene>); Esc/B überspringt.
 */

/** Szenen: Schlüssel `<ordner>/<szene>` → Ablauf. */
export const BOSS_SZENEN = {
  'k1_starling/auftritt': { bg: 'bg_sternwarte', art: 'auftritt' },
  'k1_starling/verwandlung': { bg: 'bg_sternwarte', art: 'verwandlung', schleife: true, nah: true },
  'k2_brandt/auftritt': { bg: 'bg_leuchtturm_oben', art: 'verwandlung', schleife: true },
  'k2_brandt/niederlage': { bg: 'bg_leuchtturm_oben', art: 'niederlage', schleife: true }, // Nahaufnahme zu grob (06.12.), weggelassen
  'k3_starling/verwandlung': { bg: 'bg_ds_endbahnhof', art: 'verwandlung', schleife: true },
  'k3_starling/sieg': { bg: 'bg_ds_endbahnhof', art: 'niederlage' }, // Nahaufnahme zu grob (06.12.), weggelassen
  'k6_starling/auftritt': { bg: 'bg_hs_thron', art: 'verwandlung', schleife: true },
  'k6_starling/niederlage': { bg: 'bg_hs_thron', art: 'niederlage', schleife: true }, // Nahaufnahme zu grob, weggelassen
};

/**
 * Schalter je Szenen-Ordner (Seb 05.12.2026: erste Codex-Bilder sahen den Spielfiguren nicht ähnlich, alles aus).
 * Neu geliefert (Codex 2. Fassung, Kampfblatt als Pflichtvorlage) und geprüft 06.12.: ein Kapitel geht erst an, wenn alle seine Szenen passen.
 */
export const BOSS_SZENEN_AKTIV = {
  k1_starling: false, // GJ 2. Fassung fehlt noch
  k2_brandt: true, // GK 2. Fassung geprüft 06.12.
  k3_starling: false, // GL 2. Fassung da, wartet auf Sebs Blick (Gesicht in den ersten Verwandlungsbildern)
  k6_starling: true, // GO 2. Fassung geprüft 06.12.
};
const aktiv = (key) => key && BOSS_SZENEN_AKTIV[key.split('/')[0]] === true;

/** Alle Zuordnungen Begegnung → Szenen davor/danach (wirkt je Ordner nur mit BOSS_SZENEN_AKTIV). */
export const BOSS_SZENEN_ZUORDNUNG = {
  starling_fight: { vor: 'k1_starling/auftritt' },
  starling_stern: { vor: 'k1_starling/verwandlung' },
  wx_brandt_rein: { vor: 'k2_brandt/auftritt', nach: 'k2_brandt/niederlage' },
  wx_brandt_moor: { vor: 'k2_brandt/auftritt', nach: 'k2_brandt/niederlage' },
  wx_brandt_meister: { vor: 'k2_brandt/auftritt', nach: 'k2_brandt/niederlage' },
  ds_starling_gestalt: { vor: 'k3_starling/verwandlung', nach: 'k3_starling/sieg' },
  hs2_starling: { nach: 'k6_starling/niederlage' }, // Verwandlung passiert hier mitten im Kampf, darum keine Szene davor
  hs2_starling_gestalt: { vor: 'k6_starling/auftritt', nach: 'k6_starling/niederlage' },
};

/** Begegnung → Szenen davor/danach, wie das Spiel sie nutzt (nur eingeschaltete Ordner). */
export const BOSS_SZENEN_KAEMPFE = Object.fromEntries(Object.entries(BOSS_SZENEN_ZUORDNUNG)
  .map(([id, z]) => [id, Object.fromEntries(Object.entries(z).filter(([, key]) => aktiv(key)))])
  .filter(([, z]) => Object.keys(z).length));

export const bossSzeneFlag = (key) => `bs_${key.replace('/', '_')}`;

/** Bilder einer Szene (Pfade relativ zu sprites/). */
export function bossSzeneBilder(key) {
  const [ordner, szene] = key.split('/');
  const p = (s) => `ui/zwischenszenen/${ordner}/cs_${ordner}_${szene}_${s}.png`;
  const def = BOSS_SZENEN[key];
  return {
    bg: `battle/${def.bg}.png`,
    figur: [1, 2, 3, 4, 5, 6].map((n) => p(`0${n}`)),
    fx: [p('fx1'), p('fx2')],
    nah: def.nah ? p('nah') : null,
  };
}

/**
 * Zeitplan in ms: je Figur-Frame [Start, Halten], Überblendung zwischen den Frames, Effekte und Nahaufnahme.
 * Auftritt ~3 s, Verwandlung/Niederlage ~3,5–4 s (plus 1,4 s Nahaufnahme).
 */
export function bossSzeneAblauf(key) {
  const def = BOSS_SZENEN[key];
  const halten = { auftritt: [420, 420, 420, 480, 520, 900], verwandlung: [520, 480, 460, 460, 520, 700], niederlage: [520, 520, 520, 520, 600, 900] }[def.art];
  const frames = [];
  let t = 250; // kurz nur der Hintergrund, dann tritt die Figur ein
  // Seb 06.12.: etwas länger halten (×1,35) und am Ende länger schleifen, statt neue Bilder zu machen
  for (const h of halten.map((x) => Math.round(x * 1.35))) { frames.push({ t, h }); t += h; }
  // Zwei-Bild-Schleife (Endpose atmet/schwebt): 05/06 im Wechsel, 5 Durchgänge
  const RUNDEN = 5, TAKT = 440;
  const schleife = def.schleife ? Array.from({ length: RUNDEN }, (_, i) => [{ n: 4, t: t + i * TAKT }, { n: 5, t: t + i * TAKT + TAKT / 2 }]).flat() : [];
  if (def.schleife) t += RUNDEN * TAKT;
  const fx = [{ i: 0, an: frames[1].t, aus: frames[4].t }, { i: 1, an: frames[3].t, aus: t }];
  const nah = def.nah ? { t, dauer: 1400 } : null;
  const ende = nah ? t + nah.dauer : t + 200;
  return { frames, schleife, fx, nah, ende, blitz: def.art === 'verwandlung' ? frames[2].t : null, ueberblenden: 140 };
}
