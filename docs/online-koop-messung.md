# Messung des Online-Koops

`node tools/net/koop_latenz.mjs` misst den direkten Weg. Für `--relay` zuerst den lokalen coturn aus dem Abschnitt „Netztest“ in `docs/online-koop.md` starten. Der UDP-Proxy verzögert jedes Paket um 25 ± 8 ms und verwirft zufällig 3 %. Beide Wege verwenden zwei lokale Chromium-Tabs. `NET_BASE` bezeichnet die Spiel-URL mit `?netlocal=1`, `NET_LABEL` kennzeichnet die Version. Ein Lauf hängt seine Tabelle an diese Datei an.

Welt und Kampf starten jeweils mit einer neuen Verbindung. Für die Schärfe hält eine temporäre Phaser-Szene ein in `postrender` kopiertes Spielbild fest. 2 und 10 Sekunden nach dem ersten verfügbaren Videobild vergleicht die Probe RGB bei 480 × 270. Die Fehlerschwelle beträgt mehr als 24 Stufen in mindestens einem Kanal. PSNR verwendet die mittlere quadratische Abweichung aller drei Kanäle.

Die Probe misst 40 einzelne Eingaben je Szene auf der Uhr des Gastes. In der Welt schaltet die übersetzte Gasttaste ein Rechteck um. Der Gast erkennt den Farbwechsel im nächsten präsentierten Videobild. Im Kampf bewegt die Richtungstaste des Gast-Steuerkreuzes die Menüauswahl von Spieler 2. Die Messung endet, sobald sich der markierte Eintrag im Gast-DOM ändert.

Die anschließenden Lastphasen dauern je 60 Sekunden. Der Gast läuft abwechselnd nach links und rechts oder wechselt die Auswahl im Kampfmenü. Die mittlere Videorate und die Hochrechnung in dezimalen GB/h verwenden ausschließlich ausgehende Video-RTP-Nutzdaten. Ton, Datenkanäle, Paketköpfe und die Abrechnung des TURN-Anbieters sind darin nicht enthalten. Die Bildraten und der Jitterpuffer verwenden Zählerdifferenzen innerhalb derselben Phase. UI-Größen sind UTF-8-Bytes des Host-HTML bei tatsächlich gesendeten Updates.
