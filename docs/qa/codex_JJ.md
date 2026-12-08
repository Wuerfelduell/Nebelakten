# JJ – Deutsche Textprüfung, Kapitel 1–3

Geprüft wurden die Kettlegater Dialoge und Orte (über die Kartenkennungen ermittelt), die Wexmoor-Daten in `src/data/wexmoor.json` und `k2_*` sowie die Dunscar-Module und `k3_*`-Pakete. In Wexmoor ergab sich keine eindeutige Korrektur innerhalb des Auftrags.

## Änderungen

Die Tabelle nennt pro Schlüssel den bisherigen und den neuen Wortlaut. Gleiche Stellen in mehreren Dateien sind zusammengefasst. Die englischen Werte wurden beim Umstellen der Schlüssel beibehalten.

### `src/i18n/en/dunscar_anschlag.json`

| Deutsche Quelldatei | Alt | Neu |
| --- | --- | --- |
| `src/data/dunscarAnschlag.js` | Gesucht: ein Nachhall in der Rufschlucht, der Abfahrtsignale nachahmt. Seinetwegen sind drei Draisinen in den Abgrund gefahren. | Gesucht: ein Nachhall in der Rufschlucht, der Abfahrtssignale nachahmt. Seinetwegen sind drei Draisinen in den Abgrund gefahren. |
| `src/data/dunscarAnschlag.js` (mit angehängtem Lohn) | Gesucht: ein Nachhall in der Rufschlucht, der Abfahrtsignale nachahmt. Seinetwegen sind drei Draisinen in den Abgrund gefahren. Lohn: {0} Schilling und Signalsilber. | Gesucht: ein Nachhall in der Rufschlucht, der Abfahrtssignale nachahmt. Seinetwegen sind drei Draisinen in den Abgrund gefahren. Lohn: {0} Schilling und Signalsilber. |

### `src/i18n/en/kapitel1_nebenquests.json`

| Deutsche Quelldatei | Alt | Neu |
| --- | --- | --- |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | „Frag erst Emil am Altmarkt, dann sieh dir die zugemauerte Pausecke in der Gießerei an. Ich gehe meine Runde, wenn du weißt, was dort auf mich wartet.“ | „Frag erst Emil am Altmarkt, dann sieh dir die zugemauerte Pausenecke in der Gießerei an. Ich gehe meine Runde, wenn du weißt, was dort auf mich wartet.“ |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: ankunft | Ergebnis: Ankunft |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json`<br>`src/data/packs/kg_nebenquests/dialogues.json` | Ergebnis: anteil | Ergebnis: Anteil |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: anzeige | Ergebnis: Anzeige |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: ausloesen | Ergebnis: auslösen |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: bank | Ergebnis: Bank |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: bericht | Ergebnis: Bericht |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: bezahlt kampf | Ergebnis: bezahlt Kampf |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: farbe | Ergebnis: Farbe |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json`<br>`src/data/packs/kg_nebenquests/dialogues.json` | Ergebnis: lohn frei | Ergebnis: Lohn frei |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json`<br>`src/data/packs/kg_nebenquests/dialogues.json` | Ergebnis: lohn kampf | Ergebnis: Lohn Kampf |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json`<br>`src/data/packs/kg_nebenquests/dialogues.json` | Ergebnis: oeffentlich | Ergebnis: öffentlich |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: original | Ergebnis: Original |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: retusche | Ergebnis: Retusche |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json`<br>`src/data/packs/kg_nebenquests/dialogues.json` | Ergebnis: rueckzahlung | Ergebnis: Rückzahlung |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: schutz | Ergebnis: Schutz |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json`<br>`src/data/packs/kg_nebenquests/dialogues.json` | Ergebnis: vergleich | Ergebnis: Vergleich |
| `src/data/packs/kg_nebenquests/dialog_zusaetze.json` | Ergebnis: wahrheit | Ergebnis: Wahrheit |
| `src/data/packs/kg_nebenquests/quests.json` | Pausecke | Pausenecke |
| `src/data/packs/kg_nebenquests/quests.json` | Untersuche die Pausecke | Untersuche die Pausenecke |
| `src/data/packs/kg_nebenquests/platzierung.json` | Zugemauerte Pausecke | Zugemauerte Pausenecke |

### `src/i18n/en/kapitel3_pruefungen.json`

| Deutsche Quelldatei | Alt | Neu |
| --- | --- | --- |
| `src/data/packs/k3_pruefungen/rituale.json` | Du entlastest die feder, öffnest das tor und lässt paket und ersatzschlüssel am ausgewiesenen platz. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du entlastest die Feder, öffnest das Tor und lässt Paket und Ersatzschlüssel am ausgewiesenen Platz. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du hältst den leeren steg, setzt beide keile und löst die hand erst nach der lastprobe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du hältst den leeren Steg, setzt beide Keile und löst die Hand erst nach der Lastprobe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du hörst die aufnahme ganz an und lässt ihre pause unbesetzt. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du hörst die Aufnahme ganz an und lässt ihre Pause unbesetzt. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du sicherst fundtiefe und namensrest getrennt und lässt die fehlenden buchstaben offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du sicherst Fundtiefe und Namensrest getrennt und lässt die fehlenden Buchstaben offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du spielst ihren widerspruch und legst danach mantel und fremde stimme ab. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du spielst ihren Widerspruch und legst danach Mantel und fremde Stimme ab. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du stellst die voreilende uhr nach und erhältst die pause des wartenden. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du stellst die voreilende Uhr nach und erhältst die Pause des Wartenden. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du stellst lampe und widersprechende prüftafel zusammen öffentlich aus. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du stellst Lampe und widersprechende Prüftafel zusammen öffentlich aus. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du streichst doppelzahlung und prüferprämie und quittierst die rückgabe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du streichst Doppelzahlung und Prüferprämie und quittierst die Rückgabe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du trennst die charge, sichere den rest und bewahrst eine beschriftete probe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du trennst die Charge, sicherst den Rest und bewahrst eine beschriftete Probe. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/rituale.json` | Du verbindest die zeiten und lässt die frage nach dem öffner ausdrücklich offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. | Du verbindest die Zeiten und lässt die Frage nach dem Öffner ausdrücklich offen. Du wiederholst die geprüfte Handlung bewusst mit dem gebrauten Trank. Die Antwort entsteht aus deiner Handlung, nicht aus einer fremden Stimme. |
| `src/data/packs/k3_pruefungen/dialogues.json` | Ich bereite die letzte Probe von Schluessel vor. | Ich bereite die letzte Probe von Schlüssel vor. |
| `src/data/packs/k3_pruefungen/platzierung.json` | Letzte Probe: Schluessel | Letzte Probe: Schlüssel |
| `src/data/packs/k3_pruefungen/dialogues.json` | Über den Pfad Schluessel. | Über den Pfad Schlüssel. |

### `src/i18n/en/kapitel3_stimmen.json`

| Deutsche Quelldatei | Alt | Neu |
| --- | --- | --- |
| `src/data/dunscarOrtskundige.js` | „Hier wohnen die, die noch Schicht haben. Oben an der Nordseite der Teesaal „Zur letzten Schicht“, da gibt Mabel Tee gegen die Unruhe. In der Mitte reden die Leute, Nordost meistens, wenn sie nicht gerade arbeiten.“ | „Hier wohnen die, die noch Schicht haben. Oben an der Nordseite der Teesaal ‚Zur letzten Schicht‘, da gibt Mabel Tee gegen die Unruhe. In der Mitte reden die Leute, Nordost meistens, wenn sie nicht gerade arbeiten.“ |

## Inhaltlich unklare Stellen

- **Wegbeschreibung im Arbeiterviertel.** In `src/data/dunscarOrtskundige.js` verortet die Auskunft die Gespräche „in der Mitte“ und dann „Nordost meistens“. Aus dem Satz geht nicht hervor, ob zwei Treffpunkte gemeint sind. Geändert wurden allein die Anführungszeichen um den Teesaal.
- **Ergebnisbeschriftungen in Kettlegate.** In `src/data/packs/kg_nebenquests/dialog_zusaetze.json` stehen verkürzte Optionen wie „Ergebnis: Lohn frei“ und „Ergebnis: bezahlt Kampf“. Welche Handlung die Auswahl bezeichnet, bleibt beim Lesen offen. Die Korrekturen beschränken sich auf die Schreibweise.
- **Prüfungsportionen in Dunscar.** Die zehn Beschreibungen in `src/data/packs/k3_handel/items.json` verwenden kleingeschriebene Pfadnamen, darunter „schluessel-Prüfung“. Die deutschen Daten nennen 6 Wurfschaden, 14 Leben oder 18 Nerven. Die vorhandenen englischen Einträge in `src/i18n/en/kapitel3_handel.json` nennen für dieselben Gegenstände 40, 60 oder 70. Für die aktuellen deutschen Sätze fehlt dort die zahlengetreue Entsprechung. Spielwerte, Beschreibungen und Übersetzungen dieser Portionen sind zur fachlichen Klärung unverändert geblieben.

## Geprüfte Grenzfälle

- **Sie-Anrede.** „Wecken Sie mich am Tor“ auf Enoch Bells altem Fahrschein (`src/data/packs/kg_nebenquests/platzierung.json`) richtet sich an den damaligen Leser des Fahrscheins.
- **Wortwiederholung.** In „Dann schiebt sie sie zurück ins Spiel“ (`src/data/packs/kg_nebenquests/dialogues.json`) stehen die beiden Pronomen für Orsolya und die Karte. „Pause Pause“ (`src/data/packs/k3_ruf/klang_zuordnung.json`) bezeichnet zwei Pausen in einem Rufmuster.
