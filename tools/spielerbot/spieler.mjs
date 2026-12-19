import { access, mkdir, readFile, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { setTimeout as warte } from 'node:timers/promises';
import { preview } from 'vite';
import { chromium } from 'playwright';
import { Navigation, aufgabe } from './navigation.mjs';
import { liesSpielbild, neuerFensterSpieler, neuesReisejournal, warteAufOrtswechsel } from './fenster.mjs';
import { erstelleKampfspieler } from './kampf.mjs';
import { beobachte, messeZusammen, nachlese, schreibeBericht, vermerkeFall } from './bericht.mjs';
import { neuesBossarchiv, spieleBossproben, BOSSE } from './bossprobe.mjs';
import { neuerHandelsSpieler } from './handel.mjs';
import { neuerStillstand } from './stillstand.mjs';
import { einordnen, fehlgeschlagen } from './abnahme.mjs';

const { values } = parseArgs({ options: {
  bis: { type: 'string', default: 'fall1' },
  profil: { type: 'string', default: 'normal' },
  seed: { type: 'string', default: '1' },
  'nur-kampf': { type: 'string' },
  n: { type: 'string', default: '20' },
  einstieg: { type: 'string' },
} });
const einzel = values['nur-kampf'];
if (!['normal', 'geuebt'].includes(values.profil) || !['fall1', 'kapitel1_done', 'kapitel3_done'].includes(values.bis) ||
    (values.einstieg !== undefined && !['fall', 'training'].includes(values.einstieg)) ||
    !/^-?\d+$/.test(values.seed) || !Number.isSafeInteger(Number(values.seed)) ||
    (einzel !== undefined && !/^[a-z0-9_]+$/.test(einzel)) ||
    !/^[1-9]\d*$/.test(values.n) || !Number.isSafeInteger(Number(values.n))) {
  throw new Error('Aufruf: npm run spielerbot -- [--bis fall1|kapitel1_done|kapitel3_done | --nur-kampf <gegnerId> --n 20] [--einstieg fall|training] --profil normal|geuebt --seed <Ganzzahl>');
}
const basisordner = resolve('spielerbot-ergebnis');
const ordner = einzel ? join(basisordner, 'bossproben', einzel) : basisordner;
await mkdir(ordner, { recursive: true });
const bilder = ['01-start.png', '02-unterwegs.png', '03-ergebnis.png'];
for (const datei of [...bilder, 'bericht.md', 'bericht.json']) {
  await unlink(join(ordner, datei)).catch(e => { if (e.code !== 'ENOENT') throw e; });
}

const beginn = Date.now();
const b = {
  ziel: einzel ?? values.bis, profil: values.profil, seed: Number(values.seed), ergebnis: 'Absturz',
  beleg: null, schritte: 0, orte: [], notizen: [], gespraeche: [], meilensteine: [], wegweiser: '', sperren: [], blockiert: [],
  sackgasse: null, kampfwand: null, kaempfe: [], kampfenden: [], fehler: [], fotos: [],
};
let server, browser, page, nav, welt, depot;
let dunscarBetreten = false, starlingBeleg = '', starlingAusgang = '';
const stillstand = neuerStillstand();
const journal = neuesReisejournal();
const wegweiser = new Set();
// Rückkehr zu einem älteren Wegweiser-Ziel (Marlowe, Atelier …): Der Weg quer durch die Stadt ist kein Stillstand.
// Ankommen („· hier“) und Kartenwechsel zählen als Fortschritt, je Wegweiser-Phase begrenzt (Pendeln fällt weiter
// auf) und je Aufgabe über den ganzen Lauf höchstens 60-mal (Marlowe kommt nach jedem Fall wieder).
const bewegung = { phase: '', hier: 0, karten: 0, angekommenBei: null, gesamt: new Map() };
function bewegungZaehlt(art, ziel) {
  const a = aufgabe(ziel);
  if (bewegung.phase !== a) Object.assign(bewegung, { phase: a, hier: 0, karten: 0 });
  const g = bewegung.gesamt.get(a) ?? 0;
  if (g >= 60 || (art === 'hier' ? bewegung.hier >= 1 : bewegung.karten >= 3)) return false;
  bewegung[art === 'hier' ? 'hier' : 'karten']++;
  bewegung.gesamt.set(a, g + 1);
  return true;
}
const letzte = [];
const sperren = new Set();
const kampf = erstelleKampfspieler({ profil: b.profil, seed: b.seed, aktion,
  beiBeginn: page => depot?.vorSchritt(page, { art: 'kampf' }) });
const bis = einzel ? 'kapitel3_done' : values.bis;
const schrittgrenze = bis === 'fall1' ? 1500 : 4500;
// Neue Spieler bekommen den Standard-Einstieg „fall“ (src/core/Einstieg.js).
// Die älteren Ziele behalten ihren Trainingseinstieg, damit Läufe vergleichbar bleiben.
const einstieg = values.einstieg ?? (bis === 'kapitel1_done' ? 'fall' : 'training');
b.einstieg = einstieg;
const ui = neuerFensterSpieler(b.seed, { bis });
const handel = bis === 'fall1' ? null : neuerHandelsSpieler();
// Eine vom Aufrufer gewünschte Begegnung darf bevorzugt werden, sobald
// ihr Name tatsächlich über einer Figur steht. Ihre Position bleibt unbekannt.
const suchwoerter = einzel?.split('_').filter(w => w.length >= 4) ?? [];
function sichtbarerGegner(ziele) {
  const kandidaten = ziele.filter(z => z.art === 'npc' || z.art === 'roamer' || z.art === 'boss');
  return kandidaten.find(z => suchwoerter.some(w => z.name.toLocaleLowerCase('de').includes(w)))?.name;
}
function aktion(text) {
  if (!text) return;
  const zeile = b.schritte + ' · ' + text;
  depot?.notiert(text);
  // Ein einzelner Kampf füllt oft schon die letzten 20 Aktionen.
  if (text.startsWith('Kampfende:')) b.kampfenden.push(zeile);
  letzte.push(zeile);
  if (letzte.length > 20) letzte.shift();
  console.log(zeile);
}
function fortschritt() { stillstand.fortschritt(b.schritte); }
async function foto(index, bildtext) {
  const datei = bilder[index];
  await page.screenshot({ path: join(ordner, datei), timeout: 60000 });
  b.fotos.push({ datei, bildtext, schritt: b.schritte });
}
function letztesWeltbild() {
  const sichtbareZiele = (welt?.ziele ?? []).map(z => z.name).filter(Boolean);
  if (welt?.marke) sichtbareZiele.push(welt.marke.rand ? 'Zielpfeil' : 'Markierte Stelle');
  return { karte: welt?.karte ?? b.orte.at(-1), position: welt?.position, sichtbareZiele };
}
function festgefahren(grund) {
  b.ergebnis = 'Stillstand (ungeprüft)';
  b.sackgasse = { grund, wegweiser: b.wegweiser, ...letztesWeltbild(), aktionen: [...letzte], sperren: [...b.sperren] };
}

async function spieleGeschichte(url) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  // Trainingseinstieg wie beim Durchspieltest, oder gar nichts setzen (Standard eines Neulings). Keine Kapitelvorwahl.
  if (einstieg === 'training') await ctx.addInitScript(() => { localStorage.setItem('nebelakten-einstieg', 'training'); });
  page = await ctx.newPage();
  beobachte(page, url, () => b.schritte, b.fehler);
  await page.goto(url);
  await page.locator('#ui .tm-item:visible').first().waitFor({ timeout: 90000 });
  await page.locator('#boot').waitFor({ state: 'hidden', timeout: 90000 });
  await foto(0, 'Titel vor dem neuen Spiel');
  nav = new Navigation(page, { aktion, blockiert: fund => b.blockiert.push(fund),
    // Auch beim Einkauf kann die Tür noch kurz im alten Bild stehen.
    nachTuer: async ort => {
      if (await warteAufOrtswechsel(page, ort)) stillstand.pause();
    } });
  fortschritt();

  while (b.schritte < schrittgrenze) {
    const { s, aktuell } = await liesSpielbild(page, nav, stillstand);
    b.schritte++;
    const warBekannt = !!s.ziel && wegweiser.has(aufgabe(s.ziel));
    if (/\bDunscar\b/i.test([s.ort, s.kapitelText].filter(Boolean).join(' '))) dunscarBetreten = true;
    if ((s.ziel || (s.art === 'welt' && s.ort)) && s.ziel !== b.wegweiser) {
      b.wegweiser = s.ziel;
      if (aufgabe(s.ziel ?? '') !== bewegung.phase) bewegung.phase = ''; // neue Wegweiser-Phase
      aktion(s.ziel ? 'Wegweiser „' + s.ziel + '“' : 'Kein Wegweiser im HUD');
      if (s.ziel && !wegweiser.has(aufgabe(s.ziel))) {
        wegweiser.add(aufgabe(s.ziel));
        fortschritt();
      }
    }
    const eintrag = journal(s);
    if (eintrag) { s.notizen.push(eintrag); aktion(eintrag); }
    for (const notiz of [...s.notizen, ...ui.liesNeueNotizen()]) if (!b.notizen.includes(notiz)) {
      b.notizen.push(notiz);
      nav.neueNotiz();
      fortschritt();
    }
    if (s.art === 'dialog') {
      const fragen = s.knoepfe.filter(k => k.wahl).map(k => k.text);
      if (!b.gespraeche.some(g => g.sprecher === s.sprecher && g.text === s.text && g.fragen.join('\n') === fragen.join('\n'))) {
        b.gespraeche.push({ schritt: b.schritte, sprecher: s.sprecher, text: s.text, fragen });
      }
    }
    for (const eintrag of s.sperren) {
      const key = JSON.stringify(eintrag);
      if (!sperren.has(key)) { sperren.add(key); b.sperren.push(eintrag); }
    }
    const fallBeleg = s.fallBeleg || s.fall1Beleg;
    if (vermerkeFall(b, fallBeleg)) aktion(fallBeleg);
    if (s.fall1Beleg && bis === 'fall1') { b.ergebnis = 'Fall 1 abgeschlossen'; b.beleg = s.fall1Beleg; break; }
    if (s.kapitelText && !b.meilensteine.some(m => m.beleg === s.kapitelText)) {
      b.meilensteine.push({ schritt: b.schritte, beleg: s.kapitelText });
      aktion(s.kapitelText);
    }
    if (s.kapitel1Beleg && bis === 'kapitel1_done') { b.ergebnis = 'Kapitel 1 abgeschlossen'; b.beleg = s.kapitel1Beleg; break; }
    if (s.kapitel3Beleg && bis === 'kapitel3_done') { b.ergebnis = 'Kapitel 3 abgeschlossen'; b.beleg = s.kapitel3Beleg; break; }
    if (starlingAusgang && /\bKapitel\s+(?:4|IV)\b/i.test(s.kapitelText ?? '')) {
      b.ergebnis = 'Kapitel 3 abgeschlossen'; b.beleg = starlingAusgang + ' · ' + s.kapitelText; break;
    }
    if (starlingBeleg && bis === 'kapitel3_done' && s.art !== 'kampf') {
      b.ergebnis = 'Starling am Ende von Kapitel 3 besiegt'; b.beleg = starlingBeleg; break;
    }
    if (s.ziel && /·\s*hier$/u.test(s.ziel) && s.ziel !== bewegung.angekommenBei) {
      bewegung.angekommenBei = s.ziel;
      // Das erste Ankommen bei einer neuen Aufgabe zählt schon über den neuen Wegweiser
      if (warBekannt && bewegungZaehlt('hier', s.ziel)) fortschritt();
    } else if (!s.ziel || !/·\s*hier$/u.test(s.ziel)) bewegung.angekommenBei = null;
    if (aktuell) {
      // Kartenwechsel auf dem Weg zum Ziel (Revier → Stadtkarte → Nordtor …) ist Bewegung, kein Stillstand
      if (aktuell.karte && welt?.karte && aktuell.karte !== welt.karte && s.ziel && bewegungZaehlt('karte', s.ziel)) fortschritt();
      welt = aktuell;
      if (aktuell.karte && !b.orte.includes(aktuell.karte)) {
        b.orte.push(aktuell.karte);
        aktion('Ort betreten: ' + aktuell.karte);
        fortschritt();
      }
    }
    if (b.fotos.length === 1 && (aktuell?.karte || b.schritte === 25)) {
      await foto(1, 'Unterwegs · ' + (welt?.karte ?? s.art));
    }
    const grund = stillstand.pruefe(b.schritte, aktuell ? s.uhr : null, !!s.ueberladen);
    if (s.ueberladen && !b.ueberladenAb) { b.ueberladenAb = b.schritte; aktion('HUD: Überladen, die Figur läuft langsamer'); }
    if (grund) {
      festgefahren(grund);
      const ort = b.sackgasse;
      ort.fenster = s.art;
      ort.hinweis = [s.prompt, s.titel, s.sprecher, s.text].filter(Boolean).join(' · ');
      ort.letzteNotiz = b.notizen.at(-1) ?? '';
      const qa = await readFile(new URL('../../docs/qa/spielerbot_NB.md', import.meta.url), 'utf8');
      Object.assign(ort, einordnen(ort, qa));
      if (ort.fund) b.ergebnis = 'Sackgasse (echt)';
      break;
    }
    if (depot && await depot.vorSchritt(page, s, aktuell)) { stillstand.pause(); continue; }
    if (s.art === 'kampf' && await kampf.spieleSchritt(page)) {
      stillstand.pause();
      if (depot && kampf.letzterAusgang) {
        await depot.nachKampf(kampf.letzterGegner, kampf.letzteId);
        if (dunscarBetreten && /Starling.*Sequenz\s*3/i.test(kampf.letzterGegner)) {
          starlingAusgang = 'Dunscar · ' + kampf.letzterGegner + ' · ' + kampf.letzterAusgang;
          if (kampf.letzterAusgang === 'Sieg') starlingBeleg = starlingAusgang;
        }
        if (einzel && await depot.hat(einzel)) { b.ergebnis = 'Vor dem gewünschten Kampf gespeichert'; break; }
      }
      if (kampf.stau) { festgefahren(kampf.stau); break; }
      if (kampf.wand) { b.kampfwand = kampf.wand; b.ergebnis = 'Kampf-Wand'; break; }
      if (kampf.letzterAusgang === 'Ohnmacht') { nav.wiederhole(); ui.wiederhole(); }
      continue;
    }
    const einkauf = await handel?.schritt(page, s, aktuell, nav, b.wegweiser);
    if (einkauf === true) continue;
    const eingabe = einkauf ?? await ui.schritt(page, s, nav.letzterKontakt);
    if (eingabe) aktion(eingabe);
    else if (aktuell) {
      const nebenziel = ui.nebenziel?.() || (einzel && sichtbarerGegner(aktuell.ziele));
      await nav.schritt(nebenziel || b.wegweiser, aktuell, { wegweiser: !nebenziel, gemerkt: ui.gemerkteTuer() });
      // Die Navigation wartet selbst auf Tastendruck und neues Bild.
      continue;
    }
    await warte(80);
  }
  if (b.schritte >= schrittgrenze && !b.sackgasse && !b.beleg && !b.kampfwand) festgefahren('Schrittgrenze von ' + schrittgrenze + ' erreicht.');
}

try {
  server = await preview({ logLevel: 'error', preview: { host: '127.0.0.1', port: 0 } });
  const url = 'http://127.0.0.1:' + server.httpServer.address().port;
  browser = await chromium.launch();
  if (bis === 'kapitel3_done') depot = neuesBossarchiv({ ordner: basisordner, aktion, seed: b.seed });
  if (!einzel || !await depot.hat(einzel)) await spieleGeschichte(url);
  if (einzel && await depot.hat(einzel)) {
    if (page) { await page.context().close(); page = null; }
    b.messreihe = await spieleBossproben({ browser, url, ordner: basisordner, id: einzel, n: Number(values.n),
      profil: b.profil, seed: b.seed, aktion, beobachter: p => beobachte(p, url, () => b.schritte, b.fehler) });
    b.schritte += b.messreihe.schritte;
    b.nachlese = b.messreihe.nachlese;
    b.fotos = [...b.fotos, ...b.messreihe.fotos];
    b.ergebnis = b.messreihe.ergebnis;
    if (b.ergebnis === 'Wiederholung blockiert') {
      festgefahren(b.messreihe.fehler.join(' · ') || 'Der gespeicherte Spielweg erreichte den Gegner nicht.');
    }
  } else if (einzel) b.beleg = 'Kein erspielter Vorboss-Spielstand für ' + einzel + '.';
} catch (e) {
  b.ergebnis = 'Absturz';
  b.fehler.push({ schritt: b.schritte, art: 'Absturz', text: e.stack ?? String(e) });
} finally {
  if (page && !page.isClosed()) {
    try {
      await foto(2, b.ergebnis);
      b.nachlese = await nachlese(page);
    } catch (e) { b.fehler.push({ schritt: b.schritte, art: 'Abschlussbericht', text: e.message }); }
  }
  b.echtSekunden = Math.round((Date.now() - beginn) / 1000);
  if (b.kampfwand || b.ergebnis === 'Absturz') b.letzteWelt = letztesWeltbild();
  b.letzteAktionen = [...letzte];
  b.kaempfe = b.messreihe?.kaempfe ?? kampf.bericht();
  if (handel) b.handel = handel.bericht;
  if (bis === 'kapitel3_done' && !einzel) b.bossliste = BOSSE;
  await browser?.close();
  if (server) { server.httpServer.closeAllConnections(); await new Promise(resolve => server.httpServer.close(resolve)); }
  await schreibeBericht(ordner, b);
  if (einzel) {
    // Ein Einzelaufruf in einem frischen Verzeichnis liefert auch am üblichen
    // Einstieg den Bericht. Ein vorhandener Weltlauf wird danach ergänzt.
    const vorhanden = await access(join(basisordner, 'bericht.json')).then(() => true, () => false);
    if (!vorhanden) await schreibeBericht(basisordner, { ...b, fotos: b.fotos.map(f =>
      ({ ...f, datei: 'bossproben/' + einzel + '/' + f.datei })) });
  }
  if (bis === 'kapitel3_done') await messeZusammen(basisordner, einzel ? null : b);
}
console.log(b.ergebnis + ' nach ' + b.schritte + ' Schritten · ' + join(ordner, 'bericht.md'));
if (fehlgeschlagen(b, process.env.SPIELERBOT_GEPLANT === 'true')) process.exitCode = 1;
