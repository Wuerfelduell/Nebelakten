// Alte Spielstände (tests/fixtures/alte_spielstaende): mit dem Code älterer Commits erzeugt (12.11. bis 29.11., vor Nebenaufgaben,
// Gegner-lernen, Engel-Eigenheit, Erfolgen, Lazy-Loading). Sie müssen im aktuellen Spiel laden, nichts verlieren und weiterspielbar sein.
// Neue Fixtures: tools/spielstaende/fixture.mjs mit einem Worktree des Commits (Anleitung dort), Ergebnis
// { commit, datum, staende: { name: stand } } hier ablegen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GameState, SAVE_REV, SAVE_VERSION } from '../src/core/GameState.js';
import { ladeKapitel } from '../src/ui/Ladebildschirm.js';
import { loadContent, talk, use } from './helpers.js';
import { durchspiel as k456 } from '../tools/k456/durchspiel.mjs';
import { durchspiel as vm } from '../tools/vm/durchspiel.mjs';

const content = loadContent();
const DIR = new URL('./fixtures/alte_spielstaende/', import.meta.url);
const FIXTURES = readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, DIR), 'utf8')));
const alle = FIXTURES.flatMap((fx) => Object.entries(fx.staende).map(([name, data]) => ({ tag: `${fx.datum} ${name}`, name, data })));
const stand = (datum, name) => structuredClone(FIXTURES.find((fx) => fx.datum === datum).staende[name]);
const laden = (data) => { const s = new GameState(content); assert.equal(s.load(structuredClone(data)), true); return s; };

/** Flags, die load() absichtlich umbaut: Ortsmarke (hg_in_<stadt>), Jahreszeit, und die alte Calderwick-Akte (wird Nebenakte). */
const UMGEBAUT = /^(hg_in_|fs_saison_stand_|cwa_ankunft_sicher$|cwa_akt\d_done$)/;
const items = (inv) => Object.entries(inv ?? {}).filter(([i, n]) => n > 0 && content.items[i]);

test('Alte Spielstände: genug Fixtures aus mehreren Versionen, Kapiteln und Koop', () => {
  assert.ok(FIXTURES.length >= 4, 'mindestens vier Versionen');
  assert.ok(alle.length >= 50, `${alle.length} Stände`);
  assert.ok(alle.some((x) => x.data.p2), 'Koop-Stände dabei');
  for (const f of ['k2_arrived', 'k3_arrived', 'k4_arrived', 'kapitel4_done', 'kapitel5_done', 'k6_arrived']) assert.ok(alle.some((x) => x.data.flags.includes(f)), f);
  assert.ok(alle.filter((x) => x.data.rev === undefined).length >= 50, 'Stände von vor dem Revisionsfeld');
  // Stände vom 29.11. aus den Fassungen vor Schwierigkeit (#708), vor Autospeichern (#731) und vor Chronik/Galerie (#748/#749),
  // erzeugt mit tools/spielstaende/fixture.mjs: jede neue Funktion fehlt in den älteren
  const heute = FIXTURES.filter((fx) => /^2026-11-29-/.test(fx.datum));
  assert.ok(heute.length >= 3, 'Fassungen vom 29.11.');
  assert.ok(heute.some((fx) => Object.values(fx.staende).every((d) => d.schwierigkeit === undefined)), 'Stand ohne Schwierigkeit');
  assert.ok(heute.some((fx) => Object.values(fx.staende).some((d) => Object.keys(d.kartennotizen ?? {}).length)), 'Stand mit Kartenmarkierungen');
});

for (const { tag, data } of alle) {
  test(`Alter Spielstand lädt ohne Verlust: ${tag}`, () => {
    const s = laden(data);
    const neu = s.serialize(s.position);
    assert.equal(neu.v, SAVE_VERSION);
    assert.equal(neu.rev, SAVE_REV);
    // Ort und Stelle bleiben (außer bei den bekannten Umzügen: kein Zurück nach Kettlegate, Briarholt warm/kalt)
    if (content.maps[data.map] && !(data.flags.includes('k2_arrived') && content.maps[data.map].city === 'kettlegate')) {
      assert.equal(neu.map.replace(/__warm$/, ''), data.map.replace(/__warm$/, ''));
      assert.deepEqual(neu.position, data.position);
    }
    // Fortschritt: keine Flags, Hinweise, Schlüsse, Aufträge oder Enden gehen verloren
    const flags = new Set(neu.flags);
    assert.deepEqual(data.flags.filter((f) => !flags.has(f) && !UMGEBAUT.test(f)), []);
    for (const c of data.clues) if (content.clues[c]) assert.ok(neu.clues.includes(c), `Hinweis ${c}`);
    for (const c of data.conclusions) if (content.deductions.some((d) => d.id === c)) assert.ok(neu.conclusions.includes(c), `Schluss ${c}`);
    for (const [q, st] of Object.entries(data.quests)) if (content.quests[q] && !q.startsWith('cwa_')) assert.equal(neu.quests[q], st, `Auftrag ${q}`);
    assert.deepEqual(neu.endings, { ...neu.endings, ...data.endings });
    // Besitz: Geld, Gegenstände, Lager, Pfad und Sequenz (für beide Spieler)
    assert.ok((neu.money ?? 0) >= (data.money ?? 0), `Geld ${data.money} → ${neu.money}`);
    for (const [i, n] of items(data.inventory)) assert.ok((neu.inventory[i] ?? 0) >= n, `Inventar ${i}`);
    for (const [i, n] of items(data.storage)) assert.ok((neu.storage[i] ?? 0) >= n, `Lager ${i}`);
    if (data.pathway?.id) assert.deepEqual([neu.pathway.id, neu.pathway.seq], [data.pathway.id, data.pathway.seq]);
    assert.equal(!!neu.p2, !!data.p2, 'Spieler 2');
    if (data.p2) {
      if (data.p2.pathway?.id) assert.deepEqual([neu.p2.pathway.id, neu.p2.pathway.seq], [data.p2.pathway.id, data.p2.pathway.seq]);
      for (const [i, n] of items(data.p2.inventory)) assert.ok((neu.p2.inventory?.[i] ?? 0) >= n, `P2-Inventar ${i}`);
    }
    // Ein zweites Laden ändert nichts mehr (Migrationen laufen genau einmal)
    const nochmal = laden(neu).serialize(s.position);
    assert.deepEqual(nochmal, neu);
  });
}

test('Alter Stand ohne die neuen Felder: Erfolge, Gegner-Gewöhnung und Nebenaufgaben starten leer, das Spiel läuft', () => {
  const alt = stand('2026-11-12', 'k1_fall1_koop');
  for (const feld of ['erfolge', 'schwierigkeit', 'kartennotizen', 'playerNames']) assert.ok(!Object.hasOwn(alt, feld), feld);
  const s = laden(alt);
  assert.equal(s.grad(), 'normal');
  assert.deepEqual(s.kartennotizen, {});
  assert.deepEqual(s.playerNames, ['', '']);
  assert.deepEqual(s.erfolgeSlot, []);
  s.checkErfolge({ silent: true });
  assert.ok(Array.isArray(s.erfolgeImSlot()));
  assert.equal(s.bestiarRuf('ash_warden'), null);
  assert.ok(s.hasP2());
});

const kapitelstaende = ['k1_fall1', 'k2_wexmoor', 'k3_dunscar', 'k4_calderwick_koop', 'k5_briarholt_bot', 'k6_bot', 'k7_varrowmouth'];

for (const [index, name] of kapitelstaende.entries()) {
  const kapitel = index + 1;
  test(`K${kapitel}: aktueller Spielstand bleibt beim Speichern und Laden als JSON gleich`, () => {
    const s = laden(stand('2026-11-29', name));
    assert.equal(ladeKapitel(s.flags), kapitel);
    s.pathway ??= { id: 'laterne', seq: 9, digestion: 0 };
    s.setUnruhe(20);
    const neu = laden(JSON.parse(JSON.stringify(s.serialize(s.position))));
    assert.equal(ladeKapitel(neu.flags), kapitel);
    assert.equal(neu.map, s.map);
    assert.equal(neu.pathway?.id, s.pathway.id);
    assert.equal(neu.pathway?.seq, s.pathway.seq);
    assert.deepEqual(neu.inventory, s.inventory);
    assert.deepEqual(neu.quests, s.quests);
    assert.equal(neu.money, s.money);
    assert.equal(neu.unruhe, s.unruhe);
  });
}

test('Unruhe mit Nachkommastelle bleibt beim Speichern und Laden exakt erhalten', () => {
  const s = laden(stand('2026-11-29', 'k5_briarholt_bot'));
  s.unruhe = 12.5;
  const neu = laden(JSON.parse(JSON.stringify(s.serialize(s.position))));
  assert.equal(neu.unruhe, s.unruhe);
});

test('Koop: Speichern während Spieler 2 handelt erhält beide Figuren samt eigenem Inventar', () => {
  const s = laden(stand('2026-11-29', 'k3_seq5_probe_koop'));
  s.setPlayerName(2, 'Ada');
  s.withPlayer(2, () => { s.addItem('verband', 3); s.setUnruhe(37); s.hp = 17; });
  const figur = (state, n) => state.withPlayer(n, () => ({
    pfad: state.pathway.id, sequenz: state.pathway.seq, inventar: { ...state.inventory },
    leben: state.hp, unruhe: state.unruhe,
  }));
  const vorher = [figur(s, 1), figur(s, 2)];
  const text = s.withPlayer(2, () => JSON.stringify(s.serialize(s.position)));
  const neu = laden(JSON.parse(text));
  assert.ok(neu.hasP2());
  assert.equal(neu.playerNames[1], 'Ada');
  assert.deepEqual([figur(neu, 1), figur(neu, 2)], vorher);
});

test('Kapitel 2 aus altem Stand weiterspielen: Akt II bis zum Lichtamt-Auftrag', () => {
  for (const datum of ['2026-11-12', '2026-11-29']) {
    const s = laden(stand(datum, 'k2_akt1'));
    s.money = Math.max(s.money, 100);
    talk(s, 'pedell', ['Robe']); talk(s, 'kleiderhaken', ['Akademie-Robe']);
    use(s, 'wx_oberstadt', 'akademie'); use(s, 'wx_akademie', 'drin'); s.flags.add('k2_in_akademie');
    use(s, 'wx_akademie', 'archiv'); use(s, 'wx_akademie', 'zimmer'); talk(s, 'wyle', [{ next: 'starling' }]); talk(s, 'wyle', ['Kontakt']);
    s.combine('wx_starling_student', 'wx_letters_L'); use(s, 'wx_salzmarkt', 'bote'); talk(s, 'pedell', ['wirklich tot']);
    talk(s, 'zunder', ['Oberstadt']); talk(s, 'hesper', ['Linsen']); s.combine('wx_lucent', 'wx_lights');
    talk(s, 'wyle', ['Brandt']); use(s, 'wx_bojenhafen', 'pegel'); s.combine('wx_sinking', 'wx_lights'); talk(s, 'zunder', ['Mr. Lucent']);
    assert.equal(s.quests.k2_akt3, 'active', datum);
  }
});

test('Kapitel 1 vorbei, Kapitel 2/3 begonnen: der Wegweiser hat ein Ziel', async () => {
  const { aktuellesZiel } = await import('../src/core/Guide.js');
  for (const name of ['k2_ende_rein', 'k3_dunscar', 'k4_dunscar_endbahnhof']) {
    const s = laden(stand('2026-11-17', name));
    assert.ok(aktuellesZiel(s), name);
  }
});

function ruesten(s, waffe, seq) {
  const arm = () => {
    if (!s.itemCount(waffe)) s.addItem(waffe);
    s.equip(waffe); s.addItem('verband', 8); s.addItem('tonikum', 8);
    if (seq && s.pathway) s.pathway.seq = seq;
    s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
  };
  arm();
  if (s.hasP2()) s.withPlayer(2, arm, { quiet: true });
  return s;
}

test('Calderwick-Koop vom 17.11. bis zum Thron weiterspielbar (Kapitel 4–6, keine Sackgasse)', () => {
  const s = ruesten(laden(stand('2026-11-17', 'k4_calderwick_koop')), 'vi_waffe_bleihammer');
  const r = k456({ start: s, koop: true });
  assert.deepEqual(r.fehler, []);
  assert.deepEqual(r.haengend, []);
  assert.deepEqual(r.erreicht, ['K4', 'K5', 'K5-Nachspiel', 'K6']);
});

test('Briarholt-Stand vom 29.11. (vor den letzten Umbauten) bis zum Thron weiterspielbar', () => {
  const s = ruesten(laden(stand('2026-11-29', 'k5_briarholt_bot')), 'vi_waffe_bleihammer');
  const r = k456({ start: s });
  assert.deepEqual(r.fehler, []);
  assert.deepEqual(r.erreicht, ['K4', 'K5', 'K5-Nachspiel', 'K6']);
});

test('Varrowmouth-Stand vom 27.11. bis zu einem Ende weiterspielbar', () => {
  const s = ruesten(laden(stand('2026-11-27', 'k7_varrowmouth')), 'cwz_gleishammer', 2);
  const r = vm({ start: s });
  assert.deepEqual(r.fehler, []);
  assert.ok(r.erreicht, 'Ende erreicht');
});
