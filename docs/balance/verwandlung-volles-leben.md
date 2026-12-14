# Heilung bei der Verwandlung (Seb 07.12. / 14.12.2026)

Nach einer Verwandlung heilt der Gegner. Vorher behielt er seine 50 % bzw. 40 % und fiel nach einem Hieb.

- **Gilt für:** die zweite Phase (`phase2`, bei 50 % Leben) und die Verwandlung in Rage (`RAGE_VERWANDLUNG` = Kampfblätter `BOSS_FORMS`, bei 40 %).
- **Seb 14.12.:** Die Heilung gibt es immer, wie weit sie geht, ist Balance je Boss. Die Werte stehen in `src/core/kampfWerte.js` `VERWANDLUNG_HEIL`. Der Balken steigt auf diesen Anteil des maximalen Lebens, Standard 100 %.
- **Volles Leben obendrauf:** Das Gesamtleben wird nicht ausgeglichen (Seb 07.12.).
- **Ausgenommen:** Ritual-Wächter (`hg_*waechter_*`) verwandeln sich nicht, ihre zweite Phase ist nur ein Angriffswechsel (Seb).
- **Folgekämpfe:** Folgekämpfe (`on_win.combat`, z. B. Starling K1 Sternwarte, Starling K3 Gestalt, Starling am Thron → Gestalt) hatten schon immer volles Leben.
- **Text:** „Die Verwandlung heilt alle Wunden.“ bzw. „… einen Teil der Wunden.“ (EN in `src/i18n/en/gestalt_kampf.json`).

## Heilwerte

| Boss | Heilung auf | Grund |
|---|---|---|
| Standard (Rost-Vater, Schleier-Mutter, Auf-Schaffner, Schlackengrube, Hüter, Starling K3 Gestalt, Wetherby, Sammler, Schaffner K6) | 100 % | Sim-Siege unverändert, nur mehr Runden |
| Miss Wren, Miriam, Dreizehnter Gast | 75 % | Lernbosse K1; Starling (zwei Kämpfe) bleibt der härteste Boss des Kapitels; bei 100 % verliert der Gast Siege |
| Leuchtfeuer | 65 % | Brandt folgt ohne Rast |
| Brandt (alle drei Enden), Sektenhäupter | 65 % | Schon die längsten Kämpfe in K2; bei 100 % Brandt 38 → 32/45 Siege, 15 Runden |
| Rivalen (alle Stufen) | 65 % | Kommen immer wieder (bis einmal am Tag) |
| Starling am Thron (hs2_starling) | 65 % | Danach folgt noch seine Gestalt |
| Engel des Thrones (hs2_engel_1–3) | 60 % | Laterne, Faden und Uhr sollen ihn auf Seq 2 allein meistens schlagen (seq2_engel_balance); schon bei 65 % kippt die Laterne |
| Wrackmutter, Leuchtfeuerwächter, Pegelherrin | 65 % | Kette ohne Rast; bei 75 % kommt Laterne allein (Seq 2) im Varrowmouth-Durchspiel nicht an der Wrackmutter vorbei, bei 65 % braucht sie bis zu 4 Versuche an der Pegelherrin |
| Ismay als Königin | 65 % | Das Duell hat keinen zweiten Versuch; mit 75 % verliert der alte Spielstand vom 27.11. |
| Seq-1-Pfadgänger (s1b) | 75 % | Endspiel; Sim unverändert |

## Sim (Siege von 45 und Runden im Schnitt, `node tools/balance/verwandlung-heilung.mjs --anteile 0,1,v`)

Teams wie hu-szenarien (10 Pfade + 5 Paare, 3 Seeds, Gestalt/Artefakte), inklusive Folgekämpfen. Die Spalte „Vorschlag“ ist vor dem Absenken von Engel, Varrowmouth und Ismay auf 60/65 % gemessen; die Sim gewinnt diese Kämpfe schon bei 100 % fast immer, den Ausschlag gaben die Durchspiel-Tests.

| Kampf | Seq | ohne Heilung | 100 % | Vorschlag |
|---|---|---|---|---|
| miss_wren | 8 | 45 (4.9) | 45 (7.5) | 45 (6.7) |
| miriam | 8 | 45 (5.0) | 45 (7.6) | 45 (6.7) |
| dreizehnter_gast | 8 | 45 (4.8) | 43 (7.3) | 45 (6.4) |
| leuchtfeuer | 5 | 45 (3.0) | 45 (4.8) | 45 (3.8) |
| wx_brandt_* | 5 | 38 (11.0) | 32 (15.3) | 37 (12.6) |
| enemy_sk_*_haupt | 5 | 34 (17.8) | 28 (23.4) | 32 (19.2) |
| auf_schaffner | 4 | 45 (1.8) | 45 (3.2) | 45 (3.2) |
| sg_schlackenvorhauer | 4 | 45 (2.6) | 45 (4.8) | 45 (4.8) |
| dan_hueter_boss | 4 | 45 (8.6) | 45 (14.1) | 45 (14.1) |
| rivale_eisen_4 / laterne_4 | 4 | 43 / 43 | 41 / 40 | 43 / 41 |
| k4s_wetherby | 3 | 45 (3.4) | 45 (6.1) | 45 (6.1) |
| k5s_sammler | 3 | 44 (3.7) | 44 (6.4) | 44 (6.4) |
| hs2_engel_3 | 2 | 45 (5.8) | 43 (9.9) | 43 (9.9) |
| hs2_starling (+ Gestalt) | 2 | 39 (11.1) | 36 (17.2) | 37 (13.1) |
| wrackmutter | 2 | 45 (5.1) | 45 (8.3) | 45 (6.7) |
| leuchtfeuerwaechter | 2 | 44 (6.6) | 44 (10.3) | 44 (8.6) |
| pegelherrin | 2 | 45 (6.6) | 44 (11.3) | 45 (8.9) |
| ismay_koenigin | 1 | 45 (3.5) | 45 (6.2) | 45 (5.0) |

Starling K3 (ds_starling) und die Seq-1-Pfadgänger (s1b) verliert die Sim mit und ohne Heilung gleich (Starling K3 gewollt; s1b schon vorher 0/45 mit dem Grundgerüst).

## Angepasste Test-Kits

Die alten Prüfkämpfe waren ohne Heilung auf Kante gebaut (Leuchtfeuer gewonnen mit 5 Nerven übrig, Miss Wren mit 15 Leben). Jede Heilung kippte sie, deshalb wurden die Kits angepasst. Die Ziele selbst sind unverändert.

- **Leuchtfeuer und Brandt (kapitel2):** 2 Riechsalz (bei Crane und im Pfandhaus zu haben), benutzt unter 25 Nerven. Brandt mit 65 %: gewonnen in 9 Runden (Seb-Ziel 6–10). Selbst mit 100 % wären es 11 Runden.
- **Durchspiele:** Gesamt-Durchspiel (tests/durchspiel_gesamt) 16× grün mit dem ersten Vorschlag, mit den endgültigen Werten 7× grün (ganze Testsuite 2.500 grün). Varrowmouth-Durchspiel (beide Enden, allein und Koop) und alte Spielstände grün.
- **Miss Wren (nerven):** Wie in scaling.test.js mit der Ossuarklinge statt dem Schlagstock. Mit Schlagstock dauerte der Kampf 17 Runden, und ihre Wut (ramp) tötete dann.
