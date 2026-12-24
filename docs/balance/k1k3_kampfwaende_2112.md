# Kampf-Wände K1–K3 (Prüfung 21.12.2026)

Nur Bericht, keine Werte geändert (Seb: Härte gewollt, keine voreiligen Nerfs).

## Ergebnis kurz
- **Keine echte Sackgasse gefunden.** Kein Pflichtkampf in K1–K3 sperrt sich nach einer Niederlage selbst aus.
- **Einzige harte Wand:** Starling in Dunscar (`ds_starling`, Pflicht fürs EA-Ende) auf Seq 4 für Laterne, Echo, Waage bei normalen Spielern.
- **Behoben:** Lexikon „Leben, Heilen und Niederlagen“ verschwieg Unruhe/Nerven-Folge und Albtraum; „Flucht“ verschwieg Kämpfe ohne Flucht (DE+EN).

## Was geprüft wurde
1. **Niederlage-Sperren** (`/tmp`-Skript, alle 79 Dialog-Kämpfe K1–K3): Setzt der Kampfknoten oder `on_lose` Flags, beendet Aufträge, nimmt Gegenstände oder macht die Figur feindselig (`hostileAfterFight`), sodass der Weg zurück zum Kampf zu ist? → 0 Funde. Kampf-Objekte auf Karten: keins versteckt sich nach Niederlage (`hide_if_flags` nur `won_*`).
2. **Landeort nach Niederlage** (`lose_to`): alle K1–K3-Ziele erreichbar und verlassbar; Gefahrengebiete setzen dich an den Eingang, Gegner haben dort eine Schonfrist (Roamers `graceUntil`).
3. **Sequenz-Schranken** (`min_seq`, darunter 8 % Schaden): Starling K1 Seq 7, Namenlose 6, Leuchtfeuer/Brandt 5. Für alle 10 Pfade sind Hauptzutat, Nebenzutaten, Ritualzutaten und Formel bis zum jeweiligen Kapitelende im selben Kapitel erhältlich (Händler, Zirkel, Gefahrengebiete mit Wiederholungsbeute). Nichts hängt an einer früheren, gesperrten Stadt.
4. **Farmen:** K1 vier Gefahrengebiete mit Wiederholungsbeute + Kopfgelder, K2 Wexmoor-Gebiete, K3 Dunscar offen ab Ankunft. Flucht vor normalen Gegnern sofort, Eliten/Bosse 2 Runden.
5. **Erklärungen:** Rüstung, Schwachstelle, Okkult, höhere Wesen, Aufladeschlag, Flucht „unmöglich“ stehen im Kampfmenü bzw. Bestiarium/Lexikon. Lücke nur im Lexikon (s. o., behoben).
6. **Durchspiel-Bot** `node tools/durchspiel/gesamt.mjs --seeds 1,2 --pfad <alle 10> --bis kapitel3_done`: 20/20 erreichen K3-Ende, 0 Abstürze. 2 Läufe (Laterne, Schlüssel, Seed 1) brauchten einen Notaufstieg auf Seq 3 wegen `ds_starling` (+ Nebengegner `nba_prediger_elite`, `dan_hueter_boss`).

## Sim-Werte (tools/sim/kettlegate.mjs, 8–10 Seeds, solo)
| Kampf | Seq | Normal | Geübt |
|---|---|---|---|
| K1-Story (Fall 1–9 inkl. Starling Phase 1) | plan | alle ≥ 88 % | – |
| Namenlose | 6 | – | 88–100 % |
| Leuchtfeuer | 5 | 75–100 % | 100 % |
| Brandt (alle 3 Fassungen) | 5 | Echo 25 %, Uhr 50 %, sonst 63–100 % | 88–100 % |
| **Starling Dunscar**, Dunscar-Mittelkit | 4 | **Laterne 0 %, Echo 20 %, Waage 20 %**, sonst 80–100 % | Laterne 80 %, sonst 100 % |

Achtung: Die Sim ist großzügiger als der ehrliche Spielerbot vom 19.12. (der scheiterte schon an Aschewächter/Rook/Miriam, nutzte aber keine Schwächen und kaum Tränke).

## Balance-Vorschläge (nur Liste, Seb entscheidet)
1. **Starling Dunscar für Laterne:** Starling ist nicht okkult → Laterne macht nur 70 %, dazu Rüstung 40. Möglich: Hinweis auf Rüstungsbrecher/Gift vor dem Kampf, oder Laterne-Profanmalus ab Seq 4 lockern. Nicht zwingend, Seq 4 + bessere Waffe (Schichtglocke) + Gestalt helfen.
2. **Echo gegen Brandt** (normal 25 %): Echo hat wenig Leben; ggf. Brandt-Schwäche für Echo sichtbarer machen statt Werte zu ändern.
3. **Kein Seq-3-Weg in K3:** Wer an Starling scheitert, kann nur über Ausrüstung/Taktik besser werden, nicht über Stufen. Das ist gewollt (EA-Ende), sollte aber im Playtest beobachtet werden.
4. Bekannt und entschieden (19.12.): kein Schwäche-Hinweis nach K1-Boss-Niederlagen.
