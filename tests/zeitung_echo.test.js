// Zeitungs-Echo (data/zeitungEcho.js, core/Newspapers.js): Zeitungen reagieren auf Bosse, Ruf, Sequenz, Ankunft und Varrowmouth.
import { worldSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { zeitungEcho, zeitungEchoWoerterbuch, ECHO_BLATT, PEGELBLATT } from '../src/data/zeitungEcho.js';
import { NEWSPAPERS } from '../src/data/lore.js';

const content = loadContent();
const echo = content.newspapers.filter((p) => p.echo);
const fresh = (map = 'revier') => { const s = new GameState(content); s.map = map; return s; };
const neu = (s) => s.checkPapers().map((p) => p.id);

test('Zeitungs-Echo: alle Meldungen sind im Spiel, eindeutig und haben ein bekanntes Blatt', () => {
  assert.equal(echo.length, zeitungEcho().length);
  assert.ok(echo.length >= 80, `${echo.length} Meldungen`);
  const ids = content.newspapers.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'IDs eindeutig');
  for (const p of echo) {
    assert.ok(NEWSPAPERS[p.zeitung], `${p.id}: Blatt ${p.zeitung}`);
    assert.ok(p.title && p.text && p.kurz?.length, p.id);
  }
  // Jede Stadt hat ihr Blatt, auch Varrowmouth
  for (const blatt of Object.values(ECHO_BLATT)) assert.ok(echo.some((p) => p.zeitung === blatt), blatt);
  assert.equal(NEWSPAPERS[PEGELBLATT], 'Varrowmouther Pegelblatt');
});

test('Zeitungs-Echo: Boss-Meldungen hängen an echten Begegnungen (bei Phasen an der letzten)', () => {
  const enc = content.encounters;
  const bosse = echo.filter((p) => p.id.startsWith('ze_boss_') || p.id.startsWith('ze_herz_'));
  assert.ok(bosse.length >= 35);
  for (const p of bosse) {
    const id = p.requires_flags[0].replace(/^won_/, '');
    assert.ok(enc[id], `${p.id}: Begegnung ${id}`);
    assert.ok(enc[id].boss, `${p.id}: ${id} ist ein Boss`);
    assert.ok(!enc[`${id.replace(/_phase\d$/, '')}_phase${Number(id.match(/_phase(\d)$/)?.[1] ?? 1) + 1}`], `${p.id}: es gibt eine spätere Phase`);
  }
});

test('Zeitungs-Echo: Bosssieg erscheint sofort im Blatt der Stadt', () => {
  const s = fresh();
  const seen = [];
  s.on('newspaper', (p) => seen.push(p));
  s.applyEffects({ sets_flags: ['won_moorkoenigin'] });
  const p = seen.find((x) => x.id === 'ze_boss_moorkoenigin');
  assert.ok(p);
  assert.equal(p.zeitung, 'kurier');
  s.applyEffects({ sets_flags: ['won_k3o_unterschicht_phase3', 'won_wrackmutter', 'won_o3_eisen_herz'] });
  for (const id of ['ze_boss_k3o_unterschicht_phase3', 'ze_boss_wrackmutter', 'ze_herz_eisen']) assert.ok(seen.some((x) => x.id === id), id);
  assert.equal(seen.find((x) => x.id === 'ze_boss_wrackmutter').zeitung, PEGELBLATT);
});

test('Zeitungs-Echo: Ruf beim Revier, Fahndung und Festnahme', () => {
  const s = fresh();
  s.honor = 36;
  const ids = neu(s);
  assert.ok(ids.includes('ze_ruf_20') && ids.includes('ze_ruf_35') && !ids.includes('ze_ruf_50'));
  s.honor = 75;
  assert.deepEqual(neu(s).filter((i) => i.startsWith('ze_ruf_')), ['ze_ruf_50', 'ze_ruf_70']);
  // Fahndung in Wexmoor: einmal, nur dort
  const w = fresh('wx_salzmarkt');
  w.wanted = 3;
  assert.ok(neu(w).includes('ze_gesucht_wexmoor'));
  w.wanted = 0; w.wanted = 3;
  assert.ok(!neu(w).includes('ze_gesucht_wexmoor'));
  // Festnahme: abgeleitete Flagge aus der Zahl der Festnahmen, nur ein Bericht
  w.arrests = 1;
  assert.ok(neu(w).includes('ze_festnahme_wexmoor'));
  w.map = 'revier';
  assert.ok(!neu(w).includes('ze_festnahme_kettlegate'));
});

test('Zeitungs-Echo: Sequenz-Aufstieg meldet nur das Blatt der Stadt, in der man ist, und nur einmal', () => {
  const s = fresh('wx_salzmarkt');
  s.pathway = { id: 'laterne', seq: 6, digestion: 0 };
  let ids = neu(s);
  assert.ok(ids.includes('ze_seq6_wexmoor'));
  assert.ok(!ids.includes('ze_seq6_kettlegate'));
  assert.ok(!ids.includes('ze_seq7_kettlegate'), 'alte Stufe wird nicht nachgetragen');
  s.map = 'revier';
  assert.ok(!neu(s).includes('ze_seq6_kettlegate'), 'nur eine Meldung je Stufe');
  // Seq 1 in Varrowmouth: das Pegelblatt
  s.map = 'vm_zollhafen';
  s.pathway.seq = 1;
  ids = neu(s);
  assert.ok(ids.includes('ze_seq1_varrowmouth'));
  assert.ok(!ids.includes('ze_seq3_varrowmouth'));
});

test('Zeitungs-Echo: Ankunft je Stadt, berühmt oder unbekannt, nicht nachträglich', () => {
  const s = fresh('treffen_schichtbund');
  s.flags.add('kapitel2_done');
  s.honor = 60;
  let ids = neu(s);
  assert.ok(ids.includes('ze_ankunft_dunscar_beruehmt') && !ids.includes('ze_ankunft_dunscar'));
  const t = fresh('bh_kutschenhof');
  t.flags.add('kapitel4_done');
  t.honor = 10;
  ids = neu(t);
  assert.ok(ids.includes('ze_ankunft_briarholt') && !ids.includes('ze_ankunft_briarholt_beruehmt'));
  // Wer Kapitel 5 schon beendet hat und zurückkehrt, bekommt keine Ankunftsmeldung mehr
  const u = fresh('bh_kutschenhof');
  u.flags.add('kapitel4_done');
  u.flags.add('kapitel5_done');
  assert.ok(!neu(u).some((i) => i.startsWith('ze_ankunft_briarholt')));
});

test('Zeitungs-Echo: Varrowmouth und Calderwick berichten über die echte Geschichte, alle vier Enden', () => {
  for (const ende of ['schliessen', 'verbrennen', 'uebergeben', 'teilen']) {
    const s = fresh('vm_zollhafen');
    s.applyEffects({ sets_flags: [`k6_ende_${ende}`] });
    const arch = s.paperArchive().map((p) => p.id);
    assert.ok(arch.includes(`ze_vm_ende_${ende}`), ende);
    assert.ok(arch.includes('ze_vm_heimat'), `${ende}: der Kurier daheim`);
    for (const andere of ['schliessen', 'verbrennen', 'uebergeben', 'teilen'].filter((x) => x !== ende)) assert.ok(!arch.includes(`ze_vm_ende_${andere}`));
  }
  const s = fresh('cw_gleisfuss');
  s.applyEffects({ sets_flags: ['k4s_ida', 'won_k4s_wetherby', 'won_k4s_kg_aschmann', 'won_k4s_kg_vell', 'won_k4s_kg_dorn'] });
  let arch = s.paperArchive().map((p) => p.id);
  assert.ok(arch.includes('ze_k4_ida') && arch.includes('ze_k4_wetherby') && !arch.includes('ze_k4_kasse'));
  s.applyEffects({ sets_flags: ['won_k4s_kg_hollin'] });
  arch = s.paperArchive().map((p) => p.id);
  assert.ok(arch.includes('ze_k4_kasse'));
});

test('Zeitungs-Echo: alter Spielstand trägt still nach, das Archiv bleibt beim Laden', () => {
  const s = fresh();
  s.flags.add('won_rattenkoenig');
  const save = JSON.parse(JSON.stringify(s.serialize(null)));
  delete save.papers;
  const t = new GameState(content);
  const seen = [];
  t.on('newspaper', (p) => seen.push(p.id));
  t.load(save);
  assert.ok(t.paperArchive().some((p) => p.id === 'ze_boss_rattenkoenig'));
  assert.ok(!seen.includes('ze_boss_rattenkoenig'), 'still');
});

test('Zeitungs-Echo: Englisch für jede Meldung, Wörterbuch ist aktuell', () => {
  const w = zeitungEchoWoerterbuch();
  const datei = JSON.parse(readFileSync(new URL('../src/i18n/en/zeitung_echo.json', import.meta.url), 'utf8'));
  assert.deepEqual(datei, w, 'node tools/i18n-zeitung-echo.mjs ausführen');
  for (const p of echo) for (const t of [p.title, p.text, ...p.kurz]) assert.ok(w[t], `${p.id}: ${t.slice(0, 40)}`);
  assert.equal(w['Varrowmouther Pegelblatt'], 'Varrowmouth Tide Sheet');
  // Kein Text enthält Zeilenumbrüche (eine Meldung = ein Absatz = ein Wörterbuch-Eintrag)
  for (const p of echo) assert.ok(!p.text.includes('\n'), p.id);
});

test('Zeitungs-Echo: Weltszene prüft Zeitungen im Takt (Ruf, Fahndung, Sequenz ändern sich ohne Flag)', () => {
  const src = worldSource();
  assert.match(src, /checkPapers\?\.\(\); \/\/ Zeitungs-Echo/);
});
