// Englisch mit Kontext (Codex-Bericht 08: „English loses context at the dictionary boundary“): Dasselbe deutsche Wort heißt je
// nach Szene anders. Schlichte Schlüssel haben über alle Wörterbuch-Dateien genau EINE Übersetzung, Mehrdeutiges steht als
// „@<szene> Text“ und gilt nur dort (core/I18n.js). Die Szenen-Tests rendern die echte Zeile und übersetzen sie wie das DOM.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lookup, setDict, setLang, tr, szeneVon, kontextSchluessel } from '../src/core/I18n.js';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { chiffreHtml } from '../src/ui/ChiffreUi.js';
import { CHIFFREN } from '../src/data/chiffren.js';

const DIR = 'src/i18n/en';
const DATEIEN = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
const lesen = (f) => JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8'));
const src = (p) => fs.readFileSync(p, 'utf8');

/** Wie src/i18n/woerterbuch.js: alle Dateien, in Pfad-Reihenfolge zusammengelegt. */
function echtesWoerterbuch() {
  const d = {};
  for (const f of DATEIEN) Object.assign(d, lesen(f));
  return d;
}

/**
 * Mini-DOM für Tests: zerlegt HTML in Textknoten und gibt zu jedem die Szenen der Vorfahren (data-tr, innen nach außen)
 * und ob er von der Übersetzung ausgenommen ist (data-no-tr) – dieselben Regeln wie doText/szeneVon im Browser.
 */
const LEER = new Set(['img', 'br', 'input', 'hr', 'meta', 'link', 'source']);
function textknoten(html) {
  const out = [];
  const stack = [];
  for (const m of html.matchAll(/<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi)) {
    if (m[4] != null) {
      const text = m[4].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
      if (!text.trim()) continue;
      const szene = stack.flatMap((e) => e.tr).reverse();
      out.push({ text: text.trim(), szene: szene.length ? szene : null, ohne: stack.some((e) => e.noTr) });
      continue;
    }
    const tag = m[2].toLowerCase();
    if (m[1]) { while (stack.length && stack.pop().tag !== tag); continue; }
    if (LEER.has(tag) || /\/\s*$/.test(m[3])) continue;
    const tr = m[3].match(/\sdata-tr="([^"]*)"/);
    stack.push({ tag, tr: tr ? tr[1].split(/\s+/).reverse() : [], noTr: /\sdata-no-tr\b/.test(m[3]) });
  }
  return out;
}
/** So erscheint die Zeile auf Englisch: Text im gerenderten Fenster suchen und mit seinen Szenen übersetzen. */
function englischIn(html, deutsch) {
  const k = textknoten(html).find((x) => x.text === deutsch);
  assert.ok(k, `„${deutsch}“ steht nicht im gerenderten Fenster`);
  return k.ohne ? k.text : tr(k.text, null, undefined, k.szene);
}
/** Fenster wie Ui.open (Panel mit data-tr = Fensterart; Gleichstand mit Ui.js prüft der Test unten). */
const fenster = (kind, html) => `<div class="panel" data-tr="${kind}">${html}</div>`;

test('Wörterbuch: jeder schlichte deutsche Schlüssel hat über alle Dateien genau eine Übersetzung', () => {
  const je = new Map();
  for (const f of DATEIEN) for (const [de, en] of Object.entries(lesen(f))) (je.get(de) ?? je.set(de, new Map()).get(de)).set(en, f);
  const streit = [...je].filter(([, m]) => m.size > 1).map(([de, m]) => `${de.slice(0, 60)} → ${[...m].map(([en, f]) => `${f}: ${en.slice(0, 40)}`).join(' | ')}`);
  assert.deepEqual(streit, [], 'Mehrdeutig? Dann als „@<szene> Text“ eintragen (src/i18n/kontext.js), sonst einheitlich übersetzen');
});

test('Kontextschlüssel: richtige Form, und jede Szene gibt es im Spiel wirklich', () => {
  const quellen = ['src/ui', 'src/core', 'src/world', 'src/net'].flatMap((d) => fs.readdirSync(d, { recursive: true }).filter((f) => /\.js$/.test(f)).map((f) => src(`${d}/${f}`))).join('\n');
  const szenen = new Set([...quellen.matchAll(/data-tr="([a-z0-9_ ]+)"/g)].flatMap((m) => m[1].split(' ')));
  for (const m of quellen.matchAll(/\.open\('([a-z0-9_]+)'/g)) szenen.add(m[1]); // Fensterart = Szene (Ui.open)
  for (const m of quellen.matchAll(/trKontext = '([a-z0-9_]+)'/g)) szenen.add(m[1]);
  let n = 0;
  for (const f of DATEIEN) {
    for (const de of Object.keys(lesen(f))) {
      if (!de.startsWith('@')) continue;
      n++;
      const m = de.match(/^@([a-z0-9_]+) (\S[\s\S]*)$/);
      assert.ok(m, `${f}: „${de}“ hat nicht die Form „@szene Text“`);
      assert.ok(szenen.has(m[1]), `${f}: Szene „${m[1]}“ kommt im Spiel nicht vor`);
      assert.equal(de, kontextSchluessel(m[1], m[2]));
    }
  }
  assert.ok(n >= 7, `nur ${n} Kontextschlüssel`);
});

test('Nachschlagen mit Szene: Kontext vor schlicht, auch mit Zahlen und in zusammengesetzten Texten', () => {
  setDict({
    Ansehen: 'Reputation', '@galerie Ansehen': 'View', '@prompt Ansehen': 'Look', '{0} Ansehen': '{0} reputation', '@galerie {0} Ansehen': '{0} views',
    Zurück: 'Back', 'Absatz eins.\n\nAbsatz zwei.': 'Paragraph one.\n\nParagraph two.', '@kapitel Absatz eins.\n\nAbsatz zwei.': 'One.\n\nTwo.',
    '{name} sieht {item}': '{name} sees {item}', '@kapitel {name} hört {item}': '{name} hears {item}', Holt: 'Holt',
  });
  assert.equal(lookup('Ansehen'), 'Reputation');
  assert.equal(lookup('Ansehen', 'galerie'), 'View');
  assert.equal(lookup('Ansehen', ['prompt', 'title']), 'Look');
  assert.equal(lookup('Ansehen', ['notebook']), 'Reputation', 'unbekannte Szene: schlichter Eintrag');
  assert.equal(lookup('12 Ansehen', 'galerie'), '12 views');
  assert.equal(lookup('12 Ansehen'), '12 reputation');
  assert.equal(lookup('Ansehen · Zurück', 'galerie'), 'View · Back', 'Teile eines zusammengesetzten Textes kennen die Szene');
  assert.equal(lookup('Ansehen · Zurück'), 'Reputation · Back', 'kein Durchsickern aus dem vorigen Aufruf');
  assert.equal(lookup('Absatz zwei.'), 'Paragraph two.', 'Absätze nur aus schlichten Einträgen');
  assert.equal(lookup('Holt hört Ansehen'), null, 'Kontext-Schablonen gelten nicht schlicht');
  assert.equal(lookup('ANSEHEN'), 'REPUTATION', 'Großbuchstaben nur aus schlichten Einträgen');
});

test('DOM: Szene kommt aus data-tr der Vorfahren, innen nach außen', () => {
  const el = (tr, parent = null) => ({ dataset: tr ? { tr } : {}, parentElement: parent, closest(sel) { return sel === '[data-tr]' ? (this.dataset.tr ? this : this.parentElement?.closest(sel) ?? null) : null; } });
  const panel = el('notebook');
  const li = el('rivale', el(null, panel));
  assert.deepEqual(szeneVon(el(null, li)), ['rivale', 'notebook']);
  assert.equal(szeneVon(el(null)), null);
  setDict({ Ziel: 'Goal', '@rivale Ziel': 'Agenda' });
  setLang('en');
  try {
    assert.equal(tr('Ziel', null, undefined, szeneVon(el(null, li))), 'Agenda');
    assert.equal(tr('Ziel', null, undefined, szeneVon(el(null, panel))), 'Goal');
    assert.equal(tr(' Ziel ', null, undefined, null), ' Goal ');
  } finally { setLang('de'); }
});

test('Oberfläche setzt die Szenen: Fensterart, Hinweiszeile, Galerie, Rivale', () => {
  const ui = src('src/ui/Ui.js');
  assert.ok(ui.includes('`<div class="panel ${cls}" data-tr="${kind}">${html}</div>`'), 'Ui.open: Panel trägt die Fensterart als data-tr');
  assert.equal((ui.match(/<button class="prompt[^"]*" data-tr="prompt">/g) ?? []).length, 2, 'beide Hinweiszeilen (E/Enter) tragen data-tr="prompt"');
  assert.match(src('src/ui/TitleMenu.js'), /tm-view-\$\{view\}"\$\{istGalerieAnsicht\(view\) \? ' data-tr="galerie"' : ''\}/);
  assert.equal((src('src/ui/GalerieUi.js').match(/<aside data-tr="galerie" class="pm-side wide galside/g) ?? []).length, 3);
  assert.match(src('src/ui/UiNotizbuchReiter.js'), /<span class="muted" data-tr="rivale"><strong>Ziel<\/strong>/);
  assert.match(src('src/core/I18n.js'), /this\.trKontext \?\? null/, 'Phaser-Texte: Szene über .trKontext');
});

test('Echte Zeilen in beiden Szenen (echtes Wörterbuch)', async () => {
  setDict(echtesWoerterbuch());
  setLang('en');
  try {
    // „Zu zweit“: Abspann-Tafel im Koop = Together, als Gegnerangriff (Kampf) = Two of them
    const { showAbspann } = await import('../src/ui/AbspannUi.js');
    const content = loadContent();
    const s = new GameState(content);
    s.pathway = { id: 'eisen', seq: 3, digestion: 0 };
    s.addP2();
    s.p2.pathway = { id: 'schluessel', seq: 4, digestion: 0 };
    let html = '';
    let weiter = null;
    const fakeUi = { state: s, sfx() {}, open(kind, h) { html = fenster(kind, h); return { querySelector: (q) => ({ set onclick(fn) { if (q.includes('weiter')) weiter = fn; } }) }; } };
    showAbspann(fakeUi);
    for (let i = 0; i < 30 && !textknoten(html).some((k) => k.text === 'Zu zweit'); i++) weiter();
    assert.equal(englischIn(html, 'Zu zweit'), 'Together');
    const angriff = Object.values(content.encounters).flatMap((e) => e.attacks ?? []).find((a) => a.name === 'Zu zweit');
    assert.ok(angriff, 'Gegnerangriff „Zu zweit“ gibt es');
    assert.equal(tr(angriff.name, null, undefined, ['combat']), 'Two of them');

    // „Geheim“: Zeile auf dem Chiffre-Zettel = Coded, Erfolge-Gruppe im Hauptmenü = Secret
    const def = CHIFFREN[0];
    const zettel = fenster('chiffre', chiffreHtml({ ...def, titel: def.titel, fund: def.fund }, { geheim: 'ABC', drehung: [0], ring: 0 }));
    assert.equal(englischIn(zettel, 'Geheim'), 'Coded');
    assert.ok(src('src/data/erfolge.js').includes("name: t('Geheim', 'Secret')"), 'Erfolge-Gruppe „Geheim“');
    assert.equal(tr('Geheim', null, undefined, ['title']), 'Secret');

    // „Ansehen“: Hinweiszeile an einem Fund = Look, Galerie = View, Anzeige im Spiel = Reputation
    const prompt = '<button class="prompt" data-tr="prompt"><span class="key">E</span> Ansehen</button>';
    assert.equal(englischIn(prompt, 'Ansehen'), 'Look');
    assert.equal(englischIn('<div class="tm-left" data-tr="galerie"><button>Ansehen</button></div>', 'Ansehen'), 'View');
    assert.equal(englischIn(fenster('notebook', '<span>Ansehen</span>'), 'Ansehen'), 'Reputation');

    // „Ziel“: beim Rivalen im Notizbuch = Agenda, auf der Stadtkarte = Goal
    assert.equal(englischIn(fenster('notebook', '<li><span class="muted" data-tr="rivale"><strong>Ziel</strong>: x</span></li>'), 'Ziel'), 'Agenda');
    assert.equal(englischIn(fenster('map', '<span class="goaltag">Ziel</span>'), 'Ziel'), 'Goal');

    // Galerie-Titel groß, im Spiel als Begriff klein
    assert.equal(tr('Kontrollverlust', null, undefined, ['galerie', 'title']), 'Loss of Control');
    assert.equal(tr('Kontrollverlust', null, undefined, ['notebook']), 'Loss of control');
    assert.equal(tr('Ein Traum', null, undefined, ['galerie', 'title']), 'A Dream');
    assert.equal(tr('Ein Traum', null, undefined, ['message']), 'A dream');
  } finally {
    setLang('de');
    setDict({});
  }
});

test('Vereinheitlicht: Begriffe, die vorher je nach Datei anders hießen', () => {
  setDict(echtesWoerterbuch());
  try {
    const erwartet = {
      'Neuer Eintrag im Fallbuch: L. Starling': 'New entry in the Book of the Fallen: L. Starling', // wie überall in Calderwick
      'Durch die Kalkberge': 'Through the Lime Hills', // Kalk = Lime (Glossar Dunscar)
      Hundertmiene: 'Hundred Faces', Nietkoloss: 'Rivet Colossus', Gewichtsträger: 'Weight Bearer', // Halbgott-Gestalten
      'Hundertmiene (Taste 0)': 'Hundred Faces (key 0)',
      Nachhall: 'Reverberation', Einzelgänger: 'Loner', Überfall: 'Ambush', 'Der Kielraum': 'The Keel Room',
    };
    for (const [de, en] of Object.entries(erwartet)) assert.equal(lookup(de), en, de);
    assert.ok(!Object.values(echtesWoerterbuch()).some((v) => v.includes('Fall Book')), 'Fallbuch heißt Book of the Fallen');
  } finally { setDict({}); }
});
