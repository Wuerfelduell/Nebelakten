import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Navigation } from './navigation.mjs';
import { liesFenster, neuerFensterSpieler } from './fenster.mjs';
import { erstelleKampfspieler } from './kampf.mjs';
import { nachlese } from './bericht.mjs';

// Berichtsverzeichnis. Die Welt-Navigation bekommt weder diese Liste noch Ziele aus den Spieldaten.
export const BOSSE = [
  [1, 'miss_wren', 'Miss Imogen Wren'], [1, 'starling_fight', 'Professor Lucius Starling'],
  [1, 'starling_stern', 'Lucius Starling, Sequenz 4'], [2, 'leuchtfeuer', 'Das Leuchtfeuer'],
  [3, 'ds_gb_weichenfresser', 'Weichenfresser'], [3, 'ds_gb_bruchmeister', 'Bruchmeister'],
  [3, 'ds_gb_schluchtrufer', 'Schluchtrufer'], [3, 'ds_gb_tiefenvorarbeiter', 'Tiefenvorarbeiter'],
  [3, 'sg_schlackenvorhauer', 'Schlackenvorhauer'], [3, 'ds_starling', 'Lucius Starling'],
  [3, 'ds_starling_gestalt', 'Lucius Starling, Sequenz 3'],
].map(([kapitel, id, name]) => ({ kapitel, id, name }));

function verzeichnis(ordner, id) {
  if (typeof id !== 'string' || !/^[a-z0-9_][a-z0-9_-]*$/i.test(id)) throw new Error('Ungültige Gegnerkennung.');
  return join(ordner, 'vor-bossen', id);
}
const hash = daten => createHash('sha256').update(daten).digest('hex');
async function taste(page, key) {
  await page.keyboard.down(key);
  try { await page.waitForTimeout(45); } finally { await page.keyboard.up(key); }
  await page.waitForTimeout(85);
}

async function menuewahl(page, name) {
  const aktiv = page.locator('#ui .tm-item.sel:visible .tm-label').first();
  await aktiv.waitFor({ timeout: 90000 });
  const gesehen = new Set();
  for (;;) {
    const text = (await aktiv.innerText()).trim();
    if (text === name) { await taste(page, 'Enter'); return; }
    if (gesehen.has(text)) throw new Error(`Menüeintrag „${name}“ fehlt. Gesehen: ${[...gesehen].join(', ')}`);
    gesehen.add(text);
    await taste(page, 'ArrowDown');
  }
}

async function fortsetzen(page) {
  await page.locator('#ui .titlemenu:visible').waitFor({ timeout: 90000 });
  await page.locator('#boot:visible').waitFor({ state: 'hidden', timeout: 90000 });
  await menuewahl(page, 'Fortsetzen');
  await page.locator('#ui .titlemenu').waitFor({ state: 'hidden', timeout: 90000 });
  await page.locator('.ladebild:visible, #boot:visible').first().waitFor({ state: 'hidden', timeout: 180000 });
}

async function menuespeicherung(page, sichereKopie) {
  await taste(page, 'Escape');
  await menuewahl(page, 'Zum Hauptmenü');
  await menuewahl(page, 'Sicher? Nochmal klicken');
  await page.locator('#ui .titlemenu .tm-label', { hasText: /^Fortsetzen$/ }).waitFor({ timeout: 90000 });
  // Das Spiel bietet keinen Datei-Export mehr an. Der private, isolierte Testbrowser
  // transportiert seine lokalen Speicherplätze vollständig, ohne den Spielstand zu öffnen.
  const abbild = JSON.stringify(await page.context().storageState());
  await sichereKopie(abbild);
  await fortsetzen(page);
  return abbild;
}

async function kampfStartbild(page) {
  return page.evaluate(() => {
    const box = document.querySelector('#ui .combat');
    if (!box?.checkVisibility({ visibilityProperty: true })) return null;
    const lesen = sel => box.querySelector(sel)?.innerText.trim() ?? '';
    const nameMitLeben = lesen('.cb-enemy .cb-name');
    const nerven = box.querySelector('.cb-player .hudbar.nerves .hudmeter');
    const clip = nerven?.querySelector('.hudclip')?.getBoundingClientRect().width;
    const breite = nerven?.getBoundingClientRect().width;
    return {
      name: nameMitLeben.replace(/\s*·\s*\d+\s*\/\s*\d+\s*$/, ''), nameMitLeben,
      spielerLeben: lesen('.cb-player .cb-hp'), nervenPixel: breite ? Math.round(64 * clip / breite) : null,
    };
  });
}

async function schreibeStand(ordner, id, abbild, fund) {
  const ziel = verzeichnis(ordner, id);
  await mkdir(ziel, { recursive: true });
  const sha256 = hash(abbild);
  const datei = sha256 + '.json';
  const tmp = join(ziel, randomUUID() + '.tmp');
  // Die Metadaten werden erst sichtbar, wenn der unveränderte Spielstand vollständig vorliegt.
  await writeFile(tmp, abbild);
  await rename(tmp, join(ziel, datei));
  const metadaten = join(ziel, randomUUID() + '.tmp');
  await writeFile(metadaten, JSON.stringify({ ...fund, id, sha256, datei }, null, 2) + '\n');
  await rename(metadaten, join(ziel, 'fund.json'));
}

export function neuesBossarchiv({ ordner, seed = 1, aktion = () => {} }) {
  let letzteSpeicherung = Date.now(), letzteGefahr = '', vorKampf, anker, kontakt = '', antworten = [];
  let letzteWelt = null;
  return {
    async hat(id) {
      try { await readFile(join(verzeichnis(ordner, id), 'fund.json')); return true; }
      catch (fehler) { if (fehler.code === 'ENOENT') return false; throw fehler; }
    },
    notiert(text) {
      if (text?.startsWith('E – ')) { kontakt = text.slice(4); antworten = []; }
      if (text?.startsWith('Gespräch ')) {
        const wahl = text.match(/^Gespräch .*?:\s*\d+\s+(.+)$/);
        if (wahl) antworten.push(wahl[1]);
        if (antworten.length > 30) antworten.shift();
      }
    },
    async vorSchritt(page, s, welt) {
      if (s.art === 'kampf') {
        const bild = await kampfStartbild(page);
        if (bild && !vorKampf) {
          // Auch wandernde Gegner können überraschend angreifen. Die reguläre fünfsekündliche
          // Weltspeicherung ruht während des gesamten Kampfes. Nur diesen normalen Slot kopieren.
          const nah = anker && letzteWelt?.ort === anker.ort && Date.now() - anker.zeit < 180000;
          vorKampf = {
            abbild: nah ? anker.abbild : JSON.stringify(await page.context().storageState()),
            fund: { bild, seed, ursprung: new URL(page.url()).origin, kontakt, antworten: [...antworten], welt: letzteWelt,
              quelle: nah ? 'Pausenmenü vor sichtbarer Gefahr' : 'Regulärer Weltstand vor Kampfbeginn' },
          };
        }
        return false;
      }
      if (s.art !== 'welt' || !welt?.karte) return false;
      letzteWelt = { ort: welt.karte, ziel: s.ziel || '', prompt: s.prompt || '' };
      const hinweis = [s.ziel, s.prompt, ...(welt.ziele ?? []).map(z => z.name)].filter(Boolean).join(' ');
      // Das Erkennen eines Namens löst nur die Menüspeicherung aus. Es gibt der Wegsuche kein Ziel vor.
      const warnung = hinweis.match(/\b(Boss|Gebietsboss|Endkampf|Kampf beginnen|zum Kampf stellen|zum Duell fordern)\b/i)?.[0]
        ?? BOSSE.find(b => hinweis.toLocaleLowerCase('de').includes(b.name.toLocaleLowerCase('de')))?.name;
      const gefahr = warnung ? welt.karte + ' · ' + (s.ziel || warnung) : '';
      if (!gefahr) letzteGefahr = '';
      if ((!gefahr || gefahr === letzteGefahr) && Date.now() - letzteSpeicherung < 600000) return false;
      aktion(gefahr ? 'Menüspeicherung vor sichtbarer Gefahr: ' + gefahr : 'Zehn Minuten: Speichern über das Pausenmenü');
      const ursprung = new URL(page.url()).origin;
      const abbild = await menuespeicherung(page, async daten => {
        await mkdir(ordner, { recursive: true });
        const tmp = join(ordner, randomUUID() + '.tmp');
        const kopie = { ursprung, seed, ort: welt.karte, zeit: new Date().toISOString(),
          sha256: hash(daten), browserzustand: daten };
        await writeFile(tmp, JSON.stringify(kopie) + '\n');
        await rename(tmp, join(ordner, 'letzter-spielstand.json'));
      });
      letzteSpeicherung = Date.now();
      letzteGefahr = gefahr;
      anker = gefahr ? { abbild, zeit: letzteSpeicherung, ort: welt.karte } : null;
      return true;
    },
    async nachKampf(name, id) {
      const kandidat = vorKampf;
      vorKampf = null; anker = null; kontakt = ''; antworten = [];
      if (!kandidat || kandidat.fund.bild.name !== name || !id || await this.hat(id)) return;
      await schreibeStand(ordner, id, kandidat.abbild, kandidat.fund);
      aktion('Vorherigen Weltstand für ' + name + ' archiviert (' + id + ').');
    },
  };
}

async function ladeFund(ordner, id) {
  const verzeichnisName = verzeichnis(ordner, id);
  const fund = JSON.parse(await readFile(join(verzeichnisName, 'fund.json'), 'utf8'));
  if (fund.id !== id || !/^[a-f0-9]{64}$/.test(fund.sha256) || fund.datei !== fund.sha256 + '.json') {
    throw new Error('Die Metadaten zum Spielstand vor dem Kampf sind beschädigt.');
  }
  const daten = await readFile(join(verzeichnisName, fund.datei)).catch(e => {
    if (e.code === 'ENOENT') throw new Error('Das verzeichnete Speicherabbild fehlt.');
    throw e;
  });
  if (hash(daten) !== fund.sha256) throw new Error('Die Prüfsumme des gesicherten Spielstands stimmt nicht.');
  return { fund, daten };
}

// Der Preview-Server kann beim nächsten Aufruf einen anderen lokalen Port belegen.
// Nur den Ursprung des Testbrowsers zuordnen. Alle gespeicherten Werte bleiben bytegleich.
function kontextOptionen(daten, alterUrsprung, url) {
  const origin = new URL(url).origin;
  const lokal = u => ['localhost', '127.0.0.1', '[::1]'].includes(new URL(u).hostname);
  if (!lokal(origin) || !lokal(alterUrsprung)) throw new Error('Bossproben brauchen einen lokalen Spielserver.');
  const speicher = JSON.parse(daten.toString('utf8')).origins.find(o => o.origin === alterUrsprung);
  if (!speicher) throw new Error('Der gesicherte Browserkontext enthält den lokalen Ursprung nicht.');
  return { viewport: { width: 1280, height: 720 },
    storageState: { cookies: [], origins: [{ ...speicher, origin }] } };
}

const ohneTaste = s => s.replace(/^E\s+(?:A\s+)?/u, '').trim();
const ohneNummer = s => s.replace(/^\d+\s+/, '').trim();
class WiederholungBlockiert extends Error {}
async function begegnungWiederfinden(page, fund, aktion) {
  const nav = new Navigation(page, { aktion });
  const ui = neuerFensterSpieler(fund.seed);
  let naechsteAntwort = 0, welt;
  const bis = Date.now() + 180000;
  for (let schritt = 0; schritt < 100 && Date.now() < bis; schritt++) {
    await page.locator('.ladebild:visible, #boot:visible').first().waitFor({ state: 'hidden', timeout: 180000 });
    const s = await liesFenster(page);
    if (s.art === 'laden') { await page.waitForTimeout(200); continue; }
    if (s.art === 'kampf') {
      const start = await kampfStartbild(page);
      if (!start) continue;
      if (start.name !== fund.bild.name) throw new WiederholungBlockiert(`Anderer Gegner: ${start.name} (erwartet: ${fund.bild.name}).`);
      for (const feld of ['nameMitLeben', 'spielerLeben', 'nervenPixel']) {
        if (start[feld] !== fund.bild[feld]) throw new WiederholungBlockiert(`Abweichender Kampfstart bei ${feld}: ${start[feld]}, ursprünglich ${fund.bild[feld]}.`);
      }
      return schritt + 1;
    }
    if (s.art === 'dialog') {
      const erwartet = fund.antworten[naechsteAntwort];
      const knopf = s.knoepfe.find(b => b.wahl && !b.gesperrt && ohneNummer(b.text) === erwartet && /^[1-9]$/.test(b.taste));
      if (knopf) {
        aktion('Schon beobachtete Antwort: ' + erwartet);
        await taste(page, knopf.taste);
        naechsteAntwort++;
        continue;
      }
    }
    if (s.art === 'welt') {
      welt = await nav.sicht();
      if (welt) {
        if (fund.kontakt && ohneTaste(s.prompt) === fund.kontakt) await taste(page, 'e');
        else await nav.schritt(fund.kontakt && welt.karte === fund.welt?.ort ? fund.kontakt : s.ziel || fund.welt?.ziel || '', welt);
      }
    } else await ui.schritt(page, s);
    await page.waitForTimeout(140);
  }
  throw new WiederholungBlockiert('Der dokumentierte Kampfeinstieg ließ sich vom gespeicherten Weltstand nicht wiederholen.');
}

export async function spieleBossproben({ browser, url, ordner, id, n, profil = 'normal', seed = 1, aktion = () => {}, beobachter = () => {} }) {
  if (!Number.isSafeInteger(n) || n < 1) throw new Error('Anzahl der Einzelproben muss positiv sein.');
  // Vor dem ersten Dateizugriff die Kennung prüfen.
  verzeichnis(ordner, id);
  const ausgabe = join(ordner, 'bossproben', id);
  await mkdir(ausgabe, { recursive: true });
  // Ein kürzerer Folgelauf soll keine alten Siegesbilder ins neue CI-Artefakt übernehmen.
  for (const eintrag of await readdir(ausgabe, { withFileTypes: true })) {
    if (eintrag.isFile() && /^(?:01-kampfbeginn|ende-[1-9]\d*|wiederholung-blockiert)\.png$/.test(eintrag.name)) {
      await unlink(join(ausgabe, eintrag.name));
    }
  }
  const bericht = { id, profil, seed, n, versuche: 0, schritte: 0, kaempfe: [], fotos: [], fehler: [], ergebnis: 'Messreihe abgeschlossen' };
  const kaempfer = erstelleKampfspieler({ profil, seed, aktion });
  let quelle;
  try { quelle = await ladeFund(ordner, id); }
  catch (e) {
    bericht.ergebnis = e.code === 'ENOENT' ? 'Spielstand vor dem Kampf fehlt' : 'Absturz';
    bericht.fehler.push(e.code === 'ENOENT' ? 'Kein regulär erspielter Vorboss-Stand für ' + id : e.message);
  }
  async function foto(page, datei, bildtext, versuch) {
    await page.screenshot({ path: join(ausgabe, datei), timeout: 60000 });
    bericht.fotos.push({ datei, bildtext, schritt: versuch });
  }
  for (let i = 1; quelle && i <= n; i++) {
    let kontext, page;
    try {
      kontext = await browser.newContext(kontextOptionen(quelle.daten, quelle.fund.ursprung, url));
      page = await kontext.newPage();
      beobachter(page);
      await page.goto(url);
      await fortsetzen(page);
      bericht.schritte += await begegnungWiederfinden(page, quelle.fund, aktion);
      if (i === 1) await foto(page, '01-kampfbeginn.png', 'Ursprüngliche Gegner-, Lebens- und Nervenanzeige bestätigt', i);
      // Jeder Durchgang lädt denselben unveränderten Stand. Niederlagen zählen und stoppen die Reihe nicht.
      await kaempfer.spieleSchritt(page);
      if (kaempfer.stau || kaempfer.letzteId !== id || !kaempfer.letzterAusgang) {
        throw new WiederholungBlockiert(kaempfer.stau ?? 'Begegnung oder Abschluss konnte nicht bestätigt werden.');
      }
      bericht.versuche++;
      bericht.kaempfe = kaempfer.bericht();
      bericht.nachlese = await nachlese(page);
      if (i === 1 || i === n) await foto(page, `ende-${i}.png`, `Versuch ${i} · ${kaempfer.letzterAusgang}`, i);
    } catch (e) {
      bericht.ergebnis = e instanceof WiederholungBlockiert ? 'Wiederholung blockiert' : 'Absturz';
      bericht.fehler.push(`Versuch ${i}: ${e.message}`);
      if (page && !page.isClosed()) await foto(page, 'wiederholung-blockiert.png', e.message, i).catch(() => {});
      break;
    } finally { await kontext?.close(); }
  }
  if (quelle) {
    bericht.spielstandSha256 = quelle.fund.sha256;
    bericht.quelle = quelle.fund.quelle;
    bericht.ausgangslage = quelle.fund.bild;
  }
  await writeFile(join(ausgabe, 'messreihe.json'), JSON.stringify(bericht, null, 2) + '\n');
  return bericht;
}
