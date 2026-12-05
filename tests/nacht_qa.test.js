// Browser-Durchgang 2026-11-29 nach PR #666–#675: EN-Rahmen für Zeitungsmeldung, Treffen-Uhr, Gegnernamen
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lookup, setDict } from '../src/core/I18n.js';
import { uiSource } from './helpers.js';

const NACHT = JSON.parse(fs.readFileSync(new URL('../src/i18n/en/nacht_qa.json', import.meta.url), 'utf8'));

test('EN: Zeitungsmeldung, Treffen-Uhr und Gegnernamen mit festen Zusätzen', () => {
  setDict(NACHT);
  assert.equal(lookup('Kettlegater Kurier: „Kalte Kreise“ (Notizbuch → Zeitung)'), 'Kettlegate Courier: “Cold circles” (Notebook → Newspaper)');
  assert.equal(lookup('Die Fahrende Auktion: offen noch 3:24 · über die Stadtkarte'), 'The Travelling Auction: open for 3:24 · via the city map');
  assert.equal(lookup('3. Rangprüfung: Lichtloser Glasmotte'), 'Rank trial 3: Lightless Glass Moth');
  assert.equal(lookup('Rohrwurm der langen Nacht'), 'Pipe Worm of the Long Night');
  assert.equal(lookup('Ofenpanzer der Glut'), 'Furnace Shell of the Embers');
  assert.equal(lookup('Bleisammler: Phase 2'), 'Lead Gatherer: phase 2');
  assert.equal(lookup('Durchschlag (Wächter)'), 'Carbon Copy (guardian)');
  // unbekannte Schlagzeile: Rahmen übersetzt, Titel bleibt
  assert.equal(lookup('Wexmoorer Bote: „Unbekannt“ (Notizbuch → Zeitung)'), 'Wexmoor Messenger: “Unbekannt” (Notebook → Newspaper)');
  setDict({});
});

test('Kampf: Beute-Vorschau zeigt höchstens 9 Symbole und den Rest als +N', () => {
  const src = uiSource();
  assert.match(src, /const LOOT_ICONS = 9;/);
  assert.match(src, /loot-more/);
});
