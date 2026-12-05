// Chronik (data/chronik.js, core/Chronik.js, ui/ChronikUi.js): Geschichte als Zeitung, aus dem Spielstand gelesen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { chronikDaten } from '../src/core/Chronik.js';
import { chronikHtml, eintragZeilen, chronikDateiname, kapitelBildUrl } from '../src/ui/ChronikUi.js';
import { CHRONIK_UI, chronikWoerterbuch } from '../src/data/chronik.js';
import { durchspiel } from '../tools/vm/durchspiel.mjs';

const content = loadContent();
const fresh = () => new GameState(content);
const kap = (d, n) => d.kapitel.find((k) => k.n === n);

test('Chronik: frischer Spielstand zeigt Kapitel 1 ohne Einträge und alle Rubriken', () => {
  const s = fresh();
  const d = chronikDaten(s);
  assert.deepEqual(d.kapitel.map((k) => k.n), [1]);
  assert.ok(d.leer && kap(d, 1).laufend && !kap(d, 1).fertig);
  assert.equal(d.spieler.length, 1);
  const html = chronikHtml(d);
  for (const k of ['zeitung', 'zeitleiste', 'pfad', 'rivale', 'begleiter_titel', 'zahlen', 'kein_kapitel', 'kein_rivale']) assert.ok(html.includes(CHRONIK_UI[k][0]), k);
  assert.match(chronikDateiname(new Date(2026, 10, 29, 20, 5)), /^nebelakten-chronik-20261129-2005\.png$/);
});

test('Chronik: gelöste Fälle landen im richtigen Kapitel, Kapitelfinale ist ein Wendepunkt mit Ende und Bild', () => {
  const s = fresh();
  s.endings = { case_01: 'c1_good', case_09: 'c9_perfect', kapitel2: Object.keys(content.endings).find((id) => content.endings[id].case === 'kapitel2') };
  s.flags.add('kapitel1_done');
  s.flags.add('kapitel2_done');
  const d = chronikDaten(s);
  assert.deepEqual(d.kapitel.map((k) => k.n), [1, 2, 3]);
  assert.ok(kap(d, 1).fertig && kap(d, 2).fertig && kap(d, 3).laufend);
  const k1 = kap(d, 1).eintraege;
  assert.deepEqual(k1.map((e) => [e.art, e.fall]), [['fall', 'case_01'], ['wende', 'case_09']]);
  assert.equal(k1[1].text, content.endings.c9_perfect.title);
  assert.ok(k1[1].zusammenfassung.length > 20);
  // Die Antwort, die zum Ende führte, steht als Entscheidung dabei
  assert.ok(k1[1].wahl.some((w) => /Spiegel/.test(w)), JSON.stringify(k1[1].wahl));
  assert.equal(kap(d, 2).eintraege[0].art, 'wende');
  assert.ok(kapitelBildUrl(kap(d, 1)));
  assert.ok(kapitelBildUrl(kap(d, 3)).includes('kapitel3_karte'));
  const html = chronikHtml(d);
  assert.ok(html.includes(CHRONIK_UI.wende[0]) && html.includes(CHRONIK_UI.abgeschlossen[0]) && html.includes(CHRONIK_UI.laeuft[0]));
});

test('Chronik: Aufstiege je Kapitel aus der Statistik, Stufenleiter des Pfades', () => {
  const s = fresh();
  s.pathway = { id: 'laterne', seq: 9, digestion: 0 };
  s.statistik().lauf = null;
  s.statZaehler(1);
  s.pathway.seq = 7;
  s.flags.add('kapitel1_done');
  const d = chronikDaten(s);
  const auf = kap(d, 1).eintraege.find((e) => e.art === 'aufstieg');
  assert.deepEqual([auf.von, auf.bis], [9, 7]);
  assert.equal(auf.titel, content.pathways.laterne.seqs[7].name);
  assert.deepEqual(eintragZeilen(auf).kopf, ['Seq 9 → Seq 7', auf.titel]);
  const p = d.spieler[0].pfad;
  assert.deepEqual(p.leiter.map((l) => l.seq), [9, 8, 7]);
  assert.equal(p.seqName, content.pathways.laterne.seqs[7].name);
  // Im neuen Kapitel: noch kein Aufstieg
  assert.ok(!kap(d, 2).eintraege.some((e) => e.art === 'aufstieg'));
  s.pathway.seq = 6;
  assert.equal(kap(chronikDaten(s), 2).eintraege.find((e) => e.art === 'aufstieg').von, 7);
});

test('Chronik: Koop mit zwei Spielern, Rivale, Gefährten und Einzelgänger', () => {
  const s = fresh();
  s.addP2();
  s.pathway = { id: 'eisen', seq: 6, digestion: 0 };
  s.p2.pathway = { id: 'schluessel', seq: 5, digestion: 0 };
  s.setPlayerName(1, 'Ada');
  s.rivalen = { p1: { pid: 'waage', getroffen: true, status: 'verbuendet', siege: 2, niederlagen: 1, seq: 6 } };
  s.bonds.zunder = 3;
  const loner = Object.keys(content.loners?.list ?? {})[0];
  if (loner) s.flags.add(`${loner}_freund`);
  s.flags.add('k2_arrived');
  s.flags.add('kapitel1_done');
  const d = chronikDaten(s);
  assert.ok(d.koop);
  assert.deepEqual(d.spieler.map((p) => p.name), ['Ada', 'Spieler 2']);
  assert.equal(d.spieler[1].pfad.seq, 5);
  assert.equal(d.spieler[0].rivale.status, 'verbuendet');
  assert.equal(d.spieler[1].rivale, null);
  assert.ok(d.begleiter.some((b) => b.id === 'zunder' && b.art === 'gefaehrte' && b.wert === 3));
  if (loner) assert.ok(d.begleiter.some((b) => b.id === loner && b.status === 'freund'));
  assert.ok(kap(d, 2).eintraege.some((e) => e.art === 'begleiter' && e.id === 'zunder'));
  const html = chronikHtml(d);
  assert.ok(html.includes(CHRONIK_UI.kicker_koop[0]) && html.includes(CHRONIK_UI.rivale_verbuendet[0]));
  s.setPlayerName(1, '');
});

test('Chronik: nach dem Spielende (Varrowmouth) alle Kapitel, Ende als Wendepunkt', () => {
  const { state: s } = durchspiel({ ende: 'k6_ende_koenig' });
  const d = chronikDaten(s);
  assert.ok(d.spielEnde);
  assert.equal(d.ende, 'k6_ende_koenig');
  assert.equal(d.kapitel.at(-1).n, 7);
  const w = kap(d, 7).eintraege.find((e) => e.fall === 'kapitel6');
  assert.equal(w.art, 'wende');
  assert.equal(w.text, content.endings.k6_ende_koenig.title);
  assert.ok(chronikHtml(d).includes(CHRONIK_UI.ausgabe_ende[0]));
});

test('Chronik: alle alten Spielstände öffnen ohne Fehler', () => {
  const DIR = new URL('./fixtures/alte_spielstaende/', import.meta.url);
  let n = 0;
  for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
    const fx = JSON.parse(readFileSync(new URL(f, DIR), 'utf8'));
    for (const [name, data] of Object.entries(fx.staende)) {
      const s = fresh();
      assert.equal(s.load(structuredClone(data)), true, name);
      const d = chronikDaten(s);
      assert.ok(d.kapitel.length >= 1, name);
      assert.ok(chronikHtml(d).length > 500, name);
      if (data.flags.includes('kapitel1_done')) assert.ok(kap(d, 1).fertig, name);
      n++;
    }
  }
  assert.ok(n >= 50);
});

test('Chronik: englisches Wörterbuch deckt alle festen Texte, Menü und Endkarte führen hin', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/chronik.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, chronikWoerterbuch(), 'node tools/i18n-chronik.mjs ausführen');
  for (const [de, eng] of Object.values(CHRONIK_UI)) assert.equal(en[de], eng, de);
  const titel = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  assert.match(titel, /item\('chronik'/);
  assert.match(titel, /a === 'chronik'/);
  const abspann = readFileSync(new URL('../src/ui/AbspannUi.js', import.meta.url), 'utf8');
  assert.match(abspann, /data-act="chronik"/);
  const ui = readFileSync(new URL('../src/ui/Ui.js', import.meta.url), 'utf8');
  assert.match(ui, /this\.modal === 'chronik'\) handled = chronikKey/);
});
