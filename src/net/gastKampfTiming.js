// Millisekunden auf der Uhr des Gastes. Chromium rechnet captureTime anhand der
// RTCP-Senderberichte bereits auf diese Uhr um. Kein Vergleich zweier performance.now()-Uhren.
const NULLZEIT = Object.freeze({ ausgleich: 0, zuschlag: 0 });
export const MAX_AUSGLEICH = 350;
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
  return aktiverHost.quality.timing ?? NULLZEIT;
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
  const fps = r.framesPerSecond || (delta > 0 && (r.framesDecoded - vorher.framesDecoded) * 1000 / delta) || 30;
  return verarbeitung + 1000 / Math.min(120, Math.max(1, fps));
}

function quantil(sortiert, anteil) {
  return sortiert[Math.floor((sortiert.length - 1) * anteil)];
}

const plausibel = ms => Number.isFinite(ms) && ms >= 0 && ms < 2000;

export class GastLatenzmessung {
  constructor() {
    this.bilder = [];
    this.pings = [];
    this.empfang = [];
  }

  bild({ expectedDisplayTime, captureTime, receiveTime }) {
    const abAufnahme = expectedDisplayTime - captureTime;
    const abEmpfang = expectedDisplayTime - receiveTime;
    const mitAufnahme = Number.isFinite(captureTime) && plausibel(abAufnahme) &&
      (!Number.isFinite(receiveTime) || captureTime <= receiveTime + 2);
    if (!mitAufnahme && !(Number.isFinite(receiveTime) && plausibel(abEmpfang))) return;
    this.bilder.push({ zeit: expectedDisplayTime, ms: mitAufnahme ? abAufnahme : abEmpfang, mitAufnahme });
    if (this.bilder.length > 180) this.bilder.shift();
  }

  ping(rtt, zeit) {
    if (!plausibel(rtt)) return;
    this.pings.push({ zeit, ms: rtt });
    if (this.pings.length > 8) this.pings.shift();
  }

  stand(zeit, iceRtt, empfang) {
    this.pings = this.pings.filter(p => zeit - p.zeit < 8500);
    const pings = this.pings.map(p => p.ms).sort((a, b) => a - b);
    const rtt = pings.length ? quantil(pings, 0.5) : iceRtt;
    if (!plausibel(rtt)) return null;
    this.bilder = this.bilder.filter(b => zeit - b.zeit < 4000);
    if (plausibel(empfang)) this.empfang.push({ zeit, ms: empfang });
    this.empfang = this.empfang.filter(p => zeit - p.zeit < 8500);
    // Bei receiveTime und RTP-Statistik fehlt der Weg vom Sender zum Empfänger.
    const video = this.bilder.length ? this.bilder.map(b => b.ms + (b.mitAufnahme ? 0 : rtt / 2)) :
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
