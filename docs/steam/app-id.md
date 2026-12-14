# Echte Steam-App-ID eintragen (ein Schritt)

Die App-ID steht an **einer** Stelle: `desktop/steam.config.json`. Die Exe, die Testdatei `steam_appid.txt`
und die SteamPipe-Skripte für den Upload werden daraus abgeleitet. Bis dahin steht dort `480`
(Valves Test-App Spacewar); damit nie hochladen.

## So geht's

1. In Steamworks die Zahlen ablesen:
   - **App-ID**: oben auf der App-Seite (z. B. `3123450`).
   - **Depot-ID**: App-Admin → SteamPipe → Depots. Meist App-ID + 1.
2. Im Repo-Ordner (PowerShell):

   ```powershell
   npm --prefix desktop run steam-id -- 3123450 3123451
   npm --prefix desktop run release
   ```

   Lässt du die Depot-ID weg, wird App-ID + 1 genommen. Das Skript prüft die Zahlen und lehnt 480 ab.
3. `desktop/steam.config.json` committen. Fertig.

Ohne Zahlen zeigt `npm --prefix desktop run steam-id` den aktuellen Stand.

## Was danach automatisch passiert

- Die Exe meldet sich bei Steam mit der neuen ID an (`steamworks.init`). Läuft Steam nicht, startet das Spiel trotzdem, nur ohne Erfolge, Overlay und Rich Presence.
- Nur der Release-Build (`npm --prefix desktop run release`) schreibt `desktop/steampipe/app_build.vdf` und `depot_build.vdf`
  mit den richtigen IDs. Er bricht vor dem Bauen ab, wenn noch 480 eingetragen ist oder die Depot-ID fehlt, und nimmt
  `--steam-test` nicht an. Ein normaler `dist`-Build (Test) löscht die beiden Skripte, damit kein Test-Build hochgeladen wird.
  Hochladen dann mit:

  ```powershell
  steamcmd +login <name> +run_app_build "C:\Pfad\zum\Repo\desktop\steampipe\app_build.vdf" +quit
  ```

- `dist -- --steam-test` legt zum Ausprobieren ohne Steam-Start `steam_appid.txt` mit der neuen ID neben die Exe. Ein normaler Build entfernt sie wieder, und das Depot schließt sie aus.
- Solange noch 480 eingetragen ist, warnt jeder Build.

## Was nicht von der App-ID abhängt

Erfolgsnamen (`ACH_…`), Rich Presence (`docs/steam/rich_presence.vdf`) und der Cloud-Pfad werden in Steamworks
für die neue App angelegt, siehe `desktop/README.md`. Spielstände liegen unabhängig von der ID in
`%APPDATA%\Nebelakten`, ein Wechsel der ID kostet also keine Stände.
