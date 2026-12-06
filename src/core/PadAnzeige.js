import { padGeraet, symbolWahl } from './PadMap.js';

// Nur die Anzeige folgt der letzten Bedienung. Gehaltene Tasten und Stickdrift
// eines zweiten Controllers dürfen die Hinweise nicht bei jedem Bild zurückholen.
export function padAnzeige(steam = globalThis.nebelDesktop?.steam) {
  const vorher = new Map();
  let aktuell;
  let letzteAbfrage = -Infinity;
  let laeuft = false;
  let steamSatz = null;
  let generation = 0;
  let letzterSatz, letzteId;

  return (pads, zeit) => {
    const indices = new Set(pads.map(p => p.index));
    for (const index of vorher.keys()) if (!indices.has(index)) vorher.delete(index);
    let kandidat = pads.find(p => p.index === aktuell?.index && p.id === aktuell?.id) ?? pads[0];
    for (const pad of pads) {
      let maske = 0;
      pad.buttons?.forEach((b, i) => { if (b.pressed) maske |= 1 << i; });
      pad.axes?.slice(0, 4).forEach((v, i) => {
        if (Math.abs(v) > 0.55) maske |= 1 << (20 + i * 2 + Number(v > 0));
      });
      const alt = vorher.get(pad.index);
      if (maske & ~(alt?.id === pad.id ? alt.maske : 0)) kandidat = pad;
      vorher.set(pad.index, { id: pad.id, maske });
    }
    if (kandidat?.id !== aktuell?.id || kandidat?.index !== aktuell?.index) {
      generation++;
      letzteAbfrage = -Infinity;
      steamSatz = null;
    }
    aktuell = kandidat;
    if (aktuell && steam?.aktiv && steam.controllerSatz && symbolWahl() === 'auto' && !laeuft && zeit - letzteAbfrage >= 1000) {
      letzteAbfrage = zeit;
      laeuft = true;
      const stand = generation;
      steam.controllerSatz().then(satz => {
        if (stand === generation) steamSatz = satz || null;
      }).catch(() => {}).finally(() => { laeuft = false; });
    }
    const satz = pads.length === 1 ? steamSatz : null;
    if (aktuell?.id !== letzteId || satz !== letzterSatz) {
      letzteId = aktuell?.id;
      letzterSatz = satz;
      padGeraet(letzteId, satz);
    }
  };
}

