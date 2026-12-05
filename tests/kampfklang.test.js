// Kampfklang (sfx7, 29.11.): Pfadklänge, unterscheidbare Abwehr, gestufte Warnklänge, Varianten, Musik weicht zurück. Nur Klang, keine Mechanik.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { pfadSkillKlaenge, trefferKlang, warnKlang, gegnerPfadKlang, combatSound, PFAD_KLANG_PFADE, WARN_DUCKEN } from '../src/core/sounds.js';
import { KLANG_HINWEISE } from '../src/core/KlangHinweise.js';
import { Audio } from '../src/core/Audio.js';
import { MusicDirector } from '../src/core/MusicDirector.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const sfx7 = JSON.parse(read('public/audio/manifest-sfx7.json'));
const alle = Object.assign({}, ...['sfx', 'sfx2', 'sfx3', 'sfx4', 'sfx5', 'sfx6', 'sfx7'].map((k) => JSON.parse(read(`public/audio/manifest-${k}.json`)).sounds));
const liegtVor = (id) => {
  const s = alle[id];
  if (!s) return false;
  const files = s.variants > 1 ? Array.from({ length: s.variants }, (_, i) => `${id}_${i + 1}`) : [id];
  return files.every((f) => ['ogg', 'mp3'].every((ext) => existsSync(new URL(`../public/audio/sfx/${f}.${ext}`, import.meta.url))));
};
const ids = (list) => list.map((x) => (Array.isArray(x) ? x[0] : x));

test('sfx7: jede Id hat alle Varianten als ogg und mp3 und wird in main.js geladen', () => {
  for (const id of Object.keys(sfx7.sounds)) assert.ok(liegtVor(id), id);
  assert.match(read('src/main.js'), /'sfx7'/);
});

test('jeder Pfad hat eigene Klänge für Treffer und Wirkung, alle verschieden', () => {
  const gesehen = new Set();
  for (const pfad of PFAD_KLANG_PFADE) {
    const schlag = pfadSkillKlaenge({ pathway: pfad, hits: 2 }, pfad);
    const wirken = pfadSkillKlaenge({ pathway: pfad, hits: 0, guard: 10 }, pfad);
    assert.equal(schlag[0], `pf_${pfad}_schlag`);
    assert.equal(wirken[0], `pf_${pfad}_wirken`);
    for (const id of [...ids(schlag), ...ids(wirken)]) assert.ok(liegtVor(id), id);
    assert.ok(!gesehen.has(schlag[0]) && !gesehen.has(wirken[0]));
    gesehen.add(schlag[0]); gesehen.add(wirken[0]);
    assert.ok((alle[schlag[0]].variants ?? 1) >= 3, `${pfad}: Varianten gegen Monotonie`);
  }
  // Fläche, Feuer und Schwächung kommen als Zusatz dazu; Grundangriffe ohne Pfad behalten den alten Klang
  assert.deepEqual(ids(pfadSkillKlaenge({ pathway: 'laterne', hits: 1, burn: 3 }, 'laterne', { aoe: true })), ['pf_laterne_schlag', 'kf_flaeche', 'feuer']);
  assert.deepEqual(ids(pfadSkillKlaenge({ pathway: 'echo', hits: 1, stun: 1 }, 'echo')), ['pf_echo_schlag', 'debuff']);
  assert.deepEqual(pfadSkillKlaenge({ hits: 1 }, 'eisen'), []);
  assert.deepEqual(pfadSkillKlaenge({ hits: 1, holy: true }, 'eisen'), ['licht_angriff']);
});

test('Treffer, Klinge, Kritisch, Abfangen, Parade, Ausweichen und Verfehlen klingen je verschieden', () => {
  const arten = ['blunt', 'slash', 'critical', 'block', 'parry', 'dodge', 'miss'].map((k) => trefferKlang(k));
  assert.equal(new Set(arten).size, arten.length);
  for (const id of arten) assert.ok(liegtVor(id), id);
  assert.equal(trefferKlang('blunt', { who: 'player' }), 'kf_spieler');
  assert.equal(trefferKlang('blunt', { who: 'player', schwer: true }), 'kf_spieler_schwer');
  assert.equal(trefferKlang('blunt', { who: 'player', schatten: true }), 'schatten_treffer');
  assert.equal(trefferKlang('critical', { gegenschlag: true }), 'kf_gegenschlag');
  assert.equal(trefferKlang('parry', { uebung: true }), 'parade'); // Holts Übungskampf: leichtere Klänge aus Paket Y
  assert.equal(trefferKlang('blunt', { who: 'player', uebung: true }), 'treffer_spieler');
  for (const k of ['heal', 'item', 'nerves']) assert.ok(liegtVor(trefferKlang(k)), k);
});

test('Warnklänge nach Gefahr gestuft, Boss und Aufladeschlag hörbar anders, mit Untertitel', () => {
  assert.equal(warnKlang({}), 'kf_warn');
  assert.equal(warnKlang({}, { elite: true }), 'kf_warn_elite');
  assert.equal(warnKlang({}, { boss: true }), 'kf_warn_boss');
  assert.equal(warnKlang({ chargeStart: true }, { boss: true }), 'kf_warn_aufladen');
  assert.equal(warnKlang({ sweep: true }, { boss: true }), 'kf_warn_flaeche');
  assert.equal(warnKlang({ unparryable: true, sweep: true }), 'kf_warn_unparierbar');
  assert.equal(warnKlang({ charged: true, unparryable: true }), 'kf_warn_wucht');
  assert.equal(combatSound('telegraph'), 'ausholen'); // ohne Angaben wie früher
  assert.equal(combatSound('telegraph', { atk: {}, boss: true }), 'kf_warn_boss');
  const en = JSON.parse(read('src/i18n/en/klanghinweise.json'));
  for (const id of ['kf_warn', 'kf_warn_elite', 'kf_warn_boss', 'kf_warn_aufladen', 'kf_warn_wucht', 'kf_warn_flaeche', 'kf_warn_unparierbar']) {
    assert.ok(liegtVor(id), id);
    assert.ok(KLANG_HINWEISE[id] && en[KLANG_HINWEISE[id]], `Untertitel ${id}`);
  }
  for (const id of Object.keys(WARN_DUCKEN)) assert.ok(id.startsWith('kf_warn_') && liegtVor(id), id);
});

test('Pfadfähigkeit eines Gegners klingt nach seinem Pfad', () => {
  assert.equal(gegnerPfadKlang({ pfad: true, action: 'taunt' }, 'maske'), 'pf_maske_schlag');
  assert.equal(gegnerPfadKlang({ pfad: true, action: 'guard' }, 'eisen'), 'pf_eisen_wirken');
  assert.equal(gegnerPfadKlang({ pfad: false, action: 'guard' }, 'eisen'), null);
  assert.equal(gegnerPfadKlang({ pfad: true, action: 'guard' }, null), null);
});

test('Audio: nie zweimal hintereinander dieselbe Variante, Lautstärke über den Effekte-Regler', () => {
  const audio = new Audio({ random: () => 0, kinds: [] }); // Zufall immer 0 → ohne Sperre stets Variante 1
  const played = [];
  const sound = { volume: 1, setVolume(v) { this.volume = v; }, setMute() {}, once() {}, play() { return true; }, destroy() {} };
  audio.manager = { add: (key) => { played.push(key); return { ...sound }; }, off() {} };
  audio.scene = { cache: { audio: { exists: () => true } } };
  audio.unlocked = true;
  audio.entries.sfx.set('kf_stumpf', { volume: 0.5, variants: 3 });
  for (let i = 0; i < 4; i++) audio.play('kf_stumpf');
  for (let i = 1; i < played.length; i++) assert.notEqual(played[i], played[i - 1]);
  audio.setVolumes({ master: 1, effekte: 0 });
  const s = audio.play('kf_stumpf');
  assert.equal(s.volume, 0);
  audio.destroy();
});

test('Musik weicht bei Warnklängen zurück, nur so weit der Regler „Dynamische Musik“ es erlaubt', () => {
  const calls = [];
  const dir = new MusicDirector({ audio: { levels: { master: 1, musik: 1, schichten: 0.5 } }, base: '/' });
  dir.synth = { ducke: (t, d) => calls.push([t, d]) };
  assert.equal(dir.ducken(0.4, 0.8), 0.2);
  assert.deepEqual(calls, [[0.2, 0.8]]);
  dir.audio.levels.schichten = 0;
  assert.equal(dir.ducken(0.4, 0.8), 0);
  assert.equal(calls.length, 1);
});
