# Boss nach Verwandlung mit vollem Leben (Seb 07.12.2026)

Nach einer Verwandlung steht der Gegner wieder mit vollem Leben da (vorher behielt er seine 50 % bzw. 40 % und fiel nach einem Hieb).

- Zweite Phase (`phase2`, bei 50 % Leben) und Verwandlung in Rage (`RAGE_VERWANDLUNG` = Kampfblätter `BOSS_FORMS`, bei 40 %).
- Volles Leben obendrauf, kein Ausgleich des Gesamtlebens (Seb).
- Ausgenommen: Ritual-Wächter (`hg_*waechter_*`, keine Verwandlung; Seb).
- Vorerst ausgenommen: alles ab K4 (`SPAET_OHNE_HEILUNG`). Seb testet das Spätspiel selbst; mit Heilung schaffte der Durchspiel-Bot Starling am Thron und die Wrackmutter nicht mehr sicher.
- Folgekämpfe (`on_win.combat`, z. B. Starling K1 Sternwarte, Starling K3 Gestalt) hatten schon immer volles Leben.

Damit heilen: miriam, dreizehnter_gast, miss_wren, leuchtfeuer, rost_vater, schleier_mutter, die drei Sektenhäupter, auf_schaffner, die vier Schlackengruben-Gegner, dan_hueter_boss, ds_starling_gestalt, die drei Brandt-Varianten.

## Sim (vorher → nachher)

hu-szenarien-Teams (10 Pfade + 5 Paare, 3 Seeds, Profil normal):

| Gegner | Seq | Siege vorher | nachher | Runden vorher | nachher |
|---|---|---|---|---|---|
| miss_wren | 8 | 44/45 | 33/45 | 6.2 | 9.3 |
| miriam | 8 | 44/45 | 39/45 | 6.1 | 9.4 |
| dreizehnter_gast | 8 | 42/45 | 27/45 | 6.1 | 9.2 |
| rost_vater / schleier_mutter | 8 | 45/45 | 45/45 | 2.7 | 3.9 |
| leuchtfeuer | 5 | 43/45 | 44/45 | 3.6 | 5.6 |
| wx_brandt_rein | 5 | 23/45 | 9/45 | 10.9 | 13.0 |
| enemy_sk_asche_haupt | 5 | 37/45 | 23/45 | 8.8 | 11.6 |

hv-staerke (8 Seeds): Brandt solo 5/8 → 4/8, im Koop 4/8 → 2/8; Aschenhaupt solo 5/8 → 1/8; Leuchtfeuer mit Partner 8/8 → 8/8 (4,0 → 5,9 Runden). Starling K3 (ds_starling) verliert der Bot schon im ersten Kampf (gewollt: auch die Niederlage führt weiter).
