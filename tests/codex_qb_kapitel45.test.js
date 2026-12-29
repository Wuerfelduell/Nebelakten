import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { Ui } from '../src/ui/Ui.js';
import { UiReise } from '../src/ui/UiReise.js';
import { CW_GEBIETE } from '../src/data/aufstieg.js';

const content = loadContent();
const en = JSON.parse(readFileSync(new URL('../src/i18n/en/codex_QB.json', import.meta.url), 'utf8'));

function frei(m, o) {
  const [x, y] = o.tile;
  assert.match(m.rows[y][x], /[.,gpscwPK=]/);
  for (const v of [...m.npcs, ...m.interactables, ...m.decor.filter((d) => d.solid)]) {
    if (o !== v) assert.notDeepEqual(v.tile, o.tile, `${m.id}: ${o.id} und ${v.id ?? v.sprite}`);
  }
}

test('QB-K4-01: Hesk und die Sitzfeder haben tagsüber getrennte Plätze', () => {
  const s = new GameState(content);
  s.applyEffects({ sets_flags: ['k4_arrived', 'cwa_akte_offen'] });
  const m = content.maps.cw_roehrenhof;
  const hesk = m.npcs.find((x) => x.id === 'cw_hesk');
  const feder = m.interactables.find((x) => x.id === 'cwa_13_obj2');
  assert.ok(s.meets(hesk.visible_if) && s.meets(feder.visible_if));
  frei(m, hesk);
  s.flags.add('k3h_nacht');
  assert.ok(!s.meets(hesk.visible_if) && s.meets(feder.visible_if));
});

test('QB-K4-02: sechs unterscheidbare Gebetsaufträge in DE und EN', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 4, digestion: 100 };
  s.flags.add('k4_arrived');
  const titel = new Set();
  for (const seq of [4, 3, 2]) {
    s.pathway.seq = seq;
    s.gebeteTick();
    const aktiv = content.heimkehr.gebete.filter((g) => s.quests[g.quest] === 'active');
    assert.equal(aktiv.length, (5 - seq) * 2);
    for (const g of aktiv) {
      const q = content.quests[g.quest];
      assert.ok(q.title.includes(q.steps[0].target.label));
      assert.ok(en[q.title]);
      titel.add(q.title);
    }
  }
  assert.equal(titel.size, 6);
  assert.equal(new Set([...titel].map((t) => en[t])).size, 6);
});

test('QB-K4-03: Sichere Fahrt in alle zehn Pfadviertel, bisheriger Text für K1–K3', () => {
  const s = new GameState(content);
  const fahrt = (map, name) => {
    let text;
    UiReise.prototype.travelMode.call({
      state: s, travelFrom: s.map, travelPick: { map, name }, actor: 1,
      actScene: () => ({}), as: (fn) => fn(), sfx() {}, showMessage(_, msg) { text = msg; },
    }, 'sicher');
    return text.split('\n\n');
  };
  for (const [pfad, v] of Object.entries(CW_GEBIETE)) {
    const [ziel, satz] = fahrt('o3_' + pfad, v.viertel);
    assert.equal(ziel, v.viertel);
    assert.match(en[satz], /carriage/);
  }
  for (const map of ['revier', 'wx_bahnhof', 'ds_endbahnhof']) {
    const name = content.maps[map].name;
    assert.equal(fahrt(map, name)[0], `Die Kutsche rumpelt über das Kopfsteinpflaster nach ${name}. Du lehnst dich zurück und schlägst dein Journal auf.`);
  }
});

for (const suffix of ['', '__warm']) {
  test('QB-K5-01: genau ein Frost vor und nach der Ankunft in bh_kutschenhof' + suffix, () => {
    const s = new GameState(content);
    s.applyEffects(content.maps.cw_kronenarchiv.interactables.find((i) => i.id === 'k4s_linie').effects);
    s.map = 'bh_kutschenhof' + suffix;
    const anwesend = (m) => [...m.npcs, ...m.interactables].filter((o) =>
      (o.id === 'bh_bellweather' || o.sprite === 'npc:bh_bellweather') && s.meets(o.visible_if));
    const hof = content.maps[s.map];
    const [heizer] = anwesend(hof);
    assert.deepEqual(anwesend(hof).map((i) => i.id), ['bha_ankunft_station']);
    assert.equal(questTarget(s, 'k5_kur').id, heizer.id);
    s.applyEffects(content.dialogues[heizer.dialogue].nodes.bha_ankunft_frost);
    assert.equal(s.quests.bha_akt1, 'active');
    assert.equal(anwesend(hof).length, 0);
    assert.equal(s.pendingTravel.map, 'bh_buegelraum');
    assert.ok(anwesend(content.maps[s.pendingTravel.map]).length);
  });

  test('QB-K5-02: Lesestücke liegen neben den Figuren, Raumfassung ' + (suffix || 'kalt'), () => {
    for (const [raum, nr] of [['pavillon', '09'], ['speisesaal', '15'], ['mutterhaus', '20']]) {
      const m = content.maps['bh_' + raum + suffix];
      const i = m.interactables.find((x) => x.id === 'bhn_lese_' + nr);
      assert.equal(i.done_flag, i.id + '_gelesen');
      frei(m, i);
    }
  });
}

test('QB-K5-03: Felix und Malkin verdecken auch bei aktiven Aufträgen keinen Beleg', () => {
  const s = new GameState(content);
  s.applyEffects({ sets_flags: ['k5_arrived', 'bha_akt1_done', 'bha_akt4_done'], start_quests: ['bhn_postkarten', 'bhn_wintervorrat'] });
  for (const suffix of ['', '__warm']) {
    for (const [raum, id, npc] of [['kutschenhalle', 'bhn_postkarten_fund2', 'bh_felix_fencrest'], ['kesselgrund', 'bhn_wintervorrat_fund2', 'bh_malkin']]) {
      const m = content.maps['bh_' + raum + suffix];
      const beleg = m.interactables.find((i) => i.id === id);
      assert.ok(m.npcs.some((n) => n.id === npc && s.meets(n.visible_if)));
      assert.ok(s.meets(beleg.visible_if));
      frei(m, beleg);
    }
  }
});

test('QB-K5-04: Nell Rusk beginnt ihre Tagschicht auf freiem Boden und wechselt nachts zum Kutschenhof', () => {
  const s = new GameState(content);
  s.flags.add('k5_arrived');
  const nell = (m) => m.npcs.find((n) => n.id === 'bhn_e_kiosk' && s.meets(n.visible_if));
  for (const suffix of ['', '__warm']) {
    const m = content.maps['bh_pavillon' + suffix];
    const hof = content.maps['bh_kutschenhof' + suffix];
    s.flags.delete('k3h_nacht');
    assert.ok(nell(m) && !nell(hof));
    frei(m, nell(m));
    s.flags.add('k3h_nacht');
    assert.ok(!nell(m) && nell(hof));
  }
});

test('QB-K4-04: beide Interaktionshinweise stehen im Split über den Talentleisten', () => {
  const prompts = [{ style: {} }, { style: {} }];
  let split = false;
  const root = {
    classList: { contains: () => split, toggle: (_, on) => { split = on; } },
    querySelectorAll(sel) { assert.equal(sel, '.prompt'); return prompts; },
  };
  const ui = { root, setPrompt2() {}, dropHalves() {} };
  Ui.prototype.setSplit.call(ui, false);
  assert.ok(prompts.every((e) => e.style.bottom === undefined));
  Ui.prototype.setSplit.call(ui, true);
  assert.ok(prompts.every((e) => e.style.bottom === '4em'));
  Ui.prototype.setSplit.call(ui, false);
  assert.ok(prompts.every((e) => e.style.bottom === ''));
});

test('QB-K5-05: lange Solo-Hinweise in K4/K5 verdecken kein Talent, nach Heimkehr gilt wieder das Standardlayout', () => {
  const prompt = { style: {} };
  const ui = {
    state: new GameState(content), setPrompt2() {}, dropHalves() {},
    root: { classList: { toggle() {} }, querySelectorAll: () => [prompt] },
  };
  for (const [map, bottom] of [['revier', undefined], ['wx_bahnhof', undefined], ['ds_endbahnhof', undefined],
    ['cw_gleisfuss', '4em'], ['bh_kutschenhof', '4em'], ['nordtor', ''], ['hs_himmelsstadt2', '']]) {
    ui.state.map = map;
    Ui.prototype.setSplit.call(ui, false);
    assert.equal(prompt.style.bottom, bottom, map);
  }
});
