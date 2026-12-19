// Die Beobachtung verlässt das sichtbare HTML nicht. Auch beim Blättern wählt das Spiel
// den Fokus selbst. Enter, Ziffern und Buchstaben kommen über dieselbe Tastatur wie beim Spieler.
export async function liesFenster(page) {
  return page.evaluate((umgebung = globalThis) => {
    const { document, innerWidth, innerHeight, Node, NodeFilter } = umgebung;
    const getComputedStyle = el => umgebung.getComputedStyle(el);
    const root = document.querySelector('#ui');
    const lesbar = (el, ganz = false) => {
      if (!el || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      const r = el.getBoundingClientRect();
      let links = Math.max(0, r.left), rechts = Math.min(innerWidth, r.right);
      let oben = Math.max(0, r.top), unten = Math.min(innerHeight, r.bottom);
      for (let p = el.parentElement; p; p = p.parentElement) {
        const stil = getComputedStyle(p), rahmen = p.getBoundingClientRect();
        if (/auto|scroll|hidden|clip/.test(stil.overflowX)) {
          links = Math.max(links, rahmen.left); rechts = Math.min(rechts, rahmen.right);
        }
        if (/auto|scroll|hidden|clip/.test(stil.overflowY)) {
          oben = Math.max(oben, rahmen.top); unten = Math.min(unten, rahmen.bottom);
        }
      }
      if (rechts <= links || unten <= oben) return false;
      const imBuch = el.closest?.('.journal .nb-body');
      if ((ganz || imBuch) && (links > r.left + 1 || rechts < r.right - 1 || oben > r.top + 1 || unten < r.bottom - 1)) return false;
      // Die feste Fußleiste des Notizbuchs überdeckt den unteren Rand
      // der Liste. Das Element bleibt dabei im Scrollfenster „sichtbar“.
      if (imBuch) {
        const x = (links + rechts) / 2, rand = Math.min(3, (unten - oben) / 2);
        return [oben + rand, unten - rand].every(y => {
          const vorne = document.elementFromPoint(x, y);
          return el.contains(vorne) || vorne?.contains(el);
        });
      }
      return true;
    };
    const text = (el) => lesbar(el) ? el.innerText.replace(/\s+/gu, ' ').trim() : '';
    const liste = (scope, sel) => [...(scope?.querySelectorAll(sel) ?? [])].filter((el) => lesbar(el));
    const suche = (scope, sel) => text(liste(scope, sel)[0]);
    const ladebild = liste(document, '#boot, #ui .ladebild')[0];
    if (ladebild) return { art: 'laden', titel: suche(ladebild, '.lb-kicker'), text: suche(ladebild, '.lb-ort'),
      kapitelText: /^Kapitel\s+\d+/i.test(suche(ladebild, '.lb-kicker')) ? suche(ladebild, '.lb-kicker') : null, kapitel1Beleg: null, kapitel3Beleg: null,
      ziel: '', ort: '', uhr: '', sprecher: '', knoepfe: [], toasts: [], notizen: [], sperren: [], fallBeleg: null, fall1Beleg: null };
    const panel = liste(root, '.layer > .panel, .layer > .combat')[0];
    const ist = (klasse) => panel?.classList.contains(klasse);
    // HUD und Meldungen bleiben hinter den Menüs im DOM. Auf der Welt und
    // neben einem kleinen Gesprächsfenster sind sie nur außerhalb der Tafel lesbar.
    const imHudSichtbar = (el) => {
      if (!el || root?.querySelector('.layer.has-titlescene, .layer.tm-layer')) return false;
      if (!panel) return true;
      if (!ist('dialogue') && !ist('message')) return false;
      const box = el.getBoundingClientRect(), deckel = panel.getBoundingClientRect();
      return box.bottom <= deckel.top || box.top >= deckel.bottom || box.right <= deckel.left || box.left >= deckel.right;
    };
    const hud = (sel, lesen = text) => lesen(liste(root, sel).find(imHudSichtbar));
    // Bei „…“ enthält innerText noch den Rest des Ortsnamens. Nur bis
    // zum letzten sichtbaren Zeichen vor den Auslassungspunkten lesen.
    const wegtext = el => {
      if (!el || el.scrollWidth <= el.clientWidth && !(el.scrollHeight > el.clientHeight)) return text(el);
      const stil = getComputedStyle(el);
      const umbruch = el.scrollHeight > el.clientHeight && /hidden|clip/.test(stil.overflowY);
      if (!umbruch && stil.textOverflow !== 'ellipsis') return text(el);
      const box = el.getBoundingClientRect();
      const schrift = parseFloat(stil.fontSize);
      const punkte = stil.textOverflow === 'ellipsis' || parseInt(stil.webkitLineClamp, 10) > 0;
      const rechts = box.right - parseFloat(stil.paddingRight) - (punkte ? schrift : 0);
      const zeile = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), bereich = document.createRange();
      let sichtbar = '';
      for (let n = zeile.nextNode(); n; n = zeile.nextNode()) {
        for (let i = 0; i < n.data.length; i++) {
          bereich.setStart(n, i);
          bereich.setEnd(n, i + 1);
          const r = bereich.getBoundingClientRect();
          // Bei Zeilenumbruch ist die volle Breite der ersten Zeile
          // lesbar. Erst in der letzten Zeile Platz für „…“ abziehen.
          const letzte = !umbruch || r.bottom > box.bottom - schrift;
          if (umbruch && r.top >= box.bottom || letzte && r.right > rechts) return sichtbar.trimEnd() + '…';
          // Chromium weist dem Leerzeichen am Umbruch Breite null zu.
          if (r.width || r.height && /\s/u.test(n.data[i])) sichtbar += n.data[i];
        }
      }
      return sichtbar.trim();
    };
    const sprecher = suche(panel, '.speaker');
    const namensschild = liste(panel, '.speaker')[0];
    const name = [...(namensschild?.childNodes ?? [])].filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent).join(' ').trim();
    const toasts = liste(root, '.toasts .toast:not(.out)').filter(imHudSichtbar).map(text);
    const ziel = (hud('.hud .goal .gmain', wegtext) || hud('.hud .goal', wegtext)).replace(/^➤\s*/, '');
    const anfang = suche(panel, '.ending .sub');
    const archiv = liste(panel, '.archive-list button').map(text);
    const ersterFall = /\bFall\s+(?:0*1|I)(?=\s|:|\b)/i;
    const fallBeleg = ist('ending') && anfang ? `${anfang} – ${suche(panel, 'h1')}` : null;
    const fall1Beleg = (ist('ending') && ersterFall.test(anfang)
      ? `${anfang} – ${suche(panel, 'h1')}` : archiv.find((t) => ersterFall.test(t))) || null;
    const art = !panel ? 'welt' : ist('combat') ? 'kampf' : ist('pausemenu2') ? 'pause'
      : ist('titlemenu') ? 'titel' : ist('brew') ? 'kessel' : ist('shop') && panel.querySelector('[data-buy], [data-mode="buy"]') ? 'handel'
      : panel.querySelector('[data-act="call"]') ? 'horchstelle' : ist('journal') ? 'buch' : ist('citymap') ? 'karte'
      : ist('dialogue') && panel.querySelector('ol.choices') ? 'dialog'
      : ist('message') || ist('ending') || panel.querySelector('button.next, .zw-weiter') ? 'text' : 'menü';
    const kopf = suche(panel, 'h1,h2,h3');
    const lesetext = suche(panel, '.text');
    const tafelsatz = [kopf, lesetext, suche(panel, '.footer')].filter(Boolean).join(' · ');
    const kapitelText = art === 'text' && /\bKapitel\s+(?:[1-7]|I{1,3}|IV)\b/i.test(kopf) ? kopf : null;
    const endeK3 = /^(?:Ende (?:von |des )?Kapitel[s]?\s*(?:3|III)|Kapitel\s*(?:3|III)\s*(?:[–:·-]\s*)?(?:ist\s+)?(?:zu Ende|abgeschlossen|beendet))\b/i;
    const eaEnde = /\b(?:(?:EA[- ]Inhalt|Early[- ]Access(?:[- ]Inhalt)?)\s+endet (?:hier|an dieser Stelle)|(?:hier|damit) endet (?:der |das )?(?:EA[- ]Inhalt|Early[- ]Access))\b/i;
    const kapitel3Beleg = art === 'text' && (endeK3.test(kopf) || eaEnde.test(tafelsatz)) ? tafelsatz : null;
    // Kapitelkarte nach Fall 9: „Ende von Kapitel 1: Kettlegate“.
    const endeK1 = /^(?:Ende (?:von |des )?Kapitel[s]?\s*(?:1|I)|Kapitel\s*(?:1|I)\s*(?:[–:·-]\s*)?(?:ist\s+)?(?:zu Ende|abgeschlossen|beendet))(?![\dIV])/i;
    const kapitel1Beleg = art === 'text' && endeK1.test(kopf) ? tafelsatz : null;
    const knoepfe = liste(panel, 'button').map((b) => {
      const taste = suche(b, '.key, .num');
      const pin = b.matches('.pin') && b.getBoundingClientRect();
      // Auf der Stadtkarte erscheint der Ortsname erst beim Anwählen: der
      // Name im durchsichtigen Schild gehört bis dahin nicht zur Beobachtung.
      const beschriftung = b.matches('.pin')
        ? suche(b, '.tag') || (b.matches('.pad-sel') ? suche(panel, '.mapbar h3') : '') || `Kartenmarke ${taste}`.trim()
        : suche(b, '.tm-label') || text(b);
      const zeile = b.closest('li.item, .recipes li, .quest');
      const aussage = b.matches('.fact') && lesbar(b, true) ? [...b.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent).join(' ').trim() : '';
      return {
        text: beschriftung, taste, fokus: b.matches('.pad-sel, .tm-item.sel') || document.activeElement === b,
        gesperrt: b.disabled || b.matches('.locked, [aria-disabled=true]'),
        grund: suche(b, '.lockinfo'), wahl: !!b.closest('ol.choices'),
        reiter: b.matches('.tabs > .tab[data-tab]'), fakt: b.matches('.fact'), aussage,
        aktiv: b.matches('.sel'), widerlegt: b.matches('.fact.refuted'),
        zielmarke: suche(b, '.goaltag'), reiseziel: b.matches('.pin, .unpinned button'),
        lage: pin ? Math.round((pin.left + pin.right) / 2) + '/' + Math.round((pin.top + pin.bottom) / 2) : '',
        modus: b.matches('.modes .mode'),
        kontext: suche(zeile, '.qname, strong'), auftragsziel: suche(zeile, '.qgoal'),
        offeneAkte: b.matches('[data-quest-case]') && !b.closest('.quest.done'),
        hauptauftrag: b.matches('.quest.active .qhead') && /^Hauptfall$/i.test(suche(b, '.qkind')),
        verfolgt: !!suche(b, '.track'),
        kategorie: b.matches('[data-itemcat]'), trank: b.matches('[data-drink]'), brauen: b.matches('[data-brew]'),
        rufmuster: b.matches('[data-pattern]'), richtung: b.matches('[data-dir]'), bedeutung: suche(zeile, '.desc'),
      };
    });
    // Bei kleiner Fensterhöhe ragt manchmal nur noch der obere Rand der
    // letzten Karte aus der Fußleiste. Deren Rahmen lässt sich anwählen,
    // der Text bleibt unbekannt. Eine vollständig verdeckte Karte fällt weg.
    if (art === 'buch') for (const b of panel.querySelectorAll('button.fact')) {
      if (!b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || lesbar(b, true)) continue;
      const r = b.getBoundingClientRect();
      if (![r.left + 12, r.right - 12].every(x => b.contains(document.elementFromPoint(x, r.top + 8)))) continue;
      knoepfe.push({ text: 'Karte am unteren Rand', aussage: '', fakt: true, angeschnitten: true,
        fokus: b.matches('.pad-sel') || document.activeElement === b, aktiv: b.matches('.sel') });
    }
    const schluesse = liste(panel, '.concl li:not(.empty)').filter((el) => lesbar(el, true)).map(text);
    const notizen = [...toasts.filter((t) => /^(Neuer Hinweis|Bestätigt|Widerlegt|Schlussfolgerung|Querverbindung):/i.test(t)),
      ...knoepfe.filter((b) => b.fakt && b.aussage).map((b) => b.text),
      ...schluesse];
    if (suche(panel, '.factline') && /im Notizbuch vermerkt/i.test(suche(panel, '.footer'))) {
      notizen.push(`Neuer Hinweis: ${suche(panel, 'h3')}`);
    }
    const infoTitel = liste(panel, 'h4').map(text).find((t) => /^Informationen\s*\(\d+\)/i.test(t));
    const rezepte = liste(panel, '.recipes li').flatMap((zeile) => {
      const zutaten = [...zeile.querySelectorAll('.ing')].filter((el) => !/oder\s*$/i.test(el.previousSibling?.textContent ?? ''));
      if (!zutaten.length || !zutaten.every(el => lesbar(el, true)) || !suche(zeile, 'strong')) return [];
      return [{ name: suche(zeile, 'strong'), fertig: zutaten.every((el) => {
        const zahl = text(el).match(/(\d+)\s*\/\s*(\d+)$/);
        return zahl && Number(zahl[1]) >= Number(zahl[2]);
      }), seq: Number(suche(zeile, '.muted').match(/Seq\.\s*(\d+)/)?.[1]) || null }];
    });
    return {
      art, ziel, toasts, notizen, letzterSchluss: schluesse.at(-1), fallBeleg, fall1Beleg, sprecher, name, knoepfe, uhr: hud('.hud .uhr'), ueberladen: !!hud('.hud .overload:not(.hidden)'),
      prompt: hud('.prompt:not(.prompt2)'),
      ort: hud('.hud .place'), titel: kopf, kapitelText, kapitel1Beleg, kapitel3Beleg, rezepte,
      pfad: suche(panel, '.pathhead'), hilfe: suche(panel, '.nb-body .lead'), text: lesetext, rueckmeldung: suche(panel, '.feedback'),
      horchhinweise: art === 'horchstelle' ? liste(panel, '.hints li').map(text).join(' ') : '',
      neueSpur: suche(panel, '.quest.lead .qgoal'),
      anzahlFakten: infoTitel ? Number(infoTitel.match(/\d+/)[0]) : null,
      feldFokus: document.activeElement?.matches('input,textarea,select') ?? false,
      sperren: knoepfe.filter((b) => b.wahl && b.gesperrt).map((b) => ({
        sprecher, option: b.grund && b.text.endsWith(b.grund) ? b.text.slice(0, -b.grund.length).trim() : b.text,
        grund: b.grund,
      })),
    };
  });
}

// Zwischen dem Überspringen einer Szene und dem Kampfbild fehlen kurz
// sowohl Welt als auch HUD. In diesem Moment gibt es keine Spielereingabe.
export async function liesSpielbild(page, nav, stillstand) {
  const frist = Date.now() + 180000;
  let ueberschrift;
  for (;;) {
    const s = await liesFenster(page);
    const aktuell = s.art === 'welt' ? await nav.sicht() : null;
    const leer = s.art === 'welt' && !aktuell && !s.ort && !s.ziel && !s.uhr && !s.prompt && !s.notizen.length;
    if (!leer && s.art !== 'laden') {
      if (ueberschrift && !s.kapitelText) s.kapitelText = ueberschrift;
      return { s, aktuell };
    }
    // Die Überschrift des Ladebildes ist ein Beleg für den Bericht.
    // Der Ladevorgang selbst verbraucht keinen Schritt.
    if (s.kapitelText) ueberschrift = s.kapitelText;
    stillstand.pause();
    const rest = frist - Date.now();
    if (rest <= 0) throw new Error('Drei Minuten lang kein spielbares Bild nach dem Szenenwechsel.');
    if (leer) await page.waitForTimeout(80);
    else await page.locator('.ladebild:visible, #boot:visible').first().waitFor({ state: 'hidden', timeout: rest });
  }
}

function reiseeintrag(s) {
  if (s.art !== 'text' || s.titel !== 'Unterwegs: Journal lesen' || s.text.endsWith('…')) return null;
  return s.text.match(/\b(Fall \d+: [^:]+): (.+)$/u);
}

// Bei unverändertem HUD kann sich der schriftliche Auftrag schon geändert
// haben. Weder der Fahrttext noch ein wiederholter Eintrag sind Fortschritt.
export function neuesReisejournal() {
  const faelle = new Map();
  return s => {
    const eintrag = reiseeintrag(s);
    if (!eintrag) return null;
    const [, fall, auftrag] = eintrag;
    if (!faelle.has(fall)) faelle.set(fall, new Set());
    const gesehen = faelle.get(fall);
    const geaendert = gesehen.size > 0 && !gesehen.has(auftrag);
    gesehen.add(auftrag);
    return geaendert ? 'Reisejournal · ' + eintrag[0] : null;
  };
}

async function taste(page, key) {
  await page.keyboard.down(key);
  try { await page.waitForTimeout(45); } finally { await page.keyboard.up(key); }
  await page.waitForTimeout(key.startsWith('Arrow') ? 40 : 100);
}

// An Türen und nach der Kutschentafel ist kurz noch der alte Ausgang
// zu sehen. Keine Bewegung in das erste neue Bild tragen.
export async function warteAufOrtswechsel(page, ort) {
  try {
    await page.locator('.hud .place:visible').filter({ hasText: ort })
      .first().waitFor({ state: 'hidden', timeout: 2000 });
    return true;
  } catch (e) {
    if (e.name !== 'TimeoutError') throw e;
    return false;
  }
}

const wegwoerter = new Set('aber alle auch auf aus beim bei das dein dem den der des die dort durch eine einen einer eines erst hier ihre nach noch oder schlüsse schon sich sind soll und vom von vor was wie wird zur zum'.split(' '));
function woerter(text) {
  return (text.toLocaleLowerCase('de').match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((w) => w.length >= 3 && !wegwoerter.has(w));
}
function treffer(text, ziel) {
  const woerterImZiel = woerter(ziel);
  return woerter(text).filter((w) => woerterImZiel.includes(w)).length;
}
// Auch das erste Hauptwort einer Zusammensetzung kann auf eine
// Antwort hindeuten („Uhr“ und „Uhrwerk“). Exakte Wörter wiegen mehr.
function wortanfang(antwort, text) {
  const nomen = text.match(/\b\p{Lu}\p{Ll}{4,}/gu) ?? [];
  return (antwort.match(/\b\p{Lu}\p{Ll}{2,}/gu) ?? []).some(w =>
    !wegwoerter.has(w.toLowerCase()) && nomen.some(n => n.startsWith(w) && n.length >= w.length + 3));
}
// Eine Antwort, die einer gelesenen Bestätigung widerspricht („Ada lebt
// noch“ gegen „Ada ist tot“), wählt ein aufmerksamer Spieler nicht zuerst.
// „nicht“ dreht die Aussage um. Er/Sie zählt nur, wenn die Frage den Namen nennt.
export function widerspricht(antwort, frage, belege) {
  const aussage = /\b(\p{Lu}\p{Ll}+)\s+(lebt\b(?: noch| nicht mehr)?|ist (?:nicht )?(?:tot|gestorben|ertrunken|verstorben|umgekommen)\b)/gu;
  const lebt = verb => verb.includes('nicht') !== verb.startsWith('lebt');
  for (const [, wer, verb] of antwort.matchAll(aussage)) {
    for (const notiz of belege) for (const [, name, bekannt] of notiz.matchAll(aussage)) {
      if (/^(Er|Sie|Es)$/u.test(name)) continue;
      if (wer === name || /^(Er|Sie)$/u.test(wer) && frage.includes(name)) {
        if (lebt(verb) !== lebt(bekannt)) return true;
      }
    }
  }
  return false;
}
// Aussage und Fallthema liefern die Wörter. Statusabzeichen, Quellenzahlen
// und Querverweise unter demselben Knopf sind keine inhaltliche Gemeinsamkeit.
function paarWert(a, b, thema) {
  const unwichtig = /^(als|wurde|wird|war|waren|sein|einer|eine|hatte|sich|hat|etwas|jemand|sehr|nicht|noch|schon)$/;
  const staemme = (t) => [...new Set(woerter(t).filter(w => /^\p{L}+$/u.test(w) && !unwichtig.test(w))
    .map(w => w.length >= 6 ? w.replace(/(?:ern|en|er|es|e|s)$/, '') : w.length >= 4 ? w.replace(/s$/, '') : w))];
  const links = staemme(a.aussage), rechts = staemme(b.aussage), ziel = staemme(thema);
  const passt = (x, y) => x === y || (Math.min(x.length, y.length) >= 5 && (x.includes(y) || y.includes(x)));
  const bezug = links.filter(x => rechts.some(y => passt(x, y))).length;
  return 3 * bezug + [...new Set([...links, ...rechts])].filter(x => ziel.some(y => passt(x, y))).length;
}
export function istAbschied(text) {
  if (text.includes('?')) return false;
  return /\b(tschüss|auf wiedersehen|gehen|verlassen|muss (?:los|weiter)|mache mich auf den weg|lasse (?:dich|euch|sie) in ruhe|leben sie wohl|verabschieden|schon gut|das war alles|end(?:e|en)|bis (?:bald|später))\b/i.test(text)
    || /^\d*\s*(?:danke|nichts weiter)[.,!]/i.test(text)
    || /^\d*\s*(?:gott zum gruße|heute nicht|bis dann|ich sehe mich um|mein beileid|nichts)[.!]?$/iu.test(text);
}
const fallReiter = /\bFall\s+(\d+|[IVXL]+)\b/i;
const buchZiel = /notizbuch|schluss\s+ziehen|verknüpf|\(J\)/i;
const ziffer = (b) => /^[1-9]$/.test(b?.taste);

// Beim Blättern kann die Markierung hinter „Schließen“ verschwinden,
// obwohl daneben weitere Informationen sichtbar sind. Erst die Zeile
// ins Bild holen, dann ihren Wortlaut oder die Auswahl auswerten.
async function liesBuchseite(page) {
  const s = await liesFenster(page);
  if (s.art !== 'buch' || s.feldFokus || s.knoepfe.some(b => b.fokus && !b.angeschnitten) ||
      !s.knoepfe.some(b => b.fakt)) return s;
  await taste(page, 'PageDown');
  return liesFenster(page);
}

// Für Knöpfe ohne Ziffer den sichtbaren Rahmen mit den Pfeiltasten bewegen.
// Im Notizbuch führt ↑ vom ersten Reiter direkt ans untere Ende, ohne im Suchfeld zu landen.
export async function waehleKnopf(page, knopf, richtung = 'ArrowUp') {
  if (ziffer(knopf)) { await taste(page, knopf.taste); return true; }
  let art, letzterAbstand = Infinity;
  for (let i = 0; i < 80; i++) {
    const s = knopf.fakt ? await liesBuchseite(page) : await liesFenster(page);
    art ??= s.art;
    if (s.art !== art) return false;
    if (s.feldFokus) await taste(page, 'Escape');
    const aktuell = s.knoepfe.find((b) => b.fokus && (knopf.aussage ? b.aussage === knopf.aussage && !b.widerlegt : b.text === knopf.text)
      && (!knopf.kontext || b.kontext === knopf.kontext) && !b.gesperrt);
    if (aktuell) { await taste(page, 'Enter'); return true; }
    // Zur weiter unten sichtbaren Aussage direkt abwärts blättern.
    // Wenn der Abstand nicht schrumpft, wie sonst mit ↑ weitersuchen.
    if (knopf.aussage && !s.feldFokus) {
      const fokus = s.knoepfe.findIndex(b => b.fokus && b.fakt && b.aussage);
      const ziel = s.knoepfe.findIndex(b => b.aussage === knopf.aussage && !b.widerlegt);
      if (fokus >= 0 && ziel > fokus && ziel - fokus < letzterAbstand) {
        letzterAbstand = ziel - fokus;
        await taste(page, 'ArrowDown');
        continue;
      }
    }
    await taste(page, richtung);
  }
  return false;
}

// Ziele werden auf der Stadtkarte erst beim Fokussieren beschriftet.
// Bei einem ausdrücklich gewählten Ort (Gespräch oder Einkauf) nicht auf
// einen anderen, zufällig noch unbesuchten Pin ausweichen.
export function neueStadtkarte() {
  const namen = new Map(), besucht = new Set(), fahrten = new Map();
  let schritte = 0, stadt = '', gewaehlt;
  return {
    schliessen() { namen.clear(); schritte = 0; stadt = ''; gewaehlt = null; },
    bekannterHalt(richtung) {
      // „Zur Gießerei“ kann den schon gelesenen Namen einer
      // Glockengießerei abkürzen. Bei mehreren Treffern nicht raten.
      const ziele = [...besucht].filter(ort => richtung.length >= 4 &&
        ort.toLowerCase().includes(richtung.toLowerCase()));
      return ziele.length === 1 ? ziele[0] : null;
    },
    async schritt(page, s, ziel, ort, von = '') {
      const offen = s.knoepfe.filter(b => !b.gesperrt);
      const modi = offen.filter(b => b.modus);
      const passt = name => name?.toLowerCase().includes(ort.toLowerCase());
      // Neue Halte verschieben die Nummern. Nur eine bereits bestätigte
      // Stelle auf dem sichtbaren Plan wiederverwenden. Bei Listen ohne
      // Pins bleibt die vom Abfahrtsort abhängige Taste ein Anhaltspunkt.
      const stelle = b => JSON.stringify([stadt, von, b.lage || b.taste]);
      if (modi.length) {
        // Je nach Abfahrtsort haben dieselben Tasten andere Ziele.
        // Erst die Tafel mit der Wahl der Reiseart bestätigt den Namen.
        if (gewaehlt && s.titel) {
          namen.set(gewaehlt.taste, s.titel);
          if (stadt) fahrten.set(stelle(gewaehlt), s.titel);
        }
        if (ort && !passt(s.titel)) {
          await taste(page, 'Escape');
          return 'Anderes Ziel angezeigt, vor der Abfahrt erneut suchen';
        }
        const fahrt = modi.find(b => b.taste === '1');
        if (!fahrt || !await waehleKnopf(page, fahrt)) return null;
        if (s.titel) besucht.add(s.titel);
        return 'Stadtkarte: ' + [s.titel, fahrt.text].filter(Boolean).join(' · ');
      }
      if (/^Stadtkarte von /i.test(s.titel)) stadt = s.titel;
      const orte = offen.filter(b => b.reiseziel && b.taste).map(b => {
        if (!/^(Kartenmarke|Stadtkarte von)\b/.test(b.text)) namen.set(b.taste, b.text);
        return { ...b, text: namen.get(b.taste) ?? b.text };
      });
      const lesbar = orte.filter(b => namen.has(b.taste));
      const gefunden = ort
        ? lesbar.find(b => passt(b.text)) ?? orte.find(b => !namen.has(b.taste) && passt(fahrten.get(stelle(b))))
        : orte.find(b => /^ziel$/i.test(b.zielmarke)) ?? lesbar.filter(b => treffer(b.text, ziel))
          .sort((a, b) => treffer(b.text, ziel) - treffer(a.text, ziel))[0];
      if (!gefunden && lesbar.length < orte.length && schritte++ < 2 * orte.length + 4) {
        // Beim Öffnen steht über dem ersten Pin oft noch der Kartentitel.
        const zurueck = schritte === 2 && orte[1]?.fokus && !namen.has(orte[0].taste);
        await taste(page, zurueck ? 'ArrowUp' : 'ArrowDown');
        return (zurueck ? 'Erste Kartenmarke erneut' : 'Nächste Kartenmarke') + ' anwählen und Ortsnamen lesen';
      }
      const wahl = gefunden ?? (!ort && lesbar.find(b => !besucht.has(b.text)));
      if (!wahl || !await waehleKnopf(page, wahl)) return null;
      gewaehlt = wahl;
      return 'Stadtkarte: ' + (namen.get(wahl.taste) ?? 'Kartenmarke ' + wahl.taste);
    },
  };
}

export function neuerFensterSpieler(seed = 1, { bis = 'fall1' } = {}) {
  const kampagne = bis === 'kapitel3_done' || bis === 'kapitel1_done';
  let wert = Number(seed) >>> 0;
  const zufall = () => { wert = (Math.imul(wert, 1664525) + 1013904223) >>> 0; return wert / 4294967296; };
  const antworten = new Map(), paare = new Set(), verknuepft = new Set();
  const bekannteFakten = new Map(), geleseneNotizen = new Set();
  const nachgelesen = new Set();
  const erschoepfteAkten = new Set(), automatischVerknuepft = new Set();
  const stadtkarte = neueStadtkarte();
  const zugaenge = new Map();
  const hilfsmittel = new Set();
  let standort = '', ansage = null;
  let aktiverAuftrag = '', akte = '', vorherigeToasts = new Set();
  let fallBeendet = false, leeresHudGeprueft = false, spurLesen = false, spurZiel = '', spurSeiten = 0;
  const umgesehen = new Set();
  let umgebungLesen = false, umgebungsFall = '';
  let hinweisBeimUmschauen = false, eigenePruefung = false;
  let auftraggeber = '';
  let inventarPruefen = false, aufstieg = null, kesselRezept = '', kesselOrt = '', sequenz = null, gebraut = false;
  let leseKontext = '', umfang = null, umgeblaettert = false;
  let letzterHinweis = '', letzterSchluss = '';
  let dialogfolge = [], erneut = [], dialogWarOffen = false;
  let rueckfrage = null, nochEinmal = '';
  let letztesZiel = '', buchErschoepft = '';
  async function liesAkte(page, start, kontext) {
    if (kontext !== leseKontext || (start.anzahlFakten != null && umfang !== start.anzahlFakten)) {
      bekannteFakten.clear(); umfang = start.anzahlFakten; umgeblaettert = false; leseKontext = kontext;
      letzterSchluss = '';
    }
    let sicht = start, ersterFokus = '';
    for (let i = 0; i < 100; i++) {
      if (sicht.letzterSchluss) letzterSchluss = sicht.letzterSchluss;
      for (const b of sicht.knoepfe.filter(b => b.fakt && b.aussage)) {
        bekannteFakten.set(b.aussage, b);
        nachgelesen.add(b.text);
      }
      umfang ??= sicht.anzahlFakten;
      // Nur der sichtbare Auswahlrahmen nach dem Blättern und die Zahl
      // „Informationen (n)“ erlauben den Versuch mit der letzten Karte.
      // Sie liefert keine Aussage und zählt niemals selbst als Fortschritt.
      const rand = sicht.knoepfe.find(b => b.angeschnitten && b.fokus);
      if (rand && i > 0 && bekannteFakten.size + 1 === umfang) bekannteFakten.set('', rand);
      if (umgeblaettert || (umfang != null && bekannteFakten.size >= umfang)) { umgeblaettert = true; break; }
      const fokus = sicht.knoepfe.find(b => b.fakt && b.fokus)?.aussage;
      if (fokus && ersterFokus === fokus) { umgeblaettert = true; break; }
      if (fokus && !ersterFokus) ersterFokus = fokus;
      if (sicht.feldFokus) await taste(page, 'Escape');
      await taste(page, 'ArrowUp');
      sicht = await liesBuchseite(page);
      if (sicht.art !== 'buch') break;
    }
    return sicht;
  }
  async function kontrolliereVerbindung(page, ziel, aussagen = []) {
    const s = await liesFenster(page);
    if (s.art !== 'buch') return '';
    for (const notiz of s.notizen) nachgelesen.add(notiz);
    await taste(page, 'j');
    const welt = await liesFenster(page);
    if ((welt.ziel && welt.ziel !== ziel) || /^Erkenntnis/i.test(s.rueckmeldung) ||
        welt.notizen.some(n => /^Schlussfolgerung:/i.test(n) && !geleseneNotizen.has(n))) {
      for (const aussage of aussagen) verknuepft.add(aussage);
    }
    // Bei gleichem Auftrag wieder zum Buch zurückkehren. Ein veränderter
    // Wegweiser bleibt fürs Foto, den Bericht und den nächsten Schritt sichtbar.
    if (welt.art === 'welt' && welt.ziel === ziel && buchZiel.test(ziel)) {
      await page.waitForTimeout(170);
      await taste(page, 'j');
    }
    return s.rueckmeldung;
  }
  return {
    wiederhole() { erneut = [...dialogfolge]; },
    liesNeueNotizen() { const n = [...nachgelesen]; nachgelesen.clear(); return n; },
    nebenziel() {
      if (ansage) {
        if (ansage.tuer?.karte === standort) return ansage.tuer.prompt + ' · hier';
        // Der im Journal genannte Raum kann hinter einer weiteren Tür
        // liegen. Dort nicht gleich wieder zum Kutschenhalt umkehren.
        const vorOrt = standort === ansage.ort || !ansage.tuer && ansage.auftrag && treffer(standort, ansage.auftrag);
        return vorOrt ? (ansage.auftrag || ansage.tuer?.prompt || ansage.wortlaut) + ' · hier' : ansage.wortlaut + ' · ' + ansage.halt;
      }
      return kesselRezept ? ['Braukessel', kesselOrt].filter(Boolean).join(' · ') : spurZiel || null;
    },
    gemerkteTuer() { return ansage?.tuer?.karte === standort ? ansage.tuer : null; },
    async schritt(page, s, kontakt) {
      if (s.art !== 'dialog') dialogWarOffen = false;
      if (s.art !== 'karte') stadtkarte.schliessen();
      if (s.ziel && s.ziel !== letztesZiel) erschoepfteAkten.clear();
      if (s.fallBeleg) { fallBeendet = true; leeresHudGeprueft = false; }
      if (s.ziel) {
        if (s.ziel !== letztesZiel || !/genauer umsehen/i.test(s.ziel)) spurZiel = '';
        letztesZiel = s.ziel;
        leeresHudGeprueft = false;
      }
      else if (s.art === 'welt' && s.ort) letztesZiel = '';
      const ziel = s.ziel || letztesZiel || spurZiel;
      if (ansage) {
        const eintrag = reiseeintrag(s);
        // Optionale Fragen können auch nach der Meldung noch im
        // Reisejournal stehen. Die mündliche Ortsangabe bleibt gültig.
        if (eintrag && !/^Optional:/i.test(eintrag[2])) ansage.auftrag = eintrag[2];
      }
      if (s.art === 'welt' && s.ort) {
        // Erst nach dem Ortswechsel ist bekannt, wohin eine Tür führt.
        if (kontakt?.art === 'door' && kontakt.karte === standort && standort !== s.ort && treffer(kontakt.prompt, s.ort)) {
          zugaenge.set(s.ort, kontakt);
        }
        standort = s.ort;
        if (ansage && s.ziel && s.ziel.split('·')[0].trim() !== ansage.vorher) ansage = null;
      }
      for (const notiz of s.notizen) {
        if (!geleseneNotizen.has(notiz)) {
          buchErschoepft = ''; erschoepfteAkten.clear(); automatischVerknuepft.clear();
          if (/^(Neuer Hinweis|Bestätigt|Widerlegt):/i.test(notiz)) leseKontext = '';
          if (/^Neuer Hinweis:/i.test(notiz)) {
            letzterHinweis = [notiz, s.titel, s.text].filter(Boolean).join(' ');
            hinweisBeimUmschauen = /genauer umsehen/i.test(ziel);
          }
        }
        geleseneNotizen.add(notiz);
      }
      if (kampagne && (s.art === 'welt' || s.toasts?.length)) {
        for (const t of s.toasts ?? []) {
          if (t.startsWith('Neuer Auftrag:')) aktiverAuftrag = t.slice('Neuer Auftrag:'.length).trim();
          // Wenn die Wahl den Gebrauch eines gerade erhaltenen Gegenstands
          // anbietet, ist das aussagekräftiger als der Name des Rätsels.
          if (!vorherigeToasts.has(t) && /^Neuer Auftrag: Fall\s/i.test(t)) hilfsmittel.clear();
          const sache = t.match(/^Erhalten: .*?(\p{Lu}\p{Ll}{4,})(?:\s+×\d+)?$/u)?.[1];
          if (sache) hilfsmittel.add(sache);
          if (!vorherigeToasts.has(t) && /^Neuer Auftrag: Fall\s/i.test(t) && s.art === 'dialog' && s.name && s.ort) {
            auftraggeber = s.name + ' · ' + s.ort;
          }
          if (!vorherigeToasts.has(t) && /^(Erhalten:|Bereit für den nächsten Trank)/i.test(t)) inventarPruefen = true;
        }
        vorherigeToasts = new Set(s.toasts);
      }
      const offen = s.knoepfe.filter((b) => !b.gesperrt);
      const druecke = async (key, beschreibung) => { await taste(page, key); return beschreibung; };
      if (s.art === 'kampf' || s.art === 'laden') return null;
      if (s.art === 'welt') {
        if (ziel) nochEinmal = '';
        if (nochEinmal && s.prompt?.includes(nochEinmal)) {
          const name = nochEinmal;
          nochEinmal = '';
          return druecke('e', 'Auf ausdrücklichen Hinweis erneut mit ' + name + ' sprechen');
        }
        if (ansage && !ansage.geprueft) {
          ansage.geprueft = true;
          ansage.buch = true;
          return druecke('j', 'Nach „' + ansage.wortlaut + '“ den unveränderten Wegweiser im Auftragsbuch prüfen');
        }
        if (kampagne && fallBeendet && s.ort && !ziel && !leeresHudGeprueft) {
          leeresHudGeprueft = true; spurLesen = true; spurSeiten = 0;
          return druecke('j', 'Fall beendet: im Auftragsbuch nach dem nächsten Hauptfall suchen');
        }
        if (kampagne && s.ort && /genauer umsehen/i.test(ziel)) {
          const ort = aktiverAuftrag + '/' + s.ort;
          const neu = !umgesehen.has(ort);
          umgesehen.add(ort);
          if (neu && !/Geistsicht|\bQ\b/i.test(ziel) && !/^Q\b/.test(s.prompt)) {
            umgebungLesen = true;
            umgebungsFall = null;
            return druecke('j', 'Beim Umschauen den Hauptauftrag nachlesen');
          }
        }
        if (kampagne && inventarPruefen && !buchZiel.test(ziel)) {
          inventarPruefen = false; aufstieg = 'inventar';
          return druecke('i', 'Inventar auf einen regulär trinkbaren Aufstiegstrank prüfen');
        }
        if (buchZiel.test(ziel) && buchErschoepft !== ziel) {
          return druecke('j', 'Notizbuch öffnen');
        }
        if (!buchZiel.test(ziel)) buchErschoepft = '';
        if (!ansage && rueckfrage?.ziel === ziel && s.prompt?.includes(rueckfrage.name)) {
          rueckfrage = null;
          return druecke('e', 'Dieselbe Person nach einer noch offenen Antwort fragen');
        }
        return null;
      }
      if (s.art === 'kessel') {
        const wahl = offen.find((b) => b.brauen && /\bBrauen\b/i.test(b.text) && !/mit Rest/i.test(b.text)
          && (!kesselRezept || b.kontext === kesselRezept));
        if (kampagne && !gebraut && wahl && await waehleKnopf(page, wahl)) {
          gebraut = true;
          inventarPruefen = true;
          return `Aufstiegstrank am Kessel brauen: ${wahl.kontext}`;
        }
        gebraut = false; kesselRezept = '';
        return druecke('Escape', 'Braukessel schließen');
      }
      if (s.art === 'handel') return druecke('Escape', 'Laden verlassen');
      if (kampagne && s.art === 'horchstelle') {
        const hinweis = ziel + ' ' + s.horchhinweise;
        // Gewählte Muster und Richtungen tragen einen gesperrten Knopf. Den
        // sichtbaren Bedeutungstext mit dem Gehörten vergleichen.
        for (const art of ['rufmuster', 'richtung']) {
          const auswahl = s.knoepfe.filter((b) => b[art]).map((b) => ({
            b, passt: treffer([b.text, b.kontext, b.bedeutung].join(' '), hinweis),
          })).sort((a, b) => b.passt - a.passt || Number(b.b.gesperrt) - Number(a.b.gesperrt));
          if (auswahl[0]?.passt && !auswahl[0].b.gesperrt) {
            const b = auswahl[0].b;
            if (await waehleKnopf(page, { ...b, taste: '' })) return `Horchstelle: ${b.kontext || b.text}`;
          }
        }
        const ruf = offen.find((b) => /^Rufen\b/i.test(b.text));
        if (ruf && await waehleKnopf(page, ruf)) return 'Horchstelle: gehörtes Muster rufen';
        return druecke('Escape', 'Horchstelle ohne möglichen Ruf verlassen');
      }
      if (s.art === 'titel') {
        const knopf = offen.find((b) => /^(Neues Spiel|Normal)$/i.test(b.text));
        if (!knopf) return 'Titelmenü lädt';
        return await waehleKnopf(page, knopf, 'ArrowDown') ? `Titelmenü: ${knopf.text}` : 'Titelmenü wechselt';
      }
      if (s.art === 'dialog') {
        // Denselben sichtbaren Fragenkatalog wiedererkennen, auch wenn die Begrüßung wechselt.
        const angebot = offen.filter((b) => b.wahl);
        // Holts Angebot an der Revier-Tür: Ein Neuling hat noch nie gekämpft
        // und sagt nicht „Nein, ich bin schon geübt“.
        const geuebt = b => /ich bin (?:schon|bereits) geübt/i.test(b.text);
        const auswahl = angebot.length > 1 && angebot.some(geuebt) ? angebot.filter(b => !geuebt(b)) : angebot;
        const erneutAnsprechen = s.text?.match(/\bSprich (.+?) noch (?:einmal|mal) an\b/i)?.[1];
        if (erneutAnsprechen && s.name?.includes(erneutAnsprechen)) nochEinmal = s.name;
        // Die Anschuldigung wird schon beim Erteilen des Auftrags angeboten.
        // Zuerst dem Hinweis folgen, erst bei der Rückkehr Bericht erstatten.
        const meldung = auswahl.find(b => /\bich (?:weiß|weiss),? (?:wer|was|wo|wohin|woher|wie|warum)\b/iu.test(b.text));
        const andererAuftrag = meldung && ziel && s.name && !treffer(s.name, ziel);
        const fragen = auswahl.filter(b => {
          if (auswahl.length === 1) return true;
          if (andererAuftrag && b === meldung) return false;
          if (/Etwas schenken/i.test(b.text)) return /schenk/i.test(ziel);
          if (/Übungskampf|beibringen, mich zu verteidigen/i.test(b.text)) return /Train|Übung|verteidig/i.test(ziel);
          return true;
        });
        const schluessel = JSON.stringify([ziel, s.sprecher, fragen.map((b) => b.text)]);
        const wahlen = antworten.get(schluessel) ?? new Map();
        antworten.set(schluessel, wahlen);
        if (!dialogWarOffen) { dialogfolge = []; dialogWarOffen = true; rueckfrage = null; }
        // Wenn eine Frage verschwindet, rücken die übrigen Ziffern auf.
        // Im selben Gespräch ist die Frage unter der neuen Nummer bekannt.
        const frage = text => text.replace(/^\d+\s+/, '');
        const gefragt = b => b.text.includes('?') &&
          dialogfolge.some(w => w.sprecher === s.sprecher && frage(w.text) === frage(b.text));
        const oft = b => wahlen.get(b.text) ?? Number(gefragt(b));
        // Bei sonst gleich passenden Aussagen den zuletzt gelesenen
        // Bestätigungen und Schlüssen folgen. Vermutungen zählen hier nicht.
        const bezeugt = [...geleseneNotizen].filter(n => /^(Bestätigt|Schlussfolgerung):/i.test(n)).slice(-10);
        const belege = new Set(bezeugt.flatMap(woerter).filter(w => w.length >= 4));
        const reihe = fragen.map((b) => ({
          b, oft: oft(b),
          widerspruch: widerspricht(b.text, s.text || '', bezeugt),
          benutzen: !b.text.includes('?') && (b.text.match(/\p{Lu}\p{Ll}{4,}/gu) ?? []).some(w => hilfsmittel.has(w)),
          passt: 3 * treffer(b.text, ziel) + treffer(b.text, s.text || '') + (wortanfang(b.text, s.text || '') ? 0.5 : 0),
          ende: istAbschied(b.text),
          belegt: new Set(woerter(b.text).filter(w => belege.has(w))).size,
          los: zufall(),
        })).sort((a, b) => a.oft - b.oft || Number(a.ende) - Number(b.ende) || Number(a.widerspruch) - Number(b.widerspruch) ||
          Number(b.benutzen) - Number(a.benutzen) || b.passt - a.passt || b.belegt - a.belegt || a.los - b.los);
        // Nach einer Ohnmacht kennt der Spieler die Antworten, mit denen er
        // den Kampf ausgelöst hat. Nur weiterbenutzen, solange sie angeboten werden.
        const wieder = erneut[0];
        const bekannt = wieder?.schluessel === schluessel && fragen.find((b) => b.text === wieder.text);
        // Nach einem Hinweis direkt ins Notizbuch, statt am Ende des
        // Gesprächs beispielsweise wieder das Training zu beginnen.
        // Nach einer Auskunft mit neuem Fernziel keine sachfremde
        // Geschichte anbieten, nur weil sie vor dem Abschied steht.
        const weiterreise = /\s·\s(?!hier\b|…)/iu.test(ziel)
          && s.notizen.some(n => /^Neuer Hinweis:/i.test(n));
        const ausgefragt = reihe.every(r => r.ende || gefragt(r.b) ||
          (weiterreise && !r.b.text.includes('?') && !r.benutzen && !r.passt && !r.belegt));
        const abschied = (buchZiel.test(ziel) || andererAuftrag || nochEinmal || ausgefragt) && reihe.find(r => r.ende)?.b;
        const bericht = meldung && !wahlen.has(meldung.text) && s.name && treffer(s.name, ziel) && meldung;
        const wahl = bekannt || abschied || bericht || reihe[0]?.b;
        if (bekannt) erneut.shift();
        if (!wahl) return 'Gespräch: keine offene Antwort sichtbar';
        if (ziffer(wahl)) await taste(page, wahl.taste);
        else {
          // Bei zweistelligen Nummern unterstützt das Spiel nur den nativen Knopffokus.
          for (let i = 0; i < 70; i++) {
            // Nur den sichtbar markierten Knopf vergleichen, wie ihn der Spieler sieht.
            const fokus = (await liesFenster(page)).knoepfe.find(b => b.wahl && b.fokus)?.text;
            if (fokus === wahl.text) break;
            await taste(page, 'Tab');
          }
          const erreicht = (await liesFenster(page)).knoepfe.find(b => b.wahl && b.fokus)?.text;
          if (erreicht !== wahl.text) return `Antwort nicht fokussierbar: ${wahl.text}`;
          await taste(page, 'Space');
        }
        wahlen.set(wahl.text, (wahlen.get(wahl.text) ?? 0) + 1);
        // Eine eindeutige Antwort wie „Zum Uhrturm.“ kann der Anzeige
        // voraus sein. Nur bereits besuchte Orte mit Tür oder Kutschenhalt
        // verwenden. Ein neuer HUD-Auftrag hat wieder Vorrang.
        const wortlaut = wahl.text.replace(/^\d+\s*/, '');
        const richtung = wortlaut.match(/^(?:zum|zur|nach|ins|in (?:den|die|das))\s+([^.!?]+)[.!]?$/iu)?.[1];
        if (kampagne && richtung && s.name && treffer(s.name, ziel)) {
          // „Zum Nordtor“ kann den Kutschenhalt meinen. Dort nach dem
          // im Gespräch genannten Haus suchen, nicht nach der Rückseite
          // der Tür „Hinaus zum Nordtor“ auf dem Stadtplan.
          const halt = stadtkarte.bekannterHalt(richtung);
          const wege = [...zugaenge].filter(([ort, tuer]) => {
            if (ort === standort) return false;
            if (!halt) return treffer(richtung, ort) && treffer(richtung, tuer.prompt);
            return tuer.karte === halt && woerter(s.text || '').some(w => w.length >= 5 &&
              ort.toLowerCase().includes(w) && tuer.prompt.toLowerCase().includes(w));
          });
          const [ort, tuer] = wege.length === 1 ? wege[0] : [halt];
          if (ort && ort !== standort) {
            ansage = { ort, tuer, halt: tuer?.karte ?? ort, wortlaut, vorher: ziel.split('·')[0].trim() };
          }
        }
        if (s.name && treffer(s.name, ziel)) {
          const ungelesen = fragen.some((b) => !oft(b) && !istAbschied(b.text));
          if (ungelesen) rueckfrage = { name: s.name, ziel, schluessel };
          else if (rueckfrage?.schluessel === schluessel) rueckfrage = null;
        }
        dialogfolge.push({ schluessel, text: wahl.text, sprecher: s.sprecher });
        return `Gespräch ${s.sprecher}: ${wahl.text}`;
      }
      if (s.art === 'buch') {
        if (umgebungLesen) {
          const tab = offen.find(b => b.reiter && /\bAufträge$/i.test(b.text));
          if (tab && !tab.aktiv && await waehleKnopf(page, tab)) return 'Aufträge aufschlagen';
          const fall = offen.find(b => b.hauptauftrag && (umgebungsFall ? b.kontext === umgebungsFall : b.verfolgt))
            ?? (!umgebungsFall && offen.find(b => b.hauptauftrag));
          if (umgebungsFall === null && !fall?.auftragsziel) {
            umgebungsFall = fall?.kontext || '';
            return druecke('PageDown', umgebungsFall
              ? 'Zum Auftrag unter der Überschrift blättern: ' + umgebungsFall
              : 'Zur Liste der Hauptaufträge blättern');
          }
          const hinweis = fall?.auftragsziel?.replace(/^➤\s*/, '');
          if (hinweis?.includes(' · ') && !/genauer umsehen/i.test(hinweis)) spurZiel = hinweis;
          umgebungLesen = false;
          // Nach einer neuen Notiz ohne genaueres Ziel einmal in derselben
          // Akte nachsehen. Der Reiter für einen anderen Fall ist keine Spur.
          const nr = (umgebungsFall || fall?.kontext || aktiverAuftrag).match(fallReiter)?.[1];
          const reiter = offen.find(b => b.reiter && nr && b.text.match(fallReiter)?.[1] === nr);
          if (hinweisBeimUmschauen && !spurZiel && reiter && await waehleKnopf(page, reiter)) {
            hinweisBeimUmschauen = false;
            eigenePruefung = true;
            return 'Neuen Hinweis beim Umschauen prüfen: ' + reiter.text;
          }
          return druecke('j', 'Hauptauftrag beim Umschauen: ' + (hinweis || 'keine weitere Ortsangabe'));
        }
        if (ansage?.buch) {
          const tab = offen.find(b => b.reiter && /\bAufträge$/i.test(b.text));
          if (tab && !tab.aktiv && await waehleKnopf(page, tab)) return 'Aufträge aufschlagen';
          const fall = offen.find(b => b.hauptauftrag);
          ansage.buch = false;
          const stand = fall?.auftragsziel || s.neueSpur || 'keine weitere Ortsangabe';
          return druecke('j', 'Auftragsbuch: ' + stand + ' · Gespräch: ' + ansage.wortlaut);
        }
        if (spurLesen) {
          const tab = offen.find((b) => b.reiter && /\bAufträge$/i.test(b.text));
          if (tab && !tab.aktiv && await waehleKnopf(page, tab)) return 'Aufträge aufschlagen';
          const hauptfall = offen.find((b) => b.hauptauftrag && !b.verfolgt);
          if (hauptfall && await waehleKnopf(page, hauptfall)) {
            aktiverAuftrag = hauptfall.kontext;
            spurZiel = hauptfall.auftragsziel.replace(/^➤\s*/, '');
            spurLesen = false;
            await taste(page, 'j');
            return `Hauptfall verfolgen: ${aktiverAuftrag}`;
          }
          spurZiel ||= (offen.find((b) => b.hauptauftrag && b.verfolgt)?.auftragsziel || s.neueSpur || '').replace(/^➤\s*/, '');
          if (!spurZiel && spurSeiten++ < 2) return druecke('PageDown', 'Auftragsbuch nach einer neuen Spur durchsehen');
          spurLesen = false;
          if (!spurZiel && auftraggeber) {
            spurZiel = auftraggeber;
            return druecke('j', 'Kein neuer Hauptfall. Nachfragen bei ' + auftraggeber);
          }
          return druecke('j', spurZiel ? `Spur aus dem Auftragsbuch: ${spurZiel}` : 'Auftragsbuch ohne neue Ortsangabe schließen');
        }
        if (kampagne && aufstieg === 'inventar') {
          const trank = offen.find((b) => b.trank);
          if (trank && await waehleKnopf(page, trank)) {
            aufstieg = null;
            return `Aufstiegstrank trinken: ${trank.kontext}`;
          }
          const kategorie = offen.find((b) => b.kategorie && /Tränke.*Heilmittel/i.test(b.text));
          if (kategorie && !kategorie.aktiv && await waehleKnopf(page, kategorie, 'ArrowDown')) {
            return 'Inventar: Tränke und Heilmittel prüfen';
          }
          const pfad = offen.find((b) => b.reiter && /\bPfad$/i.test(b.text));
          if (pfad && await waehleKnopf(page, pfad)) {
            aufstieg = 'pfad';
            return 'Pfadseite mit den bekannten Formeln aufschlagen';
          }
          aufstieg = null;
          return druecke('j', 'Inventar schließen');
        }
        if (kampagne && aufstieg === 'pfad') {
          sequenz = Number(s.pfad?.match(/Sequenz\s+(\d+)/i)?.[1]) || (/keinen Trank getrunken/i.test(s.hilfe) ? 10 : sequenz);
          if (/Nachtmarkt/i.test(s.hilfe) && /Kessel/i.test(s.hilfe)) kesselOrt = 'Nachtmarkt';
          // Am Ende der Pfadseite stehen die Formeln. Mit Fokus auf dem
          // ersten Reiter bringt ↑ den sichtbaren Fokus zum letzten Knopf.
          const schliessen = s.knoepfe.find((b) => /^Schließen\b/i.test(b.text) && b.fokus);
          if (!schliessen) { aufstieg = 'formeln'; return druecke('ArrowUp', 'Zur Formelliste am Seitenende blättern'); }
          aufstieg = 'formeln';
        }
        if (kampagne && aufstieg === 'formeln') {
          const rezept = s.rezepte.find((r) => r.fertig && (sequenz === null || r.seq === sequenz - 1));
          kesselRezept = rezept?.name ?? '';
          aufstieg = null;
          return druecke('j', rezept ? `Zutaten für ${rezept.name} vollständig: Kessel suchen` : 'Pfadseite nach Prüfung der Zutaten schließen');
        }
        if (!buchZiel.test(ziel) && !eigenePruefung) return druecke('j', 'Notizbuch nach neuem Wegweiser schließen');
        const vorgabe = eigenePruefung ? null : (ziel + ' ' + aktiverAuftrag).match(fallReiter)?.[1]?.toUpperCase();
        eigenePruefung = false;
        // Neue Reiter verschieben die Tastenziffer, nicht die Fallnummer.
        const aktenname = b => b.text.replace(/^\d+\s+/, '');
        const akten = offen.filter((b) => b.reiter && fallReiter.test(b.text) && !erschoepfteAkten.has(aktenname(b)));
        const passend = akten.find((b) => b.text.match(fallReiter)[1].toUpperCase() === (kampagne ? vorgabe : '1'));
        const auftrag = offen.find((b) => b.offeneAkte && b.kontext && aktiverAuftrag === b.kontext);
        if (kampagne && !akte && auftrag && !passend && await waehleKnopf(page, auftrag)) {
          akte = auftrag.kontext;
          return `Schlüsse zum sichtbaren Auftrag: ${akte}`;
        }
        const reiter = passend ?? akten.find((b) => b.aktiv) ?? akten.at(-1);
        if (reiter) akte = aktenname(reiter);
        if (reiter && !reiter.aktiv) {
          await waehleKnopf(page, reiter);
          return `Fallakte öffnen: ${reiter.text}`;
        }
        if (!akte && !s.knoepfe.some(b => b.fakt)) { buchErschoepft = ziel; return druecke('j', 'Keine offene Fallakte sichtbar'); }
        const gelesen = await liesAkte(page, s, JSON.stringify([akte, ziel]));
        if (gelesen.art !== 'buch') return 'Fallakte wurde geschlossen';
        const alle = [...bekannteFakten.values()].filter(b => !b.widerlegt);
        const auto = [...offen, ...gelesen.knoepfe].find((b) => !b.gesperrt && /^Auto-Verknüpfen\b/i.test(b.text));
        if (auto && !automatischVerknuepft.has(akte)) {
          automatischVerknuepft.add(akte);
          await taste(page, 'a');
          return `Auto-Verknüpfen in der Fallakte · ${await kontrolliereVerbindung(page, ziel)}`;
        }
        // Am Rand ist nur die Position bekannt. Die letzte von sieben
        // Karten ist nicht die letzte von acht oder die eines anderen Falls.
        const karte = b => JSON.stringify([akte, b.angeschnitten ? umfang : b.aussage]);
        const id = paar => JSON.stringify(paar.map(karte).sort());
        const versuche = (automatischVerknuepft.has(akte) ? [] : alle).flatMap((a, i) => alle.slice(i + 1).map((b) => [a, b]))
          .filter((p) => !paare.has(id(p)));
        const thema = ziel + ' ' + aktiverAuftrag;
        // Zwei unbenutzte Aussagen bevorzugen. Mehrere gemeinsame
        // Begriffe können trotzdem auf einen früheren Beleg verweisen.
        // Erwähnt eine Aussage den letzten Schluss und die andere die
        // gerade gehörte Auskunft? Längere Hauptwörter sind gute Anker.
        const nennt = (b, text) => (b.aussage.match(/\p{Lu}\p{L}{4,}/gu) ?? []).some(w => text.includes(w));
        const verbindet = (a, b) => nennt(a, letzterSchluss) && nennt(b, letzterHinweis);
        const bewertePaar = ([a, b]) => paarWert(a, b, thema)
          + (!verknuepft.has(karte(a)) && !verknuepft.has(karte(b)) ? 4 : 0)
          + (verbindet(a, b) || verbindet(b, a) ? 6 : 0);
        const paar = versuche.map(p => ({ p, wert: bewertePaar(p) })).sort((a, b) => b.wert - a.wert)[0]?.p;
        if (paar) {
          for (const b of paar) {
            const dieselbe = e => b.angeschnitten ? e.angeschnitten : e.aussage === b.aussage;
            const ok = await waehleKnopf(page, b);
            const nach = await liesFenster(page);
            if (!ok || !nach.knoepfe.some(e => dieselbe(e) && e.aktiv)) {
              // Beim Neuzeichnen kann ein Knopf aus dem Bild rücken. Über
              // die normale Tastatur zurück zur markierten Aussage blättern.
              let markierung = false;
              for (let i = 0; ok && i < 35; i++) {
                const blick = await liesBuchseite(page);
                const eintrag = blick.knoepfe.find(dieselbe);
                if (eintrag) { markierung = eintrag.aktiv; break; }
                if (blick.feldFokus) await taste(page, 'Escape');
                await taste(page, 'ArrowDown');
              }
              if (!markierung) { leseKontext = ''; await taste(page, 'j'); return `Markierung nicht bestätigt: ${b.aussage || b.text}`; }
            }
          }
          await taste(page, 'v');
          paare.add(id(paar));
          const rueckmeldung = await kontrolliereVerbindung(page, ziel, paar.map(karte));
          return `Verknüpfen: „${paar[0].aussage || paar[0].text}“ + „${paar[1].aussage || paar[1].text}“${rueckmeldung ? ' · ' + rueckmeldung : ''}`;
        }
        erschoepfteAkten.add(akte);
        if (!kampagne || !akten.some((b) => !erschoepfteAkten.has(aktenname(b)))) buchErschoepft = ziel;
        akte = '';
        return druecke('j', 'Notizbuch schließen');
      }
      if (s.art === 'karte') {
        return await stadtkarte.schritt(page, s, ziel, ansage?.halt, standort) ?? druecke('Escape', 'Stadtkarte schließen');
      }
      if (s.art === 'text') {
        // Die Kampftafel ist schon lesbar, während sie den ersten
        // Tastendruck noch verwirft. Erst nach der Einblendung bestätigen.
        if (/^(Sieg|Ohnmacht):/i.test(s.titel)) await page.waitForTimeout(340);
        const weiter = await druecke('e', `Weiter: ${s.titel || s.text.slice(0, 65)}`);
        if (s.ort && /^Unterwegs:/i.test(s.titel)) await warteAufOrtswechsel(page, s.ort);
        return weiter;
      }
      return druecke('Escape', `Fenster schließen: ${s.titel || s.art}`);
    },
  };
}
