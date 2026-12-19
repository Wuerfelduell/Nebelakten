import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { pickTrack, MUSIC_MANIFESTS, DAY_NIGHT_SECONDS } from '../src/core/MusicDirector.js';
import { loadContent } from './helpers.js';

// Paket Z: die Musik-Zuordnung aller Manifeste, wie MusicSynth.ladeManifest sie zusammenführt
const content = loadContent();
const manifests = MUSIC_MANIFESTS.map((m) => JSON.parse(readFileSync(new URL(`../public/${m}`, import.meta.url), 'utf8')));
const tracks = new Set(manifests.flatMap((m) => Object.keys(m.tracks)));
const merge = (a, b) => { for (const [k, v] of Object.entries(b)) { if (v && typeof v === 'object' && !Array.isArray(v)) { if (!a[k] || typeof a[k] !== 'object') a[k] = {}; merge(a[k], v); } else a[k] = v; } return a; };
const z = manifests.reduce((acc, m) => merge(acc, m.zuordnung ?? {}), {});
const NIGHT = DAY_NIGHT_SECONDS + 1;

test('Musik: jede Zuordnung zeigt auf ein geladenes Stück und eine echte Karte', () => {
  for (const [map, entry] of Object.entries(z.maps)) {
    assert.ok(content.maps[map], `Karte ${map}`);
    for (const id of typeof entry === 'string' ? [entry] : Object.values(entry)) assert.ok(tracks.has(id), `${map}: ${id}`);
  }
  for (const id of [...Object.values(z.kampf), ...Object.values(z.ereignisse)]) assert.ok(tracks.has(id), id);
});

test('Musik: Titel, Karte mit Tag und Nacht, Stadt, Geistsicht und Kampf', () => {
  assert.equal(pickTrack(z, { title: true }), 'foggy_midnight'); // Seb 19.12.: Titelstück als MP3
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: 0 }), 'wet_cobblestone_streets');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: NIGHT }), 'kettlegate_nacht');
  assert.equal(pickTrack(z, { map: 'revier', city: 'kettlegate' }), 'the_typewriters_rhythm');
  assert.equal(pickTrack(z, { map: 'wx_leuchtturm', city: 'wexmoor' }), 'leuchtturm');
  assert.ok(pickTrack(z, { map: 'ds_endbahnhof', city: 'dunscar' }).startsWith('ds_'));
  // Kapitel 3 (AY): Dunscar-Kämpfe, Bosse mit eigenem Stück auch in ihren Folgeabschnitten, Pfadprüfungen
  assert.equal(pickTrack(z, { map: 'ds_rangierwueste', city: 'dunscar', combat: { id: 'schichtgaenger', enc: { chapter: 3 } } }), 'ds_kampf');
  assert.equal(pickTrack(z, { map: 'ds_klopfbruch', city: 'dunscar', combat: { id: 'vorhauer', enc: { boss: true, chapter: 3 } } }), 'ds_boss');
  assert.equal(pickTrack(z, { map: 'ds_letzter_bahnsteig', city: 'dunscar', combat: { id: 'k3o_gallowmere_phase2', enc: { boss: true, chapter: 3 } } }), 'ds_gallowmere');
  assert.equal(pickTrack(z, { map: 'ds_bruchstufen', city: 'dunscar', combat: { id: 'k3p_brueckenpresser', enc: { chapter: 3 } } }), 'ds_pruefung');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', vision: true }), 'geistsicht');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', combat: { id: 'taschendieb', enc: {} } }), 'kampf');
  assert.equal(pickTrack(z, { map: 'crypt', city: 'kettlegate', combat: { id: 'moorleiche', enc: {} } }), 'kampf_okkult');
  assert.equal(pickTrack(z, { map: 'uhrturm', city: 'kettlegate', combat: { id: 'x', enc: { boss: true } } }), 'boss');
  assert.equal(pickTrack(z, { map: 'wx_leuchtturm', city: 'wexmoor', combat: { id: 'leuchtfeuer', enc: { boss: true } } }), 'boss_wexmoor');
  // Jede Karte des Spiels bekommt irgendein vorhandenes Stück
  for (const [id, m] of Object.entries(content.maps)) {
    for (const playTime of [0, NIGHT]) assert.ok(tracks.has(pickTrack(z, { map: id, city: m.city ?? 'kettlegate', playTime })), id);
  }
});

test('CL: Calderwick, Briarholt (kalt/warm), Landstraße, Bosse, Feste und der Kettlegater Winter haben ihre Stücke', () => {
  assert.equal(pickTrack(z, { map: 'cw_gleisfuss', city: 'calderwick', playTime: 0 }), 'cw_terrassen_tag');
  assert.equal(pickTrack(z, { map: 'cw_gleisfuss', city: 'calderwick', playTime: NIGHT }), 'cw_terrassen_nacht');
  assert.equal(pickTrack(z, { map: 'bh_kutschenhof', city: 'briarholt' }), 'bh_kalt');
  assert.equal(pickTrack(z, { map: 'bh_kutschenhof__warm', city: 'briarholt' }), 'bh_warm');
  assert.equal(pickTrack(z, { map: 'bh_buegelraum', city: 'briarholt' }), 'bh_buegelraum');
  assert.equal(pickTrack(z, { map: 'reise_landstrasse', city: 'calderwick', playTime: 0 }), 'ls_fahrt_tag');
  assert.equal(pickTrack(z, { map: 'cw_setzergasse', city: 'calderwick', combat: { id: 'vg_cw_letternlaeufer', enc: { chapter: 4 } } }), 'cw_kampf');
  assert.equal(pickTrack(z, { map: 'cw_alte_setzerei', city: 'calderwick', combat: { id: 'vg_cw_boss_bleisammler_phase2', enc: { boss: true, chapter: 4 } } }), 'cw_boss');
  assert.equal(pickTrack(z, { map: 'bh_wurzelkammer__warm', city: 'briarholt', combat: { id: 'bha_aussaat_schwarm', enc: { boss: true } } }), 'bh_kampf');
  assert.equal(pickTrack(z, { map: 'reise_landstrasse', city: 'calderwick', combat: { id: 'vg_all_zollhund', enc: { chapter: 4 } } }), 'ls_ueberfall');
  assert.equal(pickTrack(z, { map: 'reise_landstrasse', city: 'calderwick', combat: { id: 'vg_all_boss_schlafkutsche_phase2', enc: { boss: true } } }), 'ls_schlafkutsche');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: 0, fest: 'laternennacht' }), 'fest_laternennacht');
  assert.equal(pickTrack(z, { map: 'ashgrove', city: 'kettlegate', playTime: 0, fest: 'laternennacht' }), 'wet_cobblestone_streets', 'abseits der Festplätze die Stadt');
  assert.equal(pickTrack(z, { map: 'ohne_eigenes', city: 'kettlegate', playTime: 0, season: 'winter' }), 'kettlegate_tag_winter'); // Sebs Aufnahme (Wet Cobblestone Streets) läuft auf ihren fünf Karten auch im Winter
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: NIGHT, season: 'winter' }), 'kettlegate_nacht');
  for (const id of ['fest_salzsegen', 'fest_schichtwechsel', 'saison_herbst', 'saison_winter', 'saison_fruehling', 'saison_sommer']) assert.ok(tracks.has(id), id);
});

// --- Z/AY/CL: Ereignisstücke (Stinger und Lagen), die keine Karte und kein Kampf auslöst -------------------------
import { endingCue, arrivalCue, flagCue, combatCue, modeFor, wireMusicCues, ritualMusic, laternenFaktoren, ascendCue, registerSpuren } from '../src/core/musicCues.js';
import { MusicDirector } from '../src/core/MusicDirector.js';

test('Musik: Stinger schlägt alles außer dem Titel, Lagen schlagen die Karte', () => {
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: 0, stinger: 'fall_geloest' }), 'fall_geloest');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: 0, stinger: 'sieg', combat: { id: 'x', enc: {} } }), 'sieg');
  assert.equal(pickTrack(z, { title: true, stinger: 'sieg' }), 'foggy_midnight');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: 0, stinger: 'gibt_es_nicht' }), 'wet_cobblestone_streets');
  assert.equal(pickTrack(z, { map: 'ds_kalkmarkt', city: 'dunscar', playTime: 0, mode: 'horchen' }), 'ds_horchen');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: 0, mode: 'treffen' }), 'treffen');
  assert.equal(pickTrack(z, { map: 'wx_altstadt', city: 'wexmoor', playTime: 0, mode: 'streife' }), 'wexmoor_streife');
  assert.equal(pickTrack(z, { map: 'altmarkt', city: 'kettlegate', playTime: 0, mode: 'streife', combat: { id: 'x', enc: {} } }), 'kampf');
});

test('Musik: jedes Ereignisstück der Manifeste hat einen Auslöser', () => {
  const content = loadContent();
  const cues = new Set();
  for (const [id, e] of Object.entries(content.endings)) { const c = endingCue(id, e.honor ?? 0); if (c) cues.add(c); }
  for (const m of ['cw_gleisfuss', 'bh_kutschenhof', 'ds_endbahnhof', 'vm_zollhafen']) cues.add(arrivalCue(m, new Set()));
  for (const f of ['cwa_abgleich1_oeffentlich', 'bha_ventil_tee_offen', 'k6_szene_kielraum_gesehen', 'k6_szene_sieben_stuehle_gesehen']) cues.add(flagCue(f).cue);
  for (const seq of [2, 1]) cues.add(ascendCue({ seq }).cue);
  // DA: Prüfungen der Sequenz 2/1 über ritualMusic, Gezeitenwechsel über MusicDirector; eigen: Nebelseite/Nebelnacht über pickTrack
  for (const seq of [3, 2]) cues.add(ritualMusic({ hochStep: () => ({}), pathway: { seq } }));
  cues.add('vm_gezeitenwechsel'); cues.add('nebelseite'); cues.add('nebelnacht');
  cues.add(combatCue('won', { boss: true })); cues.add(combatCue('fled'));
  for (const m of [{ modal: 'signal' }, { auction: true }, { wanted: 1, police: true, outdoor: true }]) cues.add(modeFor(m));
  for (const s of ['herbst', 'winter', 'fruehling', 'sommer']) cues.add(`saison_${s}`);
  for (const f of ['laternennacht', 'salzsegen', 'schichtwechsel']) cues.add(`fest_${f}`);
  cues.add('ritual'); cues.add('fest_feuerwerk'); cues.add('feuerwerk'); cues.add('ls_ereignis'); cues.add('geistsicht'); cues.add('cw_wetherby'); cues.add('bh_greavesend'); cues.add('titel'); cues.add('kettlegate_winter_tag'); cues.add('bh_zustand_kalt'); cues.add('bh_zustand_warm'); // Verhöre über ihre Karten, Reiseereignis über den Dialog, Feuerwerk über die Festnacht
  // DS: Seq-4-Rituale (Laternennacht, Traumkampf, Schatten) über ritualMusic
  const rs = (kind, st, shadow = false) => ({ seq4Kind: () => kind, seq4: () => st, shadowActive: () => shadow });
  for (const [s, c] of [[rs('laterne', { siege: true }), null], [rs('faden', { dream: true }), 'hg_traumgeflecht'], [rs('schluessel', {}, true), null]]) cues.add(ritualMusic(s, c));
  const unused = Object.keys(z.ereignisse).filter((k) => !cues.has(k));
  assert.deepEqual(unused, []);
  for (const c of cues) assert.ok(z.ereignisse[c] || tracks.has(c), c);
  assert.equal(endingCue('k2_rein', 45), 'abspann_k2');
  assert.equal(endingCue('c3_holt', -12), 'ende_dunkel');
  assert.equal(endingCue('c4_early', 10), null);
  assert.equal(combatCue('won', {}), null);
  assert.equal(modeFor({ wanted: 1, police: true, outdoor: false }), null);
  assert.deepEqual(flagCue('cwa_abgleich2_done'), { clear: 'cw_abgleich' });
});

test('Musik: MusicDirector.cue legt ein Stück für begrenzte Zeit vor die Lage', () => {
  const d = new MusicDirector({ audio: null, base: './' });
  let t = 100;
  d.now = () => t;
  const played = [];
  d.synth = { zuordnung: z, tracks: new Map([...tracks].map((id) => [id, { duration: 10, score: { loop: false } }])), spiele: async (id) => { played.push(id); } };
  const ctx = { map: 'altmarkt', city: 'kettlegate', playTime: 0 };
  d.update(ctx);
  d.cue('sieg');
  d.update(ctx);
  t += 5; d.update(ctx);
  t += 7; d.update(ctx);
  assert.deepEqual(played, ['wet_cobblestone_streets', 'sieg', 'wet_cobblestone_streets']);
  d.cue('cw_abgleich', 60); d.update(ctx); d.clearCue('cw_abgleich'); d.update(ctx);
  assert.deepEqual(played.slice(3), ['cw_abgleich', 'wet_cobblestone_streets']);
  // wireMusicCues: Ende, Ankunft, Flag, Ritual, Jahreszeit
  const handlers = {}; const cues = [];
  const state = { on: (ev, fn) => { handlers[ev] = fn; }, season: () => 'herbst', content: { endings: { c1_good: { honor: 20 }, bha_wahl: { honor: 3 } } } };
  wireMusicCues(state, { cue: (id, s) => cues.push([id, s ?? null]), clearCue: (id) => cues.push(['clear', id]) });
  handlers.ending('c1_good'); handlers.ending('bha_wahl'); handlers.travel('cw_gleisfuss'); handlers.travel('cw_setzergasse');
  handlers.fact({ id: 'bha_ventil_tee_offen', status: true }); handlers.fact({ id: 'cwa_abgleich1_done', status: true });
  handlers.ritual({}); handlers.season({ season: 'herbst' }); handlers.season({ season: 'winter' });
  assert.deepEqual(cues, [['fall_geloest', null], ['bh_ende_wahl', null], ['cw_ankunft', 40], ['bh_leitungen', 45], ['clear', 'cw_abgleich'], ['ritual', 25], ['saison_winter', null]]);
});

test('DS: Ritualmusik – Laternennacht, Traum, Schattenseite und der Wächter; Echo bleibt still, Laternen dünnen die Spuren aus', () => {
  const rs = (kind, st, shadow = false) => ({ seq4Kind: () => kind, seq4: () => st, shadowActive: () => shadow });
  const ctx = { map: 'wx_vergessmoor', city: 'wexmoor', playTime: 0 };
  assert.equal(pickTrack(z, { ...ctx, ritual: ritualMusic(rs('laterne', { siege: true })) }), 's4r_laternennacht');
  assert.equal(pickTrack(z, { ...ctx, ritual: ritualMusic(rs('schluessel', { shadow: true }, true)) }), 's4r_schattenseite');
  assert.equal(pickTrack(z, { ...ctx, ritual: ritualMusic(rs('schluessel', { shadow: true }, true), 'moorleiche'), combat: { id: 'moorleiche', enc: {} } }), 's4r_schattenseite', 'Schattenkämpfe behalten die Schattenseite');
  assert.equal(pickTrack(z, { ...ctx, ritual: ritualMusic(rs('faden', { dream: true }), 'hg_traumgeflecht'), combat: { id: 'hg_traumgeflecht', enc: { boss: true } } }), 's4r_traum');
  for (const p of ['laterne', 'faden', 'maske', 'echo', 'kessel', 'eisen', 'schluessel', 'sq_waage', 'sq_moor', 'sq_uhr']) {
    assert.equal(pickTrack(z, { ...ctx, combat: { id: `hg_schwellenwaechter_${p}`, enc: { boss: true } } }), 's4r_waechter', p);
    assert.ok(content.encounters[`hg_schwellenwaechter_${p}`], p);
  }
  assert.equal(ritualMusic(rs('echo', { active: true })), null);
  assert.equal(ritualMusic(rs('faden', { dream: true })), null, 'außerhalb des Kampfes kein Traumstück');
  assert.equal(ritualMusic({ seq4Kind: () => null }), null);
  assert.deepEqual(laternenFaktoren(6, 6), { voll: 1, halb: 1, rest: 1, puls: 1 });
  assert.deepEqual(laternenFaktoren(3, 6), { voll: 0.5, halb: 0.25, rest: 0.5, puls: 1 });
  assert.deepEqual(laternenFaktoren(0, 6), { voll: 0, halb: 0, rest: 0, puls: 1 });
  const lanterns = JSON.parse(readFileSync(new URL('../public/audio/musik/s4r_laternennacht.json', import.meta.url), 'utf8'));
  for (const k of ['voll', 'halb', 'rest']) assert.ok(lanterns.spuren[k], k);
});

// --- DA + eigene Stücke: Varrowmouth, Himmelsstadt, Pfadviertel, Nebel, Wächter der Sequenzen 3 bis 1 -------------
test('DA: Varrowmouth spielt eigene Stücke je Gezeit, Kampf und Boss statt Kettlegate', () => {
  for (const [id, m] of Object.entries(content.maps)) {
    if (m.city !== 'varrowmouth' && m.city !== 'himmel') continue;
    for (const gezeit of ['ebbe', 'flut']) for (const playTime of [0, NIGHT]) {
      const t = pickTrack(z, { map: id, city: m.city, playTime, gezeit });
      assert.ok(!t.startsWith('kettlegate'), `${id}: ${t}`);
    }
  }
  const vm = { city: 'varrowmouth', playTime: 0 };
  assert.equal(pickTrack(z, { ...vm, map: 'vm_zollhafen', gezeit: 'ebbe' }), 'vm_zollhafen_ebbe');
  assert.equal(pickTrack(z, { ...vm, map: 'vm_zollhafen', gezeit: 'flut' }), 'vm_zollhafen_flut');
  assert.equal(pickTrack(z, { ...vm, map: 'vm_stegviertel', gezeit: 'flut' }), 'vm_stege_flut');
  assert.equal(pickTrack(z, { ...vm, map: 'vm_leuchtbank', gezeit: 'flut' }), 'vm_leuchtbank_flut');
  assert.equal(pickTrack(z, { ...vm, map: 'vm_oberstrasse', gezeit: 'flut', playTime: NIGHT }), 'vm_oberstrasse_nacht');
  assert.equal(pickTrack(z, { ...vm, map: 'vm_grenzzaun' }), 'hg_grenzbezirk');
  assert.equal(pickTrack(z, { ...vm, map: 'vm_stegviertel', combat: { id: 'vme_tauwerk', enc: { chapter: 7 } } }), 'vm_kampf');
  for (const [boss, t] of [['wrackmutter', 'vm_boss_wrackmutter'], ['leuchtfeuerwaechter', 'vm_boss_leuchtfeuer'], ['pegelherrin', 'vm_boss_pegelherrin_1'], ['pegelherrin_register', 'vm_boss_pegelherrin_2']]) {
    assert.ok(content.encounters[boss], boss);
    assert.equal(pickTrack(z, { ...vm, map: 'vm_wrackfeld', combat: { id: boss, enc: { boss: true } } }), t);
  }
  assert.equal(pickTrack(z, { map: 'hs_himmelsstadt', city: 'himmel', playTime: 0 }), 'hs_himmel');
  // Wächter der Rituale 3 bis 1 und die Gildenchefs der Pfadviertel, egal in welcher Stadt
  const cw = { map: 'cw_gleisfuss', city: 'calderwick', playTime: 0 };
  assert.equal(pickTrack(z, { ...cw, combat: { id: 'hg_grenzwaechter_eisen', enc: { boss: true } } }), 'hg_grenzwaechter');
  assert.equal(pickTrack(z, { ...cw, combat: { id: 'hg_engelswaechter_sq_uhr', enc: { boss: true } } }), 'hg_engelswaechter');
  assert.equal(pickTrack(z, { ...cw, combat: { id: 'hg_heiligenwaechter_faden', enc: { boss: true } } }), 's4r_waechter');
  assert.equal(pickTrack(z, { ...cw, map: 'o3_laterne', combat: { id: 'o3_laterne_tiefe', enc: { boss: true } } }), 'cw_pfadviertel_boss');
  assert.equal(pickTrack(z, { ...cw, map: 'o3_sq_moor' }), 'cw_pfadviertel');
});

test('eigen: Nebelseite und Nebelnacht; Gezeitenwechsel spielt die Überleitung', () => {
  const ns = Object.entries(content.maps).filter(([id]) => id.startsWith('ns_'));
  assert.ok(ns.length > 0);
  for (const [id, m] of ns) assert.equal(pickTrack(z, { map: id, city: m.city, playTime: 0 }), 'nebelseite', id);
  const kg = { map: 'altmarkt', city: 'kettlegate', playTime: NIGHT };
  assert.equal(pickTrack(z, { ...kg, nebel: true, outdoor: true }), 'nebelnacht');
  assert.equal(pickTrack(z, { ...kg, nebel: true, outdoor: false }), 'kettlegate_nacht', 'drinnen keine Nebelmusik');
  assert.equal(pickTrack(z, { ...kg, playTime: 0, nebel: true, outdoor: true }), 'wet_cobblestone_streets', 'nur nachts');
  assert.equal(pickTrack(z, { map: 'revier', city: 'kettlegate', playTime: NIGHT, nebel: true, outdoor: true }), 'the_typewriters_rhythm', 'eigene Ortsmusik bleibt');
  const d = new MusicDirector({ audio: null, base: './' });
  let t = 0; d.now = () => t;
  const played = [];
  d.synth = { zuordnung: z, tracks: new Map([...tracks].map((id) => [id, { duration: 12, score: { loop: false } }])), spiele: async (id) => { played.push(id); } };
  const ctx = { map: 'vm_zollhafen', city: 'varrowmouth', playTime: 0 };
  d.update({ ...ctx, gezeit: 'ebbe' }); d.update({ ...ctx, gezeit: 'flut' }); t += 13; d.update({ ...ctx, gezeit: 'flut' });
  assert.deepEqual(played, ['vm_zollhafen_ebbe', 'vm_gezeitenwechsel', 'vm_zollhafen_flut']);
});

test('DA: Enden, Aufstieg, Szenen und die Register-Spuren je Pfad', () => {
  assert.equal(endingCue('k6_ende_schliessen'), 'abspann_k6');
  assert.equal(endingCue('k6_ende_verbrennen'), 'finale_verzicht');
  for (const id of ['k6_ende_schliessen', 'k6_ende_uebergeben', 'k6_ende_verbrennen', 'k6_ende_teilen']) assert.ok(content.endings[id], id);
  assert.deepEqual(ascendCue({ seq: 2 }), { cue: 'hg_aufstieg_2', seconds: 20 });
  assert.equal(ascendCue({ seq: 4 }), null);
  assert.equal(arrivalCue('vm_zollhafen', new Set()), 'vm_ankunft');
  assert.equal(ritualMusic({ hochStep: () => ({}), pathway: { seq: 2 } }), 'hoch_1');
  assert.equal(ritualMusic({ hochStep: () => ({}), pathway: { seq: 2 } }, 'hg_engelswaechter_eisen'), null, 'Kämpfe behalten ihre Musik');
  assert.equal(ritualMusic({ hochStep: () => ({}), pathway: { seq: 4 }, seq4Kind: () => null }), null, 'Seq 3 ohne eigenes Ritualstück');
  assert.equal(pickTrack(z, { map: 'cw_gleisfuss', city: 'calderwick', playTime: 0, ritual: 'hoch_1' }), 'finale_register');
  assert.deepEqual(registerSpuren('sq_uhr'), { licht: 0, faden: 0, stein: 0, takt: 1, pegel: 1 });
  const reg = JSON.parse(readFileSync(new URL('../public/audio/musik/finale_register.json', import.meta.url), 'utf8'));
  for (const k of ['licht', 'faden', 'stein', 'takt', 'pegel']) assert.ok(reg.spuren[k], k);
});

test('Titelstück „Foggy Midnight“: MP3 im Basis-Manifest, klein genug fürs Handy, läuft über den Musikbus', () => {
  const m = JSON.parse(readFileSync(new URL('../public/audio/manifest-musik-basis.json', import.meta.url), 'utf8'));
  const t = m.tracks.foggy_midnight;
  assert.equal(t.datei, true);
  assert.equal(m.zuordnung.titel, 'foggy_midnight');
  assert.equal(m.zuordnung.ereignisse.titel, 'foggy_midnight');
  const groesse = statSync(new URL(`../public/audio/musik/${t.file}`, import.meta.url)).size;
  assert.ok(groesse < 3_000_000, `MP3 ${groesse} Bytes`);
  const synth = readFileSync(new URL('../src/core/MusicSynth.js', import.meta.url), 'utf8');
  assert.match(synth, /createMediaElementSource/); // Lautstärke über den Bus, nicht element.volume (iOS)
  assert.match(readFileSync(new URL('../src/core/MusicDirector.js', import.meta.url), 'utf8'), /synth\.entsperren\(\)/); // Autoplay: Freischaltung in der ersten Geste
});

test('Aufnahmen: jede MP3 der Manifeste liegt vor, bleibt unter 3 MB und ist einem Ort oder dem Titel zugeordnet', () => {
  const benutzt = JSON.stringify(manifests.map((m) => m.zuordnung));
  let n = 0;
  for (const m of manifests) for (const [id, t] of Object.entries(m.tracks)) {
    if (!t.datei) continue;
    n += 1;
    assert.match(t.file, /\.mp3$/, id);
    assert.ok(statSync(new URL(`../public/audio/musik/${t.file}`, import.meta.url)).size < 3_000_000, `${id} über 3 MB`);
    assert.ok(t.volume > 0.05 && t.volume < 0.3, `${id}: Pegel an die Notenmusik angleichen`);
    assert.ok(benutzt.includes(`"${id}"`), `${id} ist nirgends zugeordnet`);
  }
  assert.ok(n >= 5);
  // Aufnahmen haben kein Taktraster: keine adaptiven Schichten darüber
  assert.match(readFileSync(new URL('../src/core/MusicDirector.js', import.meta.url), 'utf8'), /!main\.data\.score\.datei/);
});
