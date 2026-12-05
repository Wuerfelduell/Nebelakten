const { contextBridge, ipcRenderer } = require('electron');

// Die Sandbox bleibt an: keine Dateisystem- oder Steam-Bibliothek im Renderer, nur feste IPC-Aufrufe.
const info = ipcRenderer.sendSync('nebel:info');
let vollbild = info.vollbild;
ipcRenderer.on('nebel:vollbildstand', (_event, an) => {
  vollbild = !!an;
  // Bestehende Größenanpassung und Beschriftung im Spiel weiterverwenden.
  document.dispatchEvent(new Event('fullscreenchange'));
});
const aufruf = (kanal, wert) => ipcRenderer.invoke(kanal, wert).catch(() => false);

// Steam-Auto-Cloud-Spiegel (lib/spiegel.cjs): Der Preload läuft vor den Spielskripten und teilt deren localStorage.
// Beim Start holt er neuere Stände aus den Dateien, danach meldet er Änderungen alle 5 s und beim Schließen.
// Am Speicherformat und am Spielcode ändert sich nichts.
if (info.spiegel) {
  const muster = new RegExp(info.spiegel);
  const schnappschuss = () => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (muster.test(k)) out[k] = localStorage.getItem(k);
    }
    return out;
  };
  let letzter = {};
  try {
    letzter = schnappschuss();
    const setzen = ipcRenderer.sendSync('nebel:spiegel-start', letzter) || {};
    for (const [k, v] of Object.entries(setzen)) {
      if (!muster.test(k) || typeof v !== 'string') continue;
      localStorage.setItem(k, v);
      letzter[k] = v;
    }
  } catch (error) { console.warn(`Spielstand-Spiegel beim Start nicht verfügbar: ${error.message}`); }
  const abgleich = (sofort) => {
    try {
      const jetzt = schnappschuss();
      const diff = {};
      for (const [k, v] of Object.entries(jetzt)) if (letzter[k] !== v) diff[k] = v;
      for (const k of Object.keys(letzter)) if (!(k in jetzt)) diff[k] = null;
      if (!Object.keys(diff).length) return;
      letzter = jetzt;
      if (sofort) ipcRenderer.sendSync('nebel:spiegel-sync', diff);
      else ipcRenderer.send('nebel:spiegel', diff);
    } catch { /* nächster Durchlauf versucht es wieder */ }
  };
  setInterval(() => abgleich(false), 5000);
  addEventListener('pagehide', () => abgleich(true));
  addEventListener('beforeunload', () => abgleich(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) abgleich(false); });
}

contextBridge.exposeInMainWorld('nebelDesktop', {
  istDesktop: true,
  fehlerberichtSpeichern: text => aufruf('nebel:fehlerbericht', text),
  istDeck: info.istDeck === true,
  version: info.version,
  beenden: () => aufruf('nebel:beenden'),
  vollbild: an => aufruf('nebel:vollbild', an),
  istVollbild: () => vollbild,
  steamPresence: werte => aufruf('nebel:steam-presence', werte),
  steam: {
    aktiv: info.steam,
    controllerSatz: () => aufruf('nebel:controller-satz'),
    unlock: api => aufruf('nebel:steam-unlock', api),
    sync: apis => aufruf('nebel:steam-sync', apis),
  },
});
