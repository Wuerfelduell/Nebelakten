# Sequenz 0 – Konzept für die Roadmap nach dem EA-Launch

Stand 16.12.2026. Nur Konzept, **nichts davon ist gebaut**. Seq 0 kommt nach dem Early-Access-Start (Seb 30.11.,
FEATURES.md „Nicht versprechen“). Dieses Papier sammelt, was die bestehende Story schon festlegt, schlägt vor,
wie Seq 0 sich anfühlen soll, und nennt die offenen Entscheidungen für Seb.

## 1. Was die Story schon festlegt (nicht mehr verhandeln)

Alles hier steht so im Spiel und muss vom Seq-0-Teil eingelöst werden:

| Festlegung | Wo im Spiel |
|---|---|
| Der Alte gibt am Thron nur die **Trankformel** für Seq 0: Hauptzutat **drei Reste von Erzengeln**. Das Ritual verschweigt er. Er sucht keinen Diener, sondern „jemanden, der ihm gegenübersitzt“. | `src/data/zweiterAufstieg.js` (Thron-Text, Kopfkommentar) |
| Starling war „Hand des Alten“. Der Alte hat „eine Hand verloren“. | `zweiterAufstieg.js` |
| Rest 1 = **Starlings Rest** (`rest_koenig_starling`), Rest 2 = **Ismays Rest** (`rest_koenig_ismay`). Der dritte fehlt. | `starlingBogen.js`, `varrowmouthFinale.js` |
| Reste fremder Pfade tragen auch, aber **je ferner der Pfad, desto eher bricht das Ritual**. | Itemtext `rest_koenig_ismay` |
| Das Ritual steht **„unter dem Fels, wo er es selbst gelernt hat“** (Ismays letzter Satz). Im Ende „Würdig“ zusätzlich: **„Geh nicht allein hin.“** | `varrowmouthFinale.js` SIEG_TEXT / WUERDIG_TEXT |
| „Der Alte unter dem Fels“ ist eine **Dunscarer Legende**: Brot im Steinbruch, Starling hat ihm „etwas Besseres als Brot“ geopfert. | `dunscarStimmen.js` (Mabel), Passanten, Anschlag |
| Koop-Epilog nach dem Königs-Ende: „Ein Rest, zwei, die ihn tragen wollen. **Darüber werdet ihr noch reden müssen.**“ | `varrowmouthFinale.js` ep `koenig_koop` |
| Gebete/Gläubige werden schon gezählt (`glaeubigerWerden`, `glaeubiger()`), ausdrücklich „für spätere Rituale“. | `src/core/Heimkehr.js`, `data/heimkehr.js` |
| Rückreise in frühere Städte ist ab Seq 3 erlaubt (Heimkehr). Dunscar ist also wieder erreichbar. | `dnd-heimkehr-seq3`, `core/Heimkehr.js` |
| Zehn Briarholt-Einzelgänger sind erzählt **Engel (Seq 2)**, keine Erzengel. Beute `char_seq1_<pfad>` wird nirgends verbraucht. | `src/data/seq1Beyonder.js` |

**Story-Regeln für alles Neue:**
- Lebende Erzengel (Seq 1) gibt es nur: Starling, Ismay, Spieler. **Ausnahme (Seb 14.12.):** Rivalen dürfen im Endgame Seq 1 sein.
- Immer duzen. Sichtbare Begriffe: Pfadgänger/Pathwalker, Pfadgestalt/Path Form, Erzengel/Archangel, Rest/Remnant.
- Sequenz-System, Halbgott, Engel bleiben (Seb 01.12.).
- Keine neuen Speicherpunkte im Kampf, kein Schadensdeckel, Härte ist gewollt.

## 2. Der Vorschlag in einem Satz

**Kapitel 8 „Unter dem Fels“:** Nach Varrowmouth kehrst du nach Dunscar zurück, steigst in den alten Steinbruch
hinab, findest dort den dritten Rest (den Lehrer des Alten) und das Ritual, und am Ende sitzt du dem Alten gegenüber,
stürzt ihn oder verweigerst.

Damit schließt sich der Kreis zum EA-Ende: Dunscar ist der Ort, an dem du in K3 Starling besiegt hast, und dort, wo
die Leute dem Alten Brot gebracht haben, endet auch alles.

## 3. Der dritte Rest

**Problem:** Die Story sagt „drei Reste, einer fehlt“, und es darf keine neuen Erzengel geben.

**Vorschlag (empfohlen): Der Lehrer des Alten.** „Wo er es selbst gelernt hat“ heißt: Auch der Alte hatte einmal
jemanden, der ihm das Ritual zeigte. Der liegt unter dem Fels, tot, aber sein Rest ist nie genommen worden, weil
niemand tief genug kam. Ritual und dritter Rest liegen am selben Ort. Damit
- gibt es keinen neuen lebenden Erzengel,
- funktioniert es nach **jedem** K7-Ende (siehe 3.2),
- zahlt sich die Dunscar-Legende (Brot, Opfer) endlich aus: Die Opfer gingen nie an den Alten, sondern an das, was unter ihm liegt.

**Zusätzlich (optional): der Rivale als Erzengel.** Seb hat Seq 1 für Rivalen im Endgame erlaubt. Der Rivale hört von
den Resten und will selbst auf den Thron. Wer den Rivalen-Bogen mit „Bündnis für immer“ beendet hat, trifft ihn unter
dem Fels: Er bietet seinen eigenen Rest an (gleicher Pfad = kein Bruchrisiko) oder verlangt deinen. So bekommt der
Rivale endlich einen Platz im Spätspiel (Baustelle 7 aus der VM-Prüfung: „Rivale kommt in K7 nicht vor“).

> **Belegte Schwäche:** Der Rivalen-Bogen endet bei Seq 3 mit drei Ausgängen (`src/data/rivaleBogen.js`: Sieg =
> „für immer erledigt“, Bündnis, dritter Weg = „verlässt den Pfad“). Nur der Bündnis-Rivale lebt noch auf dem Pfad.
> Deshalb darf der Rivale **nicht** die einzige Quelle des dritten Rests sein, sonst ist Seq 0 für zwei von drei
> Ausgängen gesperrt. Darum: Lehrer als feste Quelle, Rivale als Bonus.

### 3.1 Bruchrisiko je Rest

Jeder Rest hat einen Pfad. Risiko je Rest:
- eigener Pfad: 0 %
- Nachbarpfad (`src/data/nachbarpfade.js`): niedrig (Vorschlag 10 %)
- fremder Pfad: hoch (Vorschlag 30 %)

Bricht ein Rest, ist er **nicht verloren** (sonst Sackgasse, weil es nur drei gibt). Stattdessen erwacht sein Echo
und du kämpfst gegen ihn (siehe 4, Stufe „Bruch“). Wer verliert, fällt zurück an den Eingang der letzten Tiefe,
die Reste bleiben, die Unruhe steigt stark. Auf Albtraum gilt wie immer: Niederlage löscht den Stand.

### 3.2 Nach jedem K7-Ende spielbar

| K7-Ende | Was du hast | Einstieg K8 |
|---|---|---|
| König (`k6_ende_koenig`) | Starling + Ismay | Normal: Dunscar, Abstieg |
| Würdig (`k6_ende_wuerdig`) | Starling + Ismay (geschenkt) | Wie König, Ismays Rest gilt als „geschenkt“: kein Bruchrisiko für ihn (Belohnung fürs geheime Ende) |
| Ismay (`k6_ende_ismay`) | **nichts**, Ismay nimmt Starlings Rest | Ismay ist mit zwei Resten selbst auf dem Weg unter den Fels. Du folgst ihr. Rückkampf in der Tiefe, ihr Sieg = Spielende wie gehabt, dein Sieg = beide Reste |

> **Belegte Schwäche:** Im Ismay-Ende nimmt sie `rest_koenig_starling` mit (`varrowmouthFinale.js`, `takes_items`).
> Ohne die Zeile oben wäre Seq 0 nach diesem Ende unmöglich.

## 4. Das Ritual „Unter dem Fels“

Muss nach der Seq-Regel (`dnd-seq321-plan`) **mindestens doppelt so schwer** wie Seq 1 und **funktional anders**
sein. Seq 1 war „langer Schritt + Kette + Grenz- und Engelswächter am Stück“. Seq 0 wird deshalb kein noch größerer
Lebensbalken, sondern ein **Abstieg mit Folgen**:

1. **Die sieben Tiefen.** Unter dem Steinbruch liegen sieben Ebenen, jede ein Nachhall eines Kapitels
   (Kettlegate-Kanal, Wexmoor-Moor, Dunscar-Schlacke, Himmelsstadt, Calderwick, Briarholt, Varrowmouth-Flut). Kurze
   Karten aus vorhandenen Tilesets, je Ebene ein Wächter aus dem eigenen Kapitel, gestärkt. Kein Speichern zwischen
   den Ebenen, nur am Eingang jeder Tiefe.
2. **Gläubige tragen dich.** Je Stadt, in der du Gläubige hast (`glaeubiger()`), brennt in ihrer Tiefe Licht: Der
   Wächter ist schwächer, und das Bruchrisiko aller Reste sinkt (Vorschlag: −1 % je Gläubigem, höchstens −20 %).
   Wer niemandem geholfen hat, steigt im Dunkeln. So zahlt sich das Helfen aus K1–K3 spät aus.
3. **Der Lehrer.** Am Grund liegt der Lehrer des Alten. Kein Kampf: Du liest die Inschrift (wie das Vorlesen in K7),
   das Ritual ist das, was er dem Alten beigebracht hat. Du nimmst seinen Rest.
4. **Bruch.** Du legst drei Reste in den Kreis. Für jeden Rest wird gewürfelt (3.1). Jeder gebrochene Rest wird zu
   einem Echo, das du besiegen musst (Starling-Echo, Ismay-Echo, Lehrer-Echo, alle mit Pfadgestalt). Im besten Fall
   0 Kämpfe, im schlimmsten drei am Stück. Das ist der Teil, auf den Härte und Gestalt-Regel (1× je Kampf, 4 Runden) passen.
5. **Gegenüber.** Der Alte erscheint. Die Wahl (siehe 6).

Koop: siehe Entscheidung 2. „Geh nicht allein hin“ passt dazu, dass dieses Ritual als einziges zu zweit geht.

## 5. Seq 0 im Kampf und als Gestalt

- **Gestalt:** neue Stufe `_s0` über `formStageKeys` in `src/core/Pathways.js` (Seq 0 → `_s0` → `_s2` → `_s3` → Grund).
  Nur Dateien + Registrierung in `assets.js`, wie bei Seq 3/2.
- **Fertigkeit:** je Pfad **eine** Gottesfertigkeit, nur in der Pfadgestalt, einmal je Kampf. Keine neue Kampfleiste.
- **Werte:** Sprung wie bei Seq 4/2 (`dnd-seq-qualitaet`). Die Gegner-Skala muss mitziehen, sonst ist der Rest des
  Kapitels leer. Balance mit Sim, aber Sebs Regel: Sim „unschaffbar“ allein ist kein Grund zum Abschwächen.
- **Nach dem Ritual** gibt es kaum noch Kämpfe. Seq 0 ist vor allem das Finale, keine neue Spielphase.

## 6. Das Ende: Gegenüber, Sturz oder Verweigern

Der Alte will ein Gegenüber. Drei Enden, alle mit eigenem Epilog und Abspann:

- **Gegenübersitzen:** Du wirst Seq 0 und nimmst den leeren Platz ein. Die Welt ändert sich sichtbar (Zeitung,
  Gebete, Kartenfarbe wie beim Weltwandel). Ruhiges, unheimliches Ende.
- **Stürzen (geheim, sehr schwer):** Du greifst den Alten an. Echter Bosskampf, kaum zu gewinnen. Sieg: Der Thron
  ist leer, du sitzt allein. Niederlage: normales Spielende mit eigener Tafel.
- **Verweigern:** Du zerbrichst die Reste. Kein Seq 0, die Linie der Erzengel endet mit dir. Menschliches Ende.

Wer „Würdig“ gespielt hat, bekommt im Gegenüber-Ende eine eigene Zeile von Ismay (sie „war es nie“).

## 7. Anbindung an bestehende Systeme

| System | Was es braucht |
|---|---|
| `data/seqHoch.js`, `core/SeqHoch.js` | Neuer Eintrag Seq 0, Schritttypen `tiefe`, `bruch`, `gegenueber` |
| `data/heimkehr.js`, `core/Heimkehr.js` | Gläubige je Stadt als Ritual-Bonus, Dunscar-Rückreise nach `k6_done` |
| `data/rivaleBogen.js`, `core/Rivale.js` | Bündnis-Rivale steigt nach K7 zu Seq 1 auf, Begegnung unter dem Fels |
| `data/varrowmouthFinale.js` | Übergang nach K8 hinter jedem Ende, Ismay-Ende als Verfolgung |
| `data/nachbarpfade.js` | Bruchrisiko |
| `core/Pathways.js`, `world/assets.js` | Gestalt `_s0` |
| Zeitung, Träume, Abspann, Erfolge, Chronik, Galerie, Bestiarium | je neue Einträge |
| `src/i18n/en/` | alles zweisprachig (Regel) |
| Tests | Sackgassen-, Verweis-, Schicksal-Test um K8 erweitern |

Was **nicht** angefasst wird: Kampfdaten der Briarholt-Engel (Sebs Bedingung), `char_seq1_<pfad>` bleibt ungenutzt
oder wird nur zur Nebenzutat (siehe Entscheidung offen unten).

## 8. Copyright (LotM)

Bewusst **vermeiden**, weil zu nah am Vorbild:
- ein eigener „Einzigartigkeits“-Gegenstand je Pfad als Voraussetzung für Seq 0,
- „wahrer Gott“ als Bezeichnung, Gläubige als „Anker“ mit Halt-/Wahnsinns-Mechanik (Seb hat eine Anker-Mechanik ohnehin abgelehnt),
- Kirchen-/Göttersysteme mit festen Pfad-Gottheiten.

Bei uns tragen Gläubige nur das Licht in der Tiefe und senken das Bruchrisiko; der Alte ist kein Pfadgott, sondern
eine eigene Figur ohne Pfad; Seq 0 heißt einfach „Sequenz 0“, die Figur „Gegenüber“.

## 9. Grafik-Bedarf (nur Liste, Prompts erst nach Sebs OK)

Boss-Sachen (immer erst Seb zeigen, mit Video):
1. Der Alte als Kampfblatt (nur fürs Sturz-Ende), 2 Phasen
2. Echos von Starling, Ismay, Lehrer (Umfärbung erlaubt? sonst 3 Blätter)
3. Auftrittsszenen: Alter erscheint, Lehrer am Grund, Ritualkreis bricht

Normal:
4. Pfadgestalt `_s0` für 10 Pfade (Karte + Kampf)
5. 7 Wächter der Tiefen (oder vorhandene Bosse gestärkt, dann 0)
6. Tileset/Kulisse „Unter dem Fels“ (Steinbruch, Tiefen-Übergänge), Kartenmarker
7. Icons: `rest_lehrer`, Ritualformel Seq 0, Gläubigen-Licht
8. Endbilder: 3 Enden + Koop-Varianten, Abspann-Hintergrund
9. Rivale in Seq-1-Gestalt (10 Pfade × 2 Varianten, oder Pfadgestalt nachnutzen)

## 10. Fahrplan nach dem Launch (Vorschlag)

1. Seb entscheidet die vier Punkte unten.
2. Story-Text K8 + unabhängige Story-Prüfung (frischer Thread + Codex), bevor gebaut wird.
3. Bau in Etappen: Übergang + Tiefen → Ritual/Bruch → Enden → Rivale → Grafik-Einbau.
4. Balance-Sim + Durchspiel-Bot K8.

## 11. Offene Entscheidungen für Seb

1. **Woher kommt der dritte Rest?** Empfehlung: Lehrer des Alten unter dem Fels (immer erreichbar), Rivale als Bonus.
2. **Koop: wer wird Seq 0?** Empfehlung: beide teilen das Ritual und werden beide Seq 0 (Fairness wie bei den zwei
   Rivalen), dafür wird für beide Pfade gewürfelt, also mehr Bruch-Echos. Alternative: einer sitzt gegenüber, der
   andere wird seine Hand.
3. **Wofür zählen Gläubige?** Empfehlung: Licht in der Tiefe + weniger Bruchrisiko. Alternative: Mindestzahl als Pflicht.
4. **Welche Enden?** Empfehlung: Gegenübersitzen, Stürzen (geheim), Verweigern.

Kleinere offene Punkte: Was wird aus `char_seq1_<pfad>` (Vorschlag: Nebenzutat des Seq-0-Tranks)? Weiterspielen
nach dem Ende wie nach K7?
