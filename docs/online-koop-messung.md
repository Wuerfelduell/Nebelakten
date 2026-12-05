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

## Vorher und nachher auf demselben Rechner

Je 40 Eingaben und 60 s Last pro Szene. Ausgangsspiel `e5bb8d3` und Verbesserungen liefen nacheinander auf demselben Linux-Rechner mit denselben eingefrorenen Referenzbildern. runnervm5g69j · AMD EPYC 7763 64-Core Processor · Chromium 153.0.8010.12 · Phaser Canvas · 40 Eingaben, 60 s Last. Alle vier Verbindungen nutzten VP8. Die Auflösung stammt vom Ende der Lastphase. Beim pausierten TURN-Sender fehlte die ausgehende Auflösung in diesem Intervall. Auf zwei Nachkommastellen gerundete 0,00 % können einzelne abweichende Pixel enthalten. [Vollständiger Messlauf](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47577328742)

| Weg | Stand | Szene | Auflösung | Taste Median / p90 (ms) | RTT (ms) | Fehler >24 nach 2 / 10 s (%) | PSNR nach 2 / 10 s (dB) | Mbit/s | GB/h | Host / Gast (fps) | Puffer (ms) | UI Median / Max (B) | Updates/s |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Direkt | Vorher | Welt | 480×270 | 58,10 / 108,10 | 0,78 | 0,04 / 0,05 | 39,67 / 39,66 | 0,25 | 0,11 | 60,01 / 30,00 | 40,01 | – | – |
| Direkt | Nachher | Welt | 480×270 | 68,20 / 118,20 | 0,40 | 0,00 / 0,00 | 40,79 / 40,79 | 0,33 | 0,15 | 59,99 / 55,33 | 8,43 | – | – |
| Direkt | Vorher | Kampf | 480×270 | 82,10 / 86,90 | 0,81 | 2,77 / 2,68 | 31,84 / 31,94 | 0,30 | 0,14 | 26,21 / 23,20 | 44,39 | 21793 / 22018 | 1,97 |
| Direkt | Nachher | Kampf | 480×270 | 7,40 / 9,80 | 0,87 | 0,01 / 0,01 | 37,62 / 37,62 | 0,25 | 0,11 | 28,21 / 9,42 | 37,73 | 21793 / 22018 | 2,25 |
| TURN | Vorher | Welt | 480×270 | 243,90 / 258,70 | 91,59 | 0,06 / 0,06 | 39,65 / 39,65 | 1,05 | 0,47 | 59,99 / 30,00 | 86,34 | – | – |
| TURN | Nachher | Welt | 480×270 | 310,50 / 708,70 | 85,94 | 0,01 / 0,01 | 39,23 / 39,23 | 0,41 | 0,18 | 60,01 / 29,05 | 52,24 | – | – |
| TURN | Vorher | Kampf | 480×270 | 681,50 / 1.175,80 | 96,76 | 2,85 / 2,79 | 31,84 / 31,88 | 1,42 | 0,64 | 25,72 / 23,04 | 127,89 | 21793 / 22018 | 0,89 |
| TURN | Nachher | Kampf | – | 111,80 / 522,20 | 106,91 | 1,64 / 1,64 | 32,06 / 32,06 | 0,93 | 0,42 | 30,68 / 4,72 | 18,38 | 21793 / 22018 | 1,60 |

Bei je einer halben Stunde Welt und Kampf ergibt sich aus den Video-RTP-Bytes direkt **0,12 → 0,13 GB/h**, über TURN **0,56 → 0,30 GB/h**. Ton, Datenkanäle, Paketköpfe und die Zählweise des TURN-Anbieters kommen gesondert hinzu.

Die Bedienung des Kampf-Panels wurde direkt um 91,0 % und über TURN um 83,6 % schneller. In der Welt stieg der Median direkt um 17,4 % und über TURN um 27,3 %. Der p90 stieg auf beiden Wegen. Die kleinere gemessene Pufferzeit allein erklärt die gesamte Verzögerung zwischen Tastendruck und präsentiertem Bild somit nicht.

Nach 10 s sank der Farbfehler im direkten Kampf von 2,68 % auf 0,01 %. Im TURN-Kampf sank er von 2,79 % auf 1,64 % (41 % weniger, Halbierungsziel 1,395 %). In der Welt erreichten beide Wege die Halbierung. Alle vier 2-Sekunden-Werte lagen höchstens auf dem jeweiligen alten 10-Sekunden-Wert.

Über TURN fiel die mittlere Videorate im Kampf von 1,42 auf 0,93 Mbit/s. Dort decodierte der Gast im Mittel 4,72 Bilder/s gegenüber 23,04 vorher. Die UI-Eingabe läuft getrennt vom Video. Das Standbild spart Frames, und eine ausgeschöpfte Videoreserve kann den Sender vorübergehend anhalten. Die fps-Zahl umfasst beide Effekte.

### Einzelversuche

Jede Variante verwendete zwölf Eingaben, acht Sekunden Last und innerhalb ihres Vergleichs dasselbe Standbild. Die festen Faktoren schalteten den automatischen Rückfall für diesen Versuch aus. Die kurzen Raten zeigen Unterschiede zwischen den Profilen. Für das Kontingent gelten die 60-Sekunden-Werte oben.

| VP8 im Kampf | ×1 | ×2 | ×3 | ×2 mit motion/balanced |
| --- | ---: | ---: | ---: | ---: |
| Direkt, Fehler nach 10 s (%) | 3,21 | 0,01 | 0,08 | 2,98 |
| Direkt, Mbit/s | 0,28 | 0,72 | 1,52 | 1,48 |
| TURN, Fehler nach 10 s (%) | 3,60 | 2,25 | 1,46 | 2,87 |
| TURN, Mbit/s | 0,66 | 1,48 | 1,69 | 1,34 |

×2 mit `detail` und `maintain-resolution` lieferte direkt die schärfsten Farbkanten. Über TURN kostete ×3 im kurzen Vergleich weitere 0,21 Mbit/s. Dort steuert die fertige Fassung zusätzlich den Bildtakt nach den tatsächlich gesendeten Bytes. [Faktor- und Profilvergleich](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47575193439)

| Codec, direkt bei ×2 | Fehler nach 10 s (%) | PSNR (dB) | Mbit/s | Puffer (ms) | Kampf-p90 (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| VP8 | 0,01 | 37,05 | 0,67 | 59,81 | 21,0 |
| VP9 | 0,81 | 33,06 | 0,63 | 58,64 | 25,8 |
| H264 | 4,11 | 29,90 | 0,24 | 1,45 | 19,5 |
| AV1 | 0,01 | 38,47 | 0,48 | 78,72 | 29,9 |

VP8 verbindet die niedrige Farbfehlerrate von AV1 mit kürzerem Puffer und kleinerem Kampf-p90. Welche Codecs verfügbar sind, entscheidet das jeweilige Browserpaar. [Codec-Vergleich](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47572427770)

- **Bildtakt.** Direkt ergaben Phasers synchronisierte VP8-Bilder 30,9 / 46,5 ms (Median / p90) bei 57,83 decodierten fps. Bei festem 30-Hz-Capture waren es 58,4 / 70,9 ms bei 29,98 fps. Unter dem Verlustproxy schwankten die kurzen VP8-Läufe erheblich. [Bildtakt-Vergleich](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47575193439)
- **Jitterpuffer.** Direkt ergab die Vorgabe null in derselben VP8-Reihe 30,9 / 46,5 ms, der adaptive Standard 29,9 / 36,1 ms. Am Gast gemessen waren es 11,39 bzw. 11,76 ms Puffer. Ein eigenständiger Latenzgewinn durch diese Vorgabe ist damit nicht belegt. [Puffervergleich](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47575193439)
- **Ping unter UI-Last.** Hinter acht vollständigen Kampfständen kamen direkt über beide Kanäle 16 von 16 Antworten. Der separate Kanal verkürzte Median / p90 von 50,6 / 62,4 auf 40,3 / 50,6 ms. Über den Verlustproxy antworteten im Beobachtungsfenster 1 von 16 geordnet (3415,9 ms) und 12 von 16 separat (Median 317,4 ms). Die Stichprobe erlaubt für den geordneten Relay-Kanal keinen belastbaren p90. [Ping-Vergleich](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47572427770)
- **Diagnose.** Die echte Gastanzeige zeigte beim Versuch mit H264 über TURN 960×540, 10 fps, 81 ms Puffer und 0,48 Mbit/s. Der Schalter ist in `docs/online-koop.md` beschrieben. [Diagnoselauf](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47572427770)

Ein weiterer Versuch kopierte bewegte Bilder direkt vom Spiel-Canvas zum Encoder und prüfte nur alle 80 ms auf Stillstand. Auf demselben direkten Läufer stieg dabei der Welt-p90 gegenüber dem Ausgangsspiel von 79,0 auf 140,8 ms. Dieser Kopierpfad blieb im Versuchszweig. [Vergleich des Kopierpfads](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47577797069)
