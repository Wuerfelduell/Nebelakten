// Video-RTP zählt mit 90 kHz und läuft nach 2^32 über; Differenzen betreffen nur die letzten Sekunden.
const rtpAbstand = (neu, alt) => ((neu - alt) | 0) / 90;

export class SendeBildpuffer {
  constructor() {
    this.zeichnungen = [];
    this.bilder = new Map();
  }

  gezeichnet(zeit, aktion = null) {
    this.zeichnungen.push({ zeit, aktion });
    if (this.zeichnungen.length > 150) this.zeichnungen.shift();
  }

  gesendet(rtp, fertig, aufnahme) {
    if (!Number.isInteger(rtp) || rtp < 0 || rtp > 0xffffffff) return;
    let zeit = aufnahme;
    const mitAufnahme = Number.isFinite(zeit) && zeit <= fertig + 2 && zeit >= fertig - 1500;
    if (!mitAufnahme) zeit = fertig;
    for (const [id, bild] of this.bilder) {
      if (fertig - bild.fertig > 2000) { this.bilder.delete(id); continue; }
      if (mitAufnahme) continue;
      // Auf dem Sender läuft die RTP-Uhr mit der Aufnahme mit. Der schnellste Encoder-
      // Durchlauf liefert eine obere Grenze für den Aufnahmezeitpunkt dieses Bildes.
      const abstand = rtpAbstand(rtp, id);
      if (abstand >= 0 && abstand <= 2500) zeit = Math.min(zeit, bild.fertig + abstand);
    }
    // Das Capture kann das Spielbild erst nach dem Zeichnen übernehmen.
    let aktion;
    for (let i = this.zeichnungen.length - 1; i >= 0; i--) {
      const zeichnung = this.zeichnungen[i];
      if (zeichnung.zeit > zeit + 2) continue;
      if (zeit - zeichnung.zeit < 120) {
        zeit = zeichnung.zeit;
        // An einem Wechsel bleibt der strenge Nachrichtenscope zuständig. Erst zwei
        // zusammenhängende Zeichnungen desselben Balkens/Schlags bestätigen die Aktion.
        if (this.zeichnungen[i - 1]?.aktion === zeichnung.aktion) aktion = zeichnung.aktion;
      }
      break;
    }
    this.bilder.set(rtp, { zeit, fertig, aktion });
  }

  alter(rtp, jetzt) {
    const bild = this.bilder.get(rtp);
    if (!bild || jetzt - bild.fertig > 1500) return null;
    return Math.max(0, jetzt - bild.zeit);
  }

  aktion(rtp, jetzt) {
    const bild = this.bilder.get(rtp);
    if (bild && jetzt - bild.fertig <= 1500) return bild.aktion;
    return undefined;
  }
}

/** Gast und Host erkennen dasselbe Bild an der RTP-Kennung. Beide Enden der Messung liegen auf der Hostuhr. */
export function sendeBildzeiten(sender, game, zeitAktion = () => null) {
  if (!sender || !game?.events?.on || !game.events.off || typeof RTCRtpScriptTransform !== 'function' || typeof Worker !== 'function') return null;
  const puffer = new SendeBildpuffer();
  const gezeichnet = () => puffer.gezeichnet(performance.now(), zeitAktion());
  let worker, transform;
  function stop() {
    game.events.off('postrender', gezeichnet);
    try { if (transform && sender.transform === transform) sender.transform = null; } catch { /* Sender geschlossen. */ }
    worker?.terminate();
    worker = null;
  }
  try {
    worker = new Worker(new URL('./sendeBildzeiten.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      const origin = performance.timeOrigin;
      puffer.gesendet(data.rtp, data.fertig - origin, data.aufnahme == null ? null : data.aufnahme - origin);
    };
    worker.onerror = stop;
    transform = new RTCRtpScriptTransform(worker);
    sender.transform = transform;
    game.events.on('postrender', gezeichnet);
    return { alter: rtp => puffer.alter(rtp, performance.now()), aktion: rtp => puffer.aktion(rtp, performance.now()), stop };
  } catch { stop(); return null; }
}
