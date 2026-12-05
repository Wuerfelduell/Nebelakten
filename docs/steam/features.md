# Nebelakten – gegliederter Feature-Bestand für die Steam-Redaktion

## Quellen, Umfang und Lesart

**Achtung, veralteter Umfang (Stand 02.12.2026):** Seb hat den Early-Access-Umfang geändert. Er umfasst jetzt die Kapitel 1 bis 3 und endet mit dem Starling-Kampf am Endbahnhof von Dunscar (rund 20 Spielstunden). Die Kapitel 4 bis 7 gehören nicht zum Umfang beim Start; Varrowmouth hat inzwischen drei Enden statt vier. Der Text unten beschreibt noch den alten Rahmen (Varrowmouth als EA-Abschluss, sieben Kapitel) und muss vor Veröffentlichung neu geschrieben werden. Maßgeblich sind README.md und docs/FEATURES.md.

Grundlage sind ausschließlich [README](../../README.md), [docs/FEATURES.md](../FEATURES.md)
(Stand 30.11.2026) und die [Playtest-Unterlagen](../playtest/README.md).
Diese Liste erfasst den dort dokumentierten Bestand einschließlich Einschränkungen,
Werkzeugen und Zukunftspunkten. Sie ist eine redaktionelle Arbeitsgrundlage,
keine Liste bereits verfügbarer Steam-Funktionen und kein neuer Code-Audit.

**Vorhanden** bedeutet in der Quelle als eingebaut geführt.
**Zu prüfen / unvollständig** bedeutet spielbar oder gebaut, aber noch lückenhaft,
wenig erprobt oder von einem externen Dienst abhängig.
**Ausstehend** bedeutet noch nicht als spielbare Funktion vorhanden.
Bei unterschiedlichen Formulierungen hat die detaillierte Statusangabe in
`docs/FEATURES.md` Vorrang; offene Befunde aus `docs/playtest/` bleiben sichtbar.

Release-Rahmen laut Auftrag: **Varrowmouth (Kapitel 7) ist der Abschluss des
Early-Access-Inhalts. Sequenz 0 folgt nach dem Early-Access-Start.**
Lokaler und Online-Koop sowie Deutsch und Englisch gehören zum beschriebenen
Spiel; die dokumentierten Einschränkungen gelten weiterhin.

## 1. Welt, Geschichte und Kapitel

- 2D-Pixel-Mystery aus der Vogelperspektive in einer eigenständigen viktorianisch-okkulten Welt mit Nebel und Gaslaternen.
- Sieben Kapitel; keine pauschale Gleichsetzung mit sieben verschiedenen Städten: Kapitel 6 führt zwischen Calderwick und Briarholt zurück.
- Reise-Zwischenszenen, Kapitelrückblicke und Abspann mit Epilog-Tafeln je Ende.
- Weiterreise normalerweise ohne Rückkehr; Heimkehr wird ab Sequenz 3 möglich.
- Hauptgeschichte K1–K7 automatisiert durchspielbar. Das belegt Durchgängigkeit, nicht die Qualität jedes Spielverlaufs.

| Kapitel | Dokumentierter Inhalt | Stand / Grenze |
| --- | --- | --- |
| 1 · Kettlegate | Neun Fälle rund um das Polizeirevier, verschwundener Lampenanzünder, Chor von St. Ebba, gestohlene Stimmen, dreizehnter Gast, Finale gegen Starling; Nebenaufträge, Nachtmarkt, Kopfgelder und Zirkel; Kampftraining mit Holt | Vorhanden; Kapitelende braucht Sequenz 7 |
| 2 · Wexmoor | Moorstadt mit eigenen Akten, Gilde, Zelle und Ausbruch, Nebelherz-Reinigung sowie Bürgen für den Zirkel | Vorhanden; bewusst härter, Kapitelende braucht Sequenz 6 |
| 3 · Dunscar | Bergbau- und Bahnstadt, offene Erkundung ab Ankunft, Rache an Starling, Zirkel, Kopfgeldjäger und Nachtzug-Nebengeschichte | Vorhanden; Endbilder fehlen laut Feature-Liste |
| 4 · Calderwick | „Der Aufstieg“, Terrassen-Stadtplan, Pfadviertel mit Gilden, Bossen und Rivalen, Herzkette | Vorhanden; Splitscreen in den Pfadvierteln |
| 5 · Briarholt | „Die Kur der Gefallenen“, Inhalte für Sequenz 3 bis 2, Enden mit Endbild und Epilog | Vorhanden |
| 6 · Zweiter Aufstieg | Calderwick ↔ Briarholt bis zum Thron, Narbe aus Licht | Vorhanden; Narbe aus Licht ohne eigene Grafik |
| 7 · Varrowmouth | Fünf Akte, Ebbe und Flut mit Kartenveränderungen, drei Tage Frist vor dem letzten Duell, drei Enden (eines geheim) und Abspann; gehört nicht zum Umfang beim Start | Durchspielbar; Wirkung des Endes zu prüfen, Endbilder fehlen und Gegner-/Bossgrafiken sollen überarbeitet werden |

## 2. Ermittlungen und Orientierung

- Hinweise aus der Welt, Gesprächen und Akten; sichtbare Fundstellen und Geistsicht für verborgene Spuren und die Aura um Beyonder. Geistsicht kostet Nerven.
- Quellenprüfung: eine Quelle ergibt eine Vermutung, zwei unabhängige Quellen „sehr wahrscheinlich“. Informationen und Polizei können irren.
- Notizbuch mit Verknüpfungen zu Schlussfolgerungen, Suche und automatischem Verknüpfen ab Kapitel 2.
- Gesicherte Schlussfolgerungen als Grundlage einer guten Fallauflösung.
- Fallakte und Auftragstagebuch mit Filtern und Ziel auf der Karte.
- Polizeiansehen öffnet Akten, Dialogoptionen und Abkürzungen.
- Lexikon mit 42 Spielsystemen; Einträge werden beim ersten Kontakt freigeschaltet.
- Personen-Wegweiser und Ratschläge von Marlowe.
- Geheimschrift-Minispiel in allen Städten; eigene Kartenmarkierungen.

## 3. Pfade, Tränke und Aufstieg

- Zehn Pfade: Laterne, Faden, Maske, Echo, Kessel, Eisen, Schlüssel, Waage, Moor und Uhr.
- Sequenz 9 bis 1: Formeln finden oder kaufen, Zutaten sammeln, am Braukessel brauen und Tränke durch pfadgerechtes Handeln verdauen.
- Rituale für Sequenz 6 und 5; ab Sequenz 6 langsamerer Verdauungsfortschritt je Stufe.
- Sequenz 4 als Halbgott-Aufstieg mit Solo-Ritual, Schwellenwächter und mythischer Gestalt.
- Sequenz 3 bis 1 mit Formeln, Ritualketten und Wächtern; Weltwandel auf Sequenz 2, dem Engel-Aufstieg.
- Eigene Karten- und Kampfblätter für die Gestalt auf Sequenz 3 und 2; Überarbeitung zur besseren Unterscheidbarkeit vorgesehen.
- Nachbarpfade und Pfadwechsel ab Sequenz 4.
- Unruhe, Kontrollverlust, Macken, Beyonder-Rest und korrumpierte Ausrüstung; Kontrollverlust beendet das Spiel nicht.
- Welt-Fähigkeiten über eine einzeln ausblendbare Schnellleiste, mythische Gestalt separat erreichbar.
- Rivale auf dem eigenen Pfad mit einem Bogen in drei Schritten.
- Gebete, Gläubige und Heimkehr ab Sequenz 3.

**Zu prüfen / unvollständig:** Hohe Sequenzen sind spielbar, sollen sich aber
bedeutungsvoller anfühlen; ihre Balance ist bisher überwiegend simuliert und kaum
in echten Spielrunden geprüft. Der Rivale spielt vollständig, hat laut Quelle
jedoch noch kein eigenes Gesicht und keine eigene Kartenfigur. Waage, Moor und
Uhr nutzen auf der Karte Grundgrafiken anderer Pfade. Sequenz 1 nutzt eine
vorhandene Gestalt als Ersatz; eine neue eigene Grafik steht aus.

**Ausstehend:** Sequenz 0 ist bisher Gerücht und Kreideschrift, kein erreichbarer
Aufstieg. Die Geschichte nennt die Hauptzutat (drei Reste von Königen der Engel),
das Ritual fehlt; das macht Sequenz 0 noch nicht spielbar. Der Ausbau folgt laut Auftrag nach dem
Early-Access-Start, ohne hier belegten Termin.

## 4. Kampf und Ausrüstung

- Rundenbasierter Kampf mit Timing beim Angriff sowie Ausweichen und Parieren.
- Angriffe, Fertigkeiten, Gegenstände und Flucht; Konzentration als Fertigkeitsressource und Nerven als Begrenzung.
- Gruppen bis zu drei Gegnern, Flächenfertigkeiten und Aufladeschläge.
- Gegner-Beyonder, lernende Gegner, Eliten und Bosse mit Phasen.
- Zugfolge, Gegnerabsicht und Schadensvorschau als Orientierung.
- Kampfeffekte und Kampfklänge je Pfad.
- Vier Schwierigkeitsgrade: Leicht, Normal, Schwer und Albtraum.
- Nach einer Niederlage verletzt wieder aufwachen.
- Launische Artefakte, Ausrüstungs-Sets mit Wechsel und Vergleich über grüne/rote Kennzeichnung.
- Bestiarium als Wegweiser.

**Zu prüfen / unvollständig:** Spätes Spiel von Calderwick bis Varrowmouth braucht
weitere echte Kampfdaten. Die dokumentierten Simulationen bilden Gestalt und
Artefakte nicht vollständig ab. Calderwicks Kopfgeldziele verwenden noch die
Spielergestalt als Kampfbild. Varrowmouth-Gegner und -Bosse brauchen grafische
Überarbeitung. Diese Bestandsaufnahme verändert keine Spielwerte.

## 5. Alltag, Beziehungen und Nebeninhalte

- Tag/Nacht, Jahreszeiten-Uhr, Wetter mit Kampfwirkung und Nebelnächte.
- Dynamisches Licht, Pfützen und Schnee mit Spuren; Effekte abschaltbar oder sparsamer einstellbar.
- Gezeiten in Varrowmouth verändern die Karten.
- Einwohner mit Tagesabläufen, Gesten, Geplauder und Schirmen im Regen.
- Beziehungen zu Figuren mit feindseliger, neutraler oder freundlicher Haltung; Änderungen durch Gespräche, Aufträge und Geschenke.
- Begleiter-Gespräche am Feuer; Träume mit Vorahnungen, Rückblicken und Visionen.
- Zeitungen als Echo auf die eigenen Taten sowie Post und Briefe.
- Händler, Pfandleiher, Nachtmarkt und Fahrende Auktion.
- Geheime Zirkeltreffen mit Auktionen in allen Städten.
- Eigenes Haus, Lager und Tragkraft.
- Tiergefährten, Nebelseite, Sekten und Feste.
- Nebenaufgaben in jeder Stadt.
- 67 spielinterne Erfolge; keine Aussage über bereits angebundene Steam-Erfolge.

## 6. Allein und zu zweit

### Lokaler Koop – vorhanden

- Allein oder mit zwei Spielern an einem Gerät; Tastatur und Gamepad, alternativ dokumentierte Tasten für Spieler 2.
- Spieler 2 mit eigener Figur, eigenem Pfad, Leben, Nerven, Inventar und Waffe.
- Geld, Ansehen und Fälle gehören Spieler 1; kein versprochener unabhängiger Kampagnenfortschritt für den Gast.
- Im Kampf handeln beide nacheinander und wehren Angriffe gegen sich selbst ab.
- Splitscreen in den Calderwicker Pfadvierteln, keine Behauptung eines durchgängigen Splitscreens.

### Online-Koop – eingebaut, begrenzt erprobt

- Gastgeber öffnet einen Raum, Gast tritt über einen Raumcode als Spieler 2 bei.
- Gast sieht einen Videostrom des Gastgebers und sendet Eingaben zurück; kein unabhängig simulierter zweiter Spielclient.
- Test mit zwei Tabs dokumentiert; über echte, verschiedene Netze bisher kaum geprüft.
- Gastgeber muss das Spiel im Vordergrund lassen; Sprache des Gastes folgt dem Gastgeber.
- Dokumentierter Stream: 480 × 270, ungefähr 80–130 ms Verzögerung im beschriebenen Stand; keine Latenzgarantie für andere Netze.
- Freunde und Einladungen sind gebaut, benötigen aber ein Konto und eingerichtete Serverfunktionen.
- Technische Abhängigkeiten: Supabase Realtime, WebRTC und TURN über Metered.
- Steam Remote Play Together ist lediglich ein Roadmap-Kandidat, keine vorhandene Steam-Funktion.

## 7. Bedienung, Komfort und Zugänglichkeit

- Tastatur, Gamepad einschließlich Menüs und Touchsteuerung am Handy in der Browserfassung.
- Frei belegbare Tasten und Gamepad-Eingaben je Spieler; allein steuert das erste Gamepad Spieler 1.
- Haupt- und Pausenmenü, lebendiger Titelbildschirm, Ladebildschirm und gebündeltes Laden beim Start.
- Kampftraining und Einstiegstipps; Verständlichkeit der ersten Spielzeit noch mit Neulingen zu prüfen.
- Textgröße, Farbhilfen, hoher Kontrast, Lesezeit, gedämpftes Wackeln und Blitzen sowie Klang-Hinweise.
- Kampftempo als Option in den Playtest-Szenarien genannt; Wirksamkeit und Darstellung sollen getestet werden.
- Fotomodus, Kartenmarkierungen, Chronik, Galerie und Statistik.
- Menübasierte Sprachumschaltung zwischen Deutsch und Englisch.

**Grenzen:** Der Titel nutzt laut Feature-Liste noch Schrift statt eines eigenen
Logos. Spielstand-Dateiimport benötigt laut Tester-Anleitung Maus oder Tastatur,
kein Gamepad. Handy- und Browserbedienung belegen weder eine Steam-Deck-Prüfung
noch eine fertige Desktop-Fassung für bestimmte Betriebssysteme.

## 8. Spielstände

- Drei lokale Speicherplätze in der Browserfassung.
- Sichtbares Autospeichern, geprüftes Schreiben und Warnung beim Schließen.
- Sicherungen, darunter vor Bossen und Ritualen sowie nach schweren Kämpfen.
- Export und Import als Datei; laut Feature-Liste Laden alter Stände aus vier Versionen.
- Konto und Cloud-Speicher über Supabase sind gebaut, aber extern abhängig; begrenzter Mailversand im Gratis-Tarif.
- Steam Cloud ist nur Konzept; die vorhandene Browser-Cloud ist keine Steam-Cloud-Anbindung.

**Dokumentierte Prüfpunkte:** Die Fehlerliste nennt das Speichern mitten im
Kampf als ungeklärtes Verhalten: Ressourcen können gespeichert sein, ohne dass
der Kampf fortgesetzt wird. Außerdem sind kleine Änderungen beim Laden einzelner
Zustände aufgeführt. Deshalb keine pauschale Fehlerfreiheit oder unbegrenzte
Spielstandkompatibilität versprechen.

## 9. Sprachen, Grafik, Musik und Klang

- Deutsch als Ausgangssprache und Englisch für das gesamte Spiel; umschaltbar im Titel- und Pausenmenü.
- Die Feature-Liste berichtet von Laufzeitprüfungen ohne sichtbare Übersetzungslücke; die Playtest-Fehlerliste nennt dennoch einen offenen englischen Gildentext. Neuere Texte weiter prüfen, keine absolute Fehlerfreiheit behaupten.
- Pixelgrafik für Figuren, Orte und Gegner; fehlende PNGs können durch prozedurale Darstellung ersetzt sein.
- Bekannte Grafikarbeiten: Sequenz-1-Gestalt, Überarbeitung der Gestalten auf Sequenz 3/2/1, Rivalen-Gesichter und -Figuren, Logo, Endbilder Dunscar/Varrowmouth, Kopfgeldziele Calderwick, Varrowmouth-Gegner sowie Starling-Gestalten und Steam-Grafik.
- Adaptive Musik, eigene Varrowmouth-Stücke und zur Laufzeit synthetisierte Notendaten.
- Orts- und wetterabhängige Stadtklänge, Kampfklänge je Pfad und Untertitel für Warnklänge.

## 10. Dokumentierter Datenumfang

Momentaufnahme aus `docs/FEATURES.md`, kein Versprechen einer bestimmten Spielzeit
oder ausschließlich einzigartiger Inhalte. Die Zahlen werden hier nicht neu aus
dem Code gezählt und können mit späteren Änderungen veralten.

| Bereich | Dokumentierter Bestand |
| --- | ---: |
| Karten | 174 |
| Figuren | 401 |
| Dialoge | 874 |
| Aufträge | 323 |
| Fälle | 24 |
| Begegnungen | 911 |
| Gegenstände | 1.305 |
| Hinweise | 790 |
| Schlussfolgerungen | 196 |
| Enden über alle Inhalte | 64 |
| Zeitungen | 334 |
| Spielinterne Erfolge | 67 |
| Pfade | 10 |
| Sequenzstufen je Pfad, 9 bis 1 | 9 |

## 11. Playtest, Qualitätssicherung und Technik

- Aktuelle Fassung als Browser-Spiel mit Phaser 3 und Vite; Auflösung 480 × 270 mit ganzzahliger Skalierung.
- HTML/CSS-Oberfläche über dem Spielbild; Musik aus Notendaten.
- Automatisierte Tests, Browser-Rauchtest und Durchspiel-Bot für K1–K7; dokumentierte Prüfung bei PRs und auf `main` sowie nächtliche Durchläufe.
- Speichertest mit wiederholtem Speichern und Laden während ganzer Hauptgeschichte-Läufe.
- Playtest-Modus über `?playtest=1`; Notiz-Knopf, Hinweise nach ausgewählten Kämpfen und Export eines gemeinsamen Testpakets, ohne Änderung der Spielwerte.
- Notizkategorien Fehler, Balance, Text und Idee; automatisch angehängter Kontext und kleines Bildschirmfoto. Notizen nach dem Kampf, nicht mitten darin; im Online-Test schreibt sie der Gastgeber.
- Paket mit Notizen, Kampfprotokoll, Statistik und Zusammenfassung; separate Exporte ebenfalls vorhanden.
- Freiwilliger Notiz-Upload mit Konto und eingerichteter Servertabelle; Datei-Export auch ohne Upload.
- Kampfprotokoll läuft unabhängig vom Playtest-Modus; Auswertung im Zusammenhang mit Ausrüstung, Gestalt und Schwierigkeit.
- Tester-Anleitung, Fragebogen, Szenarien je Kapitel und Querschnittstests für Koop, Handy, Gamepad, Speichern, Zugänglichkeit und Englisch.
- Auswertung bündelt wiederkehrende Meldungen, berücksichtigt positive Rückmeldungen und leitet Aufgaben daraus ab.
- Testmodus und Kapitel-Startparameter für Entwicklung und Tests; für eine Steam-Fassung noch zu sperren.

Die [Fehlerliste](../playtest/fehlerliste-absturz-spielstand.md) dokumentiert
bestandene Läufe, aber auch offene mittlere und kleine Befunde. Automatisierte
Durchläufe ersetzen weder echte Koop-Tests über verschiedene Netze noch die
Beurteilung von Einstieg, Aufstieg und Ende durch Spieler.

## 12. Noch ausstehend und redaktionell offen

| Punkt | Einordnung für Steam-Texte |
| --- | --- |
| Varrowmouth, Kapitel 7 | Abschluss des Early-Access-Inhalts laut Auftrag; bereits durchspielbar, Wirkung und Darstellung noch zu prüfen |
| Sequenz 0 | Nach dem Early-Access-Start vorgesehen; aktuell nicht spielbar, kein belegter Update-Termin |
| Später Aufstieg, Kämpfe und Finale | Feinschliff anhand echter Spielrunden und Rückmeldungen |
| Fehlende eigene Grafik | Dokumentierte Lücken und Ersatzdarstellungen offen benennen, keine vollständige grafische Fertigstellung behaupten |
| Online-Koop | Eingebaut, über unterschiedliche Netze weiter zu prüfen |
| Steam-Fassung | Electron-Hülle, Steamworks, Dateispeicherung, Steam-Erfolge und Steam Cloud noch Konzept bzw. offene Umsetzung |
| Steam Remote Play Together | Roadmap-Kandidat, keine Zusage |
| Begriffe der Steam-Fassung | Mögliche Umbenennungen laut Feature-Liste noch offene redaktionelle Frage |
| Early-Access-Dauer und Preisstrategie | In den erlaubten Quellen nicht festgelegt; vor Veröffentlichung entscheiden |
| Veröffentlichungstermin, Systemanforderungen, Plattformfreigaben | Aus den Quellen nicht ableitbar; keine Angaben erfinden |
| Steam-Community-Kanäle | Nicht festgelegt; vorhandenes Playtest-Verfahren als Grundlage beschreiben |

Die Shop- und Early-Access-Entwürfe sind externe Dokumentation. Es entstehen keine
neuen Laufzeittexte und daher keine Einträge im Spielwörterbuch; `src/` bleibt
unverändert. Deutsche und englische Shoptexte stehen in [shop_de.md](shop_de.md)
und [shop_en.md](shop_en.md), beide FAQ-Sprachen in [early_access.md](early_access.md).
