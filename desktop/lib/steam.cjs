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
  let eingabeBereit = false;
  function controllerSatz() {
    if (!client?.input) return null;
    try {
      if (!eingabeBereit) { client.input.init(); eingabeBereit = true; }
      const typen = client.input.getControllers().map(pad => pad.getType());
      const saetze = typen.map(typ => {
        if (['PS3Controller', 'PS4Controller', 'PS5Controller'].includes(typ)) return 'playstation';
        if (['SwitchJoyConPair', 'SwitchJoyConSingle', 'SwitchProController'].includes(typ)) return 'switch';
        if (typ === 'SteamDeckController') return 'deck';
        if (['XBox360Controller', 'XBoxOneController'].includes(typ)) return 'xbox';
        return null;
      });
      // Steam-Handles lassen sich keinem Browser-Index eindeutig zuordnen.
      return saetze.length && saetze.every(s => s === saetze[0]) ? saetze[0] : null;
    } catch { return null; }
  }
  const schluessel = ['kapitel', 'ort', 'fall', 'spieler', 'steam_player_group', 'steam_player_group_size', 'steam_display'];
  const gesetzt = new Map();
  function presence(werte) {
    if (!client?.localplayer?.setRichPresence || !werte || typeof werte !== 'object' || Array.isArray(werte)) return false;
    if (!Object.hasOwn(werte, 'steam_display') || !Object.entries(werte).every(([k, v]) =>
      schluessel.includes(k) && typeof v === 'string' && v.length > 0 && v.length <= 60 && !/[\x00-\x1f\x7f]/.test(v))) return false;
    try {
      // Der Aufruf liefert void. Fehlende Schlüssel löschen, dann den Anzeigetoken umstellen.
      for (const k of schluessel) {
        const v = Object.hasOwn(werte, k) ? werte[k] : null;
        if ((gesetzt.get(k) ?? null) === v) continue;
        client.localplayer.setRichPresence(k, v);
        gesetzt.set(k, v);
      }
      return true;
    } catch { return false; }
  }
  return {
    presence,
    controllerSatz,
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
