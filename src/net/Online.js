// Online-Koop (erste Fassung): Der Host spielt das Spiel wie im lokalen Koop, Spieler 2 sitzt aber an einem anderen Rechner.
//
// Aufbau (Host entscheidet alles):
// - Treffpunkt: Raumcode über Supabase Realtime (Signal.js), nur für den Verbindungsaufbau.
// - Danach eine direkte WebRTC-Verbindung: Der Host schickt sein Spielbild (Canvas als Video, 480x270) und den Inhalt seiner
//   Bedienoberfläche (HTML von #ui) zum Gast. Der Gast schickt Tasten, Gamepad und Klicks zurück.
// - Beim Host kommen die Tasten des Gastes als Tasten von Spieler 2 an (keys.js). Damit gelten alle Regeln des lokalen
//   Koops unverändert: eigene Figur, eigenes Inventar, eigener Pfad, Kampf zu zweit, Splitscreen in Calderwick.
import { esc } from '../ui/esc.js';
import { wireChannel } from './Datenkanal.js';
import { beginneGastTiming, beendeGastTiming, empfangBisAnzeige, GastLatenzmessung, HostBildlaufzeit, MAX_AUSGLEICH, MAX_HOSTBILD, netdiagAktiv } from './gastKampfTiming.js';
import { sendeBildzeiten } from './sendeBildzeiten.js';
import { neueTastenflanke, zeitkritischerCode } from './SchnelleTasten.js';
import { openSignal } from './Signal.js';
import { createPeer, iceServers } from './config.js';
import { spielbild, bevorzugeCodec, videoBudget, RELAY_BITRATE } from './Spielbild.js';
import { netEndText, qualityLevel, qualityText } from './meldungen.js';
import { makeRoomCode, translateGuestKey, padCodes, GUEST_CAPTURE, menuPadCommand, bewegtGastfigur } from './keys.js';
import { teileNachricht, spiegelNachricht, leseTeil } from './UiTeile.js';
import { morphChildren, morphTeil, uiTeile, elementPath, resolvePath } from './morph.js';
import { tr } from '../core/I18n.js';
import { mountGuestPad } from './GuestPad.js';
import { openGastOptionen, gastLautstaerke } from './GastOptionen.js';
import { fotoStart, FOTO_KEY } from '../ui/Fotomodus.js';
import { padKeyboardOpen, padKeyboardInput, openPadKeyboard } from '../ui/PadKeyboard.js';
import { menuPadStep } from '../ui/MenuPad.js';
import { menuOwner, guestMenuLayer, guestMenuField, menuScroller, scrollMenu } from '../ui/MenuFocus.js';
import { readPads, padEdges } from '../ui/PadInput.js';

const UI_EVERY = 33; // ms: so oft höchstens ein Oberflächen-Update
const JOIN_EVERY = 1500;
const JOIN_TIMEOUT = 15000;
const ASK_TIMEOUT = 90000; // so lange wartet eine Beitrittsanfrage auf das Ja des Hosts
const WAIT_SILENCE = 20000; // Host meldet „warte“ bei jedem Anklopfen; bleibt das so lange aus, gibt der Gast auf
const ASK_TICK = 1000;
const REJOIN_TIMEOUT = 60000; // so lange versucht der Gast nach einem Abriss, wieder in den Raum zu kommen
const STALL = 8000; // so lange darf die Verbindung „disconnected“ hängen, dann gilt sie als abgerissen
const CONNECT_TIMEOUT = 25000; // so lange darf der Aufbau dauern (ohne direkten Weg hängt er sonst ewig)
const UI_BACKLOG = 512 * 1024; // Bytes im Datenkanal: darüber wartet das nächste Oberflächen-Update
const RUECKKEHR_KEY = 'nebelakten_rueckkehr';
const RUECKKEHR_MAX = 60 * 60 * 1000;
function merkeRueckkehr(r) {
  try { localStorage.setItem(RUECKKEHR_KEY, JSON.stringify({ ...r, ts: Date.now() })); } catch { /* egal */ }
}
function vergissRueckkehr() { try { localStorage.removeItem(RUECKKEHR_KEY); } catch { /* egal */ } }
/** Gemerkter Platz in einem Raum ({ code, id, proof, ts, weg? }), höchstens eine Stunde alt. */
export function leseRueckkehr() {
  try {
    const r = JSON.parse(localStorage.getItem(RUECKKEHR_KEY) ?? 'null');
    if (!r || typeof r.code !== 'string' || typeof r.id !== 'string' || typeof r.proof !== 'string') return null;
    return Date.now() - r.ts < RUECKKEHR_MAX ? r : null;
  } catch { return null; }
}
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
const ICE_BATCH = 200; // ms: Netzwege gesammelt schicken (Supabase drosselt viele Einzelnachrichten pro Sekunde)
const BEAT = 2000; // ms: Lebenszeichen (Ping) in beide Richtungen, misst auch die Laufzeit
const QUIET = 7000; // ms ohne jede Nachricht der anderen Seite: Verbindung hängt (Handy gesperrt, Netz weg)
const WAKE_CHECK = 2500; // ms nach dem Zurückkommen in den Tab: kommt bis dahin nichts, neu verbinden
const END_RETURN = 10; // s: so lange zeigt der Gast den Grund, dann geht es von selbst zurück ins Hauptmenü
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const hasRtc = () => typeof RTCPeerConnection !== 'undefined';
const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
const TAKTTASTEN = new Set(['KeyE', 'Enter', 'NumpadEnter', 'Space', 'PadA', 'PadX']);
const ABWEHRTASTEN = new Set(['KeyF', 'Space', 'PadB', 'PadX']);

/**
 * Laufzeit, Weg und Verlust aus den WebRTC-Statistiken: relay = über die Umleitung (TURN), loss = verlorene Bildpakete in %
 * seit der letzten Messung (nur beim Empfänger des Bildes). prev: letzte Zählerstände.
 */
async function readStats(pc, prev) {
  prev = prev ?? {};
  const out = { relay: false, rtt: null, loss: null, lost: prev.lost ?? 0, recv: prev.recv ?? 0 };
  if (!pc?.getStats) return out;
  let rep;
  try { rep = await pc.getStats(); } catch { return out; }
  const byId = new Map();
  rep.forEach((r) => byId.set(r.id, r));
  let pair = null;
  rep.forEach((r) => {
    if (r.type === 'transport' && r.selectedCandidatePairId) pair = byId.get(r.selectedCandidatePairId) ?? pair;
  });
  if (!pair) rep.forEach((r) => { if (r.type === 'candidate-pair' && (r.selected || r.nominated) && r.state === 'succeeded') pair = pair ?? r; });
  if (pair) {
    const l = byId.get(pair.localCandidateId);
    const r = byId.get(pair.remoteCandidateId);
    out.relay = l?.candidateType === 'relay' || r?.candidateType === 'relay';
    if (typeof pair.currentRoundTripTime === 'number') out.rtt = pair.currentRoundTripTime * 1000;
  }
  rep.forEach((r) => {
    if (r.type === 'inbound-rtp' && r.kind === 'video') {
      out.inboundVideo = r;
      out.empfangBisAnzeige = empfangBisAnzeige(r, prev.inboundVideo);
      const lost = r.packetsLost ?? 0;
      const recv = r.packetsReceived ?? 0;
      const dl = lost - (prev.lost ?? 0);
      const dr = recv - (prev.recv ?? 0);
      if (dl + dr > 0) out.loss = Math.max(0, (dl / (dl + dr)) * 100);
      out.bytes = r.bytesReceived;
      out.zeit = r.timestamp;
      out.puffer = r.jitterBufferDelay;
      out.ausgaben = r.jitterBufferEmittedCount;
      out.frames = r.framesDecoded;
      const sek = (r.timestamp - prev.zeit) / 1000;
      if (sek > 0) {
        const anzahl = out.ausgaben - prev.ausgaben;
        out.video = [
          r.frameWidth && r.frameHeight ? r.frameWidth + '×' + r.frameHeight : null,
          Number.isFinite(out.frames - prev.frames) ? Math.round((out.frames - prev.frames) / sek) + ' fps' : null,
          anzahl > 0 ? Math.round(1000 * (out.puffer - prev.puffer) / anzahl) + ' ms' : '– ms',
          Number.isFinite(out.bytes - prev.bytes) ? ((out.bytes - prev.bytes) * 8 / sek / 1e6).toFixed(2) + ' Mbit/s' : null,
          byId.get(r.codecId)?.mimeType?.split('/')[1],
        ].filter(Boolean).join(' · ');
      }
      out.lost = lost;
      out.recv = recv;
    }
  });
  return out;
}

/** Gleitender Mittelwert, damit die Anzeige nicht springt. */
const smooth = (old, v, k = 0.35) => (v == null ? old : old == null ? v : old + (v - old) * k);

function sendePing(peer, msg) {
  if (peer.pingSend?.(msg)) return true;
  peer.send?.(msg);
  return false;
}

/** Netzwege (ICE-Kandidaten) sammeln und gebündelt über den Treffpunkt schicken. */
function iceBatcher(sendBatch) {
  let buf = [];
  let timer = null;
  return (cand) => {
    buf.push(cand);
    if (timer) return;
    timer = setTimeout(() => { timer = null; const c = buf; buf = []; sendBatch(c); }, ICE_BATCH);
  };
}
/** Kandidaten aus einer Treffpunkt-Nachricht (gebündelt als cands, ältere Fassung einzeln als cand). */
const candsOf = (m) => (Array.isArray(m.cands) ? m.cands : m.cand ? [m.cand] : []);

export { wireChannel } from './Datenkanal.js';

// --- Host ------------------------------------------------------------------------------------------------------------

export class OnlineHost {
  /** ctx: { game, ui, state }. onStatus(status, info) meldet: 'open' (Code steht), 'connecting', 'connected', 'left', 'error'. */
  constructor(ctx, onStatus = () => {}) {
    this.ctx = ctx;
    this.onStatus = onStatus;
    this.code = null;
    this.status = 'idle';
    this.guest = null; // Kennung des verbundenen Gastes
    // Nach dem ersten Verbinden gehört der Raum diesem Gast: Nur er kommt mit seinem Nachweis wieder herein. Geht er
    // regulär oder kommt er nach einem Abriss nicht zurück, bekommt der Raum einen neuen Code (Sicherheitsbericht Nr. 08).
    this.bound = null; // { id, secret }
    // Fremder Beitritt braucht das Ja des Hosts (Raumcodes können weitergegeben oder erraten werden). Nur der lokale
    // Testtreffpunkt (?netlocal) verzichtet darauf. Einmal angenommene Gäste kommen ohne neue Frage wieder herein.
    this.confirmJoin = !!ctx.confirmJoin;
    this.approved = new Set();
    this.denied = new Set();
    this.asking = null; // { from, request }
    this.retiredRequests = new Set();
    this.rawDown = new Set();
    this.held = new Set(); // vom Gast gehaltene Pfeiltasten (beim Trennen loslassen)
    this.quality = { rtt: null, relay: false, loss: 0, guestHidden: false };
  }

  async open() {
    this.code = makeRoomCode();
    this.setStatus('opening');
    if (!hasRtc()) { this.setStatus('error', 'nortc'); return false; }
    if (isOffline()) { this.setStatus('error', 'offline'); return false; }
    const token = (this.signalToken = rid());
    try {
      const sig = await openSignal(this.code, (m) => { if (this.signalToken === token) return this.onSignal(m); });
      if (this.signalToken !== token) { sig.close(); return false; }
      this.sig = sig;
    } catch (e) {
      if (this.signalToken !== token) return false;
      this.setStatus('error', String(e?.message ?? e));
      return false;
    }
    if (typeof document !== 'undefined' && !this.onVis) {
      this.onVis = () => this.visibility();
      document.addEventListener('visibilitychange', this.onVis);
    }
    this.setStatus('open');
    clearInterval(this.signalWatch);
    this.signalWatch = setInterval(() => {
      if (!this.sig || this.sig.alive?.() === false) this.reopenSignal();
    }, 5000);
    return true;
  }

  /**
   * Host wechselt den Tab / sperrt das Handy: Der Browser hält dann das Spiel an. Dem Gast Bescheid geben (er sieht sonst nur ein
   * stehendes Bild). Zurück im Vordergrund: Leitung zum Treffpunkt prüfen und bei Bedarf neu öffnen, damit der Gast nach einem
   * Abriss wieder hereinkommt.
   */
  visibility() {
    const hidden = typeof document !== 'undefined' && document.hidden;
    this.send?.({ t: 'hidden', v: hidden });
    if (!hidden && this.sig && this.sig.alive && !this.sig.alive()) this.reopenSignal();
  }

  async reopenSignal() {
    if (this.reopening || !this.code || this.status === 'closed') return;
    this.reopening = true;
    const code = this.code;
    const token = (this.signalToken = rid());
    try { this.sig?.close(); } catch { /* egal */ }
    this.sig = null;
    try {
      const sig = await openSignal(code, (m) => { if (this.signalToken === token) return this.onSignal(m); });
      if (this.signalToken !== token) sig.close(); else this.sig = sig;
    } catch { /* signalWatch versucht es erneut */ }
    finally { this.reopening = false; }
    if (this.code !== code && this.status !== 'closed') this.reopenSignal(); // Code wurde inzwischen erneuert
  }

  /**
   * Neuer Raumcode: Der alte Code (in Einladungen, Chats, bei Mithörern am Treffpunkt) führt danach nirgends mehr hin.
   * Wer noch am alten Treffpunkt anklopft, erfährt, dass der Raum zu ist.
   */
  renewCode() {
    if (this.status === 'closed' || !this.code) return;
    clearTimeout(this.unbindTimer);
    this.bound = null;
    try { this.sig?.send({ type: 'closed', to: '*' }); } catch { /* egal */ }
    this.code = makeRoomCode();
    this.reopenSignal();
    this.setStatus(this.status, this.info); // Anzeige mit neuem Code
  }

  setStatus(s, info) { this.status = s; this.info = info; this.onStatus(s, info); }

  async onSignal(m) {
    if (this.status === 'closed' || !m || m.to && m.to !== 'host') return;
    if (m.type === 'join') {
      const legacy = m.request === undefined && m.peer === undefined;
      if (typeof m.from !== 'string' || !m.from.length || m.from.length > 64 ||
          !legacy && (typeof m.request !== 'string' || !m.request.length || m.request.length > 64)) return;
      const request = legacy ? null : m.request;
      if (!legacy && this.retiredRequests.has(`${m.from}:${request}`)) return;
      // Raum gehört schon einem Gast: nur dieser kommt mit seinem Nachweis zurück, alle anderen hören „voll“.
      if (this.bound && this.guest !== m.from && !(m.from === this.bound.id && this.bound.secret && m.proof === this.bound.secret)) {
        this.sig?.send({ type: 'full', to: m.from, request: m.request });
        return;
      }
      if (this.guest && this.guest !== m.from) { this.sig?.send({ type: 'full', to: m.from, request: m.request }); return; }
      // Der öffentliche Treffpunkt darf einen belegten Platz nicht neu vergeben.
      if (this.guest === m.from) {
        if (this.request === request && this.offer && this.status === 'connecting') this.sig?.send(this.offer);
        return;
      }
      if (this.confirmJoin && !this.approved.has(m.from)) { this.askJoin(m.from, request); return; }
      await this.startPeer(m.from, request);
    } else if (m.from === this.guest && this.pc) {
      // Gebündelte ICE-Kandidaten können dem gerade geöffneten Kanal nachlaufen.
      const lateIce = m.type === 'ice' && this.status === 'connected' && now() - this.connectedAt <= CONNECT_TIMEOUT;
      if (this.status !== 'connecting' && !lateIce) return;
      // Nur ein alter Gast, der ohne Kennungen beigetreten ist, darf hier ohne sie antworten.
      const matches = this.request === null ? m.request === undefined && m.peer === undefined :
        m.request === this.request && m.peer === this.token;
      if (!matches) return;
      const pc = this.pc;
      if (m.type === 'answer' && !pc.remoteDescription && !this.answering) {
        this.answering = true;
        try {
          await pc.setRemoteDescription({ type: 'answer', sdp: m.sdp });
          if (this.pc !== pc) return;
          for (const c of this.pendingIce.splice(0)) {
            if (this.pc !== pc) return;
            await pc.addIceCandidate(c).catch(() => {});
          }
        } catch { /* Aufbaufrist übernimmt einen fehlgeschlagenen Versuch */ }
        finally { if (this.pc === pc) this.answering = false; }
      } else if (m.type === 'ice') {
        for (const c of candsOf(m)) {
          if (this.pc !== pc) return;
          if (pc.remoteDescription) await pc.addIceCandidate(c).catch(() => {});
          else if (this.pendingIce.length < 256) this.pendingIce.push(c);
        }
      } else if (m.type === 'bye') this.dropGuest(m.reload ? 'lost' : 'leave');
    }
  }

  /** Unbekannter Gast klopft an: Host fragen, Gast warten lassen. Es gibt immer nur eine offene Anfrage. */
  askJoin(from, request) {
    const to = { to: from, ...(request === null ? {} : { request }) };
    if (this.denied.has(from) || this.asking && this.asking.from !== from) { this.sig?.send({ type: 'full', ...to }); return; }
    const first = !this.asking;
    this.asking = { from, request };
    this.sig?.send({ type: 'wait', ...to });
    if (!first) return;
    clearTimeout(this.askTimer);
    // Die Frist läuft nur, solange der Host das Pausemenü öffnen kann: Im Kampf, in Gesprächen und Szenen geht Esc nicht.
    // Dort bleibt die Anfrage stehen; danach erinnert ein neuer Hinweis daran (Koop-Prüfung 22.12.).
    let left = ASK_TIMEOUT, warBusy = false;
    const tick = () => {
      if (this.asking?.from !== from) return;
      const busy = this.hostBusy();
      if (warBusy && !busy && this.status === 'ask') this.setStatus('ask', 'again');
      warBusy = busy;
      if (!busy) left -= ASK_TICK;
      if (left <= 0) { this.rejectJoin({ renew: false }); return; }
      this.askTimer = setTimeout(tick, ASK_TICK);
    };
    this.askTimer = setTimeout(tick, ASK_TICK);
    this.setStatus('ask');
  }

  /** Host kann gerade nicht ins Pausemenü (Kampf, Gespräch, Szene): Beitrittsfrage wartet. */
  hostBusy() {
    const ui = this.ctx.ui;
    return !!(ui?.combatScene || ui?.modal && ui.modal !== 'pause');
  }

  /** Host sagt Ja: Verbindung zu genau diesem Gast aufbauen. */
  acceptJoin() {
    const a = this.asking;
    if (!a || this.status !== 'ask') return false;
    this.asking = null;
    clearTimeout(this.askTimer);
    this.approved.add(a.from);
    this.startPeer(a.from, a.request);
    return true;
  }

  /** Host sagt Nein (oder die Frage läuft ab). Nach einem Nein gilt ein neuer Code, damit der alte nicht weiter anklopft. */
  rejectJoin({ renew = true } = {}) {
    const a = this.asking;
    if (!a) return false;
    this.asking = null;
    clearTimeout(this.askTimer);
    this.denied.add(a.from);
    this.sig?.send({ type: 'full', to: a.from, ...(a.request === null ? {} : { request: a.request }) });
    if (this.status === 'ask') this.status = 'open';
    if (renew) this.renewCode();
    else this.setStatus(this.status, this.info);
    return true;
  }

  async startPeer(guestId, request) {
    this.dropPeer();
    this.guest = guestId;
    this.request = request;
    this.lastGuest = guestId;
    this.setStatus('connecting');
    const token = (this.token = rid());
    this.building = true;
    try {
      const servers = await iceServers(); // STUN + Umleitung (TURN), falls eingerichtet
      if (this.token !== token || this.guest !== guestId) return;
      this.building = false;
      const pc = createPeer(servers);
      this.pc = pc;
      this.bild = spielbild(this.ctx.game, this.bildprofil, () => !!this.combatScene()?.sys?.isActive?.(), () => {
        const sc = this.combatScene();
        return sc.phase === 'qte' ? sc.istSpielerZwei(sc.combat.actor) :
          sc.phase === 'enemy' && sc.combat.targets.some(n => sc.istSpielerZwei(n));
      });
      const stream = this.bild.stream;
      this.capture = stream;
      const track = stream.getVideoTracks()[0];
      if (track) {
        try { track.contentHint = this.bildprofil?.hinweis ?? 'detail'; } catch { /* alt */ }
        // Bis zur bestätigten Direktverbindung gilt schon beim Aushandeln das TURN-Limit.
        let transceiver;
        try {
          transceiver = pc.addTransceiver?.(track, { direction: 'sendonly', streams: [stream], sendEncodings: [{ maxBitrate: RELAY_BITRATE, maxFramerate: 30 }] });
        } catch { /* Ältere Browser handeln die Spur über addTrack aus. */ }
        bevorzugeCodec(transceiver, this.bildprofil?.codec ?? 'VP8');
        this.sender = transceiver?.sender ?? pc.addTrack(track, stream);
        this.sendezeiten = sendeBildzeiten(this.sender, this.ctx.game, () => {
          if (this.context().place !== 'combat') return null;
          return this.combatScene()?.gastZeitAktion?.() ?? null;
        });
        if (this.sendezeiten) this.bildlaufzeit = new HostBildlaufzeit();
      }
      // Ton: Effekte (Phaser) und Notenmusik laufen beim Host über eigene Audio-Ausgänge mit zum Gast
      // Musik und Effekte laufen beim Gast in eigenen Audioelementen. Das interaktive
      // Video kann sein nächstes Bild unabhängig von deren Wiedergabepuffer zeigen.
      for (const t of this.audioTracks()) pc.addTrack(t, new MediaStream([t]));
      const dc = pc.createDataChannel('koop', { ordered: true });
      this.dc = dc;
      const flanken = new Map();
      const empfangen = (msg, ungeordnet = false) => {
        if (this.pc !== pc || this.status !== 'connected') return;
        if (msg.t === 'k' && msg.nr !== undefined) {
          if (!zeitkritischerCode(msg.code)) return;
          if (ungeordnet && msg.d) {
            const ort = this.context().place, phase = this.combatScene()?.phase;
            if (!(ort === 'world' && bewegtGastfigur(msg.code)) &&
                !(ort === 'combat' && (phase === 'qte' || phase === 'enemy'))) return;
          }
          if (!neueTastenflanke(flanken, msg.code, msg.nr, ungeordnet)) return;
        }
        this.onGuestMsg(msg);
      };
      this.send = wireChannel(dc, msg => empfangen(msg), {
        source: request === null ? 'altgast' : 'gast',
        releaseKeys: () => { if (this.pc === pc) this.releaseKeys(); },
      });
      try {
        const ping = pc.createDataChannel('koop-ping', { ordered: false, maxRetransmits: 0 });
        if (ping !== dc) this.pingSend = wireChannel(ping, m => { if (this.pc === pc) this.onGuestMsg(m, true); }, { source: 'ping' });
      } catch { /* Ältere Browser nutzen den Hauptkanal. */ }
      if (request !== null) {
        try {
          const kanal = pc.createDataChannel('koop-taste', { ordered: false, maxRetransmits: 0 });
          if (kanal !== dc && kanal.label === 'koop-taste') this.schnellesRaumende = wireChannel(kanal, m => empfangen(m, true), { source: 'taste' });
        } catch { /* Die zuverlässige Tastenspur bleibt verfügbar. */ }
      }
      dc.onopen = () => this.onConnected(pc);
      dc.onclose = () => { if (this.pc === pc) this.dropGuest(); };
      const ice = iceBatcher((cands) => { if (this.pc === pc) this.sig?.send({ type: 'ice', to: guestId, request, peer: token, cands }); });
      pc.onicecandidate = (e) => { if (e.candidate) ice(e.candidate.toJSON()); };
      pc.onconnectionstatechange = () => {
        if (this.pc !== pc) return;
        clearTimeout(this.stallTimer);
        const st = pc.connectionState;
        if (st === 'failed') { const was = this.status === 'connected'; this.dropGuest(); if (!was) this.setStatus('error', 'p2p'); }
        else if (st === 'closed') this.dropGuest();
        else if (st === 'disconnected') {
          // Netz hakt: gehaltene Pfeile loslassen, damit Spieler 2 nicht weiterläuft; hängt es zu lange, Gast freigeben
          this.releaseKeys();
          this.stallTimer = setTimeout(() => { if (this.pc === pc && pc.connectionState !== 'connected') this.dropGuest(); }, STALL);
        }
      };
      this.connectTimer = setTimeout(() => { if (this.pc === pc && this.status !== 'connected') this.dropGuest(); }, CONNECT_TIMEOUT);
      const offer = await pc.createOffer();
      if (this.pc !== pc) return;
      await pc.setLocalDescription(offer);
      if (this.pc !== pc) return;
      this.offer = { type: 'offer', to: guestId, request, peer: token, sdp: offer.sdp };
      this.sig?.send(this.offer);
    } catch { if (this.token === token) { this.dropGuest(); this.setStatus('error', 'p2p'); } }
  }

  /** Audio-Spuren für den Gast (einmal angelegt, bei jeder neuen Verbindung wiederverwendet). */
  audioTracks() {
    const out = [];
    try {
      const snd = this.ctx.game?.sound;
      if (snd?.context?.createMediaStreamDestination && snd.masterVolumeNode) {
        if (!this.sfxOut) { this.sfxOut = snd.context.createMediaStreamDestination(); snd.masterVolumeNode.connect(this.sfxOut); }
        out.push(...this.sfxOut.stream.getAudioTracks());
      }
    } catch { /* ohne Effekte */ }
    try {
      const music = this.ctx.music;
      if (!music?.synth && !music?.failed) music?.start?.();
      const synth = music?.synth;
      if (synth) {
        synth._ensure();
        if (!this.musicOut || this.musicSynth !== synth) {
          this.musicOut = synth.context.createMediaStreamDestination();
          synth.limiter.connect(this.musicOut);
          this.musicSynth = synth;
        }
        out.push(...this.musicOut.stream.getAudioTracks());
      }
    } catch { /* ohne Musik */ }
    return out;
  }

  async onConnected(pc = this.pc) {
    if (!pc || this.pc !== pc || this.status === 'closed' || this.status === 'connected') return;
    const { ui, state } = this.ctx;
    // Bis zur Auswahl des ICE-Wegs mit dem TURN-Budget und flüssigem Bild beginnen.
    try {
      const p = this.sender?.getParameters();
      if (p) {
        p.degradationPreference = this.bildprofil?.anpassung ?? 'maintain-framerate';
        p.encodings = p.encodings?.length ? p.encodings : [{}];
        p.encodings[0].maxBitrate = RELAY_BITRATE;
        p.encodings[0].maxFramerate = 30;
        await this.sender.setParameters(p);
      }
    } catch { /* nicht jeder Browser kann das */ }
    if (this.pc !== pc || this.status === 'closed' || this.status === 'connected' || this.dc?.readyState !== 'open') return;
    clearTimeout(this.connectTimer);
    if (!state.hasP2()) ui.togglePlayer2();
    ui.onlineP2 = true;
    beginneGastTiming(this);
    // Eigene Pfeile/Enter/Ziffernblock des Hosts steuern in der Welt nicht mehr Spieler 2 (der sitzt am anderen Rechner)
    if (!this.blocker) {
      this.blocker = (e) => {
        if (e.fromGuest || this.status !== 'connected' || ui.modal || ui.halves?.[2]?.modal) return;
        if (e.key === 'Enter' || e.key?.startsWith('Arrow') || e.code?.startsWith('Numpad')) e.stopImmediatePropagation();
      };
      window.addEventListener('keydown', this.blocker, true);
      window.addEventListener('keyup', this.blocker, true);
    }
    this.budget = videoBudget(this.sender, pc.getConfiguration?.().iceTransportPolicy === 'relay', this.bildprofil);
    this.bild?.verbinden?.(this.sender, this.budget.quellfaktor);
    this.bild?.auffrischen?.();
    this.connectedAt = now();
    this.pingMessung = new GastLatenzmessung();
    this.lastSeen = this.connectedAt;
    this.quality = { rtt: null, netRtt: null, relay: false, loss: 0, guestHidden: false };
    clearInterval(this.beat);
    this.beat = setInterval(() => this.tick(), BEAT);
    // Wiederverbindungsnachweis nur über den verschlüsselten Kanal, bei jedem Verbinden neu (ältere Gäste ignorieren ihn)
    clearTimeout(this.unbindTimer);
    this.bound = { id: this.guest, secret: rid() };
    this.send?.({ t: 'rj', s: this.bound.secret });
    this.setStatus('connected');
    this.mirror();
    this.tick();
  }

  /** Lebenszeichen + Messung: Ping zum Gast, Weg (direkt/Umleitung), weniger Bandbreite über die Umleitung. */
  async tick() {
    if (this.status !== 'connected' || !this.pc) return;
    const ts = now();
    this.schnellerPing = sendePing(this, { t: 'ping', ts }) ? ts : null;
    // Vom Gast kommt nichts mehr (Handy gesperrt, Netz weg): gehaltene Tasten loslassen, damit Spieler 2 nicht weiterläuft
    if (now() - (this.lastSeen ?? 0) > QUIET / 2) this.releaseKeys();
    if (now() - (this.lastSeen ?? 0) > QUIET) { this.dropGuest(); return; }
    const pc = this.pc;
    const st = await readStats(pc, this.statsPrev);
    if (pc !== this.pc) return;
    this.statsPrev = st;
    this.quality.relay = st.relay;
    // Ein älterer Gast kennt nur den Hauptkanal. Dann dient die ICE-Statistik als Rückfall.
    if (st.rtt != null) {
      this.quality.rtt = smooth(this.quality.netRtt == null ? null : this.quality.rtt, st.rtt, 0.5);
      this.quality.netRtt = st.rtt;
    }
    const schnell = this.pingMessung?.schnelleRtt(now());
    if (schnell != null) this.quality.rtt = schnell;
    if (this.quality.hostAusgleich != null && !this.bildlaufzeit?.stand(now())) delete this.quality.hostAusgleich;
    this.budget?.pruefen(st.relay);
    this.bild?.netztakt?.(st.relay || pc.getConfiguration?.().iceTransportPolicy === 'relay');
    if (pc === this.pc) this.onStatus('quality', this.quality);
  }

  /** Oberfläche beobachten und gedrosselt an den Gast schicken. */
  mirror() {
    clearTimeout(this.uiTimer);
    this.uiTimer = null;
    const root = this.ctx.ui.root;
    this.lastUi = null;
    this.spiegelBasis = null;
    const pc = this.pc;
    let gesendet = -Infinity;
    const push = () => {
      this.uiTimer = null;
      if (this.pc !== pc || this.status !== 'connected') return;
      // Datenkanal noch voll (langsame Leitung): später schicken, statt alte Stände aufzustauen
      if ((this.dc?.bufferedAmount ?? 0) > UI_BACKLOG) { this.uiTimer = setTimeout(push, UI_EVERY); return; }
      const html = this.privateHostMenu() ? '' : root.innerHTML;
      const cls = root.className;
      const scope = this.inputScope();
      if (html === this.lastUi?.html && cls === this.lastUi?.cls && scope === this.lastUi?.scope) return;
      const rev = (this.uiRev = (this.uiRev ?? 0) + 1);
      const alt = this.lastUi;
      const teile = this.teilbereit && html && root.childNodes ? uiTeile(root) : null;
      const delta = alt && alt.cls === cls && alt.scope === scope && teileNachricht(alt.teile, teile, rev, alt.rev);
      const stand = delta || (this.spiegelbereit && spiegelNachricht(this.spiegelBasis, html, cls, scope, rev))
        || { t: 'ui', html, cls, rev, scope };
      if (this.send?.(stand)) {
        if (stand.t !== 'ut') this.spiegelBasis = { html, rev };
        this.lastUi = { html, cls, rev, scope, teile };
        gesendet = now();
      }
    };
    this.observer?.disconnect();
    this.observer = new MutationObserver(() => {
      if (this.uiTimer != null) return;
      const rest = UI_EVERY - (now() - gesendet);
      if (rest <= 0) push();
      else this.uiTimer = setTimeout(push, rest);
    });
    this.observer.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    push();
  }

  /** Wo steht Spieler 2 gerade: Welt, Kampf oder ein Fenster? */
  context() {
    const ui = this.ctx.ui;
    const half = ui.halves?.[2];
    const modal = ui.modal || half?.modal || null;
    // split: das Fenster gehört einer Bildhälfte (dort ist Esc für Spieler 2 der Ziffernblock 0). Ein Fenster über beiden
    // Hälften (Pausenmenü, Kapitelrückblick) bedient die ganze Oberfläche und nimmt Esc direkt.
    return { place: modal === 'combat' ? 'combat' : modal ? 'menu' : 'world', split: !!ui.halves && !ui.modal, modal };
  }

  p2Scene() {
    const g = this.ctx.game;
    const w2 = g.scene.getScene('world2');
    if (w2?.sys.isActive() && w2.splitRole === 2) return w2;
    return g.scene.getScene('world');
  }

  combatScene() {
    const ui = this.ctx.ui;
    return ui.halves?.[2]?.combatScene ?? ui.combatScene ?? null;
  }

  onGuestMsg(m, schnell = false) {
    if (!m || this.status !== 'connected') return;
    this.lastSeen = now();
    if (m.t === 'ping') { sendePing(this, { t: 'pong', ts: m.ts }); return; }
    if (m.t === 'pong') {
      const elapsed = typeof m.ts === 'number' ? now() - m.ts : -1;
      if (schnell && m.ts === this.schnellerPing) this.pingMessung?.ping(elapsed, now());
      if (elapsed >= 0 && elapsed <= QUIET && this.quality.netRtt == null) this.quality.rtt = smooth(this.quality.rtt, elapsed);
      return;
    }
    if (m.t === 'hidden') {
      this.quality.guestHidden = !!m.v;
      if (m.v) this.releaseKeys();
      this.onStatus('quality', this.quality);
      return;
    }
    if (m.t === 'teilbereit') { this.teilbereit = true; return; }
    if (m.t === 'spiegelbereit') { this.spiegelbereit = true; return; }
    if (m.t === 'sichtbild') {
      const seitHostbild = this.sendezeiten?.alter(m.bildRtp);
      if (seitHostbild != null && this.bildlaufzeit) {
        this.bildlaufzeit.bild(m.bildRtp, seitHostbild, this.lastSeen);
        const probe = this.bildlaufzeit.stand(this.lastSeen);
        if (probe && this.lastSeen >= (this.naechsteBestaetigung ?? 0)) {
          this.quality.hostAusgleich = probe.median;
          this.send?.({ t: 'hostzeit', ms: probe.median });
          this.naechsteBestaetigung = this.lastSeen + 900;
        }
      }
      return;
    }
    if (m.t === 'timing') {
      if (!this.zeitbereit) this.zeitbereit = this.send?.({ t: 'zeitbereit' });
      if (this.sendezeiten && !this.rtpbereit) this.rtpbereit = this.send?.({ t: 'rtpbereit' });
      this.quality.timing = { ausgleich: m.ausgleich, zuschlag: m.zuschlag };
      return;
    }
    if (m.t === 'vollstand') {
      if (this.teilbereit && now() - this.vollstandZeit >= 1000) {
        this.vollstandZeit = now();
        this.mirror();
      }
      return;
    }
    // Alte Gäste können keine Ansichtsrevision zurückschicken. Der Host prüft auch
    // für sie seinen letzten Spiegel, den aktuellen Zug und die eigene Ebene von Spieler 2.
    const legacy = this.request === null;
    if (m.t === 'k' || m.t === 'c') {
      // Das Alter gehört nur zu diesem Ereignis. Auch Klicks/Pad-Aktionen gehen synchron zur Szene.
      const seitHostbild = m.bildRtp == null ? null : this.sendezeiten?.alter(m.bildRtp);
      const bildAktion = seitHostbild == null ? undefined : this.sendezeiten?.aktion?.(m.bildRtp);
      this.tastenAusgleich = seitHostbild == null ? m.bildalter : Math.min(MAX_AUSGLEICH, seitHostbild);
      try {
        if (m.t === 'k') {
          this.guestKey(m.code, !!m.d, m.key, legacy ? this.lastUi?.scope : m.scope, bildAktion, seitHostbild);
          if (this.tastenAktion) this.bildlaufzeit?.bild(m.bildRtp, seitHostbild, this.lastSeen);
        } else this.guestClick(legacy ? { ...m, rev: this.lastUi?.rev } : m);
      } finally { this.tastenAusgleich = null; this.tastenAktion = null; }
    }
    else if (m.t === 'v') this.guestInput(legacy ? { ...m, rev: this.lastUi?.rev } : m);
    else if (m.t === 'bye') this.dropGuest(m.reload ? 'lost' : 'leave');
  }

  /** Taste des Gastes beim Host auslösen (als Taste von Spieler 2). */
  guestKey(code, down, key, scope, bildAktion, seitHostbild) {
    // Loslassen muss auch nach einem Menü-/Kampfwechsel und während einer Pause funktionieren.
    if (!down) {
      this.rawDown.delete(code);
      for (const step of translateGuestKey({ place: 'world' }, code, false, key)) {
        if (step.type === 'keyup' && this.held.has(step.code)) this.fire(step);
      }
      return;
    }
    if (this.rawDown.has(code) || this.privateHostMenu()) return;
    const ctx = this.context();
    const sc = this.combatScene();
    const gleicherScope = scope === this.inputScope();
    const zeittaste = TAKTTASTEN.has(code) || ABWEHRTASTEN.has(code);
    const kampfhilfe = sc?.ui?.foto || sc?.ui?.layer?.querySelector?.('.cb-legend:not(.hidden)');
    const zeitphase = ctx.place === 'combat' && (sc?.phase === 'qte' || sc?.phase === 'enemy');
    if (zeittaste && zeitphase && !kampfhilfe && seitHostbild > MAX_HOSTBILD) return;
    if (zeittaste && !kampfhilfe && bildAktion !== undefined && (bildAktion || zeitphase)) {
      // Das Video und der HTML-Spiegel kommen auf eigenen Wegen. Nur ein echtes
      // Bild der noch offenen Abwehr oder des aktuellen Balkens darf den Tastendruck zuordnen.
      if (!bildAktion || !zeitphase || !sc.gastZeitAktionOffen?.(bildAktion)) return;
      const passend = sc.phase === 'qte' ? TAKTTASTEN.has(code) : sc.phase === 'enemy' && ABWEHRTASTEN.has(code);
      if (!passend) return;
      this.tastenAktion = bildAktion;
      this.tastenAusgleich = seitHostbild;
    } else if (!gleicherScope) return;
    this.rawDown.add(code);
    this.bild?.eingabe?.();
    const command = ctx.place === 'menu' && menuPadCommand(code);
    if (command) {
      if (down) menuPadStep(this.ctx.ui, { lx: 0, ly: 0, rx: 0, ry: 0 }, { [command]: true }, 0, 2, true);
      return;
    }
    // Kampf zu zweit: im Auswahlmenü wählt der Gast nur, wenn Spieler 2 dran ist
    if (ctx.place === 'combat' && this.hostCombatTurn(sc)) return;
    for (const step of translateGuestKey(ctx, code, down, key)) {
      if (step.act) this.guestAct(step);
      else this.fire(step);
    }
  }

  fire({ type, code, key, keyCode }) {
    if (type === 'keydown') this.held.add(code); else this.held.delete(code);
    const e = new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true });
    Object.defineProperty(e, 'keyCode', { get: () => keyCode });
    Object.defineProperty(e, 'which', { get: () => keyCode });
    e.fromGuest = true;
    window.dispatchEvent(e);
  }

  /** Hat der Host sein eigenes Pausenmenü offen (nicht das des Gastes)? */
  privateHostMenu() {
    const ui = this.ctx.ui;
    return (ui.modal === 'pause' && !ui.pauseGast) ||
      ['title', 'foto', 'notiz', 'notizen', 'testreise', 'testmarathon', 'testcode'].includes(ui.modal);
  }

  hostCombatTurn(sc) {
    return !!sc?.combat && (sc.combat.duo ? sc.phase === 'menu' && sc.combat.actor !== 2 : !sc.combat.alsP2);
  }

  guestTarget(path) {
    const ui = this.ctx.ui;
    if (this.privateHostMenu()) return null;
    const el = resolvePath(ui.root, path);
    if (!el || el.closest('[hidden], .hidden, [inert], :disabled, [aria-disabled="true"]')) return null;
    const layer = ui.modal ? ui.layer : ui.halves?.[2]?.layer;
    if (layer?.contains(el)) {
      if (el.closest('.combat') && this.hostCombatTurn(this.combatScene())) return null;
      return el;
    }
    return !ui.modal && !ui.halves?.[2]?.modal && el.closest('.prompt2, [data-tbar="2"]') ? el : null;
  }

  /** Nachricht an den Gast (z. B. aus seinem Pausenmenü: Optionen bei ihm öffnen, Online-Spiel verlassen). */
  toGuest(m) { this.send?.(m); }

  /** Pausenmenü des Gastes: hält wie das des Hosts das Spiel für beide an. Nur in der Welt, nicht über einem Fenster. */
  guestPause() {
    const ui = this.ctx.ui;
    if (ui.modal || ui.halves?.[1]?.modal || ui.halves?.[2]?.modal || ui.combatScene || ui.foto) return;
    if (performance.now() < (ui.blockedUntil ?? 0)) return;
    ui.openPause?.('', { gast: true });
  }

  guestAct(step) {
    if (step.act === 'pause') { this.guestPause(); return; }
    const scene = this.p2Scene();
    if (step.act === 'combatPad') { this.combatScene()?.padHandler?.(null, { index: step.button, fromGuest: true }); return; }
    if (step.act === 'talentMove') { scene?.ui?.moveTalentSel2?.(step.dir); return; }
    if (scene) scene.pending2 = step.act; // inventory, notebook, pathway, talent:sel (WorldScene.handleKeys)
  }

  /** Klick des Gastes auf seine Kopie der Oberfläche: dasselbe Element beim Host anklicken. */
  guestClick({ path, fx = 0.5, fy = 0.5, rev }) {
    if (!this.currentUi(rev) || !Array.isArray(path)) return;
    const el = this.guestTarget(path);
    if (!el) return;
    const punkt = () => {
      const r = el.getBoundingClientRect();
      return { bubbles: true, cancelable: true, clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, button: 0 };
    };
    let opts = punkt();
    const getroffen = () => el.contains(el.ownerDocument.elementFromPoint(opts.clientX, opts.clientY));
    if (!getroffen()) {
      // Der Gast scrollt seine Kopie selbst: Knöpfe weiter unten (Ritual im Pfad-Tab, lange Listen) liegen beim Host dann
      // außerhalb des sichtbaren Bereichs. Erst dorthin scrollen; verdeckte Elemente bleiben weiter gesperrt (Koop-Prüfung 22.12.).
      el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      opts = punkt();
      if (!getroffen()) return;
    }
    const event = new MouseEvent('click', opts);
    event.fromGuest = true;
    el.dispatchEvent(event);
  }

  /**
   * Der Gast tippt in seine Kopie eines Suchfelds (Notizbuch, Lexikon, Bestiarium): Text beim Host ins selbe Feld setzen
   * und dessen input-Ereignis auslösen. Nur Spielfelder im eigenen Fenster, keine Konto-/Raumcodes des Hosts.
   */
  guestInput({ path, value, submit = false, rev }) {
    if (!this.currentUi(rev) || !Array.isArray(path)) return;
    const ui = this.ctx.ui;
    const el = this.guestTarget(path);
    if (!guestMenuField(el) || !menuOwner(ui, 2)?.layer.contains(el)) return;
    el.value = String(value ?? '').slice(0, el.maxLength > 0 ? Math.min(el.maxLength, 80) : 80);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    if (submit) {
      const e = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true });
      e.fromGuest = true;
      el.dispatchEvent(e);
    }
  }

  inputScope() {
    const ctx = this.context();
    const sc = this.combatScene();
    if (this.scopeCombat !== sc?.combat) { this.scopeCombat = sc?.combat; this.combatSerial = (this.combatSerial ?? 0) + 1; }
    return JSON.stringify([ctx.place, ctx.modal, ctx.split, this.combatSerial, sc?.phase, sc?.combat?.round, sc?.combat?.actor]);
  }

  currentUi(rev) {
    const root = this.ctx.ui.root;
    return !!this.lastUi && rev === this.lastUi.rev && root.innerHTML === this.lastUi.html && root.className === this.lastUi.cls;
  }

  releaseKeys() {
    this.rawDown.clear();
    for (const code of [...this.held]) this.fire({ type: 'keyup', code, key: code, keyCode: { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 }[code] ?? 0 });
    this.held.clear();
  }

  dropPeer() {
    beendeGastTiming(this);
    const { pc, dc, capture } = this;
    if (this.guest && this.request) {
      this.retiredRequests.add(`${this.guest}:${this.request}`);
      if (this.retiredRequests.size > 64) this.retiredRequests.delete(this.retiredRequests.values().next().value);
    }
    // Vor close ungültig machen: Browser dürfen dabei sofort onclose auslösen.
    this.pc = null;
    this.dc = null;
    this.capture = null;
    this.send = null;
    this.ctx.ui.onlineP2 = false;
    if (this.ctx.ui.modal === 'pause' && this.ctx.ui.pauseGast) this.ctx.ui.close();
    this.pendingIce = [];
    this.answering = false;
    this.offer = null;
    clearTimeout(this.connectTimer);
    clearTimeout(this.stallTimer);
    clearInterval(this.beat);
    this.beat = null;
    this.budget?.stop();
    this.budget = null;
    this.sendezeiten?.stop();
    this.sendezeiten = null;
    this.bildlaufzeit = null;
    this.naechsteBestaetigung = null;
    this.zeitbereit = false;
    this.rtpbereit = false;
    this.pingSend = null;
    this.schnellesRaumende = null;
    this.sender = null;
    this.teilbereit = false;
    this.spiegelbereit = false;
    this.spiegelBasis = null;
    this.vollstandZeit = -Infinity;
    this.bild?.stop();
    this.bild = null;
    this.statsPrev = null;
    this.building = false;
    this.token = null;
    this.observer?.disconnect();
    this.observer = null;
    clearTimeout(this.uiTimer);
    this.uiTimer = null;
    this.releaseKeys();
    try { dc?.close(); } catch { /* egal */ }
    try { pc?.close(); } catch { /* egal */ }
    for (const track of capture?.getTracks() ?? []) track.stop();
  }

  /** Gast ist weg: Spieler 2 bleibt im Spiel (wie lokal), der Raum bleibt offen für einen neuen Versuch. */
  dropGuest(reason = 'lost') {
    const was = this.status === 'connected';
    this.dropPeer();
    this.guest = null;
    this.ctx.ui.onlineP2 = false;
    if (this.status !== 'closed') this.setStatus(was ? 'left' : 'open', reason);
    if (!this.bound || this.status === 'closed') return;
    // Regulär gegangen: neuer Code sofort. Abriss: Der Gast darf REJOIN_TIMEOUT lang zurück, danach neuer Code.
    clearTimeout(this.unbindTimer);
    if (reason === 'leave') this.renewCode();
    else this.unbindTimer = setTimeout(() => { if (!this.guest || this.status !== 'connected') this.renewCode(); }, REJOIN_TIMEOUT + 15000);
  }

  close() {
    if (this.status === 'closed') return;
    this.signalToken = null;
    clearTimeout(this.unbindTimer);
    clearTimeout(this.askTimer);
    this.asking = null;
    this.bound = null;
    clearInterval(this.signalWatch);
    try { this.send?.({ t: 'bye' }); } catch { /* egal */ }
    // Ein verlorener UI-Stand kann das geordnete Raumende über Sekunden aufhalten.
    // Der Rückweg der schnellen Tastenspur ist frei. Wiederholungen gehören nur zu diesem Peer.
    const schnell = this.schnellesRaumende;
    if (schnell) {
      schnell({ t: 'bye' });
      for (const ms of [140, 400]) setTimeout(() => schnell({ t: 'bye' }), ms);
    }
    // Auch über den Treffpunkt: Ein Gast, der gerade nach einem Abriss neu anklopft, erfährt so sofort, dass der Raum zu ist
    try { this.sig?.send({ type: 'closed', to: '*', code: this.code }); } catch { /* egal */ }
    // Leitung einen Moment offen lassen, damit das „bye“ ankommt (beim Schließen des Tabs geht das nicht, dann merkt es der Gast am Abriss)
    const { pc, dc } = this;
    this.pc = null;
    this.dc = null;
    setTimeout(() => { try { dc?.close(); } catch { /* egal */ } try { pc?.close(); } catch { /* egal */ } }, 3500);
    this.dropPeer();
    this.guest = null;
    this.ctx.ui.onlineP2 = false;
    const sig = this.sig;
    this.sig = null;
    setTimeout(() => sig?.close(), 400);
    if (this.onVis) { document.removeEventListener('visibilitychange', this.onVis); this.onVis = null; }
    if (this.blocker) { window.removeEventListener('keydown', this.blocker, true); window.removeEventListener('keyup', this.blocker, true); this.blocker = null; }
    this.setStatus('closed');
  }
}

// --- Gast ------------------------------------------------------------------------------------------------------------

export class OnlineGuest {
  /** ctx: { game, ui, music, frame }. onStatus: 'joining', 'connecting', 'connected', 'rejoining', 'notfound', 'full', 'error', 'ended'. */
  constructor(ctx, onStatus = () => {}) {
    this.ctx = ctx;
    this.onStatus = onStatus;
    this.id = rid();
    this.status = 'idle';
    this.pendingIce = [];
    this.audios = [];
    this.quality = { rtt: null, netRtt: null, relay: false, loss: 0 };
  }

  setStatus(s, info) { this.status = s; this.info = info; this.onStatus(s, info); }

  /** Raum suchen. rejoin: nach einem Abriss erneut anklopfen (länger, ohne Rückfall ins Hauptmenü). */
  async join(code, { rejoin = false } = {}) {
    this.cancelled = false;
    const token = (this.joinToken = rid());
    this.request = rid();
    this.code = code;
    if (!rejoin) {
      // Nach Neuladen/Absturz: Mit gleicher Kennung und Nachweis kommt der Gast in seinen Raum zurück (statt „voll“)
      const r = leseRueckkehr();
      if (r?.code === code) { this.id = r.id; this.rejoinProof = r.proof; }
    }
    this.setStatus(rejoin ? 'rejoining' : 'joining');
    if (!rejoin && !hasRtc()) { this.setStatus('error', 'nortc'); return; }
    if (!rejoin && isOffline()) { this.setStatus('error', 'offline'); return; }
    if (rejoin && isOffline()) { this.retryLater(); return; } // erst wieder anklopfen, wenn Netz da ist
    try {
      const sig = await openSignal(code, (m) => { if (this.joinToken === token && !this.cancelled) return this.onSignal(m); });
      if (this.joinToken !== token || this.cancelled) { sig.close(); return; }
      this.sig = sig;
    } catch (e) {
      if (this.joinToken !== token || this.cancelled) return;
      if (rejoin) { this.retryLater(); return; }
      this.setStatus('error', String(e?.message ?? e));
      return;
    }
    const knock = () => this.sig?.send({ type: 'join', from: this.id, to: 'host', request: this.request, ...(this.rejoinProof ? { proof: this.rejoinProof } : {}) });
    knock();
    this.knocker = setInterval(knock, JOIN_EVERY);
    clearTimeout(this.giveUp);
    if (!rejoin) this.giveUp = setTimeout(() => { if (this.status === 'joining') { this.leave(); this.setStatus('notfound'); } }, JOIN_TIMEOUT);
  }

  stopKnocking() { clearInterval(this.knocker); this.knocker = null; clearTimeout(this.giveUp); }

  async onSignal(m) {
    if (!m || this.cancelled || this.status === 'ended') return;
    // Host hat den Raum geschlossen (kommt an alle, die gerade im Raum anklopfen)
    if (m.type === 'closed' && m.to === '*') {
      if (this.status === 'connected' || this.status === 'ended') return;
      this.hostLeft = true;
      this.leave();
      if (this.inView) this.finalEnd('host'); else this.setStatus('notfound');
      return;
    }
    if (m.to !== this.id || m.request !== this.request) return;
    if (m.type === 'wait') {
      // Host muss den Beitritt erst bestätigen: weiter anklopfen, aber länger Geduld haben.
      // Der Host wiederholt „warte“ bei jedem Anklopfen, solange seine Frage offen ist (auch während er kämpft); erst wenn
      // das ausbleibt, gibt der Gast auf.
      if (this.peerToken || !['joining', 'waiting'].includes(this.status)) return;
      clearTimeout(this.giveUp);
      this.giveUp = setTimeout(() => { if (this.status === 'waiting') { this.leave(); this.setStatus('full', 'denied'); } }, WAIT_SILENCE);
      if (this.status !== 'waiting') this.setStatus('waiting');
      return;
    }
    if (m.type === 'full') {
      if (this.peerToken || !['joining', 'rejoining', 'waiting'].includes(this.status)) return;
      const denied = this.status === 'waiting';
      this.leave();
      if (this.inView) this.finalEnd('full'); else this.setStatus('full', denied ? 'denied' : undefined);
      return;
    }
    if (m.type === 'offer') {
      if (this.pc || this.building || typeof m.peer !== 'string') return;
      const token = (this.peerToken = m.peer);
      this.stopKnocking();
      if (this.status !== 'rejoining') this.setStatus('connecting');
      this.building = true;
      try {
        const servers = await iceServers(); // STUN + Umleitung (TURN), falls eingerichtet
        if (this.cancelled || this.peerToken !== token || this.status === 'ended' || this.pc) return;
        this.building = false;
        const pc = createPeer(servers);
        this.pc = pc;
        pc.ontrack = (e) => {
          if (this.pc !== pc) return;
          if (e.track.kind === 'audio') { this.playAudio(e.track); return; }
          if (!this.standardPuffer && e.receiver) {
            try {
              if ('jitterBufferTarget' in e.receiver) e.receiver.jitterBufferTarget = 0;
              else if ('playoutDelayHint' in e.receiver) e.receiver.playoutDelayHint = 0;
            } catch { /* Der Empfänger verwendet seinen adaptiven Puffer. */ }
          }
          this.stream = new MediaStream([e.track]);
          if (this.video) this.video.srcObject = this.stream;
        };
        pc.ondatachannel = (e) => {
          if (this.pc !== pc) return;
          const dc = e.channel;
          if (dc.label === 'koop-taste' && !dc.ordered && dc.maxRetransmits === 0 && dc.maxPacketLifeTime == null && !this.tasteSend) {
            this.tasteSend = wireChannel(dc, m => { if (this.pc === pc) this.onHostMsg(m); }, { source: 'raumende' });
            return;
          }
          if (dc.label === 'koop-ping' && !dc.ordered && dc.maxRetransmits === 0 && dc.maxPacketLifeTime == null && !this.pingSend) {
            this.pingSend = wireChannel(dc, m => { if (this.pc === pc) this.onHostMsg(m, true); }, { source: 'ping' });
            return;
          }
          if (this.dc === dc) return;
          if (this.dc || dc.label !== 'koop' || !dc.ordered || dc.maxPacketLifeTime != null || dc.maxRetransmits != null) {
            dc.close();
            return;
          }
          this.dc = dc;
          const send = wireChannel(dc, (msg) => { if (this.pc === pc) this.onHostMsg(msg); });
          const flanken = new Map();
          this.send = (msg) => {
            if (this.pc !== pc || this.cancelled) return false;
            if (['k', 'c', 'v'].includes(msg.t) && this.status !== 'connected') return false;
            if (this.zeitbereit && (msg.t === 'k' && msg.d || msg.t === 'c')) {
              const zeit = now(), bild = this.messung?.sichtbaresBild(zeit);
              const bildalter = this.messung?.tastenAlter(zeit, this.quality.netRtt, bild);
              if (bildalter != null) msg = { ...msg, bildalter };
              if (this.rtpbereit) {
                const bildRtp = this.messung?.tastenBildRtp(zeit, this.video, bild);
                if (Number.isInteger(bildRtp)) msg = { ...msg, bildRtp };
              }
            }
            const paket = { ...msg, ...(['c', 'v'].includes(msg.t) ? { rev: this.uiRev } : {}), ...(msg.t === 'k' ? { scope: this.inputScope } : {}) };
            if (msg.t === 'k' && this.tasteSend && zeitkritischerCode(msg.code)) {
              paket.nr = (flanken.get(msg.code) ?? 0) + 1;
              flanken.set(msg.code, paket.nr);
              this.tasteSend(paket);
              // Eine zweite Kopie im nächsten Netzpaket überbrückt auch den Verlust
              // eines ganzen Datagramms, das die beiden ersten Kopien gebündelt hat.
              if (this.quality.relay || this.quality.loss > 0) {
                setTimeout(() => { if (this.pc === pc && this.status === 'connected') this.tasteSend?.(paket); }, 16);
              }
            }
            return send(paket);
          };
          this.dc.onopen = () => { if (this.pc === pc) this.onConnected(); };
          this.dc.onclose = () => { if (this.pc === pc) this.lost(); };
        };
        const ice = iceBatcher((cands) => { if (this.pc === pc) this.sig?.send({ type: 'ice', from: this.id, to: 'host', request: m.request, peer: token, cands }); });
        pc.onicecandidate = (e) => { if (e.candidate) ice(e.candidate.toJSON()); };
        pc.onconnectionstatechange = () => {
          if (this.pc !== pc) return;
          clearTimeout(this.stallTimer);
          const st = pc.connectionState;
          if (st === 'failed' || st === 'closed') this.lost('p2p');
          else if (st === 'disconnected') this.stallTimer = setTimeout(() => { if (this.pc === pc && pc.connectionState !== 'connected') this.lost(); }, STALL);
        };
        // Ohne direkten Weg (strenges NAT) hängt der Aufbau sonst lange in „checking“
        clearTimeout(this.connectTimer);
        this.connectTimer = setTimeout(() => { if (this.pc === pc && this.status !== 'connected') this.lost('p2p'); }, CONNECT_TIMEOUT);
        await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp });
        if (this.pc !== pc) return;
        for (const c of this.pendingIce.splice(0)) {
          if (this.pc !== pc) return;
          if (c.peer === token) await pc.addIceCandidate(c.cand).catch(() => {});
        }
        const answer = await pc.createAnswer();
        if (this.pc !== pc) return;
        await pc.setLocalDescription(answer);
        if (this.pc !== pc) return;
        this.sig?.send({ type: 'answer', from: this.id, to: 'host', request: m.request, peer: token, sdp: answer.sdp });
      } catch { if (!this.cancelled && this.peerToken === token) this.lost('p2p'); }
    } else if (m.type === 'ice') {
      if (typeof m.peer !== 'string' || this.peerToken && m.peer !== this.peerToken) return;
      const pc = this.pc;
      for (const c of candsOf(m)) {
        if (this.pc !== pc) return;
        if (pc?.remoteDescription) await pc.addIceCandidate(c).catch(() => {});
        else if (this.pendingIce.length < 256) this.pendingIce.push({ peer: m.peer, cand: c });
      }
    }
  }

  /** Ton des Hosts abspielen (Effekte und Musik kommen als eigene Spuren). */
  playAudio(track) {
    const a = document.createElement('audio');
    a.autoplay = true;
    a.srcObject = new MediaStream([track]);
    a.className = 'net-audio';
    a.volume = gastLautstaerke(); // eigene Lautstärke des Gastes (Pausenmenü → Optionen)
    this.ctx.frame?.appendChild(a);
    this.audios.push(a);
    track.addEventListener('ended', () => { a.remove(); this.audios = this.audios.filter((x) => x !== a); });
    const go = () => a.play().catch(() => {
      // Browser will eine Geste: beim nächsten Tastendruck/Klick nochmal
      const once = () => { a.play().catch(() => {}); };
      window.addEventListener('keydown', once, { once: true, capture: true });
      window.addEventListener('pointerdown', once, { once: true, capture: true });
    });
    go();
  }

  onConnected() {
    if (this.cancelled || this.status === 'ended' || this.status === 'connected') return;
    clearTimeout(this.retryTimer);
    clearTimeout(this.connectTimer);
    this.rejoinDeadline = null;
    this.stopKnocking();
    this.sig?.close(); // Treffpunkt wird nicht mehr gebraucht (bei einem Abriss klopft der Gast neu an)
    this.sig = null;
    this.enterView();
    const messung = this.messung = new GastLatenzmessung();
    const bild = (_zeit, meta) => {
      if (this.messung !== messung) return;
      messung.bild(meta);
      // Neues Bild im Spiel, auch nach einem langen Standbild. Die Bestätigung läuft
      // wie eine echte Taste zurück und kann beim Host dessen eigene Zeichnung benennen.
      if (this.rtpbereit && _zeit >= (this.naechsterBildbericht ?? 0)) {
        const rtp = messung.sichtbaresBild(_zeit)?.rtpTimestamp;
        if (Number.isInteger(rtp)) {
          this.send?.({ t: 'sichtbild', bildRtp: rtp });
          this.naechsterBildbericht = _zeit + 1000;
        }
      }
      this.bildCallback = this.video.requestVideoFrameCallback(bild);
    };
    this.bildCallback = this.video?.requestVideoFrameCallback?.(bild);
    this.endBox?.remove();
    this.endBox = null;
    clearInterval(this.boxTicker);
    this.lastSeen = now();
    this.hostHidden = false;
    this.showBanner();
    clearInterval(this.beat);
    this.beat = setInterval(() => this.tick(), BEAT);
    this.setStatus('connected');
    this.tick();
  }

  /** Lebenszeichen + Messung: Ping zum Host, Weg und Bildverlust; hängt die Leitung zu lange, neu verbinden. */
  async tick() {
    if (this.status !== 'connected' || !this.pc) return;
    const ts = now();
    this.schnellerPing = sendePing(this, { t: 'ping', ts }) ? ts : null;
    const hidden = typeof document !== 'undefined' && document.hidden;
    if (!hidden && now() - (this.lastSeen ?? 0) > (this.hostHidden ? REJOIN_TIMEOUT : QUIET)) { this.lost('quiet'); return; }
    const pc = this.pc;
    const st = await readStats(pc, this.statsPrev);
    if (pc !== this.pc) return;
    this.statsPrev = st;
    this.quality.relay = st.relay;
    // Der schnelle Kanal misst den tatsächlichen Eingabeweg auch dann, wenn der ICE-Zähler noch alt ist.
    const schnell = this.messung?.schnelleRtt(now());
    if (st.rtt != null) {
      this.quality.rtt = smooth(this.quality.netRtt == null ? null : this.quality.rtt, st.rtt, 0.5);
      this.quality.netRtt = st.rtt;
    }
    if (schnell != null) this.quality.rtt = schnell;
    if (st.loss != null) this.quality.loss = smooth(this.quality.loss, st.loss, 0.5);
    if (this.quality.hostAusgleich != null && now() - this.hostZeitAm > 8000) delete this.quality.hostAusgleich;
    const timing = this.messung?.stand(now(), st.rtt, st.empfangBisAnzeige);
    if (timing && !hidden) {
      this.quality.timing = timing;
      this.send?.({ t: 'timing', ...timing });
    }
    this.showQuality();
  }

  /** Kleine Anzeige oben rechts: Ping, Weg (direkt/Umleitung), Bildverlust. Farbe je nach Güte. */
  showQuality() {
    const frame = this.ctx.frame;
    if (!frame || !this.inView) return;
    if (!this.qBox) {
      this.qBox = document.createElement('div');
      this.qBox.className = 'net-quality';
      this.qBox.setAttribute('data-no-tr', '');
      frame.appendChild(this.qBox);
    }
    const q = this.quality;
    const t = qualityText(q);
    const lvl = this.status === 'connected' ? qualityLevel(q) : 'schlecht';
    this.qBox.className = `net-quality q-${lvl}`;
    this.qBox.textContent = this.status === 'connected' ? `● ${t.ms} · ${tr(t.way)}${t.loss ? ` · ${t.loss} ${tr('Verlust')}` : ''}` : `● ${tr('getrennt')}`;
    if (this.status === 'connected' && netdiagAktiv()) {
      if (this.statsPrev?.video) this.qBox.textContent += ' · ' + this.statsPrev.video;
      if (q.timing) this.qBox.textContent += ' · ' + tr('Ausgleich {n} ms').replace('{n}', q.hostAusgleich ?? q.timing.ausgleich);
    }
    this.qBox.title = lvl === 'schlecht' ? tr('Schwache Verbindung: Tasten und Bild kommen verzögert an.') : tr('Verbindung zum Host');
  }

  /** Hinweisleiste oben (z. B. „Host hat das Spiel im Hintergrund“). Ohne Text: ausblenden. */
  showBanner(text = '') {
    if (!text) { this.banner?.remove(); this.banner = null; return; }
    if (!this.banner) {
      this.banner = document.createElement('div');
      this.banner.className = 'net-banner';
      this.ctx.frame?.appendChild(this.banner);
    }
    this.banner.textContent = text;
  }

  /** Gast wechselt den Tab / sperrt das Handy und kommt zurück: Host Bescheid geben, Leitung prüfen, notfalls neu verbinden. */
  visibility() {
    const hidden = document.hidden;
    if (this.status === 'connected') this.send?.({ t: 'hidden', v: hidden });
    if (hidden) { this.onBlur?.(); return; }
    if (this.status === 'connected') {
      const pc = this.pc;
      const bad = !pc || ['failed', 'closed', 'disconnected'].includes(pc.connectionState) || this.dc?.readyState !== 'open';
      if (bad) { this.lost('wake'); return; }
      // Nach einer Handy-Sperre meldet der Browser oft noch „verbunden“, obwohl nichts mehr ankommt: kurz auf ein Lebenszeichen warten
      const since = now();
      sendePing(this, { t: 'ping', ts: since });
      clearTimeout(this.wakeTimer);
      this.wakeTimer = setTimeout(() => { if (this.status === 'connected' && this.pc === pc && (this.lastSeen ?? 0) < since) this.lost('wake'); }, WAKE_CHECK);
    } else if (this.status === 'rejoining') {
      // Während der Sperre lief die Frist weiter: neu beginnen und sofort anklopfen
      this.rejoinDeadline = Date.now() + REJOIN_TIMEOUT;
      this.retryLater(0);
    }
  }

  /** Gast-Ansicht: eigenes Spiel schlafen legen, Video statt Canvas, Oberfläche als Spiegel, Eingaben zum Host. */
  enterView() {
    if (this.inView) { if (this.stream && this.video) this.video.srcObject = this.stream; return; }
    this.inView = true;
    const { game, ui, music, frame } = this.ctx;
    ui.netGuest = true;
    ui.close?.();
    ui.titleSceneOn = null;
    try { music?.pause?.(); } catch { /* egal */ } // eigene Musik aus: der Ton kommt vom Host
    try { game?.loop?.sleep?.(); } catch { /* egal */ }
    document.documentElement.classList.add('net-guest');
    const video = document.createElement('video');
    video.className = 'net-video';
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    if (this.stream) video.srcObject = this.stream;
    frame.insertBefore(video, ui.root);
    this.video = video;
    this.baseClass = ui.root.className;
    ui.root.innerHTML = '';
    this.bindInput();
  }

  onHostMsg(m, schnell = false) {
    if (!m || this.cancelled || this.status !== 'connected') return;
    this.lastSeen = now();
    if (m.t === 'ping') { sendePing(this, { t: 'pong', ts: m.ts }); return; }
    if (m.t === 'pong') {
      const zeit = now(), rtt = zeit - m.ts;
      if (schnell && m.ts === this.schnellerPing) this.messung?.ping(rtt, zeit);
      if (typeof m.ts === 'number' && this.quality.netRtt == null) {
        this.quality.rtt = smooth(this.quality.rtt, rtt);
        this.showQuality();
      }
      return;
    }
    if (m.t === 'zeitbereit') { this.zeitbereit = true; return; }
    if (m.t === 'rtpbereit') { this.rtpbereit = true; return; }
    if (m.t === 'hostzeit') { this.quality.hostAusgleich = m.ms; this.hostZeitAm = now(); return; }
    if (m.t === 'hidden') {
      this.hostHidden = !!m.v;
      this.showBanner(m.v ? tr('Der Host hat das Spiel im Hintergrund. Das Bild steht, bis er zurück ist.') : '');
      return;
    }
    if (m.t === 'us') {
      const html = m.base === this.spiegelBasis?.rev && this.uiRev != null && m.rev > this.uiRev
        ? leseTeil(this.spiegelBasis.html, m.teile) : null;
      if (html == null) {
        this.inputScope = null;
        this.uiRev = null;
        this.send?.({ t: 'vollstand' });
        return;
      }
      m = { t: 'ui', html, cls: m.cls, scope: m.scope, rev: m.rev };
    }
    if (m.t === 'ui' || m.t === 'ut') {
      const root = this.ctx.ui.root;
      if (m.t === 'ui') {
        if (typeof m.html !== 'string' || typeof m.cls !== 'string' || !Number.isSafeInteger(m.rev)) return;
        this.teile = morphChildren(root, m.html, true);
        if (root.className !== m.cls) root.className = m.cls;
        this.inputScope = m.scope;
        this.spiegelBasis = { html: m.html, rev: m.rev };
        if (!this.teilbereit) this.teilbereit = this.send?.({ t: 'teilbereit' });
        if (!this.spiegelbereit) this.spiegelbereit = this.send?.({ t: 'spiegelbereit' });
      } else {
        const html = m.base === this.uiRev ? leseTeil(this.teile?.[m.i], m.teile) : null;
        if (html == null || !morphTeil(root, m.i, html)) {
          this.uiRev = null;
          this.inputScope = null;
          this.send?.({ t: 'vollstand' });
          return;
        }
        this.teile[m.i] = html;
      }
      this.uiRev = m.rev;
      const selected = guestMenuLayer(root)?.querySelector('.pad-sel, .tm-item.sel');
      const selection = selected ? `${elementPath(root, selected)}:${selected.textContent}` : null;
      if (selection !== this.menuSelection) selected?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      this.menuSelection = selection;
    } else if (m.t === 'bye') { this.hostLeft = true; this.leave(); this.finalEnd('host'); }
    else if (m.t === 'gast') this.gastAct(m.a);
    else if (m.t === 'rj') { this.rejoinProof = m.s; merkeRueckkehr({ code: this.code, id: this.id, proof: m.s }); }
  }

  /** Aufträge aus dem Pausenmenü des Gastes (beim Host gebaut, hier ausgeführt, weil sie nur den Gast betreffen). */
  gastAct(a) {
    if (a === 'optionen') this.openOptions();
    else if (a === 'leave') this.leaveToTitle();
  }

  /** Eigene Optionen des Gastes (Lautstärke des Host-Tons, Vollbild, Sprache), siehe GastOptionen.js. */
  openOptions() {
    if (this.opt || !this.ctx.frame) return;
    for (const code of this.down ?? []) this.send?.({ t: 'k', code, d: 0 }); // nichts bleibt beim Host gedrückt
    this.down?.clear();
    this.opt = openGastOptionen(this.ctx.frame, this.ctx.ui, (v) => { for (const a of this.audios) a.volume = v; }, () => { this.opt = null; });
  }

  /** Online-Spiel aus dem eigenen Pausenmenü verlassen: Host Bescheid geben, dann zurück ins eigene Hauptmenü. */
  leaveToTitle() {
    if (this.status === 'ended') return;
    this.hostLeft = true;
    this.leave();
    this.setStatus('ended');
    this.endReason = 'leave';
    setTimeout(() => location.reload(), 250); // kurz warten, damit das „bye“ den Host erreicht
  }

  bindInput() {
    const root = this.ctx.ui.root;
    const down = new Set();
    this.down = down;
    const typing = (e) => e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA';
    this.onKeyDown = (e) => {
      if (typing(e)) {
        // Tippen in ein gespiegeltes Suchfeld: Text bleibt im Feld (das Spiel des Gastes darf es nicht abfangen), Esc/Enter verlassen es
        e.stopImmediatePropagation();
        if (e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          if (e.key === 'Enter' && guestMenuField(e.target)) {
            const path = elementPath(root, e.target);
            if (path) this.send?.({ t: 'v', path, value: e.target.value, submit: true });
          }
          e.target.blur();
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.code === 'F11' || e.code === 'F12' || e.code === 'F5') return;
      if (this.opt) { // eigene Optionen offen: Tasten bleiben beim Gast
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) this.opt?.key(e);
        return;
      }
      if (this.ctx.ui.foto) return; // Fotomodus beim Gast: Tasten bleiben hier (src/ui/Fotomodus.js)
      if (e.code === FOTO_KEY && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); fotoStart(this.ctx.ui); return; }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (this.status !== 'connected' || e.repeat || down.has(e.code)) return;
      // F im Notizbuch: das eigene (gespiegelte) Suchfeld fokussieren statt das Feld beim Host
      const nbSearch = e.code === 'KeyF' ? guestMenuLayer(root)?.querySelector('.nb-search') : null;
      if (nbSearch) { nbSearch.focus(); return; }
      const layer = guestMenuLayer(root);
      const selected = layer?.querySelector('.pad-sel');
      if (layer && (e.code === 'PageUp' || e.code === 'PageDown')) {
        scrollMenu({ layer, padSelEl: selected }, e.code === 'PageUp' ? -1 : 1);
        return;
      }
      if ((e.code === 'Enter' || e.code === 'KeyE') && guestMenuField(selected)) { selected.focus(); return; }
      down.add(e.code);
      this.send?.({ t: 'k', code: e.code, key: e.key, d: 1 });
    };
    this.onKeyUp = (e) => {
      if (typing(e)) e.stopImmediatePropagation();
      if (this.opt && !down.has(e.code)) { e.stopImmediatePropagation(); return; }
      if (this.ctx.ui.foto && !down.has(e.code)) return;
      if (!down.has(e.code)) return;
      down.delete(e.code);
      if (GUEST_CAPTURE.has(e.code)) e.preventDefault();
      this.send?.({ t: 'k', code: e.code, key: e.key, d: 0 });
    };
    this.onBlur = () => { for (const code of down) this.send?.({ t: 'k', code, d: 0 }); down.clear(); };
    this.onClick = (e) => {
      if (this.endBox?.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      const el = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      const path = elementPath(root, el);
      if (!path) return;
      const r = el.getBoundingClientRect();
      const fx = r.width ? (e.clientX - r.left) / r.width : 0.5;
      const fy = r.height ? (e.clientY - r.top) / r.height : 0.5;
      this.send?.({ t: 'c', path, fx, fy });
    };
    window.addEventListener('keydown', this.onKeyDown, true);
    window.addEventListener('keyup', this.onKeyUp, true);
    this.onInput = (e) => {
      const el = e.target;
      if (!guestMenuField(el) || !guestMenuLayer(root)?.contains(el)) return;
      const path = elementPath(root, el);
      if (path) this.send?.({ t: 'v', path, value: el.value.slice(0, 80) });
    };
    window.addEventListener('blur', this.onBlur);
    this.onVis = () => this.visibility();
    document.addEventListener('visibilitychange', this.onVis);
    root.addEventListener('click', this.onClick, true);
    root.addEventListener('input', this.onInput, true);
    // Handy: Steuerstick und Aktionsknöpfe (nur sichtbar mit html.touch, siehe GuestPad.js)
    this.unmountPad?.();
    this.unmountPad = this.ctx.frame ? mountGuestPad(this.ctx.frame, (code, d) => this.send?.({ t: 'k', code, d: d ? 1 : 0 }), () => this.ended(), () => fotoStart(this.ctx.ui)) : null;
    // Gamepad des Gastes: gedrückte Knöpfe als virtuelle Tasten (läuft weiter, auch während eines Neuverbindens)
    let last = new Set();
    const repeatAt = new Map();
    let lastPadTime = performance.now();
    const padHost = new Set(); // Knöpfe, die beim Host als gedrückt gelten
    const poll = () => {
      if (!this.inView || this.status === 'ended') return;
      this.padLoop = requestAnimationFrame(poll);
      const padTime = performance.now();
      const dt = Math.min(0.1, (padTime - lastPadTime) / 1000);
      lastPadTime = padTime;
      const pad = [...(navigator.getGamepads?.() ?? [])].find(Boolean);
      let now = this.status === 'connected' && !this.ctx.ui.foto ? padCodes(pad) : new Set(); // Fotomodus des Gastes bleibt lokal
      if (this.opt) { // eigene Optionen: Gamepad bedient das Fenster beim Gast
        for (const c of last) if (padHost.delete(c)) this.send?.({ t: 'k', code: c, d: 0 }); // beim Host nichts gedrückt lassen
        for (const c of now) if (!last.has(c)) this.opt?.key({ code: c });
        last = now;
        return;
      }
      const layer = guestMenuLayer(root);
      const selected = layer?.querySelector('.pad-sel');
      if (layer && Math.abs(pad?.axes?.[3] ?? 0) > 0.25) {
        const scroll = menuScroller(layer.querySelector('.cb-legend:not(.hidden)') ?? layer, selected);
        if (scroll) scroll.scrollTop += pad.axes[3] * 900 * dt;
      }
      // Bildschirmtastatur (Suchfelder im Notizbuch, Lexikon, Bestiarium): X öffnet sie, solange sie offen ist, bleibt das Gamepad hier
      if (padKeyboardOpen()) {
        const p = readPads();
        if (p) padKeyboardInput(p, this.padKb(p));
        now = new Set();
      } else if ((now.has('PadX') && !last.has('PadX')) || (now.has('PadA') && !last.has('PadA') && guestMenuField(selected))) {
        const field = now.has('PadA') ? selected : [...(layer?.querySelectorAll('input[type=search]') ?? [])].find((i) => i.offsetParent);
        if (field) { this.padKb = padEdges(); openPadKeyboard(field); now = new Set(); }
      }
      for (const c of now) {
        const direction = /^Pad(Up|Down|Left|Right)$/.test(c);
        if (!last.has(c)) {
          padHost.add(c); this.send?.({ t: 'k', code: c, d: 1 });
          if (direction) repeatAt.set(c, performance.now() + 380);
        } else if (layer && direction && performance.now() >= (repeatAt.get(c) ?? Infinity)) {
          // Wiederholung als neuer Tastendruck; die Host-Sperre gegen doppelte Nachrichten bleibt aktiv.
          this.send?.({ t: 'k', code: c, d: 0 });
          this.send?.({ t: 'k', code: c, d: 1 });
          repeatAt.set(c, performance.now() + 130);
        }
      }
      for (const c of last) if (!now.has(c)) { padHost.delete(c); this.send?.({ t: 'k', code: c, d: 0 }); }
      last = now;
    };
    this.padLoop = requestAnimationFrame(poll);
  }

  unbindInput() {
    this.opt?.close();
    window.removeEventListener('keydown', this.onKeyDown, true);
    window.removeEventListener('keyup', this.onKeyUp, true);
    window.removeEventListener('blur', this.onBlur);
    if (this.onVis) document.removeEventListener('visibilitychange', this.onVis);
    this.ctx.ui.root.removeEventListener('click', this.onClick, true);
    this.ctx.ui.root.removeEventListener('input', this.onInput, true);
    cancelAnimationFrame(this.padLoop);
    this.unmountPad?.();
    this.unmountPad = null;
  }

  /** Verbindung weg. Vor dem ersten Bild: Fehler im Hauptmenü. Danach: still neu anklopfen, der Host hält den Raum offen. */
  lost(why = null) {
    if (this.cancelled || this.status === 'ended') return;
    this.closePeer();
    this.opt?.close();
    this.unmountPad?.reset?.();
    this.down?.clear();
    if (!this.inView) {
      if (this.status === 'rejoining') return;
      this.leave();
      this.setStatus('error', why ?? 'p2p');
      return;
    }
    this.lostWhy = why;
    this.setStatus('rejoining');
    this.showBanner();
    this.showQuality();
    if (!this.rejoinDeadline) this.rejoinDeadline = Date.now() + REJOIN_TIMEOUT;
    this.showBox('rejoin');
    // Frist sichtbar herunterzählen; während der Tab versteckt ist (Handy gesperrt), endet sie nicht
    clearInterval(this.boxTicker);
    this.boxTicker = setInterval(() => {
      if (this.status !== 'rejoining') { clearInterval(this.boxTicker); return; }
      if (typeof document !== 'undefined' && document.hidden) return;
      const left = Math.ceil((this.rejoinDeadline - Date.now()) / 1000);
      if (left <= 0) { clearInterval(this.boxTicker); this.leave(); this.finalEnd('timeout'); return; }
      this.boxText?.(left);
    }, 1000);
    this.retryLater(0);
  }

  retryLater(ms = 2000) {
    clearTimeout(this.retryTimer);
    this.retryTimer = setTimeout(() => {
      if (this.cancelled || this.status === 'ended' || this.status === 'connected' || this.hostLeft) return;
      this.stopKnocking();
      this.sig?.close();
      this.sig = null;
      this.join(this.code, { rejoin: true });
    }, ms);
  }

  /** Hinweis über dem Bild: „Verbindung unterbrochen“ (mit Frist) oder „Verbindung beendet“ (mit Grund, geht von selbst zurück). */
  showBox(kind, reason = null) {
    this.endBox?.remove();
    clearInterval(this.returnTicker);
    const box = document.createElement('div');
    box.className = 'net-ended';
    const rejoin = kind === 'rejoin';
    const title = rejoin ? tr('Verbindung unterbrochen') : tr('Verbindung beendet');
    const lead = rejoin
      ? (isOffline() ? tr('Dein Gerät ist offline. Sobald das Netz zurück ist, verbinde ich neu.') : tr('Verbinde neu mit dem Host …'))
      : tr(netEndText(reason));
    box.innerHTML = `<div class="net-ended-box"><h3>${esc(title)}</h3><p>${esc(lead)}</p><p class="net-ended-sub"></p><button type="button" class="primary">${esc(tr(rejoin ? 'Zurück zum Hauptmenü' : 'Jetzt zum Hauptmenü'))}</button></div>`;
    box.querySelector('button').addEventListener('click', () => { this.leave(); location.reload(); });
    const sub = box.querySelector('.net-ended-sub');
    this.ctx.frame.appendChild(box);
    this.endBox = box;
    if (rejoin) {
      this.boxText = (left) => { sub.textContent = tr('Ich versuche es noch {n} s.').replace('{n}', left); };
      this.boxText(Math.max(1, Math.ceil(((this.rejoinDeadline ?? Date.now()) - Date.now()) / 1000)));
    } else {
      this.boxText = null;
      // Von selbst zurück ins Hauptmenü (eigenes Spiel des Gastes lädt neu), außer der Tab ist gerade versteckt
      let left = END_RETURN;
      const show = () => { sub.textContent = tr('Zurück zum Hauptmenü in {n} s.').replace('{n}', left); };
      show();
      this.returnTicker = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        left -= 1;
        if (left <= 0) { clearInterval(this.returnTicker); location.reload(); return; }
        show();
      }, 1000);
    }
  }

  /** Endgültig vorbei: Grund zeigen, nach ein paar Sekunden (oder per Knopf) zurück ins Hauptmenü. */
  finalEnd(reason = null) {
    if (this.status === 'ended') return;
    const wasInView = this.inView;
    this.endReason = reason;
    this.setStatus('ended', reason);
    this.rejoinDeadline = null;
    clearInterval(this.boxTicker);
    clearTimeout(this.retryTimer);
    clearInterval(this.beat);
    clearTimeout(this.wakeTimer);
    if (!wasInView) return;
    this.unbindInput();
    for (const a of this.audios) a.remove();
    this.audios = [];
    this.showBanner();
    this.qBox?.remove();
    this.qBox = null;
    this.showBox('end', reason);
  }

  /** Alter Rückgabename (Tests, Aufrufer): Verbindung endgültig beenden. */
  ended() { this.leave(); this.finalEnd(); }

  closePeer() {
    if (this.bildCallback != null) this.video?.cancelVideoFrameCallback?.(this.bildCallback);
    this.bildCallback = null;
    this.messung = null;
    this.zeitbereit = false;
    this.rtpbereit = false;
    this.naechsterBildbericht = null;
    delete this.quality.hostAusgleich;
    this.schnellerPing = null;
    delete this.quality.timing;
    clearTimeout(this.connectTimer);
    clearTimeout(this.stallTimer);
    clearInterval(this.beat);
    clearTimeout(this.wakeTimer);
    this.beat = null;
    this.statsPrev = null;
    this.building = false;
    this.peerToken = null;
    this.uiRev = null;
    this.teile = null;
    this.teilbereit = false;
    this.spiegelbereit = false;
    this.spiegelBasis = null;
    this.tasteSend = null;
    this.pingSend = null;
    const pc = this.pc;
    this.pc = null;
    this.send = null;
    try { this.dc?.close(); } catch { /* egal */ }
    this.dc = null;
    try { pc?.close(); } catch { /* egal */ }
    for (const a of this.audios) a.remove();
    this.audios = [];
    this.pendingIce = [];
  }

  /** reload: Seite wird nur neu geladen (F5/Absturz-Neustart): Der Host hält den Platz frei, der Gast darf zurück. */
  leave({ reload = false } = {}) {
    const wieder = reload && this.status === 'connected' && this.rejoinProof;
    if (wieder) merkeRueckkehr({ code: this.code, id: this.id, proof: this.rejoinProof, weg: Date.now() });
    else if (!reload) vergissRueckkehr();
    const extra = wieder ? { reload: 1 } : {};
    try { this.send?.({ t: 'bye', ...extra }); } catch { /* egal */ }
    try { this.sig?.send({ type: 'bye', from: this.id, to: 'host', request: this.request, peer: this.peerToken, ...extra }); } catch { /* egal */ }
    this.cancelled = true;
    this.joinToken = null;
    clearInterval(this.boxTicker);
    this.stopKnocking();
    clearTimeout(this.retryTimer);
    this.closePeer();
    this.sig?.close();
    this.sig = null;
  }
}
