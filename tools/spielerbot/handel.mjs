import { setTimeout as warte } from 'node:timers/promises';
import { istAbschied, neueStadtkarte, waehleKnopf } from './fenster.mjs';

function vorratsart(z) {
  if (/^Ruhetee$/iu.test(z.name)) return 'Ruhetee';
  if (/heiltrank|heiltonikum/iu.test(z.name)
    || /tonikum|heiltrunk/iu.test(z.name) && /heil|leben|lebenspunkte/iu.test(z.beschreibung)) return 'Heiltrank';
  return null;
}
const haendler = /händl|handel|apothek|kräuterfrau|pfandleih|waffenschmied|kaufmann|kauffrau|waffenladen|krämer|verkäufer/iu;
const markt = /markt|apotheke|warenhaus|basar|handelsplatz/iu;
// „Eine verlorene Formel erneut kaufen“ ist ein einzelner Auftrag.
const ladenOeffnen = /\b(?:handeln|einkaufen)\b|^\d*\s*kaufen[.!…]?$|(?:waren|sortiment|angebot).*(?:zeig|verkauf|anschau|hast|ansehen)|was verkaufst|(?:zeig|kauf|verkauf|an(?:sehen|schauen)).*(?:ware|angebot|sortiment)|zum laden/i;
const suchschritte = 45;
// Ein Name im Wegweiser kann auch nur ein Gespräch ankündigen.
const boss = /\b(kapitelboss|gebietsboss|boss|bosskampf|endgegner|endkampf|finale|duell|oberhaupt)\b|herausfordern|^(?!.*\bFragen?\b).+ stellen\b/iu;
const kurz = s => s.replace(/\s+/gu, ' ').trim();

async function taste(page, key) {
  await page.keyboard.down(key);
  try { await warte(45); } finally { await page.keyboard.up(key); }
  await warte(110);
}

// Pro Seite nur den Ausschnitt der scrollbaren Warenliste lesen. Der
// Preis trägt dieselbe Ziffer, die ein Spieler über die Tastatur eingibt.
function auslage(umgebung = globalThis) {
  const { document, innerHeight, innerWidth } = umgebung;
  const panel = document.querySelector('#ui .layer > .panel');
  if (!panel?.checkVisibility()) return null;
  const liste = panel.querySelector('.shoplist, ul.items');
  if (!liste || !liste.checkVisibility()) return null;
  // Die Liste kann selbst in einem weiteren Scrollfenster liegen.
  // Nur vollständig freiliegende Beschriftungen ablesen.
  let links = 0, oben = 0, rechts = innerWidth, unten = innerHeight, rollen;
  for (let p = liste; p; p = p.parentElement) {
    const stil = umgebung.getComputedStyle(p), r = p.getBoundingClientRect();
    if (p === liste || /auto|scroll|hidden|clip/.test(stil.overflowY)) {
      oben = Math.max(oben, r.top); unten = Math.min(unten, r.bottom);
    }
    if (p === liste || /auto|scroll|hidden|clip/.test(stil.overflowX)) {
      links = Math.max(links, r.left); rechts = Math.min(rechts, r.right);
    }
    if (/auto|scroll/.test(stil.overflowY) && p.scrollHeight > p.clientHeight) rollen ??= p;
  }
  rollen ??= liste;
  const imBild = r => r.left >= links - 1 && r.right <= rechts + 1 && r.top >= oben - 1 && r.bottom <= unten + 1
    && r.right > r.left && r.bottom > r.top;
  const sichtbar = el => el?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && imBild(el.getBoundingClientRect());
  const zeilen = [];
  for (const li of liste.querySelectorAll('li.item')) {
    const kopf = li.querySelector('strong');
    if (!sichtbar(kopf)) continue;
    const name = kopf.innerText.trim();
    const knopf = [...li.querySelectorAll('button')].find(k => sichtbar(k) && (k.matches('.pricetag') || k.innerText.trim() === 'Ausrüsten'));
    let bestand = 1;
    if (liste.matches('.shoplist')) {
      const schilder = [...li.querySelectorAll('span.muted')];
      const schild = schilder.find(t => sichtbar(t) && /^\(hast\s/.test(t.innerText));
      bestand = schild ? Number(schild.innerText.match(/\d+/)?.[0]) : schilder.every(sichtbar) ? 0 : null;
    } else if (kopf.nextSibling?.nodeType === Node.TEXT_NODE) {
      const zahl = document.createRange();
      zahl.selectNodeContents(kopf.nextSibling);
      const r = zahl.getBoundingClientRect();
      if (r.width) bestand = imBild(r) ? Number(zahl.toString().match(/×\s*(\d+)/)?.[1] ?? 1) : null;
    }
    const desc = li.querySelector('.desc');
    const besser = [...li.querySelectorAll('.vergleich .cmp.gut')].find(z => sichtbar(z) && /^Angriff\s/i.test(z.innerText.trim()));
    const waffenwert = [...li.querySelectorAll('.offerinfo .note')].some(z => sichtbar(z) && /^Angriff\s+\d+/i.test(z.innerText.trim()));
    const nachteil = [...li.querySelectorAll('.vergleich .cmp.schlecht')].some(sichtbar);
    const angriff = waffenwert && !nachteil && besser?.innerText.match(/Angriff\s+(\d+)\s*\(\s*vorher\s+(\d+)\s*\)/i);
    const preis = knopf?.innerText.match(/(\d+)\s*Sch\./i);
    zeilen.push({
      name, bestand, beschreibung: sichtbar(desc) ? desc.innerText.trim() : '', preis: preis ? Number(preis[1]) : null,
      kraft: angriff && Number(angriff[1]) > Number(angriff[2]) ? Number(angriff[1]) : 0,
      taste: knopf?.querySelector('.key')?.innerText.trim(), knopf: knopf?.innerText,
      aktiv: !!knopf && !knopf.disabled, fokus: !!knopf && (knopf.matches('.pad-sel') || document.activeElement === knopf),
      ausgeruestet: [...li.querySelectorAll('span')].some(t => sichtbar(t) && /ausgerüstet/iu.test(t.innerText)),
    });
  }
  return {
    laden: liste.matches('.shoplist'), verkauf: panel.querySelector('.tabs .sel')?.innerText.trim() === 'Verkaufen',
    titel: panel.querySelector('h3')?.innerText.trim(), geld: Number(panel.querySelector('.purse')?.innerText.match(/(\d+)\s+Schilling/u)?.[1] ?? 0),
    feedback: panel.querySelector('.feedback')?.innerText.trim(), zeilen,
    oben: rollen.scrollTop <= 1, unten: rollen.scrollTop + rollen.clientHeight >= rollen.scrollHeight - 2,
  };
}

const ausschnitt = s => JSON.stringify(s.zeilen.map(z => [z.name, z.preis]));

async function blaettere(page, s, oben) {
  const zuvor = ausschnitt(s);
  await taste(page, oben ? 'PageUp' : 'PageDown');
  let neu = await page.evaluate(auslage);
  // Bei einem Laden mit Reitern bleibt Bild↓ mitunter auf „Kaufen“.
  // Mit dem Fokus über die sichtbaren Zeilen gehen, bis sich der
  // Ausschnitt ändert. Bei ausbleibender Bewegung nicht weiterblättern.
  for (let i = 0; i < s.zeilen.length + 2 && neu?.laden && !neu[oben ? 'oben' : 'unten'] &&
       ausschnitt(neu) === zuvor; i++) {
    await taste(page, oben ? 'ArrowUp' : 'ArrowDown');
    neu = await page.evaluate(auslage);
  }
  return neu;
}

async function suche(page, pruefe) {
  // Das Spiel setzt die Scrolldistanz für Bild↑/Bild↓ selbst.
  let s = await page.evaluate(auslage);
  if (!s) return null;
  for (let i = 0; !s.oben && i < 30; i++) {
    const zuvor = ausschnitt(s);
    s = await blaettere(page, s, true);
    if (!s) return null;
    if (s.laden && ausschnitt(s) === zuvor) break;
  }
  const bekannt = new Set();
  for (let i = 0; i < 40; i++) {
    const treffer = s.zeilen.find(pruefe);
    if (treffer) return treffer;
    const bild = ausschnitt(s);
    if (s.unten || bekannt.has(bild)) return null;
    bekannt.add(bild);
    s = await blaettere(page, s, false);
    if (!s) return null;
  }
  return null;
}

async function auswaehlen(page, ziel) {
  if (ziel.taste && /^[1-9]$/.test(ziel.taste)) { await taste(page, ziel.taste); return true; }
  for (let i = 0; i < 100; i++) {
    const s = await page.evaluate(auslage);
    if (!s) break;
    if (s.zeilen.some(z => z.name === ziel.name && z.aktiv && z.fokus)) {
      await taste(page, 'Enter');
      return true;
    }
    await taste(page, 'ArrowDown');
  }
  return false;
}

async function einkaufen(page, bericht, vorhaben) {
  let s = await page.evaluate(auslage);
  if (s.verkauf) { await taste(page, 'v'); s = await page.evaluate(auslage); }
  if (!s?.laden || s.verkauf) return {};
  const titel = s.titel;
  let waffe = null;
  // Jede Transaktion wird an Geldstand und sichtbarer Warenzeile nachgeprüft.
  for (let i = 0; i < 21; i++) {
    let ziel = null;
    if (vorhaben) ziel = await suche(page, z => {
      const art = vorratsart(z);
      return art && z.aktiv && z.preis > 0 && z.preis <= s.geld && Number.isInteger(z.bestand)
        && Math.max(z.bestand, vorhaben.bestand[art] ?? 0) < 10;
    });
    const versorgt = !vorhaben || Object.values(vorhaben.bestand).every(n => n >= 10);
    if (!ziel && !waffe && versorgt) ziel = await suche(page, z => z.aktiv && z.preis > 0 && z.preis <= s.geld && z.kraft > 0 && z.bestand === 0);
    if (!ziel || !await auswaehlen(page, ziel)) break;
    const neu = await page.evaluate(auslage);
    if (!neu?.laden || s.geld - neu.geld !== ziel.preis) break;
    bericht.kaeufe.push({ haendler: titel, ware: ziel.name, schilling: ziel.preis, vorher: ziel.bestand,
      rueckmeldung: neu.feedback, restgeld: neu.geld });
    const art = vorratsart(ziel);
    if (vorhaben && art) vorhaben.bestand[art] = Math.max(vorhaben.bestand[art] ?? 0, ziel.bestand) + 1;
    if (ziel.kraft) waffe = ziel.name;
    s = neu;
  }
  const stand = {};
  for (const name of ['Heiltrank', 'Ruhetee']) {
    const ware = await suche(page, z => vorratsart(z) === name && Number.isInteger(z.bestand));
    if (ware) stand[name] = Math.max(vorhaben?.bestand[name] ?? 0, ware.bestand);
  }
  await taste(page, 'Escape');
  return { waffe, stand, titel, restgeld: s.geld };
}

export function neuerHandelsSpieler() {
  const bericht = { kaeufe: [], vorBossen: [] };
  const stadtkarte = neueStadtkarte();
  const laeden = new Map(), maerkte = new Set(), ausgaenge = new Map(), wege = new Map(), bedient = new Set(), vorbereitet = new Set();
  let ort = '', person = null, vorhaben = null, ausruesten = '', inventarOffen = false;
  const ortsname = text => kurz(text).split(/\s*·\s*Gefahr/i)[0].toLowerCase();
  // Die Kutsche nennt z. B. nur „Nachtmarkt“, das Ortsschild ergänzt
  // „unter der Krähenbrücke“. Die Wortgrenze trennt ähnliche Haltestellen.
  const besucht = new Map();
  const amMarkt = (laden, hier = ort) => laden?.markt && (ortsname(hier) === ortsname(laden.karte) ||
    ortsname(hier).startsWith(ortsname(laden.karte) + ' '));
  const punktname = p => p.prompt || p.name;
  // „Person“ ist die unbeschriftete Silhouette, kein gemeinsamer Name
  // für alle Anwesenden. An derselben Stelle kann später ein Name stehen.
  const befragt = new Set();
  const platz = p => [p.karte, Math.floor(p.x / 16), Math.floor(p.y / 16)].join('/');
  // Ohne konkreten Tipp nur am Halt nachfragen. Wo der Geld-Tipp
  // Heilmittel nennt, können auch die anderen sichtbaren Stände helfen.
  const empfohlen = new Set();
  const inReichweite = (p, halt) => Math.hypot(p.x - halt.x, p.y - halt.y) <= 5 * 16 ||
    [...empfohlen].some(karte => amMarkt({ karte, markt: true }));
  function marktMitAussicht(p) {
    const dort = [...besucht.keys()].find(o => amMarkt(p, o));
    return !dort || dort === ort || besucht.get(dort).some(k => !befragt.has(k));
  }
  const ladenKey = p => p.name === 'Person' ? platz(p) : p.karte + '/' + p.name;
  function merkeLaden(p) {
    if (!p?.karte || !p.name) return;
    const key = ladenKey(p);
    laeden.set(key, { ...laeden.get(key), ...p });
  }
  function anbieter() {
    // Einen unbekannten Laden ansehen. Für die nächste Fahrt zählt,
    // welche der fehlenden Vorräte wir dort schon einmal gesehen haben.
    return [...laeden.values()].filter(p => !vorhaben.versucht.has(ladenKey(p)) && (p.belegt || !befragt.has(platz(p)))
        && (!p.vorraete || p.vorraete.some(art => (vorhaben.bestand[art] ?? 0) < 10)))
      .sort((a, b) => Number(b.karte === ort) - Number(a.karte === ort) || Number(!!b.belegt) - Number(!!a.belegt))[0];
  }
  function beende(grund) {
    bericht.vorBossen.push({ wegweiser: vorhaben.ziel, einkaufsort: ort, grund, bestand: { ...vorhaben.bestand } });
    vorhaben = null;
  }
  function route(nach) {
    // Die Wege entstehen nur aus zuvor tatsächlich durchquerten Türen.
    const wartend = [{ von: ort, erster: null }], gesehen = new Set([ort]);
    while (wartend.length) {
      const { von, erster } = wartend.shift();
      if (von === nach) return erster;
      if (ausgaenge.has(von) && von !== ort) return erster;
      for (const [ziel, p] of wege.get(von) ?? []) if (!gesehen.has(ziel)) {
        gesehen.add(ziel);
        wartend.push({ von: ziel, erster: erster ?? p });
      }
    }
    return ausgaenge.get(ort);
  }
  return {
    bericht,
    async schritt(page, s, welt, nav, ziel) {
      if (s.art !== 'karte') stadtkarte.schliessen();
      const tipp = s.art === 'text' && s.text?.match(/\bkaufst du Heilmittel\b[^.!?]*?auf dem (\p{L}+markt)\b/iu);
      if (tipp) {
        empfohlen.add(tipp[1]);
        maerkte.add(tipp[1]);
      }
      const kontakt = nav.letzterKontakt;
      if (welt) {
        if (ort && ort !== welt.karte && kontakt?.karte === ort && kontakt.art === 'door') {
          if (!wege.has(ort)) wege.set(ort, new Map());
          wege.get(ort).set(welt.karte, kontakt);
        }
        ort = welt.karte;
        if (!besucht.has(ort)) besucht.set(ort, []);
        for (const p of welt.ziele) {
          if (p.art === 'travel' || /stadtkarte/i.test(p.prompt)) {
            ausgaenge.set(ort, { ...p, karte: ort });
            besucht.set(ort, welt.ziele.filter(z => z.art === 'npc' && inReichweite(z, p))
              .map(z => platz({ ...z, karte: ort })));
          }
          // Auch ein Kessel oder eine Drehorgel kann aus der Ferne wie
          // eine Figur aussehen. Das Schild vor Ort korrigiert den Eindruck.
          // Zwischen zwei Ständen kann E weiter denselben Namen tragen.
          // Das Gespräch dieses Einkaufs dann nicht noch einmal beginnen.
          const schonBefragt = p.art === 'npc' && p.name !== 'Person' &&
            vorhaben?.versucht.has(ladenKey({ ...p, karte: ort }));
          if (p.prompt && (schonBefragt || (p.art === 'objekt' && !ladenOeffnen.test(p.prompt)))) {
            const stelle = platz({ ...p, karte: ort });
            befragt.add(stelle);
            if (vorhaben?.laden?.name === 'Person' && platz(vorhaben.laden) === stelle) vorhaben.laden = null;
          }
          if ((p.art === 'npc' && haendler.test(p.beschriftung || p.name)) || ladenOeffnen.test(p.prompt)) {
            const laden = { ...p, karte: ort };
            if (!laeden.has(ladenKey(laden))) merkeLaden(laden);
          }
        }
      }
      if (s.art === 'dialog' && kontakt?.karte === ort) {
        person = { ...kontakt, name: s.name || kontakt.name };
        if (kontakt.art === 'npc') befragt.add(platz(kontakt));
        const angebot = s.knoepfe.find(b => b.wahl && !b.gesperrt && ladenOeffnen.test(b.text));
        // Ein Beruf wie „Blumenverkäuferin“ steht auch bei Zeugen.
        // Nach einem Gespräch zählt ein tatsächlich angebotenes Sortiment.
        if (angebot) merkeLaden({ ...person, belegt: true });
        const geprueft = (vorhaben?.versucht ?? bedient).has(ladenKey(person));
        if (angebot && !geprueft && /^[1-9]$/.test(angebot.taste)) {
          bedient.add(ladenKey(person));
          await taste(page, angebot.taste);
          return 'Waren ansehen bei ' + person.name;
        }
        // Zwischen zwei Silhouetten kann E dieselbe Händlerin ansprechen.
        // Wenn ihr Sortiment bekannt ist, gilt auch dieser Anlauf als versucht.
        const amStand = vorhaben?.laden?.karte === ort && (vorhaben.laden.name === person.name ||
          Math.hypot(person.x - vorhaben.laden.x, person.y - vorhaben.laden.y) < 20);
        if (amStand && (!angebot || geprueft)) {
          vorhaben.versucht.add(ladenKey(person));
          vorhaben.versucht.add(ladenKey(vorhaben.laden)); vorhaben.laden = null;
        }
        // Auf der Suche nach Vorräten keine anderen Aufträge oder
        // Übungskämpfe beginnen. Außerhalb des Einkaufs weiter zuhören.
        if ((amStand && !angebot) || (angebot && geprueft && vorhaben)) {
          const ende = s.knoepfe.find(b => b.wahl && !b.gesperrt && (istAbschied(b.text) ||
            /^\d*\s*(?:nein,? danke|ein andermal)[.!]?$/iu.test(b.text)));
          if (ende && await waehleKnopf(page, ende)) return (angebot ? 'Nach dem Einkauf' : 'Ohne Warenangebot') + ' verabschieden bei ' + person.name;
        }
      }
      if ((s.art === 'handel' || s.art === 'buch') && (await page.evaluate(auslage))?.laden) {
        const kauf = await einkaufen(page, bericht, vorhaben);
        ausruesten ||= kauf.waffe ?? '';
        if (person?.karte === ort && kauf.stand) {
          merkeLaden({ ...person, belegt: true, vorraete: Object.keys(kauf.stand) });
          bedient.add(ladenKey(person));
        }
        if (vorhaben) {
          if (vorhaben.laden) vorhaben.versucht.add(ladenKey(vorhaben.laden));
          if (person) vorhaben.versucht.add(ladenKey(person));
          Object.assign(vorhaben.bestand, kauf.stand);
          // Nach dem Auffüllen der Heiltränke oder der Prüfung beider
          // Waren nur noch konkrete Anbieter aufsuchen. Ob Tee fehlt
          // oder seine Menge unbekannt ist, steht weiterhin im Bericht.
          if (kauf.stand?.Heiltrank >= 10 || (Number.isInteger(kauf.stand?.Heiltrank) &&
              Number.isInteger(kauf.stand.Ruhetee))) vorhaben.nurBekannte = true;
          vorhaben.laden = null;
          if (kauf.restgeld <= 0) vorhaben.grund = 'Alle verfügbaren Schilling ausgegeben.';
          if (['Heiltrank','Ruhetee'].every(n => vorhaben.bestand[n] >= 10)) vorhaben.grund = 'Mindestens zehn Heiltränke und zehn Ruhetee bestätigt.';
          if (vorhaben.grund) vorhaben.rueckweg = true;
        }
        return 'Waren und Kasse geprüft bei ' + (kauf.titel ?? ort);
      }
      if (ausruesten && welt && !inventarOffen) {
        inventarOffen = true;
        await taste(page, 'i');
        return 'Inventar für ' + ausruesten + ' öffnen';
      }
      if (ausruesten && inventarOffen && s.art === 'buch') {
        const name = ausruesten;
        const passend = z => z.name === name && (z.ausgeruestet || z.knopf?.trim() === 'Ausrüsten');
        let waffe = await suche(page, passend);
        if (!waffe) {
          const reiter = s.knoepfe.find(b => b.kategorie && !b.gesperrt && /waffen|^alle\b/i.test(b.text));
          if (reiter && await waehleKnopf(page, reiter)) waffe = await suche(page, passend);
        }
        if (waffe?.aktiv && !waffe.ausgeruestet) await auswaehlen(page, waffe);
        const belegt = await suche(page, z => z.name === name && z.ausgeruestet);
        await taste(page, 'Escape');
        const eintrag = bericht.kaeufe.findLast(k => k.ware === name);
        if (eintrag) eintrag.ausgeruestet = !!belegt;
        ausruesten = ''; inventarOffen = false;
        return name + (belegt ? ' ausgerüstet' : ' im Inventar nicht als ausgerüstet bestätigt');
      }
      if (s.art === 'karte') {
        if (kontakt?.karte === ort) ausgaenge.set(ort, kontakt);
        for (const b of s.knoepfe.filter(b => b.reiseziel && !b.gesperrt && markt.test(b.text))) {
          maerkte.add(kurz(b.text).replace(/^\d+\s*/, '').replace(/\s+(?:Ziel|hier)\b.*/iu, ''));
        }
      }
      // Bei der Ankunft ersetzt „hier“ die Wegbeschreibung. Die Vorräte
      // wurden für dieselbe Begegnung schon vor der Fahrt geprüft.
      const begegnung = kurz(ziel.split('·')[0]);
      if (!vorhaben && welt && boss.test(begegnung) && !vorbereitet.has(begegnung)) {
        vorbereitet.add(begegnung);
        vorhaben = { ziel, zurueck: ort, schritte: 0, amMarkt: 0, bestand: { Heiltrank: null, Ruhetee: null }, versucht: new Set(),
          rueckweg: false, mittellos: welt.geld === 0 };
        await taste(page, 'i');
        vorhaben.inventar = true;
        return 'Vor dem Boss die Vorräte im Inventar zählen';
      }
      if (!vorhaben) return null;
      if (vorhaben.inventar && s.art === 'buch') {
        const alle = s.knoepfe.find(b => b.kategorie && !b.gesperrt && /^alle\b/i.test(b.text));
        // Bei ausgeklappter Übersicht liegen die Kategorien unter dem
        // sichtbaren Ausschnitt. Erst nach dem Zuklappen erneut lesen.
        if (!alle && !vorhaben.zugeklappt) {
          const klappe = s.knoepfe.find(b => !b.gesperrt && /^Zuklappen\b/i.test(b.text));
          if (klappe && await waehleKnopf(page, klappe, 'ArrowDown')) {
            vorhaben.zugeklappt = true;
            return 'Übersicht im Inventar zuklappen, um die Vorräte zu sehen';
          }
        }
        const mittel = s.knoepfe.find(b => b.kategorie && !b.gesperrt && /Tränke.*Heilmittel/iu.test(b.text));
        if (mittel && !mittel.aktiv && !vorhaben.filterVersucht) {
          vorhaben.filterVersucht = true;
          if (await waehleKnopf(page, mittel, 'ArrowDown')) return 'Im Inventar Tränke und Heilmittel auswählen';
        }
        const kategorie = mittel?.aktiv ? mittel : alle;
        if (kategorie?.aktiv || (kategorie && await waehleKnopf(page, kategorie))) {
          const stapel = new Map(), gesehen = new Set();
          const anzahl = kategorie.text.match(/(\d+)\s*$/)?.[1];
          await suche(page, z => {
            gesehen.add(z.name);
            const art = vorratsart(z);
            if (art) stapel.set(z.name, { art, n: z.bestand });
            return false;
          });
          // Auch am Listenende kann eine Zeile beim Scrollen verdeckt
          // gewesen sein. Mit der angezeigten Zahl der Einträge abgleichen.
          const komplett = anzahl ? gesehen.size === Number(anzahl) : (await page.evaluate(auslage))?.unten;
          if (komplett && [...stapel.values()].every(e => Number.isInteger(e.n))) {
            for (const art of ['Heiltrank','Ruhetee']) vorhaben.bestand[art] = [...stapel.values()]
              .filter(e => e.art === art).reduce((summe, e) => summe + e.n, 0);
          }
        }
        vorhaben.inventar = false;
        const voll = Object.values(vorhaben.bestand).every(n => n >= 10);
        vorhaben.rueckweg = voll || vorhaben.mittellos;
        if (voll) vorhaben.grund = 'Beide Vorräte waren schon im Inventar vollständig.';
        else if (vorhaben.mittellos) vorhaben.grund = 'Das HUD zeigt null Schilling für den Einkauf.';
        await taste(page, 'Escape');
        return Object.values(vorhaben.bestand).every(Number.isInteger)
          ? 'Inventar geprüft, Vorräte im Einkaufsbericht vermerkt'
          : 'Vorräte nicht vollständig lesbar, unbekannte Mengen offenlassen';
      }
      if (!vorhaben.laden && !vorhaben.rueckweg) {
        // Vor Ort Leute fragen und neue Märkte erkunden. Für eine Rückfahrt
        // braucht es einen Anhaltspunkt für einen Laden, nicht nur „Markt“
        // im Ortsnamen oder die Aufschrift „Laternenöl-Händler“.
        vorhaben.laden = anbieter();
        if (!vorhaben.laden && !vorhaben.nurBekannte) {
          vorhaben.laden = [...maerkte].map(karte => ({ name: 'Markt', karte, markt: true }))
            .find(p => !vorhaben.versucht.has(ladenKey(p)) && marktMitAussicht(p));
        }
      }
      if (amMarkt(vorhaben.laden) && welt) {
        const abstand = p => Math.hypot(p.x - welt.fuss.x, p.y - welt.fuss.y);
        const halt = ausgaenge.get(ort);
        const kandidat = welt.ziele.filter(p => p.art === 'npc' && (!halt || ort === vorhaben.zurueck || inReichweite(p, halt)) &&
            !befragt.has(platz({ ...p, karte: ort })) &&
            !vorhaben.versucht.has(ladenKey({ ...p, karte: ort })))
          .sort((a, b) => Number(!!b.prompt) - Number(!!a.prompt) || abstand(a) - abstand(b))[0];
        if (kandidat) vorhaben.laden = { ...kandidat, karte: ort };
        else { vorhaben.versucht.add(ladenKey(vorhaben.laden)); vorhaben.laden = null; }
      }
      // Für eine unbekannte Person höchstens den halben Suchweg am Markt
      // verbrauchen. Einen schon erreichten Stand noch ansprechen.
      if (welt && vorhaben.laden?.name === 'Person' && vorhaben.laden.karte === ort &&
          !welt.prompt && vorhaben.amMarkt >= Math.floor(suchschritte / 2)) {
        vorhaben.grund = 'Suche nach weiteren Ständen beendet, um den Rückweg anzutreten.';
        vorhaben.laden = null;
      }
      if (!vorhaben.laden) vorhaben.rueckweg = true;
      // Wenn der Wegweiser am Markt direkt zum Gegner führt, erübrigt
      // sich die zusätzliche Kutschfahrt zurück zum Auftraggeber.
      const weiter = welt && s.ziel?.split('·')[0].trim() === vorhaben.ziel.split('·')[0].trim()
        && /\s·\s(?!hier\b|…)/iu.test(s.ziel);
      if (vorhaben.rueckweg && (ort === vorhaben.zurueck || weiter)) {
        beende(vorhaben.grund ?? (vorhaben.versucht.size ? 'Bei den geprüften Angeboten blieben Vorräte offen.'
          : 'Vor dem Kampf war noch kein erreichbarer Händler bekannt.'));
        return null;
      }
      const nach = vorhaben.rueckweg ? vorhaben.zurueck : vorhaben.laden.karte;
      if (s.art === 'karte') {
        // Für einen wiedergefundenen Laden kennen wir den langen Ortsnamen.
        // Auf dem Plan und der Fahrtbestätigung steht der Name des Halts.
        const halte = [...maerkte].filter(karte => amMarkt({ karte, markt: true }, nach));
        const halt = halte.length === 1 ? halte[0] : nach;
        const fahrt = await stadtkarte.schritt(page, s, ziel, ortsname(halt), ort);
        if (fahrt) return fahrt;
        beende('Gewünschter Ort auf der geöffneten Stadtkarte nicht anwählbar: ' + nach);
        await taste(page, 'Escape');
        return 'Keine Einkaufsfahrt nach ' + nach;
      }
      if (!welt) return null;
      const p = ort === nach ? vorhaben.laden : route(nach);
      if (!p || ++vorhaben.schritte > suchschritte) {
        beende(p ? 'Händlerweg nach ' + suchschritte + ' Suchschritten aufgegeben.' : 'Kein beobachteter Weg zum Einkauf oder zurück.');
        return null;
      }
      if (ort === nach && !vorhaben.rueckweg) vorhaben.amMarkt++;
      const name = punktname(p);
      await nav.schritt(name, welt, { wegweiser: false, gemerkt: { name, art: p.art, x: p.x, y: p.y } });
      return true;
    },
  };
}
