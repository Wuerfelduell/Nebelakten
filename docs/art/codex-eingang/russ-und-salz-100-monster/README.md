# Ruß und Salz

20 animierte Monster für Nebelakten. Das Paket enthält 100 transparente PNG-Streifen mit insgesamt 460 Einzelbildern. Jeder Streifen zeigt einen Kampfzustand eines Monsters. Zellen sind 96 × 96 Pixel groß, die Blickrichtung ist nach links. Jedes Monster nutzt über seine fünf Animationen eine gemeinsame Palette mit bis zu 32 sichtbaren Farben.

## Ansehen

Das gesamte ZIP entpacken und **Vorschau.html** im Browser öffnen. Ein Monster und eine Aktion auswählen. Mit den Pfeiltasten-Schaltflächen lässt sich jedes Einzelbild ansehen. Die Vorschau wiederholt die gewählte Aktion und legt nach einmaligen Aktionen eine kurze Pause ein.

## Animationsstreifen

Die PNGs liegen in `public/sprites/battle/russ_und_salz/<monster>/<zustand>.png`. Das Manifest `public/sprites/manifest-russ_und_salz.json` enthält die relativen Pfade, Textur-IDs, Bildfolgen, Wiedergaberaten und Prüfsummen. Jede Datei besitzt eine horizontale Bildreihe. Der gemeinsame Bezugspunkt aller Zustände liegt unten mittig in der Zelle.

| Zustand | Bilder | Größe des Streifens | Bilder/s | Im Kampf |
|---|---:|---|---:|---|
| idle | 4 | 384 × 96 | 6 | Schleife |
| attack | 6 | 576 × 96 | 8 | Einmal |
| special | 6 | 576 × 96 | 8 | Einmal |
| hurt | 3 | 288 × 96 | 8 | Einmal |
| defeated | 4 | 384 × 96 | 6 | Einmal, Endbild halten |

## Ein Kampfblatt pro Monster

Für das 6 × 5-Raster der Rivalen-Kampfblätter das beiliegende Werkzeug mit Python 3 und Pillow im entpackten Paket starten.

```sh
python3 werkzeug/kampfblatt_bauen.py ausgabe
```

Der gewählte Ordner erhält 20 PNGs mit je 576 × 480 Pixeln unter `battle/` und das zugehörige `manifest-russ_und_salz_kampf.json`. Die fünf Reihen folgen der obigen Tabelle, ungenutzte Zellen sind transparent. Die Manifestpfade beziehen sich auf den Ordner, in dem das Manifest liegt.

## Bestiarium

| Monster | Fundort | Spezialangriff |
|---|---|---|
| Dochtwidder | Rußkammer | Dochtbogen |
| Sielreiher | Schleusenviertel | Schlickstrahl |
| Bleiglasfalter | Glashütte | Scherbenfächer |
| Aktenmarder | Aktenkeller | Blattschnitt |
| Schieferrochen | Schieferbruch | Schieferbruch |
| Spindelspinne | Spinnerei | Fadennetz |
| Glockenschnecke | Glockengießerei | Totengeläut |
| Torfkronenhirsch | Versunkenes Moor | Irrlichtkrone |
| Zinnkrabbe | Zollkai | Wachssiegel |
| Ampullenunke | Apothekerkeller | Galleperlen |
| Fundushund | Theaterfundus | Vorhangriss |
| Salzauster | Gezeitenbecken | Salzblüte |
| Kesselkeiler | Kesselhaus | Kesselstoß |
| Kalkgeier | Kalkofen | Kalksturz |
| Spiegelmolch | Spiegelsaal | Spiegelblitz |
| Sporenbalg | Pilzgewölbe | Sporenstoß |
| Schlüsselotter | Schließkammer | Riegelschlag |
| Garnqualle | Färberbecken | Garnstern |
| Dörrkranich | Kräuterdarre | Laubsichel |
| Eisenassel | Bahnwerkstatt | Glutpanzer |
