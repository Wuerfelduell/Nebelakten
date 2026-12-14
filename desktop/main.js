const { app, BrowserWindow, Menu, protocol, session, net, ipcMain, shell, dialog } = require('electron');
const path = require('node:path');
const { START_URL, intern, extern, handler } = require('./lib/protokoll.cjs');
const { berichtSchreiben } = require('./lib/fehlerbericht.cjs');
const fenster = require('./lib/fenster.cjs');
const { verbinden } = require('./lib/steam.cjs');
const { SPIEGEL_MUSTER, erstellen: spiegelErstellen } = require('./lib/spiegel.cjs');

const debug = process.env.NEBEL_DEBUG === '1' || process.argv.includes('--debug');
const rauchtest = process.argv.includes('--rauchtest');
const PARTITION = 'persist:nebelakten';

// Origin app://nebelakten, Partition und userData-Pfad NIE ändern: sonst fehlen sämtliche Spielstände.
// Diese Werte sind absichtlich unabhängig von Exe-Name, Installationsort und Build-Version.
app.setName('Nebelakten');
app.setPath('userData', path.join(app.getPath('appData'), 'Nebelakten'));
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{
  scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
}]);

let win;
let steam;
let speicherTimer;
let htmlVollbild = false;
let wechsel = Promise.resolve();
const fehler = [];
const einstellungen = path.join(app.getPath('userData'), 'fenster.json');
const zustand = fenster.lesen(einstellungen);
// Steam Auto-Cloud: nur der Ordner spielstaende\ wird synchronisiert; Spiegelstand und Konfliktkopien bleiben lokal.
const spiegel = spiegelErstellen({
  ordner: path.join(app.getPath('userData'), 'spielstaende'),
  standDatei: path.join(app.getPath('userData'), 'spiegel-stand.json'),
  konfliktOrdner: path.join(app.getPath('userData'), 'spiegel-konflikte'),
});

function berechtigt(event) {
  return !!win && event.sender === win.webContents && event.senderFrame === win.webContents.mainFrame && intern(event.senderFrame.url);
}

function speichern() {
  clearTimeout(speicherTimer);
  if (!win || win.isDestroyed()) return;
  zustand.vollbild = win.isFullScreen();
  if (!zustand.vollbild && !htmlVollbild) {
    const { width, height } = win.getNormalBounds();
    Object.assign(zustand, { width, height });
  }
  fenster.schreiben(einstellungen, zustand);
}

function meldeVollbild() {
  if (!win || win.isDestroyed()) return;
  win.webContents.send('nebel:vollbildstand', win.isFullScreen());
  speicherTimer = setTimeout(speichern, 200);
}

function vollbild(an) {
  // Schnelle Tastendrücke serialisieren; DOM-Vollbild zuerst verlassen, damit beide Ebenen zusammenpassen.
  wechsel = wechsel.then(async () => {
    if (!win || win.isDestroyed()) return false;
    const ziel = an === undefined ? !win.isFullScreen() : an;
    if (htmlVollbild) await win.webContents.executeJavaScript('document.fullscreenElement ? document.exitFullscreen() : undefined');
    win.setFullScreen(ziel);
    meldeVollbild();
    return ziel;
  }).catch(() => false);
  return wechsel;
}

function oeffneExtern(url) {
  if (extern(url)) shell.openExternal(url).catch(error => console.warn(`Link nicht geöffnet: ${error.message}`));
}

function ipcEinrichten() {
  ipcMain.on('nebel:info', event => {
    event.returnValue = berechtigt(event) ? { version: app.getVersion(), steam: steam.aktiv, istDeck: steam.istDeck, vollbild: win.isFullScreen(), spiegel: SPIEGEL_MUSTER.source } : {};
  });
  // Spiegel: Start-Abgleich und Abschluss synchron (vor den Spielskripten bzw. vor dem Schließen), sonst asynchron.
  ipcMain.on('nebel:spiegel-start', (event, lokal) => { event.returnValue = berechtigt(event) ? spiegel.start(lokal) : {}; });
  ipcMain.on('nebel:spiegel-sync', (event, diff) => { if (berechtigt(event)) spiegel.aenderungen(diff); event.returnValue = true; });
  ipcMain.on('nebel:spiegel', (event, diff) => { if (berechtigt(event)) spiegel.aenderungen(diff); });
  for (const [kanal, fn] of Object.entries({
    'nebel:fehlerbericht': async text => {
      const datei = await berichtSchreiben(app.getPath('userData'), text);
      if (!datei) return false;
      shell.showItemInFolder(datei);
      return path.basename(datei);
    },
    'nebel:beenden': () => { win.close(); return true; },
    'nebel:vollbild': an => (an === undefined || typeof an === 'boolean') ? vollbild(an) : false,
    'nebel:steam-unlock': api => steam.unlock(api),
    'nebel:controller-satz': () => steam.controllerSatz(),
    'nebel:steam-presence': werte => steam.presence(werte),
    'nebel:steam-sync': apis => steam.sync(apis),
  })) ipcMain.handle(kanal, (event, arg) => berechtigt(event) ? fn(arg) : false);
}

async function pruefeStart() {
  const bis = Date.now() + 30000;
  try {
    while (Date.now() < bis) {
      // Nur reguläres DOM prüfen; kein Zugriff auf den kennwortgeschützten Spiel-Testmodus.
      const bereit = await win.webContents.executeJavaScript(`(() => {
        const neu = document.querySelector('#ui button[data-act="new"]');
        return !!(neu && neu.getBoundingClientRect().width && !neu.disabled &&
          document.querySelector('#ui button[data-act="options"]') &&
          document.querySelector('canvas') && window.nebelDesktop?.istDesktop);
      })()`);
      if (bereit) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        if (fehler.length) throw new Error(fehler.join('\n'));
        console.log('Desktop-Rauchtest bestanden: Titelmenü unter app://nebelakten bereit.');
        app.exit(0);
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    throw new Error('Titelmenü nach 30 Sekunden nicht bereit');
  } catch (error) {
    console.error(`Desktop-Rauchtest fehlgeschlagen: ${error.message}`);
    app.exit(1);
  }
}

async function starten() {
  Menu.setApplicationMenu(null);
  // Protokolle gehören zur Session; die Standard-Session würde unsere persistente Partition nicht erreichen.
  const sitzung = session.fromPartition(PARTITION);
  sitzung.protocol.handle('app', handler(path.join(__dirname, 'app'), net.fetch, error => fehler.push(error)));
  win = new BrowserWindow({
    width: zustand.width, height: zustand.height, minWidth: 960, minHeight: 540,
    backgroundColor: '#06070d', title: 'Nebelakten', icon: path.join(__dirname, 'build/icon.ico'),
    autoHideMenuBar: true, fullscreen: zustand.vollbild,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'), partition: PARTITION,
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      backgroundThrottling: false, devTools: debug, webviewTag: false,
      disableHtmlFullscreenWindowResize: true,
    },
  });
  ipcEinrichten();
  win.webContents.setWindowOpenHandler(({ url }) => { oeffneExtern(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (event, url) => { if (!intern(url)) { event.preventDefault(); oeffneExtern(url); } });
  win.webContents.on('will-frame-navigate', event => { if (!intern(event.url)) event.preventDefault(); });
  win.webContents.on('will-redirect', (event, url) => { if (!intern(url)) event.preventDefault(); });
  win.webContents.on('will-attach-webview', event => event.preventDefault());
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.key === 'Enter' && input.alt && !input.control && !input.meta)) {
      event.preventDefault();
      if (!input.isAutoRepeat) void vollbild();
    }
  });
  win.webContents.on('enter-html-full-screen', () => { htmlVollbild = true; win.setFullScreen(true); meldeVollbild(); });
  win.webContents.on('leave-html-full-screen', () => { htmlVollbild = false; win.setFullScreen(false); meldeVollbild(); });
  win.on('enter-full-screen', meldeVollbild);
  win.on('leave-full-screen', meldeVollbild);
  win.on('resize', () => { clearTimeout(speicherTimer); speicherTimer = setTimeout(speichern, 250); });
  win.on('close', speichern);
  win.on('closed', () => { clearTimeout(speicherTimer); win = null; });
  win.webContents.on('render-process-gone', (_event, details) => { console.error(`Spielprozess beendet: ${details.reason}`); app.exit(1); });
  if (rauchtest) {
    // Konsolenfehler und fehlende lokale Dateien lassen den CI-Starttest fehlschlagen.
    win.webContents.on('console-message', details => { if (details.level === 'error') fehler.push(details.message); });
    win.webContents.on('preload-error', (_event, _file, error) => fehler.push(error.message));
  }
  // Das Spielfenster prüft WebGL mit seiner eigenen Grafikkonfiguration.
  // Vor dem Laden prüfen, damit bei gesperrtem WebGL kein entstelltes Spielbild erscheint.
  await win.loadURL('about:blank');
  const webgl = await win.webContents.executeJavaScript(`(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { stencil: true });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  })()`);
  if (!webgl) {
    const text = app.getLocale().startsWith('de')
      ? 'WebGL ist auf deinem PC nicht verfügbar. Aktiviere die Grafikbeschleunigung oder aktualisiere deinen Grafiktreiber und starte Nebelakten erneut.'
      : 'WebGL is unavailable on your PC. Enable graphics acceleration or update your graphics driver, then restart Nebelakten.';
    console.error(text);
    if (!rauchtest) await dialog.showMessageBox(win, { type: 'warning', title: 'Nebelakten', message: text });
    app.exit(1);
    return;
  }
  await win.loadURL(START_URL);
  meldeVollbild();
  if (debug) win.webContents.openDevTools({ mode: 'detach' });
  if (rauchtest) await pruefeStart();
}

if (!app.requestSingleInstanceLock()) {
  // Ein Test darf nicht fälschlich das bereits laufende Spiel als erfolgreichen Start zählen.
  app.exit(rauchtest ? 1 : 0);
} else {
  steam = verbinden(() => require('steamworks.js'), require('./steam.config.json').appId, require('./steam-erfolge.json'));
  if (!process.argv.includes('--kein-overlay')) steam.overlay();
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(starten).catch(error => { console.error(`Nebelakten konnte nicht starten: ${error.stack}`); app.exit(1); });
}
