# Nebelakten für Windows und Steam

Diese Hülle packt den unveränderten Vite-Build in Electron. Die Browserfassung wird weiterhin mit den bisherigen Befehlen gebaut. Electron und Steamworks werden ausschließlich in `desktop/` installiert.

## Voraussetzungen

- Windows 10/11, 64 Bit, und **Node.js 22** einschließlich npm.
- Ein vollständiger Checkout dieses Repositorys. Für einen Steam-Upload zusätzlich SteamCMD, ein Steamworks-Konto mit Uploadrechten und eigene App-/Depot-IDs.
- Internet beim ersten Installieren/Bauen, damit npm und electron-builder ihre Werkzeuge herunterladen können. Zum Spielen ist Steam nicht erforderlich.

Die direkt verwendeten Desktop-Pakete sind exakt gepinnt: Electron 45.6.1, electron-builder 26.18.0 und steamworks.js 0.4.0 (npm-Stand bei Einrichtung). `desktop/package-lock.json` hält auch die indirekten Pakete fest. Die Steam-Bibliothek ist ein vorgebautes N-API-Modul; ein Neubau mit Visual Studio ist nicht erforderlich.

## Exe bauen

Öffne PowerShell im Hauptordner des Repositorys und führe aus:

```powershell
npm ci
npm --prefix desktop ci
npm --prefix desktop run dist
```

Der letzte Befehl baut zunächst das Browserspiel, kopiert `dist/` nach `desktop/app/` und ruft `electron-builder --win --x64 --dir` auf. Das Ergebnis liegt hier:

```text
desktop/release/win-unpacked/Nebelakten.exe
```

Zum Weitergeben oder Hochladen **den gesamten Ordner `win-unpacked`** verwenden. Die Exe braucht die anderen Dateien daneben. Es gibt keinen Installer. Der Build ist unsigniert; eine eigene Codesignatur kann vor einer Veröffentlichung ergänzt werden.

Wenn `npm run build` gerade erfolgreich gelaufen ist (wie in CI), überspringe ausschließlich diesen doppelten Schritt:

```powershell
npm --prefix desktop run dist -- --ohne-web-build
```

`desktop/app/`, `desktop/release/` und die automatisch aus `ERFOLGE` erzeugte Liste `desktop/steam-erfolge.json` werden nicht committet. Das committete `build/icon.ico` ist eine 256×256-Konvertierung von `public/icon-512.png`; das Original bleibt unverändert. Root-Paketdateien benötigen keine Desktop-Abhängigkeiten.

Der verifizierte Buildweg ist Windows. Ein Cross-Build unter Linux benötigt für das Bearbeiten der Windows-Exe gegebenenfalls Wine und passende electron-builder-Werkzeuge; dort wurde die Exe nicht getestet. Der Windows-Workflow ist der einfachere Weg.

## Starten, Vollbild und Spielstände

Beim ersten Start läuft das Spiel im Vollbild. F11, Alt+Enter und der vorhandene Vollbildknopf wechseln denselben Fensterzustand. Alt+F4 schließt das Spiel. Letzter Modus und Fenstergröße stehen in `%APPDATA%\Nebelakten\fenster.json`.

Alle Spielstände, Optionen und Profile bleiben im bisherigen `localStorage`-Format. Sie liegen im Electron-Profil unter **`%APPDATA%\Nebelakten`**, innerhalb der Partition `persist:nebelakten`. Für eine manuelle vollständige Sicherung das Spiel schließen und diesen gesamten Ordner kopieren. Browser- und Desktop-Spielstände sind getrennte Profile. Einen Datei-Export oder -Import gibt es seit #869 nicht mehr.

**Umstieg vom Browser auf die Steam-Fassung:** Der einzige Weg im Spiel ist **Hauptmenü → Konto & Cloud** (Supabase). Im Browser anmelden und „Jetzt abgleichen“ wählen, danach in der Exe mit demselben Konto anmelden; die Stände werden in die drei Plätze geholt. Am 09.12.2026 mit der Electron-Hülle unter `app://nebelakten` gegen einen nachgebauten Supabase-Server durchgespielt (Anmelden, Stände holen, Neustart mit gespeicherter Anmeldung, Konto erstellen, Passwort vergessen); die Anfragen tragen Origin `app://nebelakten`, Supabase antwortet mit `Access-Control-Allow-Origin: *`. Hat jemand in der Exe schon ein neues Spiel begonnen, bevor er sich zum ersten Mal anmeldet, geht die Welt aus dem Konto vor; das neue Spiel liegt dann unter Spielstände → Sicherungen. Mail-Links (Bestätigung, Passwort vergessen) öffnen aus der Exe die Browserfassung `https://wuerfelduell.github.io/Nebelakten/`; dort das neue Passwort setzen, danach in der Exe anmelden. Ohne Konto gibt es keinen Umzug: Wer vom Browser kommt, beginnt in der Steam-Fassung neu. Erfolge aus dem Browser werden nicht übertragen (Konto & Cloud gleicht nur die drei Spielplätze ab).

**Niemals Origin `app://nebelakten`, Partition `persist:nebelakten` oder userData-Pfad ändern.** Installationsordner, Exe-Dateiname und Updates beeinflussen diesen Speicherort nicht. Nur eine Instanz darf gleichzeitig laufen.

### Spiegel für Steam Cloud

Zusätzlich legt die Exe jeden Spielstand und die Profile als JSON-Datei in **`%APPDATA%\Nebelakten\spielstaende\`** ab
(`desktop/lib/spiegel.cjs`, verdrahtet im Preload). Das Spiel selbst merkt davon nichts: localStorage bleibt der Speicher
im laufenden Spiel, jede Datei enthält den unveränderten Text des Eintrags. Gespiegelt werden Spielplätze samt Sicherung und
Vorschaubild, Autospeicher, gewählter Platz, Erfolge, Galerie und Einstellungen (Ton, Sprache, Tasten, Gamepad, Grafik).
Nicht gespiegelt werden Konto-Anmeldungen, Playtest-Notizen, Fehlerprotokolle und Übersetzungs-Cache.

- **Laufend:** Änderungen alle 5 Sekunden, beim Minimieren und beim Schließen. Löscht das Spiel einen Platz, verschwindet auch die Datei.
- **Beim Start**, bevor das Spiel lädt: Hat sich seit dem letzten Spiegeln nur die Datei geändert (Steam hat einen Stand von
  einem anderen PC geholt), übernimmt das Spiel die Datei. Hat sich nur der lokale Stand geändert (Absturz), wird die Datei
  nachgezogen. Haben sich beide geändert, gewinnt der Stand mit dem neueren Speicherzeitpunkt; der andere landet als Kopie in
  `%APPDATA%\Nebelakten\spiegel-konflikte\`. Lokale Stände werden beim Start nie gelöscht.
- `spiegel-stand.json` und `spiegel-konflikte\` liegen bewusst **außerhalb** des Cloud-Ordners.

**In Steamworks eintragen** (App-Admin → Cloud → Steam Cloud-Einstellungen):

1. Byte-Kontingent je Benutzer z. B. `100000000` (100 MB), Anzahl Dateien je Benutzer `200`.
2. „Auto-Cloud aktivieren“ einschalten und unter **Root-Pfade** eine Zeile anlegen:
   - Root: `WinAppDataRoaming`
   - Unterverzeichnis: `Nebelakten/spielstaende`
   - Muster: `*.json`
   - Betriebssystem: Windows, Unterordner rekursiv: nein
3. Speichern und die Änderungen veröffentlichen. Steam lädt die Dateien vor dem Spielstart herunter und nach dem Beenden hoch.

Zum Testen auf einem zweiten PC: Spiel auf PC 1 speichern und beenden, auf PC 2 über Steam starten; der Stand ist dann da.

## Lokal mit Steam testen

1. Starte Steam und melde dich mit deinem Testkonto an.
2. `steam.config.json` enthält zunächst `{ "appId": 480 }`, Valves Spacewar-Testanwendung. Die eigene ID trägst du mit einem Befehl ein: `npm --prefix desktop run steam-id -- <AppID> <DepotID>` (Anleitung: [docs/steam/app-id.md](../docs/steam/app-id.md)). Keine Zugangsdaten eintragen.
3. Erzeuge für einen lokalen Test ausdrücklich die Testdatei neben der Exe:

   ```powershell
   npm --prefix desktop run dist -- --steam-test
   ```

4. Starte `desktop/release/win-unpacked/Nebelakten.exe` aus diesem Ordner. Mit `--debug` kannst du in den DevTools `window.nebelDesktop.steam.aktiv` prüfen. Ohne Debug-Schalter sind DevTools deaktiviert; alternativ schaltet `NEBEL_DEBUG=1` sie frei.

Die App-ID wird an `steamworks.init()` übergeben. Schlägt die Initialisierung fehl (Steam aus, DLL fehlt oder keine Lizenz), läuft das Spiel mit `steam.aktiv === false` weiter. Die zugehörige Meldung ist eine Diagnose im Hauptprozess und kein Spielfehler. Mit 480 lassen sich Verbindung und Stabilität prüfen; die Nebelakten-Erfolge sind in Spacewar nicht definiert und werden dort nicht freigeschaltet.

Das Steam-Overlay wird vor Electrons Start über `electronEnableSteamOverlay()` eingerichtet. Die Bibliothek setzt dafür `in-process-gpu` und `disable-direct-composition`. Bei schwarzem Bild oder Treiberproblemen starte mit **`--kein-overlay`**. Steam-Erfolge bleiben damit aktiv. Das native Modul liegt außerhalb des ASAR-Archivs; `steam_api64.dll` liegt zusätzlich neben der Exe. Renderer-Sandbox und contextIsolation bleiben an, nodeIntegration bleibt aus.

**`steam_appid.txt` gehört niemals ins Depot.** Ein normaler Build ohne `--steam-test` entfernt die Datei; die SteamPipe-Vorlage schließt sie zusätzlich aus.

## Rich Presence

Lade [rich_presence.vdf](../docs/steam/rich_presence.vdf) unter **Steamworks → App-Admin → Community → Rich Presence** für die Nebelakten-App hoch. Prüfe Deutsch und Englisch und veröffentliche die Änderung. Die Sprache der Freundesliste bestimmt die Anzeige. [Anleitung von Valve](https://partner.steamgames.com/doc/features/enhancedrichpresence)

Starte die Desktop-Fassung mit angemeldetem Steam-Client. Prüfe Hauptmenü, Erkundung, Kampf und Koop mit einem zweiten Konto in der Freundesliste. Beim Wechsel kann die Aktualisierung bis zu fünf Sekunden dauern. Die Test-App 480 (Spacewar) hat eigene Anzeigetoken. Die Nebelakten-Texte erscheinen erst mit der Lokalisierung der eigenen App. Die gesendeten Schlüssel kannst du im [Rich-Presence-Prüfer](https://steamcommunity.com/dev/testrichpresence) kontrollieren.

## Erfolge in Steamworks anlegen

Erzeuge im Hauptordner die vorhandene Definitionstabelle:

```powershell
node tools/erfolge-steam.mjs
```

Erzeuge die Upload-Symbole aus den Pixelvorlagen mit Python und Pillow:

```powershell
python tools/art/claude_code/icons_erfolge.py --steam desktop/steam-icons --uebersicht docs/steam/erfolge_uebersicht.png
```

Der Export schreibt je Erfolg zwei **256 × 256 px** große PNGs. Ordne `<API>.png` dem erreichten und `<API>_offen.png` dem gesperrten Zustand zu. Die [Übersichtstafel](../docs/steam/erfolge_uebersicht.png) zeigt beide nebeneinander. Der Ordner `desktop/steam-icons/` ist vom Versionsarchiv ausgeschlossen.

Lege die Einträge in Steamworks unter Statistiken/Erfolge mit exakt diesen `api`-Namen, Übersetzungen, Sichtbarkeiten und passenden Icons an und veröffentliche die Steamworks-Konfiguration. Der Desktop-Build übernimmt dieselben Namen automatisch; es gibt kein zweites manuelles Mapping.

Beim Start werden bereits global erreichte Erfolge abgeglichen. Danach werden neue Erfolge gemeldet. Unbekannte oder in Steamworks noch nicht angelegte Namen dürfen das Spiel nicht stoppen. Der vorhandene Schutz in `src/core/Erfolge.js` verhindert Meldungen aus Testmodus-Spielständen; die Desktop-Tests prüfen dies mit echten Spielzuständen.

## Mit SteamPipe hochladen

1. Einmalig App- und Depot-ID eintragen (`npm --prefix desktop run steam-id -- <AppID> <DepotID>`). Die relativen Pfade der SteamPipe-Skripte beziehen sich auf `desktop/steampipe/`; `ContentRoot` zeigt auf `../release/win-unpacked/`.
2. Baue im Release-Modus: `npm --prefix desktop run release`. Er verweigert die Test-App 480 und eine fehlende Depot-ID schon vor dem Bauen, nimmt `--steam-test` nicht an und schreibt erst dann `app_build.vdf` und `depot_build.vdf`. Ein normaler `dist`-Build löscht diese beiden Skripte wieder, damit nie ein Test-Build hochgeht. Kontrolliere, dass der gesamte `win-unpacked`-Ordner bereitliegt.
3. Starte SteamCMD mit deinem Kontonamen. Passwort und Steam-Guard-Code interaktiv eingeben, nicht in Skripte oder Git schreiben:

   ```powershell
   steamcmd +login <name> +run_app_build "C:\Pfad\zum\Repo\desktop\steampipe\app_build.vdf" +quit
   ```

4. Prüfe den Upload in Steamworks unter SteamPipe → Builds und setze ihn zunächst auf einen Testbranch. Die Vorlagen aktivieren keinen Branch automatisch. Installiere diesen Branch über Steam und teste ihn.
5. Unter Installation → Allgemeine Installation die Startoption **`Nebelakten.exe`**, Betriebssystem **Windows**, Architektur **64 Bit** anlegen.
6. **Remote Play Together** in Steamworks aktivieren und veröffentlichen. Dafür ist kein weiterer Spielcode nötig. Die lokale Gamepad-Steuerung kommt weiter über Chromium/Phaser; Online-Koop über Supabase/WebRTC bleibt ebenfalls erhalten.

## Prüfen und CI

```powershell
npm test
npm --prefix desktop test
npm --prefix desktop run rauchtest
```

Der letzte Befehl startet die **gepackte Exe** mit `--rauchtest --kein-overlay`, wartet auf das reguläre sichtbare Titelmenü und beendet sie mit Code 0/1. Er prüft auch Renderer-Konsolenfehler und fehlende lokale Dateien. Nach spätestens 60 Sekunden beendet der Starter einen hängenden Prozess. Ein bereits laufendes Spiel führt absichtlich zum Fehler, damit es keinen falschen Erfolg gibt. Der Starttest lädt oder verändert keine Spielstände; er nutzt dasselbe Profil wie ein normaler Start. Das kennwortgeschützte Testmenü wird nicht geöffnet.

Der Workflow `Desktop (Windows)` läuft manuell sowie bei PRs mit Änderungen unter `desktop/**` und entsprechenden Pushes auf `main`. Er baut mit Node 22 auf `windows-latest` und stellt den kompletten Ordner sieben Tage als Artefakt `Nebelakten-Windows-x64` bereit. Die bisherigen Workflows sind unverändert.

Zusätzlich läuft dort `npm --prefix desktop run abnahme`: Playwright bedient die gepackte Exe mit dem ausdrücklich gesetzten `NEBEL_DEBUG=1`, prüft Musik vor der ersten Eingabe, Sandbox/Service Worker, Vollbildwege, Kapitel 1, Tastatur, einen simulierten Gamepad-Stick und einen gespeicherten Stand nach Verschieben und Umbenennen der Exe. Protokoll und Bilder stehen im Artefakt `Desktop-Pruefergebnis`. Dieser Test darf nur im wegwerfbaren GitHub-Actions-Profil laufen, weil er einen echten Spielstand anlegt. Er verwendet weder `window.__nebel` noch den Testmodus. Der simulierte Stick ersetzt keinen echten Controller; der vorgeschaltete kurze Starttest läuft ohne Debug-Freigabe.

Den vorhandenen Browser-Rauchtest unter Windows gegen eine bereits laufende Vorschau ausführen, da dessen automatischer Serverstart einen Unix-Prozessaufruf verwendet:

```powershell
# Erstes Terminal
npm run preview -- --port 4317 --strictPort
# Zweites Terminal
npx playwright install chromium
node tools/rauchtest/rauchtest.mjs http://localhost:4317/
```

Vor einer Steam-Veröffentlichung zusätzlich auf dem Zielrechner testen: neues Spiel und Kapitel 1, echte Tastatur und Gamepad, Speichern/Neustart/Fortsetzen, umbenannter oder verschobener Installationsordner, alle Vollbildwege, Musik ohne Klick, Steam an/aus, Overlay und Remote Play Together. Automatisierte oder simulierte Eingaben ersetzen keinen Hardware-/Steam-Abnahmetest.

## Technische Quellen

- [Electron: eigenes Protokoll und Session](https://www.electronjs.org/docs/latest/api/protocol)
- [steamworks.js: API und Electron-Overlay](https://github.com/ceifa/steamworks.js)
- [electron-builder: Konfiguration](https://www.electron.build/configuration/)
- [Valve: Hochladen mit SteamPipe](https://partner.steamgames.com/doc/sdk/uploading)
