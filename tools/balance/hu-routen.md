# Tatsächlicher Verlauf des Durchspiel-Bots

Je Team ein vollständiger Lauf ab Spielstart bis zum Abschluss oder Stillstand, Entscheidungsseed 1. Bei den Begegnungen steht pro angetretener Sequenz (bei Koop P1/P2) die Zahl der Siege/Versuche. Ein Strich bedeutet, dass diese Route die Begegnung nicht gewählt hat. x bezeichnet eine Figur ohne Pfad. Die letzte Spalte zählt alle Versuche gegen die freiwilligen Engel zusammen. Die Spalte Notaufstieg nennt alle beim Aufstieg vorgemerkten verlorenen Kämpfe. Ein mitgelistetes Nebenziel belegt keine Hauptquest-Sperre. K7 abgeschlossen bedeutet, dass der Spielstand den Marker `kapitel7_done` gesetzt hat.

Alle Zeilen stammen aus `tools/balance/hu-route.mjs:23`, den erfassten Einzelversuchen in `tools/durchspiel/bot.mjs:174` und der Kapitelprüfung in `tools/durchspiel/bot.mjs:546`.

| Pfad oder Paar | Ziel | Notaufstieg auf Seq | Price | Prellbock | Starling am Thron | Register | s1b gesamt |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Laterne | K7 abgeschlossen | 1 wegen pegelherrin_register | x → 1/1 | – | 3 → 0/3; 2 → 1/1 | 2 → 0/3 | 4 → 0/30; 3 → 0/30; 2 → 0/30 |
| Faden | K7 abgeschlossen | 1 wegen hs2_starling | x → 1/1 | – | 3 → 0/3; 2 → 0/3; 1 → 1/3 | – | 4 → 0/30; 3 → 0/30; 2 → 0/30; 1 → 10/10 |
| Maske | K7 abgeschlossen | – | x → 1/1 | – | 3 → 0/3; 2 → 1/1 | 2 → 1/1 | 4 → 0/30; 3 → 0/30; 2 → 0/30 |
| Echo | K7 abgeschlossen | 3 wegen ds_starling, dan_aschenmutter_elite | x → 1/1 | – | 3 → 0/3; 2 → 1/1 | 2 → 1/1 | 3 → 0/30; 2 → 0/30 |
| Kessel | K7 abgeschlossen | 1 wegen hs2_starling | x → 1/1 | – | 3 → 0/3; 2 → 0/3; 1 → 1/1 | 1 → 1/1 | 4 → 0/30; 3 → 0/30; 2 → 0/30; 1 → 10/10 |
| Eisen | K7 abgeschlossen | – | x → 1/1 | 5 → 0/3 | 3 → 0/3; 2 → 1/1 | – | 4 → 0/30; 3 → 0/30; 2 → 0/30 |
| Schlüssel | K7 abgeschlossen | – | x → 1/1 | – | 3 → 0/3; 2 → 1/1 | 2 → 1/1 | 4 → 0/30; 3 → 0/30; 2 → 0/30 |
| Waage | K7 abgeschlossen | – | x → 1/1 | – | 3 → 0/3; 2 → 1/1 | 2 → 1/1 | 4 → 0/30; 3 → 0/30; 2 → 0/30 |
| Moor | K7 abgeschlossen | – | x → 1/1 | – | 3 → 0/3; 2 → 1/1 | 2 → 1/1 | 4 → 0/30; 3 → 0/30; 2 → 0/30 |
| Uhr | K7 abgeschlossen | – | x → 1/1 | – | 3 → 0/3; 2 → 1/1 | 2 → 1/1 | 4 → 0/30; 3 → 0/30; 2 → 0/30 |
| Schlüssel + Eisen | K7 abgeschlossen | – | – | 5/5 → 0/3 | 3/3 → 0/3; 2/2 → 1/1 | 2/2 → 1/2 | 4/4 → 0/30; 3/3 → 0/30; 2/2 → 0/30 |
| Kessel + Faden | K7 abgeschlossen | – | – | – | 2/2 → 1/1 | 2/2 → 1/1 | 4/4 → 0/30; 3/3 → 0/30; 2/2 → 0/30 |
| Laterne + Moor | K7 abgeschlossen | – | – | – | 3/3 → 0/3; 2/2 → 1/1 | 2/2 → 1/1 | 4/4 → 0/30; 3/3 → 0/30; 2/2 → 0/30 |
| Maske + Waage | K7 abgeschlossen | – | – | 5/5 → 0/3 | 3/3 → 0/3; 2/2 → 1/1 | – | 4/4 → 0/30; 3/3 → 0/30; 2/2 → 0/30 |
| Echo + Uhr | K7 abgeschlossen | – | – | – | 3/3 → 0/3; 2/2 → 1/1 | 2/2 → 1/1 | 4/4 → 0/30; 3/3 → 0/30; 2/2 → 0/30 |
