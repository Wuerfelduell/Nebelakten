import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { loadContent } from './helpers.js';
import * as kampfWerte from '../src/core/kampfWerte.js';
import { speichereWeltstand } from '../src/core/Spielstaende.js';

const content = loadContent();

// Nur belegte Altfunde als TODO werten. Neue Treffer lassen denselben Test rot werden.
function pruefeFunde(t, funde) {
  if (!funde.length) return;
  const neu = funde.filter(fund => !fund.bekannt);
  if (!neu.length) t.todo('Belegte Fundstellen aus Auftrag JI');
  assert.fail((neu.length ? neu : funde).map(fund => fund.ort).join('\n'));
}

function* textZeilen(verzeichnis, pfad = '') {
  for (const eintrag of readdirSync(verzeichnis, { withFileTypes: true })) {
    const datei = pfad + eintrag.name;
    if (eintrag.isDirectory()) {
      yield* textZeilen(new URL(eintrag.name + '/', verzeichnis), datei + '/');
    } else if (/\.(?:js|json)$/.test(datei)) {
      const zeilen = readFileSync(new URL(eintrag.name, verzeichnis), 'utf8').split(/\r?\n/);
      for (const [index, text] of zeilen.entries()) {
        if (!/^\s*(?:\/\/|\/\*|\*)/.test(text)) yield { datei, zeile: index + 1, text };
      }
    }
  }
}

test('Spieltexte duzen den Spieler', t => {
  // Dritte Person Plural. Nur das geprüfte Satzstück ausnehmen, nie die ganze Zeile.
  const drittePerson = [
    'gesungen, und dann waren sie still', 'gesagt, ich muss mitsingen', 'mich jeden Tag gezeichnet',
    'Zeit.', 'die Leitung abgedreht', 'mich heute nach einem Tag gefragt', 'Feierabend gemacht',
    'die Kapelle wieder aufgebaut', 'das Feuer in Laternen abgefüllt', 'gesagt, das Lichtamt',
    'dem Moor nichts gegeben', 'über dich ein ganzes Fach', 'gelernt, wer im Schlick',
    'die letzte Strophe noch nicht geschrieben', 'ihre Plätze an der Boje eingekerbt',
    'die Tür markiert, während ich drinnen war',
  ].map(teil => 'Sie haben ' + teil);
  // Zitate an andere Figuren, Gebote an die Auktionatorin und Erzähltext.
  const ausnahmen = [...drittePerson, 'Sie müssen ihre Stadt nicht bewohnen',
    'Die Stützen tragen keine fremden Namen. Ihre Aufgabe ist, versiegelte Proben',
    'nennen Sie bei meiner nächsten Bestellung', 'dürfen Sie mir dann vorlesen',
    'wecken Sie mich am Tor', 'Welches Vertrauen meinen Sie', 'Nehmen Sie meinen Betrag auf',
    'schreiben Sie mein nächstes Gebot auf', 'lassen Sie das Tuch darauf'];
  const anrede = /\b(?:Ihnen|Sie (?:haben|können|erhalten|bekommen|dürfen|müssen|möchten)|Ihr(?:en|em|es)? Auftrag|Ihre (?:Aufgabe|Mission|Belohnung)|Ihrer Rede|(?:[Ss]ind|dass|wenn|kenne|[\p{L}]+(?:en|ern|eln)) Sie)\b/gu;
  // Kurze Belegstellen identifizieren bestehende Anreden auch nach Zeilenverschiebungen.
  const bestand = {
    'packs/k6_figuren/npcs.json': [
      'Setzen Sie den Fuß', 'Sehen Sie die Tinte', 'Halten Sie meine Mütze', 'Sie dürfen Ihre Eingabe',
      'Stellen Sie die Tasche', 'Berühren Sie die Latte', 'Lassen Sie das Fenster', 'Ihrer Rede',
      'Zeigen Sie mir beide', 'Sie müssen mir keinen Glauben', 'Haben Sie heute', 'lesen Sie bis zum Punkt',
      'Drücken Sie nicht auf die Kiemen', 'Möchten Sie noch Brot', 'Setzen Sie sich mittig',
      'dass Sie angekommen sind', 'dürfen Sie behalten', 'wenn Sie sie trocknen', 'Halten Sie die Laterne',
      'müssen Sie nicht ausleeren', 'Fassen Sie den Schlauch', 'kenne Sie aus Kettlegate', 'Ihnen zeigen',
    ],
    'packs/fahrende_auktion/bieter.json': ['Ihnen dienen'],
    'packs/post/briefe.json': ['Ihnen.', 'Können Sie mir schreiben', 'schicken Sie keine große neue Puppe'],
  };
  const funde = [];
  for (const { datei, zeile, text } of textZeilen(new URL('../src/data/', import.meta.url))) {
    if (!/\b(?:Sie|Ihnen|Ihr\w*)\b/.test(text)) continue;
    let rest = text;
    for (const erlaubt of ausnahmen) rest = rest.replaceAll(erlaubt, '');
    for (const treffer of rest.matchAll(anrede)) {
      const bekannte = bestand[datei] ?? [];
      const index = bekannte.findIndex(beleg => rest.startsWith(beleg, treffer.index));
      if (index >= 0) bekannte.splice(index, 1);
      funde.push({ ort: 'src/data/' + datei + ':' + zeile + ' – ' + treffer[0], bekannt: index >= 0 });
    }
  }
  pruefeFunde(t, funde);
});

test('Nur Starling, Ismay und der Spieler dürfen Sequenz 1 haben, Engel haben Sequenz 2', t => {
  const privilegiert = new Set(['player', 'spieler', 'starling', 'starling_fight', 'starling_stern',
    'ds_starling', 'ds_starling_gestalt', 'hs_starling', 'hs2_starling', 'hs2_starling_gestalt',
    'ismay', 'ismay_koenigin', 'pegelherrin', 'pegelherrin_register']);
  const pfade = ['laterne', 'faden', 'maske', 'echo', 'kessel', 'eisen', 'schluessel', 'sq_waage', 'sq_moor', 'sq_uhr'];
  const alteEngel = new Set(pfade.map(pfad => 's1b_' + pfad));
  const alteRivalen = new Set(['rivale_jagd_1', ...pfade.flatMap(pfad => ['rivale_' + pfad + '_1', 'rivale2_' + pfad + '_1'])]);
  // Der Bronzeengel ist eine Statue. Wetherby beschreibt den Engelsrang als seine frühere Stufe.
  const keineEngelsstufe = new Set(['bronzeengel', 'cw_wetherby', 'k4s_wetherby']);
  const funde = [];
  for (const [gruppe, figuren] of [['NPC', content.npcs], ['Einzelgänger', content.loners.list], ['Gegner', content.encounters]]) {
    for (const [id, figur] of Object.entries(figuren)) {
      if (privilegiert.has(id)) continue;
      const engel = !keineEngelsstufe.has(id) && (/^(?:s1b_|hs2?_engel_)/.test(id) || /\bEngel\b/i.test([figur.name, figur.role].join(' ')));
      const stufen = Object.entries(figur).filter(([feld]) => ['seq', 'sequence', 'tier_seq', 'beyonder_seq'].includes(feld));
      // Die Briarholt-NPCs geben ihre erzählte Stufe in der Rolle an.
      const rolle = /\bSequenz\s+(\d+)\b/.exec(figur.role ?? '');
      if (rolle) stufen.push(['role', rolle[1]]);
      if (engel && !stufen.length) {
        funde.push({ ort: gruppe + ' ' + id + ' ohne Engelsstufe', bekannt: gruppe === 'Gegner' && /^hs_engel_[123]$/.test(id) });
      }
      for (const [feld, wert] of stufen) {
        const seq = Number(wert);
        if (seq !== 1 && (!engel || seq === 2)) continue;
        const bekannt = gruppe === 'Gegner' && seq === 1 && (
          (alteEngel.has(id) && feld === 'tier_seq') ||
          (alteRivalen.has(id) && ['tier_seq', 'beyonder_seq'].includes(feld))
        );
        funde.push({ ort: gruppe + ' ' + id + '.' + feld + ' = ' + wert, bekannt });
      }
    }
  }
  pruefeFunde(t, funde);
});

test('Kampfwerte exportieren keinen festen Höchstschaden je Treffer', () => {
  for (const [name, wert] of Object.entries(kampfWerte)) {
    if (/(?:schaden|damage|dmg)/i.test(name) && /(?:max|cap|limit|deckel|höchst|hoechst)/i.test(name)) {
      assert.ok(wert === Infinity || wert == null, name + ' = ' + wert);
    }
  }
});

test('Pfadhandel und reguläre Händler bieten keine Seq-4-Formel an', () => {
  function pruefe(angebot, quelle) {
    const id = typeof angebot === 'string' ? angebot : angebot.item;
    const item = content.items[id];
    assert.ok(!/^formel_.+_4$/.test(id) && !(item?.kind === 'formula' && Number(item.seq) === 4),
      quelle + ' bietet ' + id + ' an');
  }
  for (const angebot of content.pfadHandel.offers) {
    // Ein Fundorthinweis schaltet einen Gegnerdrop frei. Der NPC übergibt dabei kein Item.
    if (angebot.kind !== 'hinweis') pruefe(angebot, angebot.npc);
  }
  // Zirkelangebote und Kampfbeute haben eigene Datenquellen.
  for (const [id, haendler] of Object.entries(content.market.merchants)) {
    for (const angebot of haendler.stock) pruefe(angebot, id);
  }
});

test('Aktive und pausierte Kämpfe beider Spieler sperren den Speicherzugriff', () => {
  const schreibvorgaenge = [];
  const saves = { write: (...args) => { schreibvorgaenge.push(args); return true; } };
  const state = { serialize: () => ({ map: 'revier' }) };
  let aktiv;
  let pausiert;
  const scenes = { isActive: id => id === aktiv, isPaused: id => id === pausiert, getScene: () => null };
  for (const kampf of ['combat', 'combat2']) {
    for (const pause of [false, true]) {
      aktiv = pause ? null : kampf;
      pausiert = pause ? kampf : null;
      speichereWeltstand(saves, 1, state, scenes);
      assert.deepEqual(schreibvorgaenge, [], kampf + (aktiv ? ' aktiv' : ' pausiert'));
    }
  }
  aktiv = pausiert = null;
  speichereWeltstand(saves, 1, state, scenes);
  assert.deepEqual(schreibvorgaenge, [[1, { map: 'revier' }]]);
});

test('Nur Marlowe gibt im Dialog oder per Telegramm Tipps', t => {
  const marlowe = new Set(['marlowe', 'marlowe_telegramm']);
  const tippDialoge = new Set();
  const funde = [];
  for (const [id, dialog] of Object.entries(content.dialogues)) {
    for (const [knoten, daten] of Object.entries(dialog.nodes ?? {})) {
      if (!daten.hint) continue;
      tippDialoge.add(id);
      if (!marlowe.has(id)) funde.push({ ort: id + '.' + knoten, bekannt: id === 'holt' && knoten === 'tip' });
    }
  }
  // Ein anderer Sprecher darf auch keinen bestehenden Marlowe-Dialog als Tippquelle übernehmen.
  const quellen = Object.entries(content.npcs).map(([id, npc]) => ({ id, dialogue: npc.dialogue }));
  for (const ort of Object.values(content.maps)) quellen.push(...(ort.interactables ?? []), ...(ort.npcs ?? []));
  for (const { id, dialogue } of quellen) {
    if (id !== dialogue && tippDialoge.has(dialogue) && !marlowe.has(id)) funde.push({ ort: id + ' → ' + dialogue });
  }
  pruefeFunde(t, funde);
});
