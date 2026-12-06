// Das Spiel und seine Kameras bleiben in Spielpixeln. Nur die Kopie für den Encoder wird vergrößert.
export function spielbild(game, profil = {}, kampfAktiv = () => false, gastZeitaufgabe = () => false) {
  const quelle = game.canvas;
  const normal = () => ({ stream: quelle.captureStream(30), stop() {} });
  if (!game.events?.on || !globalThis.document?.createElement) return normal();
  const ziel = document.createElement('canvas');
  let faktor = profil.faktor ?? 2;
  ziel.width = quelle.width * faktor;
  ziel.height = quelle.height * faktor;
  const stufe = document.createElement('canvas');
  stufe.width = quelle.width;
  stufe.height = quelle.height;
  const lesen = stufe.getContext('2d', { willReadFrequently: true, alpha: false });
  const malen = ziel.getContext('2d', { alpha: false });
  if (!lesen || !malen) return normal();
  let stream;
  try { stream = ziel.captureStream(profil.takt === 30 ? 30 : 0); }
  catch { return normal(); }
  const spur = stream.getVideoTracks()[0];
  if (!spur?.requestFrame) { stream.getTracks().forEach(t => t.stop()); return normal(); }
  // Nach dem Verbinden dürfen die ersten Referenzbilder verfeinert werden. Danach schläft ein Standbild.
  let anlaufBis = performance.now() + 1800, letzteAusgabe = -Infinity;
  let vorher;
  let naechsteKopie = -Infinity, eingabeBis = -Infinity;
  let beginn = performance.now();
  let frames = 0, langsam = 0, verkleinern = false;
  let bildrate = 60;
  let sender, nativeSpur, meldeQuellfaktor, weltBewegt = false, kampfNativ = false, direkt = false, wechselt = false;
  async function spurWechseln(nativ) {
    wechselt = true;
    try {
      if (nativ && !nativeSpur) {
        nativeSpur = quelle.captureStream(profil.manuell ? 0 : 60).getVideoTracks()[0];
        nativeSpur.contentHint = spur.contentHint;
      }
      await sender.replaceTrack(nativ ? nativeSpur : spur);
      if (!nativ) { nativeSpur?.stop(); nativeSpur = null; }
      meldeQuellfaktor?.(nativ ? faktor : 1);
    } catch {
      if (sender.track !== nativeSpur) { nativeSpur?.stop(); nativeSpur = null; }
      sender = null; // Die bisherige Aufnahmespur läuft weiter.
    }
    finally { wechselt = false; }
  }
  function zeichnen() {
    const jetzt = performance.now();
    const kampf = kampfAktiv();
    if (kampf) { weltBewegt = false; kampfNativ ||= gastZeitaufgabe(); }
    else kampfNativ = false;
    // Ab dem ersten Takt oder Ring von Spieler 2 bleibt dieselbe Spur bis zum
    // Kampfende aktiv. Zwischen Balken und Runden muss kein Encoder neu anlaufen.
    const nativ = kampf ? kampfNativ : direkt && weltBewegt;
    if (sender && !wechselt && (sender.track === nativeSpur) !== nativ) spurWechseln(nativ);
    if (nativ && nativeSpur && sender?.track === nativeSpur) {
      if (profil.manuell) nativeSpur.requestFrame?.();
      return;
    }
    frames++;
    if (jetzt - beginn >= 2000) {
      langsam = frames * 1000 / (jetzt - beginn) < 50 ? langsam + 1 : 0;
      if (faktor > 1 && langsam >= 2 && !profil.fest) verkleinern = true;
      frames = 0; beginn = jetzt;
    }
    if (jetzt + 1 < naechsteKopie) return;
    const schritt = 1000 / bildrate;
    naechsteKopie = Math.max(naechsteKopie + schritt, jetzt + 1);
    // Jede Kampfuhr und die unmittelbare Antwort auf eine Taste direkt nach postrender kopieren.
    // Das synchrone Zurücklesen aller Pixel ist nur zur Erkennung von Standbildern nötig.
    const bewegt = kampf || jetzt <= eingabeBis;
    let bild;
    if (!bewegt) {
      lesen.drawImage(quelle, 0, 0);
      bild = new Uint32Array(lesen.getImageData(0, 0, stufe.width, stufe.height).data.buffer);
    }
    let neu = true;
    if (bild && vorher) {
      let i = 0;
      while (i < bild.length && bild[i] === vorher[i]) i++;
      neu = i !== bild.length;
      if (!neu && (jetzt > anlaufBis || jetzt - letzteAusgabe < 90)) return;
    }
    // Ein bereits ausgeliefertes Standbild behält seine Pixel. Erst der nächste Bildwechsel braucht die kleinere Kopie.
    if (verkleinern && neu) {
      verkleinern = false;
      faktor = 1;
      ziel.width = quelle.width;
      ziel.height = quelle.height;
      anlaufBis = jetzt + 1800;
    }
    vorher = bild;
    letzteAusgabe = jetzt;
    malen.imageSmoothingEnabled = false;
    malen.drawImage(bewegt ? quelle : stufe, 0, 0, ziel.width, ziel.height);
    if (profil.takt !== 30) spur.requestFrame();
  }
  game.events.on('postrender', zeichnen);
  return {
    stream,
    verbinden(rtpSender, quellfaktor) {
      if (rtpSender?.replaceTrack && !profil.fest) { sender = rtpSender; meldeQuellfaktor = quellfaktor; }
    },
    netztakt(relay) { direkt = !relay; bildrate = relay ? 30 : 60; },
    eingabe() {
      // In der bewegten Welt übernimmt Chromium das Spiel-Canvas unmittelbar. Am
      // Szenenwechsel bekommt der Kampf wieder seine geschärfte, synchronisierte Spur.
      if (!kampfAktiv()) weltBewegt = true;
      eingabeBis = performance.now() + 180;
      naechsteKopie = -Infinity;
    },
    auffrischen() { vorher = null; anlaufBis = performance.now() + 1800; },
    stop() { game.events.off('postrender', zeichnen); nativeSpur?.stop(); },
  };
}

/** Der andere Browser kann beim Aushandeln weiterhin auf jeden gemeinsamen Codec ausweichen. */
export function bevorzugeCodec(transceiver, name) {
  if (!name || !transceiver?.setCodecPreferences) return;
  try {
    const codecs = RTCRtpReceiver.getCapabilities('video').codecs;
    const passt = c => c.mimeType.toLowerCase() === 'video/' + name.toLowerCase();
    const zuerst = codecs.filter(passt);
    if (zuerst.length) transceiver.setCodecPreferences([...zuerst, ...codecs.filter(c => !passt(c))]);
  } catch { /* Browser verwendet seine Standardreihenfolge. */ }
}

// Reserve für RTX und Spitzen über den verlustbehafteten Weg (Gesamtziel 1,2 Mbit/s).
export const RELAY_BITRATE = 400000;

/** Auf Wegwechsel sofort reagieren. Ohne beobachtbaren ICE-Transport gilt dauerhaft das TURN-Budget. */
export function videoBudget(sender, nurRelay = false, profil = {}) {
  const ice = sender?.transport?.iceTransport;
  let aktiv = true, schreibt = false, liest = false;
  let angewandt = '', direkt = false, stufe = 0, quellfaktor = 1;
  let statsRelay = false, zuletzt = null, sparsamSeit = 0, mittel = 0;
  const raten = [RELAY_BITRATE, 260000, 160000, 100000];
  const skalen = [2, 2.5, 3, 4];

  async function anwenden() {
    if (schreibt || !aktiv || !sender) return;
    schreibt = true;
    try {
      while (aktiv) {
        const rate = direkt ? 4000000 : raten[stufe];
        // Die native Quelle ist um den Kopierfaktor kleiner. Gleiche Auflösung
        // und gleiche Bytegrenze für beide Aufnahmespuren, auch beim Wegwechsel.
        const skala = direkt ? 1 : Math.max(1, skalen[stufe] / quellfaktor);
        const stand = rate + '/' + skala;
        if (angewandt === stand) break;
        const p = sender.getParameters();
        if (!p.encodings?.[0]) break;
        p.encodings[0].maxBitrate = rate;
        p.encodings[0].maxFramerate = direkt ? 60 : 30;
        p.encodings[0].scaleResolutionDownBy = skala;
        p.degradationPreference = profil.anpassung ?? (direkt ? 'balanced' : 'maintain-framerate');
        try {
          if (sender.track) sender.track.contentHint = profil.hinweis ?? (direkt ? 'detail' : 'motion');
        } catch { /* Auch ohne Bildhinweis gilt das Bitratenlimit. */ }
        await sender.setParameters(p);
        angewandt = stand;
      }
    } catch { /* Beim nächsten Intervall erneut prüfen. */ }
    finally { schreibt = false; }
  }

  function pruefen(relay) {
    if (typeof relay === 'boolean') statsRelay = relay;
    const paar = ice?.getSelectedCandidatePair?.();
    direkt = !nurRelay && !statsRelay && ice?.addEventListener && paar?.local?.type && paar?.remote?.type &&
      paar.local.type !== 'relay' && paar.remote.type !== 'relay';
    if (direkt) { stufe = 0; zuletzt = null; sparsamSeit = 0; mittel = 0; }
    return anwenden();
  }

  async function verbrauchPruefen() {
    if (!aktiv || liest || direkt || !sender?.getStats) return;
    liest = true;
    try {
      const rep = await sender.getStats();
      if (!aktiv || direkt) return;
      let bytes = 0, zeit = 0;
      rep.forEach(r => {
        if (r.type !== 'outbound-rtp' || r.kind !== 'video') return;
        bytes += r.bytesSent;
        zeit = Math.max(zeit, r.timestamp);
      });
      if (!zeit) return;
      if (zuletzt && zeit > zuletzt.zeit && bytes >= zuletzt.bytes) {
        // RTP-Bytes enthalten Wiederholungen. Bei Spitzen weniger Pixel codieren und
        // erst nach mehreren ruhigen Sekunden wieder mehr Bandbreite freigeben.
        const dauer = zeit - zuletzt.zeit;
        const verbrauch = (bytes - zuletzt.bytes) * 8000 / dauer;
        mittel += (verbrauch - mittel) * (1 - Math.exp(-dauer / 1800));
        sparsamSeit = mittel < 600000 ? sparsamSeit + dauer : 0;
        if (mittel > 950000) stufe = Math.min(raten.length - 1, stufe + 1);
        else if (sparsamSeit >= 16000 && stufe > 0) { stufe--; sparsamSeit = 0; }
        await anwenden();
      }
      zuletzt = { bytes, zeit };
    } catch { /* Das feste Encoderlimit gilt auch ohne verwertbare Zähler. */ }
    finally { liest = false; }
  }

  ice?.addEventListener?.('selectedcandidatepairchange', pruefen);
  pruefen();
  const timer = sender?.getStats ? setInterval(verbrauchPruefen, 400) : null;
  timer?.unref?.();
  return {
    pruefen,
    quellfaktor(faktor) { quellfaktor = faktor; return anwenden(); },
    stop() {
      aktiv = false;
      clearInterval(timer);
      ice?.removeEventListener?.('selectedcandidatepairchange', pruefen);
    },
  };
}
