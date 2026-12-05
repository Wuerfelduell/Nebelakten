import { erstelleProfil } from './profile.mjs';
import { setTimeout as warte } from 'node:timers/promises';

// Dieser Leser läuft im Browser. Der Bot verändert die Szene ausschließlich über die Tastatur.
function kampfbild() {
  const szene = window.__nebel?.ui.combatScene;
  const fenster = document.querySelector('.combat');
  if (!szene || !fenster?.getClientRects().length) return null;
  const text = (selektor) => fenster.querySelector(selektor)?.innerText.trim() ?? '';
  const jetzt = performance.now();
  const phase = szene.phase;
  const balken = phase === 'qte' ? szene.qte?.bar : null;
  const hp = text('.cb-player .cb-hp').split('/').map(Number);
  const nervenleiste = fenster.querySelector('.cb-player .hudbar.nerves .hudmeter');
  const nervenBreite = nervenleiste?.getBoundingClientRect().width;
  const clip = nervenleiste?.querySelector('.hudclip')?.getBoundingClientRect().width;
  const gegner = text('.cb-enemy .cb-name');
  const ringe = (szene.hits ?? []).filter(h => jetzt >= h.impact - h.ring.lead);
  return {
    jetzt, ursprung: performance.timeOrigin, phase, gegner, name: gegner.replace(/\s*·\s*\d+\s*\/\s*\d+\s*$/, '').trim(),
    boss: /\bBoss\b/i.test(text('.cb-tags')), leben: hp[0] / hp[1],
    // Beim sichtbaren Balken sind sieben von 64 Grafikpixeln der linke Rahmen.
    nervenErschoepft: nervenBreite > 0 && clip / nervenBreite < (7 + 5.2) / 64,
    uebung: text('.cb-lehre b'), meldung: text('.cb-text'),
    // Nach dem ersten Erscheinen ist die Einschlagzeit des Rings als Eingabe erlaubt.
    ringe: phase === 'enemy' ? ringe.filter(h => !h.by[1]?.result).map(h => h.impact) : [],
    balken: balken && { start: balken.start, dauer: balken.dur, mitte: balken.zone.center, fertig: balken.done },
    // Nur für die Statistik: tatsächlich ausgewertete, am Bildschirm angezeigte Resultate.
    treffer: ringe.filter(h => h.by[1]?.applied).map(h => [h.impact, h.by[1].result]),
    wertung: balken?.done ? [balken.start, balken.grade] : null,
  };
}

function menuebild() {
  const menue = document.querySelector('.combat .cb-menu');
  const liste = menue?.querySelector('.choices');
  if (!liste) return { eintraege: [], mehr: false };
  const rahmen = liste.getBoundingClientRect();
  const eintraege = [];
  for (const knopf of liste.querySelectorAll('button:enabled')) {
    const r = knopf.getBoundingClientRect();
    if (!r.width || !r.height || r.top >= rahmen.bottom || r.bottom <= rahmen.top) continue;
    const name = knopf.querySelector('.tile-name')?.innerText.trim() ??
      Array.from(knopf.childNodes).filter(k => k.nodeType === Node.TEXT_NODE).map(k => k.textContent).join('').trim();
    eintraege.push({
      name, taste: knopf.querySelector('.key')?.innerText.trim(),
      vorschau: knopf.querySelector('.pv')?.innerText.trim() ?? '',
      markiert: menue.classList.contains('keyboard-focus') && knopf.classList.contains('pad-sel'),
    });
  }
  return { eintraege, mehr: liste.scrollTop + liste.clientHeight < liste.scrollHeight - 2 };
}

async function druecke(page, taste) {
  await page.keyboard.down(taste);
  await page.keyboard.up(taste);
}

// Eine normale Taste zum vorher abgeschätzten Zeitpunkt drücken. Kein weiterer Bildschirmabruf
// zwischen fälligem Termin und Tastendruck. Die Zustellzeit von Playwright ist kein Profilfehler.
async function taktDruck(page, taste, bild, ziel, laufzeit) {
  const messung = await page.evaluateHandle(() => {
    const messwert = {};
    window.addEventListener('keydown', () => { messwert.zeit = performance.now(); }, { once: true, capture: true });
    return messwert;
  });
  try {
    const termin = bild.ursprung + ziel;
    const echtJetzt = () => performance.timeOrigin + performance.now();
    const rest = Math.min(ziel - bild.jetzt, termin - echtJetzt() - laufzeit);
    if (rest > 0) await warte(rest);
    const ab = echtJetzt();
    await druecke(page, taste);
    const ankunft = await messung.evaluate(m => m.zeit);
    if (!Number.isFinite(ankunft)) throw new Error('Browser hat den Kampf-Tastendruck nicht empfangen.');
    return {
      abweichung: Math.round(ankunft - ziel),
      laufzeit: Math.max(0, Math.min(250, (laufzeit + bild.ursprung + ankunft - ab) / 2)),
    };
  } finally { await messung.dispose(); }
}

async function liesUntermenue(page, tasten) {
  const gesehen = new Map();
  const marken = new Set();
  for (;;) {
    const { eintraege, mehr } = await page.evaluate(menuebild);
    for (const eintrag of eintraege) gesehen.set(eintrag.name, eintrag);
    const marke = eintraege.find(e => e.markiert)?.name;
    if (!mehr || (marke && marken.has(marke))) break;
    if (marke) marken.add(marke);
    await tasten('ArrowRight');
    if (!marke && !(await page.evaluate(menuebild)).eintraege.some(e => e.markiert)) break;
  }
  return [...gesehen.values()];
}

async function waehleEintrag(page, eintrag, tasten) {
  if (eintrag.taste && /^[1-9]$/.test(eintrag.taste)) { await tasten(eintrag.taste); return; }
  // Ab der zehnten Fertigkeit gibt es keine Ziffer mehr. Pfeiltasten scrollen die Auswahl ins Bild.
  const gesehen = new Set();
  for (;;) {
    await tasten('ArrowRight');
    const bild = await page.evaluate(menuebild);
    const marke = bild.eintraege.find(e => e.markiert)?.name;
    if (marke === eintrag.name) { await tasten('Enter'); return; }
    if (!marke || gesehen.has(marke)) throw new Error(`Kampfauswahl nicht erreichbar: ${eintrag.name}`);
    gesehen.add(marke);
  }
}

function schadenswert(e) {
  const m = e.vorschau.match(/^≈\s*(\d+)(?:\s*[–-]\s*(\d+))?(?:\s*×\s*(\d+))?/);
  if (m) return ((Number(m[1]) + Number(m[2] ?? m[1])) / 2) * Number(m[3] ?? 1);
  const brand = e.vorschau.match(/^Brand (\d+)×(\d+)/);
  return brand ? Number(brand[1]) * Number(brand[2]) : 0;
}

async function menuezug(page, bild, profil, aktion) {
  const tasten = async (taste) => {
    await page.waitForTimeout(profil.reaktion());
    await druecke(page, taste);
  };
  const { eintraege } = await page.evaluate(menuebild);
  const angriff = eintraege.find(e => /^(Angriff|Schattenattacke)$/.test(e.name));
  const fertigkeiten = eintraege.find(e => e.name === 'Fertigkeiten');
  const gegenstaende = eintraege.find(e => e.name === 'Gegenstände');
  const gegenstandsuebung = /Übung .*Gegenstände/.test(bild.uebung);
  if (gegenstaende && (gegenstandsuebung || bild.leben < 0.4)) {
    await waehleEintrag(page, gegenstaende, tasten);
    const liste = await liesUntermenue(page, tasten);
    const verband = liste.find(e => /verband/i.test(e.name));
    const trank = liste.find(e => /heiltrank|heiltonikum|tonikum/i.test(e.name));
    const heilung = gegenstandsuebung ? verband ?? trank : trank ?? verband;
    if (heilung) {
      aktion(`Gegenstand: ${heilung.name}`);
      await waehleEintrag(page, heilung, tasten);
      return heilung === trank ? 'trank' : 'verband';
    }
    await tasten('Escape');
  }
  const grunduebung = /Übung .*: (Angriff|Ausweichen|Parieren)$/.test(bild.uebung);
  if (fertigkeiten && !grunduebung) {
    await waehleEintrag(page, fertigkeiten, tasten);
    const liste = await liesUntermenue(page, tasten);
    const beste = liste.filter(e => schadenswert(e) > 0).sort((a, b) => schadenswert(b) - schadenswert(a))[0];
    if (beste && (!angriff || /Übung .*Fertigkeiten/.test(bild.uebung) || schadenswert(beste) >= schadenswert(angriff))) {
      aktion(`Fertigkeit: ${beste.name} (${beste.vorschau})`);
      await waehleEintrag(page, beste, tasten);
      return;
    }
    await tasten('Escape');
  }
  const wahl = angriff ?? eintraege.find(e => /^Zug (aussetzen|beenden)/.test(e.name));
  if (wahl) {
    aktion(`Kampfmenü: ${wahl.name}`);
    await waehleEintrag(page, wahl, tasten);
  }
}

export function erstelleKampfspieler({ profil: name = 'normal', seed = 1, aktion = () => {}, beiBeginn } = {}) {
  const profil = erstelleProfil(name, seed);
  const kaempfe = [];
  const niederlagen = new Map();
  return {
    wand: null, stau: null, letzterAusgang: null, letzterGegner: null, letzteId: null,
    bericht() {
      const jeGegner = new Map();
      for (const k of kaempfe) {
        const gruppe = jeGegner.get(k.gegner) ?? {
          gegner: k.gegner, boss: k.boss, versuche: 0, siege: 0, ausgaenge: [],
          schlaege: 0, abgewehrt: 0, kassierteTreffer: 0, traenke: 0, verbaende: 0,
          angriffe: { meister: 0, perfect: 0, good: 0, miss: 0 }, zustellversatzMs: [],
        };
        gruppe.versuche++;
        if (k.ausgang === 'Sieg') gruppe.siege++;
        gruppe.ausgaenge.push(k.ausgang);
        gruppe.traenke += k.traenke;
        gruppe.verbaende += k.verbaende;
        for (const ergebnis of k.treffer.values()) {
          gruppe.schlaege++;
          if (ergebnis === 'dodge' || ergebnis === 'parry') gruppe.abgewehrt++;
          else gruppe.kassierteTreffer++;
        }
        for (const wert of k.wertungen.values()) gruppe.angriffe[wert]++;
        gruppe.zustellversatzMs.push(...k.zustellversatz);
        gruppe.abwehrquote = gruppe.schlaege ? gruppe.abgewehrt / gruppe.schlaege : null;
        gruppe.siegquote = gruppe.siege / gruppe.versuche;
        jeGegner.set(k.gegner, gruppe);
      }
      return [...jeGegner.values()];
    },
    async spieleSchritt(page) {
      let bild = await page.evaluate(kampfbild);
      if (!bild) return false;
      await beiBeginn?.(page);
      const k = { gegner: bild.name || 'Unbekannt', boss: bild.boss, ausgang: 'Laufend', traenke: 0, verbaende: 0, treffer: new Map(), wertungen: new Map(), zustellversatz: [] };
      this.letzterAusgang = null;
      this.letzterGegner = k.gegner;
      this.letzteId = null;
      kaempfe.push(k);
      aktion(`Kampf gegen ${k.gegner}`);
      let laufzeit = 0;
      const gedrueckt = new Set();
      let beleg, fortschritt = Date.now(), abgang = false;
      while (bild) {
        for (const [zeit, ergebnis] of bild.treffer) k.treffer.set(zeit, ergebnis);
        if (bild.wertung) k.wertungen.set(...bild.wertung);
        // Ein neuer Takt allein setzt die Frist nicht zurück. Auch ein Kampf, der immer
        // wieder wirkungslos ins Menü zurückkehrt, muss als Stillstand auffallen.
        const neu = [bild.gegner, bild.leben, bild.uebung, abgang].join('|');
        if (neu !== beleg) { fortschritt = Date.now(); beleg = neu; }
        if (Date.now() - fortschritt >= 180000) {
          this.stau = `Kampf gegen ${k.gegner} steht seit drei Minuten: ${bild.phase}, ${bild.meldung}`;
          return true;
        }
        if (bild.phase === 'intro') {
          await page.waitForTimeout(profil.reaktion());
          await druecke(page, 'e');
        } else if (bild.phase === 'menu') {
          const mittel = await menuezug(page, bild, profil, aktion);
          if (mittel && (await page.evaluate(kampfbild))?.phase === 'anim') {
            if (mittel === 'trank') k.traenke++; else k.verbaende++;
          }
        } else if (bild.phase === 'over') {
          if (!abgang) {
            k.ausgang = bild.meldung.split('!')[0].trim();
            this.letzterAusgang = k.ausgang;
            // Erst nach dem sichtbaren Ergebnis: Kennung zur Ablage des Messberichts.
            this.letzteId = await page.evaluate(() => window.__nebel?.ui.combatScene?.encounterId ?? null);
            const abgewehrt = [...k.treffer.values()].filter(r => r === 'dodge' || r === 'parry').length;
            aktion(`Kampfende: ${k.ausgang} · ${k.gegner} · ${abgewehrt}/${k.treffer.size} abgewehrt`);
            const serie = k.ausgang === 'Ohnmacht' ? (niederlagen.get(k.gegner) ?? 0) + 1 : 0;
            niederlagen.set(k.gegner, serie);
            if (serie >= 3) this.wand = k.gegner;
            abgang = true;
          }
          await page.waitForTimeout(profil.reaktion());
          // Während des Ausblendens bleibt die Phase kurz auf „over“.
          if ((await page.evaluate(kampfbild))?.phase === 'over') await druecke(page, 'e');
        } else if (bild.phase === 'qte' || bild.phase === 'enemy') {
          const angriff = bild.phase === 'qte';
          const parade = !/nicht parierbar/i.test(bild.meldung) && (/Übung .*Parieren/.test(bild.uebung) || bild.nervenErschoepft);
          const b = bild.balken;
          const signale = angriff ? (b && !b.fertig ? [b.start] : []) : bild.ringe;
          for (const signal of signale) {
            if (gedrueckt.has(signal)) continue;
            const ziel = angriff ? b.start + b.dauer * b.mitte + profil.angriffsfehler(b.dauer) : signal + profil.abwehrfehler(parade);
            gedrueckt.add(signal);
            const taste = angriff ? 'e' : parade ? 'f' : 'Space';
            const messung = await taktDruck(page, taste, bild, Math.max(bild.jetzt + profil.reaktion(), ziel), laufzeit);
            laufzeit = messung.laufzeit;
            k.zustellversatz.push(messung.abweichung);
            aktion(angriff ? 'Angriff im Takt (E)' : parade ? 'Parade (F)' : 'Ausweichen (Leertaste)');
            break;
          }
        }
        await warte(35);
        bild = await page.evaluate(kampfbild);
      }
      return true;
    },
  };
}
