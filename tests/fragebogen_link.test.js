import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fragebogenUrl } from '../src/ui/PlaytestUi.js';

// Der Fragebogen ist der einzige Rückkanal von Fremden, der ohne Konto bei uns ankommt: er muss im Spiel erreichbar sein.
test('Fragebogen-Adresse wählt Kapitel und Sprache vor', () => {
  const f = (...x) => new Set(x);
  const b = 'https://wuerfelduell.github.io/Nebelakten/?playtest=1';
  assert.equal(fragebogenUrl(f(), 'de', b), 'https://wuerfelduell.github.io/Nebelakten/fragebogen.html?kapitel=k1');
  assert.equal(fragebogenUrl(f('kapitel1_done'), 'en', b), 'https://wuerfelduell.github.io/Nebelakten/fragebogen.html?kapitel=k2&lang=en');
  assert.equal(fragebogenUrl(f('kapitel1_done', 'kapitel2_done', 'kapitel3_done'), 'de', b), 'https://wuerfelduell.github.io/Nebelakten/fragebogen.html?kapitel=k3');
  assert.equal(fragebogenUrl(null, 'de'), 'https://wuerfelduell.github.io/Nebelakten/fragebogen.html');
});

test('Pausenmenü → Hilfe bietet den Fragebogen an (DE+EN)', () => {
  const menu = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  assert.match(menu, /item\('fragebogen', 'Playtest-Fragebogen'/);
  assert.match(menu, /a === 'fragebogen'\) fragebogenOeffnen\(ui\)/);
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/playtest.json', import.meta.url), 'utf8'));
  for (const k of ['Playtest-Fragebogen', 'Kurzer Bogen nach jedem Kapitel (2–3 Min), kommt direkt bei uns an', 'Fragebogen:']) assert.ok(en[k], k);
});
