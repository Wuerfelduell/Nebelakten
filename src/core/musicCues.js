/**
 * Paket Z/AY/CL: Ereignisstücke der Musikmanifeste (`zuordnung.ereignisse`), die keine Karte und kein Kampf auslöst.
 * Reine Zuordnung von Spielereignissen auf Stinger (einmalig, zeitlich begrenzt) und Lagen (Schleife, solange sie anhält);
 * angebunden über wireMusicCues(state, music). Testbar ohne Phaser.
 */

/** Ende → Ereignisstück. Kapitel 3 bis 5 haben eigene Schlussstücke, Kapitel 2 den Abspann, Fälle Dur oder Moll. */
export function endingCue(id = '', honor = 0) {
  const fixed = {
    k3_feierabend: 'feierabend', k3_stilllegung: 'stilllegung', k3_vollzaehlig: 'vollzaehlig', k3_gegenstimme: 'fall_geloest',
    cwa_widerspruch: 'cw_ende_widerspruch', cwa_amtsinhaber: 'cw_ende_amtsinhaber', cwa_buecher: 'cw_ende_buecher', cwa_ordnung: 'cw_ende_ordnung',
    bha_wahl: 'bh_ende_wahl', bha_winter: 'bh_ende_winter', bha_verwahrt: 'bh_ende_verwahrt', bha_schmerzlos: 'bh_ende_schmerzlos',
    // DA: Varrowmouth – wer die Namen trägt oder übergibt, hört den neuen Abspann; wer auf Sequenz 1 verzichtet, den Verzicht
    k6_ende_schliessen: 'abspann_k6', k6_ende_uebergeben: 'abspann_k6', k6_ende_verbrennen: 'finale_verzicht', k6_ende_teilen: 'finale_verzicht',
    // Umbau K7 (02.12.): Sieg über Ismay und das geheime Ende mit dem Abspann, ihr Sieg mit dem Verzicht-Motiv
    k6_ende_koenig: 'abspann_k6', k6_ende_wuerdig: 'abspann_k6', k6_ende_ismay: 'finale_verzicht',
  };
  if (fixed[id]) return fixed[id];
  if (/^k2_/.test(id)) return 'abspann_k2';
  return honor >= 15 ? 'fall_geloest' : honor < 0 ? 'ende_dunkel' : null;
}

/** Erste Ankunft in einer Stadt (Kartenwechsel). */
export function arrivalCue(mapId = '', seenCities = new Set()) {
  const city = /^cw_/.test(mapId) ? 'calderwick' : /^bh_/.test(mapId) ? 'briarholt' : /^ds_/.test(mapId) ? 'dunscar' : /^vm_/.test(mapId) ? 'varrowmouth' : null;
  if (!city || seenCities.has(city)) return null;
  seenCities.add(city);
  return { calderwick: 'cw_ankunft', briarholt: 'bh_ankunft', dunscar: 'ds_ankunft', varrowmouth: 'vm_ankunft' }[city];
}

/** Gesetztes Flag → Ereignisstück (Spannung ohne Kampf in Kapitel 4/5) oder Ende eines solchen Stücks. */
export function flagCue(flag = '') {
  if (/^cwa_abgleich\d_(oeffentlich|vertraulich)$/.test(flag)) return { cue: 'cw_abgleich', seconds: 60 };
  if (/^cwa_abgleich\d_done$/.test(flag)) return { clear: 'cw_abgleich' };
  if (/^bha_ventil_\w+_offen$/.test(flag)) return { cue: 'bh_leitungen', seconds: 45 };
  // DA: Zwischenszenen in Varrowmouth (Kielraum der Unverzeichneten, die sieben Stühle des Pegelrats)
  if (flag === 'k6_szene_kielraum_gesehen') return { cue: 'vm_kielraum', seconds: 60 };
  if (flag === 'k6_szene_sieben_stuehle_gesehen') return { cue: 'vm_pegelrat', seconds: 60 };
  return null;
}

/** DA: Aufstieg auf Sequenz 2 (Engel) und 1 → Aufstiegsstück mit seiner Länge; frühere Stufen behalten den Effektklang. */
export function ascendCue({ seq } = {}) {
  if (seq === 2) return { cue: 'hg_aufstieg_2', seconds: 20 };
  if (seq === 1) return { cue: 'finale_aufstieg_1', seconds: 30 };
  return null;
}

/** Kampfende → Stinger (Bosssieg, Flucht, Starlings zweites Ende). */
export function combatCue(outcome, enc = {}) {
  if (outcome === 'fled' || outcome === 'escaped') return 'flucht';
  if (outcome === 'won' && (enc.boss || enc.elite)) return 'sieg';
  return null;
}

/**
 * Lage ohne Kampf: Horchstelle offen → horchen, Treffen/Auktion → treffen, gesucht im Freien einer Polizeistadt → streife.
 * ctx: { modal, auction, wanted, police, outdoor }
 */
export function modeFor({ modal = null, auction = false, wanted = 0, police = false, outdoor = false } = {}) {
  if (modal === 'signal') return 'horchen';
  if (modal === 'abspann') return 'abspann_k6'; // Abspann nach dem Spielende: Abspannstück von Varrowmouth
  if (auction) return 'treffen';
  if (wanted > 0 && police && outdoor) return 'streife';
  return null;
}

/**
 * DS: laufendes Seq-4-Ritual → Ereignisschlüssel der Musik (oder null). Echo bleibt still (Taubheit), der Wächter hat sein
 * Kampfstück über `kampf`. combatId: der laufende Kampf (Schattenkämpfe behalten die Schattenseite).
 */
export function ritualMusic(state, combatId = null) {
  // DA: laufende Prüfung der Sequenz 2 (Grenzbezirk) bzw. 1 (Register); Kämpfe darin behalten ihre Kampfmusik
  const hoch = !combatId && state.hochStep?.() ? (state.pathway?.seq ?? 0) - 1 : null;
  if (hoch === 2 || hoch === 1) return `hoch_${hoch}`;
  const kind = state.seq4Kind?.();
  if (!kind) return null;
  const st = state.seq4?.() ?? {};
  if (kind === 'laterne' && st.siege) return 'laternennacht';
  if (kind === 'faden' && st.dream && combatId) return 'traum';
  if (state.shadowActive?.()) return 'schattenseite';
  return null;
}

/** DS: Spurfaktoren der Laternenmusik bei `lit` von `total` brennenden Laternen (Codex: voll L/N, halb (L/N)², rest L/N, Puls bleibt). */
export function laternenFaktoren(lit, total) {
  if (!total) return null;
  const k = Math.max(0, Math.min(1, lit / total));
  return { voll: k, halb: k * k, rest: k, puls: 1 };
}

/** DA: finale_register hat vier Pfadspuren (licht, faden, stein, takt) über dem Pegel; hörbar ist nur die des eigenen Pfades. */
const REGISTER_SPUR = { laterne: 'licht', maske: 'licht', echo: 'licht', faden: 'faden', schluessel: 'faden', eisen: 'stein', kessel: 'stein', sq_moor: 'stein', sq_waage: 'takt', sq_uhr: 'takt' };
export function registerSpuren(pathwayId) {
  const on = REGISTER_SPUR[pathwayId] ?? 'licht';
  return Object.fromEntries(['licht', 'faden', 'stein', 'takt'].map((k) => [k, k === on ? 1 : 0]).concat([['pegel', 1]]));
}

/** Musik zum Traum: Traumstück aus den Seq-4-Ritualen, beim Albtraum das der Schattenseite; stille Träume ohne Stinger. */
export function traumCue(kind) {
  if (!kind || kind === 'ruhig') return null;
  return kind === 'albtraum' ? { cue: 'schattenseite', seconds: 25 } : { cue: 'traum', seconds: 30 };
}

/** Hängt die Stinger an den Spielzustand. `music.cue(id, seconds)`/`music.clearCue(id)` wie in MusicDirector. */
export function wireMusicCues(state, music) {
  const seen = new Set();
  let season = state.season?.() ?? null;
  state.on('ending', (id) => music.cue(endingCue(id, state.content?.endings?.[id]?.honor ?? 0)));
  state.on('travel', (mapId) => { const c = arrivalCue(mapId, seen); if (c) music.cue(c, 40); });
  state.on('fact', ({ id, status }) => {
    if (!status) return;
    const c = flagCue(id);
    if (c?.cue) music.cue(c.cue, c.seconds); else if (c?.clear) music.clearCue(c.clear);
  });
  state.on('ritual', () => music.cue('ritual', 25));
  state.on('traum', (d) => { const c = traumCue(d?.kind); if (c) music.cue(c.cue, c.seconds); }); // Träume (data/traeume.js): Stücke aus dem Bestand
  state.on('ascend', (d) => { const c = ascendCue(d); if (c) music.cue(c.cue, c.seconds); });
  state.on('season', (d) => {
    if (d?.season && d.season !== season) { season = d.season; music.cue(`saison_${d.season}`); }
  });
  return seen;
}
