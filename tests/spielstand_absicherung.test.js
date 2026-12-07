// Spielstände vor dem Playtest (29.11.): alle Fixture-Stände (12.11. bis 29.11. abends, solo und Koop, Kapitel 1–7) durch
// jeden Weg schicken, den ein Stand im Spiel nehmen kann: Titelkarte und Ladebild (roh gelesen), Laden + Speichern,
// Koop-Tausch und Splitscreen, Datei-Export/-Import, Cloud-Abgleich zwischen zwei Geräten, Autospeicher-Ring und kaputte Dateien.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GameState, SAVE_REV, SAVE_VERSION } from '../src/core/GameState.js';
import { createSaves, vollstaendig } from '../src/core/Spielstaende.js';
import { runSync, planSlot } from '../src/core/CloudSync.js';
import { slotZeilen } from '../src/ui/TitleMenu.js';
import { ladeKontext } from '../src/ui/Ladebildschirm.js';
import { standNachEnde } from '../src/core/Abspann.js';
import { erfolgeInSave } from '../src/core/Erfolge.js';
import { chronikDaten } from '../src/core/Chronik.js';
import { galerieNachtragen, galerieProfil } from '../src/core/Galerie.js';
import { endeBildId } from '../src/ui/GalerieUi.js';
import { aktuellesZiel } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const DIR = new URL('./fixtures/alte_spielstaende/', import.meta.url);
const FIXTURES = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(new URL(f, DIR), 'utf8')));
const alle = FIXTURES.flatMap((fx) => Object.entries(fx.staende).map(([name, data]) => ({ tag: `${fx.datum} ${name}`, name, data })));
const heute = (name) => structuredClone(FIXTURES.find((fx) => fx.datum === '2026-11-29-47aca06').staende[name]);

const laden = (data) => { const s = new GameState(content); assert.equal(s.load(structuredClone(data)), true); return s; };
/** Speichern wie im Spiel: serialize → JSON-Text → wieder lesen. */
const speichern = (s, pos = s.position) => JSON.parse(JSON.stringify(s.serialize(pos)));
const ohneStempel = (d) => { const { savedAt, ...rest } = d; return rest; };

function speicher() {
  const m = new Map();
  return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

/** Werte im Speicher des Spielstands, die beim Laden absichtlich neu entstehen (Uhr, Kampf-Vormerkung, Lade-Umbauten). */
const FLUECHTIG = new Set(['combatRules', 'combatBy', 'letzterKampf', 'pendingCombat', 'lastGatheringCycle', 'composure', 'listeners', 'handlers']);
function abbild(s) {
  const o = {};
  for (const [k, v] of Object.entries(s)) {
    if (k === 'content' || k.startsWith('_') || typeof v === 'function' || FLUECHTIG.has(k)) continue;
    const w = v instanceof Set ? [...v].sort() : v instanceof Map ? [...v] : v;
    o[k] = JSON.parse(JSON.stringify(w ?? null, (key, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x)));
  }
  return o;
}

test('Fixtures: Stände aus 7 Fassungen, darunter drei vom 29.11. mit Schwierigkeit, Kartenmarkierungen und Bot-Durchläufen bis Varrowmouth', () => {
  assert.ok(FIXTURES.length >= 7, `${FIXTURES.length} Fassungen`);
  assert.ok(alle.length >= 120, `${alle.length} Stände`);
  assert.ok(alle.some((x) => x.data.flags.includes('k6_done')), 'Varrowmouth zu Ende gespielt');
  assert.ok(alle.some((x) => x.data.p2 && x.data.flags.includes('kapitel4_done')), 'Koop nach Kapitel 4');
});

test('Hauptmenü und Ladebild lesen jeden alten Stand roh, ohne zu werfen', () => {
  const defs = content.erfolge?.list ?? [];
  for (const { tag, data } of alle) {
    const z = slotZeilen(content, data);
    assert.ok(z.length >= 3 && z.every((x) => typeof x === 'string' && !x.includes('undefined') && !x.includes('NaN')), tag);
    assert.equal(typeof standNachEnde(data), 'boolean', tag);
    assert.ok(Number.isFinite(erfolgeInSave(data, defs)), tag);
    const k = ladeKontext(data, content);
    assert.ok(k && typeof k === 'object', tag);
  }
});

test('Nach dem Laden: Chronik, Galerie-Nachtrag, Wegweiser und Statistik laufen für jeden alten Stand', () => {
  const alt = globalThis.localStorage;
  globalThis.localStorage = speicher();
  try {
    for (const { tag, data } of alle) {
      const s = laden(data);
      const c = chronikDaten(s);
      assert.ok(c && typeof c === 'object', tag);
      galerieNachtragen(s, { endingBild: endeBildId });
      aktuellesZiel(s);
      assert.ok(s.statistik(), tag);
    }
    assert.ok(Object.keys(galerieProfil().bilder ?? {}).length > 1, 'Galerie hat Kapitelbilder nachgetragen');
  } finally {
    if (alt === undefined) delete globalThis.localStorage; else globalThis.localStorage = alt;
  }
});

test('Speichern und Laden verliert nichts: der geladene Spielstand gleicht dem gespeicherten bis auf flüchtige Werte', () => {
  for (const { tag, data } of alle) {
    const s = laden(data);
    const s2 = laden(speichern(s));
    const a = abbild(s);
    const b = abbild(s2);
    // hg_in_<stadt> folgt beim Laden der Karte (siehe alte_spielstaende.test.js)
    a.flags = a.flags.filter((f) => !f.startsWith('hg_in_'));
    b.flags = b.flags.filter((f) => !f.startsWith('hg_in_'));
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) assert.deepEqual(b[k], a[k], `${tag}: ${k}`);
  }
});

test('Neue Felder vom 29.11. überstehen Speichern und Laden: Schwierigkeit, Kartenmarkierungen, Namen, Ausrüstungssätze, Statistik', () => {
  const s = laden(heute('k4_calderwick_koop'));
  s.setGrad('albtraum');
  s.setPlayerName(1, 'Seb');
  s.setPlayerName(2, 'Kollege');
  const n = s.setzeKartenNotiz('calderwick', { x: 10, y: 20, sym: 'stern', text: 'Hier Boss' });
  assert.ok(n);
  s.statKampf(1, 'won');
  const d = speichern(s);
  const t = laden(d);
  assert.equal(t.grad(), 'albtraum');
  assert.deepEqual(t.playerNames, ['Seb', 'Kollege']);
  assert.ok(t.kartenNotizen('calderwick').some((k) => k.text === 'Hier Boss'));
  assert.deepEqual(t.statDaten, s.statDaten);
  assert.deepEqual(t.gearSets, s.gearSets);
  assert.deepEqual(speichern(t), d);
});

test('Koop: Speichern mitten im Tausch (Spieler 2 handelt) speichert dieselben Spieler wie außerhalb', () => {
  const s = laden(heute('k4_calderwick_koop'));
  assert.notEqual(s.pathway.id, s.p2.pathway.id, 'beide Spieler haben verschiedene Pfade');
  const aussen = speichern(s, { x: 1, y: 2 });
  assert.deepEqual(s.withPlayer(2, () => speichern(s, { x: 1, y: 2 }), { quiet: true }), aussen);
  assert.deepEqual(s.withPartner(() => speichern(s, { x: 1, y: 2 })), aussen);
  assert.equal(s.acting, 1);
  assert.equal(s.pathway.id, aussen.pathway.id, 'nach dem Speichern ist der Tausch unverändert');
});

test('Koop: Autospeichern „Vor dem Kampf“ beim Rivalen- oder Ritualkampf von Spieler 2 vertauscht die Spieler nicht', () => {
  const s = laden(heute('k4_calderwick_koop'));
  const boss = Object.keys(content.encounters).find((id) => content.encounters[id].boss);
  let imKampf = null;
  s.on('combat', () => { imKampf = speichern(s, null); }); // wie main.js: synchron im startCombat
  s.withPlayer(2, () => s.startCombat(boss), { quiet: true });
  s.pendingCombat = null;
  const nachher = speichern(s, null);
  assert.equal(imKampf.pathway.id, nachher.pathway.id);
  assert.equal(imKampf.p2.pathway.id, nachher.p2.pathway.id);
  assert.deepEqual(imKampf.inventory, nachher.inventory);
  assert.deepEqual(imKampf.p2.inventory, nachher.p2.inventory);
  assert.equal(imKampf.hp, nachher.hp);
});

test('Splitscreen: Karte und Stelle von Spieler 2 überstehen Speichern und Laden, das Bild teilt sich wieder', () => {
  const s = laden(heute('k4_calderwick_koop'));
  s.map = 'cw_gleisfuss';
  const viertel = `o3_${s.p2.pathway.id}`;
  assert.ok(content.maps[viertel], viertel);
  s.splitBetreten(2, viertel, 'default', null);
  s.splitTick();
  assert.equal(s.splitOn, true);
  s.p2.position = { x: 77, y: 88 };
  const d = s.withPlayer(2, () => speichern(s, { x: 5, y: 6 }), { quiet: true }); // Speichern während Spieler 2 dran ist
  assert.equal(d.map, 'cw_gleisfuss');
  assert.deepEqual(d.position, { x: 5, y: 6 });
  assert.equal(d.p2.map, viertel);
  assert.deepEqual(d.p2.position, { x: 77, y: 88 });
  const t = laden(d);
  t.splitTick();
  assert.equal(t.splitOn, true);
  assert.equal(t.p2.map, viertel);
  assert.equal(t.map, 'cw_gleisfuss');
});

test('Datei-Export auf einem Gerät, Import auf einem anderen: jeder alte Stand kommt gleich an und lädt', () => {
  const a = createSaves(speicher(), { rev: SAVE_REV });
  const b = createSaves(speicher(), { rev: SAVE_REV });
  for (const { tag, data } of alle) {
    assert.ok(a.write(2, data), tag);
    const text = a.exportText(2);
    if (data.schwierigkeit === 'albtraum') { assert.equal(text, null, tag); continue; } // Albtraum: kein Export (tests/spielstand_datei.test.js)
    const r = b.importText(3, text);
    assert.ok(r.ok, `${tag}: ${r.error}`);
    assert.deepEqual(ohneStempel(b.read(3)), ohneStempel(a.read(2)), tag);
    assert.deepEqual(speichern(laden(b.read(3))), speichern(laden(data)), tag);
  }
  // Roher Inhalt des localStorage (ohne Export-Hülle) geht auch
  assert.ok(b.importText(1, JSON.stringify(heute('k1_frisch'))).ok);
});

test('Import: fremde, beschädigte oder zu neue Dateien werden abgelehnt, der Platz bleibt unberührt', () => {
  const s = createSaves(speicher(), { rev: SAVE_REV });
  const gut = heute('k2_akt1');
  assert.ok(s.write(1, gut));
  const vorher = s.raw(1);
  const kaputt = [
    'kein json', '[]', '{"v":4}', JSON.stringify({ v: 4, map: 'revier' }),
    JSON.stringify({ ...gut, flags: null }), JSON.stringify({ ...gut, quests: [] }), JSON.stringify({ ...gut, clues: 'x' }),
    JSON.stringify({ art: 'nebelakten-spielstand', stand: { v: 4 } }),
    JSON.stringify(gut).slice(0, 2000), // abgeschnitten
  ];
  for (const t of kaputt) {
    const r = s.importText(1, t);
    assert.ok(r.error, t.slice(0, 40));
    assert.equal(s.raw(1), vorher, t.slice(0, 40));
  }
  const neuer = s.importText(1, JSON.stringify({ ...gut, rev: SAVE_REV + 1 }));
  assert.match(neuer.error, /neueren Spielversion/);
  assert.ok(alle.every((x) => vollstaendig(x.data)), 'alle echten Stände gelten als vollständig');
});

test('Laden wirft nicht, wenn einzelne Felder fehlen, null oder unsinnig sind', () => {
  for (const name of ['k1_frisch', 'k4_calderwick_koop', 'k7_bot_ende']) {
    const d = heute(name);
    for (const k of Object.keys(d)) {
      if (k === 'v') continue;
      for (const wert of [undefined, null, 'kaputt', 7]) {
        const x = structuredClone(d);
        if (wert === undefined) delete x[k]; else x[k] = wert;
        const s = new GameState(content);
        assert.doesNotThrow(() => { s.load(x); laden(speichern(s)); }, `${name}: ${k} = ${wert}`);
      }
    }
  }
});

test('Postfach lädt bekannte Briefe mit ihrem Lesestand, auch neben leeren und veralteten Einträgen', () => {
  const d = heute('k1_frisch');
  const brief = { id: 'post_ivy_1', tag: 1, gelesen: true, antwort: 0, beilage: true };
  d.post = { fach: [null, brief, { id: 'entfernter_brief' }], anker: null, faellig: null };
  const s = laden(d);
  s.checkPost();
  assert.deepEqual(s.postFach(), [brief]);
  assert.equal(s.postUngelesen(), 0);
  assert.deepEqual(s.post.anker, {});
  assert.deepEqual(s.post.faellig, {});
});

test('Alte Gesprächsliste mit einem leeren Eintrag lässt den bekannten Postkontakt bestehen', () => {
  const d = heute('k1_frisch');
  d.seenNodes = [null, content.npcs.ivy.dialogue + '.start'];
  const s = laden(d);
  s.postSync();
  assert.ok(s.flags.has('post_kontakt_ivy'));
});

test('Sekten laden gültige Ereignisse auch neben einem leeren Eintrag und einer ungültigen Erledigt-Liste', () => {
  const d = heute('k1_frisch');
  const id = 'sk_asche_ereignis_01';
  d.flags.push(id + '_aktiv');
  d.sekten = { aktiv: { [id]: { map: 'giesserei', until: null }, sk_chor_ereignis_05: null }, erledigt: {} };
  const s = laden(d);
  assert.equal(s.sektenAktiv(id).map, 'giesserei');
  assert.equal(s.sektenAktiv('sk_chor_ereignis_05'), null);
  assert.deepEqual(s.sekten.erledigt, []);
});

test('Persönliche Talentlisten beider Spieler vertragen leere Einträge und ein falsches Listenformat', () => {
  const d = heute('k4_calderwick_koop');
  const buff = { key: 'lautlos', value: 1, until: d.talentTime + 60, source: 'test' };
  d.buffs = [null, buff];
  d.p2.buffs = [buff, null];
  d.p2.skillHidden = {};
  const s = laden(d);
  assert.deepEqual(s.buffs, [buff]);
  assert.deepEqual(s.p2.buffs, [buff]);
  assert.deepEqual(s.p2.skillHidden, []);
  s.tickTalents(1);
  d.p2.buffs = {};
  assert.deepEqual(laden(d).p2.buffs, []);
});

test('Ließ sich ein Stand nicht laden, bleibt eine gute Sicherung stehen und der Rohstand geht in den Autospeicher', () => {
  const store = speicher();
  const s = createSaves(store, { rev: SAVE_REV });
  const vorImport = heute('k3_dunscar');
  assert.ok(s.write(1, vorImport));
  assert.ok(s.importText(1, JSON.stringify(heute('k2_akt1'))).ok); // alter Stand wird Sicherung
  const sicherung = s.backupRaw(1);
  const roh = s.raw(1);
  assert.equal(s.keepFailed(1, roh), 'auto');
  assert.equal(s.backupRaw(1), sicherung, 'Sicherung vor dem Import bleibt');
  assert.equal(s.autos()[0].grund, 'Ließ sich nicht laden');
  assert.deepEqual(s.autos()[0].stand, JSON.parse(roh));
  // ohne Sicherung wird der Rohstand die Sicherung
  const t = createSaves(speicher(), { rev: SAVE_REV });
  assert.ok(t.write(2, vorImport));
  assert.equal(t.keepFailed(2, t.raw(2)), 'backup');
  assert.equal(t.backupRaw(2), t.raw(2));
});

test('Autospeicher-Ring: jeder Schnappschuss lässt sich zurückholen und lädt wie der Stand selbst', () => {
  const s = createSaves(speicher(), { rev: SAVE_REV });
  for (const name of ['k1_fall1_koop', 'k4_calderwick_koop', 'k7_bot_ende']) {
    const d = heute(name);
    assert.ok(s.write(1, heute('k1_frisch')));
    assert.ok(s.writeAuto(1, d, 'Vor dem Kampf', Date.now()));
    const neuester = s.autos()[0];
    assert.equal(s.restoreAuto(neuester.i), 1);
    assert.deepEqual(speichern(laden(s.read(1))), speichern(laden(d)), name);
    assert.ok(s.backup(1), 'vorheriger Stand ist Sicherung');
  }
});

/** Cloud im Speicher: Zeilen wie in nebelakten_saves (payload als JSON, client_saved_at aus savedAt, Vorgänger in prev_payload). */
function cloud() {
  const rows = new Map();
  return {
    rows: () => [...rows.values()].map(({ payload, prev_payload, ...r }) => r),
    upload: async (n, stand) => {
      const alt = rows.get(n);
      rows.set(n, { slot: n, save_rev: stand.rev ?? 0, client_saved_at: new Date(stand.savedAt ?? Date.now()).toISOString(), payload: JSON.stringify(stand), prev_payload: alt?.payload ?? null });
    },
    download: async (n) => JSON.parse(rows.get(n)?.payload ?? 'null'),
  };
}
const io = (saves, c) => ({
  local: (n) => saves.valid(n), localRaw: (n) => saves.raw(n),
  writeLocal: (n, stand) => saves.write(n, stand, { keepTime: true }), backupLocal: (n, raw) => saves.saveBackup(n, raw, { force: true }),
  download: c.download, upload: c.upload,
});

test('Cloud: Stand auf Gerät A spielen, auf Gerät B weiterspielen und zurück; der ältere bleibt jeweils als Sicherung', async () => {
  const c = cloud();
  const a = createSaves(speicher(), { rev: SAVE_REV });
  const b = createSaves(speicher(), { rev: SAVE_REV });
  const opts = { rev: SAVE_REV };
  // A spielt Koop-Calderwick, B hat einen alten Stand auf Platz 1
  assert.ok(b.write(1, { ...heute('k1_frisch'), savedAt: 1000 }, { keepTime: true }));
  const sA = laden(heute('k4_calderwick_koop'));
  sA.setGrad('schwer');
  assert.ok(a.write(1, sA.serialize({ x: 3, y: 4 })));
  let r = await runSync([1, 2, 3], c.rows(), io(a, c), opts);
  assert.deepEqual(r.filter((x) => x.act !== 'none').map((x) => [x.n, x.act, x.ok]), [[1, 'upload', true]]);
  r = await runSync([1, 2, 3], c.rows(), io(b, c), opts);
  assert.deepEqual(r.filter((x) => x.act !== 'none').map((x) => [x.n, x.act, x.ok]), [[1, 'download', true]]);
  assert.equal(b.backup(1).map, heute('k1_frisch').map, 'B behält den alten Stand als Sicherung');
  const sB = laden(b.read(1));
  assert.equal(sB.grad(), 'schwer');
  assert.deepEqual(speichern(sB, { x: 3, y: 4 }), speichern(sA, { x: 3, y: 4 }));
  // B spielt weiter, lädt hoch; A holt den neueren Stand
  sB.money += 123;
  assert.ok(b.write(1, { ...sB.serialize({ x: 9, y: 9 }), savedAt: a.read(1).savedAt + 5000 }, { keepTime: true }));
  await runSync([1, 2, 3], c.rows(), io(b, c), opts);
  r = await runSync([1, 2, 3], c.rows(), io(a, c), opts);
  assert.deepEqual(r.filter((x) => x.act !== 'none').map((x) => [x.n, x.act]), [[1, 'download']]);
  assert.equal(laden(a.read(1)).money, sB.money);
  assert.equal(a.backup(1).money, sA.money);
  // gleich alt: nichts mehr zu tun
  r = await runSync([1, 2, 3], c.rows(), io(a, c), opts);
  assert.ok(r.every((x) => x.act === 'none'));
});

test('Cloud: Stand aus einer neueren Spielversion wird nie heruntergeladen, alte Stände ohne Zeitstempel laden hoch', () => {
  const row = { slot: 1, save_rev: SAVE_REV + 1, client_saved_at: new Date(Date.now() + 60000).toISOString() };
  assert.equal(planSlot(heute('k1_frisch'), row, { rev: SAVE_REV }), 'newer-version');
  assert.equal(planSlot(null, row, { rev: SAVE_REV }), 'newer-version');
  const ohne = structuredClone(FIXTURES[0].staende.k1_frisch);
  assert.equal(ohne.savedAt, undefined);
  assert.equal(planSlot(ohne, null, { rev: SAVE_REV }), 'upload');
  assert.equal(planSlot(ohne, { slot: 1, save_rev: SAVE_REV, client_saved_at: new Date(5000).toISOString() }, { rev: SAVE_REV }), 'download');
});

test('Gespeicherte Stände tragen Version und Revision', () => {
  const d = speichern(laden(heute('k1_frisch')));
  assert.equal(d.v, SAVE_VERSION);
  assert.equal(d.rev, SAVE_REV);
});
