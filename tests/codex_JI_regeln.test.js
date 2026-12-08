import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parseAst } from 'rollup/parseAst';
import { loadContent } from './helpers.js';
import * as kampfWerte from '../src/core/kampfWerte.js';
import { speichereWeltstand } from '../src/core/Spielstaende.js';
import { SEQ1_BEYONDER, SEQ1_STUFE } from '../src/data/seq1Beyonder.js';

const content = loadContent();
const daten = new URL('../src/data/', import.meta.url);

// Kurze, ortsgebundene Belege: „Sie haben“ meint hier jeweils Dritte.
const ausnahmen = {
  'case_05.json': ['Sie haben gesungen'],
  'dialogues/factions.json': ['Sie haben mich jeden Tag gezeichnet'],
  'dialogues/hafen.json': ['Sie haben gesagt, ich muss mitsingen'],
  'einwohnerGeplauder.js': ['Sie haben mich heute nach einem Tag gefragt'],
  'heimkehr.js': ['Sie haben die Kapelle wieder aufgebaut', 'Sie haben das Feuer in Laternen abgefüllt'],
  'lagerfeuer.js': ['Sie haben Feierabend gemacht'],
  'packs/sekten/figuren.json': ['Sie haben ihre Plätze an der Boje eingekerbt', 'Sie haben die Tür markiert'],
  'traeume.js': ['Sie haben die letzte Strophe noch nicht geschrieben'],
  'varrowmouth.js': ['Sie haben gelernt, wer im Schlick stecken bleibt'],
  'wexmoor.json': ['Sie haben gesagt, das Lichtamt', 'Sie haben dem Moor nichts gegeben', 'Sie haben über dich ein ganzes Fach'],
  'zweiterAufstieg.js': ['Sie haben Zeit.', 'Sie haben die Leitung abgedreht'],
  // Zitate an andere Figuren: Kundenbrief, Kurnotiz, alter Fahrschein und Gebote an Vance.
  'packs/fasserin_auftrag/lesestuecke.json': ['gesagt, Sie seien', 'auf Ihrer Seite', 'nennen Sie bei meiner', 'dürfen Sie mir dann vorlesen'],
  'packs/k5_nebenquests/lesestuecke.json': ['Welches Vertrauen meinen Sie?'],
  'packs/kg_nebenquests/platzierung.json': ['wecken Sie mich am Tor'],
  'packs/fahrende_auktion/bieter.json': ['Nehmen Sie meinen Betrag auf', 'schreiben Sie mein nächstes Gebot auf', 'lassen Sie das Tuch darauf'],
};

function* texte(wert) {
  if (typeof wert === 'string') yield wert;
  else if (wert && typeof wert === 'object') {
    for (const kind of Object.values(wert)) yield* texte(kind);
  }
}

function* jsonTexte(datei, quelle) {
  const daten = JSON.parse(quelle);
  if (datei === 'packs/k6_figuren/npcs.json') {
    // varrowmouth.js verwirft „cx“ (Redaktionsnotizen) beim Einlesen der Figuren.
    for (const { cx, ...figur } of Object.values(daten)) yield* texte(figur);
  } else yield* texte(daten);
}

// JS-Daten enthalten auch generierte Texte und Kommentare. Der mit Vite installierte
// Parser liefert nur Zeichenketten und die Textteile von Template-Literalen.
function* jsTexte(knoten) {
  if (!knoten || typeof knoten !== 'object') return;
  if (knoten.type === 'Literal' && typeof knoten.value === 'string') yield knoten.value;
  else if (knoten.type === 'TemplateElement') yield knoten.value.cooked ?? knoten.value.raw;
  else for (const kind of Object.values(knoten)) yield* jsTexte(kind);
}

function* datendateien(pfad = '') {
  for (const eintrag of readdirSync(new URL(pfad, daten), { withFileTypes: true })) {
    const name = pfad + eintrag.name;
    if (eintrag.isDirectory()) yield* datendateien(name + '/');
    else if (/\.(json|m?js)$/.test(name)) yield name;
  }
}

test.todo('Spieltexte und Dialogoptionen duzen den Spieler', () => {
  const treffer = [];
  // Großschreibung mitten im Satz, Verb vor „Sie“ und typische Satzanfänge.
  const anrede = /\bIhnen\b|[\p{Ll},]\s+(?:Sie|Ihr(?:e[nrms]?)?)\b|\b[\p{L}]+en Sie\b|\bSie (?:haben\b|(?:müssen|dürfen|können|sollen|sind) (?:Ihr|mir\b|der Ermittler\b))|\bIhr(?:en)? Auftrag\b/u;
  for (const datei of datendateien()) {
    const quelle = readFileSync(new URL(datei, daten), 'utf8');
    const inhalte = datei.endsWith('.json') ? jsonTexte(datei, quelle) : jsTexte(parseAst(quelle));
    for (let text of inhalte) {
      for (const erlaubt of ausnahmen[datei] ?? []) text = text.replace(erlaubt, '');
      const fund = anrede.exec(text);
      if (fund) treffer.push(datei + ': ' + text.slice(Math.max(0, fund.index - 16), fund.index + 60));
    }
  }
  assert.deepEqual(treffer, []);
});

test('Nur Starling, Ismay und der Spieler dürfen Sequenz 1 haben, Engel haben Sequenz 2', () => {
  const erlaubt = new Set(['starling', 'starling_fight', 'starling_stern', 'ds_starling', 'ds_starling_gestalt',
    'hs_starling', 'hs2_starling', 'hs2_starling_gestalt', 'ismay', 'ismay_koenigin', 'spieler', 'player']);
  for (const figuren of [content.encounters, content.npcs, content.loners.list]) {
    for (const [id, figur] of Object.entries(figuren)) {
      for (const feld of ['seq', 'sequence']) {
        if (figur[feld] == null) continue;
        const seq = Number(figur[feld]);
        assert.ok(seq !== 1 || erlaubt.has(id), id + '.' + feld + ' = 1');
        if (/\bEngel\b/i.test([figur.name, figur.role, figur.rank].join(' '))) {
          assert.equal(seq, 2, id + '.' + feld);
        }
      }
    }
  }
  // tier_seq und min_seq regeln die Kampfstärke. Die Figurenstufe der
  // Briarholter Engel wird beim Zusammenstellen ihrer NPC-Rolle eingesetzt.
  assert.equal(SEQ1_STUFE, 2);
  for (const pfad of Object.keys(SEQ1_BEYONDER)) {
    assert.match(content.npcs['s1b_' + pfad].role, /\bSequenz 2\b/, pfad);
  }
  for (const id of ['hs2_engel_1', 'hs2_engel_2', 'hs2_engel_3']) {
    assert.equal(content.encounters[id].tier_seq, 2, id);
  }
});

test('Kampfwerte exportieren keinen festen Höchstschaden je Treffer', () => {
  for (const [name, wert] of Object.entries(kampfWerte)) {
    if (/(?:schaden|damage|dmg|treffer|hit(?!s))/i.test(name) && /(?:deckel|cap|limit|max|höchst|hoechst)/i.test(name)) {
      assert.ok(wert == null || wert === Infinity, name + ' = ' + wert);
    }
  }
});

test('Seq-4-Formeln stehen weder im Pfadhandel noch im gewöhnlichen Händlerangebot', () => {
  const formeln = new Set(Object.keys(content.items).filter(id => {
    const item = content.items[id];
    return item.kind === 'formula' && Number(item.seq) === 4;
  }));
  assert.ok(formeln.size > 0);
  function pruefe(id, herkunft) {
    assert.ok(!formeln.has(id), herkunft + ' bietet ' + id + ' an');
  }
  for (const angebot of content.pfadHandel.offers) pruefe(angebot.item, angebot.npc);
  for (const [id, laden] of Object.entries(content.market.merchants)) {
    for (const angebot of laden.stock) pruefe(angebot.item, id);
  }
  // Vances reisende Auktion nutzt die Zirkelmechanik, ist aber ein öffentlicher Markt.
  for (const auktion of Object.values(content.fa2Circles)) {
    for (const bieter of auktion.members) {
      for (const angebot of bieter.offers) pruefe(angebot.item, bieter.id);
    }
  }
  for (const id of Object.keys(content.loners.list)) {
    const dialog = content.dialogues[content.npcs[id]?.dialogue ?? id];
    for (const knoten of Object.values(dialog?.nodes ?? {})) {
      for (const ware of Object.keys(knoten.gives_items ?? {})) pruefe(ware, id);
    }
  }
});

test('Die Welt lässt sich erst nach dem Kampf wieder speichern, auch im Koop', () => {
  let geschrieben = 0;
  const saves = { write() { geschrieben++; return true; } };
  const state = { serialize: () => ({}) };
  for (const szene of ['combat', 'combat2']) {
    for (const status of ['aktiv', 'pausiert']) {
      const szenen = {
        isActive: key => key === szene && status === 'aktiv',
        isPaused: key => key === szene && status === 'pausiert',
        getScene: () => null,
      };
      assert.equal(speichereWeltstand(saves, 1, state, szenen), null, szene + ' ' + status);
    }
  }
  assert.equal(geschrieben, 0);
  assert.equal(speichereWeltstand(saves, 1, state, { isActive: () => false, isPaused: () => false, getScene: () => null }), true);
  assert.equal(geschrieben, 1);
});

test.todo('Nur Marlowe gibt Ermittlungstipps, persönlich oder per Telegramm', () => {
  const marlowe = new Set(['marlowe', 'marlowe_telegramm']);
  const fremde = [];
  for (const [id, dialog] of Object.entries(content.dialogues)) {
    for (const [knoten, daten] of Object.entries(dialog.nodes)) {
      if (daten.hint && !marlowe.has(id)) fremde.push(id + '.' + knoten);
    }
  }
  for (const [id, npc] of Object.entries(content.npcs)) {
    if (!marlowe.has(id) && marlowe.has(npc.dialogue)) {
      fremde.push(id + ' verwendet ' + npc.dialogue);
    }
  }
  assert.deepEqual(fremde, []);
});
