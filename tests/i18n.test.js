import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import { lookup, patchPhaser, setDict, setLang, tr } from '../src/core/I18n.js';

test('Sprachwechsel besucht nur noch lebende Phaser-Texte', (t) => {
  class Text extends EventEmitter {
    scene = {};
    aufrufe = 0;
    setText(wert) { this.aufrufe++; this.text = wert; return this; }
  }
  patchPhaser({ GameObjects: { Text } });
  const vorher = globalThis.document;
  globalThis.document = { documentElement: {} };
  t.after(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });

  const lebend = new Text().setText('Unterwegs');
  const beendet = new Text().setText('Ziel').setText('Ankunft');
  beendet.emit('destroy', beendet);
  let zugriffe = 0;
  Object.defineProperty(beendet, 'scene', { get() { zugriffe++; return undefined; } });
  setLang('de');
  assert.equal(zugriffe, 0);
  assert.equal(lebend.aufrufe, 2);
  lebend.emit('destroy', lebend);
});

test('Wörterbuch: exakt und mit Zahlen-Platzhaltern', () => {
  setDict({ 'Neues Spiel': 'New Game', '{0} Schilling': '{0} shillings', 'Runde {0} von {1}': 'Round {0} of {1}' });
  assert.equal(lookup('Neues Spiel'), 'New Game');
  assert.equal(lookup('450 Schilling'), '450 shillings');
  assert.equal(lookup('Runde 2 von 5'), 'Round 2 of 5');
  assert.equal(lookup('Unbekannt'), null);
});

test('Absätze werden einzeln nachgeschlagen', () => {
  setDict({ 'Erster Absatz.\n\nZweiter Absatz.': 'First paragraph.\n\nSecond paragraph.' });
  assert.equal(lookup('Zweiter Absatz.'), 'Second paragraph.');
});

test('tr übersetzt nur auf Englisch und behält Leerraum', () => {
  setDict({ 'Neues Spiel': 'New Game' });
  setLang('de');
  assert.equal(tr(' Neues Spiel '), ' Neues Spiel ');
  setLang('en');
  assert.equal(tr(' Neues Spiel '), ' New Game ');
  assert.equal(tr('Nicht im Wörterbuch'), 'Nicht im Wörterbuch');
  setLang('de');
});

test('Wörterbuch-Dateien: gültiges JSON, Platzhalter passen', () => {
  const dir = 'src/i18n/en';
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const d = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
    for (const [de, en] of Object.entries(d)) {
      assert.equal(typeof en, 'string', `${f}: ${de}`);
      const ph = (s) => (s.match(/\{\d+\}/g) ?? []).sort().join();
      assert.equal(ph(en), ph(de), `${f}: Platzhalter in „${de}“`);
    }
  }
});

test('Zusammengesetzte Texte: Präfixe, Rahmen, Trenner, Symbole', () => {
  setDict({ 'Neuer Hinweis:': 'New clue:', 'Der Brief': 'The letter', 'Kalkmarkt': 'Lime Market', 'Nietkoloss': 'Rivet colossus', 'Erster Satz.': 'First sentence.', 'Zweiter Satz.': 'Second sentence.' });
  assert.equal(lookup('Neuer Hinweis: Der Brief'), 'New clue: The letter');
  assert.equal(lookup('„Der Brief“ lesen'), 'Read “The letter”');
  assert.equal(lookup('Kalkmarkt →'), 'Lime Market →');
  assert.equal(lookup('○ Kalkmarkt · Der Brief'), '○ Lime Market · The letter');
  assert.equal(lookup('Nietkoloss (Taste 0)'), 'Rivet colossus (key 0)');
  assert.equal(lookup('Erster Satz. Zweiter Satz.'), 'First sentence. Second sentence.');
  assert.equal(lookup('Neuer Hinweis: Unbekannt'), null);
});

test('Benannte Lücken: Geschenk-Antworten und Meldungen mit Namen und Zahlen', () => {
  setDict({
    '{name} nimmt {item} an: „Danke.“': '{name} accepts {item}: “Thanks.”',
    '„Eher {wunsch}, bitte.“': '“Rather {wunsch}, please.”',
    '{name} markiert ({0}/{1}).': '{name} marked ({0}/{1}).',
    Ruhetee: 'Calming tea', Tränke: 'Potions', Zutaten: 'Ingredients',
  });
  assert.equal(lookup('Holt nimmt Ruhetee an: „Danke.“'), 'Holt accepts Calming tea: “Thanks.”');
  assert.equal(lookup('„Eher Tränke oder Zutaten, bitte.“'), '“Rather potions or ingredients, please.”');
  assert.equal(lookup('Ruhetee markiert (3/5).'), 'Calming tea marked (3/5).');
  assert.equal(lookup('Holt nimmt Ruhetee an: „Bitte.“'), null);
});

test('Zitate in Zitaten, Falltitel ohne Nummer, Lücken fressen keine Listen', () => {
  setDict({
    'Verknüpfen Sie „{name}“ mit „{text}“. Das trägt.': 'Combine “{name}” with “{text}”. That will hold.',
    'A ist wahr.': 'A is true.', 'B ist wahr.': 'B is true.',
    'Fall 8: Die Schlafwandler': 'Case 8: The Sleepwalkers',
    'Es geht um „{text}“.': 'It\'s about “{text}”.',
    'Reden Sie mit {name} ({ort})': 'Talk to {name} ({ort})', 'Revier': 'Precinct',
    '⚠ Fläche': '⚠ Area', 'setzt nach!': 'follows up!',
  });
  assert.equal(lookup('„Verknüpfen Sie „A ist wahr.“ mit „B ist wahr.“. Das trägt.“'), '“Combine “A is true.” with “B is true.”. That will hold.”');
  assert.equal(lookup('Es geht um „Die Schlafwandler“.'), 'It\'s about “The Sleepwalkers”.');
  assert.equal(lookup('Reden Sie mit Ivy (Revier); Reden Sie mit Bram (Revier)'), 'Talk to Ivy (Precinct); Talk to Bram (Precinct)');
  assert.equal(lookup('⚠ Fläche · setzt nach!'), '⚠ Area · follows up!');
});

test('Zahlen auf Englisch, Großbuchstaben-Anzeigen, überlange Schablonen', () => {
  setDict({ 'Kostet {0} Leben pro Sekunde.': 'Costs {0} health per second.', '{0} Schilling': '{0} shillings', 'Unruhe +{0} pro Sekunde': 'Unrest +{0} per second',
    Bleisammler: 'Lead Gatherer', 'Phase {0}': 'Phase {0}', 'Gefunden: {item}.': 'Found: {item}.', Ring: 'ring' });
  assert.equal(lookup('Kostet 0,12 Leben pro Sekunde.'), 'Costs 0.12 health per second.');
  assert.equal(lookup('4.000 Schilling'), '4,000 shillings');
  assert.equal(lookup('Unruhe +1.25 pro Sekunde'), 'Unrest +1.25 per second'); // schon Dezimalpunkt (toFixed): bleibt
  assert.equal(lookup('BLEISAMMLER: PHASE 2'), 'LEAD GATHERER: PHASE 2');
  const viele = Array(300).fill('Ring').join(', ');
  assert.equal(lookup(`Gefunden: ${viele}.`), `Found: ${Array(300).fill('ring').join(', ')}.`);
});

test('Datenpakete: Koop-Kampfrufe, Geplauder, Tiere, benannte Gegner und Auktion haben englische Einträge', () => {
  const d = JSON.parse(fs.readFileSync('src/i18n/en/datenpakete.json', 'utf8'));
  const tiere = JSON.parse(fs.readFileSync('src/data/packs/tiere/tiere.json', 'utf8'));
  const kampf = JSON.parse(fs.readFileSync('src/data/packs/koop/kampf.json', 'utf8'));
  const benannt = JSON.parse(fs.readFileSync('src/data/packs/benannte_gegner/auftritt.json', 'utf8'));
  const alle = [];
  const sammeln = (v) => { if (typeof v === 'string') alle.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(sammeln); };
  const voll = {};
  for (const f of fs.readdirSync('src/i18n/en').filter((x) => x.endsWith('.json'))) Object.assign(voll, JSON.parse(fs.readFileSync(`src/i18n/en/${f}`, 'utf8')));
  setDict(voll);
  for (const t of Object.values(tiere.list ?? tiere)) if (t?.description) assert.ok(lookup(t.description), `Tier: ${t.description.slice(0, 40)}`);
  sammeln(kampf.koop_bossbeginn); sammeln(benannt.zeitung?.map((z) => z.text));
  for (const s of alle) if (/[a-zäöü]{3}/.test(s)) assert.ok(voll[s] || lookup(s), `fehlt: ${s}`);
  assert.ok(Object.keys(d).length > 800);
  assert.equal(lookup('Wachtmeister Brask getötet'), 'Killed Sergeant Brask');
});

test('Pausenmenü kennt den Galerie-Fokus (showPauseMenu warf „fokus is not defined“)', () => {
  const tm = fs.readFileSync('src/ui/TitleMenu.js', 'utf8');
  const kopf = tm.match(/export function showPauseMenu\([^)]*\)/)[0];
  assert.match(kopf, /fokus = null/);
});
