// Das Spiel und seine Kameras bleiben in Spielpixeln. Nur die Kopie für den Encoder wird vergrößert.
export function spielbild(game, profil = {}) {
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
  let letzteKopie = -Infinity;
  let beginn = performance.now();
  let frames = 0, langsam = 0, verkleinern = false;
  let bildrate = 60;
  function zeichnen() {
    const jetzt = performance.now();
    frames++;
    if (jetzt - beginn >= 2000) {
      langsam = frames * 1000 / (jetzt - beginn) < 50 ? langsam + 1 : 0;
      if (faktor > 1 && langsam >= 2 && !profil.fest) verkleinern = true;
      frames = 0; beginn = jetzt;
    }
    if (jetzt - letzteKopie < 1000 / bildrate - 1) return;
    letzteKopie = jetzt;
    lesen.drawImage(quelle, 0, 0);
    const bild = new Uint32Array(lesen.getImageData(0, 0, stufe.width, stufe.height).data.buffer);
    let neu = true;
    if (vorher) {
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
    malen.drawImage(stufe, 0, 0, ziel.width, ziel.height);
    if (profil.takt !== 30) spur.requestFrame();
  }
  game.events.on('postrender', zeichnen);
  return {
    stream,
    netztakt(relay, bitProSekunde) {
      if (!relay) { bildrate = 60; return; }
      bildrate = Math.min(30, bildrate);
      if (bitProSekunde > 950000) bildrate = Math.max(8, Math.floor(bildrate * 800000 / bitProSekunde));
      else if (bitProSekunde < 650000) bildrate = Math.min(30, bildrate + 2);
    },
    auffrischen() { vorher = null; anlaufBis = performance.now() + 1800; },
    stop() { game.events.off('postrender', zeichnen); },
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
export function videoBudget(sender, nurRelay = false) {
  const ice = sender?.transport?.iceTransport;
  let aktiv = true, schreibt = false;
  let angewandt = null, ziel = RELAY_BITRATE;
  let statsRelay = false;
  async function pruefen(relay) {
    if (typeof relay === 'boolean') statsRelay = relay;
    const paar = ice?.getSelectedCandidatePair?.();
    const direkt = !nurRelay && !statsRelay && ice?.addEventListener && paar?.local?.type && paar?.remote?.type &&
      paar.local.type !== 'relay' && paar.remote.type !== 'relay';
    ziel = direkt ? 4000000 : RELAY_BITRATE;
    if (schreibt || !aktiv || !sender) return;
    schreibt = true;
    try {
      while (aktiv && angewandt !== ziel) {
        const rate = ziel;
        const p = sender.getParameters();
        if (!p.encodings?.[0]) break;
        p.encodings[0].maxBitrate = rate;
        p.encodings[0].maxFramerate = rate === RELAY_BITRATE ? 30 : 60;
        await sender.setParameters(p);
        angewandt = rate;
      }
    } catch { /* Beim nächsten Lebenszeichen erneut prüfen. */ }
    finally { schreibt = false; }
  }
  ice?.addEventListener?.('selectedcandidatepairchange', pruefen);
  pruefen();
  return {
    pruefen,
    stop() {
      aktiv = false;
      ice?.removeEventListener?.('selectedcandidatepairchange', pruefen);
    },
  };
}
