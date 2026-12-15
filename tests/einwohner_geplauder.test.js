// Mehr Geplauder der Einwohner (data/einwohnerGeplauder.js): Sätze und Gespräche je Stadt, die auf Lage, Taten, Kapitel und Ruf reagieren
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { GameState } from '../src/core/GameState.js';
import { DAY_NIGHT_SECONDS } from '../src/core/Clock.js';
import {
  EG_KARTEN, EG_DATEN, egWoerterbuch, egAllePaare, egSaetze, egGespraeche, egPasst, egFrisch,
} from '../src/data/einwohnerGeplauder.js';

const content = loadContent();
const { ALLE, SAETZE, GESPRAECHE } = EG_DATEN;
const STAEDTE = Object.keys(EG_KARTEN);

/** Spielstand in einer Stadt; Wetter und Nebelnacht fest vorgegeben. */
function stand({ map = 'altmarkt', flags = [], playTime = 60, wetter = 'klar', nebel = false } = {}) {
  const s = new GameState(content);
  s.map = map;
  s.playTime = playTime;
  for (const f of flags) s.flags.add(f);
  s.wetter = () => wetter;
  s.nebelnacht = () => nebel;
  return s;
}

test('Geplauder: englisches Wörterbuch ist vollständig und deckt sich mit den Daten', () => {
  const json = JSON.parse(readFileSync(new URL('../src/i18n/en/einwohner_geplauder.json', import.meta.url), 'utf8'));
  assert.deepEqual(json, egWoerterbuch());
  for (const [de, en] of egAllePaare()) {
    assert.ok(de && en && de !== en, de);
    assert.equal(json[de], en, `doppelter deutscher Satz mit anderer Übersetzung: ${de}`);
  }
});

test('Geplauder: kein Widerspruch zu anderen Wörterbüchern', () => {
  const eigen = egWoerterbuch();
  const dir = new URL('../src/i18n/en/', import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && x !== 'einwohner_geplauder.json')) {
    const o = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    for (const [de, en] of Object.entries(eigen)) if (o[de] !== undefined) assert.equal(o[de], en, `${f}: ${de}`);
  }
});

test('Geplauder: jede Stadt bekommt deutlich mehr Sätze und Gespräche', () => {
  for (const st of STAEDTE) {
    assert.ok((SAETZE[st] ?? []).length >= 14, `${st}: Sätze`);
    assert.ok((GESPRAECHE[st] ?? []).length >= 8, `${st}: Gespräche`);
  }
  assert.ok(GESPRAECHE.schenke.length >= 8);
  assert.ok(ALLE.length >= 15);
  for (const l of Object.values(GESPRAECHE)) for (const g of l) assert.ok(g.zeilen.length >= 2 && g.zeilen.length <= 4);
});

test('Geplauder: alle Bedingungen zeigen auf vorhandene Quests, Enden und Flags', () => {
  const quelle = readdirSync(new URL('../src/', import.meta.url), { recursive: true })
    .filter((f) => /\.(js|json)$/.test(f) && !f.endsWith('einwohnerGeplauder.js') && !f.includes('i18n'))
    .map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')).join('\n');
  const eintraege = [...ALLE, ...Object.values(SAETZE).flat(), ...Object.values(GESPRAECHE).flat()];
  let bedingt = 0;
  for (const e of eintraege) {
    const ifs = [e.if, e.hide].filter(Boolean);
    for (const o of ifs) {
      for (const q of [...(o.requires_quests_done ?? []), ...(o.requires_quests_active ?? [])]) assert.ok(content.quests[q], `Quest ${q}`);
      for (const f of o.requires_flags ?? []) assert.ok(quelle.includes(f), `Flag ${f}`);
    }
    for (const id of e.ende ?? []) assert.ok(content.endings[id], `Ende ${id}`);
    if (e.if || e.wann || e.wetter || e.ende || e.rivalenstand || e.nebelnacht !== undefined) bedingt++;
  }
  assert.ok(bedingt / eintraege.length > 0.8, 'fast alles reagiert auf Lage, Taten oder Ruf');
});

test('Geplauder: Tageszeit, Wetter und Nebelnacht wählen die passenden Sätze', () => {
  const morgen = egSaetze(stand({ playTime: 10 }), 'kettlegate');
  const nacht = egSaetze(stand({ playTime: DAY_NIGHT_SECONDS + 10 }), 'kettlegate');
  assert.ok(morgen.includes('Früh auf den Beinen, was? Die Stadt schläft noch halb.'));
  assert.ok(!nacht.includes('Früh auf den Beinen, was? Die Stadt schläft noch halb.'));
  assert.ok(nacht.includes('Die Constables gehen nachts nur noch zu zweit.'));
  const regen = egSaetze(stand({ wetter: 'regen' }), 'kettlegate');
  assert.ok(regen.includes('Regen auf Ruß. Morgen ist die ganze Stadt grau gestreift.'));
  assert.ok(!egSaetze(stand(), 'kettlegate').includes('Regen auf Ruß. Morgen ist die ganze Stadt grau gestreift.'));
  const nebel = egSaetze(stand({ wetter: 'nebel', nebel: true, playTime: DAY_NIGHT_SECONDS + 10 }), 'kettlegate');
  assert.ok(nebel.includes('Nebelnacht. Wer jetzt noch draußen ist, hat einen Grund.'));
  assert.ok(!nebel.includes('Bei Nebel sind alle Gesichter gleich. Das gefällt nicht jedem.'), 'in der Nebelnacht keine gewöhnlichen Wettersätze');
});

test('Geplauder: Taten, Kapitel, Ruf und Fahndung schalten Sätze frei', () => {
  const s = stand();
  const satz = 'Die Gaslaternen in Ashgrove brennen wieder. Wer hätte das gedacht.';
  assert.ok(!egSaetze(s, 'kettlegate').includes(satz));
  s.quests.case_01 = 'done';
  assert.ok(egSaetze(s, 'kettlegate').includes(satz));
  s.endings.kapitel1 = 'c9_vey';
  assert.ok(egSaetze(s, 'kettlegate').includes('Sie suchen Miriam Vey. Für was, weiß keiner so genau.'));
  s.honor = 80;
  assert.ok(egSaetze(s, 'kettlegate').includes('Mit dir legt sich keiner mehr an, hört man.'));
  assert.ok(!egSaetze(s, 'kettlegate').includes('Neu hier? Dann pass auf deine Taschen auf.'));
  s.flags.add('kapitel2_done');
  assert.ok(egSaetze(s, 'kettlegate').includes('Du warst doch fort, in Wexmoor? Man riecht das Moor noch an dir.'));
  // Der Rivale nur, wenn man ihm begegnet ist
  assert.ok(!egSaetze(s, 'kettlegate').some((t) => t.startsWith('Vorhin hat einer nach dir gefragt')));
  s.rivalen = { p1: { getroffen: true, status: 'rivale' } };
  assert.ok(egSaetze(s, 'kettlegate').some((t) => t.startsWith('Vorhin hat einer nach dir gefragt')));
});

test('Geplauder: Städte reden erst nach der Ankunft über dich, Gespräche reagieren ebenso', () => {
  const s = stand({ map: 'wx_salzmarkt' });
  assert.deepEqual(egSaetze(s, 'wexmoor'), []);
  assert.deepEqual(egGespraeche(s, 'wexmoor'), []);
  s.flags.add('k2_arrived');
  assert.ok(egSaetze(s, 'wexmoor').length > 3);
  s.flags.add('k2_zunder_free');
  assert.ok(egGespraeche(s, 'wexmoor').some((z) => z[0] === 'Die Zelle im Wachhaus ist leer.'));
  // Schenke: eigene Gespräche plus die der Stadt
  const k = stand({ map: 'tavern', wetter: 'regen', playTime: DAY_NIGHT_SECONDS * 0.8 });
  const g = egGespraeche(k, 'kettlegate', true);
  assert.ok(g.some((z) => z[0] === 'Draußen schüttet es wie aus Kübeln.'));
  assert.ok(g.some((z) => z[0] === 'Wieder Regen.'));
});

test('Geplauder: das Gerede der stehenden Figuren hängt auf den öffentlichen Karten und prüft die Lage mit', () => {
  for (const [st, karten] of Object.entries(EG_KARTEN)) {
    for (const k of karten) {
      assert.ok(content.maps[k], `${st}: Karte ${k} fehlt`);
      const city = content.maps[k].city ?? 'kettlegate';
      assert.equal(city, st, k);
      const eg = (content.gossip[st]?.[k] ?? []).filter((g) => g.eg);
      assert.ok(eg.length >= (SAETZE[st].length + ALLE.length), `${k}: Gerede`);
    }
  }
  assert.ok(content.gossip.briarholt.bh_kesselgrund__warm.some((g) => g.eg), 'Briarholt: auch die warme Fassung');
  const s = stand({ playTime: DAY_NIGHT_SECONDS + 10 });
  const passend = content.gossip.kettlegate.altmarkt.filter((g) => s.meets(g) && (!g.eg || egPasst(s, g)));
  assert.ok(passend.some((g) => g.text === 'Die Constables gehen nachts nur noch zu zweit.'));
  assert.ok(!passend.some((g) => g.text === 'Am Altmarkt ist um diese Zeit kein Durchkommen.'));
  // Wexmoorer Gerede braucht die Ankunft
  const w = stand({ map: 'wx_salzmarkt' });
  assert.ok(!content.gossip.wexmoor.wx_salzmarkt.filter((g) => g.eg).some((g) => w.meets(g) && egPasst(w, g)));
});

test('Geplauder: frische Wahl meidet zuletzt Gehörtes', () => {
  const liste = ['a', 'b', 'c'];
  for (let i = 0; i < 30; i++) assert.equal(egFrisch(liste, ['a', 'b']), 'c');
  assert.ok(liste.includes(egFrisch(liste, liste)), 'alles gehört: trotzdem eine Wahl');
  assert.equal(egFrisch([], []), null);
  const g = [['x', 'y'], ['z', 'w']];
  for (let i = 0; i < 20; i++) assert.equal(egFrisch(g, ['x'])[0], 'z');
});
