// Das Spiel zeichnet Leiste und Ring in seine normale Phaser-Szene. Der Bot erkennt nur die
// Pixel des decodierten Gastvideos; Sollzeitpunkte und Hostuhr erreichen den Gast nie.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { QTE } from '../../src/core/Combat.js';
import { taktAnzeige } from '../../src/world/taktAnzeige.js';

function beobachteVideo({ art, mitte, kopieren }) {
  const v = document.querySelector('.net-video');
  const c = document.createElement('canvas');
  // Nur die Leiste bzw. der Zielkreis muss vom Videoframe in den CPU-Speicher.
  const region = art === 'Takt' ? { x: 138, y: 91, w: 205, h: 16 } :
    { x: mitte.x - 39, y: mitte.y - 39, w: 79, h: 79 };
  c.width = region.w; c.height = region.h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  let callback, animation, intervall, letztePts, abgeschlossen = false, wartet = false;
  let erstesCompositorBild, letztesCompositorBild, goldmitte, letztesX, letzterRtp, linkerStart;
  let linkerZeiger = false, ringGesehen = false;
  const zaehler = window.__botZaehler = { beobachtet: 0, compositor: 0, rvfc: 0 };
  window.__botBild = null;
  window.__botGrund = null;
  const spur = window.__botSpur = [], goldmitten = [];
  const kreis = Array.from({ length: 32 }, (_, i) => [Math.cos(i * Math.PI / 16), Math.sin(i * Math.PI / 16)]);
  window.__botTaste = new Promise(resolve => {
    const ende = wert => {
      abgeschlossen = true;
      clearTimeout(timer); clearInterval(intervall);
      cancelAnimationFrame(animation); v.cancelVideoFrameCallback(callback);
      resolve(wert);
    };
    const timer = setTimeout(() => ende(false), 3500);
    const auswerten = (quelle, { expectedDisplayTime, captureTime, receiveTime, rtpTimestamp, presentedFrames }) => {
      const beginn = performance.now(), sx = v.videoWidth / 480, sy = v.videoHeight / 270;
      ctx.drawImage(quelle, region.x * sx, region.y * sy, region.w * sx, region.h * sy, 0, 0, region.w, region.h);
      const pixel = ctx.getImageData(0, 0, c.width, c.height).data;
      const punkt = { aufnahme: performance.timeOrigin + captureTime, anzeige: performance.timeOrigin + expectedDisplayTime,
        rtpTimestamp, presentedFrames, lesen: performance.now() - beginn, callbackVersatz: beginn - expectedDisplayTime, pixel: kopieren ? pixel : undefined };
      spur.push(punkt);
      const farbe = (x, y) => ((Math.round(y) - region.y) * c.width + Math.round(x) - region.x) * 4;
      const gold = p => pixel[p] > 170 && pixel[p + 1] > 140 && pixel[p + 1] - pixel[p + 2] > 28;
      let passt = false;
      if (art === 'Takt') {
        // Zwischen Aktionen ist an derselben Stelle nur die Kulisse zu sehen.
        // Links vom frühesten Goldkern ist die gezeichnete Leiste einfarbig grau.
        const leiste = [150, 166, 182, 198, 214].filter(x => {
          const p = farbe(x, 100);
          return pixel[p] < 105 && pixel[p + 1] < 105 && pixel[p + 2] < 115;
        });
        if (leiste.length < 3) { punkt.arbeit = performance.now() - beginn; return; }
        // Der weiße Zeiger bleibt nach VP8 oft als bläulich-weißer Strich.
        // Er ragt oben UND unten aus der Leiste; Gold, Rot und Kulisse allein tun das nicht.
        const ziel = [], staerke = [];
        for (let x = 138; x <= 342; x++) {
          const blau = y => pixel[farbe(x, y) + 2];
          const rand = (blau(93) + blau(94) + blau(105) + blau(106)) / 4;
          const innen = (blau(98) + blau(99) + blau(100) + blau(101) + blau(102)) / 5;
          staerke.push(Math.min(rand, innen));
          if (gold(farbe(x, 100))) ziel.push(x);
        }
        if (ziel.length >= 5 && ziel.at(-1) - ziel[0] < 28) {
          goldmitten.push((ziel[0] + ziel.at(-1)) / 2);
          if (goldmitten.length > 9) goldmitten.shift();
          goldmitte = [...goldmitten].sort((a, b) => a - b)[Math.floor(goldmitten.length / 2)];
        }
        const hell = Math.max(...staerke), i = staerke.indexOf(hell);
        let links = i, rechts = i;
        while (links && staerke[links - 1] >= .92 * hell) links--;
        while (rechts + 1 < staerke.length && staerke[rechts + 1] >= .92 * hell) rechts++;
        // Das heruntergerechnete Video enthält bis zu vier Pixel breite Wiederholungen.
        // Nur eine beidseitig freistehende Linie ist eine sichtbare Gelegenheit.
        const neben = Math.max(staerke[Math.max(0, links - 3)], staerke[Math.min(staerke.length - 1, rechts + 3)]);
        if (Number.isFinite(goldmitte) && hell >= 105 && hell - neben > 30 && rechts - links < 7) {
          const x = 138 + (links + rechts) / 2;
          // Während des Vorlaufs kann der vergraute Goldkern selbst wie eine weiße
          // Linie aussehen. Der echte Zeiger durchquert zuerst den linken Leistenabschnitt.
          if (x <= 225) {
            if (linkerStart != null && x >= linkerStart + 4) linkerZeiger = true;
            linkerStart = Math.min(linkerStart ?? x, x);
          }
          const fortschritt = ((rtpTimestamp - letzterRtp) | 0) / 90;
          // Ein Zeiger kann selbst im kürzesten Takt (750 ms auf 200 px) nicht
          // von links ins Gold springen. Die Toleranz deckt die Rasterung zweier Bilder ab.
          const bewegung = letzterRtp == null || !Number.isInteger(rtpTimestamp) ||
            x >= letztesX - 4 && x <= letztesX + Math.max(0, fortschritt) * 200 / 750 + 6;
          if (linkerZeiger && bewegung) {
            punkt.zeiger = x; punkt.goldmitte = goldmitte; letztesX = x; letzterRtp = rtpTimestamp;
          }
          // Der sichtbare Zeiger muss bis auf seine eigene Breite an die Goldmitte
          // reichen. Die Abtastung des dekodierten Rasters trägt höchstens einen Pixel bei.
          const toleranz = 4 + Math.min(1, .5 / sx);
          if (punkt.zeiger != null && x > goldmitte + toleranz) {
            punkt.arbeit = performance.now() - beginn;
            window.__botGrund = 'Goldzentrum im Video übersprungen (' + (x - goldmitte).toFixed(1) + ' px)';
            ende(false); return;
          }
          passt = punkt.zeiger != null && Math.abs(x - goldmitte) <= toleranz;
        }
      } else {
        // Die farbige Kreislinie schließt sich am festen Zielkreis mit Radius 16.
        // Bei schmaler TURN-Auflösung mischt der Encoder die Kreisfarbe mit dem
        // Hintergrund. Verglichen wird die Kreislinie mit ihren radialen Nachbarpixeln.
        const punkte = (radius, nurGold) => {
          let treffer = 0, sektoren = 0;
          for (let i = 0; i < kreis.length; i++) {
            const [dx, dy] = kreis[i];
            const ort = r => farbe(mitte.x + dx * r, mitte.y + dy * r);
            const p = ort(radius), a = ort(radius - 3), b = ort(radius + 3);
            const r = pixel[p], g = pixel[p + 1], blau = pixel[p + 2];
            if (r <= 90 || !(r > g + 5 && g > blau + 8 || !nurGold && r > g + 35)) continue;
            const summe = j => pixel[j] + pixel[j + 1] + pixel[j + 2];
            if (r + g + blau - (summe(a) + summe(b)) / 2 <= 54) continue;
            treffer++; sektoren |= 1 << (i >> 3);
          }
          // Helle Stellen auf der Spielfigur bilden höchstens einen kurzen Kreisbogen.
          return [7, 11, 13, 14, 15].includes(sektoren) ? treffer : 0;
        };
        if (!ringGesehen) for (let r = 17; r <= 35 && !ringGesehen; r++) ringGesehen = punkte(r, false) >= 10;
        punkt.goldpunkte = Math.max(punkte(15, true), punkte(16, true), punkte(17, true));
        const aussen = Math.max(...[18, 19, 20, 21, 22, 23].map(r => punkte(r, true)));
        passt = ringGesehen && punkt.goldpunkte >= 10 && punkt.goldpunkte >= aussen - 3;
      }
      punkt.arbeit = performance.now() - beginn;
      if (!passt) return;
      wartet = true;
      const code = art === 'Takt' ? 'KeyE' : 'KeyF';
      // Chromium kann den Callback vor dem Präsentationszeitpunkt des erkannten Bildes liefern.
      const druecken = () => {
        if (abgeschlossen) return;
        const g = window.__nebel.ui.netGuestConn, jetzt = performance.now(), ursprung = performance.timeOrigin;
        if (!g.messung || g.status !== 'connected') { ende(false); return; }
        // Ein zwischen Erkennung und VSync gewechseltes Bild kann keinen Druck auf
        // das alte Ziel rechtfertigen. Der Beobachter prüft dann das nächste Bild.
        if (rtpTimestamp != null && g.messung.tastenBildRtp(jetzt, v) !== rtpTimestamp) { wartet = false; return; }
        window.__botBild = { taste: ursprung + jetzt, anzeige: ursprung + expectedDisplayTime,
          aufnahme: ursprung + captureTime, empfang: ursprung + receiveTime, zeiger: letztesX, goldmitte,
          letztesBild: g.messung.bilder.at(-1), tastenAlter: g.messung.tastenAlter?.(jetzt, g.quality.netRtt) };
        for (const type of ['keydown', 'keyup']) {
          window.dispatchEvent(new KeyboardEvent(type, { code, key: code.slice(-1).toLowerCase(), bubbles: true, cancelable: true }));
        }
        ende(true);
      };
      const bisAnzeige = expectedDisplayTime - performance.now();
      if (bisAnzeige > 0) setTimeout(druecken, Math.ceil(bisAnzeige));
      else druecken();
    };
    // rVFC darf Bilder überspringen und das nächste Bild schon vor dem VSync melden.
    // Zusätzliche Abtastungen lesen ausschließlich den aktuellen Frame des Videoelements.
    // Eine zwischen Callbacks gefundene RTP-ID muss auf dem bestätigten Präsentationsraster liegen.
    const lesen = meta => {
      if (abgeschlossen || wartet || v.readyState < 2) return;
      let bild;
      try {
        if (typeof VideoFrame === 'function') bild = new VideoFrame(v);
        const pts = bild?.timestamp, rtp = bild?.metadata?.().rtpTimestamp;
        if (pts != null && pts === letztePts) return;
        const gemeldet = meta && (!bild || Math.abs(pts - meta.mediaTime * 1e6) < 1000) &&
          (rtp == null || rtp === meta.rtpTimestamp);
        const jetzt = performance.now();
        if (!gemeldet && (!Number.isInteger(rtp) || window.__nebel.ui.netGuestConn.messung?.tastenBildRtp(jetzt, v) !== rtp)) return;
        letztePts = pts;
        zaehler.beobachtet++;
        auswerten(bild ?? v, gemeldet ? meta : { expectedDisplayTime: jetzt, rtpTimestamp: rtp });
      } finally { bild?.close(); }
    };
    const frame = (_, meta) => {
      callback = v.requestVideoFrameCallback(frame);
      erstesCompositorBild ??= meta.presentedFrames;
      letztesCompositorBild = meta.presentedFrames;
      zaehler.compositor = letztesCompositorBild - erstesCompositorBild + 1;
      zaehler.rvfc++;
      lesen(meta);
    };
    callback = v.requestVideoFrameCallback(frame);
    if (typeof globalThis.VideoFrame?.prototype.metadata === 'function') {
      const animationLesen = () => { animation = requestAnimationFrame(animationLesen); lesen(); };
      animation = requestAnimationFrame(animationLesen);
      intervall = setInterval(() => lesen(), 6);
    }
  });
}

// Erst NACH dem Urteil das Video mit der Sollzeit vergleichen. Die echten Bildausschnitte
// zeigen bei Bedarf, ob ein Bild aus dem Zeitfenster fehlte oder die Pixelerkennung versagte.
function taktZeitAmPixel(x, zone, start, dauer) {
  const pos = Math.max(0, Math.min(1, (x - 140) / 200));
  let links = 0, rechts = 1;
  for (let i = 0; i < 24; i++) {
    const mitte = (links + rechts) / 2;
    if (taktAnzeige(mitte, zone) < pos) links = mitte;
    else rechts = mitte;
  }
  return start + (links + rechts) / 2 * dauer;
}

async function bildspur(guest, { art, anker, soll, datei }) {
  const { fenster, bild } = await guest.evaluate(({ art, anker, soll, mitBild }) => {
    const spur = window.__botSpur;
    const abstand = f => {
      if (anker && Number.isInteger(f.rtpTimestamp)) {
        return anker.zeit - soll + ((f.rtpTimestamp - anker.rtpTimestamp) | 0) / 90;
      }
      return f.aufnahme - soll;
    };
    const fenster = spur.map(f => ({ ms: Math.round(abstand(f)), zeiger: f.zeiger, ziel: f.goldmitte,
      ring: f.goldpunkte, bild: f.presentedFrames, lesen: f.lesen, arbeit: f.arbeit, callbackVersatz: f.callbackVersatz })).filter(f => Math.abs(f.ms) <= 140);
    let bild;
    const nah = spur.filter(f => Number.isFinite(abstand(f))).sort((a, b) => Math.abs(abstand(a)) - Math.abs(abstand(b)))[0];
    if (mitBild && nah?.pixel) {
      const c = document.createElement('canvas');
      c.width = art === 'Takt' ? 205 : 79; c.height = art === 'Takt' ? 16 : 79;
      c.getContext('2d').putImageData(new ImageData(nah.pixel, c.width, c.height), 0, 0);
      bild = c.toDataURL().split(',')[1];
    }
    return { fenster, bild };
  }, { art, anker, soll, mitBild: !!datei });
  console.log('Bildspur', JSON.stringify(fenster));
  if (datei && bild) await writeFile(datei, Buffer.from(bild, 'base64'));
}

async function vorbereiten(host) {
  return host.evaluate(() => {
    const sc = window.__nebel.ui.combatScene;
    localStorage.nebelakten_netdiag = '1';
    if (!sc.combat.duo || sc.combat.actor !== 2) throw Error('Kampf braucht einen aktiven Spieler 2');
    // Nur die Folgeaktion wird durch den nächsten Versuch ersetzt. Fenster, Darstellung,
    // Tasteneingang, Fristablauf und das Ergebnis jedes Treffers bestimmt das Spiel selbst.
    const abgeschlossen = urteil => {
      window.__botUrteil = urteil;
      sc.phase = 'anim'; // Eine verspätete Gasttaste kann hier keine neue Menüaktion starten.
    };
    sc.resolveSkill = () => abgeschlossen(sc.qte.grades[0]);
    sc.finishEnemyTurn = () => abgeschlossen(sc.hits[0].by[2].result);
    sc.phase = 'anim';
    window.__botEingaben = 0;
    const h = window.__nebel.ui.netHost, eingang = h.onGuestMsg.bind(h);
    h.onGuestMsg = (m, schnell) => {
      if (m.t === 'k' && m.d && ['KeyE', 'KeyF'].includes(m.code)) {
        window.__botEingaben++;
        const sc = window.__nebel.ui.combatScene, b = sc.qte?.bar, d = sc.hits?.[0]?.by[2];
        const fenster = m.code === 'KeyE' ? b : d, empfang = performance.now();
        window.__botAnkunft = performance.timeOrigin + empfang;
        window.__botEingang = { phase: sc.phase, gastScope: m.scope, hostScope: h.inputScope(),
          rtpAlter: m.bildRtp == null ? null : h.sendezeiten?.alter(m.bildRtp), fenster: fenster?.gast,
          nachFrist: Number.isFinite(fenster?.ende) ? empfang - fenster.ende : null };
      }
      eingang(m, schnell);
    };
    sc.combat.nextEnemyAttack = () => {
      sc.combat.target = 2;
      sc.combat.targets = [2];
      sc.combat.enemy.hp = sc.combat.enemy.maxHp;
      return { name: 'Übung', hits: [220], rings: [{ curve: 'linear', lead: 750 }], damage: 0 };
    };
    return sc.playerCenter(2);
  });
}

export async function kampfbot({ host, guest, relay, proxy, proxyPort, vorher, kurz, zaehler }) {
  if (relay) for (const [page, port] of [[host, 3478], [guest, proxyPort]]) {
    const urls = await page.evaluate(() => {
      const ui = window.__nebel.ui, net = ui.netHost ?? ui.netGuestConn;
      return net.pc.getConfiguration().iceServers.flatMap(s => s.urls).filter(u => /^turns?:/.test(u));
    });
    if (urls.length !== 1 || urls[0] !== 'turn:127.0.0.1:' + port + '?transport=udp') {
      throw Error('Unerwartete TURN-Konfiguration für Port ' + port + ': ' + JSON.stringify(urls));
    }
  }
  const mitte = await vorbereiten(host);
  await guest.bringToFront();
  const proben = kurz ? 5 : 20;
  const bildordner = process.env.NET_BOT_BILDER;
  if (bildordner) await mkdir(bildordner, { recursive: true });
  let erwarteteEingaben = 0;
  let profile = relay ? [0, 100, 250] : [45];
  const auswahl = process.env.NET_BOT_RTT;
  if (auswahl !== undefined) {
    if (!profile.some(ms => String(ms) === auswahl)) throw Error('Unbekanntes RTT-Profil: ' + auswahl);
    profile = [Number(auswahl)]; // Jedes Profil lässt sich auf einem eigenen CI-Runner messen.
  }
  for (const rtt of profile) {
    const startPakete = relay && { ...proxy.stats };
    if (relay) proxy.set({ delay: rtt / 2, jitter: 20, loss: 2 });
    console.log('Kampfbot', relay ? 'TURN' : 'direkt', rtt, vorher ? 'vorher' : 'nachher');
    await sleep(18000); // Mehrere Pings, Videoproben und ICE-Statistiken im neuen Profil.
    const timing = await host.evaluate(() => window.__nebel.ui.combatScene.gastFenster(2));
    if (!!timing === vorher) throw Error('Ausgleich am Host im falschen Zustand: ' + JSON.stringify(timing));
    const zaehlerStart = await Promise.all([zaehler(host, true), zaehler(guest, false)]);
    let beobachtet = 0, compositor = 0, rvfc = 0, arbeitMs = 0;
    const gepresst = { Takt: 0, Parade: 0 }, erfolge = { Takt: 0, Parade: 0 }, pings = [], icePings = [];
    for (let i = 0; i < proben; i++) for (const art of ['Takt', 'Parade']) {
      await guest.evaluate(beobachteVideo, { art, mitte, kopieren: !!bildordner });
      // Dieselben 20 Mittelpunkte für alle Profile und beide Wertungen. Die Reihenfolge
      // durchläuft die ganze normale Zielspanne unabhängig vom Bildtakt des Gastes.
      const mitteGold = QTE.centerMin + QTE.centerSpan * (((i + 1) * 11) % 20 + .5) / 20;
      await host.evaluate(({ art, mitteGold }) => {
        const sc = window.__nebel.ui.combatScene;
        if (sc.phase !== 'anim') throw Error('Unerwartete Kampfphase vor Probe: ' + sc.phase);
        window.__botUrteil = null;
        window.__botLogStart = sc.combat.prot?.runde().gastTiming?.length ?? 0;
        if (art === 'Takt') sc.startQte('attack');
        else sc.enemyTurn();
        const b = sc.qte?.bar;
        if (art === 'Takt') b.zone.center = mitteGold;
        window.__botZone = b?.zone;
        window.__botSoll = performance.timeOrigin + (art === 'Takt' ? b.start + b.dur * b.zone.center : sc.hits[0].impact);
        window.__botStart = performance.timeOrigin + (b?.start ?? 0);
        window.__botDauer = b?.dur;
      }, { art, mitteGold });
      const gedrueckt = await guest.evaluate(() => window.__botTaste);
      if (gedrueckt) erwarteteEingaben++;
      // Auch eine nach dem Verfehlen ankommende Taste muss vor der nächsten Probe beim Host sein.
      await host.waitForFunction(n => window.__botUrteil != null && window.__botEingaben >= n,
        erwarteteEingaben, { timeout: 6000 });
      const { urteil, diagnose, eingang, ankunft, soll, start, dauer, zone } = await host.evaluate(() => ({
        urteil: window.__botUrteil, eingang: window.__botEingang, ankunft: window.__botAnkunft, soll: window.__botSoll, start: window.__botStart, dauer: window.__botDauer, zone: window.__botZone,
        diagnose: window.__nebel.ui.combatScene.combat.prot?.runde().gastTiming?.slice(window.__botLogStart).at(-1),
      }));
      const q = await guest.evaluate(() => {
        const g = window.__nebel.ui.netGuestConn;
        if (!g.messung || g.status !== 'connected') throw Error('Gastverbindung im Kampfprofil unterbrochen: ' + g.status);
        const spur = window.__botSpur;
        const anker = spur.find(f => Number.isFinite(f.zeiger) && Number.isInteger(f.rtpTimestamp));
        return { ...window.__botZaehler, arbeitMs: spur.reduce((n, f) => n + (f.arbeit ?? 0), 0),
          anker: anker && { zeiger: anker.zeiger, rtpTimestamp: anker.rtpTimestamp },
          bild: window.__botBild, grund: window.__botGrund, relay: g.quality.relay, rtt: g.messung.pings.at(-1)?.ms, ice: g.quality.netRtt, timing: g.quality.timing };
      });
      beobachtet += q.beobachtet; compositor += q.compositor; rvfc += q.rvfc; arbeitMs += q.arbeitMs;
      if (q.relay !== relay) throw Error('Falscher ICE-Weg im Kampfbot');
      if (Number.isFinite(q.rtt)) pings.push(q.rtt);
      if (Number.isFinite(q.ice)) icePings.push(q.ice);
      if (gedrueckt) gepresst[art]++;
      if (gedrueckt && ['meister', 'perfect', 'parry'].includes(urteil)) erfolge[art]++;
      if (!gedrueckt || !['meister', 'perfect', 'parry'].includes(urteil)) {
        console.log('Probe', i + 1, art, gedrueckt ? urteil : q.grund ?? 'kein sichtbares Signal', q.timing, diagnose);
        if (!vorher || bildordner) {
          const datei = bildordner && join(bildordner, [rtt, vorher ? 'vorher' : 'nachher', i + 1, art].join('-') + '.png');
          const anker = q.anker && { rtpTimestamp: q.anker.rtpTimestamp, zeit: taktZeitAmPixel(q.anker.zeiger, zone, start, dauer) };
          await bildspur(guest, { art, anker, soll, datei });
        }
        // Beide Test-Tabs laufen auf derselben Maschine. Die normalisierte Uhr dient nur
        // zur Ursachenanalyse nach dem Urteil, niemals zum Auslösen der Taste.
        if (q.bild && (process.env.NET_DIAG === '1' || !vorher)) {
          const b = q.bild, gezeichnet = art === 'Takt' ? taktZeitAmPixel(b.zeiger, zone, start, dauer) : soll;
          console.log('Zeitspur', JSON.stringify({ eingang, eingabe: ankunft - b.taste, pixelfehler: gezeichnet - soll,
            videoAbPixel: b.anzeige - gezeichnet, captureAbPixel: b.aufnahme - gezeichnet,
            abEmpfang: b.anzeige - b.empfang, druckAbAnzeige: b.taste - b.anzeige, bild: b }));
        }
      }
    }
    pings.sort((a, b) => a - b);
    icePings.sort((a, b) => a - b);
    const ping = pings[Math.floor(pings.length / 2)], iceRtt = icePings[Math.floor(icePings.length / 2)];
    const pakete = relay ? { zugestellt: proxy.stats.sent - startPakete.sent, verloren: proxy.stats.dropped - startPakete.dropped } : undefined;
    if (!Number.isFinite(ping)) throw Error('Keine Antwortprobe vom schnellen Pingkanal');
    if (relay && !pakete.zugestellt) throw Error('TURN-Test hat den Verlustproxy umgangen');
    const ende = await Promise.all([zaehler(host, true), zaehler(guest, false)]);
    const fps = (seite, feld) => (ende[seite][feld] - zaehlerStart[seite][feld]) * 1000 / (ende[seite].timestamp - zaehlerStart[seite].timestamp);
    const video = { hostFps: fps(0, 'hostFrames'), kodiertFps: fps(0, 'framesEncoded'), gastFps: fps(1, 'framesDecoded'),
      beobachteteBilder: beobachtet, compositorPraesentationen: compositor, regulaereRvfc: rvfc, pixelarbeitMs: arbeitMs / beobachtet,
      pli: ende[1].pliCount - zaehlerStart[1].pliCount, nack: ende[1].nackCount - zaehlerStart[1].nackCount };
    console.log('Kampfbot-Ergebnis', JSON.stringify({ relay, rtt, vorher, proben, gepresst, erfolge, ping, iceRtt, pakete, video }));
    if ((!relay && !(ping >= 35 && ping <= 55)) || (!vorher && Object.values(erfolge).some(n => n / proben < .9))) process.exitCode = 1;
  }
}
