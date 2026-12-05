// Spoiler-Erfolge geheim + Testmodus zeigt alle (Seb 04.12.2026).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { resetErfolgeProfile, loadProfile, setErfolgBackend } from '../src/core/Erfolge.js';
import { erfolgeSeite } from '../src/ui/ErfolgeUi.js';
import { ERFOLGE } from '../src/data/erfolge.js';
import { loadContent } from './helpers.js';

const content = loadContent();
beforeEach(() => resetErfolgeProfile());

test('Erfolge: Spoiler (Kapitelenden, Bosse, Seq 4–1, Starling) sind versteckt, Einstieg bleibt offen', () => {
  const geheim = new Set(ERFOLGE.filter((e) => e.versteckt).map((e) => e.id));
  for (const id of ['erf_kapitel_2', 'erf_kapitel_3', 'erf_kapitel_4', 'erf_kapitel_5', 'erf_thron', 'erf_varrowmouth',
    'erf_irrtum_berichtigt', 'erf_grauspaeher_sieg', 'erf_sequenz_4', 'erf_sequenz_3', 'erf_sequenz_2', 'erf_sequenz_1',
    'erf_kreaturform', 'erf_heimkehr', 'erf_starling_k1', 'erf_starling_k3', 'erf_koop_varrowmouth']) assert.ok(geheim.has(id), id);
  for (const id of ['erf_fall_1', 'erf_sequenz_8', 'erf_sequenz_5', 'erf_online']) assert.ok(!geheim.has(id), id);
});

test('Erfolge: versteckte zeigen weder Name noch Text, bis sie frei sind', () => {
  const s = new GameState(content);
  const html = erfolgeSeite(s);
  for (const e of ERFOLGE.filter((d) => d.versteckt)) {
    assert.ok(!html.includes(`<b>${e.name.de}</b>`), e.id);
    assert.ok(!html.includes(e.text.de), e.id);
  }
});

test('Testmodus: alle Erfolge sichtbar, aber nichts ins Profil oder an Steam', () => {
  const unlocked = [];
  setErfolgBackend({ unlock: (a) => unlocked.push(a) });
  try {
    const s = new GameState(content);
    s.testmodus = true;
    s.flags.add('case_01_closed'); s.flags.add('kapitel3_done');
    s.checkErfolge(); s.checkErfolge();
    const st = s.erfolgeStand();
    assert.equal(st.slot, ERFOLGE.length);
    assert.equal(st.gesamt, ERFOLGE.length);
    const html = erfolgeSeite(s);
    assert.ok(!html.includes('Geheimer Erfolg'));
    assert.ok(html.includes('Der Fahrschein'));
    assert.deepEqual(loadProfile().ids, []);
    assert.deepEqual(s.erfolgeSlot, []);
    assert.deepEqual(unlocked, []);
    // Normaler Spielstand danach: nichts übernommen
    const n = new GameState(content);
    assert.equal(n.erfolgeStand().gesamt, 0);
  } finally { setErfolgBackend(null); }
});

test('Testmodus: Galerie, Lexikon, Bestiarium und Abspann zeigen alles, Galerie-Profil bleibt leer', async () => {
  const { setGalerieTest, galerieProfil, galerieZuruecksetzen, galerieMerke, galerieNachtragen } = await import('../src/core/Galerie.js');
  const { galerieListe } = await import('../src/ui/GalerieUi.js');
  const { abspannVerfuegbar } = await import('../src/core/Abspann.js');
  galerieZuruecksetzen();
  const s = new GameState(content);
  setGalerieTest(() => s.testmodus);
  try {
    assert.ok(galerieListe('szenen', { content }).some((e) => !e.frei));
    s.testmodus = true;
    for (const b of ['bilder', 'szenen', 'musik', 'figuren']) assert.ok(galerieListe(b, { content }).every((e) => e.frei), b);
    s.flags.add('zw_test'); s.flags.add('kapitel1_done');
    assert.equal(galerieNachtragen(s), false);
    assert.equal(galerieMerke('musik', 'irgendwas'), false);
    assert.deepEqual(galerieProfil().szenen, []);
    assert.deepEqual(galerieProfil().musik, []);
    assert.ok(s.lexikonListe().every((g) => g.eintraege.every((e) => e.frei)));
    assert.ok(abspannVerfuegbar(s));
    const id = Object.keys(content.encounters).find((k) => !content.encounters[k].practice);
    const st = s.bestiarStufe(id);
    assert.ok(st.info && st.beute && st.schwaechen);
    s.testmodus = false;
    assert.ok(galerieListe('szenen', { content }).some((e) => !e.frei));
  } finally { setGalerieTest(null); galerieZuruecksetzen(); }
});

test('Testmodus im Hauptmenü: ohne geladenen Stand reicht die Anzeige-Quelle; Träume zeigen alle festen Bilder', async () => {
  const { setTestAnzeige } = await import('../src/core/Testmodus.js');
  const { setGalerieTest, galerieZuruecksetzen } = await import('../src/core/Galerie.js');
  const { galerieListe, alleTraeume } = await import('../src/ui/GalerieUi.js');
  galerieZuruecksetzen();
  const s = new GameState(content); // Hauptmenü: kein Testmodus im Stand
  let menue = true;
  setTestAnzeige(() => menue);
  setGalerieTest(() => menue);
  try {
    assert.equal(s.erfolgeStand().gesamt, ERFOLGE.length);
    assert.ok(!erfolgeSeite(s, { modus: 'titel' }).includes('Geheimer Erfolg'));
    s.flags.add('case_01_closed');
    assert.deepEqual(s.checkErfolge(), []);
    assert.deepEqual(loadProfile().ids, []);
    assert.ok(alleTraeume().length > 100);
    assert.ok(galerieListe('traeume', { content }).length >= alleTraeume().length);
    menue = false;
    assert.equal(s.erfolgeStand().gesamt, 0);
    assert.equal(galerieListe('traeume', { content }).length, 0);
  } finally { setTestAnzeige(null); setGalerieTest(null); galerieZuruecksetzen(); }
});

test('Runde 2: neue Erfolge greifen (Enden, Kettlegate, Bestiarium, Geld, Koop Dunscar), Würdig ist geheim', () => {
  const s = new GameState(content);
  const ids = () => s.checkErfolge({ silent: true }).map((d) => d.id);
  s.endings = { case_01: 'c1_good', case_02: 'c2_perfect', case_03: 'c3_perfect', case_04: 'c4_perfect', case_05: 'c5_perfect', case_06: 'c6_perfect', case_07: 'c7_wren', case_08: 'c8_perfect', case_09: 'c9_perfect', kapitel6: 'k6_ende_wuerdig' };
  s.money = 2500;
  let neu = ids();
  for (const id of ['erf_lueckenlos', 'erf_wuerdig', 'erf_volle_kasse']) assert.ok(neu.includes(id), id);
  assert.ok(!neu.includes('erf_schwarzer_vermerk'));
  s.endings.case_02 = 'c2_anselm';
  assert.ok(ids().includes('erf_schwarzer_vermerk'));
  const w = ERFOLGE.find((e) => e.id === 'erf_wuerdig');
  assert.ok(w.versteckt);
  const k = new GameState(content);
  k.addP2();
  k.erfolgAbschluss(['kapitel3_done']);
  k.flags.add('kapitel3_done');
  assert.ok(k.checkErfolge({ silent: true }).some((d) => d.id === 'erf_koop_dunscar'));
});
