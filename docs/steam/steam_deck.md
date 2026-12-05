# Nebelakten auf dem Steam Deck

Unter **Optionen → Anzeige → Bildgröße** kannst du zwischen Scharf, Füllend und Automatisch wählen. Automatisch vergrößert das 480 × 270 Pixel große Bild stufenlos, sobald die ganzzahlige Vergrößerung weniger als 70 % der möglichen Bildfläche nutzt. Bei 1280 × 800 füllt das Spiel so die Breite. Oben und unten bleiben je 40 Pixel frei.

Beim ersten erkannten Deck-Start setzt das Spiel **Füllend**, **große Schrift** und **eingeblendete Gamepad-Hinweise**. Die Schriftgröße findest du unter **Optionen → Barrierefreiheit**. Gespeicherte Einstellungen haben Vorrang. Die Windows-Hülle fragt Steam beim Start nach dem Gerät.

## Browserprüfung

Führe nach `npm ci` und `npx playwright install chromium` zuerst `npm run build` und dann `npm run deckpruefung` aus. Die Prüfung startet die lokale Vorschau und misst bei 1280 × 800 mit normaler Schrift, Bildgröße Automatisch und sichtbaren Gamepad-Hinweisen. Für jede Ansicht liegen ein PNG und die Messwerte im gemeinsamen Bericht unter `deck-pruefung/`.

Im Rundgang auf Deutsch und Englisch belegt das Spielbild 90,0 % des Fensters. In beiden Sprachen lagen alle gemessenen Texte bei mindestens 9 CSS-Pixeln. Auch die Koordinaten beider Splitscreen-Hälften und die Größe der Fotovorschau wurden geprüft.

Gemessen werden die CSS-Schriftgröße sichtbarer Textknoten in `#ui` und die Fläche des Spiel-Canvas. Die interne Flächenschwelle beträgt 85 %. Valve beurteilt auch die tatsächliche Zeichenhöhe auf dem Bildschirm. Der Hardwaretest steht aus. [Deck-Kompatibilität bei Valve](https://partner.steamgames.com/doc/steamhardware/compat)

## Checkliste für Seb

- [ ] In Steamworks die Steam-Input-Standardkonfiguration **Gamepad** für den Windows-Build hinterlegen.
- [ ] Den vorgesehenen Windows-Build auf einem Steam Deck über Steam mit Proton starten. Beim Erststart Bildgröße, große Schrift und Knopfhilfen prüfen. Eine Option ändern und das Spiel erneut starten.
- [ ] Bei 1280 × 800 die kleinsten Zeichen auf dem Gerät prüfen, auch im Kampf und auf der Karte. Valve nennt 9 Pixel Zeichenhöhe als Untergrenze.
- [ ] Mit den eingebauten Bedienelementen ein neues Spiel starten, Inventar und Karte öffnen, kämpfen und einen Spielstand laden. In einem Textfeld per Gamepad die eingebaute Bildschirmtastatur öffnen, Text eingeben und bestätigen.
- [ ] In Steamworks den gewünschten Build zur Deck-Kompatibilitätsprüfung einreichen. Weitere Kriterien und den aktuellen Ablauf [bei Valve nachlesen](https://partner.steamgames.com/doc/steamhardware/compat).
