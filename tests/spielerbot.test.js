import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QTE, judgeDefense, judgeTiming } from '../src/core/Combat.js';
import { erstelleProfil } from '../tools/spielerbot/profile.mjs';
import { neuerFensterSpieler } from '../tools/spielerbot/fenster.mjs';
import { Navigation } from '../tools/spielerbot/navigation.mjs';
import { neuerHandelsSpieler } from '../tools/spielerbot/handel.mjs';

test('Fallakte liest auch verdeckte Zeilen per Pfeiltaste und verbindet zwei Aussagen in einem Schritt', async () => {
  const bot = neuerFensterSpieler(1);
  const aussagen = ['Die Schachtel hat ein Siegel.', 'Eine Glocke fehlt.', 'Das Siegel ist gebrochen.'];
  const ziel = 'Im Notizbuch zwei Informationen verknüpfen (J)';
  let art = 'welt', zeile = 0;
  const auswahl = new Set(), verbindungen = [];
  function bild() {
    const aussage = aussagen[zeile];
    return {
      art, ziel: art === 'welt' ? ziel : '', ort: 'Proberaum', notizen: [], toasts: [], anzahlFakten: 3,
      knoepfe: art === 'welt' ? [] : [
        { text: '5 Fall 1', taste: '5', reiter: true, aktiv: true },
        { text: (zeile === 2 ? 'Sehr wahrscheinlich ' : 'Vermutung ') + aussage + ' 1×',
          aussage, fakt: true, fokus: true, aktiv: auswahl.has(zeile) },
      ],
    };
  }
  const page = {
    evaluate: async () => bild(), waitForTimeout: async () => {},
    keyboard: { up: async () => {}, down: async k => {
      if (k === 'j') art = art === 'welt' ? 'buch' : 'welt';
      if (k === 'ArrowUp') zeile = (zeile + 2) % 3;
      if (k === 'ArrowDown') zeile = (zeile + 1) % 3;
      if (k === 'Enter') auswahl.add(zeile);
      if (k === 'v') { verbindungen.push([...auswahl].sort()); auswahl.clear(); }
    } },
  };
  await bot.schritt(page, bild());
  const entscheidung = await bot.schritt(page, bild());
  assert.deepEqual(verbindungen, [[0, 2]]);
  assert.ok(entscheidung.includes(aussagen[0]) && entscheidung.includes(aussagen[2]));
  assert.equal(bot.liesNeueNotizen().length, 3);
  assert.equal(art, 'buch');
});

test('Kampfprofile streuen reproduzierbar um verschiedene Spielstärken', () => {
  // Misst den angeforderten Tastentakt ohne Browserlatenz. Siege und echte
  // Abwehrquoten misst der Spieler-Bot gesondert an der laufenden Kampfszene.
  function messe(name) {
    const p = erstelleProfil(name, 37);
    let abgewehrt = 0, gut = 0, perfekt = 0, reaktion = 0;
    for (let i = 0; i < 10000; i++) {
      reaktion += p.reaktion();
      if (judgeDefense('dodge', p.abwehrfehler(false)) === 'dodge') abgewehrt++;
      const dauer = QTE.dur[i % 2];
      const wert = judgeTiming(0.7 + p.angriffsfehler(dauer) / dauer, { ...QTE, center: 0.7 });
      if (wert === 'good') gut++;
      if (wert === 'perfect') perfekt++;
    }
    return { abgewehrt, gut, perfekt, reaktion: reaktion / 10000 };
  }
  const normal = messe('normal');
  assert.deepEqual(normal, messe('normal'));
  assert.ok(normal.reaktion > 212 && normal.reaktion < 228);
  assert.ok(normal.abgewehrt > 6200 && normal.abgewehrt < 7300);
  assert.ok(normal.gut > 5500 && normal.perfekt < 2500);
  const geuebt = messe('geuebt');
  assert.ok(geuebt.abgewehrt > 8200 && geuebt.abgewehrt < 9800);
  assert.ok(geuebt.perfekt > 5000 && geuebt.perfekt < 9600);
});

test('Gespräch folgt dem Wegweiser und lässt gesperrte Antworten aus', async () => {
  const tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const sicht = {
    art: 'dialog', notizen: [], ziel: 'Greta · hier', sprecher: 'Zeugin',
    knoepfe: ['Gehen', 'Was macht Greta?', 'Wo wohnt Greta?', 'Was ist passiert?'].map((text, i) => ({
      text, wahl: true, taste: String(i + 1), gesperrt: i === 1,
    })),
  };
  const ui = neuerFensterSpieler(1);
  for (let i = 0; i < 3; i++) await ui.schritt(page, sicht);
  assert.deepEqual(tasten, ['3', '4', '1']);
});

test('A* läuft aus der freien Spur um die Wand bis zum sichtbaren E-Hinweis', async () => {
  const tasten = [], wegpunkte = [];
  const nav = new Navigation({ keyboard: { down: async taste => tasten.push(taste), up: async () => {} } });
  const zeugin = { name: 'Greta', art: 'npc', x: 88, y: 24 };
  const sicht = {
    karte: 'Testraum', geistsicht: false, blick: { links: 0, rechts: 112, oben: 0, unten: 80 },
    fuss: { x: 24, y: 28 }, halb: { x: 5, y: 3 }, hindernisse: [], ziele: [zeugin],
    fest: ['1111111', '1001001', '1001001', '1000001', '1111111'],
  };
  nav.gehe = async (welt, punkt) => {
    const alt = welt.fuss;
    assert.ok(alt.x === punkt.x || alt.y === punkt.y);
    const laenge = Math.hypot(punkt.x - alt.x, punkt.y - alt.y);
    for (let d = 0; d < laenge; d++) {
      const x = alt.x + Math.sign(punkt.x - alt.x) * d;
      const y = alt.y + Math.sign(punkt.y - alt.y) * d;
      assert.equal(welt.fest[Math.floor(y / 16)][Math.floor(x / 16)], '0');
    }
    welt.fuss = punkt;
    wegpunkte.push(punkt);
    return true;
  };
  for (let i = 0; i < 10 && !tasten.length; i++) {
    sicht.prompt = Math.hypot(sicht.fuss.x - zeugin.x, sicht.fuss.y - zeugin.y) < 22 ? 'Mit Greta sprechen' : '';
    zeugin.prompt = sicht.prompt;
    await nav.schritt('Greta · hier', sicht);
  }
  // Im Revier ließ das frühere Nachzentrieren den Bot auf derselben Spalte pendeln.
  assert.deepEqual(wegpunkte[0], { x: 40, y: 28 });
  assert.ok(wegpunkte.some(p => p.y >= 48));
  assert.deepEqual(tasten, ['e']);
});

test('Vor einem sichtbaren Bossziel füllt der Einkauf nur bis zehn auf und prüft das Wechselgeld', async () => {
  const handel = neuerHandelsSpieler();
  const bestand = { Heiltrank: 8, Ruhetee: 9, Lampenöl: 0 };
  let geld = 20;
  let inventar = false;
  const waren = Object.keys(bestand);
  const page = {
    evaluate: async () => ({
      laden: !inventar, oben: true, unten: true, titel: inventar ? 'Inventar' : 'Apotheke', geld,
      zeilen: waren.map((name, i) => ({ name, bestand: bestand[name], taste: String(i + 1), aktiv: true, preis: 5, kraft: 0 })),
    }),
    keyboard: { up: async () => {}, down: async key => {
      if (key === 'i') { inventar = true; return; }
      if (key === 'Escape') { inventar = false; return; }
      assert.match(key, /^[12]$/);
      bestand[waren[Number(key) - 1]]++;
      geld -= 5;
    } },
  };
  const nav = { schritt: async () => {} };
  const welt = { karte: 'Markt', ziele: [{ name: 'Apothekerin', art: 'npc', x: 8, y: 8 }] };
  await handel.schritt(page, { art: 'welt' }, welt, nav, 'Starling stellen · hier');
  await handel.schritt(page, { art: 'buch', knoepfe: [{ kategorie: true, aktiv: true, text: 'Alle 3' }] }, null, nav, 'Starling stellen · hier');
  await handel.schritt(page, { art: 'welt' }, welt, nav, 'Starling stellen · hier');
  await handel.schritt(page, { art: 'handel' }, null, nav, 'Starling stellen · hier');
  await handel.schritt(page, { art: 'welt' }, welt, nav, 'Starling stellen · hier');
  assert.deepEqual(bestand, { Heiltrank: 10, Ruhetee: 10, Lampenöl: 0 });
  assert.deepEqual(handel.bericht.kaeufe.map(k => k.restgeld), [15, 10, 5]);
  assert.deepEqual(handel.bericht.vorBossen[0].bestand, { Heiltrank: 10, Ruhetee: 10 });
});

test('Vor der markierten Reviertür liest der Bot keine benachbarte Anweisung', async () => {
  const tasten = [], schritte = [];
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async (_s, p) => { schritte.push(p); return true; };
  const s = {
    karte: 'Revier', geistsicht: true, fuss: { x: 24, y: 24 }, halb: { x: 5, y: 3 },
    blick: { links: 0, rechts: 80, oben: 0, unten: 48 }, fest: ['11111','10001','11111'], hindernisse: [],
    marke: { x: 40, y: 8, rand: false }, prompt: 'Anweisung lesen',
    ziele: [{ name: 'Anweisung', art: 'read', x: 39, y: 24, prompt: 'Anweisung lesen' }],
  };
  await nav.schritt('Laterne untersuchen · Ashgrove Lane', s);
  assert.deepEqual(tasten, []);
  assert.deepEqual(schritte, [{ x: 40, y: 24 }]);
  s.geistsicht = false;
  s.prompt = 'Stadtkarte öffnen';
  s.ziele = [{ name: 'Stadtkarte', art: 'travel', x: 40, y: 24, prompt: s.prompt }];
  await nav.schritt('Laterne untersuchen · Ashgrove Lane', s);
  assert.deepEqual(tasten, ['e']);

  // Im ausdrücklich genannten Bezirk braucht es den örtlichen Eingang.
  s.karte = 'Ruine von St. Ebba';
  s.marke = null;
  s.ziele.push({ name: 'Krypta', art: 'door', x: 56, y: 24, prompt: '' });
  await nav.schritt('Krypta betreten · Krypta unter St. Ebba, Ruine von St. Ebba', s);
  assert.deepEqual(tasten, ['e']);
  assert.equal(schritte.length, 2);
});

import { neuerStillstand } from '../tools/spielerbot/stillstand.mjs';
import { einordnen, fehlgeschlagen } from '../tools/spielerbot/abnahme.mjs';

test('Nur zusammenhängende HUD-Zeit auf der Welt zählt, auch über Mitternacht', () => {
  const uhr = neuerStillstand();
  assert.equal(uhr.pruefe(1, '23:50 · Tag 1'), null);
  assert.equal(uhr.pruefe(2, '00:10 · Tag 2'), null); // 25 s
  uhr.pause(); // Kampf oder Ladebild
  assert.equal(uhr.pruefe(3, '03:40'), null);
  assert.equal(uhr.pruefe(4, null), null); // Gespräch, auch wenn dahinter eine Uhr steht
  assert.equal(uhr.pruefe(5, '09:00'), null);
  assert.equal(uhr.pruefe(6, '11:00'), null); // 25 + 150 s
  assert.match(uhr.pruefe(7, '11:10'), /188 Spielsekunden/);
  uhr.fortschritt(8);
  assert.equal(uhr.pruefe(8, '16:00'), null);
  assert.match(uhr.pruefe(9, '18:24'), /180 Spielsekunden/);
});

test('Pausen löschen weder Schritte noch bereits gemessene Weltzeit', () => {
  const uhr = neuerStillstand();
  uhr.fortschritt(21);
  for (let i = 21; i < 81; i++) {
    uhr.pause();
    assert.equal(uhr.pruefe(i, '06:00'), null);
  }
  assert.match(uhr.pruefe(81, null), /60 Schritten/);
});

test('Weltbild kennt nur gezeichnete Ziele im Sichtfeld und den eingeblendeten E-Hinweis', async () => {
  const sprite = (x, y) => ({ type: 'Sprite', active: true, x, y, displayHeight: 32, visible: true, alpha: 1 });
  const scene = {
    sys: { isVisible: () => true, isActive: () => true },
    cameras: { main: { id: 1, worldView: { x: 0, y: 0, right: 100, bottom: 80, contains: (x, y) => x < 100 && y < 80 } } },
    player: sprite(40, 40), get groundLayer() { assert.fail('Kartendaten'); },
    get blockers() { assert.fail('Kollisionsdaten'); },
    interactables: [
      { parts: [sprite(56, 40)], get def() { assert.fail('unsichtbarer Name'); } },
      { parts: [sprite(112, 64)] }, { parts: [{ ...sprite(56, 48), visible: false }] },
    ],
  };
  let prompt = '';
  const document = { querySelectorAll: () => [], querySelector: sel => ({
    checkVisibility: () => true, innerText: sel.startsWith('.prompt') ? prompt : '',
  }) };
  const nav = new Navigation({ evaluate: (fn, arg) => fn(arg, { window: { __nebel: { scene: () => scene } }, document }) });
  assert.deepEqual((await nav.sicht()).ziele.map(z => z.name), ['Person']);
  prompt = 'E Mit Ada sprechen';
  assert.deepEqual((await nav.sicht()).ziele.map(z => z.name), ['Ada']);
});

test('Ein Geistsicht-Ziel verlangt Q an der Markierung, danach E statt weiterzulaufen', async () => {
  const tasten = [];
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async (_s, p) => { tasten.push('gehen'); return true; };
  const ziel = 'Siegel untersuchen (Geistsicht, Q) · hier';
  const welt = {
    karte: 'Brücke', geistsicht: false, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    fuss: { x: 296, y: 104 }, halb: { x: 5, y: 3 }, ziele: [], marke: { x: 328, y: 88 },
  };
  await nav.schritt(ziel, welt);
  welt.geistsicht = true;
  const aktiv = 'Siegel untersuchen · hier';
  welt.ziele = [{ art: 'objekt', x: 328, y: 104, name: 'Untersuchen', prompt: '' }];
  await nav.schritt(aktiv, welt);
  welt.fuss.x = 312;
  welt.prompt = 'Siegel untersuchen';
  welt.ziele = [{ art: 'objekt', x: 328, y: 104, name: welt.prompt, prompt: welt.prompt }];
  await nav.schritt(aktiv, welt);
  assert.deepEqual(tasten, ['q', 'gehen', 'e']);
});

test('Eine Zeugenfrage „Was hast du …?“ ist kein Warenangebot', async () => {
  const handel = neuerHandelsSpieler();
  const nav = { letzterKontakt: { karte: 'Gasse', name: 'Greta' } };
  const welt = { karte: 'Gasse', ziele: [] };
  await handel.schritt({}, { art: 'welt' }, welt, nav, 'Greta · hier');
  const dialog = { art: 'dialog', name: 'Greta', sprecher: 'Greta Blumenverkäuferin',
    knoepfe: [{ wahl: true, taste: '1', text: '1 Was hast du letzte Nacht bemerkt?' }] };
  assert.equal(await handel.schritt({}, dialog, null, nav, 'Greta · hier'), null);
});

test('Nur eine exakt dokumentierte Sackgasse ist im geplanten Lauf eine Warnung', () => {
  const stelle = { karte: 'Gasse', wegweiser: 'Zeugin · hier', fenster: 'welt', hinweis: 'E Mit Ada sprechen',
    letzteNotiz: 'Mantel', sichtbareZiele: ['Ada', 'Laterne'] };
  const unbekannt = einordnen(stelle, '');
  assert.equal(unbekannt.fund, null);
  const qa = '<!-- Spielerbot NB-12 ' + unbekannt.kennung + ' -->';
  const erkannt = einordnen({ ...stelle, sichtbareZiele: ['Laterne', 'Ada'] }, qa);
  assert.equal(erkannt.fund, 'NB-12');
  const lauf = { ergebnis: 'Sackgasse (echt)', sackgasse: erkannt, fehler: [] };
  assert.equal(fehlgeschlagen(lauf), true);
  assert.equal(fehlgeschlagen(lauf, true), false);
  for (const anders of [{ karte: 'Brücke' }, { wegweiser: 'Ada' }, { fenster: 'dialog' },
    { letzteNotiz: 'Lied' }, { hinweis: '' }, { sichtbareZiele: ['Ada'] }]) {
    const sackgasse = einordnen({ ...stelle, ...anders }, qa);
    assert.equal(fehlgeschlagen({ ...lauf, sackgasse }, true), true);
  }
  for (const art of ['Absturz', 'Seitenfehler']) {
    assert.equal(fehlgeschlagen({ ...lauf, fehler: [{ art }] }, true), true);
  }
  for (const art of ['Abschlussbericht', 'Konsole', 'HTTP']) {
    assert.equal(fehlgeschlagen({ ...lauf, fehler: [{ art }] }, true), false);
  }
  assert.equal(fehlgeschlagen({ ergebnis: 'Fall 1 abgeschlossen', fehler: [{ art: 'Abschlussbericht' }] }), true);
  assert.equal(fehlgeschlagen({ ergebnis: 'Absturz', fehler: [] }, true), true);
  assert.equal(fehlgeschlagen({ ergebnis: 'Kampf-Wand', fehler: [] }, true), false);
  assert.equal(fehlgeschlagen({ ergebnis: 'Kapitel 3 abgeschlossen', fehler: [] }, true), false);
});

test('Ein einmal befragter Zeuge zieht den Bot nicht vom untersuchbaren Mantel zurück', async () => {
  const tasten = [], schritte = [];
  let x = 373, hinweis = 'Mit Mr. Halloway sprechen';
  const page = {
    keyboard: { down: async k => tasten.push(k), up: async () => {} },
    evaluate: async () => ({
      karte: 'Gasse', prompt: hinweis, geistsicht: false,
      blick: { links: 112, rechts: 592, oben: 129, unten: 399 },
      fuss: { x, y: 267 }, halb: { x: 5, y: 3 }, marke: { x: 392, y: 237 },
      ziele: [344, 392].map(x => ({ art: 'npc', name: 'Person', x, y: 265, prompt: '' })),
    }),
  };
  const nav = new Navigation(page);
  nav.gehe = async (_s, p) => { schritte.push(p.x); return true; };
  const ziel = 'Mr. Halloway · hier';
  await nav.schritt(ziel);
  await nav.schritt(ziel);
  assert.ok(schritte[0] < x);
  x = 348;
  hinweis = 'Mantel untersuchen';
  assert.equal(await nav.schritt(ziel), 'E – Mantel untersuchen');
  assert.deepEqual(tasten, ['e', 'e']);
  nav.neueNotiz();
  await nav.schritt(ziel);
  assert.ok(schritte.at(-1) > x);
});

test('Eine offene Frage zum genannten Vermissten geht einer allgemeinen Frage vor', async () => {
  const tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const s = {
    art: 'dialog', notizen: [], ziel: 'Greta · hier', sprecher: 'Greta', text: 'Wegen Elias, nicht wahr?',
    knoepfe: ['Was hast du letzte Nacht bemerkt?', 'Hat jemand nach Elias gefragt?', 'Schon gut.']
      .map((text, i) => ({ text, wahl: true, taste: String(i + 1) })),
  };
  await neuerFensterSpieler(1).schritt(page, s);
  assert.deepEqual(tasten, ['2']);
});

test('Kit wird nach den Ereignissen gefragt, ohne immer wieder Geschenke zu öffnen', async () => {
  const ui = neuerFensterSpieler(1);
  const tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const bild = { art: 'dialog', notizen: [], ziel: 'Kit · hier', sprecher: 'Kit', name: 'Kit',
    knoepfe: ['Etwas schenken …', 'Was hast du gehört?', 'Schon gut.']
      .map((text, i) => ({ text, wahl: true, taste: String(i + 1) })) };
  await ui.schritt(page, bild);
  await ui.schritt(page, bild);
  assert.deepEqual(tasten, ['2', '3']);
});

async function paareNachHinweis(anfang, neu, erfolg = true, hinweis = '', schluss = '') {
  const ui = neuerFensterSpieler(1);
  let zeilen = anfang;
  const ziel = 'Im Notizbuch zwei Informationen verknüpfen (J)';
  let art = 'welt', fokus = 0;
  const verknuepft = [], markiert = new Set();
  const bild = () => ({
    art, ziel: art === 'welt' ? ziel : '', ort: 'Gasse', toasts: [], anzahlFakten: zeilen.length,
    letzterSchluss: zeilen === anfang ? '' : schluss,
    notizen: art === 'welt' && erfolg && verknuepft.length ? ['Schlussfolgerung: Neue Spur'] : [],
    knoepfe: art === 'welt' ? [] : [{ text: (zeilen === anfang ? '6' : '7') + ' Fall 1', reiter: true, aktiv: true },
      ...zeilen.map((aussage, i) => ({ text: aussage, fakt: true, aussage, aktiv: markiert.has(i), fokus: i === fokus }))],
  });
  const page = { evaluate: async () => bild(), waitForTimeout: async () => {},
    keyboard: { up: async () => {}, down: async k => {
      if (k === 'j') art = art === 'welt' ? 'buch' : 'welt';
      if (k === 'ArrowUp') fokus = (fokus + zeilen.length - 1) % zeilen.length;
      if (k === 'Enter') markiert.add(fokus);
      if (k === 'v') { verknuepft.push([...markiert].sort()); markiert.clear(); }
    } } };
  await ui.schritt(page, bild());
  await ui.schritt(page, bild());
  zeilen = [...anfang, ...neu];
  if (hinweis) await ui.schritt(page, { art: 'text', titel: 'Auskunft', text: hinweis, ziel,
    notizen: ['Neuer Hinweis: Auskunft'], knoepfe: [] });
  await ui.schritt(page, bild());
  return verknuepft;
}

test('Nach einer sichtbaren Schlussfolgerung zuerst die beiden noch offenen Aussagen prüfen', async () => {
  const verknuepft = await paareNachHinweis(['Die Glocke läutet', 'Eine Glocke fehlt'],
    ['Der Glocke fehlt ein Teil', 'Am Steg liegt ein Schlüssel']);
  assert.deepEqual(verknuepft, [[0, 1], [2, 3]]);
});

test('Die geänderte Ziffer vor dem Fallreiter wiederholt kein schon versuchtes Paar', async () => {
  const paare = await paareNachHinweis(['Die Glocke läutet', 'Die Glocke läutet dreimal'], ['Das Boot kentert'], false);
  assert.deepEqual(paare, [[0, 1], [0, 2]]);
});

test('Mehrere passende Namen führen die neue Aussage auf einen früheren Beleg zurück', async () => {
  const paare = await paareNachHinweis(['Ein Lied hat Hester gelockt', 'Das Lied ist Miriam Veys Wiegenlied für ihre Tochter Lilian'],
    ['Miriam Vey will ihre tote Tochter Lilian zurückholen', 'Unter dem Altar liegt eine Krypta']);
  assert.deepEqual(paare, [[0, 1], [1, 2]]);
});

test('Der E-Hinweis „In die Krypta hinabsteigen“ führt im Zielbezirk direkt durch die markierte Tür', async () => {
  const tasten = [];
  const prompt = 'In die Krypta hinabsteigen';
  const page = {
    keyboard: { down: async k => tasten.push(k), up: async () => {} },
    evaluate: async () => ({
      karte: 'Ruine von St. Ebba', geistsicht: true, prompt,
      blick: { links: 76, rechts: 556, oben: 0, unten: 270 }, fuss: { x: 313, y: 69 }, halb: { x: 5, y: 3 },
      ziele: [{ name: 'Untersuchen', x: 296, y: 72, art: 'objekt', prompt: '' }], marke: { x: 312, y: 56 },
    }),
  };
  const nav = new Navigation(page);
  assert.equal(await nav.schritt('Dem Aschewächter entgegentreten · Krypta unter St. Ebba, Ruine von St. Ebba'), 'E – ' + prompt);
  assert.deepEqual(tasten, ['e']);
});

test('Nach dem Kutschentext wartet der Bot auf das Verschwinden des alten Ortes', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const folge = [];
  const page = {
    keyboard: { down: async k => folge.push(k), up: async () => {} }, waitForTimeout: async () => {},
    locator: () => ({ filter: ({ hasText }) => ({ first: () => ({
      waitFor: async ({ state }) => folge.push([hasText, state]),
    }) }) }),
  };
  await ui.schritt(page, { art: 'text', titel: 'Unterwegs: Journal lesen', ort: 'Revier',
    ziel: 'Offenes Grab · Ruine', knoepfe: [], notizen: [], toasts: [] });
  assert.deepEqual(folge, ['e', ['Revier', 'hidden']]);
});

import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { schreibeBericht } from '../tools/spielerbot/bericht.mjs';

test('Die Zusammenfassung nennt den belegten Fund oder alle drei Ohnmachten trotz langer Kämpfe', async t => {
  const ordner = await mkdtemp(join(tmpdir(), 'spielerbot-'));
  t.after(() => rm(ordner, { recursive: true, force: true }));
  const bericht = async b => {
    await schreibeBericht(ordner, { ziel: 'kapitel3_done', profil: 'normal', seed: 1, schritte: 274, echtSekunden: 465,
      orte: ['Ruine'], sperren: [], blockiert: [], kaempfe: [], fehler: [], fotos: [], ...b });
    return readFile(join(ordner, 'bericht.md'), 'utf8');
  };
  const bekannt = await bericht({ ergebnis: 'Sackgasse (echt)',
    sackgasse: { fund: 'NB-12', grund: 'Stillstand', sichtbareZiele: [], aktionen: [] } });
  assert.match(bekannt, /> \[!WARNING\]\n> .*Bekannter Fund NB-12/);
  const kampfenden = [261, 267, 274].map(n => n + ' · Kampfende: Ohnmacht · Aschewächter · 3/5 abgewehrt');
  const wand = await bericht({ ergebnis: 'Kampf-Wand', kampfwand: 'Aschewächter', kampfenden,
    letzteWelt: { karte: 'Krypta', sichtbareZiele: ['Markierte Stelle'] },
    letzteAktionen: Array(20).fill('Angriff im Takt') });
  for (const zeile of kampfenden) assert.ok(wand.includes(zeile));
  assert.match(wand, /Letztes Weltbild · Krypta.*Markierte Stelle/);
  assert.equal(wand.match(/Angriff im Takt/g).length, 20);
});

test('Vor einer längeren Mauer einen Bogen zum Küster gehen, ohne die Krypta erneut zu betreten', async () => {
  const tasten = [], gesperrt = [];
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } },
    { blockiert: fund => gesperrt.push(fund) });
  const kuester = { art: 'npc', name: 'Person', x: 264, y: 137 };
  const welt = {
    karte: 'Ruine', geistsicht: false, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    fuss: { x: 296, y: 184 }, halb: { x: 5, y: 3 }, marke: { x: 264, y: 109 },
    ziele: [kuester, { art: 'door', name: 'In die Krypta hinabsteigen', x: 312, y: 72 }],
  };
  nav.gehe = async (s, p) => {
    const alt = s.fuss;
    if (p.y < alt.y && alt.y === 184 && alt.x === 296) return false;
    if (p.y < alt.y && alt.x >= 224 && alt.x < 304) {
      if (alt.y === 168) return false;
      s.fuss = { x: alt.x, y: 168 };
      return true;
    }
    s.fuss = p;
    return true;
  };
  for (let i = 0; i < 20 && !tasten.length; i++) {
    if (Math.hypot(welt.fuss.x - kuester.x, welt.fuss.y - kuester.y) < 22) {
      welt.prompt = kuester.prompt = 'Mit Küster Anselm sprechen';
    }
    await nav.schritt('Küster Anselm · hier', welt);
  }
  assert.deepEqual(gesperrt, []);
  assert.deepEqual(tasten, ['e']);
});

test('Ohne Pfeil fällt die neue Spur nach Q vor den schon sichtbaren Personen im Revier auf', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const welt = {
    karte: 'Revier', geistsicht: false, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    fuss: { x: 375, y: 98 }, halb: { x: 5, y: 3 }, prompt: 'Mit Dr. Fenwick sprechen',
    ziele: [{ name: 'Dr. Fenwick', art: 'npc', x: 392, y: 105, prompt: 'Mit Dr. Fenwick sprechen' }],
  };
  nav.gehe = async () => { tasten.push('gehen'); return true; };
  await nav.schritt('Genauer umsehen (Geistsicht, Q) · hier', welt);
  welt.geistsicht = true;
  const spur = { art: 'objekt', name: 'Untersuchen', x: 120, y: 184 };
  welt.ziele = [...welt.ziele, spur];
  assert.match(await nav.schritt('Genauer umsehen · hier', welt), /Laufen zu Untersuchen/);
  welt.fuss = { x: 135, y: 184 };
  welt.prompt = spur.prompt = 'Stiefel untersuchen';
  await nav.schritt('Genauer umsehen · hier', welt);
  assert.deepEqual(tasten, ['q', 'gehen', 'e']);
});

test('Mit dem Hinweis aufs Notizbuch beendet der Bot das Gespräch ohne ein weiteres Training', async () => {
  const tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  await neuerFensterSpieler(2).schritt(page, {
    art: 'dialog', notizen: [], ziel: 'Im Notizbuch zwei Informationen verknüpfen (J)', sprecher: 'Holt',
    knoepfe: [{ wahl: true, taste: '3', text: '3 Kannst du mir beibringen, mich zu verteidigen?' },
      { wahl: true, taste: '6', text: '6 Bis später.' }],
  });
  assert.deepEqual(tasten, ['6']);
});

test('Im hinteren Flügel dem E-Hinweis zur Wachstube folgen, wenn der Spind im Revier liegt', async () => {
  const tasten = [], prompt = 'Zurück in die Wachstube';
  const nav = new Navigation({
    keyboard: { down: async k => tasten.push(k), up: async () => {} },
    evaluate: async () => ({
      karte: 'Revier, hinterer Flügel', prompt, geistsicht: false, ziele: [],
      blick: { links: 0, rechts: 480, oben: -47, unten: 223 }, fuss: { x: 216, y: 138 },
      halb: { x: 5, y: 3 }, marke: { x: 216, y: 137 },
    }),
  });
  assert.equal(await nav.schritt('Rooks Spind öffnen · Polizeirevier Kettlegate'), 'E – ' + prompt);
  assert.deepEqual(tasten, ['e']);
});

test('Keine weitere Übungsrunde auf der Suche nach dem Spind, das Pflichttraining bleibt erhalten', async () => {
  const tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const ui = neuerFensterSpieler(1);
  const dialog = (ziel, fragen) => ui.schritt(page, { art: 'dialog', notizen: [], ziel, sprecher: 'Holt',
    knoepfe: fragen.map((text, i) => ({ wahl: true, taste: String(i + 1), text })) });
  await dialog('Inspektorin Marlowe · hier', ['(Übungskampf beginnen)']);
  await dialog('Rooks Spind öffnen · hier', ['Noch eine Runde Übungskampf?', 'Bis später.']);
  assert.deepEqual(tasten, ['1', '2']);
});

test('Zurück zum Küster den zuvor durchquerten Gang rechts der Mauerecke nutzen', async () => {
  const nav = new Navigation({});
  const welt = {
    karte: 'Ruine', geistsicht: false, blick: { links: 0, rechts: 480, oben: 0, unten: 340 },
    fuss: { x: 328, y: 88 }, halb: { x: 5, y: 3 }, marke: { x: 328, y: 300 }, ziele: [],
  };
  nav.gehe = async (s, p) => { s.fuss = p; return true; };
  for (let i = 0; i < 3; i++) await nav.schritt('Ivy Marsh · hier', welt);
  welt.fuss = { x: 360, y: 296 };
  welt.marke = { x: 264, y: 109 };
  welt.ziele = [{ art: 'npc', name: 'Person', x: 264, y: 137 }];
  for (let i = 0; i < 8 && welt.fuss.y > 152; i++) {
    await nav.schritt('Küster Anselm · hier', welt);
    assert.ok(welt.fuss.x >= 320, 'Zu früh nach links in die Mauer eingebogen');
  }
  assert.ok(welt.fuss.y <= 152);
});

test('Denselben markierten Rückweg zum Fernziel auch beim zweiten Mal nehmen', async () => {
  const tasten = [], prompt = 'Hinaufsteigen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const welt = { karte: 'Krypta', prompt, geistsicht: false, blick: { links: -80, rechts: 400, oben: -39, unten: 231 },
    fuss: { x: 168, y: 154 }, halb: { x: 5, y: 3 }, marke: { x: 152, y: 152 },
    ziele: [{ name: prompt, prompt, art: 'door', x: 152, y: 168 }, { name: 'Spieldose', art: 'objekt', x: 152, y: 56 }] };
  nav.gehe = async () => assert.fail('Treppenhinweis übergangen');
  await nav.schritt('Küster Anselm · Ruine', welt);
  await nav.schritt('Küster Anselm · Ruine', welt);
  assert.deepEqual(tasten, ['e', 'e']);
});

test('Ohne nächsten Wegweiser bei der ansprechbaren Auftraggeberin nachfragen', async () => {
  const tasten = [], prompt = 'Mit Inspektorin Marlowe sprechen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  await nav.schritt('', { karte: 'Revier', geistsicht: false, prompt,
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, fuss: { x: 328, y: 81 }, halb: { x: 5, y: 3 },
    ziele: [{ name: 'Inspektorin Marlowe', prompt, art: 'npc', x: 344, y: 57 }] });
  assert.deepEqual(tasten, ['e']);
});

test('Beim nächsten Auftrag eine bekannte Kollision umgehen, ohne den Gang dauerhaft zu sperren', async () => {
  const nav = new Navigation({});
  const welt = { karte: 'Ruine', geistsicht: false, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    fuss: { x: 168, y: 88 }, halb: { x: 5, y: 3 }, marke: { x: 168, y: 152 }, ziele: [] };
  const punkte = [];
  nav.gehe = async (_s, p) => { punkte.push(p); return false; };
  await nav.schritt('Ivy · hier', welt);
  await nav.schritt('Pip · Gasse', welt);
  welt.blick = { ...welt.blick, links: 160, rechts: 176 };
  await nav.schritt('Agnes · hier', welt);
  assert.equal(punkte[0].x, 168);
  assert.notEqual(punkte[1].x, 168);
  assert.equal(punkte[2].x, 168);
});

test('Im engen Gang neben Elias vor dem Abbiegen mittig an der Figur vorbeigehen', async () => {
  const nav = new Navigation({});
  const welt = { karte: 'Revier', geistsicht: false, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    fuss: { x: 242, y: 104 }, halb: { x: 5, y: 3 }, marke: { x: 232, y: 218 },
    ziele: [{ name: 'Elias', art: 'npc', x: 232, y: 137 }] };
  nav.gehe = async (s, p) => {
    assert.ok(p.y < 132 || p.x >= 245, 'Der Mantel bleibt an Elias hängen');
    s.fuss = p;
    return true;
  };
  for (let i = 0; i < 3 && welt.fuss.y < 152; i++) await nav.schritt('Miriam Vey · Lagerhaus 7, Kanalhafen', welt);
  assert.ok(welt.fuss.y >= 152);
});

test('Bei einer Fallantwort zählen gelesene Bestätigungen und Schlüsse auch nach dem Schließen des Notizbuchs', async () => {
  for (const seed of [1, 2, 3]) {
    const ui = neuerFensterSpieler(seed);
    const tasten = [];
    const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
    const ziel = 'Constable Price · hier';
    await ui.schritt(page, { art: 'welt', ziel, knoepfe: [], notizen: [
      'Schlussfolgerung: Die Spur führt zu M. Vey', 'Schlussfolgerung: Elias ist nicht ertrunken',
      'Bestätigt: Elias hat sich aus dem Kanal gezogen.', 'Bestätigt: Elias ist nach dem Sturz zum Pfandhaus gegangen.',
    ] });
    await ui.schritt(page, { art: 'dialog', ziel, notizen: [], sprecher: 'Price',
      text: 'Na dann. Ich höre. Was ist mit Elias Thorne passiert?',
      knoepfe: ['Er war betrunken und ist im Kanal ertrunken.', 'Miriam Vey hat ihn mit einem Ritual in den Kanal gelockt. Er ist tot.',
        'Vey wollte ihn mit einem Ritual holen. Elias lebt. Die Spur führt zum Pfandhaus. Schick jemanden hin.', 'Ich brauche noch Zeit.']
        .map((text, i) => ({ wahl: true, taste: String(i + 1), text })),
    });
    assert.deepEqual(tasten, ['3']);
  }
});

test('Auf dem Weg zu Hester bei einer langen Wand den bekannten Durchgang wiederfinden', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const welt = { karte: 'Revier', geistsicht: false, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    fuss: { x: 376, y: 104 }, halb: { x: 5, y: 3 }, ziele: [] };
  // Sichtbarer Hinweg vom Arzt über den Gang zum Spind.
  for (const [x, y] of [[296, 104], [248, 104], [248, 184], [312, 184], [312, 216]]) {
    welt.marke = { x, y: y - 16 };
    nav.gehe = async s => { s.fuss = { x, y }; return true; };
    await nav.schritt('Zum Spind · hier', welt);
  }
  const hester = { art: 'npc', name: 'Person', x: 424, y: 105 };
  welt.ziele = [hester];
  welt.marke = { x: 424, y: 76 };
  nav.gehe = async (s, p) => {
    if (s.fuss.x >= 264 && s.fuss.y > 168 && p.y <= 168) return false;
    s.fuss = p;
    return true;
  };
  for (let i = 0; i < 22 && !tasten.length; i++) {
    if (Math.hypot(welt.fuss.x - hester.x, welt.fuss.y - hester.y) < 22) {
      welt.prompt = hester.prompt = 'Mit Hester Marsh sprechen';
    }
    await nav.schritt('Hester Marsh · hier', welt);
  }
  assert.deepEqual(tasten, ['e']);
});

test('Eine neue Auskunft mit dem im letzten Schluss genannten Ort abgleichen', async () => {
  const paare = await paareNachHinweis(
    ['Rook sang als Junge in Miriam Veys Chor.', 'Der Chor versammelt sich im Lagerhaus am Kanalhafen.'],
    ['Rook war in den Nächten nicht auf seinem Posten.', 'Vey braucht die alte Glocke für ihr Ritual.'],
    true, 'Fehlt nur die Glocke. Schau in den Glockenstuhl.', 'Der Chor sammelt sich im Lagerhaus am Kanalhafen.');
  assert.deepEqual(paare, [[0, 1], [1, 3]]);
});

test('Im Lagerhaus bei einem Ziel „hier“ zuerst der Person nähern, statt zum Kai zurückzugehen', async () => {
  const tasten = [], prompt = 'Hinaus zum Kai';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} }, evaluate: async () => ({
    karte: 'Lagerhaus', geistsicht: tasten.at(-1) === 'q' && tasten.length === 1, prompt,
    blick: { links: -64, rechts: 416, oben: -39, unten: 231 }, fuss: { x: 168, y: 154 }, halb: { x: 5, y: 3 },
    ziele: [{ name: 'Person', art: 'npc', x: 168, y: 121 }],
  }) });
  nav.gehe = async (_s, p) => { tasten.push(p.y < 154 ? 'hoch' : 'weg'); return true; };
  for (let i = 0; i < 3 && !tasten.some(t => t !== 'q'); i++) await nav.schritt('Miriam Vey · hier');
  assert.equal(tasten.at(-1), 'hoch');
});

test('Nach dem Fall ohne neue Spur bei der früheren Auftraggeberin nachfragen', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const feld = { notizen: [], ziel: '', toasts: [], knoepfe: [], ort: 'Lagerhaus' };
  await ui.schritt(page, { ...feld, art: 'dialog', name: 'Frau Kurz', sprecher: 'Frau Kurz', ort: 'Amt in London',
    toasts: ['Neuer Auftrag: Fall 3'], knoepfe: [{ wahl: true, taste: '1', text: 'Verstanden.' }] });
  await ui.schritt(page, { ...feld, art: 'text', titel: 'Geschafft', fallBeleg: 'Fall 3 abgeschlossen' });
  await ui.schritt(page, { ...feld, art: 'welt' });
  for (let i = 0; i < 3; i++) await ui.schritt(page, { ...feld, art: 'buch' });
  assert.equal(ui.nebenziel(), 'Frau Kurz · Amt in London');
  const marke = text => ({ text, taste: '2', reiseziel: true });
  await ui.schritt(page, { ...feld, art: 'karte', knoepfe: [marke('Stadtkarte von London')] });
  await ui.schritt(page, { ...feld, art: 'karte', knoepfe: [marke('Amt in London')] });
  assert.deepEqual(tasten.slice(-2), ['ArrowDown', '2']);
  await ui.schritt(page, { ...feld, art: 'welt', ziel: 'Neue Zeugin · hier' });
  assert.equal(ui.nebenziel(), null);
});

test('Ohne Zielpfeil zum gesehenen Eingang zurückkehren und erst beim E-Hinweis hinausgehen', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const welt = { karte: 'Lagerhaus', geistsicht: false, blick: { links: -64, rechts: 416, oben: -39, unten: 231 },
    fuss: { x: 168, y: 154 }, halb: { x: 5, y: 3 }, marke: { x: 232, y: 43 }, ziele: [] };
  nav.gehe = async () => true;
  await nav.schritt('Miriam Vey · hier', welt);
  welt.fuss = { x: 211, y: 72 };
  welt.marke = null;
  const zurueck = () => nav.schritt('Marlowe · Revier', welt, { wegweiser: false });
  assert.match(await zurueck(), /Rückweg zum Eingang/);
  assert.deepEqual(tasten, []);
  welt.fuss = { x: 168, y: 154 };
  welt.prompt = 'Hinaus zum Kai';
  welt.ziele = [{ ...welt.fuss, name: welt.prompt, art: 'door', prompt: welt.prompt }];
  assert.equal(await zurueck(), 'E – Hinaus zum Kai');
  assert.deepEqual(tasten, ['e']);
});

test('Bei Agnes nach der Auskunft zur Glocke den Abschied erkennen und der Notizbuchspur folgen', async () => {
  const tasten = [], ui = neuerFensterSpieler(2);
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const ziel = 'Im Notizbuch zwei Informationen verknüpfen (J)';
  await ui.schritt(page, { art: 'dialog', sprecher: 'Agnes Crane', ziel, notizen: ['Neuer Hinweis: Drei Stimmen'],
    knoepfe: [{ wahl: true, taste: '1', text: '1 Kennst du Thomas Rook?' },
      { wahl: true, taste: '2', text: '2 Ich lasse dich in Ruhe.' }] });
  await ui.schritt(page, { art: 'welt', ziel, notizen: [], knoepfe: [] });
  assert.deepEqual(tasten, ['2', 'j']);
});

test('Ein gemeinsames „als“ ist kein Beleg für die Verknüpfung zweier Aussagen', async () => {
  const paare = await paareNachHinweis(
    ['Constable Rook sang als Junge in Miriam Veys Chor.', 'Der Chor versammelt sich im Lagerhaus 7 am Kanalhafen.'],
    ['Rook war in den Nächten nicht auf seinem Posten.', 'Vey braucht die alte Glocke von St. Ebba als drittes Stück ihres Rituals.'],
    true, 'Fehlt nur die Glocke.', 'Rooks Nächte führen zum Kanalhafen. Der Chor sammelt sich im Lagerhaus 7.');
  assert.deepEqual(paare, [[0, 1], [1, 3]]);
});

test('Die zuerst fokussierte Kartenmarke nach dem Kartentitel noch einmal anwählen', async () => {
  const ui = neuerFensterSpieler(2, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const zeige = (fokus, name) => ui.schritt(page, { art: 'karte', notizen: [], ziel: 'Inspektorin Marlowe · Polizeirevier Kettlegate',
    knoepfe: ['1', '2', '3'].map(taste => ({ taste, text: taste === fokus ? name : 'Kartenmarke ' + taste,
      reiseziel: true, fokus: taste === fokus })) });
  await zeige('1', 'Stadtkarte von Kettlegate');
  await zeige('2', 'Ashgrove Lane');
  await zeige('1', 'Polizeirevier Kettlegate');
  assert.deepEqual(tasten, ['ArrowDown', 'ArrowUp', '1']);
});

test('Direkt auf eine nahe sichtbare Person zugehen, wenn weder Q noch ein Pfeil auf eine andere Spur weist', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async () => true;
  const aktion = await nav.schritt('Miriam Vey · hier', { karte: 'Lagerhaus', geistsicht: false,
    blick: { links: -64, rechts: 416, oben: -39, unten: 231 }, fuss: { x: 168, y: 154 }, halb: { x: 5, y: 3 },
    ziele: [{ name: 'Person', art: 'npc', x: 168, y: 121 }] });
  assert.match(aktion, /Laufen zu Person/);
  assert.deepEqual(tasten, []);
});

test('Ein unbekannter Stillstand bleibt rot und wird im Bericht als ungeprüft gekennzeichnet', async t => {
  const ordner = await mkdtemp(join(tmpdir(), 'spielerbot-'));
  t.after(() => rm(ordner, { recursive: true, force: true }));
  const probe = { ziel: 'kapitel3_done', profil: 'normal', seed: 1, ergebnis: 'Stillstand (ungeprüft)',
    schritte: 733, echtSekunden: 736, orte: ['Revier'], sperren: [], blockiert: [], kaempfe: [], fehler: [], fotos: [],
    sackgasse: { grund: '60 Schritte', sichtbareZiele: ['Person'], aktionen: ['Laufen zu Person'], fund: null } };
  assert.equal(fehlgeschlagen(probe, true), true);
  await schreibeBericht(ordner, probe);
  const md = await readFile(join(ordner, 'bericht.md'), 'utf8');
  assert.match(md, /> \[!CAUTION\]\n> .*Ursache offen/);
  assert.doesNotMatch(md, /Sackgasse \(echt\)/);
});

test('Vor dem offenen Grab nach der Kollision die schmale Lücke zwischen den Hindernissen mittig nehmen', async () => {
  const blockiert = [], nav = new Navigation({}, { blockiert: fund => blockiert.push(fund) });
  const karte = { karte: 'Ruine', geistsicht: false, blick: { links: 0, rechts: 480, oben: 82, unten: 352 },
    fuss: { x: 168, y: 305 }, halb: { x: 5, y: 3 }, marke: { x: 104, y: 200 },
    ziele: [{ name: 'Person', art: 'npc', x: 136, y: 281 }] };
  nav.gehe = async (s, p) => {
    if (p.y < s.fuss.y && Math.abs(p.x - 120) > 2.5) return false;
    // Ein längerer Schritt von rechts endet zunächst sechs Pixel neben der Mitte.
    s.fuss = p.x === 120 && s.fuss.x >= 130 ? { x: 114, y: p.y } : p;
    return true;
  };
  for (let i = 0; i < 10 && karte.fuss.y >= 305; i++) await nav.schritt('Offenes Grab untersuchen · hier', karte);
  assert.deepEqual(blockiert, []);
  assert.ok(karte.fuss.y < 305);
  assert.equal(karte.fuss.x, 120);
});

test('Vor Weiter auf der Siegtafel das Einblenden abwarten, damit der erste Tastendruck ankommt', async () => {
  let zeit = 0;
  const gedrueckt = [], page = { keyboard: { down: async k => gedrueckt.push({ k, zeit }), up: async () => {} },
    waitForTimeout: async ms => { zeit += ms; } };
  await neuerFensterSpieler().schritt(page, { art: 'text', titel: 'Sieg: Sergeant Holt', ziel: 'Inspektorin Marlowe · hier',
    notizen: [], knoepfe: [{ text: 'Weiter E', taste: 'E', fokus: true }] });
  assert.equal(gedrueckt.length, 1);
  assert.equal(gedrueckt[0].k, 'e');
  assert.ok(gedrueckt[0].zeit >= 300);
});

test('Nach der Ohnmacht merkst du dir Rook auch beim erneuten Betreten des Lagerhauses', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const ziel = 'Miriam Vey · hier', prompt = 'Mit Constable Rook sprechen';
  const welt = { karte: 'Lagerhaus', fuss: { x: 128, y: 86 }, halb: { x: 5, y: 3 }, geistsicht: false,
    blick: { links: -64, rechts: 416, oben: -39, unten: 231 }, prompt,
    ziele: [{ name: 'Constable Rook', art: 'npc', x: 120, y: 73, prompt }] };
  assert.equal(await nav.schritt(ziel, welt), 'E – ' + prompt);
  assert.equal(nav.wiederhole(), true);
  const tür = 'Lagerhaus betreten';
  await nav.schritt('Miriam Vey · Lagerhaus, Hafen', { ...welt, karte: 'Hafen', prompt: tür,
    ziele: [{ name: tür, prompt: tür, art: 'door', ...welt.fuss }] });
  welt.prompt = '';
  welt.fuss = { x: 168, y: 154 };
  welt.ziele = [{ name: 'Untersuchen', art: 'objekt', x: 72, y: 136 }, { name: 'Person', art: 'npc', x: 120, y: 73 }];
  nav.gehe = async () => true;
  assert.match(await nav.schritt(ziel, welt), /Laufen zu Constable Rook/);
  assert.deepEqual(tasten, ['e', 'e']);
});

test('Auch auf dem bekannten Weg zum Lagerhaus vor der schmalen Gasse auf die Spur wechseln', async () => {
  const nav = new Navigation({});
  const welt = { karte: 'Hafen', fuss: { x: 24, y: 75 }, halb: { x: 5, y: 3 }, geistsicht: false,
    blick: { links: 0, rechts: 480, oben: -23, unten: 247 }, marke: { x: 312, y: 56 }, ziele: [] };
  nav.gehe = async s => { s.fuss = { x: 110, y: 75 }; return true; };
  await nav.schritt('Zum Kai · hier', welt);
  await nav.schritt('Zum Kai · hier', welt);
  welt.fuss = { x: 24, y: 78 };
  welt.marke = { x: 312, y: 24 };
  nav.gehe = async (s, p) => { s.fuss = p; return true; };
  await nav.schritt('Zurück · Lagerhaus, Hafen', welt);
  assert.deepEqual(welt.fuss, { x: 24, y: 72 });
});

test('Bei einer langen Geraden lässt der Bot die Taste an der geplanten Kachelmitte los', async t => {
  const zeiten = [];
  t.mock.method(globalThis, 'setTimeout', (fn, ms) => { zeiten.push(ms); queueMicrotask(fn); });
  const nav = new Navigation({ keyboard: { down: async () => {}, up: async () => {} } });
  // Bei 1056 ms legte die Figur am Kai etwa 80 statt der geplanten 96 Pixel zurück.
  const welt = { karte: 'Kai', blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    fuss: { x: 24, y: 72 }, halb: { x: 5, y: 3 }, marke: { x: 312, y: 56 }, ziele: [] };
  nav.sicht = async () => ({ fuss: { x: 24 + zeiten[0] * 0.072 + 1.5, y: 72 } });
  const meldung = await nav.schritt('Eingang · hier', welt);
  const ende = Number(meldung.match(/Richtung (\d+),72/)[1]);
  assert.ok(ende - 24 >= 64);
  assert.ok(zeiten[0] <= 1150);
  assert.ok(Math.abs((await nav.sicht()).fuss.x - ende) < 3);
});

test('Auch ein beschrifteter Zugang ohne Verb wie „Ins Lumen-Theater“ ist eine Tür', async () => {
  for (const prompt of ['Ins Lumen-Theater', 'Zum Lumen-Theater', 'In das Lumen-Theater']) {
    const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} },
      evaluate: async () => ({ karte: 'Nordtor-Viertel', fuss: { x: 197, y: 55 }, halb: { x: 5, y: 3 },
        blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, geistsicht: false,
        prompt, marke: { x: 200, y: 23 }, ziele: [] }) });
    nav.gehe = async () => true;
    const schritt = await nav.schritt('Madame Odile Varenne · Lumen-Theater, Nordtor-Viertel');
    assert.equal(schritt, 'E – ' + prompt);
    assert.deepEqual(tasten, ['e']);
    assert.equal(nav.letzterKontakt.art, 'door');
  }
});

import { liesFenster } from '../tools/spielerbot/fenster.mjs';
import { aufgabe } from '../tools/spielerbot/navigation.mjs';

test('Bei einer gekürzten HUD-Zeile bleibt der abgeschnittene Ortsname verborgen', async () => {
  const gezeigt = 'Madame Odile Varenne · Lumen-Theater, Nor';
  const innerText = gezeigt + 'dtor-Viertel', breite = (gezeigt.length + 1) * 8;
  const zeile = { innerText, clientWidth: breite, scrollWidth: innerText.length * 8, checkVisibility: () => true,
    getBoundingClientRect: () => ({ top: 0, bottom: 20, left: 0, right: breite }) };
  const root = { querySelector: () => null, querySelectorAll: sel => sel === '.hud .goal' ? [zeile] : [] };
  const document = { querySelector: () => root, querySelectorAll: () => [],
    createTreeWalker: () => { const liste = [{ data: innerText }]; return { nextNode: () => liste.shift() }; },
    createRange: () => {
      let ende;
      return { setStart() {}, setEnd(_, i) { ende = i; }, getBoundingClientRect: () => ({ right: ende * 8, width: 8 }) };
    } };
  const page = { evaluate: fn => fn({ document, innerWidth: 1280, innerHeight: 720, NodeFilter: { SHOW_TEXT: 4 },
    getComputedStyle: () => ({ textOverflow: 'ellipsis', fontSize: '8px', paddingRight: '0px' }) }) };
  assert.equal((await liesFenster(page)).ziel, gezeigt + '…');
  zeile.scrollWidth = breite;
  assert.equal((await liesFenster(page)).ziel, innerText);
});

test('Das Ausschalten der Q-Hilfe am gekürzten Wegweiser ist kein neuer Auftrag', () => {
  assert.equal(aufgabe('Siegel untersuchen (Geistsicht, Q) · h…'), aufgabe('Siegel untersuchen · hier'));
  assert.notEqual(aufgabe('Siegel untersuchen · Gasse'), aufgabe('Siegel untersuchen · hier'));
});

test('Der erkennbare Anfang des Bezirks hält den Bot am Theaterpfeil statt an der Stadtkarte', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const karte = { karte: 'Nordtor-Viertel', fuss: { x: 24, y: 122 }, halb: { x: 5, y: 3 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, marke: { x: 200, y: 26 },
    ziele: [{ name: 'Stadtkarte öffnen', prompt: 'Stadtkarte öffnen', art: 'travel', x: 24, y: 122 }] };
  nav.gehe = async () => true;
  assert.match(await nav.schritt('Madame Odile Varenne · Lumen-Theater, Nor…', karte), /Laufen zu Markierte Stelle/);
  assert.deepEqual(tasten, []);
});

test('Bei ganz abgeschnittenem Bezirk zählt die sichtbare Türmarkierung vor dem Eingang zur Stadtkarte', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const karte = { karte: 'Nordtor-Viertel', fuss: { x: 24, y: 122 }, halb: { x: 5, y: 3 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, marke: { x: 200, y: 26 },
    prompt: 'Stadtkarte öffnen', ziele: [{ name: 'Stadtkarte öffnen', prompt: 'Stadtkarte öffnen', art: 'travel', x: 24, y: 122 }] };
  nav.gehe = async () => true;
  assert.match(await nav.schritt('Madame Odile Varenne · Lumen-Theater,…', karte), /Laufen zu Markierte Stelle/);
  assert.deepEqual(tasten, []);
});

test('Der lesbare Q-Hinweis an der Lupe zählt auch mit abgeschnittenem „hier“', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async () => true;
  await nav.schritt('Luftzug untersuchen (Geistsicht, Q) · h…', { karte: 'Ruine', ziele: [], geistsicht: false,
    fuss: { x: 120, y: 120 }, halb: { x: 5, y: 3 }, marke: { x: 144, y: 104 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 } });
  assert.deepEqual(tasten, ['q']);
});

test('Ein E-Hinweis an der Luke neben Mott Gale verdrängt die markierte Person nicht', async () => {
  const tasten = [], schritte = [];
  let fuss = { x: 661, y: 338 }, prompt = 'In die alten Gaskanäle steigen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} }, evaluate: async () => ({
    karte: 'Nordtor-Viertel', blick: { links: 408, rechts: 888, oben: 187, unten: 457 },
    fuss, halb: { x: 5, y: 3 }, geistsicht: false, prompt, marke: { x: 680, y: 318 },
    ziele: [{ name: 'Untersuchen', art: 'objekt', x: 648, y: 344 }, { name: 'Person', art: 'npc', x: 680, y: 345 }],
  }) });
  nav.gehe = async (_, p) => { schritte.push(p); return true; };
  await nav.schritt('Mott Gale · hier');
  assert.deepEqual(tasten, []);
  assert.equal(schritte.length, 1);
  fuss = { x: 664, y: 346 };
  prompt = 'Mit Mott Gale sprechen';
  assert.equal(await nav.schritt('Mott Gale · hier'), 'E – Mit Mott Gale sprechen');
  assert.deepEqual(tasten, ['e']);
});

test('Ein ausdrücklich gewählter Rückweg im Gespräch bleibt bei unverändertem HUD Ziel der Fahrt', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const welt = { art: 'welt', notizen: [], knoepfe: [], toasts: [], ort: 'Nordtor-Viertel', ziel: 'Hettie · Uhrturm' };
  const tor = { art: 'door', karte: welt.ort, name: 'In den Uhrturm', prompt: 'In den Uhrturm', x: 536, y: 40 };
  await ui.schritt(page, welt);
  await ui.schritt(page, { ...welt, ort: 'Uhrturm am Nordtor', ziel: 'Hettie · hier' }, tor);
  const revier = { ...welt, ort: 'Revier', ziel: 'Inspektorin Marlowe · hier', prompt: 'Mit Inspektorin Marlowe sprechen' };
  await ui.schritt(page, revier);
  await ui.schritt(page, { ...revier, art: 'dialog', name: 'Inspektorin Marlowe', sprecher: 'Inspektorin Marlowe',
    text: 'Du gehst durch den Turm hinauf.', knoepfe: [{ wahl: true, taste: '1', text: '1 Zum Uhrturm.' }] });
  await ui.schritt(page, revier);
  assert.deepEqual(tasten, ['1', 'j']);
  await ui.schritt(page, { ...welt, art: 'buch', ziel: '', knoepfe: [{ hauptauftrag: true, auftragsziel: 'Finde den Dieb' }] });
  assert.match(ui.nebenziel(), /Uhrturm.*Nordtor-Viertel/);
  await ui.schritt(page, { ...welt, art: 'karte', ziel: '', knoepfe: [
    { reiseziel: true, taste: '1', text: 'Revier', zielmarke: 'Ziel' },
    { reiseziel: true, taste: '5', text: 'Nordtor-Viertel' }] });
  assert.equal(tasten.at(-1), '5');
  await ui.schritt(page, { ...welt, ziel: 'Inspektorin Marlowe · Revier' });
  assert.equal(ui.gemerkteTuer().x, 536);
  await ui.schritt(page, { ...welt, ort: 'Uhrturm am Nordtor', ziel: 'Neues Ziel · hier' }, tor);
  assert.equal(ui.nebenziel(), null);
  assert.equal(ui.gemerkteTuer(), null);
});

test('Eine zuvor benutzte Tür außerhalb des Bildes über den sichtbaren Bildrand erreichen', async () => {
  const nav = new Navigation({}), weg = [];
  nav.gehe = async (_, p) => { weg.push(p); return true; };
  const welt = { karte: 'Nordtor-Viertel', fuss: { x: 24, y: 122 }, halb: { x: 5, y: 3 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, geistsicht: false,
    marke: { x: 8, y: 96 }, ziele: [{ name: 'Stadtkarte öffnen', art: 'travel', prompt: 'Stadtkarte öffnen', x: 24, y: 122 }] };
  const gemerkt = { x: 536, y: 40, name: 'In den Uhrturm' };
  assert.match(await nav.schritt('Zum Uhrturm · Nordtor-Viertel', welt, { gemerkt, wegweiser: false }), /Laufen zu In den Uhrturm/);
  assert.ok(weg[0].x > 24 && weg[0].x < 480);
});

test('Ein Gespräch mit einem namentlich bekannten Astronomen löst keine Bossfahrt aus', async () => {
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} } };
  const handel = neuerHandelsSpieler();
  const welt = { karte: 'Sternwarte am Krater', ziele: [{ name: 'Stadtkarte öffnen', art: 'travel' }] };
  const aktion = await handel.schritt(page, { art: 'welt' }, welt, {}, 'Professor Lucius Starling · hier');
  assert.equal(aktion, null);
  assert.deepEqual(tasten, []);
});

test('Bei einer Einkaufsfahrt auf der Karte erst den Ortsnamen lesen und kein beliebiges Ziel wählen', async () => {
  const tasten = [], handel = neuerHandelsSpieler();
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  page.evaluate = async () => null;
  const nav = { schritt: async () => {} };
  await handel.schritt(page, { art: 'welt' }, { karte: 'Altmarkt',
    ziele: [{ name: 'Apothekerin', art: 'npc', x: 8, y: 8 }] }, nav, 'Zum Revier');
  const welt = { karte: 'Revier', geld: 40, ziele: [{ name: 'Stadtkarte öffnen', art: 'travel', x: 8, y: 8 }] };
  const ziel = 'Starling stellen · hier';
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  for (const text of ['Kartenmarke 2', 'Altmarkt']) {
    await handel.schritt(page, { art: 'karte', knoepfe: [
      { reiseziel: true, taste: '1', text: 'Sternwarte', zielmarke: 'Ziel' },
      { reiseziel: true, taste: '2', text }] }, null, nav, ziel);
  }
  assert.deepEqual(tasten.slice(-2), ['ArrowDown', '2']);
  assert.deepEqual(handel.bericht.vorBossen, []);
});

test('Im HUD entscheidet die einzeilige Beschriftung innerhalb der Wegweiser-Box', async () => {
  const box = { checkVisibility: () => true, innerText: '➤ Ziel · Ort Rest', clientWidth: 128, scrollWidth: 128,
    getBoundingClientRect: () => ({ top: 0, bottom: 20, left: 0, right: 128 }) };
  const zeile = { ...box, innerText: '➤ Ziel · Ort…' };
  const root = { querySelector: () => null, querySelectorAll: sel =>
    sel === '.hud .goal' ? [box] : sel === '.hud .goal .gmain' ? [zeile] : [] };
  const document = { querySelector: () => root, querySelectorAll: () => [] };
  const page = { evaluate: fn => fn({ document, innerWidth: 1280, innerHeight: 720 }) };
  assert.equal((await liesFenster(page)).ziel, 'Ziel · Ort…');
});

test('Beim Auftrag für eine andere Person wird keine Anschuldigung vorgezogen', async () => {
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const s = { art: 'dialog', notizen: [], sprecher: 'Inspektorin Marlowe', name: 'Inspektorin Marlowe',
    text: 'Noch etwas?', knoepfe: ['Wie stehe ich im Revier?', 'Ich weiß, wer der Maulwurf ist.', 'Nichts weiter.']
      .map((text, i) => ({ text, wahl: true, taste: String(i + 1) })) };
  await ui.schritt(page, { ...s, ziel: 'Dr. Fenwick · hier' });
  await ui.schritt(page, { ...s, ziel: 'Inspektorin Marlowe · hier' });
  assert.deepEqual(tasten, ['3', '2']);
});

test('„Sprich … noch einmal an“ gilt einmal und nur vor der genannten Person', async () => {
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const welt = { art: 'welt', notizen: [], knoepfe: [], toasts: [], ort: 'Revier', ziel: '', prompt: 'E Mit Inspektorin Marlowe sprechen' };
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  await ui.schritt(page, { ...welt, art: 'dialog', text: '(Ende von Fall 4. Sprich Marlowe noch einmal an.)',
    name: 'Inspektorin Marlowe', knoepfe: [{ text: 'Gute Nacht.', wahl: true, taste: '1' }] });
  await ui.schritt(page, { ...welt, prompt: 'E Mit Holt sprechen' });
  assert.deepEqual(tasten, ['1']);
  await ui.schritt(page, welt);
  await ui.schritt(page, welt);
  assert.deepEqual(tasten, ['1', 'e']);
});

test('Zur bekannten Gießerei führt der Rückweg zur Stadtkarte auch bei wechselnder Zwischenmarke', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const stadtkarte = { art: 'travel', prompt: 'Stadtkarte öffnen', name: 'Stadtkarte öffnen', x: 24, y: 90 };
  const ziel = 'Meister Hugh Brannock · Glockengießerei Br…';
  const karte = { karte: 'Ashgrove Lane', fuss: { x: 24, y: 90 }, halb: { x: 5, y: 3 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, prompt: stadtkarte.prompt, ziele: [stadtkarte] };
  await nav.schritt('Martha · Ashgrove Lane', { ...karte, karte: 'Glockengießerei Brannock' });
  nav.gehe = async () => true;
  await nav.schritt('Martha · hier', { ...karte, marke: { x: 320, y: 162 } });
  const mitte = { ...karte, fuss: { x: 632, y: 215 }, ziele: [], prompt: '', blick: { ...karte.blick, links: 392, rechts: 872 } };
  // Auf dem Hinweg einmal über die westliche Brücke gelaufen.
  for (const [x, y] of [[104, 90], [184, 90], [264, 90], [312, 90], [312, 152], [312, 215], [392, 215], [472, 215], [552, 215]]) {
    await nav.schritt('Martha · hier', { ...mitte, fuss: { x, y }, blick: { ...karte.blick, rechts: 872 }, marke: { x: 648, y: 185 } });
  }
  for (const marke of [{ x: 855, y: 168, rand: true }, { x: 814, y: 162 }]) {
    assert.match(await nav.schritt(ziel, { ...mitte, marke }), /Rückweg zum Eingang/);
  }
  assert.equal(await nav.schritt(ziel, { ...karte, marke: { x: 320, y: 162 } }), 'E – Stadtkarte öffnen');
  assert.deepEqual(tasten, ['e', 'e']);
});

test('Ein bekannter Zugang auf der anderen Seite des Flusses ist nur über den gegangenen Steg erreichbar', async () => {
  const nav = new Navigation({});
  const karte = { karte: 'Gasse', halb: { x: 5, y: 3 }, ziele: [],
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, marke: { x: 320, y: 165 } };
  const stadtkarte = { art: 'travel', prompt: 'Stadtkarte öffnen', name: 'Stadtkarte öffnen', x: 24, y: 88 };
  nav.eingaenge.set('Revier', stadtkarte);
  const schritte = [];
  nav.gehe = async (_, punkt) => { schritte.push(punkt); return true; };
  await nav.schritt('Price · hier', { ...karte, fuss: stadtkarte, ziele: [stadtkarte] });
  for (const [x, y] of [[104, 88], [184, 88], [264, 88], [312, 88], [312, 152], [312, 216], [232, 216], [152, 216]]) {
    await nav.schritt('Price · hier', { ...karte, fuss: { x, y } });
  }
  await nav.schritt('Marlowe · Revier', { ...karte, fuss: { x: 88, y: 216 } });
  assert.deepEqual(schritte.at(-1), { x: 168, y: 216 });
});

test('Ein weit entfernter Randpfeil am Kutschenhalt führt ins Viertel, auch wenn der Bezirksname fehlt', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const karte = { karte: 'Nordtor-Viertel', fuss: { x: 24, y: 122 }, halb: { x: 5, y: 3 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, marke: { x: 470, y: 28, rand: true },
    prompt: 'Stadtkarte öffnen', ziele: [{ name: 'Stadtkarte öffnen', prompt: 'Stadtkarte öffnen', art: 'travel', x: 24, y: 122 }] };
  nav.gehe = async () => true;
  const ziel = 'Meisterin Hettie Brass · Uhrturm am Nord…';
  assert.match(await nav.schritt(ziel, karte), /Laufen zu Richtung des sichtbaren Zielpfeils/);
  assert.deepEqual(tasten, []);
  assert.equal(await nav.schritt(ziel, { ...karte, marke: { x: 10, y: 116, rand: true } }), 'E – Stadtkarte öffnen');
});

import { neueStadtkarte } from '../tools/spielerbot/fenster.mjs';

test('Bei einer Rückfahrt gilt die bestätigte Nummer nur für dieselbe Stadtkarte', async () => {
  const ui = neueStadtkarte(), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const karte = { titel: 'Stadtkarte von Kettlegate', knoepfe: [
    { reiseziel: true, taste: '1', text: 'Stadtkarte von Kettlegate' },
    { reiseziel: true, taste: '5', text: 'Kartenmarke 5', zielmarke: 'Ziel' }] };
  await ui.schritt(page, karte, 'Uhrturm am Nord…');
  await ui.schritt(page, { titel: 'Nordtor-Viertel', knoepfe: [
    { reiseziel: true, taste: '1', text: 'Nordtor-Viertel', fokus: true },
    { reiseziel: true, taste: '5', text: 'Nordtor-Viertel', zielmarke: 'Ziel' },
    { modus: true, taste: '1', text: 'Langsam und sicher' }] }, 'Uhrturm am Nord…');
  ui.schliessen();
  const rueckweg = { ...karte, knoepfe: karte.knoepfe.map(b => ({ ...b, zielmarke: '' })) };
  await ui.schritt(page, rueckweg, 'Marlowe', 'Nordtor-Viertel');
  ui.schliessen();
  await ui.schritt(page, { ...rueckweg, titel: 'Stadtkarte von Dunscar' }, 'Marlowe', 'Nordtor-Viertel');
  assert.deepEqual(tasten, ['5', '1', '5', 'ArrowDown']);
});

test('Bei der Rückkehr zur Personensuche fällt die neu hinzugekommene Figur auf', async () => {
  const nav = new Navigation({}), orte = [];
  nav.gehe = async (_, punkt) => { orte.push(punkt); return true; };
  const welt = { karte: 'Turm', fuss: { x: 152, y: 232 }, halb: { x: 5, y: 3 },
    blick: { links: -80, rechts: 400, oben: 0, unten: 270 }, ziele: [
      { name: 'Person', art: 'npc', x: 88, y: 232 }, { name: 'Person', art: 'npc', x: 88, y: 184 }] };
  await nav.schritt('Uhrmacherin · hier', welt);
  await nav.schritt('Dienststelle · hier', { ...welt, karte: 'Revier' });
  const fremde = { name: 'Person', art: 'npc', x: 152, y: 72 };
  const rueckkehr = { ...welt, marke: { x: 152, y: 218 }, ziele: [...welt.ziele, fremde] };
  await nav.schritt('Zum Turm. · hier', rueckkehr, { wegweiser: false });
  assert.ok(orte.at(-1).y < 180);
  assert.equal(orte.at(-1).x, 152);
});

test('Einen kurzen Schritt bei langsamer Bewegung bis zum Ziel nachsteuern und bei neuem E-Text anhalten', async t => {
  t.mock.method(globalThis, 'setTimeout', fn => queueMicrotask(fn));
  const nav = new Navigation({ keyboard: { down: async () => {}, up: async () => {} } });
  const welt = { karte: 'Sternwarte', fuss: { x: 184, y: 133 } };
  let y = 133;
  nav.sicht = async () => ({ ...welt, fuss: { x: 184, y: y += 6 } });
  assert.equal(await nav.gehe(welt, { x: 184, y: 152 }), true);
  assert.equal(y, 151);
  nav.sicht = async () => ({ ...welt, fuss: { x: 184, y: y += 6 }, prompt: 'Stadtkarte öffnen' });
  await nav.gehe({ ...welt, fuss: { x: 184, y } }, { x: 184, y: 200 });
  assert.equal(y, 157);
});

test('Ein geschätzter Treppeneingang verdrängt beim nächsten Besuch kein sichtbares Notenblatt', async () => {
  const tasten = [], prompt = 'In die Krypta hinabsteigen';
  const ziele = [{ x: 296, y: 72, art: 'objekt', name: 'Untersuchen' }, { x: 312, y: 72, art: 'objekt', name: 'Untersuchen' }];
  const bild = { fuss: { x: 314, y: 72 }, marke: { x: 296, y: 56 }, karte: 'Ruine', halb: { x: 5, y: 3 },
    blick: { links: 64, rechts: 544, oben: 0, unten: 270 }, prompt };
  let sichtbar = [];
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} },
    evaluate: async () => ({ ...bild, ziele: structuredClone(sichtbar) }) });
  const orte = [];
  nav.gehe = async (_, p) => { orte.push(p); return true; };
  await nav.schritt('Notenblatt untersuchen · hier');
  sichtbar = ziele;
  await nav.schritt('Notenblatt untersuchen · hier');
  assert.equal(orte.at(-1)?.x, 296);
  assert.deepEqual(tasten, ['e']);
  bild.fuss = { x: 296, y: 72 };
  bild.prompt = 'Notenblatt untersuchen';
  assert.equal(await nav.schritt('Notenblatt untersuchen · hier'), 'E – Notenblatt untersuchen');
});

test('Beim Notenblatt auch bei einer Mauerecke mit Vorsprung den Durchgang suchen', async () => {
  const blockiert = [], nav = new Navigation({}, { blockiert: f => blockiert.push(f) });
  const welt = { karte: 'Ruine', fuss: { x: 280, y: 161 }, halb: { x: 5, y: 3 }, marke: { x: 296, y: 54 },
    blick: { links: 32, rechts: 512, oben: 20, unten: 290 },
    ziele: [{ name: 'Person', art: 'npc', x: 264, y: 137 }, { name: 'Untersuchen', art: 'objekt', x: 296, y: 72 }] };
  nav.gehe = async (s, p) => {
    const alt = s.fuss;
    if (alt.x <= 288 && p.x > 288 && alt.y >= 160 && alt.y < 178) p = { ...p, x: 288 };
    if (alt.y >= 161 && p.y < 161 && alt.x >= 224 && alt.x < 305) p = { ...p, y: 161 };
    s.fuss = p;
    return p.x !== alt.x || p.y !== alt.y;
  };
  for (let i = 0; i < 20 && welt.fuss.y >= 161 && !blockiert.length; i++) {
    await nav.schritt('Notenblatt untersuchen · hier', welt);
  }
  assert.deepEqual(blockiert, []);
  assert.ok(welt.fuss.y < 161);
});

test('Ein späterer Blick ins Archiv zählt denselben Fallabschluss nur einmal', async () => {
  const { vermerkeFall } = await import('../tools/spielerbot/bericht.mjs');
  const b = { schritte: 191, meilensteine: [] };
  const ende = 'Fall 1: Die erloschene Laterne – Fall gelöst';
  assert.equal(vermerkeFall(b, ende), true);
  b.schritte = 358;
  assert.equal(vermerkeFall(b, 'Fall 1: Die erloschene Laterne · Fall gelöst'), false);
  assert.deepEqual(b.meilensteine, [{ schritt: 191, beleg: ende }]);
  assert.equal(vermerkeFall(b, 'Fall 2: Asche von St. Ebba – Hester gerettet'), true);
});

test('Bei geänderter Kutschennummer den angezeigten Ort vor der Abfahrt prüfen', async () => {
  const ui = neueStadtkarte(), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const b = (taste, text) => ({ reiseziel: true, taste, text });
  const karte = { titel: 'Stadtkarte von Kettlegate', knoepfe: [b('1', 'Kartenmarke 1'), b('2', 'Kartenmarke 2')] };
  const fahrt = (nummer, titel) => ({ titel, knoepfe: [b(nummer, titel), { modus: true, taste: '1', text: 'Langsam und sicher' }] });
  const markiert = { ...karte, knoepfe: [karte.knoepfe[0], { ...karte.knoepfe[1], zielmarke: 'Ziel' }] };
  await ui.schritt(page, markiert, 'Ruine');
  await ui.schritt(page, fahrt('2', 'Ruine'), 'Ruine');
  ui.schliessen();
  assert.doesNotMatch(await ui.schritt(page, markiert, 'Pip · Ashgrove Lane'), /Ruine/);
  ui.schliessen();
  await ui.schritt(page, karte, '', 'Ruine');
  await ui.schritt(page, fahrt('2', 'Ashgrove Lane'), '', 'Ruine');
  await ui.schritt(page, { ...karte, knoepfe: [b('1', 'Ruine'), karte.knoepfe[1]] }, '', 'Ruine');
  await ui.schritt(page, fahrt('1', 'Ruine'), '', 'Ruine');
  assert.deepEqual(tasten, ['2', '1', '2', '2', 'Escape', '1', '1']);
});

test('Bei der Kampfeinleitung sind leere Übergangsbilder keine sechs Tastenschritte', async () => {
  const { liesSpielbild } = await import('../tools/spielerbot/fenster.mjs');
  const leer = { art: 'welt', ort: '', ziel: '', uhr: '', prompt: '', notizen: [] };
  const aktiveWelt = { ...leer, ort: 'Turm', uhr: '07:10' };
  const bilder = [aktiveWelt, ...Array(6).fill(leer), { art: 'kampf' }, aktiveWelt];
  let gewartet = 0;
  const page = { evaluate: () => bilder.shift(), waitForTimeout: async () => { gewartet++; } };
  const nav = { sicht: async () => null };
  const uhr = neuerStillstand();
  uhr.fortschritt(0);
  assert.equal((await liesSpielbild(page, nav, uhr)).s.ort, 'Turm');
  assert.equal(uhr.pruefe(58, '07:10'), null);
  assert.equal((await liesSpielbild(page, nav, uhr)).s.art, 'kampf');
  assert.equal(gewartet, 6);
  assert.equal(uhr.pruefe(59, null), null);
  assert.equal((await liesSpielbild(page, nav, uhr)).s.ort, 'Turm');
  assert.match(uhr.pruefe(60, '10:10'), /60 Schritten.*0 Spielsekunden/);
});

test('Nur eine erstmals geänderte Fallnotiz im sichtbaren Reisejournal ist neu', async () => {
  const { neuesReisejournal } = await import('../tools/spielerbot/fenster.mjs');
  const journal = neuesReisejournal();
  const eintrag = (ort, aufgabe) => ({ art: 'text', titel: 'Unterwegs: Journal lesen',
    text: 'Die Kutsche fährt nach ' + ort + '. Fall 4: Die gestohlenen Stimmen: ' + aufgabe });
  const a = eintrag('Kettlegate', 'Berichte Inspektorin Marlowe');
  const b = eintrag('Nordtor-Viertel', 'Stell den Täter im Uhrturm');
  assert.equal(journal(a), null);
  assert.equal(journal(eintrag('Ashgrove Lane', 'Berichte Inspektorin Marlowe')), null);
  assert.equal(journal({ ...b, art: 'dialog' }), null);
  assert.equal(journal({ ...b, titel: 'Belohnung' }), null);
  assert.equal(journal(eintrag('Nordtor-Viertel', 'Stell den Täter im Uhr…')), null);
  assert.equal(journal(b), 'Reisejournal · Fall 4: Die gestohlenen Stimmen: Stell den Täter im Uhrturm');
  assert.equal(journal(a), null);
  assert.equal(journal(b), null);
});

test('„Felix Dunmore stellen“ bezeichnet die sichtbare Person und braucht keine Geistsicht', async () => {
  const tasten = [], prompt = 'Felix Dunmore stellen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} }, evaluate: async () => ({
    karte: 'Uhrturm am Nordtor', blick: { links: -80, rechts: 400, oben: 0, unten: 270 },
    fuss: { x: 184, y: 74 }, halb: { x: 5, y: 3 }, prompt,
    ziele: [{ name: 'Person', art: 'npc', x: 200, y: 73 }] }) });
  assert.equal(await nav.schritt('Zum Uhrturm. · hier', null, { wegweiser: false }), 'E – ' + prompt);
  assert.deepEqual(tasten, ['e']);
  assert.equal(nav.letzterKontakt.art, 'npc');
  assert.equal(nav.letzterKontakt.name, 'Felix Dunmore');
});

test('Bei einer offenen Ermittlung auch den Ort erst mit Belegen melden', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const dialog = { art: 'dialog', name: 'Inspektorin Marlowe', sprecher: 'Inspektorin Marlowe', notizen: [], text: 'Noch etwas?',
    knoepfe: [{ wahl: true, taste: '1', text: 'Ich weiß, wo die Glocke hängt.' }, { wahl: true, taste: '2', text: 'Nichts weiter.' }] };
  await ui.schritt(page, { ...dialog, ziel: 'Die Gussform untersuchen · Glockengießer…' });
  await ui.schritt(page, { ...dialog, ziel: 'Inspektorin Marlowe · hier' });
  assert.deepEqual(tasten, ['2', '1']);
});

test('Beim Hinweis auf das Uhrwerk erkennt der Bot den Bezug zur Uhr in der Antwort', async () => {
  for (const seed of [1, 2, 4101]) {
    const tasten = [], ui = neuerFensterSpieler(seed, { bis: 'kapitel3_done' });
    const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
    await ui.schritt(page, { art: 'dialog', name: '', sprecher: 'Regal mit Phiolen', notizen: [], ziel: '',
      text: 'Auf einem Regal stehen Dutzende Phiolen. Hinter dir tickt das Uhrwerk. Gleich ist es 3:33.',
      knoepfe: [{ wahl: true, taste: '1', text: 'Die Phiolen zerschlagen.' },
        { wahl: true, taste: '2', text: 'Die Phiolen im Takt der Uhr öffnen, eine nach der anderen.' }] });
    assert.deepEqual(tasten, ['2']);
  }
});

test('Bei einer Zwischenmarke ohne E-Hinweis die Brücke überqueren, bis der nächste Pfeil sichtbar ist', async () => {
  const nav = new Navigation({}), orte = [];
  nav.gehe = async (_, punkt) => { orte.push(punkt); return true; };
  const welt = { karte: 'Nordtor-Viertel', halb: { x: 5, y: 3 }, ziele: [],
    blick: { links: 277, rechts: 757, oben: 111, unten: 381 }, prompt: '' };
  const ziel = 'Die Gäste unter dem Kronleuchter betrac…';
  await nav.schritt(ziel, { ...welt, fuss: { x: 518, y: 248 }, marke: { x: 512, y: 218 } });
  await nav.schritt(ziel, { ...welt, fuss: { x: 518, y: 236 }, marke: { x: 512, y: 221 } });
  assert.ok(orte.at(-1).y < 224);
  assert.equal(orte.at(-1).x, 518);
  assert.match(await nav.schritt(ziel, { ...welt, fuss: orte.at(-1), marke: { x: 285, y: 120, rand: true } }),
    /sichtbaren Zielpfeils/);
  const haltestelle = { x: 24, y: 122, art: 'travel', name: 'Stadtkarte öffnen', prompt: 'Stadtkarte öffnen' };
  nav.page = { keyboard: { down: async () => {}, up: async () => {} } };
  assert.equal(await nav.schritt(ziel, { ...welt, fuss: { x: 24, y: 122 }, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    ziele: [haltestelle], prompt: haltestelle.prompt, marke: { x: 10, y: 108, rand: true } }), 'E – Stadtkarte öffnen');
});

test('Eine kurz sichtbare Kapitelüberschrift im Ladebild bleibt Beleg, ohne einen Schritt zu verbrauchen', async () => {
  const { liesSpielbild } = await import('../tools/spielerbot/fenster.mjs');
  const bilder = [{ art: 'laden', kapitelText: 'Kapitel 2' },
    { art: 'welt', ort: 'Bahnhof', kapitelText: null }, { art: 'welt', ort: 'Bahnhof', kapitelText: null }];
  const page = { evaluate: () => bilder.shift(), locator: () => ({ first: () => ({ waitFor: async () => {} }) }) };
  const nav = { sicht: async () => ({ karte: 'Bahnhof' }) };
  const uhr = neuerStillstand();
  uhr.fortschritt(0);
  assert.equal(uhr.pruefe(58, '07:10'), null);
  const ankunft = await liesSpielbild(page, nav, uhr);
  assert.equal(ankunft.s.kapitelText, 'Kapitel 2');
  assert.equal(ankunft.s.art, 'welt');
  assert.equal(uhr.pruefe(59, '10:10'), null);
  assert.equal((await liesSpielbild(page, nav, uhr)).s.kapitelText, null);
  assert.match(uhr.pruefe(60, '10:10'), /60 Schritten.*0 Spielsekunden/);
});

test('Bei zwei sichtbaren Notizen direkt nach unten blättern und den neuen Fokus vor Enter prüfen', async () => {
  const { waehleKnopf } = await import('../tools/spielerbot/fenster.mjs');
  const zeilen = ['Eine ruhige Nacht.', 'Das Siegel an der Brücke.', 'Eine Frau namens Vey.', 'Der Sturz.'];
  for (const abwaerts of [true, false]) {
    const tasten = [];
    let zeile = 1;
    const bild = () => ({ art: 'buch', knoepfe: zeilen.map((aussage, i) => ({ aussage, fakt: true, fokus: i === zeile })) });
    const page = { evaluate: async () => bild(), waitForTimeout: async () => {}, keyboard: {
      up: async () => {}, down: async k => {
        tasten.push(k);
        if (k === 'ArrowDown' && abwaerts) zeile++;
        if (k === 'ArrowUp') zeile = (zeile + zeilen.length - 1) % zeilen.length;
      } } };
    assert.equal(await waehleKnopf(page, bild().knoepfe[2]), true);
    assert.equal(zeile, 2);
    assert.deepEqual(tasten, abwaerts ? ['ArrowDown', 'Enter'] : ['ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'Enter']);
  }
});

test('Bei Küster, Zeitungsjunge und Uhrmacherin haben offene Fragen Vorrang vor den beobachteten Abschieden', async () => {
  for (const [name, ende] of [['Küster Anselm', 'Gott zum Gruße.'], ['Pip', 'Heute nicht.'], ['Hettie', 'Ich sehe mich um.']]) {
    const tasten = [], ui = neuerFensterSpieler(1);
    const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
    const dialog = { art: 'dialog', name, sprecher: name, text: ende, notizen: [], knoepfe: [
      { wahl: true, taste: '1', text: 'Was hast du gehört?' }, { wahl: true, taste: '2', text: '2 ' + ende }] };
    await ui.schritt(page, { ...dialog, ziel: name + ' · hier' });
    await ui.schritt(page, { ...dialog, ziel: 'Im Notizbuch zwei Informationen verknüpf…' });
    assert.deepEqual(tasten, ['1', '2'], name);
  }
});

test('Ein Hinweis auf die Zahnräder neben dem bekannten Gegner lenkt nach Ohnmacht nicht vom erneuten Versuch ab', async () => {
  const tasten = [], schritte = [];
  let x = 187, prompt = 'Felix Dunmore stellen';
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, evaluate: async () => ({
    karte: 'Uhrturm', blick: { links: -80, rechts: 400, oben: 0, unten: 270 }, fuss: { x, y: 71 },
    halb: { x: 5, y: 3 }, prompt, ziele: [{ name: 'Person', art: 'npc', x: 216, y: 178 },
      { name: 'Person', art: 'npc', x: 200, y: 73 }] }) };
  const nav = new Navigation(page);
  nav.gehe = async (_, p) => { schritte.push(p); return true; };
  const gehen = () => nav.schritt('Zum Uhrturm. · hier', null, { wegweiser: false });
  assert.equal(await gehen(), 'E – Felix Dunmore stellen');
  nav.wiederhole();
  x = 178;
  prompt = 'Zwischen den Zahnrädern nachsehen';
  assert.match(await gehen(), /Laufen zu Felix Dunmore/);
  assert.ok(schritte[0].x > x);
  assert.deepEqual(tasten, ['e']);
  x = 183;
  prompt = 'Felix Dunmore stellen';
  assert.equal(await gehen(), 'E – Felix Dunmore stellen');
  assert.deepEqual(tasten, ['e', 'e']);
});

test('Auch die Ohnmachtstafel nimmt E erst nach der Einblendung an', async () => {
  let zeit = 0;
  const tasten = [], page = { keyboard: { down: async k => tasten.push({ k, zeit }), up: async () => {} },
    waitForTimeout: async ms => { zeit += ms; } };
  await neuerFensterSpieler().schritt(page, { art: 'text', titel: 'Ohnmacht: Constable Rook', ziel: 'Miriam Vey · hier',
    notizen: [], knoepfe: [{ text: 'Weiter E', taste: 'E', fokus: true }] });
  assert.equal(tasten.length, 1);
  assert.equal(tasten[0].k, 'e');
  assert.ok(tasten[0].zeit >= 300);
});

test('Bei einer späteren Fahrt zum selben Ziel gilt der Randpfeil an der Stadtkarte wieder', async () => {
  const tasten = [], prompt = 'Stadtkarte öffnen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async () => true;
  const ziel = 'Professor Lucius Starling · Sternwarte a…';
  const welt = { karte: 'Nordtor-Viertel', halb: { x: 5, y: 3 }, fuss: { x: 25, y: 120 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, prompt, marke: { x: 10, y: 108, rand: true },
    ziele: [{ name: prompt, art: 'travel', prompt, x: 25, y: 120 }] };
  assert.equal(await nav.schritt(ziel, welt), 'E – ' + prompt);
  await nav.schritt('Professor Lucius Starling · hier', { ...welt, karte: 'Sternwarte am Krater',
    marke: { x: 230, y: 74 } });
  nav.neueNotiz();
  await nav.schritt('Ezra · hier', { ...welt, marke: { x: 450, y: 50, rand: true } });
  assert.equal(await nav.schritt(ziel, welt), 'E – ' + prompt);
  assert.deepEqual(tasten, ['e', 'e']);
});

test('„Zur Gießerei“ führt auch ohne Tür über das besuchte Kutschenziel und danach zum Auftrag aus dem Journal', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const welt = { art: 'welt', notizen: [], knoepfe: [], toasts: [], ort: 'Revier', ziel: 'Inspektorin Marlowe · hier' };
  const ort = 'Glockengießerei Brannock';
  const karte = { ...welt, art: 'karte', ziel: '', titel: 'Stadtkarte von Kettlegate', knoepfe: [
    { reiseziel: true, taste: '1', text: 'Revier', zielmarke: 'Ziel' }, { reiseziel: true, taste: '7', text: ort }] };
  await ui.schritt(page, { ...karte, titel: ort, knoepfe: [{ modus: true, taste: '1', text: 'Langsam und sicher' }] });
  await ui.schritt(page, { ...welt, ort, ziel: 'Gussform · hier' });
  await ui.schritt(page, welt);
  await ui.schritt(page, { ...welt, art: 'dialog', name: 'Inspektorin Marlowe', sprecher: 'Inspektorin Marlowe',
    text: 'Du gehst in die Kammer hinunter.', knoepfe: [{ wahl: true, taste: '1', text: '1 Zur Gießerei.' }] });
  await ui.schritt(page, welt);
  assert.deepEqual(tasten, ['1', '1', 'j']);
  await ui.schritt(page, { ...welt, art: 'buch', ziel: '', knoepfe: [{ hauptauftrag: true, auftragsziel: 'Berichte Marlowe' }] });
  assert.match(ui.nebenziel(), /Zur Gießerei.*Glockengießerei Brannock/);
  assert.equal(ui.gemerkteTuer(), null);
  await ui.schritt(page, karte);
  assert.equal(tasten.at(-1), '7');
  const auftrag = 'Stell Miriam Vey in der Resonanzkammer';
  await ui.schritt(page, { ...welt, art: 'text', titel: 'Unterwegs: Journal lesen', ziel: '',
    text: 'Die Kutsche rumpelt über das Pflaster. Fall 5: Der Chor in der Glocke: ' + auftrag, ort: '' });
  await ui.schritt(page, { ...welt, ort, ziel: 'Inspektorin Marlowe · Revier' });
  assert.equal(ui.nebenziel(), auftrag + ' · hier');
  await ui.schritt(page, { ...welt, ort, ziel: 'Neues Ziel · hier' });
  assert.equal(ui.nebenziel(), null);
});

test('Ein unbekannter oder mehrdeutiger Ortsname im Gespräch ergibt kein Kutschenziel', async () => {
  const karte = neueStadtkarte();
  const page = { keyboard: { down: async () => {}, up: async () => {} }, waitForTimeout: async () => {} };
  const fahrt = titel => karte.schritt(page, { titel, knoepfe: [{ modus: true, taste: '1', text: 'Langsam und sicher' }] }, '');
  assert.equal(karte.bekannterHalt('Gießerei'), null);
  await fahrt('Glockengießerei Brannock');
  karte.schliessen();
  assert.equal(karte.bekannterHalt('Gießerei'), 'Glockengießerei Brannock');
  await fahrt('Alte Gießerei');
  karte.schliessen();
  assert.equal(karte.bekannterHalt('Gießerei'), null);
  assert.equal(karte.bekannterHalt('Alte Gießerei'), 'Alte Gießerei');
});

test('Bei einer Personensuche im Reisejournal fällt die neu hinzugekommene Figur auch ohne Bezirksnamen auf', async () => {
  const nav = new Navigation({}), orte = [];
  nav.gehe = async (_, punkt) => { orte.push(punkt); return true; };
  const welt = { karte: 'Glockengießerei Brannock', fuss: { x: 264, y: 250 }, halb: { x: 5, y: 3 },
    blick: { links: 16, rechts: 496, oben: 18, unten: 288 }, ziele: [
      { name: 'Person', art: 'npc', x: 168, y: 178 }, { name: 'Person', art: 'npc', x: 392, y: 153 }] };
  await nav.schritt('Gussform untersuchen · hier', welt);
  const neu = { name: 'Person', art: 'npc', x: 392, y: 210 };
  await nav.schritt('Stell Miriam Vey in der Resonanzkammer · hier', { ...welt,
    marke: { x: 264, y: 246 }, ziele: [...welt.ziele, neu] }, { wegweiser: false });
  assert.ok(orte.at(-1).x > 264);
});

test('In der im Journal genannten Kammer bleibt das Ziel vor Ort, auch wenn der Kutschenhalt draußen liegt', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const page = { keyboard: { down: async () => {}, up: async () => {} }, waitForTimeout: async () => {} };
  const welt = { art: 'welt', notizen: [], knoepfe: [], toasts: [], ort: 'Revier', ziel: 'Marlowe · hier' };
  const ort = 'Glockengießerei Brannock';
  await ui.schritt(page, { ...welt, art: 'karte', titel: ort, knoepfe: [{ modus: true, taste: '1', text: 'Sicher' }] });
  await ui.schritt(page, welt);
  await ui.schritt(page, { ...welt, art: 'dialog', name: 'Marlowe', sprecher: 'Marlowe', text: 'Hinunter!',
    knoepfe: [{ wahl: true, taste: '1', text: 'Zur Gießerei.' }] });
  const auftrag = 'Stell Miriam Vey in der Resonanzkammer';
  await ui.schritt(page, { ...welt, art: 'text', titel: 'Unterwegs: Journal lesen', ziel: '', ort: '',
    text: 'Fall 5: Der Chor in der Glocke: ' + auftrag });
  const dort = { ...welt, ort, ziel: 'Marlowe · Polizeirevier Kettle…' };
  await ui.schritt(page, dort);
  const kammer = { ...dort, ort: 'Resonanzkammer unter der Gießerei', prompt: 'Hinauf in die Gießerei' };
  await ui.schritt(page, kammer, { karte: ort, art: 'door', prompt: 'In die Resonanzkammer hinabsteigen' });
  assert.equal(ui.nebenziel(), auftrag + ' · hier');
  await ui.schritt(page, dort);
  assert.equal(ui.nebenziel(), auftrag + ' · hier');
});

test('Der E-Text der Treppe aus dem Journal hat Vorrang vor ihrer Silhouette und gilt auch zur Rückkehr', async () => {
  const tasten = [], prompt = 'In die Resonanzkammer hinabsteigen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async () => true;
  const bild = { karte: 'Glockengießerei', fuss: { x: 392, y: 200 }, halb: { x: 5, y: 3 }, prompt,
    blick: { links: 64, rechts: 544, oben: 18, unten: 288 }, ziele: [
      { x: 392, y: 210, name: 'Person', art: 'npc' }, { x: 392, y: 200, name: prompt, prompt, art: 'door' }] };
  const ziel = 'Stell Miriam Vey in der Resonanzkammer · hier';
  for (let i = 0; i < 2; i++) {
    assert.equal(await nav.schritt(ziel, bild, { wegweiser: false }), 'E – ' + prompt);
    const zurueck = 'Hinauf in die Gießerei';
    const kammer = { ...bild, karte: 'Resonanzkammer unter der Gießerei', prompt: zurueck, ziele: [
      { x: 360, y: 142, name: 'Person', art: 'npc' }, { x: 392, y: 200, name: zurueck, prompt: zurueck, art: 'door' }] };
    assert.match(await nav.schritt(ziel, kammer, { wegweiser: false }), /Laufen zu Person/);
  }
  assert.deepEqual(tasten, ['e', 'e']);
});

test('Bei einer Entscheidung ein im laufenden Fall erhaltenes Hilfsmittel wiedererkennen', async () => {
  for (const neuerFall of [false, true]) {
    const tasten = [], ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
    const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
    const welt = { art: 'welt', ort: 'Turm', notizen: [], knoepfe: [], ziel: 'Die Glocke · hier' };
    await ui.schritt(page, { ...welt, toasts: ['Neuer Auftrag: Fall 5: Der Chor in der Glocke'] });
    await ui.schritt(page, { ...welt, toasts: ['Erhalten: Silberne Stimmgabel'] });
    if (neuerFall) await ui.schritt(page, { ...welt, toasts: ['Neuer Auftrag: Fall 6: Eine andere Aufgabe'] });
    await ui.schritt(page, { ...welt, art: 'dialog', name: 'Die Glocke', sprecher: 'Die Glocke',
      text: 'Die Glocke hängt in der Mitte der Kammer. Ihre Münder sind offen.', knoepfe: [
        { wahl: true, taste: '1', text: 'Die Stimmgabel anschlagen und an den Rand halten.' },
        { wahl: true, taste: '2', text: 'Die Glocke vom Balken schlagen.' }] });
    assert.equal(tasten.at(-1), neuerFall ? '2' : '1');
  }
});

test('Bei einer Kollision nur den sichtbaren Durchlass mit wiederkehrendem Bodenmuster vermuten', async () => {
  const { sichtbarerDurchlass } = await import('../tools/spielerbot/durchlass.mjs');
  // Eine senkrechte Trennwand wie im Atelier. Ein heller Abschnitt
  // wiederholt den oberen Abschluss, nur ein Teil die Bodendielen.
  const bild = (oeffnungen = []) => Array.from({ length: 14 }, (_, y) => Array.from({ length: 24 }, (_, x) => {
    const wand = x === 0 || x === 23 || x === 15 && !oeffnungen.includes(y);
    const rand = y === 0 || x === 15 && y === 7;
    return Array.from({ length: 64 }, (_, i) => {
      const wert = rand ? (i % 8) : wand ? (i % 4) : Math.floor(i / 8);
      return 40 + (x === 15 ? 3 : 8) * wert + y;
    });
  }));
  assert.deepEqual(sichtbarerDurchlass(bild([9])), [{ x: 15, y: 9 }]);
  assert.deepEqual(sichtbarerDurchlass(bild()), []);
  assert.deepEqual(sichtbarerDurchlass(bild([5, 9])), []);
  assert.deepEqual(sichtbarerDurchlass(Array.from({ length: 8 }, () => Array(12).fill([12, 12, 12]))), []);
});

test('Bei den Entwicklerwannen den sichtbaren Durchlass vor dem fünften Fehlversuch probieren', async () => {
  const blockiert = [];
  let fotos = 0;
  const nav = new Navigation({ screenshot: async () => { fotos++; return Buffer.from('Bild'); },
    evaluate: async () => Array.from({ length: 14 }, (_, y) => Array.from({ length: 24 }, (_, x) =>
      x === 0 || x === 23 || x === 15 && y !== 9 ? [0, 10, 0, 10] : y === 0 ? [0, 5, 5, 0] : [0, 0, 10, 10])) },
  { blockiert: f => blockiert.push(f) });
  const raum = { karte: 'Atelier', fuss: { x: 235, y: 72 }, marke: { x: 296, y: 56 }, halb: { x: 5, y: 3 },
    blick: { links: -48, rechts: 432, oben: -23, unten: 247 }, ziele: [] };
  nav.gehe = async (s, p) => {
    if (p.x > 235 && (s.fuss.y < 147 || s.fuss.y > 157)) return false;
    s.fuss = p;
    return true;
  };
  for (let i = 0; i < 16 && !blockiert.length && raum.fuss.x <= 235; i++) {
    await nav.schritt('Die Entwicklerwannen untersuchen · hier', raum);
  }
  assert.ok(raum.fuss.x > 235);
  assert.deepEqual(blockiert, []);
  assert.equal(fotos, 1);
});

test('Eine neue Ziffer macht die bereits gestellte Frage im laufenden Gespräch nicht neu', async () => {
  const ui = neuerFensterSpieler(1), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const bild = { ziel: 'Die Entwicklerwannen untersuchen · Ateli…', notizen: [], knoepfe: [] };
  const dialog = (sprecher, ...fragen) => ui.schritt(page, { ...bild, art: 'dialog', sprecher, text: 'Gästeliste',
    knoepfe: fragen.map((frage, i) => ({ wahl: true, taste: String(i + 1), text: (i + 1) + ' ' + frage })) });
  const liste = 'Darf ich die Gästeliste sehen?', ende = 'Ich sehe mich um.';
  await dialog('Lady Cordelia', 'Geht es dir gut?', liste, ende);
  await dialog('Lady Cordelia', 'Danke.');
  await dialog('Lady Cordelia', 'Geht es dir gut?', liste, ende);
  await dialog('Lady Cordelia', 'Danke.');
  await dialog('Lady Cordelia', liste, ende);
  await ui.schritt(page, { ...bild, art: 'welt' });
  await dialog('Ada', liste, ende);
  assert.deepEqual(tasten, ['2', '1', '1', '1', '2', '1']);
});

test('Bei einer leeren Lupe nach dem Überqueren einmal Q probieren und den neu sichtbaren E-Hinweis lesen', async () => {
  const tasten = [], schritte = [];
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async (_, punkt) => { schritte.push(punkt); return true; };
  const welt = { karte: 'Ballsaal der Villa Ashcombe', halb: { x: 5, y: 3 }, ziele: [],
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, prompt: '' };
  const ziel = 'Die Gäste unter dem Kronleuchter betrac…';
  const an = (x, y) => ({ ...welt, fuss: { x, y: 135 }, marke: { x: 200, y } });
  await nav.schritt(ziel, an(216, 118));
  await nav.schritt(ziel, an(200, 120));
  assert.equal(schritte.at(-1).x, 184);
  assert.match(await nav.schritt(ziel, an(185, 122)), /^Q/);
  const prompt = 'Die Gäste unter dem Kronleuchter betrachten';
  await nav.schritt(ziel, { ...an(185, 118), geistsicht: true, prompt,
    ziele: [{ name: prompt, prompt, art: 'objekt', x: 200, y: 136 }] });
  await nav.schritt(ziel, an(185, 120));
  assert.deepEqual(tasten, ['q', 'e']);
});

test('Vor einer sichtbaren Lücke erst die Mitte ansteuern, wenn der Fuß am unteren Rand hängen bleibt', async () => {
  const nav = new Navigation({}), orte = [];
  nav.durchlaesse.set('Atelier', new Map([[15, 9]]));
  nav.gehe = async (_, p) => { orte.push(p); return true; };
  const bild = { karte: 'Atelier', marke: { x: 296, y: 57 }, halb: { x: 5, y: 3 },
    blick: { links: -48, rechts: 432, oben: -23, unten: 247 }, ziele: [] };
  for (const y of [156.2, 150]) {
    await nav.schritt('Die Entwicklerwannen untersuchen · hier', { ...bild, fuss: { x: 235, y } });
  }
  assert.deepEqual(orte[0], { x: 235, y: 152 });
  assert.ok(orte[1].x > 248 && orte[1].y === 150);
});

test('Bei „Zum Nordtor“ den Halt wählen und am Ziel den Eingang ins genannte Kabinett wiederfinden', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const welt = { art: 'welt', notizen: [], knoepfe: [], toasts: [], ort: 'Nordtor-Viertel', ziel: 'Die blinden Spiegel' };
  const raum = { ...welt, ort: 'Spiegelkabinett am Nordtor' };
  const tuer = { art: 'door', karte: welt.ort, prompt: 'Das Spiegelkabinett betreten', x: 576, y: 390 };
  await ui.schritt(page, { ...welt, art: 'karte', titel: welt.ort, knoepfe: [{ modus: true, taste: '1', text: 'Sicher' }] });
  await ui.schritt(page, welt);
  await ui.schritt(page, raum, tuer);
  await ui.schritt(page, welt, { art: 'door', karte: raum.ort, prompt: 'Hinaus zum Nordtor' });
  const revier = { ...welt, ort: 'Revier', ziel: 'Inspektorin Marlowe · hier' };
  await ui.schritt(page, revier);
  await ui.schritt(page, { ...revier, art: 'dialog', name: 'Inspektorin Marlowe', sprecher: 'Inspektorin Marlowe',
    text: 'Du gehst ins Kabinett. Er wird dort sein, wo die Spiegel sind.',
    knoepfe: [{ wahl: true, taste: '1', text: '1 Zum Nordtor.' }] });
  await ui.schritt(page, revier);
  await ui.schritt(page, { ...revier, art: 'buch' });
  await ui.schritt(page, { ...welt, art: 'karte', ziel: '', knoepfe: [
    { reiseziel: true, taste: '1', text: 'Revier', zielmarke: 'Ziel' },
    { reiseziel: true, taste: '5', text: welt.ort }] });
  assert.equal(tasten.at(-1), '5');
  await ui.schritt(page, { ...welt, ziel: 'Inspektorin Marlowe · Revier' });
  assert.deepEqual(ui.gemerkteTuer(), tuer);
  assert.match(ui.nebenziel(), /Spiegelkabinett/);
});

test('Zwei verschiedene Abfahrtsorte mit derselben Kutschennummer behalten jeweils ihr bestätigtes Ziel', async () => {
  const ui = neueStadtkarte(), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const karte = { titel: 'Stadtkarte von Kettlegate', knoepfe: [{ reiseziel: true, taste: '5', text: 'Kartenmarke 5' }] };
  for (const [von, titel] of [['Revier', 'Nordtor-Viertel'], ['Nordtor-Viertel', 'Altmarkt']]) {
    await ui.schritt(page, { ...karte, knoepfe: [{ ...karte.knoepfe[0], zielmarke: 'Ziel' }] }, titel, '', von);
    await ui.schritt(page, { titel, knoepfe: [{ modus: true, taste: '1', text: 'Sicher' }] }, titel, '', von);
    ui.schliessen();
  }
  await ui.schritt(page, karte, 'Marlowe', 'Nordtor-Viertel', 'Revier');
  assert.deepEqual(tasten, ['5', '1', '5', '1', '5']);
});

test('Eine wiederholte optionale Journalfrage verdrängt das im Gespräch genannte Gebäude nicht', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const page = { keyboard: { down: async () => {}, up: async () => {} }, waitForTimeout: async () => {} };
  const welt = { art: 'welt', notizen: [], knoepfe: [], toasts: [], ort: 'Nordtor', ziel: 'Die blinden Spiegel' };
  const ort = 'Spiegelkabinett am Nordtor';
  const tuer = { art: 'door', karte: welt.ort, prompt: 'Das Spiegelkabinett betreten' };
  await ui.schritt(page, welt);
  await ui.schritt(page, { ...welt, ort }, tuer);
  await ui.schritt(page, { ...welt, ort: 'Revier', ziel: 'Marlowe · hier' });
  await ui.schritt(page, { ...welt, art: 'dialog', name: 'Marlowe', sprecher: 'Marlowe', ziel: 'Marlowe · hier',
    text: 'Er ist im Kabinett.', knoepfe: [{ wahl: true, taste: '1', text: 'Zum Spiegelkabinett.' }] });
  await ui.schritt(page, { ...welt, art: 'text', titel: 'Unterwegs: Journal lesen', ziel: '', ort: '',
    text: 'Fall 6: Der dreizehnte Gast: Optional: Wie bekommen die Gäste ihre Schatten zurück?' });
  await ui.schritt(page, { ...welt, ort, ziel: 'Marlowe · Revier' });
  assert.match(ui.nebenziel(), /Spiegelkabinett.*hier/);
});

test('Bei mehreren sichtbaren Spiegelreihen die Öffnungen nutzen und der neuen Figur folgen', async () => {
  const { sichtbareRahmen } = await import('../tools/spielerbot/durchlass.mjs');
  const reihen = [[4, 3, 8], [4, 12, 15], [4, 19, 22], [8, 3, 5], [8, 9, 15], [8, 19, 22],
    [11, 5, 9], [11, 14, 19]];
  const spiegel = (x, y) => reihen.some(([zeile, a, b]) => zeile === y && a <= x && x <= b);
  const bild = Array.from({ length: 16 }, (_, y) => Array.from({ length: 26 }, (_, x) =>
    Array.from({ length: 196 }, (_, i) => spiegel(x, y) && !(x === 11 && y === 8)
      ? [1, 12].includes(i % 14) ? 5 : 50 : 40 + Math.floor(i / 14))));
  assert.ok(sichtbareRahmen(bild).some(p => p.x === 11 && p.y === 8));
  assert.deepEqual(sichtbareRahmen(bild.slice(0, 7)), []);
  const nav = new Navigation({ evaluate: async () => bild, screenshot: async () => Buffer.from('Bild') });
  const raum = { karte: 'Spiegelkabinett am Nordtor', fuss: { x: 200, y: 218 }, halb: { x: 5, y: 3 },
    blick: { links: -32, rechts: 448, oben: -7, unten: 263 },
    ziele: [{ name: 'Person', art: 'npc', x: 344, y: 98 }, { name: 'Person', art: 'npc', x: 72, y: 217 }] };
  nav.gehe = async () => false;
  await nav.schritt('Madame Orsolya · hier', raum);
  await nav.schritt('Madame Orsolya · hier', raum);
  raum.ziele.push({ name: 'Person', art: 'npc', x: 200, y: 50 });
  nav.gehe = async (s, p) => {
    for (let y = Math.floor(p.y / 16); y <= Math.floor(s.fuss.y / 16); y++) {
      assert.equal(spiegel(Math.floor(p.x / 16), y), false);
    }
    raum.fuss = p;
    return true;
  };
  for (let i = 0; i < 12 && Math.hypot(raum.fuss.x - 200, raum.fuss.y - 50) > 20; i++) {
    await nav.schritt('Das Spiegelkabinett betreten · hier', raum, { wegweiser: false });
  }
  assert.ok(Math.hypot(raum.fuss.x - 200, raum.fuss.y - 50) <= 20);
});

test('Bei einer späteren Rückfahrt ohne Wegweiser wieder die Stadtkarte öffnen, auch am selben Haltepunkt', async () => {
  const tasten = [], prompt = 'Stadtkarte öffnen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async () => true;
  const bild = { fuss: { x: 24, y: 123 }, blick: { links: 0, rechts: 480, oben: 0, unten: 270 },
    halb: { x: 5, y: 3 }, prompt, ziele: [
      { x: 24, y: 123, art: 'travel', name: prompt, prompt }, { x: 136, y: 72, art: 'objekt', name: 'Untersuchen' }] };
  const welt = { ...bild, karte: 'Nordtor-Viertel' };
  const ziel = 'Inspektorin Marlowe · Polizeirevier Kettlegate';
  await nav.schritt('Zum Nordtor · Nordtor-Viertel', { ...bild, karte: 'Polizeirevier Kettlegate' });
  for (let besuch = 0; besuch < 2; besuch++) {
    await nav.schritt('Einen anderen Ort aufsuchen · hier', { ...welt, ziele: [], prompt: '', marke: { x: 160, y: 140 } });
    assert.equal(await nav.schritt(ziel, welt, { wegweiser: false }), 'E – Stadtkarte öffnen');
  }
  assert.deepEqual(tasten, ['e', 'e', 'e']);
});

test('Die vorangestellte Q-Bedienhilfe aus #330 ändert weder Auftrag noch Stillstand', () => {
  const lupe = 'Die Gäste unter dem Kronleuchter betrachten · hier';
  assert.equal(aufgabe('Geistsicht (Q): ' + lupe), aufgabe(lupe));
  assert.equal(aufgabe('Geistsicht (Q): Gitter untersuchen · Revier'), aufgabe('Gitter untersuchen · Revier'));
  assert.notEqual(aufgabe('Geistsicht am Kanal · hier'), aufgabe('am Kanal · hier'));
});

test('Beim zweizeiligen Wegweiser wird eine verdeckte dritte Zeile nicht gelesen', async () => {
  const ausschnitt = 'Geistsicht (Q): Die Gäste unter dem Kronleuchter betrachten';
  const innerText = ausschnitt + ' · Ballsaal der Villa Ashcombe';
  const el = { innerText, clientWidth: 250, scrollWidth: 250, clientHeight: 40, scrollHeight: 60,
    checkVisibility: () => true, getBoundingClientRect: () => ({ top: 0, bottom: 40, left: 0, right: 250 }) };
  const root = { querySelector: () => null, querySelectorAll: sel => sel === '.hud .goal .gmain' ? [el] : [] };
  const document = { querySelector: () => root, querySelectorAll: () => [],
    createTreeWalker: () => { const liste = [{ data: innerText }]; return { nextNode: () => liste.shift() }; },
    createRange: () => {
      let i;
      return { setStart(_, beginn) { i = beginn; }, setEnd() {}, getBoundingClientRect: () => {
        const umbruch = innerText.indexOf(' unter');
        const y = i >= ausschnitt.length ? 40 : i > umbruch ? 20 : 0;
        return { top: y, bottom: y + 18, right: (1 + i % 31) * 7, width: i === umbruch ? 0 : 7, height: 18 };
      } };
    } };
  const page = { evaluate: fn => fn({ document, innerWidth: 1280, innerHeight: 720, NodeFilter: { SHOW_TEXT: 4 },
    getComputedStyle: () => ({ overflowY: 'hidden', textOverflow: 'clip', fontSize: '8px', paddingRight: '0px' }) }) };
  assert.equal((await liesFenster(page)).ziel, ausschnitt + '…');
});

test('Auch zur übernächsten sichtbaren Notiz genügen zwei Pfeiltasten und die Fokusprüfung', async () => {
  const { waehleKnopf } = await import('../tools/spielerbot/fenster.mjs');
  const zeilen = ['Die Laterne.', 'Das Lied.', 'Eine ruhige Nacht.', 'Das Siegel an der Brücke.', 'Eine Frau namens Vey.'];
  const tasten = [];
  let fokus = 1;
  const bild = () => ({ art: 'buch', knoepfe: zeilen.map((aussage, i) => ({ aussage, fakt: true, fokus: i === fokus })) });
  const page = { evaluate: async () => bild(), waitForTimeout: async () => {}, keyboard: {
    up: async () => {}, down: async k => {
      tasten.push(k);
      if (k === 'ArrowDown') fokus++;
      if (k === 'ArrowUp') fokus = (fokus + zeilen.length - 1) % zeilen.length;
    } } };
  assert.equal(await waehleKnopf(page, bild().knoepfe[3]), true);
  assert.deepEqual(tasten, ['ArrowDown', 'ArrowDown', 'Enter']);
  assert.equal(fokus, 3);
});

test('Ein Beruf ohne Warenangebot macht eine bereits befragte Zeugin nicht zum Einkaufsziel', async () => {
  const handel = neuerHandelsSpieler(), wege = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { letzterKontakt: { karte: 'Gasse', name: 'Greta' }, schritt: async name => wege.push(name) };
  await handel.schritt(page, { art: 'welt' }, { karte: 'Gasse', ziele: [] }, nav, 'Greta · hier');
  await handel.schritt(page, { art: 'dialog', name: 'Greta', sprecher: 'Greta Blumenverkäuferin Neutral',
    knoepfe: [{ wahl: true, taste: '1', text: '1 Pass auf dich auf.' }] }, null, nav, 'Greta · hier');
  const welt = { karte: 'Revier', geld: 40, ziele: [{ name: 'Stadtkarte öffnen', art: 'travel' }] };
  const ziel = 'Felix Dunmore stellen · Uhrturm am Nordtor, Nordtor-Viertel';
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  assert.deepEqual(wege, []);
  assert.match(handel.bericht.vorBossen[0].grund, /kein erreichbarer Händler/);
});

test('Das verkürzte Ziel am Turmeingang löst keine zweite Einkaufsfahrt für dieselbe Begegnung aus', async () => {
  const handel = neuerHandelsSpieler(), tasten = [];
  const page = { evaluate: async () => null, keyboard: { down: async k => tasten.push(k), up: async () => {} } };
  const welt = { karte: 'Revier', geld: 40, ziele: [] };
  const ziel = 'Felix Dunmore stellen · Uhrturm am Nordtor, Nordtor-Viertel';
  await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, {}, ziel);
  await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
  const turm = { ...welt, karte: 'Uhrturm am Nordtor' };
  assert.equal(await handel.schritt(page, { art: 'welt' }, turm, {}, 'Felix Dunmore stellen · hier'), null);
  assert.deepEqual(tasten, ['i', 'Escape']);
  await handel.schritt(page, { art: 'welt' }, turm, {}, 'Einen anderen Gegner stellen · hier');
  assert.equal(tasten.at(-1), 'i');
});

test('Ein früherer Abschied erzwingt bei der Rückkehr keine doppelte Frage', async () => {
  const tasten = [], ui = neuerFensterSpieler(1);
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const frage = { wahl: true, taste: '1', text: '1 Kanntest du Elias Thorne?' };
  const ende = { wahl: true, taste: '2', text: '2 Schon gut.' };
  const dialog = { art: 'dialog', name: 'Mr. Halloway', sprecher: 'Mr. Halloway Pfandleiher Neutral',
    ziel: 'Felix Dunmore stellen · Uhrturm am Nordtor', text: 'Geschlossen. Komm morgen wieder.', notizen: [], knoepfe: [frage, ende] };
  await ui.schritt(page, { ...dialog, knoepfe: [frage, { wahl: true, taste: '2', text: '2 Was ist neu?' }, { ...ende, taste: '3', text: '3 Schon gut.' }] });
  await ui.schritt(page, { ...dialog, knoepfe: [frage, { wahl: true, taste: '2', text: '2 Was ist neu?' }, { ...ende, taste: '3', text: '3 Schon gut.' }] });
  await ui.schritt(page, dialog);
  await ui.schritt(page, { art: 'welt', ziel: dialog.ziel, notizen: [], knoepfe: [] });
  await ui.schritt(page, dialog);
  await ui.schritt(page, dialog);
  assert.deepEqual(tasten.slice(-3), ['2', '1', '2']);
});

test('Bei der zweiten geplanten Rückfahrt gilt der E-Hinweis erneut, auch neben einer Kiste', async () => {
  const tasten = [], prompt = 'Stadtkarte öffnen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async () => true;
  const welt = { karte: 'Ashgrove Lane', halb: { x: 5, y: 3 }, fuss: { x: 23, y: 88 },
    blick: { links: 0, rechts: 480, oben: 0, unten: 270 }, prompt, marke: { x: 10, y: 76, rand: true },
    ziele: [{ name: prompt, art: 'travel', prompt, x: 23, y: 88 },
      { name: 'Kiste aufheben', art: 'objekt', x: 66, y: 94 }] };
  const optionen = { wegweiser: false, gemerkt: { name: prompt, x: 24, y: 90 } };
  assert.equal(await nav.schritt(prompt, welt, optionen), 'E – ' + prompt);
  assert.equal(await nav.schritt(prompt, welt, optionen), 'E – ' + prompt);
  assert.deepEqual(tasten, ['e', 'e']);
});

test('Beim Einkaufsweg wartet die Navigation nach E an der Tür auf den Ortswechsel', async () => {
  const folge = [], prompt = 'Hinaus aufs Nordtor';
  const page = { keyboard: { down: async k => folge.push(k), up: async () => {} } };
  const nav = new Navigation(page, { nachTuer: async ort => folge.push(ort) });
  const ausgang = { name: prompt, art: 'door', x: 152, y: 294, prompt };
  const welt = { karte: 'Uhrturm am Nordtor', halb: { x: 5, y: 3 }, fuss: { x: 152, y: 282 },
    blick: { links: 0, rechts: 480, oben: 40, unten: 310 }, prompt, ziele: [ausgang] };
  await nav.schritt(prompt, welt, { wegweiser: false, gemerkt: ausgang });
  assert.deepEqual(folge, ['e', 'Uhrturm am Nordtor']);
});

test('Nach der Fahrt zum Nachtmarkt den Markt vor Ort erkennen und eine sichtbare Person fragen', async () => {
  const handel = neuerHandelsSpieler(), wege = [];
  const page = { evaluate: async () => null, waitForTimeout: async () => {},
    keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async (name, bild, optionen) => wege.push([name, optionen.gemerkt.x]) };
  const ziel = 'Den bronzenen Engel stellen · Resonanzkammer unter der Gießerei,…';
  const tor = { name: 'Stadtkarte öffnen', art: 'travel', x: 24, y: 106 };
  const karte = { art: 'karte', knoepfe: [{ reiseziel: true, taste: '8', text: 'Nachtmarkt' }] };
  await handel.schritt(page, karte, null, nav, 'Nan Kettle');
  await handel.schritt(page, { art: 'welt' }, { karte: 'Revier', geld: 40, ziele: [tor] }, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, { karte: 'Revier', geld: 40, ziele: [tor] }, nav, ziel);
  await handel.schritt(page, karte, null, nav, ziel);
  await handel.schritt(page, { art: 'karte', titel: 'Nachtmarkt', knoepfe: [{ modus: true, taste: '1' }] }, null, nav, ziel);
  const markt = { karte: 'Nachtmarkt unter der Krähenbrücke', ziele: [tor, { art: 'npc', x: 72, y: 90, name: 'Person' }] };
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  assert.deepEqual(wege, [['Stadtkarte öffnen', 24], ['Person', 72]]);
});

test('Die Vorratsprüfung klappt die sichtbare Übersicht zu und meldet unbekannte Mengen ehrlich', async () => {
  const handel = neuerHandelsSpieler(), tasten = [];
  const seite = { art: 'buch', knoepfe: [{ text: 'Zuklappen ▴', fokus: true }] };
  const page = { evaluate: async () => seite, waitForTimeout: async () => {},
    keyboard: { down: async k => tasten.push(k), up: async () => {} } };
  const ziel = 'Felix Dunmore stellen · hier';
  const welt = { karte: 'Uhrturm', geld: 40, ziele: [] };
  await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
  await handel.schritt(page, seite, null, {}, ziel);
  assert.deepEqual(tasten, ['i', 'Enter']);
  assert.match(await handel.schritt(page, seite, null, {}, ziel), /nicht vollständig/);
  assert.equal(tasten.at(-1), 'Escape');
  await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
  assert.equal(handel.bericht.vorBossen[0].bestand.Heiltrank, null);
});

test('Die ausgewählte Person am Markt bleibt das Ziel, wenn der E-Hinweis ihren Namen zeigt', async () => {
  const tasten = [], prompt = 'Mit Nan Kettle sprechen';
  const nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  nav.gehe = async () => true;
  const bild = { karte: 'Nachtmarkt unter der Krähenbrücke', halb: { x: 5, y: 3 }, fuss: { x: 126, y: 136 },
    blick: { links: 0, rechts: 480, oben: -31, unten: 239 }, prompt,
    ziele: [{ art: 'npc', name: 'Nan Kettle', prompt, x: 136, y: 137 },
      { art: 'npc', name: 'Person', x: 184, y: 121 }] };
  const gemerkt = { art: 'npc', x: 136, y: 137, name: 'Person' };
  assert.equal(await nav.schritt('Person', bild, { wegweiser: false, gemerkt }), 'E – ' + prompt);
  assert.deepEqual(tasten, ['e']);
});

test('Zwei unbeschriftete Personen am Markt lassen sich am sichtbaren Standort unterscheiden', async () => {
  const handel = neuerHandelsSpieler(), orte = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async (_, welt, option) => orte.push(option.gemerkt.x) };
  const ziel = 'Den bronzenen Engel stellen · Gießerei';
  const markt = { karte: 'Nachtmarkt', fuss: { x: 24, y: 106 }, ziele: [
    { art: 'npc', name: 'Person', x: 120, y: 82 }, { art: 'npc', name: 'Person', x: 72, y: 90 }] };
  await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, taste: '8', text: 'Nachtmarkt' }] }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  nav.letzterKontakt = { ...markt.ziele[1], karte: markt.karte, name: 'Botin' };
  await handel.schritt(page, { art: 'dialog', name: 'Botin', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  assert.deepEqual(orte, [72, 120]);
});

test('Der neue Q-Hinweis am Kronleuchter ist keine zusätzliche Interaktion mit E', async () => {
  const tasten = [];
  const sprite = (x, y) => ({ active: true, visible: true, alpha: 1, x, y });
  const szene = { sys: { isVisible: () => true, isActive: () => true }, player: sprite(214, 140),
    cameras: { main: { id: 1, worldView: { x: 0, y: 0, right: 480, bottom: 270, contains: () => true } } },
    goalMark: sprite(200, 118) };
  const document = { querySelectorAll: () => [], querySelector: sel => ({ checkVisibility: () => true,
    innerText: sel.startsWith('.prompt') ? 'Q Hier verbirgt sich etwas. Schalte die Geistsicht ein.' : '' }) };
  const nav = new Navigation({ evaluate: (fn, arg) => fn(arg, { document, window: { __nebel: { scene: () => szene } } }),
    keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const welt = await nav.sicht();
  assert.deepEqual(welt.ziele, []);
  assert.equal(welt.prompt, '');
  await nav.schritt('Die Gäste unter dem Kronleuchter betrachten · hier', welt);
  assert.deepEqual(tasten, ['q']);
});

test('Die sichtbare Kategorie für Heilmittel grenzt die Zählung ein, fehlende Zeilen bleiben unbekannt', async () => {
  for (const sichtbar of [1, 2]) {
    const handel = neuerHandelsSpieler(), tasten = [];
    const welt = { karte: 'Revier', ziele: [], geld: 0 };
    const ziel = 'Felix Dunmore stellen · Uhrturm';
    const kat = { kategorie: true, text: 'Tränke & Heilmittel 2', fokus: true };
    const seite = { art: 'buch', knoepfe: [{ kategorie: true, text: 'Alle 6', aktiv: true }, kat] };
    const page = { evaluate: async fn => fn.name === 'auslage' ? { oben: true, unten: true,
      zeilen: [{ name: 'Heiltrank', bestand: 3 }, { name: 'Ruhetee', bestand: 1 }].slice(0, sichtbar) } : seite,
      waitForTimeout: async () => {}, keyboard: { down: async k => tasten.push(k), up: async () => {} } };
    await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
    await handel.schritt(page, seite, null, {}, ziel);
    assert.deepEqual(tasten, ['i', 'Enter']);
    await handel.schritt(page, { art: 'buch', knoepfe: [{ ...kat, aktiv: true }] }, null, {}, ziel);
    await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
    assert.deepEqual(handel.bericht.vorBossen[0].bestand, sichtbar === 2
      ? { Heiltrank: 3, Ruhetee: 1 } : { Heiltrank: null, Ruhetee: null });
  }
});

test('Der Inventarleser lässt eine vom äußeren Fenster verdeckte Warenzeile aus', async () => {
  const box = (oben, unten, eltern) => ({ parentElement: eltern, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, right: 300, top: oben, bottom: unten }) });
  const rahmen = box(300, 632);
  const liste = { ...box(468, 810, rahmen), matches: () => false };
  const kopf = { ...box(665, 682, liste), get innerText() { assert.fail('Verdeckter Eintrag gelesen'); } };
  liste.querySelectorAll = () => [{ querySelector: () => kopf }];
  const panel = { checkVisibility: () => true, querySelector: sel => sel.includes('ul.items') ? liste : null };
  const ui = { document: { querySelector: () => panel }, innerHeight: 720, innerWidth: 1280,
    getComputedStyle: el => ({ overflowY: el === rahmen ? 'auto' : 'visible', overflowX: 'visible' }) };
  const page = { evaluate: async fn => { assert.deepEqual(fn(ui).zeilen, []); return null; } };
  await neuerHandelsSpieler().schritt(page, { art: 'buch', knoepfe: [] }, null, {}, '');
});

test('Am Markt widerlegt das E-Schild eine vermeintliche Person, die nächste bleibt ansprechbar', async () => {
  const handel = neuerHandelsSpieler(), wege = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async (_, welt, option) => wege.push(option.gemerkt.x) };
  const ziel = 'Den bronzenen Engel stellen · Gießerei';
  const markt = { karte: 'Nachtmarkt', fuss: { x: 24, y: 106 }, ziele: [
    { art: 'npc', name: 'Person', x: 72, y: 90 }, { art: 'npc', name: 'Person', x: 56, y: 57 }] };
  await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, taste: '8', text: 'Nachtmarkt' }] }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, { ...markt, fuss: { x: 76, y: 106 }, ziele: [
    { art: 'objekt', name: 'Drehorgelspieler', prompt: 'Drehorgelspieler', x: 72, y: 90 }, markt.ziele[1]] }, nav, ziel);
  assert.deepEqual(wege, [72, 56]);
});

test('Ein Schild beim Laternenöl und schon besuchte Märkte lösen keine zweite Suchfahrt aus', async () => {
  const handel = neuerHandelsSpieler(), wege = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async name => wege.push(name) };
  const tor = { name: 'Stadtkarte öffnen', art: 'travel', x: 24, y: 120 };
  const revier = { karte: 'Revier', geld: 40, ziele: [tor] };
  const markt = { karte: 'Altmarkt', ziele: [tor, { art: 'objekt', name: 'Laternenöl-Händler',
    prompt: 'Laternenöl-Händler', x: 472, y: 104 }] };
  const ziel = 'Lucan Mews stellen · Spiegelkabinett am Nordtor, Nordtor-Viertel';
  await handel.schritt(page, { art: 'karte', knoepfe: ['Nachtmarkt','Altmarkt'].map(text => ({ reiseziel: true, text })) }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, { karte: 'Nachtmarkt unter der Krähenbrücke', ziele: [tor] }, nav, '');
  await handel.schritt(page, { art: 'welt' }, markt, nav, '');
  await handel.schritt(page, { art: 'welt' }, revier, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  assert.equal(await handel.schritt(page, { art: 'welt' }, revier, nav, ziel), null);
  assert.deepEqual(wege, []);
  assert.match(handel.bericht.vorBossen[0].grund, /kein erreichbarer Händler/);
});

test('Für drei Pixel bis zur Kurve nur antippen, bei ausbleibender Bewegung etwas länger drücken', async t => {
  const zeiten = [];
  t.mock.method(globalThis, 'setTimeout', (fn, ms) => { zeiten.push(ms); queueMicrotask(fn); });
  const nav = new Navigation({ keyboard: { down: async () => {}, up: async () => {} } });
  const welt = { karte: 'Kanalhafen', fuss: { x: 683.2, y: 311 } };
  nav.sicht = async () => zeiten.length === 2 ? welt : { ...welt, fuss: { x: 680, y: 311 } };
  assert.ok(await nav.gehe(welt, { x: 680, y: 311 }));
  assert.ok(zeiten[0] < 40);
  assert.equal(zeiten[2], 50);
});

test('Nach dem Hinweis zum nächsten Ort kein neues Thema beginnen, eine offene Frage aber noch stellen', async () => {
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  for (const text of ['Ich hab eine Geschichte für dich.', 'Wo verkaufst du sonst?']) {
    const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
    await ui.schritt(page, { art: 'dialog', ziel: 'Agnes Crane · Ruine von St. Ebba', sprecher: 'Pip', name: 'Pip',
      text: '„Sonst noch was?“', notizen: ['Neuer Hinweis: Graue Frauen am Hafen'],
      knoepfe: [text, 'Heute nicht.'].map((s, i) => ({ text: (i + 1) + ' ' + s, wahl: true, taste: String(i + 1) })) });
  }
  assert.deepEqual(tasten, ['2', '1']);
});

test('Für Heilmittel die noch unbekannte Person am Kutschenhalt fragen und danach dem Fernziel folgen', async () => {
  const handel = neuerHandelsSpieler(), schritte = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async (_, __, option) => schritte.push(option.gemerkt.x) };
  const halt = { name: 'Stadtkarte öffnen', art: 'travel', x: 24, y: 106 };
  const revier = { karte: 'Revier', geld: 50, ziele: [{ ...halt, x: 232 }] };
  const markt = { karte: 'Nachtmarkt unter der Krähenbrücke', fuss: halt, ziele: [halt,
    { art: 'npc', name: 'Person', x: 56, y: 57 }, { art: 'npc', name: 'Person', x: 376, y: 57 }] };
  const ziel = 'Den bronzenen Engel stellen · Gießerei';
  await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, text: 'Nachtmarkt' }] }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, markt, nav, 'Nan · hier');
  await handel.schritt(page, { art: 'welt' }, revier, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, revier, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  nav.letzterKontakt = { ...markt.ziele[1], name: 'Botin', karte: markt.karte };
  await handel.schritt(page, { art: 'dialog', name: 'Botin', knoepfe: [] }, null, nav, ziel);
  assert.equal(await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel), null);
  assert.deepEqual(schritte, [232, 56]);
  assert.equal(handel.bericht.vorBossen[0].einkaufsort, markt.karte);
});

test('Nach Rückkehr aus dem Laden kein zweites Mal dasselbe Sortiment öffnen', async () => {
  const handel = neuerHandelsSpieler(), tasten = [];
  const page = { evaluate: async () => ({ laden: true, titel: 'Krämer', geld: 10, oben: true, unten: true, zeilen: [] }),
    keyboard: { down: async k => tasten.push(k), up: async () => {} } };
  const ziel = 'Gegner stellen · hier', welt = { karte: 'Markt', geld: 10, ziele: [] };
  const nav = { letzterKontakt: { art: 'npc', name: 'Krämer', karte: 'Markt', x: 24, y: 106 } };
  const s = { art: 'dialog', name: 'Krämer', knoepfe: [{ wahl: true, text: '1 Handeln', taste: '1' }] };
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, s, null, nav, ziel);
  await handel.schritt(page, { art: 'handel' }, null, nav, ziel);
  await handel.schritt(page, s, null, nav, ziel);
  assert.deepEqual(tasten, ['i', '1', 'Escape']);
});

test('Bei leerer Auslage nach der Vorratsprüfung die angebotene Verabschiedung wählen', async () => {
  const handel = neuerHandelsSpieler(), tasten = [];
  let imLaden = false;
  const page = { evaluate: async () => imLaden ? { laden: true, titel: 'Apotheke', geld: 20, oben: true, unten: true, zeilen: [] } : null,
    waitForTimeout: async () => {}, keyboard: { down: async k => tasten.push(k), up: async () => {} } };
  const ziel = 'Gegner stellen · hier', apotheke = { name: 'Apothekerin', art: 'npc', karte: 'Markt', x: 56, y: 57 };
  const welt = { karte: 'Markt', geld: 20, ziele: [apotheke] };
  const nav = { schritt: async () => {}, letzterKontakt: apotheke };
  const fragen = { art: 'dialog', name: apotheke.name, knoepfe: [
    { wahl: true, taste: '1', text: '1 Handeln' }, { wahl: true, taste: '2', text: '2 Nichts weiter.' }] };
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, fragen, null, nav, ziel);
  imLaden = true;
  await handel.schritt(page, { art: 'handel' }, null, nav, ziel);
  imLaden = false;
  await handel.schritt(page, fragen, null, nav, ziel);
  assert.deepEqual(tasten, ['i', 'Escape', '1', 'Escape', '2']);
  assert.deepEqual(handel.bericht.kaeufe, []);
});

test('Bei Finch die offene Frage zum Schacht vor „Mein Beileid“ wählen', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' });
  const tasten = [], page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const s = { art: 'dialog', ziel: 'Den Kohlenschacht ansehen · hier', name: 'Mr. Ambrose Finch',
    sprecher: 'Mr. Ambrose Finch', notizen: [], text: '„Sonst noch was?“',
    knoepfe: ['Wie kam jemand hier herein?', 'Mein Beileid.'].map((text, i) =>
      ({ wahl: true, taste: String(i + 1), text: (i + 1) + ' ' + text })) };
  await ui.schritt(page, s);
  await ui.schritt(page, { ...s, ziel: 'Im Notizbuch zwei Informationen verknüpfen (J)', knoepfe: [
    { wahl: true, taste: '1', text: '1 Hatte Mr. Thorne Feinde?' }, s.knoepfe[1]] });
  assert.deepEqual(tasten, ['1', '2']);
});

test('Edmunds knappes „Nichts.“ beendet das Gespräch nach der Frage zum Kontor', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const s = { art: 'dialog', ziel: 'Genauer umsehen · hier', name: 'Edmund Thorne', sprecher: 'Edmund Thorne',
    notizen: [], text: '„Sonst noch was?“', knoepfe: [
      { wahl: true, taste: '1', text: '1 Was hast du mit dem Kontor vor?' },
      { wahl: true, taste: '2', text: '2 Nichts.' }] };
  await ui.schritt(page, s);
  await ui.schritt(page, { ...s, text: '„Noch etwas?“' });
  assert.deepEqual(tasten, ['1', '2']);
});

test('Nur „Nichts.“ ohne Rückfrage ist ein Abschied', async () => {
  const { istAbschied } = await import('../tools/spielerbot/fenster.mjs');
  assert.equal(istAbschied('2 Nichts.'), true);
  assert.equal(istAbschied('2 Nichts gesehen?'), false);
  assert.equal(istAbschied('2 Nichts verraten.'), false);
});

test('Ein ganz sichtbares Zimmer endet an der Wand, beim Umschauen im Inneren bleiben', async () => {
  const nav = new Navigation({ keyboard: { down: async () => {}, up: async () => {} } });
  const s = { karte: 'Kontor', blick: { links: -32, rechts: 448, oben: -7, unten: 263 },
    fuss: { x: 328, y: 185 }, halb: { x: 5, y: 3 }, ziele: [], prompt: '', geistsicht: true };
  const punkte = [];
  nav.gehe = async (_, p) => { punkte.push(p); return true; };
  await nav.schritt('Genauer umsehen · hier', s);
  s.geistsicht = false;
  const aktion = await nav.schritt('Genauer umsehen · hier', s);
  assert.match(aktion, /Raum/);
  assert.ok(punkte.length && punkte.every(p => p.x > 16 && p.x < 400 && p.y > 16 && p.y < 240));
});

test('Eine übersprungene örtliche Lupe beim späteren Umschauen wiederfinden und erst mit E-Hinweis untersuchen', async () => {
  const tasten = [], nav = new Navigation({ keyboard: { down: async k => tasten.push(k), up: async () => {} } });
  const s = { karte: 'Kontor', blick: { links: -32, rechts: 448, oben: -7, unten: 263 }, halb: { x: 5, y: 3 },
    fuss: { x: 216, y: 184 }, marke: { x: 360, y: 104 }, ziele: [], prompt: '' };
  nav.gehe = async () => true;
  await nav.schritt('Den Kohlenschacht ansehen · hier', s);
  const b = { ...s, marke: null, fuss: { x: 328, y: 185 }, ziele: [{ art: 'npc', name: 'Person', x: 216, y: 185 }] };
  assert.match(await nav.schritt('Genauer umsehen · hier', b), /Kohlenschacht/);
  assert.deepEqual(tasten, []);
  const hinweis = 'Den Kohlenschacht ansehen';
  const stelle = { art: 'objekt', name: hinweis, prompt: hinweis, x: 360, y: 120 };
  await nav.schritt('Genauer umsehen · hier', { ...b, fuss: { x: 358, y: 124 }, prompt: hinweis, ziele: [stelle] });
  assert.deepEqual(tasten, ['e']);
  assert.doesNotMatch(await nav.schritt('Genauer umsehen · hier', b), /Kohlenschacht/);
});

test('Beim bloßen Umschauen einmal den sichtbaren Hauptauftrag lesen, ein Q-Ziel direkt prüfen', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const welt = { art: 'welt', ort: 'Kontor', ziel: 'Genauer umsehen · hier', knoepfe: [], notizen: [] };
  await ui.schritt(page, welt);
  await ui.schritt(page, { art: 'buch', notizen: [], knoepfe: [
    { kontext: 'Nebenfall', auftragsziel: '➤ Bote · Kai' },
    { hauptauftrag: true, kontext: 'Hauptfall', auftragsziel: '➤ Zeuge · Kontor' }] });
  await ui.schritt(page, welt);
  assert.deepEqual(tasten, ['j', 'j']);
  assert.equal(ui.nebenziel(), 'Zeuge · Kontor');
  await ui.schritt(page, { ...welt, ort: 'Revier', ziel: 'Geistsicht (Q): Genauer umsehen · hier' });
  await ui.schritt(page, { ...welt, ort: 'Revier' });
  assert.equal(ui.nebenziel(), null);
  assert.deepEqual(tasten, ['j', 'j']);
});

test('Vor einer erneuten Einkaufsfahrt die tatsächlich gelesenen Waren berücksichtigen', async () => {
  for (const ware of ['Silberstaub', 'Heiltrank']) {
    const handel = neuerHandelsSpieler(), wege = [];
    const kontakt = { karte: 'Nachtmarkt', art: 'npc', name: 'Nell', x: 56, y: 57 };
    const nav = { letzterKontakt: kontakt, schritt: async name => wege.push(name) };
    const laden = { laden: true, oben: true, unten: true, titel: 'Kräuter und Zutaten', geld: 529,
      zeilen: [{ name: ware, bestand: 0, aktiv: true, preis: 3 }] };
    const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
    await handel.schritt(page, { art: 'welt' }, { karte: kontakt.karte, ziele: [kontakt] }, nav, '');
    await handel.schritt(page, { art: 'dialog', name: 'Nell', knoepfe: [{ wahl: true, text: '1 Waren ansehen.', taste: '1' }] }, null, nav, '');
    await handel.schritt({ ...page, evaluate: async () => laden }, { art: 'handel' }, null, nav, '');
    const welt = { karte: 'Revier', geld: 529, ziele: [{ name: 'Stadtkarte öffnen', art: 'travel', x: 232, y: 216 }] };
    const ziel = 'Lucan Mews stellen · Spiegelkabinett';
    await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
    await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
    await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
    assert.deepEqual(wege, ware === 'Heiltrank' ? ['Stadtkarte öffnen'] : []);
  }
});

test('Für eine bekannte Apothekerin den kürzeren Namen des Marktstopps auf der Stadtkarte verwenden', async () => {
  const handel = neuerHandelsSpieler(), tasten = [];
  const page = { evaluate: async () => null, waitForTimeout: async () => {},
    keyboard: { down: async k => tasten.push(k), up: async () => {} } };
  const nav = { schritt: async () => {} }, ziel = 'Gegner stellen · Turm';
  const markt = { karte: 'Nachtmarkt unter der Krähenbrücke', ziele: [{ art: 'npc', name: 'Apothekerin', x: 56, y: 57 }] };
  const revier = { karte: 'Revier', geld: 529, ziele: [{ name: 'Stadtkarte öffnen', art: 'travel', x: 232, y: 216 }] };
  await handel.schritt(page, { art: 'welt' }, markt, nav, '');
  await handel.schritt(page, { art: 'welt' }, revier, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, revier, nav, ziel);
  await handel.schritt(page, { art: 'karte', knoepfe: [
    { text: 'Altmarkt', taste: '4', reiseziel: true }, { text: 'Nachtmarkt', taste: '9', reiseziel: true }] }, null, nav, ziel);
  await handel.schritt(page, { art: 'karte', titel: 'Nachtmarkt', knoepfe: [{ modus: true, taste: '1' }] }, null, nav, ziel);
  assert.deepEqual(tasten.slice(-2), ['9','1']);
});

test('Beim Umschauen hat eine neue sichtbare Person Vorrang vor dem eigenen Text „Im Raum umsehen“', async () => {
  const nav = new Navigation({ keyboard: { down: async () => {}, up: async () => {} } });
  const brief = { x: 216, y: 168, art: 'objekt', name: 'Briefe lesen', prompt: 'Briefe lesen' };
  const s = { karte: 'Kontor', blick: { links: -32, rechts: 448, oben: -7, unten: 263 }, halb: { x: 5, y: 3 },
    fuss: { x: 198, y: 169 }, prompt: brief.prompt, ziele: [brief, { x: 328, y: 194, name: 'Person', art: 'npc' }] };
  nav.gehe = async () => true;
  assert.match(await nav.schritt('Briefe lesen · hier', s), /^E/);
  assert.match(await nav.schritt('Genauer umsehen · hier', s), /Laufen zu Person/);
  const neu = { x: 312, y: 184, art: 'objekt', name: 'Spuren lesen', prompt: 'Spuren lesen' };
  assert.match(await nav.schritt('Genauer umsehen · hier', {
    ...s, fuss: { x: 307, y: 186 }, prompt: neu.prompt, ziele: [neu, s.ziele[1]],
  }), /^E – Spuren lesen/);
});

test('Bei verdecktem Text des verfolgten Hauptfalls einmal nach unten blättern und denselben Eintrag lesen', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const ziel = 'Genauer umsehen · hier';
  await ui.schritt(page, { art: 'welt', ort: 'Kontor', ziel, knoepfe: [], notizen: [] });
  const zeile = { hauptauftrag: true, verfolgt: true, kontext: 'Fall 7', auftragsziel: '' };
  await ui.schritt(page, { art: 'buch', notizen: [], knoepfe: [zeile], neueSpur: '➤ Anderer Fall · Hafen' });
  await ui.schritt(page, { art: 'buch', notizen: [], knoepfe: [
    { hauptauftrag: true, kontext: 'Fall 8', auftragsziel: '➤ Bote · Kai' },
    { ...zeile, auftragsziel: '➤ Zeuge · Kontor' }] });
  assert.deepEqual(tasten, ['j', 'PageDown', 'j']);
  assert.equal(ui.nebenziel(), 'Zeuge · Kontor');
});

test('Bei „Genauer umsehen“ einen frisch gefundenen Hinweis in der eigenen Fallakte prüfen', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const ziel = 'Genauer umsehen · hier';
  await ui.schritt(page, { art: 'text', ziel, titel: 'Briefe', text: 'Räumung zum Monatsende',
    notizen: ['Neuer Hinweis: Briefe'], knoepfe: [] });
  const welt = { art: 'welt', ort: 'Kontor', ziel, knoepfe: [], notizen: [] };
  await ui.schritt(page, welt);
  const fall = { hauptauftrag: true, verfolgt: true, kontext: 'Fall 7: Kontor', auftragsziel: ziel };
  const tab = { text: '6 Fall 7', reiter: true, taste: '6' };
  await ui.schritt(page, { art: 'buch', notizen: [], knoepfe: [fall, { text: '7 Fall 8', reiter: true, taste: '7' }, tab] });
  assert.deepEqual(tasten.slice(-2), ['j', '6']);
  await ui.schritt(page, { art: 'buch', notizen: [], anzahlFakten: 1, knoepfe: [
    { ...tab, aktiv: true }, { text: 'Die Räumung steht bevor.', fakt: true, aussage: 'Die Räumung steht bevor.' }] });
  assert.deepEqual(ui.liesNeueNotizen(), ['Die Räumung steht bevor.']);
  await ui.schritt(page, welt);
  assert.deepEqual(tasten, ['e', 'j', '6', 'j']);
});

test('Bei zwei Ständen mit derselben Händlerin nach der zweiten Namensbestätigung weitergehen', async () => {
  const handel = neuerHandelsSpieler(), tasten = [], schritte = [];
  const page = { evaluate: async () => null, waitForTimeout: async () => {},
    keyboard: { down: async k => tasten.push(k), up: async () => {} } };
  const nav = { schritt: async (_, __, option) => schritte.push(option.gemerkt.x) };
  const welt = { karte: 'Nachtmarkt', geld: 529, fuss: { x: 24, y: 106 }, ziele: [
    { art: 'npc', name: 'Person', x: 72, y: 90 }, { art: 'npc', name: 'Person', x: 56, y: 57 }] };
  const ziel = 'Den bronzenen Engel stellen · Gießerei';
  const s = { art: 'dialog', name: 'Nell Rauhfuß', knoepfe: [
    { wahl: true, taste: '1', text: '1 Waren ansehen.' }, { wahl: true, taste: '4', text: '4 Bis dann.' }] };
  await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, text: 'Nachtmarkt' }] }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  for (const z of welt.ziele) {
    await handel.schritt(page, { art: 'welt', ziel }, welt, nav, ziel);
    nav.letzterKontakt = { ...z, karte: welt.karte, name: s.name };
    await handel.schritt(page, s, null, nav, ziel);
    if (z.x === 72) await handel.schritt({ ...page, evaluate: async () =>
      ({ laden: true, oben: true, unten: true, titel: 'Nell', geld: 529, zeilen: [] }) }, { art: 'handel' }, null, nav, ziel);
  }
  assert.equal(await handel.schritt(page, { art: 'welt', ziel }, welt, nav, ziel), null);
  assert.deepEqual(schritte, [72, 56]);
  assert.deepEqual(tasten, ['i', 'Escape', '1', 'Escape', '4']);
});

test('Im Auftragsbuch verdeckt eine feste Fußleiste den Text bis zum Blättern', async () => {
  let unten = 660;
  const ziel = { innerText: '➤ Pult · Kontor', checkVisibility: () => true,
    getBoundingClientRect: () => ({ top: unten - 26, bottom: unten, left: 120, right: 415 }),
    closest: sel => sel === '.journal .nb-body' ? panel : null,
    contains: el => el === ziel };
  const panel = { checkVisibility: () => true, classList: { contains: k => k === 'journal' },
    getBoundingClientRect: () => ({ top: 20, bottom: 700, left: 85, right: 1195 }),
    querySelector: () => null, querySelectorAll: sel => sel === '.quest.lead .qgoal' ? [ziel] : [] };
  const root = { querySelectorAll: sel => sel.includes('.layer > .panel') ? [panel] : [] };
  const document = { querySelector: () => root, querySelectorAll: () => [],
    elementFromPoint: (_, y) => y < 632 ? ziel : { contains: () => false } };
  const page = { evaluate: fn => fn({ document, innerWidth: 1280, innerHeight: 720 }) };
  assert.equal((await liesFenster(page)).neueSpur, '');
  unten = 642;
  assert.equal((await liesFenster(page)).neueSpur, '');
  unten = 530;
  assert.equal((await liesFenster(page)).neueSpur, ziel.innerText);
});

test('Auch bei verdeckter Überschrift einmal blättern und den verfolgten Fall suchen', async () => {
  const ui = neuerFensterSpieler(1, { bis: 'kapitel3_done' }), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  await ui.schritt(page, { art: 'welt', ort: 'Kontor', ziel: 'Genauer umsehen · hier', knoepfe: [], notizen: [] });
  const buch = { art: 'buch', notizen: [], knoepfe: [], neueSpur: '➤ Anderer Fall · Markt' };
  await ui.schritt(page, buch);
  await ui.schritt(page, { ...buch, knoepfe: [
    { hauptauftrag: true, kontext: 'Fall 8', auftragsziel: '➤ Bote · Kai' },
    { hauptauftrag: true, verfolgt: true, kontext: 'Fall 7', auftragsziel: '➤ Pult · Kontor' }] });
  assert.deepEqual(tasten, ['j', 'PageDown', 'j']);
  assert.equal(ui.nebenziel(), 'Pult · Kontor');
});

test('Den im Geld-Tipp genannten Markt erst auf der Karte suchen, dann die Fahrt bestätigen', async () => {
  const handel = neuerHandelsSpieler(), wege = [], tasten = [];
  const page = { evaluate: async () => null, keyboard: { down: async k => tasten.push(k), up: async () => {} },
    waitForTimeout: async () => {} };
  const nav = { schritt: async name => wege.push(name) };
  const revier = { karte: 'Revier', geld: 60, ziele: [{ art: 'travel', x: 24, y: 106, name: 'Stadtkarte öffnen' }] };
  const ziel = 'Felix Dunmore stellen · Uhrturm am Nordtor';
  await handel.schritt(page, { art: 'text', text: 'Damit kaufst du Heilmittel und Ausrüstung, zum Beispiel auf dem Wochenmarkt.' }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, revier, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, revier, nav, ziel);
  assert.deepEqual(wege, ['Stadtkarte öffnen']);
  await handel.schritt(page, { art: 'karte', knoepfe: [
    { reiseziel: true, text: 'Nordtor', taste: '2', zielmarke: 'Ziel' },
    { reiseziel: true, text: 'Wochenmarkt', taste: '6' }] }, null, nav, ziel);
  await handel.schritt(page, { art: 'karte', titel: 'Altmarkt', knoepfe: [{ modus: true, taste: '1' }] }, null, nav, ziel);
  assert.deepEqual(tasten.slice(-2), ['6', 'Escape']);
});

test('Am empfohlenen Markt auch jenseits der Haltestelle nach fehlenden Vorräten fragen', async () => {
  const handel = neuerHandelsSpieler(), orte = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async (_, __, option) => orte.push(option.gemerkt.x) };
  const halt = { art: 'travel', name: 'Stadtkarte öffnen', x: 24, y: 106 };
  const welt = { karte: 'Revier', geld: 60, ziele: [halt] };
  const markt = { karte: 'Nachtmarkt unter der Krähenbrücke', fuss: halt, ziele: [halt,
    { art: 'npc', name: 'Person', x: 56, y: 57 }, { art: 'npc', name: 'Person', x: 120, y: 82 }] };
  const ziel = 'Den bronzenen Engel stellen · Gießerei';
  await handel.schritt(page, { art: 'text', text: 'Damit kaufst du Heilmittel und Ausrüstung, zum Beispiel auf dem Nachtmarkt.' }, null, nav, '');
  await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, text: 'Nachtmarkt' }] }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  for (const z of markt.ziele.slice(1)) {
    await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel);
    nav.letzterKontakt = { ...z, karte: markt.karte };
    await handel.schritt(page, { art: 'dialog', name: 'Zeuge ' + z.x, knoepfe: [] }, null, nav, ziel);
  }
  assert.deepEqual(orte, [24, 56, 120]);
  await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel);
  assert.doesNotMatch(handel.bericht.vorBossen[0].grund, /ausgeschöpft/);
});

test('Eine hinter der Fußleiste liegende Information vor der Auswahl mit Bild↓ freilegen', async () => {
  const ui = neuerFensterSpieler(1), tasten = [], markiert = new Set();
  const notizen = ['Ruhige Nacht.', 'Elias lief zum Pfandhaus.', 'Elias stieg aus dem Kanal.'];
  let art = 'welt', fokus = 0, verdeckt = false;
  const bild = () => ({ art, ziel: art === 'welt' ? 'Im Notizbuch zwei Informationen verknüpfen (J)' : '',
    knoepfe: [{ text: '7 Fall 1', reiter: true, aktiv: true },
      ...notizen.flatMap((aussage, i) => i === 1 && verdeckt || i === 1 && fokus !== 1 ? [] :
        [{ text: aussage, aussage, fakt: true, aktiv: markiert.has(i), fokus: i === fokus }])],
    notizen: [], anzahlFakten: 3 });
  const page = { evaluate: async () => bild(), waitForTimeout: async () => {},
    keyboard: { up: async () => {}, down: async k => {
      tasten.push(k);
      if (k === 'j') art = art === 'welt' ? 'buch' : 'welt';
      if (k === 'ArrowUp' || k === 'ArrowDown') {
        fokus = (fokus + (k === 'ArrowUp' ? 2 : 1)) % 3;
        verdeckt = fokus === 1;
      }
      if (k === 'PageDown') verdeckt = false;
      if (k === 'Enter') { assert.equal(verdeckt, false); markiert.add(fokus); }
    } } };
  await ui.schritt(page, bild());
  await ui.schritt(page, bild());
  assert.deepEqual([...markiert].sort(), [1, 2]);
  assert.equal(ui.liesNeueNotizen().length, 3);
  assert.ok(tasten.includes('PageDown'));
});

test('Von der Karte hinter dem Buchfuß nur den sichtbaren Rahmen erkennen, nie den Inhalt', async () => {
  let top = 610;
  const rand = { checkVisibility: () => true, closest: () => panel,
    matches: sel => sel === '.pad-sel' || sel === '.fact', contains: el => el === rand,
    getBoundingClientRect: () => ({ top, bottom: top + 74, left: 108, right: 561 }),
    get innerText() { assert.fail('Verdeckter Karteninhalt gelesen'); } };
  const panel = { checkVisibility: () => true, classList: { contains: k => k === 'journal' },
    getBoundingClientRect: () => ({ top: 20, bottom: 700, left: 85, right: 1195 }),
    querySelector: () => null, querySelectorAll: sel => ['button', 'button.fact'].includes(sel) ? [rand] : [] };
  const root = { querySelectorAll: sel => sel.includes('.layer > .panel') ? [panel] : [] };
  const document = { querySelector: () => root, querySelectorAll: () => [], activeElement: rand,
    elementFromPoint: (_, y) => y < 632 ? rand : { contains: () => false } };
  const page = { evaluate: fn => fn({ document, innerWidth: 1280, innerHeight: 720 }) };
  const s = await liesFenster(page);
  assert.deepEqual(s.notizen, []);
  assert.equal(s.knoepfe.length, 1);
  assert.equal(s.knoepfe[0].angeschnitten, true);
  assert.equal(s.knoepfe[0].fokus, true);
  assert.equal(s.knoepfe[0].aussage, '');
  top = 635;
  assert.equal((await liesFenster(page)).knoepfe.length, 0);
});

test('Bei einer einzigen fehlenden Karte den sichtbaren Rand anwählen, ohne ihn als neue Notiz zu zählen', async () => {
  const ui = neuerFensterSpieler(1), tasten = [], markiert = new Set();
  let art = 'welt', fokus = 0;
  const bild = () => ({ art, ziel: art === 'welt' ? 'Im Notizbuch zwei Informationen verknüpfen (J)' : '',
    knoepfe: [{ text: '7 Fall 1', reiter: true, aktiv: true },
      { text: 'Das Siegel.', aussage: 'Das Siegel.', fakt: true, aktiv: markiert.has(0), fokus: fokus === 0 },
      { text: 'Karte am unteren Rand', aussage: '', fakt: true, angeschnitten: true,
        aktiv: markiert.has(1), fokus: fokus === 1 }], notizen: [], anzahlFakten: 2 });
  const page = { evaluate: async () => bild(), waitForTimeout: async () => {},
    keyboard: { up: async () => {}, down: async k => {
      tasten.push(k);
      if (k === 'j') art = art === 'welt' ? 'buch' : 'welt';
      if (k.startsWith('Arrow')) fokus = 1 - fokus;
      if (k === 'Enter') markiert.add(fokus);
    } } };
  await ui.schritt(page, bild());
  const meldung = await ui.schritt(page, bild());
  assert.deepEqual([...markiert].sort(), [0, 1]);
  assert.match(meldung, /Karte am unteren Rand/);
  assert.ok(tasten.indexOf('PageDown') >= 0 && tasten.indexOf('PageDown') < tasten.indexOf('v'));
  assert.deepEqual(ui.liesNeueNotizen(), ['Das Siegel.']);
});

test('Beim Einkauf einen Übungskampf ablehnen und keinen Ersatz für eine verlorene Formel bestellen', async () => {
  for (const [name, fragen, ende] of [
    ['Wegkundige', ['4 Ich will meine Fähigkeiten ausprobieren.'], '5 Bis später.'],
    ['Händler', ['1 Formeln ansehen.', '4 Eine verlorene Formel erneut kaufen.'], '6 Bis dann.'],
  ]) {
    const handel = neuerHandelsSpieler(), tasten = [];
    const page = { evaluate: async () => null, waitForTimeout: async () => {},
      keyboard: { down: async k => tasten.push(k), up: async () => {} } };
    const ziel = 'Gegner stellen · Turm', p = { art: 'npc', name: 'Person', x: 72, y: 90 };
    const markt = { karte: 'Nachtmarkt', geld: 310, fuss: { x: 56, y: 90 }, ziele: [p] };
    const nav = { schritt: async () => {} };
    await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, text: markt.karte }] }, null, nav, '');
    await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
    await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
    await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel);
    nav.letzterKontakt = { ...p, karte: markt.karte, name };
    const knoepfe = [...fragen, ende].map(text => ({ wahl: true, taste: text[0], text }));
    await handel.schritt(page, { art: 'dialog', knoepfe, name }, null, nav, ziel);
    assert.deepEqual(tasten, ['i', 'Escape', ende[0]]);
    assert.equal(await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel), null);
  }
});

test('Bei der Suche nach einem unbekannten Stand am Markt bleibt Zeit für den Rückweg', async () => {
  const handel = neuerHandelsSpieler(), wege = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async name => wege.push(name) };
  const ziel = 'Gegner stellen · Turm', halt = { art: 'travel', name: 'Stadtkarte öffnen', x: 24, y: 106 };
  const markt = { karte: 'Nachtmarkt', geld: 310, fuss: halt, ziele: [halt,
    { art: 'npc', name: 'Person', x: 328, y: 121 }] };
  await handel.schritt(page, { art: 'text', text: 'Damit kaufst du Heilmittel auf dem Nachtmarkt.' }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, { karte: 'Revier', geld: 310, ziele: [halt] }, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  for (let i = 0; i < 23; i++) {
    await handel.schritt(page, { art: 'welt', ziel }, { ...markt, fuss: { x: 24 + 10 * i, y: 106 } }, nav, ziel);
  }
  assert.equal(wege.length, 22);
  assert.match(handel.bericht.vorBossen[0].grund, /Rückweg/);
});

test('Nach sichtbarem Zuwachs der Fallakte ist der neue untere Kartenrand nicht das alte Paar', async () => {
  const ui = neuerFensterSpieler(1), markiert = new Set(), paare = [];
  let art = 'welt', fokus = 0, zahl = 2;
  const bild = () => ({ art, ziel: art === 'welt' ? 'Im Notizbuch zwei Informationen verknüpfen (J)' : '',
    knoepfe: [{ text: '7 Fall 2', reiter: true, aktiv: true },
      { text: 'Das Lied.', aussage: 'Das Lied.', fakt: true, aktiv: markiert.has(0), fokus: fokus === 0 },
      ...(zahl === 3 ? [{ text: 'Eine Kiste.', aussage: 'Eine Kiste.', fakt: true, widerlegt: true }] : []),
      { text: 'Karte am unteren Rand', aussage: '', fakt: true, angeschnitten: true,
        aktiv: markiert.has(zahl - 1), fokus: fokus === zahl - 1 }], notizen: [], anzahlFakten: zahl });
  const page = { evaluate: async () => bild(), waitForTimeout: async () => {},
    keyboard: { up: async () => {}, down: async k => {
      if (k === 'j') art = art === 'welt' ? 'buch' : 'welt';
      if (k.startsWith('Arrow')) fokus = (fokus + zahl - 1) % zahl;
      if (k === 'Enter') markiert.add(fokus);
      if (k === 'v') { paare.push([...markiert].sort()); markiert.clear(); fokus = 0; }
    } } };
  await ui.schritt(page, bild());
  await ui.schritt(page, bild());
  zahl = 3;
  await ui.schritt(page, bild());
  await ui.schritt(page, bild());
  assert.deepEqual(paare, [[0, 1], [0, 2]]);
  assert.deepEqual(ui.liesNeueNotizen(), ['Das Lied.', 'Eine Kiste.']);
});

test('Nennt E am nächsten Stand dieselbe befragte Person, geht der Einkauf ohne zweite Ansprache weiter', async () => {
  const handel = neuerHandelsSpieler(), orte = [];
  const page = { evaluate: async () => null, waitForTimeout: async () => {},
    keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async (_, __, option) => orte.push(option.gemerkt.x) };
  const ziel = 'Gegner stellen · Turm', name = 'Cornelius Kittering';
  const markt = { karte: 'Nachtmarkt', geld: 310, fuss: { x: 201, y: 57 },
    ziele: [216, 248, 328].map(x => ({ art: 'npc', name: 'Person', x, y: x === 216 ? 57 : 73 })) };
  await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, text: 'Nachtmarkt' }] }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel);
  nav.letzterKontakt = { ...markt.ziele[0], name, karte: markt.karte };
  await handel.schritt(page, { art: 'dialog', name, knoepfe: [
    { wahl: true, taste: '1', text: '1 Formeln ansehen.' }, { wahl: true, taste: '6', text: '6 Bis dann.' }] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel);
  const prompt = 'Mit Cornelius Kittering sprechen';
  await handel.schritt(page, { art: 'welt', ziel }, { ...markt, fuss: { x: 232, y: 74 }, prompt,
    ziele: markt.ziele.map(p => p.x === 248 ? { ...p, name, prompt } : p) }, nav, ziel);
  assert.deepEqual(orte, [216, 248, 328]);
});

test('Auf dem Einkaufsweg sind „Nein, danke.“ und „Ein andermal.“ Ausgänge ohne Ausgabe oder Einsatz', async () => {
  for (const [angebot, ende] of [['Eine Flasche, bitte.', 'Nein, danke.'], ['Ich kämpfe. (3 Schilling)', 'Ein andermal.']]) {
    const handel = neuerHandelsSpieler(), tasten = [];
    const page = { evaluate: async () => null, waitForTimeout: async () => {},
      keyboard: { down: async k => tasten.push(k), up: async () => {} } };
    const ziel = 'Gegner stellen · Gießerei', p = { art: 'npc', name: 'Person', x: 328, y: 121 };
    const welt = { karte: 'Nachtmarkt', geld: 529, fuss: { x: 330, y: 106 }, ziele: [p] };
    const nav = { schritt: async () => {} };
    await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, text: welt.karte }] }, null, nav, '');
    await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
    await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
    await handel.schritt(page, { art: 'welt', ziel }, welt, nav, ziel);
    nav.letzterKontakt = { ...p, karte: welt.karte };
    await handel.schritt(page, { art: 'dialog', name: 'Marktstand', knoepfe: [
      { wahl: true, text: '1 ' + angebot, taste: '1' }, { wahl: true, text: '2 ' + ende, taste: '2' }] }, null, nav, ziel);
    assert.deepEqual(tasten, ['i', 'Escape', '2']);
    assert.deepEqual(handel.bericht.kaeufe, []);
  }
});

test('Die bestätigte Stelle auf der Stadtkarte bleibt beim Einfügen eines neuen Halts auffindbar', async () => {
  const ui = neueStadtkarte(), tasten = [];
  const page = { keyboard: { down: async k => tasten.push(k), up: async () => {} }, waitForTimeout: async () => {} };
  const marke = (taste, lage) => ({ reiseziel: true, taste, lage, text: 'Kartenmarke ' + taste });
  const karte = { titel: 'Stadtkarte von Kettlegate', knoepfe: [
    marke('1', '200/150'), { ...marke('8', '752/441'), text: 'Nachtmarkt' }] };
  const fahrt = titel => ({ titel, knoepfe: [{ modus: true, taste: '1', text: 'Langsam und sicher' }] });
  await ui.schritt(page, karte, '', 'Nachtmarkt', 'Revier');
  await ui.schritt(page, fahrt('Nachtmarkt'), '', 'Nachtmarkt', 'Revier');
  ui.schliessen();
  await ui.schritt(page, { ...karte, knoepfe: [
    marke('1', '200/150'), marke('8', '640/300'), marke('9', '752/441')] }, '', 'Nachtmarkt', 'Revier');
  await ui.schritt(page, fahrt('Villa Ashcombe'), '', 'Nachtmarkt', 'Revier');
  assert.deepEqual(tasten, ['8', '1', '9', 'Escape']);
});

test('Nach Auffüllen beim passenden Händler vor der Abfahrt keine unbeschrifteten Stände mehr ablaufen', async () => {
  const handel = neuerHandelsSpieler(), wege = [];
  const stand = { art: 'npc', name: 'Pfandleiher', x: 376, y: 57 };
  const halt = { art: 'travel', name: 'Stadtkarte öffnen', x: 24, y: 106 };
  const markt = { karte: 'Nachtmarkt', geld: 520, fuss: { x: 360, y: 52 }, ziele: [halt, stand,
    { art: 'npc', name: 'Person', x: 584, y: 105 }] };
  const nav = { schritt: async name => wege.push(name) }, ziel = 'Gegner stellen · Spiegelkabinett';
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  await handel.schritt(page, { art: 'text', text: 'Damit kaufst du Heilmittel auf dem Nachtmarkt.' }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, markt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel);
  nav.letzterKontakt = { ...stand, karte: markt.karte };
  await handel.schritt(page, { art: 'dialog', name: stand.name, knoepfe: [{ wahl: true, taste: '1', text: 'Handeln' }] }, null, nav, ziel);
  const zeilen = [{ name: 'Heiltrank', bestand: 10, aktiv: true, preis: 18 }, { name: 'Ruhetee', bestand: 1, aktiv: false }];
  await handel.schritt({ ...page, evaluate: async () => ({ laden: true, geld: 520, oben: true, unten: true, zeilen }) },
    { art: 'handel' }, null, nav, ziel);
  assert.equal(await handel.schritt(page, { art: 'welt', ziel }, markt, nav, ziel), null);
  assert.deepEqual(wege, [stand.name]);
  assert.deepEqual(handel.bericht.vorBossen[0].bestand, { Heiltrank: 10, Ruhetee: 1 });
  assert.match(handel.bericht.vorBossen[0].grund, /offen/);
});

test('Bleibt die Auslage nach Bild↓ stehen, führt der sichtbare Fokus zum weiteren Vorrat', async () => {
  const handel = neuerHandelsSpieler(), tasten = [];
  let tiefer = false, tee = 9, geld = 35;
  const page = { evaluate: async () => ({ laden: true, titel: 'Pfandleiher', oben: !tiefer, unten: tiefer, geld,
    zeilen: tiefer ? [{ name: 'Ruhetee', bestand: tee, aktiv: true, taste: '5', preis: 10, fokus: true }] :
      [{ name: 'Fenwicks Tonikum', bestand: 10, beschreibung: 'Stellt Leben wieder her.', aktiv: true, taste: '2', preis: 18 }] }),
    keyboard: { up: async () => {}, down: async k => {
      tasten.push(k);
      if (k === 'ArrowDown') tiefer = true;
      if (k === 'PageUp') tiefer = false;
      if (k === '5' && tiefer) { tee++; geld -= 10; }
    } } };
  const welt = { karte: 'Markt', ziele: [] }, ziel = 'Gegner stellen · hier';
  await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
  await handel.schritt(page, { art: 'handel' }, null, {}, ziel);
  await handel.schritt(page, { art: 'welt' }, welt, {}, ziel);
  assert.deepEqual(handel.bericht.kaeufe.map(k => [k.ware, k.restgeld]), [['Ruhetee', 25]]);
  assert.ok(tasten.indexOf('PageDown') < tasten.indexOf('ArrowDown'));
  assert.deepEqual(handel.bericht.vorBossen[0].bestand, { Heiltrank: 10, Ruhetee: 10 });
});

test('Bei zehn bestätigten Heiltränken und unbekanntem Teeangebot den Auftrag direkt fortsetzen', async () => {
  const handel = neuerHandelsSpieler(), orte = [];
  const page = { evaluate: async () => null, keyboard: { down: async () => {}, up: async () => {} } };
  const nav = { schritt: async name => orte.push(name) };
  const ziel = 'Gegner stellen · Uhrturm';
  const welt = { karte: 'Nachtmarkt', geld: 370, fuss: { x: 360, y: 54 }, ziele: [
    { art: 'npc', name: 'Pfandleiher', x: 376, y: 57 }, { art: 'npc', name: 'Person', x: 584, y: 105 }] };
  await handel.schritt(page, { art: 'karte', knoepfe: [{ reiseziel: true, text: welt.karte }] }, null, nav, '');
  await handel.schritt(page, { art: 'welt' }, welt, nav, ziel);
  await handel.schritt(page, { art: 'buch', knoepfe: [] }, null, nav, ziel);
  await handel.schritt(page, { art: 'welt', ziel }, welt, nav, ziel);
  const laden = { laden: true, oben: true, unten: true, geld: 208,
    zeilen: [{ name: 'Heiltrank', bestand: 10, preis: 18, aktiv: true }] };
  await handel.schritt({ ...page, evaluate: async () => laden }, { art: 'handel' }, null, nav, ziel);
  assert.equal(await handel.schritt(page, { art: 'welt', ziel }, welt, nav, ziel), null);
  assert.deepEqual(orte, ['Pfandleiher']);
  assert.deepEqual(handel.bericht.vorBossen[0].bestand, { Heiltrank: 10, Ruhetee: null });
});
