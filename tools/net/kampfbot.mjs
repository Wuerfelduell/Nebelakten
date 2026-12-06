// Das Spiel zeichnet Leiste und Ring in seine normale Phaser-Szene. Der Bot erkennt nur die
// Pixel des decodierten Gastvideos; Sollzeitpunkte und Hostuhr erreichen den Gast nie.
import { setTimeout as sleep } from 'node:timers/promises';

function beobachteVideo({ art, mitte }) {
  const v = document.querySelector('.net-video');
  const c = document.createElement('canvas');
  c.width = 480; c.height = 270;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  let callback, goldmitte, letztesX, schritt, linkerZeiger = false, ringGesehen = false;
  window.__botTaste = new Promise(resolve => {
    const ende = wert => { clearTimeout(timer); v.cancelVideoFrameCallback(callback); resolve(wert); };
    const timer = setTimeout(() => ende(false), 3500);
    const frame = (_, { expectedDisplayTime }) => {
      ctx.drawImage(v, 0, 0, c.width, c.height);
      const pixel = ctx.getImageData(0, 0, c.width, c.height).data;
      const farbe = (x, y) => (Math.round(y) * c.width + Math.round(x)) * 4;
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
          const halberBildschritt = Math.min(5, (schritt ?? 4) / 2);
          passt = linkerZeiger && x >= goldmitte - halberBildschritt;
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
          for (let r = 17; r < 77 && !ringGesehen; r++) ringGesehen = anteil(r, rot) >= 11 || anteil(r, gold) >= 15;
        }
        passt = ringGesehen && Math.max(anteil(16, gold), anteil(17, gold)) >= 15;
      }
      if (!passt) { callback = v.requestVideoFrameCallback(frame); return; }
      const code = art === 'Takt' ? 'KeyE' : 'KeyF';
      // Chromium kann den Callback vor dem Präsentationszeitpunkt des erkannten Bildes liefern.
      const druecken = () => {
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
    sc.resolveSkill = () => { window.__botUrteil = sc.qte.grades[0]; sc.toMenu(); };
    sc.finishEnemyTurn = () => { window.__botUrteil = sc.hits[0].by[2].result; sc.toMenu(); };
    sc.combat.nextEnemyAttack = () => {
      sc.combat.target = 2;
      sc.combat.targets = [2];
      sc.combat.enemy.hp = sc.combat.enemy.maxHp;
      return { name: 'Übung', hits: [220], rings: [{ curve: 'linear', lead: 750 }], damage: 0 };
    };
    return sc.playerCenter(2);
  });
}

export async function kampfbot({ host, guest, relay, proxy, vorher, kurz }) {
  const mitte = await vorbereiten(host);
  await guest.bringToFront();
  const proben = kurz ? 5 : 20;
  const profile = relay ? [0, 100, 250] : [45];
  for (const rtt of profile) {
    if (relay) proxy.set({ delay: rtt / 2, jitter: 20, loss: 2 });
    console.log('Kampfbot', relay ? 'TURN' : 'direkt', rtt, vorher ? 'vorher' : 'nachher');
    await sleep(18000); // Mehrere Pings, Videoproben und ICE-Statistiken im neuen Profil.
    const timing = await host.evaluate(() => window.__nebel.ui.combatScene.gastFenster(2));
    if (!!timing === vorher) throw Error('Ausgleich am Host im falschen Zustand: ' + JSON.stringify(timing));
    const gepresst = { Takt: 0, Parade: 0 }, erfolge = { Takt: 0, Parade: 0 }, pings = [];
    for (let i = 0; i < proben; i++) for (const art of ['Takt', 'Parade']) {
      await guest.evaluate(beobachteVideo, { art, mitte });
      await host.evaluate(art => {
        const sc = window.__nebel.ui.combatScene;
        if (sc.phase !== 'menu') throw Error('Unerwartete Kampfphase vor Probe: ' + sc.phase);
        window.__botUrteil = null;
        if (art === 'Takt') sc.startQte('attack');
        else sc.enemyTurn();
      }, art);
      const gedrueckt = await guest.evaluate(() => window.__botTaste);
      await host.waitForFunction(() => window.__botUrteil != null, null, { timeout: 5000 });
      const { urteil, diagnose } = await host.evaluate(() => ({
        urteil: window.__botUrteil,
        diagnose: window.__nebel.ui.combatScene.combat.prot?.runde().gastTiming?.at(-1),
      }));
      const q = await guest.evaluate(() => {
        const g = window.__nebel.ui.netGuestConn;
        return { relay: g.quality.relay, rtt: g.messung.pings.at(-1)?.ms, timing: g.quality.timing };
      });
      if (q.relay !== relay) throw Error('Falscher ICE-Weg im Kampfbot');
      if (Number.isFinite(q.rtt)) pings.push(q.rtt);
      if (gedrueckt) gepresst[art]++;
      if (gedrueckt && ['meister', 'perfect', 'parry'].includes(urteil)) erfolge[art]++;
      if (!gedrueckt || !['meister', 'perfect', 'parry'].includes(urteil)) {
        console.log('Probe', i + 1, art, gedrueckt ? urteil : 'kein sichtbares Signal', q.timing, diagnose);
      }
    }
    pings.sort((a, b) => a - b);
    const ping = pings[Math.floor(pings.length / 2)];
    console.log('Kampfbot-Ergebnis', JSON.stringify({ relay, rtt, vorher, proben, gepresst, erfolge, ping, proxy: proxy?.stats }));
    if ((!relay && !(ping >= 35 && ping <= 55)) || (!vorher && Object.values(erfolge).some(n => n / proben < .9))) process.exitCode = 1;
  }
}
