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
/**
 * zwischen: Codex IT/IU (08.12.) lieferten je fünf Zwischenbilder 01b…05b.
 * faktor: Vergrößerung der Figur gegenüber dem Kampfblatt (Standard 2); damit fliegt das Schlussbild auf Platz und Größe im Kampf.
 * fxStufen: Effekte haben Auf- und Abbau-Bilder _fx1_auf1…/_ab1… (true = je 2, Zahl = so viele; fx3 nur _ab*), sonst blenden sie weich.
 * fxLauf: Zahl n – fx1/fx2 laufen, solange sie stehen, als Schleife Hauptbild → _l2 … _l<n> → Hauptbild (Seb 13.12.: Effekte wirkten steif und starr).
 */
export const BOSS_SZENEN = {
  'k1_starling/auftritt': { zwischen: 'dicht', fxStufen: 4, bg: 'bg_sternwarte', art: 'auftritt' },
  'k1_starling/verwandlung': { zwischen: 'dicht', fxStufen: true, bg: 'bg_sternwarte', art: 'verwandlung' }, // Nahaufnahme zu grob (06.12.), weggelassen; 05/06-Hin-und-her raus (Seb 06.12./17.12.: „wacky“, echte Zwischenbilder kommen mit Astra OU)
  'k2_brandt/auftritt': { zwischen: true, faktor: 3, bg: 'bg_leuchtturm_oben', art: 'verwandlung' },
  'k2_brandt/niederlage': { zwischen: true, faktor: 3, bg: 'bg_leuchtturm_oben', art: 'niederlage' }, // Nahaufnahme zu grob (06.12.), weggelassen
  // Astra LY (13.12., Seb-OK): Brandt komplett neu, ersetzt k2_brandt
  'k2_brandt_neu/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, faktor: 3, bg: 'bg_leuchtturm_oben', art: 'auftritt' },
  'k2_brandt_neu/niederlage': { zwischen: 'dicht', fx3: true, fxStufen: true, faktor: 3, bg: 'bg_leuchtturm_oben', art: 'niederlage' },
  'k3_starling/verwandlung': { zwischen: true, fxStufen: true, bg: 'bg_ds_endbahnhof', art: 'verwandlung' },
  'k3_starling/sieg': { zwischen: true, bg: 'bg_ds_endbahnhof', art: 'niederlage' }, // Nahaufnahme zu grob (06.12.), weggelassen
  // Astra LZ + MA (13.12., Seb-OK): Starlings Niederlage in Dunscar neu, ersetzt k3_starling/sieg
  'k3_starling_neu/sieg': { zwischen: 'dicht', fx3: true, fxStufen: true, bg: 'bg_ds_endbahnhof', art: 'niederlage' },
  'k6_starling/auftritt': { zwischen: 'dicht', bg: 'bg_hs_thron', art: 'verwandlung' },
  'k6_starling/niederlage': { zwischen: 'dicht', bg: 'bg_hs_thron', art: 'niederlage' }, // Nahaufnahme zu grob, weggelassen
  // Astra KU/KV (12.12., Seb: „pixeltreu und hübsch“): K1-Fallbosse, Verwandlung läuft mitten im Kampf (Zuordnung `form`)
  // Codex GM2 (PR #214, gemergt 09.12., Seb 14.12.: eintragen): Wetherby in der Druckkammer, Kapitel 4
  'k4_wetherby/auftritt': { bg: 'bg_cw_druckkammer', art: 'auftritt' },
  'k4_wetherby/niederlage': { bg: 'bg_cw_druckkammer', art: 'niederlage' }, // Nahaufnahme weggelassen wie bei den anderen
  'k1_miriam/auftritt': { zwischen: 'dicht', fxStufen: 4, bg: 'bg_resonanzkammer', art: 'auftritt' },
  'k1_miriam/verwandlung': { zwischen: 'dicht', fxStufen: true, bg: 'bg_resonanzkammer', art: 'verwandlung' },
  'k1_wren/auftritt': { zwischen: 'dicht', fxStufen: 4, bg: 'bg_traumkeller', art: 'auftritt' },
  'k1_wren/verwandlung': { zwischen: 'dicht', fxStufen: true, bg: 'bg_traumkeller', art: 'verwandlung' },
  // Astra KX–LC + LW/LK–LM/MB–MD (13.12., Seb-OK): Boss-Auftritte K1–K3, Effekte bauen sich auf, laufen als Schleife, vergehen
  'k1_felix/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 4, bg: 'bg_glockenstube', art: 'auftritt' },
  'k1_gast/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_spiegelkabinett', art: 'auftritt' },
  'k1_koenigin/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_markthalle', art: 'auftritt' },
  'k2_namenlose/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_vergessmoor', art: 'auftritt' },
  'k2_leuchtfeuer/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_leuchtturm', art: 'auftritt' },
  'k2_moorbraut/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_brautkammer', art: 'auftritt' },
  'k2_buergermeister/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 3, bg: 'bg_altstadt', art: 'auftritt' },
  'k3_schwellenhund/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 3, bg: 'bg_ds_schwellenring', art: 'auftritt' },
  'k3_vorhauer/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_ds_bruch', art: 'auftritt' },
  'k3_vielrufer/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_ds_rufschlucht', art: 'auftritt' },
  'k3_gallowmere/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 3, bg: 'bg_ds_lohnbuero', art: 'auftritt' },
  'k3_unterschicht/auftritt': { zwischen: 'dicht', fx3: true, fxStufen: true, fxLauf: 4, faktor: 2, bg: 'bg_ds_unterschicht', art: 'auftritt' },
};

/**
 * Schalter je Szenen-Ordner (Seb 05.12.2026: erste Codex-Bilder sahen den Spielfiguren nicht ähnlich, alles aus).
 * Neu geliefert (Codex 2. Fassung, Kampfblatt als Pflichtvorlage) und geprüft 06.12.: ein Kapitel geht erst an, wenn alle seine Szenen passen.
 */
export const BOSS_SZENEN_AKTIV = {
  k1_starling: true, // GJ 2. Fassung (PR #58), Seb-OK 06.12.; LD-Zwischenbilder a/c (Seb-OK 14.12.)
  k2_brandt: false, // GK, ersetzt durch k2_brandt_neu (Seb 13.12.: alte Szenen abgehackt)
  k2_brandt_neu: true, // Astra LY, Seb-OK 13.12.
  k3_starling: true, // GL 2. Fassung, Seb-OK 06.12.
  k3_starling_neu: true, // Astra LZ/MA, Seb-OK 13.12.
  k6_starling: true, // GO 2. Fassung geprüft 06.12.
  k4_wetherby: true, // Codex GM2, Seb 14.12.
  k1_miriam: true, // Astra KU, Seb-OK 12.12.; KW-Zwischenbilder a/c (Seb 14.12.)
  k1_wren: true, // Astra KV, Seb-OK 12.12.; KW-Zwischenbilder a/c (Seb 14.12.)
  // Boss-Auftritte KX–LC (Seb-OK 13.12.)
  k1_felix: true,
  k1_gast: true,
  k1_koenigin: true,
  k2_namenlose: true,
  k2_leuchtfeuer: true,
  k2_moorbraut: true,
  k2_buergermeister: true,
  k3_schwellenhund: true,
  k3_vorhauer: true,
  k3_vielrufer: true,
  k3_gallowmere: true,
  k3_unterschicht: true,
};
const aktiv = (key) => key && BOSS_SZENEN_AKTIV[key.split('/')[0]] === true;

/** Alle Zuordnungen Begegnung → Szenen davor/danach (wirkt je Ordner nur mit BOSS_SZENEN_AKTIV). */
export const BOSS_SZENEN_ZUORDNUNG = {
  starling_fight: { vor: 'k1_starling/auftritt' },
  starling_stern: { vor: 'k1_starling/verwandlung' },
  wx_brandt_rein: { vor: 'k2_brandt_neu/auftritt', nach: 'k2_brandt_neu/niederlage' },
  wx_brandt_moor: { vor: 'k2_brandt_neu/auftritt', nach: 'k2_brandt_neu/niederlage' },
  wx_brandt_meister: { vor: 'k2_brandt_neu/auftritt', nach: 'k2_brandt_neu/niederlage' },
  ds_starling_gestalt: { vor: 'k3_starling/verwandlung', nach: 'k3_starling_neu/sieg' },
  k4s_wetherby: { vor: 'k4_wetherby/auftritt', nach: 'k4_wetherby/niederlage' },
  hs2_starling: { nach: 'k6_starling/niederlage' }, // Verwandlung passiert hier mitten im Kampf, darum keine Szene davor
  hs2_starling_gestalt: { vor: 'k6_starling/auftritt', nach: 'k6_starling/niederlage' },
  // `form`: beim Gestaltwechsel mitten im Kampf (BOSS_FORMS, world/CombatSceneAblauf.transform), gespielt auf der Kampfbühne
  miriam: { vor: 'k1_miriam/auftritt', form: 'k1_miriam/verwandlung' },
  miss_wren: { vor: 'k1_wren/auftritt', form: 'k1_wren/verwandlung' },
  // Boss-Auftritte K1–K3 (13.12.)
  felix_fight: { vor: 'k1_felix/auftritt' },
  dreizehnter_gast: { vor: 'k1_gast/auftritt' },
  schmugglerkoenigin: { vor: 'k1_koenigin/auftritt' },
  namenlose: { vor: 'k2_namenlose/auftritt' },
  leuchtfeuer: { vor: 'k2_leuchtfeuer/auftritt' },
  moorbraut: { vor: 'k2_moorbraut/auftritt' },
  buergermeister: { vor: 'k2_buergermeister/auftritt' },
  schwellenhund: { vor: 'k3_schwellenhund/auftritt' },
  vorhauer: { vor: 'k3_vorhauer/auftritt' },
  vielrufer: { vor: 'k3_vielrufer/auftritt' },
  gallowmere: { vor: 'k3_gallowmere/auftritt' },
  unterschicht: { vor: 'k3_unterschicht/auftritt' },
};

/** Begegnung → Szenen davor/danach, wie das Spiel sie nutzt (nur eingeschaltete Ordner). */
export const BOSS_SZENEN_KAEMPFE = Object.fromEntries(Object.entries(BOSS_SZENEN_ZUORDNUNG)
  .map(([id, z]) => [id, Object.fromEntries(Object.entries(z).filter(([, key]) => aktiv(key)))])
  .filter(([, z]) => Object.keys(z).length));

export const bossSzeneFlag = (key) => `bs_${key.replace('/', '_')}`;

/**
 * Figur-Frames einer Szene: 01…06, mit `zwischen: true` dazu je ein Zwischenbild 01b…05b (Seb 06.12.: flüssiger durch
 * neue Zwischenbilder statt Hin-und-her-Schleife; Codex-Auftrag boss-zwischenszenen/zwischenbilder/).
 */
export function bossSzeneFrames(key) {
  const def = BOSS_SZENEN[key];
  // zwischen: 'dicht' (Astra KW/KX–LC): je Schritt drei Zwischenbilder 0Na, 0Nb, 0Nc
  const mitte = def.zwischen === 'dicht' ? ['a', 'b', 'c'] : def.zwischen ? ['b'] : [];
  return [1, 2, 3, 4, 5, 6].flatMap((n) => (n < 6 ? [`0${n}`, ...mitte.map((z) => `0${n}${z}`)] : [`0${n}`]));
}

/** Bilder einer Szene (Pfade relativ zu sprites/). */
export function bossSzeneBilder(key) {
  const [ordner, szene] = key.split('/');
  const p = (s) => `ui/zwischenszenen/${ordner}/cs_${ordner}_${szene}_${s}.png`;
  const def = BOSS_SZENEN[key];
  return {
    bg: `battle/${def.bg}.png`,
    figur: bossSzeneFrames(key).map((s) => p(s)),
    fx: [p('fx1'), p('fx2'), ...(def.fx3 ? [p('fx3')] : [])],
    fxStufen: def.fxStufen || def.fxLauf ? fxStufen(def).flatMap(({ i, auf, lauf, ab }) => [...auf, ...lauf, ...ab].map((st) => ({ i, st, pfad: p(`fx${i + 1}_${st}`) }))) : [],
    nah: def.nah ? p('nah') : null,
  };
}

/** Auf- und Abbau-Bilder je Effekt-Ebene (Seb 12.12.: Effekte sollen sich aufbauen und wieder vergehen, nicht aufploppen). */
function fxStufen(def) {
  const n = def.fx3 ? 3 : 2;
  // fxStufen: true = je 2 Stufen, Zahl = so viele (Seb 12.12.: Auftritte mit 4 Stufen, sonst zu abgehackt)
  const k = def.fxStufen === true ? 2 : def.fxStufen || 0;
  const reihe = (pre) => Array.from({ length: k }, (_, j) => `${pre}${j + 1}`);
  const lauf = Array.from({ length: Math.max(0, (def.fxLauf || 0) - 1) }, (_, j) => `l${j + 2}`);
  return Array.from({ length: n }, (_, i) => ({ i, auf: i < 2 ? reihe('auf') : [], lauf: i < 2 ? lauf : [], ab: reihe('ab') }));
}
export const FX_STUFE = 90; // ms je Auf-/Abbau-Bild (bei 4 Stufen je 70 ms, siehe fxStufeMs)
const fxStufeMs = (def) => (def.fxStufen > 2 ? 70 : FX_STUFE);
export const FX_LAUF = 110; // ms je Schleifenbild (fxLauf)
export const FX_AUSBLENDEN = 400; // ms, so lange blendet ein Effekt ohne Abbau-Bilder aus

/**
 * Zeitplan in ms: je Figur-Frame [Start, Halten], Überblendung zwischen den Frames, Effekte und Nahaufnahme.
 * Auftritt ~3 s, Verwandlung/Niederlage ~3,5–4 s (plus 1,4 s Nahaufnahme).
 */
export function bossSzeneAblauf(key) {
  const def = BOSS_SZENEN[key];
  const halten = { auftritt: [420, 420, 420, 480, 520, 900], verwandlung: [520, 480, 460, 460, 520, 700], niederlage: [520, 520, 520, 520, 600, 900] }[def.art];
  const frames = [];
  let t = 250; // kurz nur der Hintergrund, dann tritt die Figur ein
  // Mit Zwischenbildern: Haltezeit eines Schlüsselbilds teilt sich 60/40 mit seinem Zwischenbild (Gesamtdauer bleibt gleich)
  const teile = def.zwischen === 'dicht' ? [0.3, 0.2, 0.3, 0.2] : def.zwischen ? [0.6, 0.4] : [1];
  const halt = halten.flatMap((h, i) => (i < 5 ? teile.map((t) => Math.round(h * t)) : [h]));
  for (const h of halt) { frames.push({ t, h }); t += h; }
  const k = (s) => bossSzeneFrames(key).indexOf(s);
  // Zwei-Bild-Schleife (fertige Gestalt schwebt): 05/06 im Wechsel
  const schleife = def.schleife ? [0, 1, 2].flatMap((i) => [{ n: k('05'), t: t + i * 360 }, { n: k('06'), t: t + i * 360 + 180 }]) : [];
  if (def.schleife) t += 3 * 360;
  const f = (n) => frames[k(`0${n}`)];
  const fx = [{ i: 0, an: f(2).t, aus: f(5).t }, { i: 1, an: f(4).t, aus: t }, ...(def.fx3 ? [{ i: 2, an: f(5).t, aus: f(5).t + 200 }] : [])];
  // Schritte je Effekt: { t, st } – st '' = Hauptbild, 'auf1'… = Stufenbild, null = aus (blendet weich aus)
  const stufen = fxStufen(def);
  for (const e of fx) {
    const { auf, lauf, ab } = stufen[e.i];
    // Schleife, solange der Effekt steht: '' → l2 … → '' (endet vor dem Abbau)
    const kreis = ['', ...lauf];
    const schleife = [];
    if (lauf.length) for (let t = e.an + FX_LAUF, j = 1; t < e.aus - FX_LAUF / 2; t += FX_LAUF, j++) schleife.push({ t, st: kreis[j % kreis.length] });
    e.schritte = [
      ...auf.map((st, j) => ({ t: Math.max(0, e.an - (auf.length - j) * fxStufeMs(def)), st })),
      { t: e.an, st: '' },
      ...schleife,
      ...ab.map((st, j) => ({ t: e.aus + j * fxStufeMs(def), st })),
      { t: e.aus + ab.length * fxStufeMs(def), st: null },
    ];
  }
  const nah = def.nah ? { t, dauer: 1400 } : null;
  // Schluss: die Effekte vergehen noch (Abbau-Bilder oder Ausblenden), erst dann endet die Szene
  const ende = nah ? t + nah.dauer : t + Math.max(200, ...fx.map((e) => e.schritte.at(-1).t - t + (stufen[e.i].ab.length ? 120 : FX_AUSBLENDEN)));
  return { frames, schleife, fx, nah, ende, blitz: def.art === 'verwandlung' ? f(3).t : def.fx3 ? f(5).t : null, ueberblenden: def.zwischen === 'dicht' ? 60 : 140, faktor: def.faktor ?? 2, lauf: !!def.fxLauf };
}
