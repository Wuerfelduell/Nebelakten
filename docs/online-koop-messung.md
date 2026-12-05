# Messung des Online-Koops

`node tools/net/koop_latenz.mjs` misst den direkten Weg. Für `--relay` zuerst den lokalen coturn aus dem Abschnitt „Netztest“ in `docs/online-koop.md` starten. Der UDP-Proxy verzögert jedes Paket um 25 ± 8 ms und verwirft zufällig 3 %. Beide Wege verwenden zwei lokale Chromium-Tabs. `NET_BASE` bezeichnet die Spiel-URL mit `?netlocal=1`, `NET_LABEL` kennzeichnet die Version. Ein Lauf hängt seine Tabelle an diese Datei an.

Welt und Kampf starten jeweils mit einer neuen Verbindung. Für die Schärfe hält eine temporäre Phaser-Szene ein in `postrender` kopiertes Spielbild fest. 2 und 10 Sekunden nach dem ersten verfügbaren Videobild vergleicht die Probe RGB bei 480 × 270. Die Fehlerschwelle beträgt mehr als 24 Stufen in mindestens einem Kanal. PSNR verwendet die mittlere quadratische Abweichung aller drei Kanäle.

Die Probe misst 40 einzelne Eingaben je Szene auf der Uhr des Gastes. In der Welt schaltet die übersetzte Gasttaste ein Rechteck um. Der Gast erkennt den Farbwechsel im nächsten präsentierten Videobild. Im Kampf bewegt die Richtungstaste des Gast-Steuerkreuzes die Menüauswahl von Spieler 2. Die Messung endet, sobald sich der markierte Eintrag im Gast-DOM ändert.

Die anschließenden Lastphasen dauern je 60 Sekunden. Der Gast läuft abwechselnd nach links und rechts oder wechselt die Auswahl im Kampfmenü. Die mittlere Videorate und die Hochrechnung in dezimalen GB/h verwenden ausschließlich ausgehende Video-RTP-Nutzdaten. Ton, Datenkanäle, Paketköpfe und die Abrechnung des TURN-Anbieters sind darin nicht enthalten. Die Bildraten und der Jitterpuffer verwenden Zählerdifferenzen innerhalb derselben Phase. UI-Größen sind UTF-8-Bytes des Host-HTML bei tatsächlich gesendeten Updates.

Für wiederholte Vergleiche auf derselben Maschine bewahrt `NET_BILDORDNER` die beiden unveränderten Referenz-PNGs auf. Der Lasttest schaltet den Messmarker vor dem Laufen ab. `NET_CANVAS=1` verwendet Phasers Canvas-Renderer auf Rechnern ohne beschleunigtes WebGL. Die Tabelle nennt den Modus. `--kurz` kennzeichnet Einzelversuche mit zwölf Eingaben und acht Sekunden Last, `NET_SZENE=Welt` oder `NET_SZENE=Kampf` beschränkt sie auf die gewählte Szene. Für den Altgast-Test kann `NET_GAST_BASE` auf den alten Build unter derselben Origin zeigen.

## Ausgangsstand auf dem gemeinsamen Linux-Läufer

Chromium 153, Phaser Canvas, je 40 Eingaben und 60 Sekunden Last pro Szene. Die Videorate enthält erneut übertragene RTP-Nutzdaten. [Messlauf mit den Ausgangswerten](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47570825695)

| Weg | Szene | Taste Median / p90 ms | RTT ms | >24 2 s / 10 s % | PSNR 2 s / 10 s dB | Mbit/s | GB/h | Host / Gast fps | Puffer ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Direkt | Welt | 65,50 / 83,70 | 0,52 | 0,04 / 0,04 | 39,72 / 39,72 | 0,26 | 0,12 | 60,01 / 29,98 | 48,22 |
| Direkt | Kampf | 77,70 / 84,50 | 0,01 | 2,79 / 2,78 | 31,89 / 31,89 | 0,32 | 0,14 | 34,75 / 27,13 | 37,34 |
| TURN | Welt | 246,00 / 375,80 | 95,88 | 0,03 / 0,03 | 39,69 / 39,68 | 1,14 | 0,51 | 60,01 / 30,00 | 108,98 |
| TURN | Kampf | 682,80 / 1274,10 | 104,89 | 2,88 / 2,83 | 31,86 / 31,88 | 1,49 | 0,67 | 34,57 / 26,68 | 100,22 |

VP8, 480 × 270. Die Kampfoberfläche hatte im Median 21.793 und maximal 22.018 UTF-8-Bytes. Direkt versandte der Host 1,98 Updates/s, über TURN 0,96. Die hohe Latenz der Auswahl über TURN macht die Fragmentierung auch unter 30 KB relevant. Die fast konstanten Schärfewerte zwischen 2 und 10 Sekunden liefern bei diesen Standbildern wenig Anhalt für einen dominanten Anlaufeffekt. Die Beiträge von Bildtakt und Puffer lassen sich erst im Einzelvergleich trennen. Die stufenlose Handy-Skalierung wurde mit diesem 960 × 540 großen Testfenster nicht vermessen.
