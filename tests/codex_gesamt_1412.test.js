// Codex-Gesamtprüfung 12.12., umgesetzt 14.12. (Seb): Nell nach „Würdig“, Price streicht „betrunken“, Reisestempel und
// Albtraum-Ausnahme für Story-Niederlagen, „Beide behalten“ beim ersten Cloud-Abgleich.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { albtraumTod } from '../src/core/CombatRunde.js';
import { runSync } from '../src/core/CloudSync.js';
import { ENDE_WUERDIG, LESEN } from '../src/data/varrowmouthFinale.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const sichtbar = (s, v) => s.meets(v ?? {});

test('Nr. 6: Nell steht nach „Würdig“ am alten Leuchtfeuer, ansprechbar, ohne erzwungenes Gespräch', () => {
  const nell = content.maps.vm_leuchtbank.npcs.find((n) => n.id === 'vmn_nell_quarrie' && n.dialogue === 'k6_nell_wuerdig');
  assert.ok(nell, 'Nell auf der Leuchtbank');
  const s = new GameState(content);
  for (const f of ['k6_arrived', 'k6_done']) s.flags.add(f);
  assert.equal(sichtbar(s, nell.visible_if), false, 'nicht nach anderen Enden');
  s.flags.add(ENDE_WUERDIG);
  assert.equal(sichtbar(s, nell.visible_if), true);
  const d = content.dialogues.k6_nell_wuerdig;
  // Kein Zwang: kein Interaktionspunkt und kein Auto-Gespräch, nur die Figur. Jede Antwort je Nells Wahl am Pult.
  assert.ok(!content.maps.vm_leuchtbank.interactables.some((i) => i.dialogue === 'k6_nell_wuerdig'));
  for (const k of ['ja', 'nein', 'ohne']) {
    const t = new GameState(content);
    t.flags.add(LESEN[k]);
    const text = t.nodeText(d.nodes.k6_nw_start);
    assert.notEqual(text, d.nodes.k6_nw_start.text, k);
  }
  const nein = new GameState(content); nein.flags.add(LESEN.nein);
  assert.match(nein.nodeText(d.nodes.k6_nw_start), /Ich hab Nein gesagt/);
  for (const n of Object.values(d.nodes)) for (const c of n.choices ?? []) if (c.next) assert.ok(d.nodes[c.next], c.next);
});

test('Nr. 1: Flasche + Greta lassen Price „betrunken“ durch „vermisst“ ersetzen, der Kurier merkt es', () => {
  const p = content.dialogues.price;
  const wahl = p.nodes.start.choices.find((c) => c.next === 'korrektur');
  assert.deepEqual(wahl.requires_clues, ['gin_bottle', 'greta_sober']);
  assert.deepEqual(p.nodes.korrektur.sets_flags, ['price_korrigiert']);
  const drunk = p.nodes.accuse.choices.find((c) => c.next === 'end_drowned');
  assert.deepEqual(drunk.hide_if_flags, ['price_korrigiert']);
  const s = new GameState(content);
  const seen = [];
  s.on('newspaper', (x) => seen.push(x.id));
  s.applyEffects({ sets_flags: ['price_korrigiert'] });
  s.applyEffects({ sets_flags: ['case_01_closed', 'elias_rescued'] });
  assert.deepEqual(seen, ['lore_kurier_c1_good_vermisst']);
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/codex_gesamt_1412.json', import.meta.url), 'utf8'));
  const z = content.newspapers.find((x) => x.id === 'lore_kurier_c1_good_vermisst');
  for (const de of [p.nodes.korrektur.text, wahl.text, p.nodes.start.texte.find((v) => v.requires_flags?.includes('price_korrigiert')).text, p.nodes.facts.texte[0].text, z.title, z.text]) assert.ok(en[de], de.slice(0, 40));
});

test('Nr. 7: Starlings Pflicht-Niederlagen löschen auf Albtraum nichts und zeigen den Reisestempel', () => {
  const s = { grad: () => 'albtraum', testmodus: false };
  for (const id of ['starling_stern', 'ds_starling_gestalt', 'ismay_koenigin']) {
    assert.equal(content.encounters[id].story_niederlage, true, id);
    assert.equal(albtraumTod(s, content.encounters[id], {}), false, id);
  }
  for (const id of ['starling_stern', 'ds_starling_gestalt']) assert.equal(content.encounters[id].reise_stempel, true, id);
  // Phase 1 bleibt eine normale Niederlage
  assert.equal(albtraumTod(s, content.encounters.ds_starling, {}), true);
  const src = readFileSync(new URL('../src/ui/UiKampf.js', import.meta.url), 'utf8');
  assert.match(src, /enc\?\.reise_stempel && !result\.permatod/);
});

test('Nr. 8: erster Abgleich mit Cloud-Vorrang behält beide Welten, wenn ein Platz frei ist', async () => {
  const st = (savedAt, tag) => ({ v: 4, rev: 1, tag, savedAt });
  const row = (slot, ms) => ({ slot, save_rev: 1, client_saved_at: new Date(ms).toISOString() });
  const local = { 1: st(15000, 'geraet') };
  const done = [];
  const io = {
    local: (n) => local[n] ?? null,
    localRaw: (n) => (local[n] ? JSON.stringify(local[n]) : null),
    writeLocal: (n, x) => { local[n] = x; return true; },
    backupLocal: () => true,
    download: async () => st(10000, 'konto'),
    upload: async () => {},
    done: (n, a) => done.push([n, a]),
    erstVerknuepft: () => true,
  };
  const res = await runSync([1, 2, 3], [row(1, 10000), row(2, 9000)], io, { rev: 1 });
  const r1 = res.find((r) => r.n === 1);
  assert.equal(r1.vorrang, true);
  assert.equal(r1.behalten, 3, 'Platz 2 hat einen Cloud-Stand, Platz 3 ist frei');
  assert.equal(local[1].tag, 'konto');
  assert.equal(local[3].tag, 'geraet');
  assert.ok(done.some(([n, a]) => n === 3 && a === 'behalten'));
  // Platz 3 wird im selben Durchlauf hochgeladen (nur hier)
  assert.equal(res.find((r) => r.n === 3).act, 'upload');
  // Kein freier Platz: wie bisher nur Sicherung
  const l2 = { 1: st(15000, 'geraet') };
  const io2 = { ...io, local: (n) => l2[n] ?? null, localRaw: (n) => (l2[n] ? JSON.stringify(l2[n]) : null), writeLocal: (n, x) => { l2[n] = x; return true; } };
  const res2 = await runSync([1, 2, 3], [row(1, 10000), row(2, 9000), row(3, 9000)], io2, { rev: 1 });
  assert.equal(res2.find((r) => r.n === 1).behalten, undefined);
});
