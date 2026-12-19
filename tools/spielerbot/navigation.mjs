import { pruefeBild } from './durchlass.mjs';

const KACHEL = 16;
const kachel = n => Math.floor(n / KACHEL);
const mitte = n => n * KACHEL + KACHEL / 2;
const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const normalisiere = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss');
const VERDECKT = '#boot, .ladebild, #ui .panel';

// Das HUD blendet die Bedienhilfe aus, sobald Q an ist. Es bleibt
// dieselbe Aufgabe, auch für den Stillstand und bereits befragte Zeugen.
const kurzesHier = /^(?:h|hi|hie)?…$/iu;
export const aufgabe = ziel => ziel.replace(/^Geistsicht\s*\(Q\)\s*:\s*/iu, '')
  .replace(/\s*\(Geistsicht(?:,\s*Q?)?(?:\)(?:\s*…$)?|…$)/iu, '')
  .replace(/\s*·\s*(?:hier|(?:h|hi|hie)?…)$/iu, '');

// Diese Funktion läuft im Browser. Zielpositionen stammen nur von sichtbaren
// Zeichnungen oder vom gerade eingeblendeten E-Hinweis. Insbesondere gibt es
// Türen, die nur als Kachel gezeichnet sind: dort hilft der gemalte Wegweiser.
function beobachteWelt(verdeckt, { document, window } = globalThis) {
  if ([...document.querySelectorAll(verdeckt)].some(el =>
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true }))) return null;
  const szene = window.__nebel?.scene();
  const kamera = szene?.cameras?.main;
  if (!szene?.sys.isVisible() || !szene.sys.isActive() || !kamera?.worldView) return null;
  const bild = kamera.worldView;
  const sichtbar = teil => teil?.active && teil.visible && teil.alpha > 0.02
    && !(teil.cameraFilter & kamera.id) && bild.contains(teil.x, teil.y);
  const domText = sel => document.querySelector(sel)?.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    ? document.querySelector(sel).innerText.trim() : '';
  const hinweis = domText('.prompt:not(.prompt2):not(.hidden)');
  const prompt = hinweis.match(/^E\s*(?:A\s+)?(.+)/su)?.[1] ?? '';
  const qHinweis = /^Q\b/u.test(hinweis);
  const p = szene.player;
  if (!sichtbar(p)) return null;
  const fuss = { x: p.x, y: p.y - 5 };
  const ziele = [];
  // Nur die gezeichneten Teile auswerten. Ein Bild ohne Namensschild
  // bekommt erst im Vorbeigehen durch den eingeblendeten E-Hinweis einen Namen.
  for (const { parts } of szene.interactables ?? []) {
    const teile = (parts ?? []).filter(sichtbar);
    const figur = teile.find(t => t.type === 'Sprite') ?? teile.find(t => t.text);
    if (!figur) continue;
    const person = figur.displayHeight >= 28;
    const schild = teile.find(t => t.text)?.text;
    ziele.push({ x: figur.x, y: figur.y - (person ? 6 : 0), name: schild || (person ? 'Person' : 'Untersuchen'),
      art: person ? 'npc' : 'objekt', prompt: '' });
  }
  const zeichen = [szene.goalMark, szene.goalArrow].find(sichtbar);
  const marke = zeichen ? { x: zeichen.x, y: zeichen.y, rand: zeichen === szene.goalArrow } : null;
  const kasse = domText('.hud .money').match(/(\d+)\s+Schilling/u);
  return {
    karte: domText('.hud .place'), geld: kasse ? Number(kasse[1]) : null, position: { x: p.x, y: p.y },
    fuss, halb: { x: 5, y: 3 },
    blick: { links: bild.x, oben: bild.y, rechts: bild.right, unten: bild.bottom },
    geistsicht: !!szene.visionOverlay?.visible, ziele, prompt, qHinweis, marke,
  };
}

const ortsschluessel = (s, z) => [s.karte, kachel(z.x), kachel(z.y)].join('/');

function ordneHinweisZu(s, erkannt) {
  const { prompt, fuss, marke } = s;
  if (!prompt) return;
  const person = s.ziele.some(z => z.art === 'npc' && abstand(z, fuss) < 34);
  const name = prompt.match(/^Mit (.+?) sprechen/i)?.[1] ||
    (person && prompt.match(/^(?!.*\bFragen?\b)(.+?) (?:stellen|herausfordern)$/iu)?.[1]);
  const art = name ? 'npc' : /Stadtkarte/i.test(prompt) ? 'travel' : durchgang({ prompt }) ? 'door' : 'objekt';
  // Ein hängender Mantel ist so hoch wie eine Figur. Der E-Text
  // korrigiert die erste Einschätzung anhand der Silhouette.
  // Eine schon mit Namen erkannte Figur kann neben einem Gegenstand
  // stehen. Dessen E-Hinweis darf ihr den Namen nicht wieder nehmen.
  const unbekannt = z => z.name === 'Person' && erkannt.get(ortsschluessel(s, z))?.art !== 'npc';
  let ziel = s.ziele.filter(z => (z.art === art || art === 'objekt' && unbekannt(z)) &&
      abstand(z, fuss) < (name ? 34 : 24))
    .sort((a, b) => abstand(a, fuss) - abstand(b, fuss))[0];
  if (!ziel) {
    const punkt = marke && !marke.rand ? { x: marke.x, y: marke.y + (name ? 30 : 16) } : null;
    ziel = { ...(punkt && abstand(punkt, fuss) < 25 ? punkt : fuss), art };
    s.ziele.push(ziel);
  }
  ziel.prompt = prompt;
  ziel.name = name || prompt;
  ziel.art = art;
}

function raster(s) {
  // Unbekannte Felder im Blickfeld probieren. Hindernisse lernt der Bot
  // durch erfolglose Schritte, niemals aus der Kollisionskarte des Spiels.
  // Für ein wanderndes Blickfeld die Kachelkoordinaten als stabiles
  // Zahlenpaar speichern, damit die Sperren beim Schwenken gültig bleiben.
  const breite = s.fest?.[0].length ?? 2 ** 16;
  const anzahl = breite * (s.fest?.length ?? Math.ceil(s.blick.unten / KACHEL));
  const punkt = i => ({ x: mitte(i % breite), y: mitte(Math.floor(i / breite)) });
  const index = p => kachel(p.y) * breite + kachel(p.x);
  function frei(a, b) {
    const links = Math.min(a.x, b.x) - s.halb.x, rechts = Math.max(a.x, b.x) + s.halb.x;
    const oben = Math.min(a.y, b.y) - s.halb.y, unten = Math.max(a.y, b.y) + s.halb.y;
    for (let y = kachel(oben); y <= kachel(unten - 0.01); y++) {
      for (let x = kachel(links); x <= kachel(rechts - 0.01); x++) {
        if (s.fest ? s.fest[y]?.[x] !== '0' : mitte(x) < s.blick.links || mitte(x) >= s.blick.rechts ||
            mitte(y) < s.blick.oben || mitte(y) >= s.blick.unten) return false;
      }
    }
    return !s.hindernisse?.some(h => h.links < rechts && h.rechts > links && h.oben < unten && h.unten > oben);
  }
  // Sichtbare Figuren und Gegenstände möglichst umgehen. Ob man
  // wirklich daran hängen bleibt, zeigt erst der Gehversuch.
  return { breite, anzahl, punkt, index, frei, belegt: new Set(s.ziele.map(index)) };
}

// A* mit vier Laufrichtungen. Auch die Strecke zwischen zwei Kachelmitten
// muss für die gesamte Breite des Fußkörpers frei sein (Laternen, Figuren).
function wegfinden(g, fuss, ziel, radius, sperren) {
  const start = g.index(fuss);
  const offen = [start];
  const kosten = new Map([[start, 0]]);
  // Nach zwei gescheiterten Anläufen lohnt auch ein längerer
  // Rückweg durch einen bereits benutzten Gang.
  const unbekannt = sperren.size >= 2 ? 10 : 1.75;
  const vorgaenger = new Map();
  // Zwei Kollisionen nebeneinander deuten auf dieselbe Mauer hin.
  // Die vermutete Fortsetzung bleibt begehbar.
  const verlauf = new Set();
  for (const i of sperren) for (const d of [1, -1, g.breite, -g.breite]) {
    if (sperren.has(i - d)) verlauf.add(i + d);
  }
  const schaetzung = i => Math.max(0, abstand(g.punkt(i), ziel) - radius) / KACHEL;
  const rang = new Map([[start, schaetzung(start)]]);
  while (offen.length) {
    let b = 0;
    for (let j = 1; j < offen.length; j++) if (rang.get(offen[j]) < rang.get(offen[b])) b = j;
    const [i] = offen.splice(b, 1);
    const hier = g.punkt(i);
    if (!sperren.has(i) && abstand(hier, ziel) <= radius && g.frei(hier, hier)) {
      const weg = [i];
      while (weg[0] !== start) weg.unshift(vorgaenger.get(weg[0]));
      return weg;
    }
    for (const nach of [i - g.breite, i + g.breite, i - 1, i + 1]) {
      if (nach < 0 || nach >= g.anzahl || sperren.has(nach)) continue;
      const dort = g.punkt(nach);
      // Bei versperrter eigener Mitte zuerst vom Vorsprung wegtreten.
      if (i === start && sperren.has(start) && abstand(fuss, dort) > KACHEL) continue;
      if (abstand(hier, dort) > KACHEL || !g.frei(i === start ? fuss : hier, dort)) continue;
      // Auf freier Fläche lieber die Taste halten als im Zickzack mit
      // jedem Feld zwischen zwei Tasten wechseln.
      const wechsel = i !== start && i - vorgaenger.get(i) !== nach - i;
      // Auf dem Rückweg bekannte Gänge vorziehen. Ältere Kollisionen
      // bleiben ein Umweggrund, aber ein Durchgang kann wieder frei sein.
      const erfahrung = g.wege.get(nach);
      // Sichtbare Wandstücke nur als Umweg werten. Eine tatsächliche
      // Überquerung hat immer Vorrang vor der Vermutung aus dem Bild.
      const durchlass = g.durchlaesse?.get(kachel(dort.x));
      const wand = (durchlass !== undefined && durchlass !== kachel(dort.y) || g.rahmen?.has(nach)) && erfahrung !== 'frei';
      const umweg = (verlauf.has(nach) && erfahrung !== 'frei') || g.belegt.has(nach) || erfahrung === 'blockiert';
      const neu = kosten.get(i) + (erfahrung === 'frei' ? 1 : unbekannt)
        + (wechsel ? 0.25 : 0) + (umweg ? 3 * unbekannt : 0) + (wand ? 12 * unbekannt : 0);
      if (neu >= (kosten.get(nach) ?? Infinity)) continue;
      kosten.set(nach, neu);
      rang.set(nach, neu + schaetzung(nach));
      vorgaenger.set(nach, i);
      if (!offen.includes(nach)) offen.push(nach);
    }
  }
  return null;
}

const fuellwoerter = new Set('hier dort nach eine einer einem einen ueber unter mit bei auf der die das den dem und zum zur von aus durch untersuchen sprechen'.split(' '));
function treffer(text, name) {
  const woerter = normalisiere(text).match(/[a-z0-9]+/g) ?? [];
  const n = normalisiere(name);
  return woerter.filter(w => w.length >= 3 && !fuellwoerter.has(w) && n.includes(w)).length;
}

// Ein Türschild kann auch nur die Richtung nennen („Ins Theater“).
const durchgang = z => ['door', 'travel', 'nebel', 'ort3_exit'].includes(z.art)
  || /stadtkarte|verlassen|betreten|weiterreisen|durchgang|zurück (?:nach|in|zu|auf)|(?:hinab|hinauf|herab|ab|auf)steigen|(?:hinein|hinaus|weiter)gehen/iu.test(z.prompt)
  || /^(?:(?:hinaus|hinein|hinab|hinauf) )?(?:ins|in (?:den|die|das)|zum|zur|nach|aufs|auf (?:den|die|das)|an (?:den|die|das))\s+.+/iu.test(z.prompt)
    && !/(?:untersuchen|lesen|ansehen|suchen|schauen|sprechen)$/iu.test(z.prompt);

function zielpunkte(s, fernziel) {
  const ziele = s.ziele.map(z => ({ ...z }));
  const m = s.marke;
  if (!m) return ziele;
  if (m.rand) {
    ziele.push({ ...m, name: 'Richtung des sichtbaren Zielpfeils', art: 'richtung', markiert: true });
    return ziele;
  }
  // Das schwebende Zeichen sitzt über dem Gegenstand bzw. Kopf. Ist dort
  // noch kein Objekt erkennbar, erst nahe herangehen und den E-Hinweis lesen.
  const unterschied = z => Math.hypot(z.x - m.x, z.y - m.y - (z.art === 'npc' ? 30 : 16));
  // Ein Türhinweis bekommt nur eine geschätzte Position. Steht darunter
  // bei einem lokalen Ziel eine Figur, zählt zuerst deren sichtbarer Kopf.
  const darunter = ziele.filter(z => unterschied(z) < 10 && (!fernziel || durchgang(z)))
    .sort((a, b) => Number(durchgang(a)) - Number(durchgang(b)) || unterschied(a) - unterschied(b))[0];
  if (darunter) darunter.markiert = true;
  else ziele.push({ x: m.x, y: m.y + 16, name: 'Markierte Stelle', art: 'marke', markiert: true });
  return ziele;
}

function kennung(z) {
  // Gleich benannte Gegenstände unterscheiden. Figuren können umhergehen.
  return z.art === 'npc' && z.name !== 'Person' ? z.name : [z.art, kachel(z.x), kachel(z.y)].join('/');
}

// Ein früherer Ankunftsort kann hinter einem Fluss liegen. Nur wenn
// tatsächlich gegangene Abschnitte lückenlos bis zum Ziel reichen,
// können wir einen abweichenden Zwischenpfeil durch diesen Weg ersetzen.
function bekannterWeg(g, fuss, ziel, sperren) {
  const spur = { ...g, anzahl: Infinity, frei: (_, p) => g.wege.get(g.index(p)) === 'frei' };
  return wegfinden(spur, fuss, g.punkt(g.index(ziel)), 0, sperren);
}

// Am Bildrand weitergehen, wenn dort noch nie betrachtete Kacheln anschließen.
// So findet der Bot auch Figuren außerhalb seines ersten Kameraausschnitts.
function erkundungsziele(s, g, gesehen, umschauen) {
  const { links, rechts, oben, unten } = s.blick;
  // Sind an beiden Achsen Ränder zu sehen, passt das ganze Zimmer
  // ins Bild. Hinter dem Rahmen kann kein neuer Bildausschnitt folgen.
  // Stattdessen in den noch nicht betretenen Bereichen nach E suchen.
  if (links < 0 && oben < 0) {
    if (!umschauen) return [];
    const punkte = [];
    for (let y = mitte(2); y < unten + oben - KACHEL; y += 4 * KACHEL) {
      for (let x = mitte(2); x < rechts + links - KACHEL; x += 4 * KACHEL) {
        const i = g.index({ x, y });
        if (g.wege.has(i) || g.belegt.has(i) || abstand(s.fuss, { x, y }) < 12) continue;
        punkte.push({ x, y, name: 'Im Raum umsehen', art: 'erkunden' });
      }
    }
    return punkte;
  }
  const imBlick = p => p.x >= links && p.x < rechts && p.y >= oben && p.y < unten;
  const rand = [];
  for (let y = Math.max(0, kachel(oben)); y <= kachel(unten); y++) for (let x = Math.max(0, kachel(links)); x <= kachel(rechts); x++) {
    const i = y * g.breite + x;
    const p = g.punkt(i);
    if (!imBlick(p)) continue;
    gesehen.add(i);
    if (g.frei(p, p) && (links >= 0 && (p.x < links + KACHEL || p.x >= rechts - KACHEL) ||
      oben >= 0 && (p.y < oben + KACHEL || p.y >= unten - KACHEL))) rand.push(i);
  }
  return rand.filter(i => [i - 1, i + 1, i - g.breite, i + g.breite].some(j => {
    if (j < 0 || j >= g.anzahl || gesehen.has(j)) return false;
    const a = g.punkt(i), b = g.punkt(j);
    return abstand(a, b) === KACHEL && (!s.fest || g.frei(a, b));
  })).map(i => ({ ...g.punkt(i), name: 'Unbesichtigter Kartenrand', art: 'erkunden' }));
}

const warte = ms => new Promise(fertig => setTimeout(fertig, ms));
async function druecken(page, taste) {
  await page.keyboard.down(taste);
  try { await warte(75); } finally { await page.keyboard.up(taste); }
  await warte(140);
}

export class Navigation {
  constructor(page, { aktion = () => {}, blockiert = () => {}, nachTuer } = {}) {
    this.page = page;
    this.aktion = aktion;
    this.blockiert = blockiert;
    this.nachTuer = nachTuer;
    this.besuche = new Map();
    this.gespraeche = new Map();
    this.sperren = new Set();
    this.fehler = new Map();
    this.geprueft = new Set();
    this.gesehen = new Map();
    this.erkannt = new Map();
    this.personen = new Map();
    this.wege = new Map();
    this.durchlaesse = new Map();
    this.rahmen = new Map();
    this.eingaenge = new Map();
    this.offeneLupe = new Map();
    this.angesprochen = new Set();
  }

  async sicht() {
    const s = await this.page.evaluate(beobachteWelt, VERDECKT);
    if (!s) return null;
    ordneHinweisZu(s, this.erkannt);
    return s;
  }

  melde(text) { this.aktion(text); return text; }

  wiederhole() {
    this.neuerVersuch = this.letzterKontakt;
    return !!this.neuerVersuch;
  }

  neueNotiz() {
    // Ein frisch entdeckter Beleg kann eine zuvor gesperrte Frage öffnen.
    this.gespraeche.clear();
  }

  async gehe(s, ziel) {
    const dx = ziel.x - s.fuss.x, dy = ziel.y - s.fuss.y;
    const achse = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    const richtung = Math.sign(ziel[achse] - s.fuss[achse]);
    const taste = achse === 'x' ? (richtung > 0 ? 'd' : 'a') : (richtung > 0 ? 's' : 'w');
    let ort = s.fuss[achse];
    let mindestdauer = 25;
    const start = performance.now();
    do {
      // Vor der Ortsabfrage loslassen. Wenn Chromium unter Last erst nach
      // mehreren Bildern antwortet, läuft die Figur sonst über die Kurve.
      // Gemessen an den sichtbaren Fußpositionen auf langen Geraden:
      // etwa 72 Pixel pro Sekunde, dazu rund 1,5 Pixel bis zum Stillstand.
      const strecke = Math.abs(ziel[achse] - ort);
      // Bei drei Pixeln bis zur Kurve führten 50 ms teils schon sieben
      // Pixel weit. Erst länger drücken, wenn das Antippen nicht ankam.
      const zeit = Math.max(mindestdauer, Math.min(1150, (strecke - 1.5) * 1000 / 72));
      await this.page.keyboard.down(taste);
      try { await warte(zeit); } finally { await this.page.keyboard.up(taste); }
      await warte(40);
      const blick = await this.sicht();
      if (!blick || blick.karte !== s.karte || blick.prompt && blick.prompt !== s.prompt) return true;
      const vorher = ort;
      ort = blick.fuss[achse];
      // Im selben Zeitfenster nur bis zum geplanten Punkt nachsteuern.
      // Bei einer Kollision mit bereits zurückgelegtem Teilweg neu planen.
      if (richtung * (ziel[achse] - ort) <= 2.5) return true;
      if (Math.abs(ort - vorher) <= 1) {
        if (Math.abs(ort - s.fuss[achse]) > 1) return true;
        mindestdauer = 50;
      }
    } while (performance.now() - start < 420);
    return Math.abs(ort - s.fuss[achse]) > 1;
  }

  hindernis(s, ziel, feld, g, ursache) {
    const id = kennung(ziel);
    const versuche = (this.fehler.get(id) ?? 0) + 1;
    this.fehler.set(id, versuche);
    if (feld !== null) this.sperren.add(feld);
    const p = feld === null ? ziel : g.punkt(feld);
    const koordinaten = { x: kachel(p.x), y: kachel(p.y) };
    if (versuche === 5) {
      this.blockiert({ karte: s.karte, kachel: koordinaten, ziel: ziel.name, versuche, ursache });
    }
    return this.melde(`${ursache} bei ${koordinaten.x},${koordinaten.y} auf dem Weg zu ${ziel.name} (Versuch ${versuche}/5)`);
  }

  async schritt(wegweiser, s = null, optionen = {}) {
    s ??= await this.sicht();
    if (!s) return this.melde('Welt wird aufgebaut');
    if (s.karte !== this.ort) {
      this.ort = s.karte;
      this.angesprochen.clear();
    }
    if (optionen.wegweiser === false && s.marke) s = { ...s, marke: null };
    const kontext = JSON.stringify([aufgabe(wegweiser), s.karte, optionen.wegweiser !== false]);
    if (this.kontext !== kontext) {
      this.kontext = kontext;
      this.sperren.clear();
      this.fehler.clear();
      this.markenziel = null;
      this.geisterziel = false;
      this.vorGeistsicht = null;
      this.spuren = [];
    }
    const g = raster(s);
    if (this.sperren.size && s.blick.links < 0 && s.blick.oben < 0 &&
        !this.durchlaesse.has(s.karte) && this.page.screenshot) {
      const { luecken, rahmen } = await pruefeBild(this.page, s.blick, KACHEL);
      this.durchlaesse.set(s.karte, new Map(luecken.map(p => [p.x, p.y])));
      this.rahmen.set(s.karte, new Set(rahmen.map(p => p.y * g.breite + p.x)));
      if (luecken.length) this.melde('Sichtbaren Durchlass im Wandmuster prüfen');
      if (rahmen.length) this.melde('Zwischenräume der sichtbaren Rahmenreihen prüfen');
    }
    g.durchlaesse = this.durchlaesse.get(s.karte);
    g.rahmen = this.rahmen.get(s.karte);
    for (const i of g.rahmen ?? []) g.belegt.add(i);
    // Nach einer geraden Gehbewegung ist nur das tatsächlich zurückgelegte
    // Stück bekannt. Auf dem Rückweg ist ein bekannter Gang oft der kürzere Weg.
    if (!this.wege.has(s.karte)) this.wege.set(s.karte, new Map());
    g.wege = this.wege.get(s.karte);
    const von = this.losgegangen;
    this.losgegangen = null;
    if (von?.karte === s.karte && abstand(von, s.fuss) <= 120 && (von.x === s.fuss.x || von.y === s.fuss.y)) {
      const a = g.index(von), b = g.index(s.fuss);
      const diff = von.x === s.fuss.x ? g.breite : 1;
      for (let i = Math.min(a, b); i <= Math.max(a, b); i += diff) g.wege.set(i, 'frei');
    }
    if (!this.gesehen.has(s.karte)) this.gesehen.set(s.karte, new Set());
    // Nach der letzten Tafel kann der Wegweiser ganz verschwinden.
    // Merken, wo man angekommen ist und wo die Stadtkarte zu öffnen war.
    const reise = s.ziele.find(z => z.prompt && z.art === 'travel');
    if (reise || !this.eingaenge.has(s.karte)) this.eingaenge.set(s.karte, { ...(reise || s.fuss) });
    const teile = wegweiser.split('·');
    const ortsangaben = (teile[1] ?? '').split(',').map(o => normalisiere(o.trim()));
    const aktuellerOrt = normalisiere(s.karte.split(/\s*·\s*Gefahr/i)[0].trim());
    const ortPasst = (ort, name) => ort === name || ort.endsWith('…') && ort.length > 2 && name.startsWith(ort.slice(0, -1));
    const passtZumOrt = ort => ortPasst(ort, aktuellerOrt);
    const mitGeistsicht = /\b(?:Geistsicht|Q)\b/i.test(teile[0]);
    const hier = /\bhier\b/i.test(teile.slice(1).join(' ')) || passtZumOrt(ortsangaben[0])
      || mitGeistsicht && kurzesHier.test(ortsangaben[0]);
    const fernziel = teile.length > 1 && !hier && !optionen.gemerkt;
    // Nach einer mündlichen Ortsangabe ohne passende HUD-Markierung:
    // Welche Figuren sind seit dem früheren Besuch hinzugekommen?
    const ortshinweis = optionen.wegweiser === false && hier &&
      (treffer(teile[0], s.karte) || /^(?:stell(?:e)?|sprich|befrage|triff)\s/iu.test(teile[0]));
    if (!this.personen.has(s.karte)) this.personen.set(s.karte, new Map());
    const personen = this.personen.get(s.karte);
    for (const z of s.ziele) if (z.art === 'npc' && !personen.has(g.index(z))) personen.set(g.index(z), kontext);
    // „Krypta …, Ruine …“ bezeichnet Eingang und übergeordneten Bezirk.
    // Stehen wir in diesem Bezirk, zuerst auf dieser Karte nach der Tür suchen.
    const imZielbezirk = fernziel && ortsangaben.slice(1).some(passtZumOrt);
    // „Genauer umsehen“ hat keinen Pfeil. Nach Q das neue Bild mit
    // demselben Ausschnitt ohne Geistsicht vergleichen.
    if (this.vorGeistsicht && s.geistsicht) {
      const { blick, ziele } = this.vorGeistsicht;
      this.spuren = s.ziele.filter(z => z.x >= blick.links && z.x < blick.rechts &&
        z.y >= blick.oben && z.y < blick.unten && !ziele.some(alt => abstand(alt, z) < 12));
      this.vorGeistsicht = null;
    }
    // Das Schild verschwindet, sobald die Person nicht mehr im Fokus ist.
    // Bereits gelesene Namen bleiben für die Wegwahl erhalten. E braucht
    // weiterhin einen aktuellen Hinweis und der Bericht nur das aktuelle Bild.
    const bekannt = s.ziele.map(z => {
      const ort = ortsschluessel(s, z);
      // Für Durchgänge wurde die Position aus dem E-Hinweis geschätzt.
      // Sie kann mit der eines gezeichneten Gegenstands zusammenfallen.
      if (z.prompt && !durchgang(z)) this.erkannt.set(ort, { name: z.name, art: z.art });
      if (s.geistsicht && this.spuren.some(p => abstand(p, z) < 8)) return { ...z, geisterspur: true };
      if (!z.prompt && ['Person', 'Untersuchen'].includes(z.name)) return { ...z, ...this.erkannt.get(ort) };
      return z;
    });
    const eingang = this.eingaenge.get(s.karte);
    // Bei zwei schon besuchten Stadtplan-Anschlüssen den bekannten
    // Rückweg nehmen. Zwischenmarken können hinter uns erneut auftauchen.
    const bekannteFahrt = fernziel && !imZielbezirk && eingang.art === 'travel' &&
      [...this.eingaenge].some(([ort, tor]) => tor.art === 'travel' && ort !== s.karte &&
        ortsangaben.some(o => ortPasst(o, normalisiere(ort))));
    const heimweg = bekannteFahrt && !reise ? bekannterWeg(g, s.fuss, eingang, this.sperren) : null;
    const ziele = zielpunkte({ ...s, ziele: bekannt, marke: heimweg ? null : s.marke }, fernziel);
    const rueckweg = fernziel && !imZielbezirk && (!s.marke || heimweg) && !reise;
    if (rueckweg) {
      // Reicht die Kamera nicht bis zum Eingang, in seine Richtung gehen.
      // Am Bildrand bis zum eingeblendeten E-Hinweis weiterlaufen.
      const rand = (wert, von, bis) => wert - von < 32 ? von + 8 : bis - wert < 32 ? bis - 8 : wert;
      ziele.push({ name: 'Rückweg zum Eingang', art: 'rueckweg',
        x: rand(eingang.x, s.blick.links, s.blick.rechts), y: rand(eingang.y, s.blick.oben, s.blick.unten) });
    }
    if (optionen.gemerkt && !ziele.some(z => treffer(teile[0], [z.name, z.beschriftung, z.prompt].join(' ')))) {
      // Kein E aus der Erinnerung. Den sichtbaren Teil des Weges
      // ablaufen, bis der passende Hinweis im aktuellen Bild erscheint.
      const { name, x, y } = optionen.gemerkt;
      const imBild = (wert, von, bis) => Math.min(bis - 12, Math.max(von + 12, wert));
      ziele.push({ name, art: 'erinnerung', x: imBild(x, s.blick.links, s.blick.rechts),
        y: imBild(y, s.blick.oben, s.blick.unten) });
    }
    const umschauen = hier && !s.marke && /genauer umsehen/iu.test(teile[0]);
    ziele.push(...erkundungsziele(s, g, this.gesehen.get(s.karte), umschauen));
    // Eine Antwort im Gespräch kann den Pfeil wechseln lassen, bevor
    // ein zuvor markierter Gegenstand untersucht wurde. Die Stelle aus
    // dem früheren Bild ist ein Anlaufpunkt, kein E-Hinweis.
    const lupe = ziele.find(z => z.art === 'marke');
    if (hier && lupe && /untersuchen|ansehen|betrachten|lesen|nachsehen/iu.test(teile[0])) {
      // Mehrere Stellen je Raum merken (Kontor Thorne, Fall 7: Kohlenschacht markiert, dann Schreibtisch und Briefe;
      // eine einzelne Merkstelle vergaß den Schacht, und „Genauer umsehen“ fand ihn nicht wieder)
      const liste = this.offeneLupe.get(s.karte) ?? [];
      const name = teile[0].trim();
      if (!liste.some(l => l.name === name)) liste.push({ x: lupe.x, y: lupe.y, name, art: 'erinnerung' });
      this.offeneLupe.set(s.karte, liste);
    }
    const lupen = this.offeneLupe.get(s.karte) ?? [];
    const lupeWeg = l => { const i = lupen.indexOf(l); if (i >= 0) lupen.splice(i, 1); };
    for (const l of [...lupen]) if (umschauen && abstand(s.fuss, l) < 14 && !s.prompt) lupeWeg(l);
    const offen = umschauen ? [...lupen].sort((p, q) => abstand(s.fuss, p) - abstand(s.fuss, q))[0] : lupen.at(-1);
    if (umschauen && offen) ziele.push(offen);
    const ersichtlich = ziele.find(z => z.markiert && !['marke', 'richtung'].includes(z.art));
    if (ersichtlich) this.markenziel = ersichtlich;
    const protokoll = z => z.art === 'npc' ? this.gespraeche : this.besuche;
    const besucht = z => protokoll(z).get(kontext + kennung(z)) ?? 0;
    const hierGeprueft = z => umschauen && this.angesprochen.has(ortsschluessel(s, z));
    const wiederholung = this.neuerVersuch;
    const wiedersehen = z => wiederholung?.karte === s.karte && wiederholung.kennung === kennung(z);
    const markenziel = this.markenziel;
    const nachfragen = z => !wegweiser && z.art === 'npc' && z.prompt && !besucht(z);
    const geplanterAusgang = z => z.prompt && z.prompt === optionen.gemerkt?.name &&
      durchgang(z) && abstand(z, optionen.gemerkt) < 32;
    // Beim Näherkommen ersetzt das Namensschild „Person“. Die
    // benachbarte, weiterhin unbekannte Figur ist kein besseres Ziel.
    const geplantePerson = z => optionen.gemerkt?.art === 'npc' && z.art === 'npc' &&
      abstand(z, optionen.gemerkt) < 12;
    function rang(z) {
      // „Im Raum umsehen“ beschreibt unsere Bewegung. Der selbst
      // gewählte Text kann kein Treffer für den Wegweiser sein.
      if (z.art === 'erkunden') return besucht(z) ? -500 : -1;
      const name = [z.name, z.beschriftung, z.prompt].join(' ');
      const treff = treffer(teile[0], name) * 90 + treffer(teile.slice(1).join(' '), name) * 24;
      if (wiedersehen(z)) return 2000;
      if (umschauen && offen && (z === offen || z.prompt && abstand(z, offen) <= 24 &&
          treffer(offen.name, z.prompt))) return z.prompt ? 500 : 400;
      if (geplanterAusgang(z) || geplantePerson(z)) return 1200;
      // Auch eine Treppe kann wie eine Figur aussehen. Der passende
      // E-Text zum Auftrag im Journal benennt den Eingang eindeutig.
      if (ortshinweis && z.art === 'door' && z.prompt && treff) return 1200;
      if (nachfragen(z)) return 120;
      if (rueckweg && z.prompt && durchgang(z) && abstand(z, eingang) < 32) return 1150;
      if (z.art === 'rueckweg') return 900;
      // Am Kartenrand überdeckt der Richtungspfeil oft das Reisesymbol.
      // Der eingeblendete E-Hinweis bestätigt, dass der Ausgang schon erreichbar ist.
      const stadtkarte = /stadtkarte/i.test(z.prompt) || z.art === 'travel';
      // Nach einem weiteren Fall kann dieselbe Rückfahrt zum
      // Auftraggeber nötig sein. Beide Halte sind schon bekannt.
      if (bekannteFahrt && stadtkarte && z.prompt && !s.marke) return 1200;
      // Ein Pfeil unmittelbar am Haltepunkt bestätigt den Kartenwechsel,
      // auch beim zweiten Auftrag am selben Ort oder bei gekürzter Anzeige.
      const abgeschnitten = teile.length === 1 && wegweiser.endsWith('…');
      if (!imZielbezirk && (fernziel || abgeschnitten) && stadtkarte && z.prompt &&
          s.marke?.rand && abstand(s.fuss, s.marke) < 24) return 1200;
      // Ein markierter Ausgang zum Fernziel bleibt nach der Rückkehr
      // verwendbar, auch wenn wir ihn für denselben Auftrag schon benutzt haben.
      if (fernziel && z.markiert && (durchgang(z) || z.art === 'marke')) return 1100;
      const markeWoanders = !bekannteFahrt && s.marke && abstand(s.fuss, s.marke) > 48;
      if (fernziel && z.prompt && !besucht(z) && ((!imZielbezirk && stadtkarte && !markeWoanders)
        || (z.art === 'door' && treffer(ortsangaben[0], z.prompt)))) return 1200;
      // Zeigt der Randpfeil zurück zu einem bereits befragten Zeugen, dann
      // macht sein Verschwinden aus dem Bild denselben Besuch nicht neu.
      const oft = Math.max(besucht(z), z.markiert && markenziel ? besucht(markenziel) : 0);
      if (oft) return -500 * oft;
      if (hierGeprueft(z) && !z.geisterspur) return -2;
      if (ortshinweis && z.art === 'npc' && personen.get(g.index(z)) === kontext) return 200;
      if (hier && durchgang(z) && !z.markiert && !treff) return -400;
      const ausgang = imZielbezirk && stadtkarte ? -400 : imZielbezirk && z.art === 'door' ? 100 : ['door', 'travel'].includes(z.art) ? 5 : 0;
      return treff + (z.markiert ? 250 : z.geisterspur ? 180 : 0) + ausgang;
    }
    const verfuegbar = ziele.filter(z => (this.fehler.get(kennung(z)) ?? 0) < 5);
    this.geisterziel ||= !fernziel && (mitGeistsicht || s.qHinweis);
    const marke = verfuegbar.find(z => z.markiert);
    const nahe = !marke || (marke.art !== 'richtung' && abstand(s.fuss, marke) <= 42);
    const suchschluessel = kontext + ':' + (marke ? kennung(marke) : 'Umgebung');
    // Nach einer Brückenmitte wandert das Zeichen weiter. Bleibt die
    // Lupe über derselben leeren Stelle, kann der Q-Hinweis im HUD
    // abgeschnitten sein. Einmal vom anderen Rand aus nachsehen.
    const leereLupe = marke?.art === 'marke' && !s.prompt && von?.karte === s.karte &&
      abstand(von, marke) <= 10 && abstand(s.fuss, marke) <= 24;
    const ausgangBereit = verfuegbar.some(z => geplanterAusgang(z) ||
      fernziel && z.prompt && durchgang(z) && rang(z) >= 1200);
    const umsehen = !marke && !fernziel && !verfuegbar.some(z => nachfragen(z) || wiedersehen(z) || geplantePerson(z) ||
      hier && (z.art === 'npc' || umschauen && z.prompt && !durchgang(z)) && !besucht(z) && !hierGeprueft(z) ||
      treffer(teile[0], z.beschriftung || z.name) && !besucht(z));
    if (s.geistsicht) this.geprueft.add(suchschluessel);
    if (!ausgangBereit && !s.geistsicht && !this.geprueft.has(suchschluessel) && (this.geisterziel && nahe || umsehen || leereLupe)) {
      this.geprueft.add(suchschluessel);
      this.vorGeistsicht = { blick: s.blick, ziele: s.ziele };
      await druecken(this.page, 'q');
      return this.melde('Q – Geistsicht, Umgebung erneut ansehen');
    }
    const ziel = verfuegbar.sort((a, b) => rang(b) - rang(a) || abstand(s.fuss, a) - abstand(s.fuss, b))[0];
    if (!ziel) {
      if (s.geistsicht) await druecken(this.page, 'q');
      return this.melde('Im Blickfeld kein weiterer erreichbarer Interaktionspunkt');
    }
    // Nach dem Umschauen Q lösen. Für eine erspähte Geisterspur bleibt Q
    // bis zum Untersuchen an; eine unsichtbare Spur wird nie angeklickt.
    if (s.geistsicht && !this.geisterziel && !ziel.geisterspur && ziel.art !== 'marke' && !ziel.prompt) {
      await druecken(this.page, 'q');
      return this.melde('Q – Geistsicht beenden');
    }
    const fokus = s.ziele.find(z => z.prompt);
    const passenderFokus = fokus && (!fernziel || durchgang(fokus)) && abstand(fokus, ziel) <= 10;
    const passt = ziel.prompt || (ziel.art === 'marke' && passenderFokus && abstand(s.fuss, ziel) < 20);
    if (passt) {
      for (const l of [...lupen]) if (abstand(s.fuss, l) <= 25 && treffer(l.name, s.prompt)) lupeWeg(l);
      this.letzterKontakt = { karte: s.karte, kennung: kennung(ziel), art: ziel.art, name: ziel.name, x: ziel.x, y: ziel.y, prompt: s.prompt };
      // Nach einer Ohnmacht kann man vor dem Haus aufwachen. Eine Tür
      // auf dem Rückweg ist noch kein neuer Versuch bei der Person drinnen.
      if (wiederholung?.art !== 'npc' || !durchgang(ziel)) this.neuerVersuch = null;
      protokoll(ziel).set(kontext + kennung(ziel), besucht(ziel) + 1);
      this.angesprochen.add(ortsschluessel(s, fokus || ziel));
      await druecken(this.page, 'e');
      const meldung = this.melde(`E – ${s.prompt}`);
      if (ziel.art === 'door') await this.nachTuer?.(s.karte);
      return meldung;
    }
    const richtung = ['richtung', 'erkunden'].includes(ziel.art);
    const radius = ziel.art === 'erkunden' ? 1 : ziel.art === 'rueckweg' || ziel.art === 'marke' && fokus && !passenderFokus ? 8 : richtung ? 16 : 17;
    const weg = (ziel.art === 'rueckweg' ? heimweg : null)
      ?? wegfinden(g, s.fuss, ziel, radius, this.sperren)
      ?? wegfinden(g, s.fuss, ziel, ziel.art === 'richtung' ? 64 : 21.9, this.sperren);
    if (!weg) return this.hindernis(s, ziel, null, g, 'Kein freier Kachelweg');
    let naechster = weg.length > 1 ? weg[1] : weg[0];
    if (weg.length > 2) {
      const diff = weg[1] - weg[0];
      // Fünf Kacheln sind in einem Tastendruck von höchstens 1150 ms erreichbar.
      for (let i = 2; i <= 5 && i < weg.length && weg[i] - weg[i - 1] === diff; i++) naechster = weg[i];
    }
    let punkt = g.punkt(naechster);
    if (weg.length > 1) {
      // Vor der langen Geraden mittig auf die Spur wechseln, damit der
      // Mantel an engen Ecken nicht mit einem Nachbarhindernis kollidiert.
      const mitteStart = g.punkt(weg[0]);
      const quer = punkt.x === mitteStart.x ? 'x' : 'y';
      const geradeaus = { ...punkt, [quer]: s.fuss[quer] };
      const ausrichten = { ...s.fuss, [quer]: mitteStart[quer] };
      const versatz = s.fuss[quer] - mitteStart[quer];
      const seite = Math.sign(versatz) * (quer === 'x' ? 1 : g.breite);
      // Nach einer Kollision und auf dem Rückweg mittig in die Spur
      // gehen. Ragt der Fuß heraus, wirkt auch ein bekannter Gang blockiert.
      const seitlich = (this.sperren.size || g.wege.has(weg[1]))
        && Math.abs(versatz) + s.halb[quer] > KACHEL / 2;
      const eng = seitlich || Math.abs(versatz) > 3.5 && weg.slice(0, weg.indexOf(naechster) + 1).some(i => {
        const p = g.punkt(i);
        const luecke = quer === 'y' && g.durchlaesse?.get(kachel(p.x)) === kachel(p.y);
        return luecke || g.belegt.has(i + seite) || g.wege.get(i + seite) === 'blockiert';
      });
      if (!eng && g.frei(s.fuss, geradeaus)) punkt = geradeaus;
      else if (!this.sperren.has(weg[0]) && g.frei(s.fuss, ausrichten) && abstand(s.fuss, ausrichten) > 2.5) punkt = ausrichten;
    }
    // Eine Brückenmitte hat weder Figur noch E-Hinweis. Auf der Marke
    // einen Schritt in Laufrichtung weitergehen. Erst hinter der Mitte
    // zeigt der Pfeil das nächste Teilstück des Weges.
    let weiter;
    if (ziel.art === 'marke' && !fokus && !this.geprueft.has(suchschluessel) && von?.karte === s.karte &&
        abstand(s.fuss, ziel) <= 10 && abstand(von, ziel) > 10) {
      const achse = von.x === s.fuss.x ? 'y' : 'x';
      const punktDahinter = { ...s.fuss, [achse]: s.fuss[achse] + Math.sign(s.fuss[achse] - von[achse]) * KACHEL };
      if (g.frei(s.fuss, punktDahinter) && !this.sperren.has(g.index(punktDahinter))) weiter = punktDahinter;
    }
    if (weiter) punkt = weiter;
    else if (weg.length === 1 && abstand(s.fuss, punkt) <= 6) {
      // Noch kein passender E-Hinweis: dichter heran (etwa bei zwei
      // benachbarten Objekten), ohne einen fremden Hinweis zu bestätigen.
      if (g.frei(s.fuss, ziel) && abstand(s.fuss, ziel) > 5) punkt = ziel;
      else if (!richtung) {
        return this.hindernis(s, ziel, naechster, g, 'Kein passender E-Hinweis');
      } else {
        this.besuche.set(kontext + kennung(ziel), besucht(ziel) + 1);
        return this.melde('Bildrand erreicht, neue Richtung suchen');
      }
    }
    const start = { ...s.fuss, karte: s.karte };
    if (!await this.gehe(s, punkt)) {
      // Schon das Ausrichten in der jetzigen Kachel kann am Vorsprung
      // scheitern. Die nächste Kachel wurde dann noch gar nicht versucht.
      const feld = weiter ? g.index(punkt) : g.index(punkt) === weg[0] ? weg[0] : weg[1] ?? naechster;
      g.wege.set(feld, 'blockiert');
      return this.hindernis(s, ziel, feld, g, 'Keine Bewegung');
    }
    this.losgegangen = start;
    return this.melde(`Laufen zu ${ziel.name} von ${Math.round(s.fuss.x)},${Math.round(s.fuss.y)} in Richtung ${Math.round(punkt.x)},${Math.round(punkt.y)}`);
  }
}
