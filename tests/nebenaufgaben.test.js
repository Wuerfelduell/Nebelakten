// Nebenaufgaben in Kettlegate, Wexmoor, Dunscar, Briarholt und Varrowmouth (Seb 2026-11-29): Begegnungen, Funde, Pfadhandlungen mit fester Verdauung.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { AUFGABEN, PAARE, PFAD_BONUS, PFAD_ZUTATEN_4, NBA_SHEETS, NBA_EINWOHNER, nebenaufgabenWoerterbuch } from '../src/data/nebenaufgaben.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const FLAG = { kg: 'briefed_01', wx: 'k2_arrived', ds: 'k3_arrived', cw: 'k4_arrived', bh: 'k5_arrived', vm: 'k6_arrived' };
const SEQ = { kg: 8, wx: 6, ds: 5, cw: 5, bh: 5, vm: 5 }; // Seq 5 und besser: feste Verdauung wird je Stufe kleiner (digestFixed)
const WALK = /[.,gpscwPK=]/;

function neu(a, pid = 'eisen', seq = SEQ[a.stadt]) {
  const s = new GameState(content);
  s.flags.add(FLAG[a.stadt]);
  if (a.stadt === 'vm') s.flags.add('gezeit_ebbe'); // Varrowmouth: Ziele der Ebbe und manche Funde nur bei Ebbe
  for (const f of a.geber.zeit ?? []) { s.flags.delete('gezeit_ebbe'); s.flags.add(f); } // Tagesablauf: Geber nur zu seiner Gezeit
  s.pathway = { id: pid, seq, digestion: 10 };
  return s;
}
const dlg = (a) => content.dialogues[`nba_${a.id}`];
const wahl = (s, a) => dlg(a).nodes.start.choices.filter((c) => s.meets(c));
const fertigMachen = (s, a) => {
  if (a.ziel) s.applyEffects(content.encounters[`nba_${a.id}_${a.stadt === 'ds' ? 'elite' : 'ziel'}`].on_win);
  if (a.liefern) for (const [i, n] of Object.entries(a.liefern.items)) s.addItem(i, n);
  a.seiten?.forEach((_, i) => s.flags.add(`nba_${a.id}_seite_${i + 1}`));
};

test('je vier Aufgaben in Kettlegate, Wexmoor, Dunscar, Calderwick, Briarholt und Varrowmouth, jede Paarung kommt in jeder Stadt vor', () => {
  for (const st of ['kg', 'wx', 'ds', 'cw', 'bh', 'vm']) {
    const liste = AUFGABEN.filter((a) => a.stadt === st && !a.wege);
    assert.equal(liste.length, 4, st);
    const paare = new Set(liste.flatMap((a) => a.pfade.map((p) => p.paar)));
    assert.deepEqual([...paare].sort(), Object.keys(PAARE).sort(), `${st}: alle fünf Nachbarpaare`);
  }
});

test('Geber, Ziele und Funde stehen auf begehbaren Feldern und erst ab Ankunft', () => {
  for (const a of AUFGABEN) {
    const m = content.maps[a.karte];
    const g = [...(m.npcs ?? []), ...m.interactables].find((o) => o.id === `nba_${a.id}_geber`);
    assert.ok(g, `${a.id}: Geber fehlt`);
    assert.match(m.rows[g.tile[1]][g.tile[0]], WALK, `${a.id}: Geber auf ${g.tile}`);
    assert.ok(g.visible_if.requires_flags.includes(FLAG[a.stadt]), a.id);
    const vorher = new GameState(content);
    assert.ok(!vorher.meets(g.visible_if), `${a.id}: vor der Ankunft unsichtbar`);
    assert.ok(neu(a).meets(g.visible_if), `${a.id}: ab Ankunft offen (keine Freischaltung)`);
    if (a.ziel) {
      const r = content.maps[a.ziel.karte ?? a.karte].roamers.find((x) => x.id === `nba_${a.id}_ziel`);
      assert.ok(r, `${a.id}: Ziel fehlt`);
      const zs = neu(a);
      const gz = content.encounters[r.encounter].gezeit;
      if (gz) { zs.flags.delete('gezeit_ebbe'); zs.flags.delete('gezeit_flut'); zs.flags.add(`gezeit_${gz}`); } // Ziel zu seiner eigenen Gezeit
      assert.ok(zs.meets(r.visible_if), `${a.id}: Ziel ohne Annahme sichtbar`);
      const e = content.encounters[r.encounter];
      assert.ok(e.elite && e.attacks?.length && content.loot[r.encounter], a.id);
    }
    for (const [i, sd] of (a.seiten ?? []).entries()) {
      const sm = content.maps[sd.karte];
      const it = sm.interactables.find((o) => o.id === `nba_${a.id}_seite_${i + 1}`);
      assert.ok(it, `${a.id}: Fund ${i + 1}`);
      assert.match(sm.rows[it.tile[1]][it.tile[0]], WALK, `${a.id}: Fund ${i + 1} auf ${it.tile}`);
    }
    assert.ok(content.quests[`nba_${a.id}`]?.steps.length, a.id);
  }
});

test('Abschluss ohne vorherige Annahme: Geld, Zutaten, Verdauung, Quest erledigt, Geber verschwindet', () => {
  for (const a of AUFGABEN.filter((x) => !x.wege)) {
    const s = neu(a);
    s.money = 0;
    if (!a.kampfDirekt) assert.ok(!wahl(s, a).some((c) => c.next === 'ab'), `${a.id}: Abschluss erst nach der Tat`);
    fertigMachen(s, a);
    if (a.kampfDirekt) {
      assert.ok(wahl(s, a).some((c) => c.next === 'kampf'));
      s.flags.add(`won_nba_${a.id}`);
      s.applyEffects(content.encounters[`nba_${a.id}_elite`].on_win);
    } else {
      assert.ok(wahl(s, a).some((c) => c.next === 'ab'), `${a.id}: Abschluss offen`);
      s.applyEffects(dlg(a).nodes.ab);
    }
    assert.equal(s.money, a.lohn.geld, a.id);
    assert.equal(s.quests[`nba_${a.id}`], 'done', a.id);
    assert.ok(s.pathway.digestion >= 10 + a.lohn.digest - 1e-9, a.id);
    for (const i of Object.keys(a.lohn.items)) assert.ok(s.itemCount(i) > 0, `${a.id}: ${i}`);
    if (a.liefern) for (const i of Object.keys(a.liefern.items)) assert.equal(s.itemCount(i), 0, `${a.id}: ${i} abgegeben`);
    const m = content.maps[a.karte];
    const g = [...(m.npcs ?? []), ...m.interactables].find((o) => o.id === `nba_${a.id}_geber`);
    assert.ok(!s.meets(g.visible_if), `${a.id}: Geber weg`);
  }
});

test('Pfadhandlung nur für die passenden Pfade, mit Bonus-Verdauung und Pfad-Zutaten', () => {
  for (const a of AUFGABEN) {
    const pfade = a.pfade.flatMap((p) => PAARE[p.paar]);
    const fremd = Object.values(PAARE).flat().find((p) => !pfade.includes(p));
    const f = neu(a, fremd);
    fertigMachen(f, a);
    assert.ok(!wahl(f, a).some((c) => c.next?.startsWith('pfad_')), `${a.id}: ${fremd} hat keine Pfadhandlung`);
    for (const pid of pfade) {
      const s = neu(a, pid);
      fertigMachen(s, a);
      const paar = Object.keys(PAARE).find((k) => PAARE[k].includes(pid));
      const c = wahl(s, a).find((x) => x.next === `pfad_${paar}`);
      assert.ok(c, `${a.id}: Pfadhandlung für ${pid}`);
      s.applyEffects(dlg(a).nodes[c.next]);
      assert.ok(s.pathway.digestion >= 10 + a.lohn.digest + PFAD_BONUS - 1e-9, `${a.id}/${pid}`);
      assert.equal(s.quests[`nba_${a.id}`], 'done');
      const n = dlg(a).nodes[c.next].gives_items;
      if (a.stadt !== 'wx') assert.ok(Object.entries(n).some(([i, k]) => k > (a.lohn.items[i] ?? 0)), `${a.id}/${pid}: Pfad-Zutaten`);
      if (a.stadt === 'kg') for (const p of PAARE[paar]) assert.ok(n[PFAD_ZUTATEN_4[p][1]] >= 1, `${a.id}/${p}: Seq-8-Zutat`);
    }
  }
});

test('Koop: Verdauung auch für Spieler 2, Pfadhandlung auch über den Pfad von Spieler 2', () => {
  const a = AUFGABEN.find((x) => x.id === 'torfstecherin'); // Paare stimme + last
  const s = neu(a, 'laterne');
  s.addP2();
  s.p2.pathway = { id: 'echo', seq: 6, digestion: 20 };
  fertigMachen(s, a);
  const c = wahl(s, a).find((x) => x.next === 'pfad_stimme');
  assert.ok(c, 'Echo von Spieler 2 öffnet die Pfadhandlung');
  s.applyEffects(dlg(a).nodes[c.next]);
  assert.ok(s.p2.pathway.digestion > 20);
  assert.ok(s.pathway.digestion > 10);
});

test('Englisch: Wörterbuch vollständig und gleich der JSON-Datei', () => {
  const enJson = JSON.parse(readFileSync(new URL('../src/i18n/en/nebenaufgaben.json', import.meta.url), 'utf8'));
  const dict = nebenaufgabenWoerterbuch();
  assert.deepEqual(enJson, dict);
  const texte = [];
  for (const a of AUFGABEN) {
    const q = content.quests[`nba_${a.id}`];
    texte.push(q.title, q.summary, ...q.steps.map((x) => x.text));
    for (const n of Object.values(dlg(a).nodes)) texte.push(n.text, ...(n.choices ?? []).map((c) => c.text));
    const npc = content.npcs[`nba_${a.id}_geber`];
    if (npc) texte.push(npc.name, npc.role);
    for (const id of [`nba_${a.id}_ziel`, `nba_${a.id}_elite`]) { const e = content.encounters[id]; if (e) texte.push(e.name, e.intro.split('\n\n')[0], e.win_text); } // zweiter Absatz: Pfadgänger-Zeile (gegner_beyonder.json)
    for (const m of new Set([a.karte, ...(a.seiten ?? []).map((x) => x.karte)])) {
      for (const o of content.maps[m].interactables.filter((x) => x.id.startsWith(`nba_${a.id}_`))) texte.push(o.prompt, o.title, ...(o.text ? [o.text] : []), ...(o.footer ? [o.footer] : []));
    }
  }
  for (const x of texte) assert.ok(dict[x], `fehlt auf Englisch: ${x}`);
});

test('Geber laufen mit den Vorratsfiguren', () => {
  for (const a of AUFGABEN.filter((x) => x.geber.sheet)) assert.equal(NBA_SHEETS[`nba_${a.id}_geber`], a.geber.sheet, a.id);
});

test('Briarholt: Geber, Ziele und Funde stehen auf der kalten und der warmen Karte am selben Platz', () => {
  for (const a of AUFGABEN.filter((x) => x.stadt === 'bh')) {
    for (const k of [a.karte, ...(a.seiten ?? []).map((x) => x.karte)]) {
      const kalt = content.maps[k], warm = content.maps[`${k}__warm`];
      const alle = (m) => [...m.npcs, ...m.interactables, ...m.roamers].filter((o) => o.id.startsWith(`nba_${a.id}_`));
      assert.ok(alle(kalt).length && alle(kalt).length === alle(warm).length, `${a.id}/${k}`);
      for (const o of alle(kalt)) assert.deepEqual(alle(warm).find((x) => x.id === o.id)?.tile, o.tile, `${a.id}/${k}: ${o.id}`);
      for (const m of [kalt, warm]) {
        const belegt = [...m.npcs, ...m.interactables, ...m.roamers].map((o) => o.tile?.join(','));
        for (const o of alle(m)) assert.equal(belegt.filter((t) => t === o.tile.join(',')).length, 1, `${a.id}/${m.id ?? k}: ${o.id} teilt sein Feld`);
      }
    }
  }
});

test('Briarholt-Ziele sind Eliten auf Briarholt-Niveau, Kettlegater Ziele bleiben im Rahmen von Kapitel 1', () => {
  for (const a of AUFGABEN.filter((x) => x.ziel && (x.stadt === 'bh' || x.stadt === 'kg'))) {
    const e = content.encounters[`nba_${a.id}_ziel`];
    const b = content.encounters[a.ziel.base];
    assert.ok(e.elite && !e.boss, a.id);
    if (a.stadt === 'bh') assert.ok(e.spaet_leben || e.hp_floor_mult >= b.hp_floor_mult, `${a.id}: Briarholt-Leben`);
    else assert.ok(e.hp > b.hp && e.hp < b.hp * 2.5, `${a.id}: ${e.hp} gegen ${b.hp}`);
  }
});

test('Varrowmouth: Ziele sind die Elite der Gezeiten-Gegner mit unveränderten Werten und stehen nur zu ihrer Gezeit', () => {
  for (const a of AUFGABEN.filter((x) => x.stadt === 'vm' && x.ziel)) {
    const e = content.encounters[`nba_${a.id}_ziel`];
    const b = content.encounters[`${a.ziel.base}_elite`];
    assert.ok(e.elite && !e.boss && e.nebenaufgabe, a.id);
    for (const k of ['hp', 'armor', 'gezeit', 'tier_seq', 'beyonder_pfad', 'beyonder_seq', 'dmg_mult', 'duo_hp_max']) assert.deepEqual(e[k], b[k], `${a.id}: ${k}`);
    assert.deepEqual(e.attacks, b.attacks, `${a.id}: Angriffe`);
    assert.equal(content.loot[`nba_${a.id}_ziel`].repeat, false);
    const r = content.maps[a.ziel.karte ?? a.karte].roamers.find((x) => x.id === `nba_${a.id}_ziel`);
    const flut = new GameState(content);
    flut.flags.add('k6_arrived');
    flut.flags.add(e.gezeit === 'flut' ? 'gezeit_ebbe' : 'gezeit_flut');
    assert.ok(e.gezeit, `${a.id}: Gezeiten-Gegner`);
    assert.ok(!flut.meets(r.visible_if), `${a.id}: zur anderen Gezeit nicht da`);
  }
});

test('Calderwick: Ziele sind benannte Kopien der Gebiets-Eliten mit unveränderten Werten, Geber stehen auf den Terrassen', () => {
  const da = new GameState(content);
  da.flags.add('k4_arrived');
  for (const a of AUFGABEN.filter((x) => x.stadt === 'cw')) {
    assert.equal(content.maps[a.karte].city, 'calderwick', a.id);
    if (a.geber.sheet) assert.equal(NBA_SHEETS[`nba_${a.id}_geber`], a.geber.sheet, a.id);
    if (!a.ziel) continue;
    const e = content.encounters[`nba_${a.id}_ziel`];
    const b = content.encounters[`${a.ziel.base}_elite`];
    assert.ok(e.elite && !e.boss && e.nebenaufgabe && e.name === a.ziel.name.de, a.id);
    for (const k of ['hp', 'hp_floor_mult', 'armor', 'tier_seq', 'beyonder_pfad', 'beyonder_seq', 'dmg_mult', 'duo_hp_max', 'verdau_mult', 'chapter']) assert.deepEqual(e[k], b[k], `${a.id}: ${k}`);
    assert.deepEqual(e.attacks, b.attacks, `${a.id}: Angriffe`);
    assert.equal(content.loot[`nba_${a.id}_ziel`].repeat, false);
    const r = content.maps[a.ziel.karte ?? a.karte].roamers.find((x) => x.id === `nba_${a.id}_ziel`);
    assert.ok(da.meets(r.visible_if), `${a.id}: Ziel ab Ankunft da`);
    da.flags.add(`won_nba_${a.id}`);
    assert.ok(!da.meets(r.visible_if), `${a.id}: nach dem Sieg weg`);
  }
});

test('Varrowmouth: Funde unter den Stegen nur bei Ebbe, Geber sind Einwohner auf ihrem Platz', () => {
  const ebbe = new GameState(content);
  ebbe.flags.add('k6_arrived');
  for (const a of AUFGABEN.filter((x) => x.stadt === 'vm')) {
    for (const [i, sd] of (a.seiten ?? []).entries()) {
      const it = content.maps[sd.karte].interactables.find((o) => o.id === `nba_${a.id}_seite_${i + 1}`);
      assert.equal(it.visible_if.requires_flags.includes('gezeit_ebbe'), !!sd.ebbe, `${a.id}: Fund ${i + 1}`);
    }
    if (!a.geber.einwohner) continue;
    assert.equal(NBA_EINWOHNER[`nba_${a.id}_geber`], a.geber.einwohner, a.id);
    const m = content.maps[a.karte];
    const g = m.npcs.find((o) => o.id === `nba_${a.id}_geber`);
    const e = m.npcs.find((o) => o.id === a.geber.einwohner);
    assert.deepEqual(g.tile, e.tile, `${a.id}: Geber steht am Platz des Einwohners`);
    const da = neu(a);
    assert.ok(da.meets(g.visible_if) && !da.meets(e.visible_if), `${a.id}: solange offen nur der Geber`);
    const fertig = new GameState(content);
    fertig.flags.add('k6_arrived');
    fertig.flags.add(`nba_${a.id}_erledigt`);
    assert.ok(!fertig.meets(g.visible_if) && fertig.meets(e.visible_if), `${a.id}: danach wieder der Einwohner`);
  }
});

// --- Varrowmouth, zweite Reihe: Entscheidungen mit Folgen ---------------------------------------------------------
const WEGE = AUFGABEN.filter((a) => a.wege);
const nimm = (s, a, w) => {
  const c = wahl(s, a).find((x) => x.next === 'ab');
  assert.ok(c, `${a.id}: Abschluss offen`);
  const ch = dlg(a).nodes.ab.choices.find((x) => x.next === `weg_${w.key}`);
  assert.ok(ch && s.meets(ch), `${a.id}/${w.key}: Weg wählbar`);
  s.applyEffects(dlg(a).nodes[ch.next]);
};

test('Varrowmouth zweite Reihe: vier Aufgaben mit Entscheidung, Geber sind Einwohner, alle fünf Nachbarpaare kommen als Weg vor', () => {
  assert.equal(WEGE.length, 4);
  for (const a of WEGE) {
    assert.equal(a.stadt, 'vm');
    assert.ok(a.geber.einwohner && a.geber.zeit?.length, `${a.id}: Einwohner mit Tagesablauf`);
    assert.ok(a.wege.filter((w) => !w.paar && !w.requires_flags).length >= 2, `${a.id}: mindestens zwei offene Wege`);
  }
  assert.deepEqual([...new Set(WEGE.flatMap((a) => a.wege.map((w) => w.paar).filter(Boolean)))].sort(), Object.keys(PAARE).sort());
});

test('Varrowmouth zweite Reihe: jeder Weg zahlt in üblicher Höhe aus bestehenden Gegenständen, setzt sein Folge-Flag und schließt ab', () => {
  for (const a of WEGE) {
    for (const w of a.wege) {
      for (const i of Object.keys(w.lohn.items)) assert.ok(content.items[i], `${a.id}/${w.key}: ${i} gibt es`);
      assert.ok(w.lohn.geld >= 4000 && w.lohn.geld <= 8000, `${a.id}/${w.key}: Geld ${w.lohn.geld}`);
      assert.ok(w.lohn.digest >= 2 && w.lohn.digest <= 2.5, `${a.id}/${w.key}: Verdauung ${w.lohn.digest}`);
      const pid = w.paar ? PAARE[w.paar][0] : 'eisen';
      const s = neu(a, pid);
      s.money = 0;
      for (const f of w.requires_flags ?? []) s.flags.add(f);
      assert.ok(!wahl(s, a).some((c) => c.next === 'ab'), `${a.id}: Entscheidung erst nach der Tat`);
      fertigMachen(s, a);
      nimm(s, a, w);
      assert.ok(s.money >= w.lohn.geld && s.money <= w.lohn.geld * 1.25, `${a.id}/${w.key}: ${s.money}`); // Waage-Pfad handelt etwas mehr heraus
      assert.ok(s.flags.has(`nba_${a.id}_weg_${w.key}`) && s.flags.has(`nba_${a.id}_erledigt`), `${a.id}/${w.key}: Folge-Flag`);
      assert.equal(s.quests[`nba_${a.id}`], 'done');
      assert.ok(s.pathway.digestion >= 10 + w.lohn.digest + (w.paar ? PFAD_BONUS : 0) - 1e-9, `${a.id}/${w.key}: Verdauung`);
      const g = content.maps[a.karte].npcs.find((o) => o.id === `nba_${a.id}_geber`);
      assert.ok(!s.meets(g.visible_if), `${a.id}: Geber weg, Einwohner wieder da`);
    }
  }
});

test('Varrowmouth zweite Reihe: Pfad-Wege nur für das passende Paar, Zollbuch öffnet in der Reederei-Kiste den Weg über Hesk Marr', () => {
  for (const a of WEGE) for (const w of a.wege.filter((x) => x.paar)) {
    const fremd = Object.values(PAARE).flat().find((p) => !PAARE[w.paar].includes(p));
    const s = neu(a, fremd);
    fertigMachen(s, a);
    const ch = dlg(a).nodes.ab.choices.find((x) => x.next === `weg_${w.key}`);
    assert.ok(!s.meets(ch), `${a.id}/${w.key}: nicht für ${fremd}`);
  }
  const ladung = AUFGABEN.find((a) => a.id === 'ladung');
  const hesk = dlg(ladung).nodes.ab.choices.find((x) => x.next === 'weg_hesk');
  const s = neu(ladung);
  assert.ok(!s.meets(hesk), 'ohne Nachtrag kein Weg über Hesk');
  const zoll = AUFGABEN.find((a) => a.id === 'zollbuch');
  for (const key of ['nachtragen', 'stimme']) assert.ok(dlg(zoll).nodes[`weg_${key}`].sets_flags.includes('nba_zollbuch_nachgetragen'), key);
  assert.ok(!dlg(zoll).nodes.weg_reederei.sets_flags.includes('nba_zollbuch_nachgetragen'));
  s.flags.add('nba_zollbuch_nachgetragen');
  assert.ok(s.meets(hesk));
});

test('Varrowmouth zweite Reihe: Geber nur zu seiner Gezeit, danach Alltagssatz und Gerede nach der Entscheidung (auch auf Englisch)', () => {
  const dict = nebenaufgabenWoerterbuch();
  for (const a of WEGE) {
    const g = content.maps[a.karte].npcs.find((o) => o.id === `nba_${a.id}_geber`);
    const anders = new GameState(content);
    anders.flags.add('k6_arrived');
    anders.flags.add(a.geber.zeit.includes('gezeit_flut') ? 'gezeit_ebbe' : 'gezeit_flut');
    assert.ok(!anders.meets(g.visible_if), `${a.id}: zur anderen Gezeit nicht am Platz`);
    const start = content.dialogues[a.geber.einwohner].nodes.start;
    for (const w of a.wege) {
      const s = neu(a);
      s.flags.add(`nba_${a.id}_erledigt`);
      s.flags.add(`nba_${a.id}_weg_${w.key}`);
      assert.equal(s.nodeText(start), w.satz, `${a.id}/${w.key}: Alltagssatz`);
      assert.ok(dict[w.satz] && dict[w.gerede.text], `${a.id}/${w.key}: Englisch`);
      const lines = content.gossip.varrowmouth[w.gerede.karte].filter((x) => s.meets(x)).map((x) => x.text);
      assert.ok(lines.includes(w.gerede.text), `${a.id}/${w.key}: Gerede`);
      const ohne = neu(a);
      assert.ok(!content.gossip.varrowmouth[w.gerede.karte].filter((x) => ohne.meets(x)).some((x) => x.text === w.gerede.text), `${a.id}/${w.key}: Gerede erst nach der Wahl`);
    }
    const vorher = neu(a);
    assert.equal(vorher.nodeText(start), start.text, `${a.id}: vorher der alte Satz`);
  }
});
