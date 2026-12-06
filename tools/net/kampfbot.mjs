// Das Spiel zeichnet Leiste und Ring in seine normale Phaser-Szene. Der Bot erkennt nur die
// Pixel des decodierten Gastvideos; Sollzeitpunkte und Hostuhr erreichen den Gast nie.
import { setTimeout as sleep } from 'node:timers/promises';

function beobachteVideo({ art, mitte }) {
  const v = document.querySelector('.net-video');
  const c = document.createElement('canvas');
  // Nur die Leiste bzw. der Zielkreis muss vom Videoframe in den CPU-Speicher.
  const region = art === 'Takt' ? { x: 138, y: 91, w: 205, h: 16 } :
    { x: mitte.x - 39, y: mitte.y - 39, w: 79, h: 79 };
  c.width = region.w; c.height = region.h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  let callback, goldmitte, letztesX, schritt, linkerZeiger = false, ringGesehen = false;
  window.__botBild = null;
  window.__botGrund = null;
  window.__botTaste = new Promise(resolve => {
    const ende = wert => { clearTimeout(timer); v.cancelVideoFrameCallback(callback); resolve(wert); };
    const timer = setTimeout(() => ende(false), 3500);
    const frame = (_, { expectedDisplayTime, captureTime, receiveTime }) => {
      const sx = v.videoWidth / 480, sy = v.videoHeight / 270;
      ctx.drawImage(v, region.x * sx, region.y * sy, region.w * sx, region.h * sy, 0, 0, region.w, region.h);
      const pixel = ctx.getImageData(0, 0, c.width, c.height).data;
      const farbe = (x, y) => ((Math.round(y) - region.y) * c.width + Math.round(x) - region.x) * 4;
      const gold = p => pixel[p] > 170 && pixel[p + 1] > 140 && pixel[p + 1] - pixel[p + 2] > 28;
      let passt = false;
      if (art === 'Takt') {
        // Gold liegt bei y=100, der weiße Zeiger ragt oben über die ganze Leiste.
        const ziel = [], zeiger = [];
        for (let x = 140; x <= 340; x++) {
          const p = farbe(x, 100), z = farbe(x, 94);
          if (gold(p)) ziel.push(x);
          if (pixel[z] > 185 && pixel[z + 1] > 185 && pixel[z + 2] > 185 &&
              Math.abs(pixel[z] - pixel[z + 2]) < 30 && pixel[p] > 185 && pixel[p + 2] > 185) zeiger.push(x);
        }
        if (ziel.length >= 5 && ziel.at(-1) - ziel[0] < 28) goldmitte = (ziel[0] + ziel.at(-1)) / 2;
        if (Number.isFinite(goldmitte) && zeiger.length && zeiger.length <= 6) {
          const x = (zeiger[0] + zeiger.at(-1)) / 2;
          if (x < goldmitte - 5) linkerZeiger = true;
          // Nächstes dargestelltes Bild am Zentrum wählen. Bei 30 fps liegen zwischen
          // zwei sichtbaren Zeigerpositionen rund sieben Pixel. Der Zeiger muss Gold erreicht haben.
          if (letztesX != null && x > letztesX) schritt = x - letztesX;
          letztesX = x;
          const toleranz = Math.max(2, Math.min(5, (schritt ?? 4) / 2));
          if (linkerZeiger && x > goldmitte + toleranz) {
            window.__botGrund = 'Goldzentrum im Video übersprungen (' + (x - goldmitte).toFixed(1) + ' px)';
            ende(false); return;
          }
          passt = linkerZeiger && Math.abs(x - goldmitte) <= toleranz;
        }
      } else {
        // Die farbige Kreislinie schließt sich am festen Zielkreis mit Radius 16.
        const anteil = (radius, farbtest) => {
          let treffer = 0;
          for (let i = 0; i < 32; i++) {
            const winkel = i * Math.PI / 16;
            if (farbtest(farbe(mitte.x + Math.cos(winkel) * radius, mitte.y + Math.sin(winkel) * radius))) treffer++;
          }
          return treffer;
        };
        const rot = p => pixel[p] > 125 && pixel[p] - pixel[p + 1] > 55;
        if (!ringGesehen) {
          for (let r = 17; r <= 38 && !ringGesehen; r++) ringGesehen = anteil(r, rot) >= 11 || anteil(r, gold) >= 15;
        }
        passt = ringGesehen && Math.max(anteil(16, gold), anteil(17, gold)) >= 15;
      }
      if (!passt) { callback = v.requestVideoFrameCallback(frame); return; }
      const code = art === 'Takt' ? 'KeyE' : 'KeyF';
      // Chromium kann den Callback vor dem Präsentationszeitpunkt des erkannten Bildes liefern.
      const druecken = () => {
        const g = window.__nebel.ui.netGuestConn, jetzt = performance.now(), ursprung = performance.timeOrigin;
        if (!g.messung || g.status !== 'connected') { ende(false); return; }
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
    callback = v.requestVideoFrameCallback(frame);
  });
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
        window.__botAnkunft = performance.timeOrigin + performance.now();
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

export async function kampfbot({ host, guest, relay, proxy, proxyPort, vorher, kurz }) {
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
    const gepresst = { Takt: 0, Parade: 0 }, erfolge = { Takt: 0, Parade: 0 }, pings = [], icePings = [];
    for (let i = 0; i < proben; i++) for (const art of ['Takt', 'Parade']) {
      await guest.evaluate(beobachteVideo, { art, mitte });
      await host.evaluate(art => {
        const sc = window.__nebel.ui.combatScene;
        if (sc.phase !== 'anim') throw Error('Unerwartete Kampfphase vor Probe: ' + sc.phase);
        window.__botUrteil = null;
        window.__botLogStart = sc.combat.prot?.runde().gastTiming?.length ?? 0;
        if (art === 'Takt') sc.startQte('attack');
        else sc.enemyTurn();
        const b = sc.qte?.bar;
        window.__botSoll = performance.timeOrigin + (art === 'Takt' ? b.start + b.dur * b.zone.center : sc.hits[0].impact);
        window.__botStart = performance.timeOrigin + (b?.start ?? 0);
        window.__botDauer = b?.dur;
      }, art);
      const gedrueckt = await guest.evaluate(() => window.__botTaste);
      if (gedrueckt) erwarteteEingaben++;
      // Auch eine nach dem Verfehlen ankommende Taste muss vor der nächsten Probe beim Host sein.
      await host.waitForFunction(n => window.__botUrteil != null && window.__botEingaben >= n,
        erwarteteEingaben, { timeout: 6000 });
      const { urteil, diagnose, ankunft, soll, start, dauer } = await host.evaluate(() => ({
        urteil: window.__botUrteil, ankunft: window.__botAnkunft, soll: window.__botSoll, start: window.__botStart, dauer: window.__botDauer,
        diagnose: window.__nebel.ui.combatScene.combat.prot?.runde().gastTiming?.slice(window.__botLogStart).at(-1),
      }));
      const q = await guest.evaluate(() => {
        const g = window.__nebel.ui.netGuestConn;
        if (!g.messung || g.status !== 'connected') throw Error('Gastverbindung im Kampfprofil unterbrochen: ' + g.status);
        return { bild: window.__botBild, grund: window.__botGrund, relay: g.quality.relay, rtt: g.messung.pings.at(-1)?.ms, ice: g.quality.netRtt, timing: g.quality.timing };
      });
      if (q.relay !== relay) throw Error('Falscher ICE-Weg im Kampfbot');
      if (Number.isFinite(q.rtt)) pings.push(q.rtt);
      if (Number.isFinite(q.ice)) icePings.push(q.ice);
      if (gedrueckt) gepresst[art]++;
      if (gedrueckt && ['meister', 'perfect', 'parry'].includes(urteil)) erfolge[art]++;
      if (!gedrueckt || !['meister', 'perfect', 'parry'].includes(urteil)) {
        console.log('Probe', i + 1, art, gedrueckt ? urteil : q.grund ?? 'kein sichtbares Signal', q.timing, diagnose);
        // Beide Test-Tabs laufen auf derselben Maschine. Die normalisierte Uhr dient nur
        // zur Ursachenanalyse nach dem Urteil, niemals zum Auslösen der Taste.
        if (q.bild && (process.env.NET_DIAG === '1' || !vorher)) {
          const b = q.bild, gezeichnet = art === 'Takt' ? start + (b.zeiger - 140) / 200 * dauer : soll;
          console.log('Zeitspur', JSON.stringify({ eingabe: ankunft - b.taste, pixelfehler: gezeichnet - soll,
            videoAbPixel: b.anzeige - gezeichnet, captureAbPixel: b.aufnahme - gezeichnet,
            abEmpfang: b.anzeige - b.empfang, druckAbAnzeige: b.taste - b.anzeige, bild: b }));
        }
      }
    }
    pings.sort((a, b) => a - b);
    icePings.sort((a, b) => a - b);
    const ping = pings[Math.floor(pings.length / 2)], iceRtt = icePings[Math.floor(icePings.length / 2)];
    const pakete = relay ? { zugestellt: proxy.stats.sent - startPakete.sent, verloren: proxy.stats.dropped - startPakete.dropped } : undefined;
    if (relay && !pakete.zugestellt) throw Error('TURN-Test hat den Verlustproxy umgangen');
    console.log('Kampfbot-Ergebnis', JSON.stringify({ relay, rtt, vorher, proben, gepresst, erfolge, ping, iceRtt, pakete }));
    if ((!relay && !(ping >= 35 && ping <= 55)) || (!vorher && Object.values(erfolge).some(n => n / proben < .9))) process.exitCode = 1;
  }
}
