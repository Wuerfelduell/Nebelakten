import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { ERFOLGE_KEY, loadProfile, resetErfolgeProfile, setErfolgBackend } from '../src/core/Erfolge.js';
import { ERFOLGE, steamTabelle } from '../src/data/erfolge.js';
import { AUFGABEN } from '../src/data/nebenaufgaben.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const def = (id) => content.erfolge.list.find((d) => d.id === id);
const fresh = () => { const s = new GameState(content); s.checkErfolge(); return s; };
beforeEach(() => resetErfolgeProfile());
afterEach(() => setErfolgBackend(null));

// Nur tatsächliche Effekt-Produzenten untersuchen, keine requires_flags oder Erfolgsdefinitionen.
const effects = [];
function walk(value, path) {
  if (!value || typeof value !== 'object') return;
  if (value.sets_flags) effects.push({ value, path });
  for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
}
for (const k of ['endings', 'dialogues', 'encounters', 'maps', 'quests']) walk(content[k], k);

for (const d of content.erfolge.list.filter((e) => e.flags)) {
  test(`${d.id}: echte Flag-Quelle, alle Bedingungen nötig, einmalig und speicherbar`, () => {
    const s = fresh();
    const seen = [];
    s.on('erfolg', (e) => seen.push(e.id));
    for (const f of d.flags) {
      assert.ok(effects.some((e) => e.value.sets_flags.includes(f)), `${d.id}: kein Effekt setzt ${f}`);
      assert.equal(s.erfolgErfuellt(d), false, `vor ${f}`);
      s.applyEffects({ sets_flags: [f] });
    }
    s.checkErfolge(); s.checkErfolge();
    assert.equal(seen.filter((id) => id === d.id).length, 1);
    const loaded = new GameState(content);
    assert.ok(loaded.load(JSON.parse(JSON.stringify(s.serialize(null)))));
    loaded.checkErfolge();
    assert.ok(loaded.erfolgImSlot(d.id));
    assert.equal(loaded.erfolgeImSlot().filter((id) => id === d.id).length, 1);
  });
}

for (const seq of [8, 7, 6, 5, 4, 3, 2, 1]) {
  test(`erf_sequenz_${seq}: gültige Stufe, Grenze und aktiver Koop-Spieler`, () => {
    const s = fresh(), d = def(`erf_sequenz_${seq}`);
    assert.ok(s.seqDef('laterne', seq));
    s.pathway = { id: 'laterne', seq: seq + 1, digestion: 0 };
    assert.equal(s.erfolgErfuellt(d), false);
    s.addP2();
    s.p2.pathway = { id: 'eisen', seq, digestion: 0 };
    s.removeP2();
    assert.equal(s.erfolgErfuellt(d), false);
    s.addP2(); s.checkErfolge();
    assert.ok(s.erfolgImSlot(d.id));
    const loaded = new GameState(content);
    loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
    assert.ok(loaded.erfolgErfuellt(d) && loaded.erfolgImSlot(d.id));
  });
}

for (const [city, id] of Object.entries({ kg: 'kettlegate', wx: 'wexmoor', ds: 'dunscar', bh: 'briarholt' })) {
  test(`erf_nba_${id}: vier vorhandene Aufgaben, Abschluss über die Spieleffekte`, () => {
    const s = fresh(), d = def(`erf_nba_${id}`);
    const tasks = AUFGABEN.filter((a) => a.stadt === city && !a.wege);
    assert.equal(tasks.length, 4);
    for (const a of tasks) {
      assert.equal(s.erfolgErfuellt(d), false);
      assert.ok(content.maps[a.karte] && content.quests[`nba_${a.id}`]);
      if (a.ziel) s.applyEffects(content.encounters[`nba_${a.id}_${city === 'ds' ? 'elite' : 'ziel'}`].on_win);
      for (const [item, n] of Object.entries(a.liefern?.items ?? {})) {
        assert.ok(content.items[item]); s.addItem(item, n);
      }
      a.seiten?.forEach((_, i) => s.flags.add(`nba_${a.id}_seite_${i + 1}`));
      if (a.kampfDirekt) s.applyEffects(content.encounters[`nba_${a.id}_elite`].on_win);
      else s.applyEffects(content.dialogues[`nba_${a.id}`].nodes.ab);
    }
    s.checkErfolge();
    assert.ok(s.erfolgImSlot(d.id));
    const loaded = new GameState(content);
    loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
    assert.equal(loaded.erfolgWert(d), 4);
  });
}

test('Heimkehr: Kettlegate ohne city, erst ab Seq 3 und nach Calderwick; gespeicherter Erfolg bleibt', () => {
  const s = fresh(), d = def('erf_heimkehr');
  s.map = 'nordtor';
  assert.equal(content.maps.nordtor.city, undefined);
  s.pathway = { id: 'laterne', seq: 3, digestion: 0 };
  assert.equal(s.erfolgErfuellt(d), false);
  s.flags.add('k4_arrived'); s.pathway.seq = 4;
  assert.equal(s.erfolgErfuellt(d), false);
  s.pathway.seq = 3; s.map = 'wx_bahnhof';
  assert.equal(s.erfolgErfuellt(d), false);
  s.map = 'nicht_vorhanden';
  assert.equal(s.erfolgErfuellt(d), false);
  s.map = 'nordtor'; s.checkErfolge();
  assert.ok(s.erfolgImSlot(d.id));
  s.map = 'wx_bahnhof';
  const save = JSON.parse(JSON.stringify(s.serialize(null)));
  resetErfolgeProfile();
  const loaded = new GameState(content), calls = [], notices = [];
  loaded.on('erfolg', (e) => notices.push(e.id));
  setErfolgBackend({ unlock: (api) => calls.push(api) }, content.erfolge.list);
  loaded.load(save); loaded.checkErfolge(); loaded.checkErfolge();
  assert.ok(loaded.erfolgFrei(d.id));
  assert.deepEqual(notices, []);
  assert.equal(calls.filter((api) => api === d.steam).length, 1);
});

for (const [chapter, endId, id] of [[1, 'c9_good', 'erf_koop_kapitel_1'], [5, 'bha_wahl', 'erf_koop_kapitel_5'], [7, 'k6_ende_schliessen', 'erf_koop_varrowmouth']]) {
  test(`${id}: Teilnahme beim Abschluss, kein späterer Beitritt oder doppelter Abschluss`, () => {
    const solo = fresh();
    solo.setEnding(endId); solo.addP2(); solo.checkErfolge();
    assert.equal(solo.erfolgImSlot(id), false);
    solo.setEnding(endId); solo.checkErfolge();
    assert.equal(solo.erfolgImSlot(id), false);
    const s = fresh();
    s.addP2(); s.setEnding(endId); s.setEnding(endId); s.removeP2();
    assert.equal(s.erfolgZaehler[`koop_kapitel_${chapter}`], 1);
    // Speichern vor dem nächsten 1,5-s-Prüflauf, nach dem Ausstieg von P2.
    const loaded = new GameState(content);
    loaded.load(JSON.parse(JSON.stringify(s.serialize(null)))); loaded.checkErfolge();
    assert.ok(loaded.erfolgImSlot(id));
    // Alte Stände ohne Teilnahme-Merker: bereits freigeschaltete Erfolge bleiben erhalten.
    const old = loaded.serialize(null); delete old.erfolgZaehler;
    resetErfolgeProfile();
    const legacy = new GameState(content); legacy.load(old); legacy.checkErfolge();
    assert.ok(legacy.erfolgFrei(id));
  });
}

for (const caseId of ['case_09', 'kapitel2', 'k3_nachtzug', 'kapitel5', 'kapitel6']) {
  test(`Vier Ausfertigungen: alle vier Enden von ${caseId}, über Laden und getrennte Spielstände`, () => {
    // Varrowmouth hat seit dem Umbau mehr als vier Enden (alte bleiben für alte Spielstände); vier genügen
    const endings = Object.entries(content.endings).filter(([, e]) => e.case === caseId).slice(0, 4);
    assert.equal(endings.length, 4);
    let last;
    for (const [i, [id]] of endings.entries()) {
      const s = fresh(); s.setEnding(id);
      const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
      loaded.checkErfolge(); loaded.checkErfolge();
      assert.equal(loaded.erfolgWert(def('erf_vier_enden')), i + 1);
      assert.equal(loaded.erfolgFrei('erf_vier_enden'), i === 3);
      last = loaded;
    }
    assert.ok(last.erfolgImSlot('erf_vier_enden'));
  });
}

test('Vier Ausfertigungen: Nebenfälle und unbekannte Enden zählen nicht als Kapitel', () => {
  const s = fresh();
  for (const id of ['c2_good', 'c4_good', 'k2a_tinte_ende_offen', 'k2a_hafenrecht_ende_namen']) { s.setEnding(id); s.checkErfolge(); }
  s.endings.fremd = 'k2_nicht_vorhanden'; s.checkErfolge();
  assert.equal(s.erfolgWert(def('erf_vier_enden')), 0);
});

test('Profil: unvollständiges altes Profil normalisieren, gültige Einträge behalten, Steam ohne Duplikate', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map([[ERFOLGE_KEY, JSON.stringify({ ids: ['erf_fall_1', 'erf_fall_1', null], neu: null, pfade: null, endings: { k2: null, k6: ['k6_ende_teilen', 'k6_ende_teilen'] }, seqMin: null })]]);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k),
  } });
  try {
    assert.deepEqual(loadProfile(), { ids: ['erf_fall_1'], neu: [], pfade: [], endings: { k2: [], k6: ['k6_ende_teilen'] }, seqMin: 10 });
    const got = [];
    setErfolgBackend({ sync: (apis) => got.push(...apis) }, content.erfolge.list);
    assert.deepEqual(got, ['ACH_FALL_1']);
    const s = fresh(); s.pathway = { id: 'laterne', seq: 8, digestion: 0 }; s.checkErfolge();
    assert.ok(loadProfile().ids.includes('erf_sequenz_8'));
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous); else delete globalThis.localStorage;
  }
});

test('Kampfzähler: echte Siege, keine Übung/Niederlage/Flucht, Nebelnacht und Laden am Schwellwert', () => {
  const s = fresh();
  const ordinary = Object.keys(content.encounters).find((id) => !content.encounters[id].practice && !content.encounters[id].on_win && !content.encounters[id].first_win);
  const practice = Object.keys(content.encounters).find((id) => content.encounters[id].practice);
  const finish = (id, outcome) => { const c = new Combat(s, id); c.outcome = outcome; c.finish({ noLoot: true }); };
  s.erfolgZaehler = { kaempfe: 98, nebel: 3 };
  finish(practice, 'won'); finish(ordinary, 'lost'); finish(ordinary, 'fled');
  assert.deepEqual(s.erfolgZaehler, { kaempfe: 98, nebel: 3 });
  s.flags.add('nebelnacht'); finish(ordinary, 'won'); s.checkErfolge();
  assert.ok(!s.erfolgImSlot('erf_hundert_kaempfe') && !s.erfolgImSlot('erf_nebelnacht'));
  const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
  loaded.flags.add('nebelnacht');
  const c = new Combat(loaded, ordinary); c.outcome = 'won'; c.finish({ noLoot: true }); loaded.checkErfolge();
  assert.ok(loaded.erfolgImSlot('erf_hundert_kaempfe') && loaded.erfolgImSlot('erf_nebelnacht'));
});

test('Steam-Export JSON/CSV: alle 67 IDs, DE/EN, Sichtbarkeit und Icons stimmen mit dem Spiel überein', () => {
  const run = (...args) => execFileSync(process.execPath, ['tools/erfolge-steam.mjs', ...args], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
  assert.deepEqual(JSON.parse(run()), steamTabelle());
  const lines = run('--csv').trim().split('\n');
  assert.equal(lines.shift(), 'api,hidden,name_de,desc_de,name_en,desc_en,icon');
  assert.equal(lines.length, 67);
  const dictionary = JSON.parse(readFileSync(new URL('../src/i18n/en/erfolge.json', import.meta.url), 'utf8'));
  ERFOLGE.forEach((d, i) => {
    const fields = lines[i].match(/"(?:[^"]|"")*"|[^,]+/g).map((v) => v.startsWith('"') ? v.slice(1, -1).replaceAll('""', '"') : v);
    assert.deepEqual(fields, [d.steam, d.versteckt ? '1' : '0', d.name.de, d.text.de, d.name.en, d.text.en, `${d.steam}.png`]);
    assert.ok(d.name.de && d.text.de && d.name.en && d.text.en);
    assert.equal(dictionary[d.name.de], d.name.en); assert.equal(dictionary[d.text.de], d.text.en);
  });
});

test('Gestalt und Pfadwechsel: erst die tatsächliche Handlung zählt, beide bleiben nach Laden', () => {
  const s = fresh();
  s.pathway = { id: 'laterne', seq: 4, digestion: 100 };
  assert.equal(s.erfolgErfuellt(def('erf_kreaturform')), false);
  assert.ok(s.toggleForm().ok); s.endForm(); s.checkErfolge();
  assert.ok(s.erfolgImSlot('erf_kreaturform'));
  assert.equal(s.erfolgErfuellt(def('erf_pfadwechsel')), false);
  s.flags.add(s.ritualFlag('laterne', 3));
  s.addItem('trank_schluessel_3');
  assert.ok(s.drink('trank_schluessel_3', () => 0.999).ok); s.checkErfolge();
  const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
  for (const id of ['erf_kreaturform', 'erf_pfadwechsel']) assert.ok(loaded.erfolgImSlot(id) && loaded.erfolgErfuellt(def(id)));
});

test('Prüfstein: drei bestandene Prüfungen, Fehlschlag zählt nicht, Aufstieg und Laden erhalten Siege', () => {
  const s = fresh();
  s.pathway = { id: 'eisen', seq: 4, digestion: 0 };
  for (const [i, outcome] of ['lost', 'won', 'won', 'won'].entries()) {
    s.playTime = i * 1800;
    assert.ok(s.startVerdauProbe('eisen'));
    const id = s.pathway.verdauPending;
    assert.ok(content.encounters[id]);
    s.verdauCombatEnd({ id, outcome, rules: {}, enc: content.encounters[id] }, () => 0);
    s.checkErfolge();
    assert.equal(s.erfolgImSlot('erf_pruefstein'), i === 3);
  }
  s.flags.add(s.ritualFlag('eisen', 3)); s.pathway.digestion = 100;
  s.addItem('trank_eisen_3'); assert.ok(s.drink('trank_eisen_3', () => 0.999).ok);
  const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
  assert.equal(loaded.erfolgWert(def('erf_pruefstein')), 3);
});

test('Gemeinde: drei verschiedene erreichbare Gebete, dasselbe Gebet zählt nur einmal', () => {
  const s = fresh(); s.pathway = { id: 'eisen', seq: 3, digestion: 0 }; s.flags.add('k4_arrived'); s.gebeteTick();
  const prayers = content.heimkehr.gebete.filter((g) => g.city !== 'dunscar').slice(0, 3);
  for (const [i, g] of prayers.entries()) {
    const target = Object.values(content.maps).flatMap((m) => m.interactables ?? []).find((o) => o.effects?.glaeubiger === g.id);
    assert.ok(target && content.quests[g.quest]); assert.ok(s.meets(target.visible_if));
    assert.equal(s.erfolgErfuellt(def('erf_glaeubige')), false);
    s.applyEffects(target.effects); s.applyEffects(target.effects);
    assert.equal(s.erfolgWert(def('erf_glaeubige')), i + 1);
  }
  s.checkErfolge();
  const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
  assert.ok(loaded.erfolgImSlot('erf_glaeubige') && loaded.erfolgErfuellt(def('erf_glaeubige')));
});

test('Drei/zehn Pfade: gültige Pfade über getrennte Spielstände, Wiederholung erhöht nichts', () => {
  for (const [i, pid] of Object.keys(content.pathways).entries()) {
    const s = fresh(); s.addItem(`trank_${pid}_9`);
    assert.ok(s.drink(`trank_${pid}_9`, () => 0.999).ok); s.checkErfolge(); s.checkErfolge();
    assert.equal(s.erfolgWert(def('erf_zehn_pfade')), i + 1);
    assert.equal(s.erfolgFrei('erf_drei_pfade'), i >= 2);
    assert.equal(s.erfolgFrei('erf_zehn_pfade'), i === 9);
    const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null)))); loaded.checkErfolge();
    assert.equal(loaded.erfolgWert(def('erf_zehn_pfade')), i + 1);
  }
});

test('Nachtzug: jedes vorhandene Ende löst aus und bleibt gespeichert', () => {
  for (const [id] of Object.entries(content.endings).filter(([, e]) => e.case === 'k3_nachtzug')) {
    const s = fresh(); assert.equal(s.erfolgErfuellt(def('erf_nachtzug')), false);
    s.setEnding(id); s.checkErfolge();
    const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
    assert.ok(loaded.erfolgImSlot('erf_nachtzug') && loaded.erfolgErfuellt(def('erf_nachtzug')));
  }
});

test('Freunde und benannte Gegner: fünf bzw. zehn verschiedene, einmalige Zählung und Laden', () => {
  const s = fresh();
  for (const npc of ['marlowe', 'greta', 'kit', 'pimm', 'price']) {
    assert.ok(content.npcs[npc]); assert.equal(s.erfolgErfuellt(def('erf_fuenf_freunde')), false);
    s.changeRelation(npc, 3);
  }
  s.checkErfolge(); assert.ok(s.erfolgImSlot('erf_fuenf_freunde'));
  const ids = Object.keys(content.benannte.gegner).slice(0, 10);
  assert.equal(ids.length, 10);
  for (const id of ids) {
    assert.equal(s.erfolgErfuellt(def('erf_benannte_gegner')), false);
    const e = content.encounters[id]; assert.ok(e?.on_win?.sets_flags.includes(`${id}_besiegt`));
    assert.ok(content.benannte.gegner[id].erscheinen.zonen.every((z) => content.maps[z]));
    s.applyEffects(e.on_win); s.applyEffects(e.on_win);
  }
  s.checkErfolge();
  const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
  for (const id of ['erf_fuenf_freunde', 'erf_benannte_gegner']) assert.ok(loaded.erfolgImSlot(id) && loaded.erfolgErfuellt(def(id)));
});

test('Koop-Pfade: zwei aktive unterschiedliche Pfade, Online-Ereignis hat echten Host-Auslöser', () => {
  const s = fresh(); s.pathway = { id: 'laterne', seq: 9, digestion: 0 }; s.addP2();
  s.p2.pathway = { ...s.pathway }; assert.equal(s.erfolgErfuellt(def('erf_koop_pfade')), false);
  s.p2.pathway.id = 'eisen'; s.removeP2(); assert.equal(s.erfolgErfuellt(def('erf_koop_pfade')), false);
  s.addP2(); s.checkErfolge(); assert.ok(s.erfolgImSlot('erf_koop_pfade'));
  const source = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  assert.match(source, /status === 'connected'\) \{ ui.state.erfolgEreignis\?\.\('online'\)/);
  assert.equal(s.erfolgErfuellt(def('erf_online')), false);
  s.erfolgEreignis('online'); s.checkErfolge(); s.erfolgEreignis('online'); s.checkErfolge();
  const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
  for (const id of ['erf_koop_pfade', 'erf_online']) {
    assert.ok(loaded.erfolgImSlot(id) && loaded.erfolgErfuellt(def(id)));
    assert.equal(loaded.erfolgeImSlot().filter((x) => x === id).length, 1);
  }
});

for (const choice of ['bund', 'sieg']) {
  test(`Rivalen-${choice}: nur Finale, tatsächlicher Abschluss und Speichern/Laden`, () => {
    const s = fresh(); s.flags.add('k2_arrived'); s.pathway = { id: 'laterne', seq: 3, digestion: 0 };
    const r = s.rivaleDaten(); r.bogen = 3; r.siege = 1; r.status = 'verbuendet';
    const id = choice === 'bund' ? 'erf_rivale_bund' : 'erf_rivale_sieg';
    assert.equal(s.erfolgErfuellt(def(id)), false);
    if (choice === 'bund') assert.ok(s.rivaleFinale(1, 'bund').ok);
    else { r.finale = true; s.rivaleKampfEnde({ enc: { rivale_nr: 1 }, outcome: 'won' }); }
    s.checkErfolge(); s.checkErfolge();
    const loaded = new GameState(content); loaded.load(JSON.parse(JSON.stringify(s.serialize(null))));
    assert.ok(loaded.erfolgImSlot(id) && loaded.erfolgErfuellt(def(id)));
    assert.equal(s.erfolgeImSlot().filter((x) => x === id).length, 1);
  });
}

test('Alle 67 gespeicherten Erfolge: leeres Profil still und genau einmal an Steam nachtragen', () => {
  const save = new GameState(content).serialize(null);
  save.erfolge = [...content.erfolge.list.map((d) => d.id), 'erf_alter_vermerk'];
  const s = new GameState(content), calls = [], notices = [];
  setErfolgBackend({ unlock: (api) => calls.push(api) }, content.erfolge.list);
  s.on('erfolg', (e) => notices.push(e.id));
  s.load(JSON.parse(JSON.stringify(save))); s.checkErfolge(); s.checkErfolge();
  assert.deepEqual(s.erfolgeStand(), { slot: 67, gesamt: 67, alle: 67 });
  assert.deepEqual(calls, content.erfolge.list.map((d) => d.steam));
  assert.deepEqual(notices, []);
  assert.deepEqual(s.erfolgeProfil().neu, []);
  const old = new GameState(content).serialize(null);
  delete old.erfolge; delete old.erfolgZaehler;
  const legacy = new GameState(content); legacy.load(old); legacy.checkErfolge();
  assert.equal(legacy.erfolgeStand().slot, 0);
  assert.deepEqual(legacy.erfolgZaehler, {});
});
