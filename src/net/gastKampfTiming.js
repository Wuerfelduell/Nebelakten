// Millisekunden auf der Uhr des Gastes. Chromium rechnet captureTime anhand der
// RTCP-Senderberichte bereits auf diese Uhr um. Kein Vergleich zweier performance.now()-Uhren.
const NULLZEIT = Object.freeze({ ausgleich: 0, zuschlag: 0 });
export const MAX_AUSGLEICH = 350;
export const MAX_HOSTBILD = 850;
export const MAX_ZUSCHLAG = 30;
let aktiverHost = null;

export function netdiagAktiv() {
  try { return globalThis.localStorage?.nebelakten_netdiag === '1'; }
  catch { return false; }
}

export function beginneGastTiming(host) { aktiverHost = host; }
export function beendeGastTiming(host) { if (aktiverHost === host) aktiverHost = null; }
export function gastKampfTiming() {
  if (aktiverHost?.status !== 'connected' || !aktiverHost.ctx.ui.onlineP2) return NULLZEIT;
  const basis = aktiverHost.quality.timing;
  if (!basis) return NULLZEIT;
  const jetzt = performance.now();
  const bild = aktiverHost.bildlaufzeit?.stand(jetzt);
  if (!bild) return basis;
  // Auf einem nachweislich langsamen Weg kann die nächste Taste noch unterwegs sein.
  // Die Reserve verschiebt nur das offene Ende, nie den bewerteten Zeitpunkt.
  const rtt = bild.p90 > MAX_AUSGLEICH ? (aktiverHost.pingMessung?.schnelleRtt(jetzt) ?? aktiverHost.quality.netRtt) : 0;
  const reserve = Number.isFinite(rtt) ? Math.min(125, Math.max(0, rtt / 2)) : 0;
  const wartezeit = Math.max(basis.ausgleich, Math.min(MAX_HOSTBILD, bild.p90 + reserve));
  return { ...basis, wartezeit, zuschlag: Math.max(basis.zuschlag, bild.zuschlag) };
}

export function gastTastenAusgleich() {
  if (gastKampfTiming() === NULLZEIT) return null;
  return aktiverHost.tastenAusgleich ?? null;
}

export function gastTastenAktion() {
  if (gastKampfTiming() === NULLZEIT) return null;
  return aktiverHost.tastenAktion ?? null;
}

function mittelwertSeit(aktuell, vorher, feld, zaehler) {
  const anzahl = aktuell[zaehler] - (vorher?.[zaehler] ?? 0);
  const sekunden = aktuell[feld] - (vorher?.[feld] ?? 0);
  return anzahl > 0 && Number.isFinite(sekunden) && sekunden >= 0 ? 1000 * sekunden / anzahl : null;
}

/** Verzögerung vom ersten empfangenen Paket bis zur Anzeige, aus dem letzten Statistikintervall. */
export function empfangBisAnzeige(r, vorher) {
  if (r.id !== vorher?.id) vorher = null;
  const puffer = mittelwertSeit(r, vorher, 'jitterBufferDelay', 'jitterBufferEmittedCount');
  const dekodieren = mittelwertSeit(r, vorher, 'totalDecodeTime', 'framesDecoded');
  // totalProcessingDelay enthält schon Puffer und Decoderzeit.
  const verarbeitung = mittelwertSeit(r, vorher, 'totalProcessingDelay', 'framesDecoded') ??
    (puffer == null && dekodieren == null ? null : (puffer ?? 0) + (dekodieren ?? 0));
  if (verarbeitung == null) return null;
  const delta = r.timestamp - vorher?.timestamp;
  // Das Capture schläft bei einem Standbild. Ein vereinzeltes Auffrischen verrät
  // keine Bilddauer für die nächste Bewegung und darf die Schätzung nicht sprengen.
  if (delta > 1000 && r.framesDecoded - vorher.framesDecoded < 3) return null;
  const fps = r.framesPerSecond || (delta > 0 && (r.framesDecoded - vorher.framesDecoded) * 1000 / delta) || 30;
  return verarbeitung + 1000 / Math.min(120, Math.max(1, fps));
}

function quantil(sortiert, anteil) {
  return sortiert[Math.floor((sortiert.length - 1) * anteil)];
}

const plausibel = ms => Number.isFinite(ms) && ms >= 0 && ms < 2000;

/** Nur Bilder aus dem eigenen Sendepuffer dürfen die Antwortfrist über 350 ms verlängern. */
export class HostBildlaufzeit {
  constructor() { this.proben = []; }

  bild(rtp, ms, zeit) {
    if (!Number.isFinite(ms) || ms < 0 || ms > MAX_HOSTBILD || !Number.isInteger(rtp)) return;
    // Bei einem Standbild oder zwei Tasten auf demselben Bild zählt die erste Bestätigung.
    if (this.proben.some(p => p.rtp === rtp)) return;
    this.proben.push({ rtp, zeit, ms: Math.round(ms) });
    if (this.proben.length > 32) this.proben.shift();
    this.auswertung = null;
  }

  stand(zeit) {
    // Auch während einer Mehrfachattacke bleiben dieselben Perzentile bis zur
    // nächsten Probe oder zum Ausscheiden des ältesten Bilds gültig.
    if (this.auswertung && zeit < this.proben[0].zeit + 8000) return this.auswertung;
    this.proben = this.proben.filter(p => zeit - p.zeit < 8000);
    if (!this.proben.length) { this.auswertung = null; return null; }
    const werte = this.proben.map(p => p.ms).sort((a, b) => a - b);
    const median = quantil(werte, .5);
    const p90 = werte[Math.ceil(werte.length * .9) - 1];
    this.auswertung = { median, p90, zuschlag: Math.min(MAX_ZUSCHLAG, Math.round((p90 - median) / 2)) };
    return this.auswertung;
  }
}

export class GastLatenzmessung {
  constructor() {
    this.bilder = [];
    this.pings = [];
    this.empfang = [];
  }

  bild({ expectedDisplayTime, captureTime, receiveTime, rtpTimestamp, mediaTime }) {
    if (!Number.isFinite(expectedDisplayTime)) return;
    const abAufnahme = expectedDisplayTime - captureTime;
    const abEmpfang = expectedDisplayTime - receiveTime;
    const mitAufnahme = Number.isFinite(captureTime) && plausibel(abAufnahme) &&
      (!Number.isFinite(receiveTime) || captureTime <= receiveTime + 2);
    const mitEmpfang = Number.isFinite(receiveTime) && plausibel(abEmpfang);
    const ms = mitAufnahme ? abAufnahme : mitEmpfang ? abEmpfang : null;
    this.bilder.push({ zeit: expectedDisplayTime, ms, mitAufnahme, rtpTimestamp, mediaTime });
    if (this.bilder.length > 180) this.bilder.shift();
  }

  ping(rtt, zeit) {
    if (!plausibel(rtt)) return;
    this.pings.push({ zeit, ms: rtt });
    if (this.pings.length > 8) this.pings.shift();
  }

  pingzeiten(zeit) {
    this.pings = this.pings.filter(p => zeit - p.zeit < 8500);
    return this.pings.map(p => p.ms).sort((a, b) => a - b);
  }

  schnelleRtt(zeit) {
    const pings = this.pingzeiten(zeit);
    return pings.length ? quantil(pings, 0.5) : null;
  }

  sichtbaresBild(zeit) {
    for (let i = this.bilder.length - 1; i >= 0; i--) {
      const b = this.bilder[i], seitAnzeige = zeit - b.zeit;
      if (seitAnzeige < 0) continue; // Der Compositor kann den nächsten VSync schon angekündigt haben.
      return seitAnzeige <= MAX_AUSGLEICH ? b : null;
    }
    return null;
  }

  /** Die Taste kann zwischen zwei rVFC-Aufrufen ein neues, bereits dargestelltes Bild treffen. */
  tastenBildRtp(zeit, video, basis = this.sichtbaresBild(zeit)) {
    const bisher = basis?.rtpTimestamp;
    if (!video || !Number.isFinite(basis?.mediaTime) || typeof globalThis.VideoFrame?.prototype.metadata !== 'function') return bisher;
    let frame;
    try {
      frame = new VideoFrame(video);
      const rtp = frame.metadata().rtpTimestamp;
      if (!Number.isInteger(rtp) || rtp < 0 || rtp > 0xffffffff || rtp === bisher) return bisher;
      const pts = frame.timestamp / 1000000;
      const fortschritt = (pts - basis.mediaTime) * 1000;
      // Dieselbe Medienuhr in Sekunden (rVFC) bzw. Mikrosekunden (VideoFrame).
      // Höchstens 2 ms Rundung zulassen, damit ein vorgezogener VSync nicht zählt.
      if (!(fortschritt > 0 && fortschritt <= zeit - basis.zeit + 2)) return bisher;
      for (let i = this.bilder.length - 1; i >= 0 && this.bilder[i].zeit > zeit; i--) {
        const spaeter = this.bilder[i];
        if (spaeter.rtpTimestamp === rtp || pts >= spaeter.mediaTime) return bisher;
      }
      return rtp;
    } catch { return bisher; } // Ältere Chromium-Version oder Trackwechsel.
    finally { frame?.close(); }
  }

  /** Alter des zu dieser Taste sichtbaren Bildinhalts bis zur Ankunft beim Host. */
  tastenAlter(zeit, iceRtt, bild = this.sichtbaresBild(zeit)) {
    const rtt = this.schnelleRtt(zeit) ?? iceRtt;
    if (!plausibel(rtt) || bild?.ms == null) return null;
    return Math.min(MAX_AUSGLEICH, Math.round(zeit - bild.zeit + bild.ms + (bild.mitAufnahme ? rtt / 2 : rtt)));
  }

  stand(zeit, iceRtt, empfang) {
    const pings = this.pingzeiten(zeit);
    const rtt = pings.length ? quantil(pings, 0.5) : iceRtt;
    if (!plausibel(rtt)) return null;
    this.bilder = this.bilder.filter(b => zeit - b.zeit < 4000);
    if (plausibel(empfang)) this.empfang.push({ zeit, ms: empfang });
    this.empfang = this.empfang.filter(p => zeit - p.zeit < 8500);
    // Bei receiveTime und RTP-Statistik fehlt der Weg vom Sender zum Empfänger.
    const gemessen = this.bilder.filter(b => b.ms != null);
    const video = gemessen.length ? gemessen.map(b => b.ms + (b.mitAufnahme ? 0 : rtt / 2)) :
      this.empfang.map(p => p.ms + rtt / 2);
    if (!video.length) return null;
    video.sort((a, b) => a - b);
    const median = quantil(video, 0.5);
    const eingabeStreuung = pings.length ? (quantil(pings, 0.9) - rtt) / 2 : 0;
    return {
      ausgleich: Math.min(MAX_AUSGLEICH, Math.round(median + rtt / 2)),
      zuschlag: Math.min(MAX_ZUSCHLAG, Math.round((quantil(video, 0.9) - median + eingabeStreuung) / 2)),
    };
  }
}
