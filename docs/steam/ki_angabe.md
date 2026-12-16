# KI-Angabe für den Steam-Inhaltsfragebogen (Entwurf 16.12.2026)

Steam fragt im Inhaltsfragebogen („Content Survey“) nach KI-generierten Inhalten. Die Angabe erscheint öffentlich auf der Shopseite. Ohne ehrliche Angabe kann Valve die Seite ablehnen oder später sperren. Dieser Entwurf beschreibt den Stand im Repo; **[SEB]** markiert, was nur du bestätigen kannst.

## Vorab erzeugt (Pre-Generated): ja

**Deutsch (für interne Kontrolle):**
Bei der Entwicklung von Nebelakten haben wir KI-Werkzeuge eingesetzt. Ein Teil der Pixelgrafik (Figuren, Gegner, Kulissen, Zwischenszenen und Shopgrafiken) ist mit KI-Bildwerkzeugen entstanden und wurde danach von Hand und per Skript an den Spielstil angepasst. Programmcode, Texte und Übersetzungen sind mit KI-Unterstützung geschrieben und von uns geprüft. Die Musik entsteht im Spiel aus eigenen Notendaten. Alle Inhalte haben wir vor der Veröffentlichung gesichtet und auf Urheberrechte geprüft.

**English (paste into Steamworks):**
We used AI tools during the development of Nebelakten. Part of the pixel art (characters, enemies, backgrounds, cutscenes and store art) was created with AI image tools and then adjusted to the game's style by hand and by script. Code, text and translations were written with AI assistance and reviewed by us. The music is generated in-game from our own note data. We reviewed all content before release and checked it for copyright issues.

## Live erzeugt (Live-Generated): nein

Die Steam-Fassung erzeugt beim Spielen keine Inhalte mit KI. Prüfen vor dem Einreichen:

- Die Browser-Fassung kann fehlende englische Sätze über die Translator-API von Chrome auf dem Gerät übersetzen (`src/core/I18n.js`, `machineAvailable()`). In der Steam-Exe (Electron) gibt es diese Schnittstelle nach dem Steam-Konzept vom 28.11. nicht. Einmal in der Exe auf Englisch prüfen: `'Translator' in self` muss `false` sein. Ist sie doch vorhanden, entweder in der Exe abschalten oder „Live-Generated“ mit Hinweis auf maschinelle Übersetzung angeben.
- Das Englisch-Wörterbuch soll für K1–K3 vollständig sein (`node tools/i18n-extract.mjs`), dann greift die automatische Übersetzung ohnehin nicht.

## [SEB] vor dem Einreichen klären

- Stimmt die Liste der Bereiche (Grafik, Code, Text, Übersetzung)? Gibt es Grafik, die komplett von Hand ist und erwähnt werden soll?
- Shopgrafiken (Capsules, Library-Bilder in `docs/steam/satz2/`) sind KI-Bilder mit echtem Spiel-Logo. Sie gehören in die Angabe.
- Die Screenshots in `docs/steam/screenshots/` sind echte Spielbilder (Aufnahme per Skript aus dem Spiel), keine KI-Bilder.
