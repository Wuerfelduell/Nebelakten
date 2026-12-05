NEBELAKTEN — ARCHIV 200
TEILPAKET: 184 von 200 geplanten Motiven für das Dnd-Repo
16 Motive fehlen wegen des erreichten Imagegen-Tageslimits.
offene_motive.json enthält die vollständigen Prompts zum späteren Ergänzen.
Die fehlenden Bilder wurden nicht durch Platzhalter ersetzt.
Stand: 30.11.2026

INHALT
90 Gegenstands-Icons: 32 x 32 Pixel
54 Umgebungsobjekte: 64 x 64 Pixel
24 menschliche Kartenfiguren: 32 x 64 Pixel
16 kleine Kreaturen: 32 x 32 Pixel
Jedes Motiv liegt als eigene transparente PNG-Datei vor. Genau 184 vorhandene Asset-PNGs.
Die JPG-Übersichten sind Vorschauen und zählen nicht als weitere Assets.

ANSCHAUEN
Katalog.html direkt im Browser öffnen. Der Katalog läuft lokal ohne Server,
Internetzugang oder zusätzliche Bibliotheken. Suche, Kategorie-Filter,
Hintergrundwechsel und vergrößerte Einzelansicht sind enthalten.
Alternativ: Uebersicht.jpg und die drei Gruppenübersichten ansehen.

SPÄTER INS REPO ÜBERNEHMEN
public/sprites/archiv200/ enthält alle Bilder in eigenen Unterordnern.
public/sprites/manifest-archiv200.json enthält die Zuordnung, Maße, Gruppen,
Ankerpunkte und Prüfsummen. Dateinamen beginnen mit na3_ und sind ASCII-sicher.
Das Feld file in Manifest und CSV ist relativ zu public/sprites/ angegeben.
Zum Übernehmen den neuen archiv200-Ordner und das eigene Manifest kopieren.
Die Einbindung in src/world/assets.js, Item-Aliase, Begegnungen und Karten
erfolgt separat, sobald ein Motiv tatsächlich verwendet wird.
Für eine 16x16-Itemansicht müssen die 32x32-Icons gegebenenfalls zusätzlich
mit Nearest Neighbor verkleinert und auf Lesbarkeit geprüft werden.

Die Figuren sind jeweils EIN statisches Bild in einer Richtung, keine
Laufblätter und keine Kampfanimationen. Die 32x64-Menschen bieten mehr
Details als die üblichen 16x32-Kartenfiguren. Für solche Raster müssen sie
beim späteren Einbau angepasst oder mit Nearest Neighbor skaliert werden.
Die 54 Objekte sind einzelne platzierbare Requisiten, keine nahtlosen
Autotiles. Ihr Fußpunkt liegt unten mittig. Kollisionen sind nicht definiert.
Alle Namen beschreiben Vorratsmotive; sie schreiben keine neue Handlung,
Figur, Fraktion oder Fähigkeit im Spiel fest.

STIL UND TECHNIK
Viktorianische Industrie, Archive, Hafen, Moor und zurückhaltender Okkultismus.
Gedämpfte gemeinsame Palette mit maximal 32 sichtbaren Farben pro Bild;
Palette aus public/sprites/manifest-ritualicons.json des Referenzrepos.
Top-down-3/4-Ausrichtung für Requisiten; menschliche Figuren nach Süden.
PNG RGBA, Alpha nur 0 oder 255, transparenter Sicherheitsrand.
Pixelgrafik im Spiel mit image-rendering: pixelated anzeigen. Canvas:
ctx.imageSmoothingEnabled = false. Keine bilineare Skalierung verwenden.

BEGLEITDATEIEN
assetliste.csv — durchsuchbare Dateiliste mit deutschen Namen
generierung.json — verwendete Motivbeschreibungen und Bildprompts
palette.gpl — gemeinsame Farbpalette für Grafikprogramme
pruefung.json — Anzahl, Abmessungen, Transparenz, Palette und Duplikatprüfung
SHA256SUMS.txt — Prüfsummen aller Dateien, außer dieser Prüfsummenliste selbst

HERKUNFT
Alle 184 vorhandenen Bildmotive wurden für dieses Paket einzeln mit dem eingebauten
Imagegen erzeugt. Keine Bilder der vorhandenen nebel200-/future200-Pakete
wurden kopiert. Vorhandene Motive wurden zur Themenauswahl abgeglichen.
Anschließend wurden die Einzelbilder auf ihre Exportgröße und die gemeinsame
Palette gebracht. generierung.json dokumentiert die tatsächlichen Prompts.
Das Paket enthält keine Änderungen am Spielcode und keinen Pull Request.

NOCH OFFENE MOTIVE
041 Jacquard-Lochkarten
042 Belegspieß
043 Geteiltes Kerbholz
044 Setzer-Winkelhaken
045 Löschsandstreuer
046 Bänderregister
047 Rollstempel ohne Schrift
048 Kontorklammer
049 Metallene Karteikartenecke
050 Schwenk-Briefwaage
155 Salzspirale
156 Schilfkäfig
157 Versunkener Sessel
158 Nebeltrichter
159 Astmobile
160 Mooropferkorb
