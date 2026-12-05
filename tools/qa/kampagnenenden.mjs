// Sind abgeschlossene Fallentscheidungen von einem historischen Spielstand aus noch einmal anwählbar?
// Lokale Wege und Dialogauswahl entsprechen dem Node-Bot. Vor einer Meldung wird der Dialogweg
// vom unveränderten Stand mit den echten Knotenwirkungen erneut gegangen.
import { readdirSync, readFileSync } from 'node:fs';
import { GameState } from '../../src/core/GameState.js';
import { content } from '../durchspiel/gesamt.mjs';
import { erreichbar } from '../durchspiel/bot.mjs';

const c = content();
const mitEnde = new Set(Object.keys(c.dialogues).filter((id) => Object.values(c.dialogues[id].nodes).some((n) => n.ending)));
const dir = new URL('../../tests/fixtures/alte_spielstaende/', import.meta.url);

function bestaetigt(daten, map, dialog, weg) {
  const s = new GameState(c);
  s.load(structuredClone(daten));
  s.map = map;
  const tree = c.dialogues[dialog];
  let knoten = s.pick(tree.start);
  for (const [index, ziel] of weg.entries()) {
    if (knoten !== ziel) return false;
    const n = tree.nodes[knoten];
    if (index === weg.length - 1) return Boolean(s.endings[c.endings[n.ending]?.case]);
    s.applyEffects(n, { nodeKey: dialog + '.' + knoten });
    s.visitNode(dialog, knoten);
    if (s.pendingTravel || s.pendingCombat) return false;
    const wahl = n.choices?.find((ch) => s.meets(ch) && s.pick(ch.next) === weg[index + 1]);
    if (!wahl) return false;
    knoten = s.pick(wahl.next);
  }
  return false;
}

function endwege(s, dialog) {
  const tree = c.dialogues[dialog];
  const start = s.pick(tree.start);
  const wege = new Map([[start, [start]]]);
  const ziele = [];
  for (const [id, weg] of wege) {
    const n = tree.nodes[id];
    if (!n) continue;
    if (n.ending && s.endings[c.endings[n.ending].case]) ziele.push(weg);
    for (const ch of n.choices ?? []) {
      if (!s.meets(ch)) continue;
      const ziel = s.pick(ch.next);
      if (ziel && !wege.has(ziel)) wege.set(ziel, [...weg, ziel]);
    }
  }
  return ziele;
}

let staende = 0;
let gespraeche = 0;
let funde = 0;
for (const datei of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const fixture = JSON.parse(readFileSync(new URL(datei, dir), 'utf8'));
  for (const [name, daten] of Object.entries(fixture.staende)) {
    const s = new GameState(c);
    s.load(structuredClone(daten));
    staende++;
    for (const ort of erreichbar(s, s.map)) {
      s.map = ort;
      const karte = c.maps[ort];
      for (const i of [...(karte.npcs ?? []), ...(karte.interactables ?? [])]) {
        const id = i.dialogue ?? c.npcs[i.id]?.dialogue;
        if (!mitEnde.has(id) || !s.meets(i.visible_if) || !s.meets(i.lock)) continue;
        gespraeche++;
        for (const weg of endwege(s, id)) {
          if (!bestaetigt(daten, ort, id, weg)) continue;
          console.log(JSON.stringify({ datei, name, ort, dialog: id, weg }));
          funde++;
        }
      }
    }
  }
}
console.log(`${staende} historische Stände, ${gespraeche} zugängliche Abschlussgespraeche, ${funde} erneut erreichbare Endknoten.`);
if (funde) process.exitCode = 1;
