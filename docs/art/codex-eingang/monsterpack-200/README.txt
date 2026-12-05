NEBELAKTEN — MONSTERPACK 200
200 PNG-Assets für den zukünftigen Einsatz im Dnd-Projekt
Erstellt am 30.11.2026

WAS ENTHALTEN IST
137 unterschiedliche, einzeln generierte Monster:
   95 normale Gegner, jeweils 64 x 64 Pixel
   28 Elitegegner, jeweils 96 x 96 Pixel
   14 Bosse, jeweils 128 x 96 Pixel

Zusätzlich 63 Bestiarium-Detailicons, jeweils 48 x 48 Pixel:
   Gezielt gewählte Kopf- oder Kernausschnitte aus 63 dieser Monster.
   Sie eignen sich für Bestiarium, Gegnerauswahl und Journal.

Zusammen: genau 200 PNG-Dateien. Die Icons sind abgeleitete Ansichten und
keine zusätzlichen Monster. Das Paket enthält somit 137 verschiedene
Kreaturen, nicht 200 verschiedene Kreaturen. Keine reinen Umfärbungen.

Die Bildgenerierung erreichte nach 137 neuen Monstern das Tageslimit.
Da für das gewünschte Asset-Pack auch Icons vorgesehen waren, wurden die
63 weiteren Dateien als nutzbare Bestiarium-Detailicons ausgearbeitet.
Alle Dateilisten und Vorschauen unterscheiden Monster und Icons ausdrücklich.

THEMEN
Moor und Nebel; Knochen und Gruft; Gezeiten und Küste; Spinnen und Insekten;
Industrie und Uhrwerk; verfluchter Wald und Pilze; Rituale und okkulte Wesen;
Schatten und Spiegel; Ruinen und Steinwesen; Kosmos.
Die Themenfamilien haben unterschiedliche Größen. Namen, Rang und Einsatzorte
sind Vorschläge für den Vorrat und legen keine vorhandenen Spielinhalte fest.

SCHNELLSTART
1. Das ZIP vollständig entpacken.
2. katalog.html im Browser öffnen. Er funktioniert ohne Internet oder
   Installation und enthält Suche, Themenfilter, Typfilter sowie einen
   dunklen, hellen oder gerasterten Vorschauhintergrund.
3. Gewünschte Bilder im Katalog öffnen oder direkt aus public/sprites/
   monsters/monster200/ nehmen.

DATEIEN
katalog.html
  Durchsuchbare Offline-Übersicht aller 200 Assets.

public/sprites/monsters/monster200/<thema>/m200_<nr>_<name>.png
  137 Vollkörper-Sprites, fortlaufend von 001 bis 137 nummeriert.

public/sprites/monsters/monster200/bestiary/<thema>/m200_<nr>_<name>_icon.png
  63 zugehörige Detailicons, fortlaufend von 138 bis 200 nummeriert.

manifest-monster200.json
  Alle 200 Assets mit ID, Art, Name, Dateipfad, Thema, Rang, Pixelmaßen,
  Ankerpunkt, sichtbarem Begrenzungsrechteck, Farbenzählung und SHA256.
  Bei Icons verweist parent_asset_id eindeutig auf das zugehörige Monster.
  source_number bezeichnet die ursprüngliche Konzeptnummer, nicht die
  fortlaufende Packnummer. Lücken bei source_number sind daher beabsichtigt.

docs/asset_liste.csv
  Vollständige Liste, UTF-8 mit BOM und Semikolon als Trennzeichen.

docs/generation_prompts.json
  Die tatsächlichen Prompts der 137 einzeln generierten Monsterzeichnungen.

docs/icon_ausschnitte.json
  Originalnummern, Eltern-Assets und exakte Ausschnitte der 63 Detailicons.

docs/pruefbericht.txt
  Prüfergebnisse und Prüfsummen für alle 200 PNGs.

docs/weitere_monsterideen_nur_text.json
  63 weitere Konzepte aus der ursprünglichen Planung. Reine Textideen,
  ausdrücklich keine bereits erzeugten Bilder; nicht als PNGs mitgezählt.

vorschau/alle_200_assets.jpg
  Beschriftete Gesamtübersicht; Nummern passen zu Manifest und Dateinamen.

vorschau/01_moor.jpg bis 10_kosmos.jpg
  Übersichten der tatsächlich enthaltenen Monster je Themenfamilie.

vorschau/bosse.jpg und vorschau/icons.jpg
  Auswahlübersichten aller 14 Bosse bzw. aller 63 Detailicons.

TECHNISCHE DATEN
PNG RGBA, binäres Alpha (0 oder 255), maximal 31 sichtbare Farben je Datei
plus Transparenz. Mindestens 3 Pixel transparenter Rand. Scharfe Pixel ohne
Glättung. Vollkörperbilder sind in 3/4-Ansicht und nach links orientiert,
soweit ihre Körperform eine eindeutige Blickrichtung besitzt.

Alle Dateien sind statische Einzelbilder: frame_count ist immer 1.
Sie enthalten keine Lauf-, Angriffs- oder Trefferanimationen und sind keine
fertigen mehrspaltigen Kampfsheets. Große und kleine Monster verwenden
unterschiedliche Zellgrößen. Für Vollkörper-Sprites liegt der Ankerpunkt
horizontal mittig und 4 Pixel über der unteren Bildkante. Icons sind mittig
verankert. Die jeweiligen Werte stehen im Manifest.

Für spätere Integration die gewünschten Dateien in denselben Pfad des Repos
kopieren und Gegnerdaten, Begegnungen oder Bestiariumseinträge separat darauf
verweisen lassen. Dieses Manifest dokumentiert einen Grafikvorrat und wurde
nicht an einen vorhandenen Engine-Loader angebunden.

Grafiken mit Nearest-Neighbor skalieren, möglichst um ganzzahlige Faktoren.
HTML/CSS: image-rendering: pixelated;
Canvas: imageSmoothingEnabled = false.

HERSTELLUNG UND PRÜFUNG
Jede der 137 Monsterzeichnungen wurde separat mit der integrierten
Bildgenerierung erstellt. Es wurden keine vorhandenen Repo-Grafiken
übernommen. Die Spiel-Sprites wurden technisch auf das Zielraster und die
begrenzte Palette exportiert. Die Bestiarium-Icons sind gezielte Detail-
ausschnitte derselben Zeichnungen. Es wurde für sie keine weitere Monster-
Generierung behauptet. Alle Originalzeichnungen blieben unverändert.

Alle 200 PNGs wurden auf Maße, Alpha, Rand, Palette und unterschiedliche
Dateiinhalte geprüft. Monster und Icons wurden in Übersichten visuell
kontrolliert. Ein Sprite enthielt drei isolierte Alphapixel außerhalb der
Figur; diese Exportartefakte wurden bereinigt.

Kein Spielcode geändert. Kein Repository verändert. Kein Commit und kein PR.
