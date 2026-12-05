function verbinden(laden, appId, namen, warn = console.warn) {
  const erlaubt = new Set(namen);
  let client;
  let modul;
  try {
    if (!Number.isSafeInteger(appId) || appId <= 0) throw new Error('Ungültige Steam-App-ID');
    modul = laden();
    client = modul.init(appId);
    if (!client?.achievement) throw new Error('Steam-Erfolge nicht verfügbar');
  } catch (error) {
    warn(`Steam nicht verfügbar; Nebelakten läuft ohne Steam weiter: ${error.message}`);
    client = null;
  }
  let istDeck = false;
  try { istDeck = client?.utils?.isSteamRunningOnSteamDeck?.() === true; } catch { /* Steam ist nicht erreichbar. */ }
  function unlock(api) {
    if (!client || typeof api !== 'string' || !erlaubt.has(api)) return false;
    try {
      return client.achievement.isActivated(api) || client.achievement.activate(api);
    } catch { return false; } // Fehlende Steamworks-Definitionen dürfen das Spiel nie stoppen.
  }
  return {
    aktiv: !!client,
    istDeck,
    unlock,
    sync(apis) {
      if (!Array.isArray(apis) || apis.length > erlaubt.size) return false;
      for (const api of new Set(apis)) unlock(api);
      return !!client;
    },
    overlay() {
      if (!client) return;
      try {
        // Die Bibliothek setzt vor app.ready selbst in-process-gpu und disable-direct-composition.
        modul.electronEnableSteamOverlay();
      } catch (error) { warn(`Steam-Overlay nicht verfügbar: ${error.message}`); }
    },
  };
}

module.exports = { verbinden };
