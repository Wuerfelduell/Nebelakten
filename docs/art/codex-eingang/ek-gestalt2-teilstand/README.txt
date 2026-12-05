EK – Fortsetzungsstand vom 30. November 2026
===========================================

DIESES ARCHIV IST EIN CHECKPOINT, KEINE VOLLSTÄNDIGE LIEFERUNG.
Der Auftrag umfasst alle zehn Engel-Pfade. Vier Pfade besitzen vollständige
Asset-Dateien; bei sechs Pfaden ist die Arbeit noch offen. STATUS.json ist
die maschinenlesbare Übersicht. PR-URLs werden vom Hauptagenten ergänzt.

Warum unterbrochen?
Der integrierte Bildgenerator hat weitere Aufträge mit HTTP 429 und
usage_limit_reached zurückgewiesen. Der exakt beobachtete JSON-Antwortkörper
steht unverändert in quota-error-exact.json; weitere Beobachtungen stehen
in quota-error-observations.json. Gemeldeter frühester Reset:
1. Dezember 2026, 12:05:53 Uhr Europe/Vienna (11:05:53 UTC).
Den Bildteil erst nach Freigabe des Kontingents fortsetzen. Nach bestätigter
Sperre wurden keine neuen Generierungsversuche vorgenommen. Kein Wechsel
auf CLI/API, andere Konten oder Ersatzbilder ist damit autorisiert.

Der Nutzer hat die vollständige Bearbeitung aller zehn Pfade bereits
autorisiert und verlangt kein zusätzliches OK. Dieses Archiv startet
selbst nichts und ist keine Zusage einer automatischen späteren Ausführung.

Vorhanden / offen
----------------
Laterne, Faden, Kessel: vollständige Asset-Sätze, jeweils 57/57 Prüfungen.
Waage: Zum Zeitpunkt dieses Checkpoints 55/57 Prüfungen bestanden. Noch offen: Kampf-Silhouetten-IoU 0,5120638456 (Grenze <0,45) und Karten-IoU 0,6051660517 (Grenze <0,60). Beide Abweichungen offen ausweisen; nicht als bestanden behaupten.
Maske: Idle, Attack1, Karte und Icon erzeugt; Attack2, Special, Hurt und
Defeated fehlen. Der komplette Kampf-Sheet wurde nicht vorgetäuscht.
Eisen: mehrere Idle-Entwürfe einschließlich Transparenzkorrektur vorhanden;
noch kein akzeptierter Idle mit Mindestfläche und verlangter Silhouette.
Alle übrigen Animationen, Karte und Icon fehlen.
Moor: Idle, Special und Karte erzeugt; Attack1, Attack2, Hurt, Defeated und
Icon fehlen. Noch kein kompletter Kampf-Sheet.
Echo, Schlüssel und Uhr: nicht begonnen.

Fortsetzung
-----------
1. Beide Originalvorgaben in instructions/docs/art vollständig lesen.
2. STATUS.json sowie den Checkpoint/Provenienzbericht des jeweiligen Pfads
   lesen. Originalquellen in partial/<pfad>/ als Identitätsreferenz ansehen.
3. Nach Quota-Reset zuerst fehlende oder unzureichende Bildteile anhand der
   gesicherten Prompts erzeugen. Gleiche Anatomie, Material, Palette und
   Kamerarichtung zwischen allen Animationen bewahren.
4. Keine fehlenden Reihen aus kopierten Idle-Frames, Leihbildern, flachen
   Effektkeilen oder prozeduralen Ersatzwesen zusammensetzen. Fehlende
   Animationen bleiben als fehlend markiert, bis sie wirklich erzeugt sind.
5. Frameweise ausschneiden, ausschließlich ganzzahlig per Nearest Neighbor
   verkleinern, binäres Alpha und 16–32 Farben ohne Dithering herstellen.
   Exakte Zielraster und echte Rückseiten beachten; Schatten fixieren.
6. scripts/ek_pipeline.py mit --path, --repo und --baseline ausführen.
   Bewegungsbilder und Niederlagen-Endpose zusätzlich visuell ansehen.
   IoU-Zahlen und Flächen wahrheitsgemäß berichten. Gemäß Projektvorgaben
   einen PR auch bei verbleibenden Abweichungen öffnen und diese nennen.
7. Pro Pfad ein PR art/ek-gestalt2-<p> nach main, nicht selbst mergen.
   Kein Spielcode, kein Einbau, keine Änderung an docs/art/README.md.

Ordner und Portabilität
----------------------
partial/: ausschließlich unvollständige Quellen und vorhandene Teilassets.
baseline/: S4-, S3- und alte S2-Vorlagen für die sechs offenen Pfade;
Referenzrevision 3deb2a5e09a67980e0ebcc4230a2e91a928605cd.
instructions/: unveränderte Projekt- und EK-Vorgaben plus Manifestvorlage.
scripts/: vorhandene Montage- und Prüfhilfen, kein Bildgenerator-Ersatz.
STATUS.json: kompakte Übersicht auch über die vier vollständigen Pfade.
PATH_MAP.json: alte absolute Quellpfade zu Archivpfaden.
SHA256SUMS.json: Integritätsdaten der enthaltenen Dateien.

Die ursprünglichen Provenienzdateien bleiben unverändert und enthalten
teilweise Pfade des damaligen Scratch-Verzeichnisses. Die benötigten Dateien
sind hier zusätzlich enthalten. Vor einer Montage in einer neuen Umgebung
die ROOT-Konstanten und Quellpfade der Hilfsskripte anpassen oder PATH_MAP.json
verwenden. Der Prüfer unterstützt explizite --repo/--baseline-Argumente.
Die Hilfsskripte benötigen Python, Pillow und teilweise NumPy.

Vollständige Quelldatensätze der bereits fertiggestellten Pfade, .git,
Zugangsdaten und künstliche Platzhalter für fehlende Frames sind nicht
Bestandteil dieses Archivs.

VERIFIZIERTE PULL REQUESTS
laterne: https://github.com/Wuerfelduell/Nebelakten/pull/800 – offen, 9 Dateien, zusammenführbar; nicht gemergt.
faden: https://github.com/Wuerfelduell/Nebelakten/pull/805 – offen, 9 Dateien, zusammenführbar; nicht gemergt.
kessel: https://github.com/Wuerfelduell/Nebelakten/pull/807 – offen, 9 Dateien, zusammenführbar; nicht gemergt.
sq_waage: https://github.com/Wuerfelduell/Nebelakten/pull/810 – offen, 9 Dateien, zusammenführbar; nicht gemergt.
