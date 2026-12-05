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
