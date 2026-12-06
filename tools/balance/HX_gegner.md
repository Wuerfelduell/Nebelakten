# Gegnerdruck und wirksame Deckung

Reproduktion am Repo-Stamm mit `node tools/balance/HX_gegner.mjs`. Ausgabe auf stdout, mit `--schreiben` in diese Datei. Die erste Messung zählt Schaden pro gegnerischer Runde einschließlich Kniffen. Die zweite misst in ausgespielten Kämpfen, wie viel Heilung und tatsächlich verbrauchter Schild den verbleibenden Schaden auffangen.

## Schaden einer ganzen Runde

Normale Schwierigkeit, solo, Eisen auf der jeweiligen Kapitelsequenz, keine Parade, kein Ausweichen, kein Schild. Der LP-Zähler erfasst den gesamten Schaden vor persönlicher Schadensminderung und auch über einen K. o. hinaus. Der Aufladeschlag behält die Begrenzung anhand der echten Höchst-LP dieses Builds. Je Gegner acht Seeds und bis zu zwölf Runden. Ab Runde sieben stehen die Gegner im Prüfstand auf 35 % LP, damit auch Lagewechsel und Rage vorkommen. Separat geladene Folgebegegnungen haben eigene Zeilen. Feste Begleiter schlagen mit, zugefallene Reisegruppen fehlen. Die Stichprobenspitze ist das höchste beobachtete Rundentotal. Bei Rampen kann ein längerer Kampf darüber hinausgehen.

Die Angriffsreihe und Kniffe laufen über `src/core/CombatGegner.js:90` und `:186`, Nachsetzen/Rhythmus über `:254`, Aufladen über `:135` und `:159`, Schadensgrenze und Schild über `:342`, Blutung über `src/core/CombatRunde.js:58`. Harte Muster verändern Ringtempo und Zeit zum Reagieren. Sie sind in den Kampffolgen aktiv. Aus den Timingkurven allein folgt keine menschliche Fehlerrate. Rang, Gebiet, Schwierigkeitsgrad, Rage, Weltwandel und Runde wirken über `src/core/CombatGruppe.js:25`, `src/core/Combat.js:314` und `src/core/Schwierigkeit.js:12`. Werte aus dem Messdurchlauf in `tools/balance/HX_gegner.mjs:62`.

Die Gebietsliste umfasst Boss-, Mittelboss- und Elite-IDs aus den Basiskarten (Streifgegner, Kampfpunkte und Zonen), ergänzt um folgende Kapitelkämpfe und ihre direkt verknüpften Siegfolgekämpfe. Datenmodell und Orte stehen in `tests/helpers.js:27`, `src/world/Roamers.js:56`, `tools/durchspiel/bot.mjs:20` und der Zusammenstellung `tools/balance/HX_gegner.mjs:8`. Rückkehr-Rachekämpfe in früheren Städten gehören zur späteren Heimkehr und sind ausgeschlossen (`src/core/Heimkehr.js:15`, `src/data/heimkehr.js:322`). Dialog-, Ritual- und zufällig erzeugte Sondergegner außerhalb dieser Auswahl sind nicht Teil des Gebietsmittels. Kapitel 6 verwendet die Karte des zweiten Aufstiegs. Kapitel 7 verwendet die Karten von Varrowmouth. Das interne numerische chapter-Feld unterscheidet diese beiden Spielabschnitte nicht zuverlässig (`src/data/zweiterAufstieg.js:161`, `src/data/varrowmouth.js:138`, `src/data/varrowmouthFinale.js:351`).

| Kapitel | Sequenz | Referenz-LP | Rang | Begegnungen | Ø Schaden/Runde¹ | Spitze einschließlich Blutung | Begegnung der Spitze |
|---|---:|---:|---|---:|---:|---:|---|
| K1 | 7 | 82 | Elite | 28 | 23,4 | 108 | `bn_schwester_glas` |
| K1 | 7 | 82 | Boss/Mittelboss | 9 | 26,5 | 100 | `dreizehnter_gast` |
| K2 | 5 | 137 | Elite | 24 | 54,3 | 182 | `bn_der_wurm_mit_namen` |
| K2 | 5 | 137 | Boss/Mittelboss | 10 | 64,7 | 225 | `wx_brandt_meister` |
| K3 | 4 | 274 | Elite | 37 | 104,2 | 446 | `nba_glutnest_elite` |
| K3 | 4 | 274 | Boss/Mittelboss | 20 | 124,8 | 714 | `ds_starling` |
| K4 | 3 | 300 | Elite | 139 | 162,0 | 387 | `bn_die_linke_stempelhand` |
| K4 | 3 | 300 | Boss/Mittelboss | 51 | 266,2 | 874 | `o3_echo_vize` |
| K5 | 3 | 300 | Elite | 13 | 233,3 | 618 | `bn_die_motte_im_sonntagsglas` |
| K5 | 3 | 300 | Boss/Mittelboss | 13 | 241,4 | 804 | `kgj_bh_lerch` |
| K6 | 2 | 381 | Elite | 11 | 257,3 | 480 | `hs2_heiliger_echo` |
| K6 | 2 | 381 | Boss/Mittelboss | 6 | 515,5 | 1470 | `hs2_starling` |
| K7 | 2 | 381 | Elite | 14 | 382,4 | 1044 | `bn_der_salzmann_im_oelzeug` |
| K7 | 2 | 381 | Boss/Mittelboss | 4 | 634,7 | 1656 | `pegelherrin_register` |

¹ Jede unterschiedliche Begegnungs-ID zählt gleich. Das ist der Mittelwert des Angebots dieser Karten. Die Häufigkeit auf einer konkreten Route kann davon abweichen. Die zweiten Begegnungen mit Starling in K1 und K3 stehen gesondert in den Einzelwerten. In K1 setzen Sieg und Niederlage beide `starling_beaten` (`src/data/encounters.json:1651`, `:1669`). In K3 führt auch die Niederlage zum Sturz und zum Kapitelabschluss (`src/data/starlingBogen.js:142`, `src/data/aufstieg.js:19`, `:32`). Ihr hoher Druck würde die Rangmittel für die übrigen Bosse verzerren. In der Deckungsmatrix umfassen `starling_fight` und `ds_starling` ohne weiteren Zusatz jeweils beide Begegnungen.

## Deckung gegen Elite und Boss je Kapitel

Jede Zelle enthält zwei Prozentanteile am selben Nenner. Links stehen wirksame Fertigkeits-/Reliktheilung und in verbrauchte LP umgerechneter Schild. Rechts steht der zusätzliche Beitrag aus bis zu zwei Tonika über die ganze Kette. Der Nenner enthält den Schaden aller durchgelassenen Ringe und Blutungen nach der persönlichen Schadensminderung, vor Schild und Heilung, einschließlich tödlichem Überhang. Voll parierte oder ausgewichene Treffer kosten keine LP und zählen damit auch nicht zum Nenner. ∅ bedeutet, dass in den drei Läufen kein Schaden anfiel. Beide Anteile sind einzeln auf ganze Prozent gerundet. Eine Deckung von 100 % über einen kurzen Sieg sagt nichts über eine endlose Verteidigung aus.

Solo, drei Startwerte (1–3), geübte Abwehr und Angriffstakte nach `tests/helpers.js:150` und `:155`. Gleiche erreichbare Ausrüstung je Kapitel, Richterhammer und Spiegel, normale Schwierigkeit, 60 % Verdauung und aktive Gestalt ab Sequenz 4. Moor trägt ab Sequenz 4 sein aus fünf Gegenständen gebildetes Relikt. Ab Sequenz 2 wirkt ein Weltwandel. Die vollständigen IDs und die Ausrüstungsschritte stehen in `tools/balance/hu-szenarien.mjs:11`, `:19`, `:30` und `:47`. Aktive Passive und Reife stammen aus `src/core/Pathways.js:437`, der Weltwandel aus `src/core/SeqHoch.js:195`. Die Narbe wirkt im Himmel (`src/core/Narbe.js:13`). Optionale temporäre Talentbuffs sind aus. Ismay wird ohne Romanze und ohne das zugehörige kampflose Ende gemessen (`src/data/varrowmouthFinale.js:361` und `:362`). Die Kapitelgrenzen stehen in `tools/durchspiel/bot.mjs:387`.

Die Figur wirkt bezahlbare Heil-/Schildzüge nach dem höchsten unmittelbar nutzbaren LP-Wert je vorzustreckendem AP. Die Wahl verwendet für Entzug den guten Treffer und verrechnet keine später zurückgewonnenen AP. Der ausgeführte Zug verbucht die tatsächlichen Rückgaben und Treffer. Der einzelne Rettungs-LP des Torf-Retters wird direkt gesetzt und fließt nicht in den Heilzähler ein (`src/core/CombatGruppe.js:238`). Danach nutzt sie bei unter 45 % LP höchstens ein Tonikum und beendet den Zug mit dem gewöhnlichen Angriff. Das Modell bildet einen defensiven Spielstil ab. Es maximiert weder Schaden noch Kontrollzüge. Hinterhalt, bleibender Schild, Gewöhnung, echte Kostengrenzen, Riposte, normales Kampfende und Folgephasen bleiben aktiv. Heilung zwischen Storyphasen wird nicht der Fertigkeit gutgeschrieben. Obergrenze 60 Runden je Phase. Die Anteile sind über alle Ringe der drei Versuche gepoolt, einschließlich Niederlagen. Jeder Tabellenwert entsteht in `tools/balance/HX_gegner.mjs:117` und `tools/balance/HX_gegner.mjs:196`.

| Kapitel | Gegner | Laterne | Faden | Maske | Echo | Kessel | Eisen | Schlüssel | Waage | Moor | Uhr |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| K1 | `starling_fight` nur Phase 1 | 0 + 0 | 0 + 0 | 81 + 0 | 100 + 0 | 100 + 0 | 100 + 0 | 0 + 0 | 65 + 0 | 100 + 0 | 0 + 0 |
| K1 | `bn_schwester_glas` | 0 + 24 | 0 + 15 | 48 + 14 | 66 + 0 | 97 + 0 | 97 + 0 | 0 + 56 | 36 + 18 | 90 + 0 | 0 + 56 |
| K1 | `miss_wren` | 0 + 38 | 0 + 40 | 65 + 0 | 89 + 0 | 98 + 0 | 91 + 0 | 0 + 39 | 46 + 0 | 82 + 0 | 0 + 39 |
| K1 | `starling_fight` | 0 + 0 | 0 + 0 | 5 + 0 | 4 + 0 | 4 + 0 | 7 + 0 | 0 + 0 | 4 + 0 | 5 + 0 | 0 + 0 |
| K2 | `bn_der_wurm_mit_namen` | 47 + 25 | 0 + 19 | 52 + 11 | 66 + 12 | 95 + 0 | 100 + 0 | 0 + 19 | 34 + 22 | 95 + 0 | 0 + 19 |
| K2 | `leuchtfeuer` | 77 + 0 | 0 + 34 | 77 + 0 | 85 + 0 | 89 + 0 | 100 + 0 | 0 + 9 | 60 + 0 | 91 + 0 | 0 + 9 |
| K3 | `ds_starling` nur Phase 1 | 51 + 0 | 0 + 22 | 58 + 0 | 100 + 0 | 96 + 0 | 100 + 0 | 0 + 22 | 37 + 10 | 100 + 0 | 0 + 22 |
| K3 | `bn_der_zweite_vorhauer` | 56 + 0 | 0 + 32 | 63 + 0 | 93 + 0 | 98 + 0 | 100 + 0 | 0 + 27 | 41 + 0 | 100 + 0 | 0 + 27 |
| K3 | `ds_starling` | 26 + 9 | 0 + 17 | 28 + 11 | 66 + 1 | 56 + 10 | 64 + 5 | 0 + 13 | 21 + 10 | 61 + 3 | 0 + 13 |
| K4 | `bn_die_linke_stempelhand` | 59 + 0 | 0 + 25 | 72 + 0 | 100 + 0 | 90 + 0 | 100 + 0 | 0 + 19 | 47 + 0 | 100 + 0 | 0 + 19 |
| K4 | `k4s_wetherby` | 46 + 0 | 0 + 25 | 42 + 4 | 93 + 0 | 84 + 0 | 98 + 0 | 0 + 25 | 43 + 0 | 100 + 0 | 0 + 25 |
| K5 | `bn_die_motte_im_sonntagsglas` | 34 + 0 | 0 + 17 | 31 + 15 | 93 + 0 | 74 + 0 | 96 + 0 | 0 + 15 | 28 + 12 | 100 + 0 | 0 + 15 |
| K5 | `k5s_sammler` | 43 + 0 | 0 + 24 | 41 + 8 | 100 + 0 | 89 + 0 | 94 + 0 | 0 + 24 | 39 + 0 | 100 + 0 | 0 + 24 |
| K6 | `hs2_halbgott_echo` | 55 + 0 | 0 + 0 | 76 + 0 | 89 + 0 | 95 + 0 | 100 + 0 | 0 + 0 | 87 + 0 | 100 + 0 | 0 + 0 |
| K6 | `hs2_starling` | 25 + 17 | 0 + 16 | 36 + 11 | 95 + 0 | 70 + 8 | 85 + 0 | 0 + 15 | 88 + 0 | 100 + 0 | 0 + 15 |
| K7 | `bn_die_witwe_auf_stelzen` | 26 + 4 | 0 + 16 | 27 + 12 | 100 + 0 | 66 + 12 | 77 + 0 | 0 + 14 | 24 + 11 | 100 + 0 | 0 + 14 |
| K7 | `ismay_koenigin` | 27 + 13 | 0 + 16 | 34 + 12 | 100 + 0 | 69 + 13 | 85 + 0 | 0 + 14 | 88 + 5 | 97 + 0 | 0 + 14 |

### Gegenprobe ohne aktive Abwehr

Gleiche Ausrüstung, Entscheidungen, Startwerte und zwei Tonika wie oben, jetzt verfehlt die Figur jeden manuellen Abwehrring. Die ausbleibenden Paraden liefern auch keine Konzentration und keine Konter. Für K1 endet diese Gegenprobe nach dem ersten entscheidbaren Starling-Kampf. Zellen wieder in Prozent, links wirksamer Eigenbeitrag, rechts zusätzliche Tonika. Berechnung mit derselben Funktion `tools/balance/HX_gegner.mjs:117`.

| Kapitel | Boss | Laterne | Faden | Maske | Echo | Kessel | Eisen | Schlüssel | Waage | Moor | Uhr |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| K1 | `starling_fight` | 0 + 54 | 0 + 0 | 29 + 41 | 54 + 27 | 70 + 0 | 46 + 0 | 0 + 54 | 20 + 50 | 88 + 0 | 0 + 54 |
| K2 | `leuchtfeuer` | 21 + 29 | 0 + 8 | 21 + 24 | 28 + 21 | 44 + 16 | 38 + 10 | 0 + 20 | 14 + 24 | 44 + 3 | 0 + 20 |
| K3 | `ds_starling` | 13 + 16 | 0 + 0 | 18 + 9 | 38 + 6 | 26 + 25 | 28 + 10 | 0 + 0 | 12 + 14 | 52 + 6 | 0 + 0 |
| K4 | `k4s_wetherby` | 13 + 8 | 0 + 19 | 19 + 8 | 52 + 4 | 28 + 25 | 29 + 7 | 0 + 18 | 13 + 13 | 90 + 0 | 0 + 18 |
| K5 | `k5s_sammler` | 13 + 10 | 0 + 19 | 20 + 5 | 51 + 7 | 29 + 22 | 28 + 8 | 0 + 18 | 14 + 10 | 89 + 0 | 0 + 18 |
| K6 | `hs2_starling` | 10 + 9 | 0 + 16 | 16 + 10 | 72 + 3 | 23 + 14 | 25 + 9 | 0 + 10 | 11 + 11 | 83 + 0 | 0 + 10 |
| K7 | `ismay_koenigin` | 11 + 13 | 0 + 16 | 15 + 12 | 71 + 4 | 23 + 23 | 23 + 9 | 0 + 8 | 11 + 13 | 83 + 0 | 0 + 8 |

### Gegenprobe mit späteren Heilmitteln und Kleidung

Gleiche drei Seeds, dieselbe geübte Abwehr, Auswahlregel und Schwelle bei 45 % LP. K1 zeigt Starling in der ersten Phase. Pro Kampf oder Phasenkette stehen weiterhin höchstens zwei Heilmittel zur Verfügung. In K1 sind das Tonika (25 Basis-LP), in K2 Kalkverbände (50), in K3/4 Kalkmilch-Elixiere (260), in K5/6 Pfirsichsud (260), in K7 Reeder-Tinkturen (420). Für K4 und K6 ist der Vorrat aus der vorigen Stadt mitgebracht. In K7 steht die Apothekerin an der Oberstraße, ihr Laden lässt sich vor dem Duell besuchen. Belegt in `src/data/items.json:33`, `src/data/dunscarAusbau.js:17`, `:21`, `:59`, `src/data/preisAbgleich.js:38`, `:48`, `:53`, `src/data/varrowmouth.js:80`, `:93`, `:99`, `:327`, `src/data/varrowmouthFinale.js:341`.

K1/2 behalten Ledermantel und Helm. K3/4 tragen Nebelpanzer und Stollenhelm aus Dunscar. K5–7 tragen den Calderwicker Aschemantel und Fallhut. Die Ausrüstung ist ein möglicher Einkauf vor dem jeweiligen Kampf. Zugänge und Werte stehen in `src/data/dunscarZirkel.js:97`, `:103`, `:187`, `:216`, `src/data/calderwickZirkel.js:40`, `:46`, `:128` und `:129`. Beide Prozentanteile wie oben. Beide Eingaben ändern sich gemeinsam, daher lässt sich aus dieser Tabelle allein kein isolierter Trank- oder Rüstungseffekt errechnen.

| Kapitel | Boss | Laterne | Faden | Maske | Echo | Kessel | Eisen | Schlüssel | Waage | Moor | Uhr |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| K1 | `starling_fight` | 0 + 0 | 0 + 0 | 81 + 0 | 100 + 0 | 100 + 0 | 100 + 0 | 0 + 0 | 65 + 0 | 100 + 0 | 0 + 0 |
| K2 | `leuchtfeuer` | 77 + 0 | 0 + 66 | 77 + 0 | 85 + 0 | 89 + 0 | 100 + 0 | 0 + 36 | 60 + 0 | 91 + 0 | 0 + 36 |
| K3 | `ds_starling` | 25 + 35 | 0 + 54 | 25 + 39 | 63 + 10 | 49 + 23 | 48 + 25 | 0 + 54 | 19 + 40 | 58 + 22 | 0 + 54 |
| K4 | `k4s_wetherby` | 65 + 0 | 0 + 69 | 61 + 0 | 100 + 0 | 87 + 0 | 100 + 0 | 0 + 68 | 57 + 0 | 100 + 0 | 0 + 68 |
| K5 | `k5s_sammler` | 100 + 0 | 0 + 0 | 100 + 0 | 100 + 0 | 100 + 0 | 100 + 0 | 0 + 0 | 100 + 0 | 100 + 0 | 0 + 0 |
| K6 | `hs2_starling` | 79 + 0 | 0 + 0 | 94 + 0 | 100 + 0 | 91 + 0 | 100 + 0 | 0 + 39 | 100 + 0 | 100 + 0 | 0 + 39 |
| K7 | `ismay_koenigin` | 87 + 0 | 0 + 76 | 93 + 0 | 100 + 0 | 93 + 0 | 100 + 0 | 0 + 49 | 98 + 0 | 100 + 0 | 0 + 49 |

## Weltwandel am Übergang in die zweite Angriffsreihe

Erster Ring der jeweiligen Phase, Normal, solo, über 40 % Gegner-LP und vor Schild. In der ersten Reihe skaliert der Konstruktor die Angriffsdaten mit dem Weltwandel. Bei 49 % lädt der echte Übergang die zweite Reihe. Die beiden Spalten vergleichen null und einen Weltwandel bei sonst identischem Build. Für die spätere Spielstufe dient null ausschließlich als Kontrollbedingung. Quelle der Paarmessung ist `tools/balance/HX_gegner.mjs:220`, Quellen der Faktoren sind `src/core/CombatGruppe.js:16`, `src/core/CombatGegner.js:79`, `src/core/SeqHoch.js:195`, `src/data/seqHoch.js:59`.

| Kapitel | Boss | Reihe | Angriff | 0 Wandel | 1 Wandel |
|---|---|---:|---|---:|---:|
| K6 | `hs2_starling` | 1 | Brennglas des Alten | 200 | 240 |
| K6 | `hs2_starling` | 2 | Zwölf Namen | 111 | 111 |
| K7 | `ismay_koenigin` | 1 | Gezeitenkrone | 168 | 202 |
| K7 | `ismay_koenigin` | 2 | Die Sturmflut von damals | 238 | 238 |

## Bleibt Deckung ohne Angriff dauerhaft bezahlbar?

Dieser Gegenversuch verwendet Eisen auf Sequenz 3. Aschemantel und Fallhut stammen aus Calderwick, die rückwärts laufende Sanduhr aus Dunscar, der Kreidezirkel vom Treffen und die Atemperle aus Wexmoor. Im Kampf wirkt die Figur in jeder Runde Eiserne Haut, beendet den Zug und lässt alle Ringe durch. Sie führt keine Angriffe aus und verbraucht keine Gegenstände. Quellen für Fertigkeit, Ausrüstung, Herkunft und Bedienung sind `src/data/pathways.json:1108`, `:1748`, `:3476`, `src/data/dunscarZirkel.js:53`, `src/data/calderwickZirkel.js:40`, `:46`, `src/data/treffen.json:473` und `src/ui/UiKampf.js:343`. Die reine Weltzeit pausiert im Solo-Kampf (`src/world/WorldSceneAktion.js:439`, `src/world/WorldScene.js:357`).

| Gegner | Start-LP | Schild/Runde | AP Kosten/Zuwachs | Nerven Kosten/Zuwachs¹ | Größter gewöhnlicher Angriff² | Runden | Niedrigste LP |
|---|---:|---:|---|---|---:|---:|---:|
| `cwx_cw_setzergasse_waechter` | 940 | 188 | 2 / 2 | 4 / 5 | 144 | 100 | 940 |
| `k4s_wetherby` | 940 | 188 | 2 / 2 | 4 / 5 | 322 | 754 | 0 |
| `k5s_sammler` | 940 | 188 | 2 / 2 | 4 / 5 | 350 | 186 | 0 |

¹ Weitere Nervenverluste einzelner gegnerischer Treffer können beim Durchschlagen auftreten. ² Alle Ringe einschließlich eines möglichen Nachsetzens, bei vollen gegnerischen LP. Für die beiden Bosse kommt noch Aufladen infrage. In der Setzergasse gilt die Obergrenze für jede Runde. Ein einzelner Elitegegner ohne Aufladen, Rampe oder Selbstverletzung bleibt durch die rein defensive Aktion auf vollen LP. Jede Runde passen seine Ringe vollständig in einen neu gewirkten Schild, beide Ressourcen regenerieren mindestens ihre Kosten. Dadurch lässt sich der Zustand beliebig oft wiederholen. Wetherby und der Sammler können den Schild mit demselben Build durchschlagen. Quelle der drei Zeilen (Seed 1) und der geprüften Bedingungen ist `tools/balance/HX_gegner_stand.mjs:5`, Gegnerdaten in `src/data/calderwickErkunden.js:69`, `src/data/calderwickStory.js:50` und `src/data/briarholtStory.js:22`.

## Einzelwerte des Druckprüfstands

Ø und Spitze in Schadenspunkten pro Runde, A-Spitze als höchstes Rundentotal mit einem tatsächlich ausgelösten Aufladeschlag. Ein Strich bedeutet, dass unter den Seeds kein Aufladeschlag einschlug. Die Musterspalte beschreibt die Angriffe der beobachteten Spitzenrunde. Blutung kann einen Restbetrag beisteuern. Alle Zahlen stammen aus derselben oben beschriebenen Messung.

| Kapitel | Gegner-ID | Ø | Spitze | A-Spitze | Muster der Spitze |
|---|---|---:|---:|---:|---|
| K1 | `bn_der_leise_waechter` | 36,9 | 60 | – | Zögern ... Schlag ×2 |
| K1 | `bn_der_zehnte_rattenkoenig` | 40,7 | 78 | – | Pestgesang ... ×2 |
| K1 | `bn_holts_schatten` | 29,4 | 52 | – | Dein eigenes Gesicht ×2 |
| K1 | `bn_schwester_glas` | 51,7 | 108 | – | Sturzflug ... ×2 |
| K1 | `dreizehnter_gast` | 30,0 | 100 | 100 | Aufladeschlag: Zwölf Schatten ×4 |
| K1 | `fadenspinne_elite` | 20,3 | 42 | – | Durchbohren ×2 |
| K1 | `falschgeldpraeger_elite` | 16,4 | 36 | – | Panikschlag ×2 |
| K1 | `glaskraehe_elite` | 30,3 | 60 | – | Sturzflug ... ×2 |
| K1 | `glockenhund_elite` | 17,0 | 40 | – | Sprung ×2 |
| K1 | `hustender_elite` | 28,0 | 54 | – | Ausbruch ×2 |
| K1 | `irrlicht_elite` | 20,4 | 36 | – | Locken ... Brennen ×2 |
| K1 | `kanalschmuggler_elite` | 17,6 | 36 | – | Kistenwurf ×2 |
| K1 | `kerzenfresser_elite` | 27,3 | 48 | – | Erlöschen ... ×2 |
| K1 | `knochenwurm_elite` | 22,4 | 48 | – | Aus dem Boden ... ×2 |
| K1 | `kraterbrut_elite` | 30,9 | 64 | – | Zerreißen ... ×2 |
| K1 | `laternendieb_elite` | 14,0 | 34 | – | Gaslicht zerschlagen ×2 |
| K1 | `miriam` | 22,2 | 90 | 90 | Aufladeschlag: Der erste Schlag ×2 |
| K1 | `miss_wren` | 34,2 | 90 | 90 | Fadenhieb ×5 |
| K1 | `moorkoenigin` | 26,7 | 72 | 72 | Aufladeschlag: Ruf des Moors ×4 |
| K1 | `moorleiche_elite` | 17,3 | 40 | – | Moorwürgen ×2 |
| K1 | `nachtkraemer_elite` | 10,7 | 30 | – | Ganze Kiste ×2 |
| K1 | `nba_kraehennest_ziel` | 30,3 | 60 | – | Sturzflug ... ×2 |
| K1 | `nba_lockfeuer_ziel` | 20,4 | 36 | – | Locken ... Brennen ×2 |
| K1 | `nebelaal_elite` | 13,4 | 36 | – | Saugender Biss ×2 |
| K1 | `ossuarwaechter` | 27,8 | 54 | 54 | Aufladeschlag: Totenglocke ×3 |
| K1 | `papierkraehe_elite` | 12,8 | 34 | – | Sturzflug ×2 |
| K1 | `pestratte_elite` | 23,7 | 52 | – | Seuchenbiss ×2 |
| K1 | `rattenkoenig` | 30,5 | 62 | 62 | Aufladeschlag: Kronenbiss ×2 |
| K1 | `russgeist_elite` | 17,6 | 40 | – | Glutstoß ×2 |
| K1 | `schaedelschwarm_elite` | 23,7 | 42 | – | Lawine ×2 |
| K1 | `schlammegel_elite` | 16,1 | 36 | – | Verschlingen ×2 |
| K1 | `schmugglerkoenigin` | 16,0 | 35 | – | Kistentritt ×5 |
| K1 | `schnabelmaske_elite` | 23,7 | 48 | – | Diagnose ... ×2 |
| K1 | `splitterling_elite` | 29,7 | 60 | – | Bersten ... ×2 |
| K1 | `starling_fight` | 18,0 | 60 | – | Fallender Stern ×2 |
| K1 | `starling_stern` | 1900,5 | 4032 | – | Sternregen ×6 |
| K1 | `sternhirsch` | 32,8 | 90 | 90 | Aufladeschlag: Lichtsturm ... ×2 |
| K1 | `wachsmann_elite` | 12,4 | 40 | – | Dochtflamme ×2 |
| K2 | `bn_der_wurm_mit_namen` | 78,9 | 182 | – | Stollenbruch ×2 |
| K2 | `bn_die_alte_torfleiche` | 61,3 | 132 | – | Stollendruck ×2 |
| K2 | `bn_grubenlicht_mutter` | 68,2 | 146 | – | Weißbrand ×2 |
| K2 | `bn_schlickhund_koenig` | 56,0 | 132 | – | Schlicksturz ×2 |
| K2 | `bojenglocke_elite` | 46,8 | 96 | – | Diagnose ... ×2 |
| K2 | `buergermeister` | 56,0 | 135 | 135 | Aufladeschlag: Ratsglocke ×5 |
| K2 | `glasmoewe_elite` | 56,2 | 118 | – | Sturzflug ... ×2 |
| K2 | `glockenmutter` | 56,0 | 135 | 135 | Aufladeschlag: Rattenflut ×5 |
| K2 | `grubenlicht_elite` | 50,2 | 104 | – | Weißbrand ×2 |
| K2 | `kellerkrebs_elite` | 46,8 | 96 | – | Eingraben ... ×2 |
| K2 | `leuchtfeuer` | 70,3 | 205 | 205 | Aufladeschlag: Sternenregen ×5 |
| K2 | `lichtbrut_elite` | 57,8 | 122 | – | Zerreißen ... ×2 |
| K2 | `linsensplitter_elite` | 59,5 | 118 | – | Bersten ... ×2 |
| K2 | `moorbraut` | 57,2 | 140 | 135 | Zweihundert Winter ×2 |
| K2 | `namenlose` | 49,8 | 108 | 108 | Aufladeschlag: Wurzelgriff ×3 |
| K2 | `namensmade_elite` | 46,8 | 96 | – | Namen fressen ... ×2 |
| K2 | `nba_salzkiste_ziel` | 66,8 | 132 | – | Ausbruch ×2 |
| K2 | `nba_schreiber_ziel` | 66,9 | 122 | – | Locken ... Brennen ×2 |
| K2 | `nebelfischer_elite` | 47,0 | 100 | – | Seuchenbiss ×2 |
| K2 | `pfahlbohrer_elite` | 47,0 | 100 | – | Holzfraß ×2 |
| K2 | `ratsherr_elite` | 55,6 | 104 | – | Siegelschlag ×2 |
| K2 | `reetmann_elite` | 44,5 | 100 | – | Verschlingen ×2 |
| K2 | `salzgeist_elite` | 55,6 | 104 | – | Ausbruch ×2 |
| K2 | `schlickaal_elite` | 46,8 | 96 | – | Diagnose ... ×2 |
| K2 | `schlickhund_elite` | 43,5 | 100 | – | Schlicksturz ×2 |
| K2 | `torfgaenger_elite` | 46,6 | 104 | – | Moorwürgen ×2 |
| K2 | `torfleiche_elite` | 48,4 | 104 | – | Stollendruck ×2 |
| K2 | `torfwurm_elite` | 51,0 | 118 | – | Stollenbruch ×2 |
| K2 | `weisslicht_elite` | 56,1 | 100 | – | Locken ... Brennen ×2 |
| K2 | `wx_brandt_meister` | 80,5 | 225 | 225 | Aufladeschlag: Siegel des Lichtamts ×3 |
| K2 | `wx_brandt_moor` | 80,5 | 225 | 225 | Aufladeschlag: Siegel des Lichtamts ×3 |
| K2 | `wx_brandt_rein` | 80,5 | 225 | 225 | Aufladeschlag: Siegel des Lichtamts ×3 |
| K2 | `wxk_linsendieb` | 68,2 | 162 | 162 | Aufladeschlag: Lichtbann ×3 |
| K2 | `wxk_moorhehler` | 48,0 | 128 | 128 | Aufladeschlag: Hagel ×4 |
| K3 | `auf_schaffner` | 171,7 | 368 | – | Licht aus dem Waggon ×4 |
| K3 | `bn_der_zweite_vorhauer` | 185,2 | 321 | – | Werkzeugspur ×3 |
| K3 | `bn_kalkbraut` | 122,5 | 204 | – | Staubhusten ×3 |
| K3 | `bn_schaffner_ohne_zug` | 114,1 | 192 | – | Schichtgriff ×3 |
| K3 | `bn_schwellenhund_weiss` | 114,1 | 192 | – | Suchlichtbogen ×3 |
| K3 | `dan_aschenmutter_elite` | 109,9 | 360 | – | Fristkehr ×4 |
| K3 | `dan_bote_elite` | 141,9 | 234 | – | Maskenball ×3 |
| K3 | `dan_eiserner_kessel_elite` | 136,2 | 342 | – | Hammerfall ×3 |
| K3 | `dan_falsches_signal_elite` | 109,3 | 280 | – | Weißglut ×3 |
| K3 | `dan_hueter_boss` | 149,1 | 444 | 444 | Aufladeschlag: Werkzeugspur ×3 |
| K3 | `dan_lohnfresserin_elite` | 104,4 | 259 | – | Zersetzung ×3 |
| K3 | `dan_schichtbaron_elite` | 78,3 | 193 | – | Zersetzung ×3 |
| K3 | `dan_staubkoenig_elite` | 141,9 | 234 | – | Kehlschnitt ×3 |
| K3 | `dan_vorarbeiterin_elite` | 88,4 | 226 | – | Weißglut ×3 |
| K3 | `dan_weisse_kraehe_elite` | 149,2 | 255 | – | Hammerfall ×3 |
| K3 | `ds_gb_bruchmeister` | 127,1 | 357 | 357 | Aufladeschlag: Werkzeugspur ×3 |
| K3 | `ds_gb_schluchtrufer` | 142,6 | 399 | 399 | Aufladeschlag: Antwortfächer ×3 |
| K3 | `ds_gb_tiefenvorarbeiter` | 172,0 | 453 | 453 | Aufladeschlag: Namenlücke ×3 |
| K3 | `ds_gb_weichenfresser` | 86,3 | 237 | 237 | Aufladeschlag: Suchlichtbogen ×3 |
| K3 | `ds_starling` | 214,0 | 714 | 714 | Aufladeschlag: Sternregen ×6 |
| K3 | `ds_starling_gestalt` | 1101,0 | 2271 | 755 | Ernte ×3 |
| K3 | `gallowmere` | 134,9 | 378 | 378 | Aufladeschlag: Fahrkartenprüfung ×3 |
| K3 | `geruestklang_elite` | 105,8 | 180 | – | Maskenball ×3 |
| K3 | `k3k_staubschmuggler_elite` | 80,5 | 186 | – | Zersetzung ×3 |
| K3 | `kalkstaubgeist_elite` | 95,8 | 155 | – | Schichtschluss ×3 |
| K3 | `kgj_ds_brandt` | 34,4 | 107 | – | Weißglut ×2 |
| K3 | `kgj_ds_harrow` | 138,3 | 302 | 302 | Aufladeschlag: Ambossschlag ×2 |
| K3 | `kgj_ds_marr` | 37,7 | 108 | – | Zersetzung ×3 |
| K3 | `kgj_ds_quill` | 78,2 | 189 | 189 | Aufladeschlag: Gesichterwirbel ×3 |
| K3 | `kgj_ds_vos` | 121,7 | 302 | 302 | Aufladeschlag: Fristschlag ×2 |
| K3 | `lohnlistenmotte_elite` | 102,4 | 171 | – | Hammerfall ×3 |
| K3 | `nachhall_elite` | 105,8 | 180 | – | Pfandsaldo ×3 |
| K3 | `nba_glutnest_elite` | 148,8 | 446 | – | Zersetzung ×3 |
| K3 | `nba_hauer_elite` | 161,2 | 276 | – | Maskenball ×3 |
| K3 | `schichtgaenger_elite` | 90,8 | 150 | – | Zerreißen ×3 |
| K3 | `schwellenhund` | 86,3 | 237 | 237 | Aufladeschlag: Suchlichtbogen ×3 |
| K3 | `sg_aschenkraehe_elite` | 73,6 | 256 | – | Aschenschnabel ×4 |
| K3 | `sg_aschenweberin` | 68,4 | 224 | – | Staubfäden ×4 |
| K3 | `sg_glutschaffner` | 162,8 | 468 | 468 | Aufladeschlag: Doppelpfiff ×4 |
| K3 | `sg_glutschwellenhund` | 137,9 | 384 | 384 | Aufladeschlag: Suchlichtbogen ×3 |
| K3 | `sg_glutstaub_elite` | 114,2 | 321 | – | Zersetzung ×3 |
| K3 | `sg_kesselbrecher` | 210,3 | 435 | – | Dampfstoß ×3 |
| K3 | `sg_ofenpanzer` | 84,8 | 213 | – | Rosthieb ×3 |
| K3 | `sg_schlackenbraut` | 93,5 | 288 | 288 | Aufladeschlag: Kalkmantel … ×2 |
| K3 | `sg_schlackenlaeufer_elite` | 123,8 | 213 | – | Fristkehr ×3 |
| K3 | `sg_schlackenvorhauer` | 138,3 | 444 | 444 | Aufladeschlag: Werkzeugspur ×3 |
| K3 | `signalkraehe_elite` | 98,0 | 171 | – | Maskenball ×3 |
| K3 | `unterschicht` | 172,0 | 453 | 453 | Aufladeschlag: Namenlücke ×3 |
| K3 | `vielrufer` | 142,6 | 399 | 399 | Aufladeschlag: Antwortfächer ×3 |
| K3 | `vorhauer` | 127,1 | 357 | 357 | Aufladeschlag: Werkzeugspur ×3 |
| K3 | `za_brask_elite` | 32,1 | 108 | – | Doppeltakt ×3 |
| K3 | `za_fehr_elite` | 44,1 | 108 | – | Hammerfall ×3 |
| K3 | `za_gerueststimme_elite` | 56,3 | 142 | – | Zersetzung ×3 |
| K3 | `za_kalkfresser_elite` | 71,3 | 117 | – | Fristkehr ×3 |
| K3 | `za_kropp_elite` | 48,1 | 112 | – | Schichtschluss ×3 |
| K3 | `za_salzkraehe_elite` | 75,2 | 129 | – | Kehlschnitt ×3 |
| K3 | `za_stellwerksecho_elite` | 52,3 | 138 | – | Wiederholung ×3 |
| K3 | `za_stieg_elite` | 44,1 | 108 | – | Maskenball ×3 |
| K4 | `bn_der_bremser_von_sechs` | 211,3 | 363 | – | Bremsgriff: schließt beide hände um das rad ×3 |
| K4 | `bn_der_letzte_setzer` | 169,9 | 279 | – | Letterntritt: zieht den linken fuß ein ×3 |
| K4 | `bn_die_linke_stempelhand` | 224,8 | 387 | – | Ärmelgriff: rollt die manschette auf ×3 |
| K4 | `bn_frau_ohne_durchschlag` | 211,4 | 348 | – | Rinnenzug: sammelt sich entlang der bordkante ×3 |
| K4 | `cwa_registerleib_rest` | 107,9 | 255 | 255 | Aufladeschlag: Spaltenhieb: lässt drei spalten nacheinander ausschlagen ×3 |
| K4 | `cwx_cw_gleisfuss_waechter` | 105,0 | 171 | – | Aktenbiss: zieht die schnauze unter den streifen ×3 |
| K4 | `cwx_cw_kronenarchiv_waechter` | 105,0 | 171 | – | Rinnenzug: sammelt sich entlang der bordkante ×3 |
| K4 | `cwx_cw_quittungsmarkt_waechter` | 125,6 | 216 | – | Ärmelgriff: rollt die manschette auf ×3 |
| K4 | `cwx_cw_roehrenhof_waechter` | 114,0 | 198 | – | Kapselstich: hält vor dem sprung die flügel still ×3 |
| K4 | `cwx_cw_setzergasse_waechter` | 105,0 | 171 | – | Letterntritt: zieht den linken fuß ein ×3 |
| K4 | `cwx_cw_witwenterrasse_waechter` | 125,6 | 216 | – | Kopierter Hieb: faltet den ellbogen nach innen ×3 |
| K4 | `k4s_erntehelfer` | 178,3 | 273 | – | Frachthaken ×3 |
| K4 | `k4s_kg_aschmann` | 294,3 | 785 | 785 | Aufladeschlag: Wille des Pfades ×5 |
| K4 | `k4s_kg_dorn` | 294,3 | 785 | 785 | Aufladeschlag: Wille des Pfades ×5 |
| K4 | `k4s_kg_hollin` | 294,3 | 785 | 785 | Aufladeschlag: Wille des Pfades ×5 |
| K4 | `k4s_kg_vell` | 212,2 | 495 | 495 | Aufladeschlag: Halbgöttlicher Schlag ×3 |
| K4 | `k4s_wetherby` | 258,2 | 524 | 524 | Aufladeschlag: Gestrichener Name ×4 |
| K4 | `kgj_cw_edding` | 266,5 | 667 | 667 | Aufladeschlag: Torfschicht ×5 |
| K4 | `kgj_cw_kade` | 294,3 | 785 | 785 | Aufladeschlag: Wille des Pfades ×5 |
| K4 | `kgj_cw_pell` | 254,5 | 655 | 655 | Aufladeschlag: Schwellenschnitt ×5 |
| K4 | `kgj_cw_saar` | 160,8 | 435 | – | Wille des Pfades ×5 |
| K4 | `nba_kabinenkasse_ziel` | 159,2 | 265 | – | Dochtgericht ×3 |
| K4 | `nba_namenszeile_ziel` | 127,1 | 210 | – | Nahtbefund ×3 |
| K4 | `o3_echo_herd1` | 162,3 | 282 | – | Schnabelklopfen ×3 |
| K4 | `o3_echo_herd2` | 170,3 | 291 | – | Querstrebe ×3 |
| K4 | `o3_echo_herd3` | 188,1 | 327 | – | Schnabelklopfen ×3 |
| K4 | `o3_echo_herd4` | 194,0 | 330 | – | Querstrebe ×3 |
| K4 | `o3_echo_herd5` | 211,4 | 366 | – | Schnabelklopfen ×3 |
| K4 | `o3_echo_herd6` | 217,5 | 372 | – | Querstrebe ×3 |
| K4 | `o3_echo_herz` | 175,2 | 465 | 165 | Antwortfächer ×3 |
| K4 | `o3_echo_siegel1` | 155,5 | 267 | – | Schnabelklopfen ×3 |
| K4 | `o3_echo_siegel2` | 157,7 | 273 | – | Querstrebe ×3 |
| K4 | `o3_echo_siegel3` | 155,5 | 267 | – | Schnabelklopfen ×3 |
| K4 | `o3_echo_siegel4` | 157,7 | 273 | – | Querstrebe ×3 |
| K4 | `o3_echo_siegel5` | 155,5 | 267 | – | Schnabelklopfen ×3 |
| K4 | `o3_echo_tiefe` | 202,1 | 495 | 495 | Aufladeschlag: Antwortfächer ×3 |
| K4 | `o3_echo_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_eisen_herd1` | 160,6 | 276 | – | Bremsgriff: schließt beide hände um das rad ×3 |
| K4 | `o3_eisen_herd2` | 162,0 | 267 | – | Rinnenzug: sammelt sich entlang der bordkante ×3 |
| K4 | `o3_eisen_herd3` | 184,8 | 318 | – | Bremsgriff: schließt beide hände um das rad ×3 |
| K4 | `o3_eisen_herd4` | 183,4 | 300 | – | Rinnenzug: sammelt sich entlang der bordkante ×3 |
| K4 | `o3_eisen_herd5` | 208,6 | 357 | – | Bremsgriff: schließt beide hände um das rad ×3 |
| K4 | `o3_eisen_herd6` | 206,9 | 339 | – | Rinnenzug: sammelt sich entlang der bordkante ×3 |
| K4 | `o3_eisen_herz` | 173,6 | 459 | 165 | Registergriff: klappt zwei schwere deckel auf ×3 |
| K4 | `o3_eisen_siegel1` | 157,7 | 273 | – | Bremsgriff: schließt beide hände um das rad ×3 |
| K4 | `o3_eisen_siegel2` | 146,6 | 240 | – | Rinnenzug: sammelt sich entlang der bordkante ×3 |
| K4 | `o3_eisen_siegel3` | 157,7 | 273 | – | Bremsgriff: schließt beide hände um das rad ×3 |
| K4 | `o3_eisen_siegel4` | 146,6 | 240 | – | Rinnenzug: sammelt sich entlang der bordkante ×3 |
| K4 | `o3_eisen_siegel5` | 157,7 | 273 | – | Bremsgriff: schließt beide hände um das rad ×3 |
| K4 | `o3_eisen_tiefe` | 200,0 | 495 | 495 | Aufladeschlag: Registergriff: klappt zwei schwere deckel auf ×3 |
| K4 | `o3_eisen_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_faden_herd1` | 162,3 | 282 | – | Kapselstich: hält vor dem sprung die flügel still ×3 |
| K4 | `o3_faden_herd2` | 171,4 | 294 | – | Kopierter Hieb: faltet den ellbogen nach innen ×3 |
| K4 | `o3_faden_herd3` | 184,8 | 318 | – | Sackschlag: zieht die obere naht straff ×3 |
| K4 | `o3_faden_herd4` | 200,1 | 348 | – | Kapselstich: hält vor dem sprung die flügel still ×3 |
| K4 | `o3_faden_herd5` | 208,6 | 357 | – | Kopierter Hieb: faltet den ellbogen nach innen ×3 |
| K4 | `o3_faden_herd6` | 219,2 | 375 | – | Sackschlag: zieht die obere naht straff ×3 |
| K4 | `o3_faden_herz` | 177,4 | 474 | 165 | Sortiergriff: tastet die fächer von links nach rechts ab ×3 |
| K4 | `o3_faden_siegel1` | 157,7 | 273 | – | Kapselstich: hält vor dem sprung die flügel still ×3 |
| K4 | `o3_faden_siegel2` | 157,7 | 273 | – | Kopierter Hieb: faltet den ellbogen nach innen ×3 |
| K4 | `o3_faden_siegel3` | 157,7 | 273 | – | Sackschlag: zieht die obere naht straff ×3 |
| K4 | `o3_faden_siegel4` | 157,7 | 273 | – | Kapselstich: hält vor dem sprung die flügel still ×3 |
| K4 | `o3_faden_siegel5` | 157,7 | 273 | – | Kopierter Hieb: faltet den ellbogen nach innen ×3 |
| K4 | `o3_faden_tiefe` | 203,2 | 495 | 495 | Aufladeschlag: Sortiergriff: tastet die fächer von links nach rechts ab ×3 |
| K4 | `o3_faden_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_kessel_herd1` | 159,4 | 273 | – | Rohrstoß: zieht die segmente ineinander ×3 |
| K4 | `o3_kessel_herd2` | 164,2 | 273 | – | Lakenhieb: spannt eine einzelne ecke ×3 |
| K4 | `o3_kessel_herd3` | 183,1 | 312 | – | Rohrstoß: zieht die segmente ineinander ×3 |
| K4 | `o3_kessel_herd4` | 187,9 | 312 | – | Lakenhieb: spannt eine einzelne ecke ×3 |
| K4 | `o3_kessel_herd5` | 206,9 | 354 | – | Rohrstoß: zieht die segmente ineinander ×3 |
| K4 | `o3_kessel_herd6` | 209,7 | 348 | – | Lakenhieb: spannt eine einzelne ecke ×3 |
| K4 | `o3_kessel_herz` | 177,4 | 474 | 165 | Pressenatem: zieht die nassen tücher nach innen ×3 |
| K4 | `o3_kessel_siegel1` | 151,6 | 255 | – | Rohrstoß: zieht die segmente ineinander ×3 |
| K4 | `o3_kessel_siegel2` | 146,6 | 240 | – | Lakenhieb: spannt eine einzelne ecke ×3 |
| K4 | `o3_kessel_siegel3` | 151,6 | 255 | – | Rohrstoß: zieht die segmente ineinander ×3 |
| K4 | `o3_kessel_siegel4` | 146,6 | 240 | – | Lakenhieb: spannt eine einzelne ecke ×3 |
| K4 | `o3_kessel_siegel5` | 151,6 | 255 | – | Rohrstoß: zieht die segmente ineinander ×3 |
| K4 | `o3_kessel_tiefe` | 203,2 | 495 | 495 | Aufladeschlag: Pressenatem: zieht die nassen tücher nach innen ×3 |
| K4 | `o3_kessel_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_laterne_herd1` | 162,3 | 282 | – | Glasschnitt: legt die flügel übereinander ×3 |
| K4 | `o3_laterne_herd2` | 164,2 | 273 | – | Blütenbiss: dreht das gesicht zum licht ×3 |
| K4 | `o3_laterne_herd3` | 188,1 | 327 | – | Glasschnitt: legt die flügel übereinander ×3 |
| K4 | `o3_laterne_herd4` | 187,9 | 312 | – | Blütenbiss: dreht das gesicht zum licht ×3 |
| K4 | `o3_laterne_herd5` | 211,4 | 366 | – | Glasschnitt: legt die flügel übereinander ×3 |
| K4 | `o3_laterne_herd6` | 209,7 | 348 | – | Blütenbiss: dreht das gesicht zum licht ×3 |
| K4 | `o3_laterne_herz` | 177,4 | 474 | 165 | Scherengriff: öffnet die schere auf schulterhöhe ×3 |
| K4 | `o3_laterne_siegel1` | 157,7 | 273 | – | Glasschnitt: legt die flügel übereinander ×3 |
| K4 | `o3_laterne_siegel2` | 146,6 | 240 | – | Blütenbiss: dreht das gesicht zum licht ×3 |
| K4 | `o3_laterne_siegel3` | 157,7 | 273 | – | Glasschnitt: legt die flügel übereinander ×3 |
| K4 | `o3_laterne_siegel4` | 146,6 | 240 | – | Blütenbiss: dreht das gesicht zum licht ×3 |
| K4 | `o3_laterne_siegel5` | 157,7 | 273 | – | Glasschnitt: legt die flügel übereinander ×3 |
| K4 | `o3_laterne_tiefe` | 203,2 | 495 | 495 | Aufladeschlag: Scherengriff: öffnet die schere auf schulterhöhe ×3 |
| K4 | `o3_laterne_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_maske_herd1` | 151,1 | 249 | – | Letterntritt: zieht den linken fuß ein ×3 |
| K4 | `o3_maske_herd2` | 171,4 | 294 | – | Ärmelgriff: rollt die manschette auf ×3 |
| K4 | `o3_maske_herd3` | 172,5 | 282 | – | Aktenbiss: zieht die schnauze unter den streifen ×3 |
| K4 | `o3_maske_herd4` | 183,4 | 300 | – | Letterntritt: zieht den linken fuß ein ×3 |
| K4 | `o3_maske_herd5` | 208,6 | 357 | – | Ärmelgriff: rollt die manschette auf ×3 |
| K4 | `o3_maske_herd6` | 206,9 | 339 | – | Aktenbiss: zieht die schnauze unter den streifen ×3 |
| K4 | `o3_maske_herz` | 177,4 | 474 | 165 | Druckwalze: zieht die walze vor die brust ×3 |
| K4 | `o3_maske_siegel1` | 146,6 | 240 | – | Letterntritt: zieht den linken fuß ein ×3 |
| K4 | `o3_maske_siegel2` | 157,7 | 273 | – | Ärmelgriff: rollt die manschette auf ×3 |
| K4 | `o3_maske_siegel3` | 146,6 | 240 | – | Aktenbiss: zieht die schnauze unter den streifen ×3 |
| K4 | `o3_maske_siegel4` | 146,6 | 240 | – | Letterntritt: zieht den linken fuß ein ×3 |
| K4 | `o3_maske_siegel5` | 157,7 | 273 | – | Ärmelgriff: rollt die manschette auf ×3 |
| K4 | `o3_maske_tiefe` | 203,2 | 495 | 495 | Aufladeschlag: Druckwalze: zieht die walze vor die brust ×3 |
| K4 | `o3_maske_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_schluessel_herd1` | 98,4 | 212 | – | Aus dem Boden ... ×2 |
| K4 | `o3_schluessel_herd2` | 129,1 | 226 | – | Erlöschen ... ×2 |
| K4 | `o3_schluessel_herd3` | 134,6 | 244 | – | Lawine ×2 |
| K4 | `o3_schluessel_herd4` | 121,2 | 260 | – | Aus dem Boden ... ×2 |
| K4 | `o3_schluessel_herd5` | 154,5 | 276 | – | Erlöschen ... ×2 |
| K4 | `o3_schluessel_herd6` | 161,5 | 290 | – | Lawine ×2 |
| K4 | `o3_schluessel_herz` | 157,0 | 432 | 432 | Aufladeschlag: Gebeinsturm ×4 |
| K4 | `o3_schluessel_siegel1` | 98,9 | 206 | – | Aus dem Boden ... ×2 |
| K4 | `o3_schluessel_siegel2` | 113,4 | 206 | – | Erlöschen ... ×2 |
| K4 | `o3_schluessel_siegel3` | 112,0 | 206 | – | Lawine ×2 |
| K4 | `o3_schluessel_siegel4` | 98,9 | 206 | – | Aus dem Boden ... ×2 |
| K4 | `o3_schluessel_siegel5` | 113,4 | 206 | – | Erlöschen ... ×2 |
| K4 | `o3_schluessel_tiefe` | 130,9 | 243 | 243 | Aufladeschlag: Totenglocke ×3 |
| K4 | `o3_schluessel_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_sq_moor_herd1` | 159,4 | 273 | – | Wurzelgriff: senkt die verwachsenen hände ×3 |
| K4 | `o3_sq_moor_herd2` | 170,3 | 291 | – | Henkelhieb: zieht den henkel nach hinten ×3 |
| K4 | `o3_sq_moor_herd3` | 183,1 | 312 | – | Wurzelgriff: senkt die verwachsenen hände ×3 |
| K4 | `o3_sq_moor_herd4` | 194,0 | 330 | – | Henkelhieb: zieht den henkel nach hinten ×3 |
| K4 | `o3_sq_moor_herd5` | 206,9 | 354 | – | Wurzelgriff: senkt die verwachsenen hände ×3 |
| K4 | `o3_sq_moor_herd6` | 217,5 | 372 | – | Henkelhieb: zieht den henkel nach hinten ×3 |
| K4 | `o3_sq_moor_herz` | 173,6 | 459 | 165 | Wurzelbogen: hebt zwei wurzelarme aus dem trockenen boden ×3 |
| K4 | `o3_sq_moor_siegel1` | 151,6 | 255 | – | Wurzelgriff: senkt die verwachsenen hände ×3 |
| K4 | `o3_sq_moor_siegel2` | 151,6 | 255 | – | Henkelhieb: zieht den henkel nach hinten ×3 |
| K4 | `o3_sq_moor_siegel3` | 151,6 | 255 | – | Wurzelgriff: senkt die verwachsenen hände ×3 |
| K4 | `o3_sq_moor_siegel4` | 151,6 | 255 | – | Henkelhieb: zieht den henkel nach hinten ×3 |
| K4 | `o3_sq_moor_siegel5` | 151,6 | 255 | – | Wurzelgriff: senkt die verwachsenen hände ×3 |
| K4 | `o3_sq_moor_tiefe` | 200,0 | 495 | 495 | Aufladeschlag: Wurzelbogen: hebt zwei wurzelarme aus dem trockenen boden ×3 |
| K4 | `o3_sq_moor_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_sq_uhr_herd1` | 151,1 | 249 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_herd2` | 162,0 | 267 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_herd3` | 172,5 | 282 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_herd4` | 183,4 | 300 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_herd5` | 194,6 | 318 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_herd6` | 206,9 | 339 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_herz` | 177,4 | 474 | 165 | Werkzeugspur ×3 |
| K4 | `o3_sq_uhr_siegel1` | 151,6 | 255 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_siegel2` | 151,6 | 255 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_siegel3` | 151,6 | 255 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_siegel4` | 151,6 | 255 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_siegel5` | 151,6 | 255 | – | Schichtgriff ×3 |
| K4 | `o3_sq_uhr_tiefe` | 203,2 | 495 | 495 | Aufladeschlag: Werkzeugspur ×3 |
| K4 | `o3_sq_uhr_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `o3_sq_waage_herd1` | 153,3 | 255 | – | Papierflug ×3 |
| K4 | `o3_sq_waage_herd2` | 162,0 | 267 | – | Staubhusten ×3 |
| K4 | `o3_sq_waage_herd3` | 183,1 | 312 | – | Wiederholung ×3 |
| K4 | `o3_sq_waage_herd4` | 187,9 | 312 | – | Papierflug ×3 |
| K4 | `o3_sq_waage_herd5` | 194,6 | 318 | – | Staubhusten ×3 |
| K4 | `o3_sq_waage_herd6` | 217,5 | 372 | – | Wiederholung ×3 |
| K4 | `o3_sq_waage_herz` | 170,2 | 444 | 165 | Wiederholung ×3 |
| K4 | `o3_sq_waage_siegel1` | 146,6 | 240 | – | Papierflug ×3 |
| K4 | `o3_sq_waage_siegel2` | 151,6 | 255 | – | Staubhusten ×3 |
| K4 | `o3_sq_waage_siegel3` | 157,7 | 273 | – | Wiederholung ×3 |
| K4 | `o3_sq_waage_siegel4` | 146,6 | 240 | – | Papierflug ×3 |
| K4 | `o3_sq_waage_siegel5` | 151,6 | 255 | – | Staubhusten ×3 |
| K4 | `o3_sq_waage_tiefe` | 196,4 | 495 | 495 | Aufladeschlag: Wiederholung ×3 |
| K4 | `o3_sq_waage_vize` | 528,8 | 874 | 660 | Mythische Gestalt ×2 |
| K4 | `vg_all_boss_landvermesser` | 174,6 | 495 | 495 | Aufladeschlag: Schrittmaß: setzt den zirkel auf zwei bodenpunkte ×3 |
| K4 | `vg_all_boss_landvermesser_phase2` | 208,2 | 495 | 495 | Aufladeschlag: Zirkelschere: öffnet den zirkel weit vor dem körper ×3 |
| K4 | `vg_all_boss_schlafkutsche` | 174,6 | 495 | 495 | Aufladeschlag: Deichselzug: senkt die deichsel auf den boden ×3 |
| K4 | `vg_all_boss_schlafkutsche_phase2` | 208,2 | 495 | 495 | Aufladeschlag: Laternenkreis: schwingt beide laternen gegenläufig ×3 |
| K4 | `vg_all_brueckenzoll_elite` | 149,2 | 255 | – | Schwellenschnitt ×3 |
| K4 | `vg_all_fuhrmannsschatten_elite` | 127,1 | 210 | – | Fremde Miene ×3 |
| K4 | `vg_all_grenzstein_elite` | 149,2 | 255 | – | Taktlücke ×3 |
| K4 | `vg_all_kutschengeist_elite` | 149,2 | 255 | – | Nahtbefund ×3 |
| K4 | `vg_all_marktschreier_elite` | 154,2 | 250 | – | Rückstandslauge ×3 |
| K4 | `vg_all_nebelkraehe_elite` | 146,7 | 249 | – | Dochtgericht ×3 |
| K4 | `vg_all_wegelagerer_elite` | 127,1 | 210 | – | Schwellenschnitt ×3 |
| K4 | `vg_all_zollhund_elite` | 159,2 | 265 | – | Torfschicht ×3 |
| K4 | `vg_cw_boss_bleisammler` | 174,6 | 495 | 495 | Aufladeschlag: Druckwalze: zieht die walze vor die brust ×3 |
| K4 | `vg_cw_boss_bleisammler_phase2` | 208,2 | 495 | 495 | Aufladeschlag: Satzschere: spreizt beide setzarme ×3 |
| K4 | `vg_cw_boss_blinder_zusteller` | 174,6 | 495 | 495 | Aufladeschlag: Sortiergriff: tastet die fächer von links nach rechts ab ×3 |
| K4 | `vg_cw_boss_blinder_zusteller_phase2` | 208,2 | 495 | 495 | Aufladeschlag: Röhrenfächer: richtet drei rohrmündungen nacheinander aus ×3 |
| K4 | `vg_cw_boss_nullfundament` | 191,9 | 495 | 495 | Aufladeschlag: Registergriff: klappt zwei schwere deckel auf ×3 |
| K4 | `vg_cw_boss_nullfundament_phase2` | 229,6 | 495 | 495 | Aufladeschlag: Spaltenhieb: lässt drei spalten nacheinander ausschlagen ×3 |
| K4 | `vg_cw_boss_nullfundament_phase3` | 218,5 | 660 | 660 | Aufladeschlag: Spaltenhieb: lässt drei spalten nacheinander ausschlagen ×4 |
| K4 | `vg_cw_durchschlag_elite` | 149,2 | 255 | – | Pfandabruf ×3 |
| K4 | `vg_cw_leerfracht_elite` | 149,2 | 255 | – | Pfandabruf ×3 |
| K4 | `vg_cw_letternlaeufer_elite` | 127,1 | 210 | – | Nahtbefund ×3 |
| K4 | `vg_cw_registerratte_elite` | 136,1 | 219 | – | Dochtgericht ×3 |
| K4 | `vg_cw_rohrpostwespe_elite` | 146,7 | 249 | – | Rückstandslauge ×3 |
| K4 | `vg_cw_seilbahnwaechter_elite` | 159,2 | 265 | – | Dochtgericht ×3 |
| K4 | `vg_cw_stempelhand_elite` | 159,2 | 265 | – | Torfschicht ×3 |
| K4 | `vg_cw_tintenschatten_elite` | 127,1 | 210 | – | Taktlücke ×3 |
| K5 | `bha_aussaat_schwarm` | 115,5 | 270 | 270 | Aufladeschlag: Kelchfolge: neigt drei kelche nacheinander zum weg ×3 |
| K5 | `bn_der_absender_ohne_ort` | 286,3 | 477 | – | Federgriff: dreht die handfläche nach oben ×3 |
| K5 | `bn_der_gaertner_im_topf` | 348,4 | 594 | – | Wurzelgriff: senkt die verwachsenen hände ×3 |
| K5 | `bn_die_motte_im_sonntagsglas` | 356,8 | 618 | – | Glasschnitt: legt die flügel übereinander ×3 |
| K5 | `bn_schwester_kaltwasser` | 267,0 | 444 | – | Dampfgriff: faltet die haube nach vorn ×3 |
| K5 | `k5s_sammler` | 275,1 | 560 | 560 | Aufladeschlag: Lichtkette ×4 |
| K5 | `kgj_bh_dunmore` | 254,5 | 655 | 655 | Aufladeschlag: Fremde Miene ×5 |
| K5 | `kgj_bh_lerch` | 313,3 | 804 | 804 | Aufladeschlag: Wille des Pfades ×5 |
| K5 | `kgj_bh_thorne` | 254,5 | 655 | 655 | Aufladeschlag: Lastschlag ×5 |
| K5 | `kgj_bh_wilk` | 254,5 | 655 | 655 | Aufladeschlag: Pfandabruf ×5 |
| K5 | `nba_kurkoffer_ziel` | 195,1 | 333 | – | Sedimentgriff ×3 |
| K5 | `nba_mangelfrau_ziel` | 118,3 | 288 | – | Rücklauf ×3 |
| K5 | `vg_bh_bluetenkopf_elite` | 226,6 | 372 | – | Schwellenschnitt ×3 |
| K5 | `vg_bh_boss_glasgaertner` | 205,9 | 495 | 495 | Aufladeschlag: Scherengriff: öffnet die schere auf schulterhöhe ×3 |
| K5 | `vg_bh_boss_glasgaertner_phase2` | 249,6 | 495 | 495 | Aufladeschlag: Freie Schneide: dreht die schere vor dem querschlag ×3 |
| K5 | `vg_bh_boss_mutterwurzel` | 226,7 | 495 | 495 | Aufladeschlag: Wurzelbogen: hebt zwei wurzelarme aus dem trockenen boden ×3 |
| K5 | `vg_bh_boss_mutterwurzel_phase2` | 275,8 | 495 | 495 | Aufladeschlag: Kelchfolge: neigt drei kelche nacheinander zum weg ×3 |
| K5 | `vg_bh_boss_mutterwurzel_phase3` | 257,2 | 660 | 660 | Aufladeschlag: Kelchfolge: neigt drei kelche nacheinander zum weg ×4 |
| K5 | `vg_bh_boss_waescherei` | 205,9 | 495 | 495 | Aufladeschlag: Pressenatem: zieht die nassen tücher nach innen ×3 |
| K5 | `vg_bh_boss_waescherei_phase2` | 249,6 | 495 | 495 | Aufladeschlag: Rückstoß: zieht alle säume zum offenen rücklauf ×3 |
| K5 | `vg_bh_dampfschwester_elite` | 201,6 | 333 | – | Taktlücke ×3 |
| K5 | `vg_bh_glasmotte_elite` | 215,0 | 372 | – | Lastschlag ×3 |
| K5 | `vg_bh_rohrwurm_elite` | 232,2 | 390 | – | Taktlücke ×3 |
| K5 | `vg_bh_sudtraeger_elite` | 151,5 | 390 | – | Henkelhieb: zieht den henkel nach hinten ×3 |
| K5 | `vg_bh_waeschegeist_elite` | 201,6 | 333 | – | Nahtbefund ×3 |
| K5 | `vg_bh_wurzelgaenger_elite` | 232,2 | 390 | – | Pfandabruf ×3 |
| K6 | `hs2_engel_1` | 507,3 | 840 | 840 | Aufladeschlag: Chor der Zerstörung ×4 |
| K6 | `hs2_engel_2` | 507,3 | 840 | 840 | Aufladeschlag: Chor der Zerstörung ×4 |
| K6 | `hs2_engel_3` | 507,3 | 840 | 840 | Aufladeschlag: Chor der Zerstörung ×4 |
| K6 | `hs2_halbgott_echo` | 300,6 | 455 | – | Wille des Pfades ×5 |
| K6 | `hs2_halbgott_eisen` | 300,6 | 455 | – | Wille des Pfades ×5 |
| K6 | `hs2_halbgott_faden` | 300,6 | 455 | – | Wille des Pfades ×5 |
| K6 | `hs2_halbgott_kessel` | 300,6 | 455 | – | Wille des Pfades ×5 |
| K6 | `hs2_halbgott_laterne` | 300,6 | 455 | – | Wille des Pfades ×5 |
| K6 | `hs2_halbgott_maske` | 300,6 | 455 | – | Wille des Pfades ×5 |
| K6 | `hs2_heiliger_echo` | 205,4 | 480 | – | Segen, der brennt ×2 |
| K6 | `hs2_heiliger_faden` | 205,4 | 480 | – | Segen, der brennt ×2 |
| K6 | `hs2_heiliger_kessel` | 205,4 | 480 | – | Segen, der brennt ×2 |
| K6 | `hs2_heiliger_laterne` | 205,4 | 480 | – | Segen, der brennt ×2 |
| K6 | `hs2_heiliger_maske` | 205,4 | 480 | – | Segen, der brennt ×2 |
| K6 | `hs2_starling` | 564,9 | 1470 | 1470 | Aufladeschlag: Zwölf Namen ×7 |
| K6 | `hs2_starling_gestalt` | 735,8 | 1260 | 1260 | Aufladeschlag: Zwölf Namen ×6 |
| K6 | `k6_schaffner2` | 270,5 | 584 | 584 | Aufladeschlag: Pfiff zur Abfahrt ×4 |
| K7 | `bn_der_knoten_der_nicht_loest` | 544,0 | 816 | – | Hakenhieb ×3 |
| K7 | `bn_der_salzmann_im_oelzeug` | 480,1 | 1044 | – | Krustenfaust ×3 |
| K7 | `bn_der_zollgeist_mit_gesicht` | 337,1 | 798 | – | Stempelschlag ×3 |
| K7 | `bn_die_witwe_auf_stelzen` | 643,4 | 1002 | – | Stelzentritt ×3 |
| K7 | `ismay_koenigin` | 607,0 | 1470 | 1470 | Aufladeschlag: Vierzigtausend Namen ×7 |
| K7 | `leuchtfeuerwaechter` | 599,9 | 1156 | 1156 | Aufladeschlag: Rad ohne Ende ×5 + Eintragen ×3 |
| K7 | `nba_ladung_ziel` | 465,9 | 700 | – | Stelzentritt ×3 |
| K7 | `nba_muschel_ziel` | 251,3 | 695 | – | Friststoß ×5 |
| K7 | `nba_netz_ziel` | 413,2 | 607 | – | Aschenlesung ×3 |
| K7 | `nba_sarg_ziel` | 218,2 | 627 | – | Saldenstoß ×3 |
| K7 | `pegelherrin_register` | 713,6 | 1656 | 1656 | Aufladeschlag: Vierzigtausend Stimmen ×7 + Eintragen ×3 |
| K7 | `vme_gezeitenlaeufer_elite` | 465,9 | 700 | – | Stelzentritt ×3 |
| K7 | `vme_hafenkraehe_elite` | 251,3 | 695 | – | Friststoß ×5 |
| K7 | `vme_pegelknecht_elite` | 461,9 | 846 | – | Widerlager ×3 + Zaunrecht ×3 |
| K7 | `vme_salzkruste_elite` | 218,2 | 627 | – | Saldenstoß ×3 |
| K7 | `vme_tauwerk_elite` | 413,2 | 607 | – | Aschenlesung ×3 |
| K7 | `vme_zollgeist_elite` | 189,5 | 600 | – | Leerriegel ×3 |
| K7 | `wrackmutter` | 618,5 | 1456 | 1456 | Aufladeschlag: Netz aus Namen ×6 + Hakenhieb ×2 |
