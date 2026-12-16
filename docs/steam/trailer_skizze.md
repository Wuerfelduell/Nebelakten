# Trailer-Skizze K1–K3 (Stand 16.12.2026)

Grundlage ist der Rohschnitt vom 06.12. (67 s, Projektordner `steam/trailer/`, Schnittplan dort). Seitdem hat sich im Spiel viel getan, was der Trailer noch nicht zeigt: Boss-Auftritte mit Zwischenbildern, das härtere Spiel, der Stempel beim Lösen, Starling am Endbahnhof als EA-Ende. Diese Skizze baut darauf auf. Ziel 75–85 s, Steam-Grenze für den ersten Trailer sind 60–90 s.

## Ton und Bogen

Drei Teile wie ein Fall: **Rätsel** (ruhig, Nebel, Fragen) → **Gefahr** (Musik kippt, Kämpfe, Bosse, „Die Stadt will dich tot“) → **Aufstieg** (Trank, Starling, Logo). Text kurz, immer im Kinobalken unten, nie über dem Spiel. Du-Form, DE und EN.

## Ablauf

| Zeit | Bild | Take | Text DE | Text EN | Musik |
|---|---|---|---|---|---|
| 0:00–0:05 | Nebel über Ashgrove am Tag | `nebelgasse` (da) | In Kettlegate erlöschen die Laternen. | In Kettlegate, the lanterns are going out. | titel, leise |
| 0:05–0:09 | Geistsicht an der Brücke | `geistsicht` (da) | Sieh, was andere nicht sehen. | See what others cannot. | titel |
| 0:09–0:14 | Greta im Gespräch (Vollbild) | `greta` (da) | – | – | titel |
| 0:14–0:21 | Fallakte: Verknüpfen → Stempel „Spur bestätigt“ | `fallwand` **neu aufnehmen** (Stempel gibt es seit 11.12.) | Zieh deine eigenen Schlüsse. | Draw your own conclusions. | titel |
| 0:21–0:25 | Altmarkt mit Passanten | `altmarkt` (da) | Jede Aussage hat eine Quelle. Auch die falschen. | Every statement has a source. Even the false ones. | titel aus |
| 0:25–0:26 | Schwarz, ein Schlag | – | – | – | Stille |
| 0:26–0:31 | Boss-Auftritt (z. B. Miss Wren oder Brandt, Zwischenbilder) | **neu:** Boss-Szene aufnehmen | – | – | boss, harter Einsatz |
| 0:31–0:38 | Kampf im Lagerhaus, Taktleiste, Ausweichen | `chorfanatiker` (da) | Rundenkämpfe mit Taktgefühl. Jeder Fehler kostet. | Turn-based fights with timing. Every mistake costs. | boss |
| 0:38–0:42 | Wexmoor im Regen (Salzmarkt) | **neu:** `wexmoor` auf Salzmarkt umstellen (Screenshot-Ort) | Drei Städte. Jede will dich tot. | Three cities. Each one wants you dead. | boss |
| 0:42–0:45 | Bahnhof Wexmoor, Lok | `bahnhof` (da) | – | – | boss |
| 0:45–0:49 | Kalkmarkt Dunscar | `kalkmarkt` (da) | – | – | boss |
| 0:49–0:53 | Zwei Ermittler am Kanal | `koop` (da) | Allein oder zu zweit. | Solo or together. | boss |
| 0:53–0:57 | Erster Trank, goldener Wirbel (3× Ausschnitt) | `aufstieg` (da) | Trink den Trank. Werde Pfadgänger. | Drink the potion. Become a Pathwalker. | boss leiser |
| 0:57–1:05 | Starling am Endbahnhof, Verwandlung (Zwischenbilder `k3_starling/verwandlung`) | **neu:** `starling_endbahnhof` + Szene | Er wartet am Ende der Linie. | He is waiting at the end of the line. | boss, Höhepunkt |
| 1:05–1:06 | Schwarz | – | – | – | Schlag, dann Stille |
| 1:06–1:14 | Logo auf Nebel | – | Early Access · Kapitel 1–3 / Jetzt auf die Wunschliste | Early Access · Chapters 1–3 / Wishlist now | fall_geloest |

## Was neu aufgenommen werden muss

1. `fallwand` neu (Stempel „Spur bestätigt“ und GELÖST-Stempel). Gleiche Szene, nur neu drehen.
2. Eine Boss-Szene (Auftritt mit Zwischenbildern). Empfehlung: Miss Wren (K1) oder Brandt (K2), weil beide von Seb freigegeben sind und nicht den Starling-Höhepunkt vorwegnehmen.
3. `starling_endbahnhof`: Kampf `ds_starling` am Endbahnhof statt Sternwarte (K1). Der K1-Starling bleibt als Reserve.
4. `wexmoor` vom Oberstadt-Take auf den Salzmarkt (heller, mehr Leben). Der Oberstadt-Take hatte unten einen schwarzen Rand.

Für 3 und 4 reicht ein neuer Eintrag in `tools/trailer/szenen.mjs`. Für 2 muss das Skript die Boss-Szene auslösen (im Spiel `BossSzene`, Zuordnung in `src/data/bossSzenen.js`); das ist ein kleiner Zusatz, noch nicht gebaut.

## Offen für Seb

- „Jede will dich tot“ passt zur gewollten Härte, ist aber deutlich. Alternative: „Jede verbirgt etwas.“ (alter Text).
- „lokal und online“ wieder in den Koop-Text, wenn der Online-Koop im Steam-Build zum Start sicher läuft (Plan 05.12.: Supabase-Koop auch im Steam-Build). Bis dahin „Allein oder zu zweit.“
- Länge: Mit 74 s bleibt Luft für einen zweiten Boss-Auftritt oder eine längere Starling-Szene.
