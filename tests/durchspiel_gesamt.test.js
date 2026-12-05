// Ganze Hauptgeschichte durchgespielt (tools/durchspiel/bot.mjs): Kettlegate bis Varrowmouth ohne Absturz, Sackgasse oder kaputten Text.
// Den Lauf im echten Browser macht tools/durchspiel/browser.mjs (Workflow durchspiel.yml); hier die Spiellogik und die Melder des Bots.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { durchspielen, KAPITEL } from '../tools/durchspiel/bot.mjs';

const content = loadContent();
const neu = (c = content) => { const s = new GameState(c); s.reset?.(); s.setGrad?.('normal'); for (const f of ['training_done', 'training_nach']) s.flags.add(f); return s; };

test('Hauptgeschichte K1–K7 am Stück: alle Kapitel, keine Abstürze, keine fehlenden Inhalte oder Texte', () => {
  const { bericht: r } = durchspielen(neu(), { seed: 1, pfad: 'eisen' });
  assert.deepEqual(r.abstuerze, []);
  assert.deepEqual(r.fehler, []);
  assert.deepEqual(r.texte, []);
  assert.equal(r.sackgasse, null, JSON.stringify(r.sackgasse));
  assert.deepEqual(r.erreicht, KAPITEL.map((k) => k.name));
  for (const fall of ['case_09', 'kapitel2', 'kapitel5', 'kapitel6']) assert.ok(r.enden[fall], `Ende ${fall}`);
  assert.ok(r.entscheidungen > 500, `nur ${r.entscheidungen} Entscheidungen`);
});

test('Melder: fehlender Zielknoten, kaputter Text und Ausnahme im Spielcode werden gemeldet, der Bot läuft weiter', () => {
  const c = structuredClone(content);
  // Holt-Nachbesprechung ist erledigt; Marlowe ist das erste Gespräch der Geschichte
  const marlowe = c.dialogues[c.npcs.marlowe.dialogue];
  for (const n of Object.values(marlowe.nodes)) n.choices = [{ text: 'Test', next: '__kaputt' }, ...(n.choices ?? [])];
  marlowe.nodes.__kaputt = { text: 'Hier steht {name} statt eines Namens.', choices: [{ text: 'Weiter', next: '__gibtsnicht' }] };
  const s = neu(c);
  const orig = s.applyEffects.bind(s);
  s.applyEffects = (e, o) => { if (o?.nodeKey?.endsWith('.__kaputt')) throw new Error('Testabsturz'); return orig(e, o); };
  const { bericht: r } = durchspielen(s, { seed: 1, bis: 'kapitel1_done', maxRunden: 3 });
  assert.ok(r.texte.some((t) => t.includes('__kaputt') && t.includes('{name}')), r.texte.join('\n'));
  assert.ok(r.fehler.some((f) => f.includes('__gibtsnicht')), r.fehler.join('\n'));
  assert.ok(r.abstuerze.some((a) => a.msg.includes('Testabsturz')), JSON.stringify(r.abstuerze));
  assert.ok(r.knoten > 50, 'der Bot spielt nach dem Absturz weiter');
});

test('Sackgasse: ist der Zug nach Wexmoor gesperrt, meldet der Bericht, wo es hängt', () => {
  const c = structuredClone(content);
  for (const t of c.travel) if (t.dialogue === 'uebergang_k1k2') t.requires_flags = ['__nie'];
  const { bericht: r } = durchspielen(neu(c), { seed: 1, bis: 'kapitel2_done', maxRunden: 60 });
  assert.ok(r.sackgasse, 'Sackgasse erkannt');
  assert.equal(r.sackgasse.bei, 'K2 Wexmoor');
  assert.ok(r.sackgasse.haengend.some((h) => h.startsWith('k1_abreise')), r.sackgasse.haengend.join('\n'));
});
