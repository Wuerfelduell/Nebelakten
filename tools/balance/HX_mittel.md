# Heilmittel und defensive Ausrüstung

## Heilung je Einsatz und Runde

Jede Tabellenzeile kostet ein Stück aus dem persönlichen Inventar und 0 Konzentration. Pro stehendem Spieler ist ein Gegenstand je Runde möglich. Bei vollem Vorrat und genügend fehlenden LP entspricht die Heilung je Runde der Heilung je Einsatz. Bei leerem Vorrat beträgt sie 0. Die Spalte nennt die wirksame Basis aus den fertig geladenen Spielinhalten. Ein Marktpreis wäre zusätzlich von Händler und Käuferrabatten abhängig. Quellen: `src/core/CombatFertigkeit.js:72`, `src/core/CombatFertigkeit.js:88`, `src/core/CombatFertigkeit.js:400`, `src/core/Party.js:22`, `src/data/buildContent.js:194`, `src/data/buildContent.js:204`.

Tatsächliche LP = Minimum aus fehlendem Leben und `max(1, round(Basis × heal_bonus × örtlicher Heiltrankfaktor))`. Eine Heilsperre kann 0 ergeben. Sämtliche unten aufgeführten Heilmittel benutzen denselben Rechenweg, auch Verbände und Essen. Ein vergifteter Brunnen setzt den Ortsfaktor auf 0,5. Die Quelle `heal_bonus` verstärkt diese Mittel. Aktive Pfadheilung, Lebensraub, Reliktheilung und Torfschicht haben eigene Formeln. Quellen: `src/core/GameState.js:896`, `src/core/GameState.js:942`, `src/core/Sekten.js:200`, `src/data/packs/sekten/daten.json:531`, `src/core/CombatFertigkeit.js:131`, `src/core/CombatFertigkeit.js:352`, `src/core/CombatRunde.js:109`.

| Verbrauchsgut | Basis-LP/Einsatz | Wirksame Quelle |
|---|---:|---|
| Verband (`verband`) | 12 | `src/data/items.json:27` |
| Fenwicks Tonikum (`tonikum`) | 25 | `src/data/items.json:33` |
| Mauds Gewürzwein (`gewuerzwein`) | 18 | `src/data/items.json:71` |
| Flasche Moorwasser (`moorwasser`) | 12 | `src/data/wilds.json:1605` |
| Rostwasser (`rostwasser`) | 15 | `src/data/factions.json:201` |
| Zunders Moortee (`moortee`) | 12 | `src/data/wexmoor.json:16355` |
| Salzbrot (`salzbrot`) | 20 | `src/data/wexmoor.json:16363` |
| Rufpastille (`k2g_rufpastille`) | 30 | `src/data/preisAbgleich.js:28` |
| Schreinbrühe (`k2g_schreinbruehe`) | 60 | `src/data/preisAbgleich.js:29` |
| Kalkpastille (`k3o_kalkpastille`) | 8 | `src/data/packs/k3_orte/items.json:8` |
| Schichttee (`k3o_schichttee`) | 35 | `src/data/haendlerAbgleich.js:27` |
| Filzverband (`k3o_filzverband`) | 60 | `src/data/haendlerAbgleich.js:26` |
| Nahtbalsam (`k3h_hilfe_faden`) | 60 | `src/data/preisAbgleich.js:44`, `src/data/preisAbgleich.js:146` |
| Laugenumschlag (`k3h_hilfe_kessel`) | 60 | `src/data/preisAbgleich.js:44`, `src/data/preisAbgleich.js:146` |
| Griffsalbe (`k3h_hilfe_eisen`) | 60 | `src/data/preisAbgleich.js:44`, `src/data/preisAbgleich.js:146` |
| Torfkompresse (`k3h_hilfe_sq_moor`) | 60 | `src/data/preisAbgleich.js:44`, `src/data/preisAbgleich.js:146` |
| Verbeulter Fingerhut (`fa2_los_fingerhut`) | 18 | `src/data/packs/fahrende_auktion/lose.json:873`, `src/data/fahrendeAuktion.js:20` |
| Letzte Fadenspule (`fa2_los_spule`) | 24 | `src/data/packs/fahrende_auktion/lose.json:965`, `src/data/fahrendeAuktion.js:20` |
| Kalter Handwärmer (`fa2_los_handwaermer`) | 30 | `src/data/packs/fahrende_auktion/lose.json:1057`, `src/data/fahrendeAuktion.js:20` |
| Setzerbrot (`vi_v_setzerbrot`) | 120 | `src/data/preisAbgleich.js:34` |
| Pfirsichsud (`vi_v_pfirsichsud`) | 260 | `src/data/preisAbgleich.js:38` |
| Dampfkompresse (`vi_v_dampfkompresse`) | 90 | `src/data/preisAbgleich.js:36` |
| Wegzehrung im Tuch (`vi_v_wegzehrung`) | 160 | `src/data/preisAbgleich.js:37` |
| Starkes Riechsalz (`vi_v_riechsalz_stark`) | 30 | `src/data/preisAbgleich.js:39` |
| Bitterwasser (`vi_v_bitterwasser`) | 60 | `src/data/preisAbgleich.js:35` |
| Palmhaus-Dattel (`bho_palmhausdattel`) | 8 | `src/data/packs/k5_orte/items.json:29` |
| Heiße Kastanien (`fs_laternennacht_kastanien`) | 5 | `src/data/packs/feste_leben/items.json:32` |
| Bratapfel (`fs_laternennacht_apfel`) | 6 | `src/data/packs/feste_leben/items.json:48` |
| Räucherfisch (`fs_salzsegen_raeucherfisch`) | 8 | `src/data/packs/feste_leben/items.json:72` |
| Kahnbrühe (`fs_salzsegen_bruehe`) | 5 | `src/data/packs/feste_leben/items.json:88` |
| Salzbrot (`fs_salzsegen_brot`) | 4 | `src/data/packs/feste_leben/items.json:96` |
| Quellwasser (`fs_salzsegen_wasser`) | 3 | `src/data/packs/feste_leben/items.json:120` |
| Pausenstulle (`fs_schichtwechsel_stulle`) | 6 | `src/data/packs/feste_leben/items.json:160` |
| Salzgurke (`fs_schichtwechsel_gurke`) | 4 | `src/data/packs/feste_leben/items.json:176` |
| Kalkfreies Wasser (`fs_schichtwechsel_wasser`) | 3 | `src/data/packs/feste_leben/items.json:184` |
| Trockenfisch (`vmi_trockenfisch`) | 160 | `src/data/varrowmouth.js:97` |
| Reeder-Tinktur (`vmi_reeder_tinktur`) | 420 | `src/data/varrowmouth.js:99` |
| Nebelsud (`sud_nebelsud`) | 12 | `src/data/sude.js:13` |
| Dreikraut (`sud_dreikraut`) | 10 | `src/data/sude.js:26` |
| Kalkverband (`dsh_verbandrolle`) | 50 | `src/data/dunscarAusbau.js:17` |
| Schichttonikum (`dsh_schichttonikum`) | 110 | `src/data/dunscarAusbau.js:19` |
| Kalkmilch-Elixier (`dsh_kalkelixier`) | 260 | `src/data/dunscarAusbau.js:21` |
| Bruchhonig (`dsh_honigtopf`) | 60 | `src/data/dunscarAusbau.js:23` |
| Geisterblumen-Destillat (`dsh_geisterblume`) | 40 | `src/data/dunscarAusbau.js:33` |
| Schichtbrot (`dsh_reisebrot`) | 30 | `src/data/dunscarAusbau.js:35` |
| Kalkkäse (`dsh_hartkaese`) | 45 | `src/data/dunscarAusbau.js:37` |

Eisensud wirkt als Schutzmittel: ×0,85 erlittener LP-Schaden für 90 Sekunden Weltzeit, ein Gegenstand pro Einsatz. Dieselbe Quelle erneuert die Dauer. Ein bereits aufgebauter Schild verbraucht sich vor dieser Schadensminderung. Beim automatisch verbrauchten Ritual-Moorwasser wird lediglich eine Flasche abgezogen. Nur manuelles Trinken löst die Gegenstandsheilung aus und deckt die nächste Ritualrunde. Quellen: `src/data/sude.js:17`, `src/core/Sude.js:78`, `src/core/Talents.js:248`, `src/core/CombatGegner.js:345`, `src/core/CombatFertigkeit.js:408`, `src/core/CombatFertigkeit.js:481`.

## Ausrüstung und Artefakte

Unmittelbar wirksame defensive Basiswerte nach dem Zusammenführen der Inhaltspakete. H bezeichnet den Faktor für Heilmittel, D den Faktor für tatsächlich durchgekommenen LP-Schaden, LP den additiven Beitrag zum Höchstleben. Über die LP-Grundlage wirken auch Lebensboni auf skalierende Pfadschilde und Moorheilung. Der Wert gilt kontinuierlich, die Einsatzkosten pro Runde betragen 0. Pro Kopf-, Mantel- und Amulettplatz zählt ein angelegtes Stück. Jedes mitgeführte aktive Artefakt zählt je ID einmal, unabhängig von der Stückzahl. Aktive Launen, Bindung und Reliktvererbung können Basiswerte verändern. Quellen: `src/core/Gear.js:8`, `src/core/Gear.js:13`, `src/core/Artifacts.js:93`, `src/core/Artifacts.js:103`, `src/core/Launen.js:125`, `src/core/Pathways.js:434`, `src/core/Pathways.js:476`, `src/core/CombatFertigkeit.js:131`.

### Artefakte

| Gegenstand | H | D | LP | Quelle |
|---|---:|---:|---:|---|
| Atemperle der Taucherin | 0,6 | – | – | `src/data/pathways.json:1773` |
| Blutsalz-Phiole | 0,7 | – | – | `src/data/pathways.json:1808` |
| Knöchelring des Preisboxers | – | 1,15 | – | `src/data/pathways.json:1839` |
| Trommelfell des Ausrufers | – | 1,1 | – | `src/data/pathways.json:1875` |
| Glasnerv | – | 1,25 | – | `src/data/pathways.json:1896` |
| Moorzunder | – | – | -12 | `src/data/pathways.json:1953` |
| Uhr des Ertrunkenen | – | 1,1 | – | `src/data/pathways.json:1985` |
| Augenbinde der Schwester Odile | – | – | -15 | `src/data/pathways.json:2039` |
| Bleiamulett aus Zelle 9 | 0,5 | 0,7 | – | `src/data/pathways.json:2054` |
| Kette aus Moorzähnen | – | 1,3 | 10 | `src/data/pathways.json:2116` |
| Der hungrige Ring | 2 | 1,15 | 10 | `src/data/pathways.json:2147` |
| Die stille Glocke | – | – | -12 | `src/data/pathways.json:2223` |
| Krone aus Kupferdraht | – | – | 25 | `src/data/pathways.json:2245` |
| Splitter der Leuchtturmlinse | – | – | -8 | `src/data/pathways.json:2389` |
| Das alte Torfmesser | 1,25 | – | – | `src/data/pathways.json:2442` |
| Die Amtskette des Ertrunkenen | – | – | 10 | `src/data/pathways.json:2471` |
| Mutter Sedges Täfelchen | 1,2 | – | – | `src/data/pathways.json:2523` |
| Brosche der Nachtwache | – | – | -10 | `src/data/pathways.json:2556` |
| Rußiger Fingerhut | – | 1,2 | – | `src/data/pathways.json:2634` |
| Salzrosenkranz | – | 0,8 | – | `src/data/pathways.json:2653` |
| Doppelter Trauring | 1,6 | – | 15 | `src/data/pathways.json:2705` |
| Gläsernes Ohr | – | – | -12 | `src/data/pathways.json:2743` |
| Spiegelmünze | – | 1,15 | – | `src/data/pathways.json:2842` |
| Gespinst aus Sternlicht | – | 1,1 | -12 | `src/data/pathways.json:2899` |
| Gläserner Federkiel | – | – | -10 | `src/data/pathways.json:2930` |
| Herzkerze | 1,5 | – | – | `src/data/pathways.json:2944` |
| Perlenpaar der Ertrunkenen | – | 0,85 | 20 | `src/data/pathways.json:2975` |
| Glühende Glocke | – | 1,15 | – | `src/data/pathways.json:3096` |
| Ring für den siebten Finger | – | – | -15 | `src/data/pathways.json:3149` |
| Metronom ohne Feder | – | 1,15 | – | `src/data/pathways.json:3187` |
| Schlagzähler des Preisboxers | – | 1,25 | – | `src/data/pathways.json:3215` |
| Die hohle Krone | 0,5 | 1,3 | -30 | `src/data/pathways.json:3243` |
| Der Gedankenkäfig | verboten | – | – | `src/data/pathways.json:3346` |
| Das zweite Herz | 0,7 | – | – | `src/data/pathways.json:3428` |
| Uhrwerkherz | – | – | -10 | `src/data/pathways.json:3570` |
| Kerze der Nachtwache | – | – | -15 | `src/data/pathways.json:3726` |
| Zahnrad der Schlafwandlerin | 0,8 | – | – | `src/data/pathways.json:3766` |
| Fiebermünze | – | 1,15 | – | `src/data/pathways.json:3801` |
| Rücklaufbecher | 1,25 | – | – | `src/data/packs/sequenzen/artefakte.json:52` |
| Stegbolzen | – | – | 28 | `src/data/packs/sequenzen/artefakte.json:73` |
| Torfsiegel der Herkunft | – | 0,9 | – | `src/data/packs/sequenzen/artefakte.json:115` |
| Der Brautkranz | 1,2 | – | -8 | `src/data/packs/k2_orte/artifacts.json:16` |
| Die Zeugenklammer | – | – | -10 | `src/data/packs/k2_gilde/items.json:48` |
| Die Nachhallspule | – | 1,15 | – | `src/data/packs/k2_gilde/items.json:76` |
| Hemmschuh am Band | – | 0,9 | – | `src/data/packs/k3_handel/items.json:234` |
| Kalter Ofenlöffel | 1,25 | – | – | `src/data/packs/k3_handel/items.json:257` |
| Leerer Trichterring | – | – | -4 | `src/data/packs/k3_handel/items.json:310` |
| Kalkherz | – | – | 80 | `src/data/dunscarZirkel.js:39` |
| Rohrpostkapsel ohne Absender | – | 1,1 | – | `src/data/dunscarZirkel.js:47` |
| Auge des Stellwerks | 0,75 | 0,85 | – | `src/data/dunscarZirkel.js:51` |
| Sanduhr, die rückwärts läuft | – | – | -60 | `src/data/dunscarZirkel.js:55` |
| Spiegel ohne Gestern | – | 1,3 | – | `src/data/dunscarZirkel.js:57` |
| Walze, die dein Herz spielt | 1,5 | – | 150 | `src/data/dunscarZirkel.js:59` |
| Nebelherz der Ersten Schwelle | – | 0,7 | 60 | `src/data/dunscarZirkel.js:63` |
| Schwarzes Lohnherz | 0,8 | – | 50 | `src/data/dunscarZirkel.js:65` |
| Krone der Sieben Schichten | – | 0,75 | 120 | `src/data/dunscarZirkel.js:69` |
| Flüstermuschel | – | – | -8 | `src/data/vorratStuecke.js:109` |
| Totenuhr | – | – | -15 | `src/data/vorratStuecke.js:111` |
| Runenknochen | 0,8 | – | – | `src/data/vorratStuecke.js:113` |
| Angelaufener Ritualkelch | 1,4 | – | – | `src/data/vorratStuecke.js:115` |
| Blinder Spiegel | – | 1,08 | – | `src/data/vorratStuecke.js:119` |
| Sternenscherbe | – | – | 50 | `src/data/vorratStuecke.js:123` |
| Dornenkrone | – | 1,15 | – | `src/data/vorratStuecke.js:127` |
| Türkiser Augentalisman | – | 0,9 | – | `src/data/vorratStuecke.js:129` |
| Opferkerze mit schwarzer Flamme | – | – | -25 | `src/data/vorratStuecke.js:131` |
| Salzspange | 0,75 | – | – | `src/data/packs/fasserin/rezepte.json:122` |
| Pfahlherz | – | – | 12 | `src/data/packs/fasserin/rezepte.json:136` |
| Funke unter Perlmutt | – | 1,15 | – | `src/data/packs/fasserin/rezepte.json:274` |
| Knochenkiel | – | – | -8 | `src/data/packs/fasserin/rezepte.json:295` |
| Moorkrone | – | 0,92 | – | `src/data/runde9.js:18` |
| Kernphiole | – | 0,9 | – | `src/data/runde9.js:19` |
| Wachssiegel | 0,95 | – | 10 | `src/data/runde9.js:34` |
| Reif der letzten Marke | – | 0,92 | – | `src/data/benannte.js:10` |
| Reif aus Filtergaze | 0,9 | – | 10 | `src/data/benannte.js:14` |
| Flutkompass | – | – | -5 | `src/data/packs/sekten/gegner.json:104` |
| Chorstimmgabel | – | 1,1 | – | `src/data/packs/sekten/gegner.json:135` |
| Der falsche Fahrplan | – | – | 60 | `src/data/preisAbgleich.js:107` |
| Die Gärtnerschnur | 1,8 | 1,1 | 80 | `src/data/preisAbgleich.js:111` |
| Das Bremserseil | – | 0,8 | – | `src/data/preisAbgleich.js:119` |
| Die Kurglocke | – | 1,15 | – | `src/data/preisAbgleich.js:123` |
| Kranz der freien Pause | – | – | 2 | `src/data/packs/feste_leben/artefakte.json:24` |
| Splitter der Krone | – | – | 100 | `src/data/calderwickZirkel.js:63` |
| Aschequittung | – | 0,7 | 120 | `src/data/calderwickZirkel.js:65` |
| Feder vom ersten Sturz | 0,75 | – | – | `src/data/calderwickZirkel.js:67` |
| Kassenbuch der Gefallenen | – | 1,15 | – | `src/data/calderwickZirkel.js:69` |
| Zweiter Fahrschein | – | – | -80 | `src/data/calderwickZirkel.js:71` |
| Herz des ersten Sturzes | – | 0,8 | 150 | `src/data/calderwickZirkel.js:73` |
| Brandts Siegelring | – | – | 30 | `src/data/starlingBogen.js:55` |

### Kleidung und Schmuck

| Gegenstand | H | D | LP | Quelle |
|---|---:|---:|---:|---|
| Wollmantel | – | – | 3 | `src/data/items.json:241` |
| Gewachster Ölmantel | – | 0,95 | – | `src/data/items.json:256` |
| Revier-Umhang | – | – | 2 | `src/data/items.json:311` |
| Schwerer Ledermantel | – | 0,88 | – | `src/data/items.json:326` |
| Moormantel | – | 0,9 | 4 | `src/data/items.json:377` |
| Gießermantel | – | 0,85 | – | `src/data/items.json:398` |
| Constable-Helm | – | 0,94 | – | `src/data/items.json:480` |
| Schnabelmaske | 1,2 | – | – | `src/data/items.json:561` |
| Geweihreif | – | – | 4 | `src/data/items.json:629` |
| Kesselphiole | 1,2 | – | – | `src/data/items.json:709` |
| Eisenring am Lederband | – | – | 5 | `src/data/items.json:725` |
| Rangiermantel | – | 0,83 | – | `src/data/packs/k3_handel/items.json:40` |
| Kupplungsring | – | – | 30 | `src/data/haendlerAbgleich.js:25` |
| Nebelpanzer der Toten Schicht | – | 0,85 | 110 | `src/data/dunscarZirkel.js:98` |
| Samtmantel des Bankdirektors | – | – | 60 | `src/data/dunscarZirkel.js:101` |
| Kalkhelm der Stollenwache | – | 0,85 | – | `src/data/dunscarZirkel.js:104` |
| Amtskette der Dunscar-Bank | 1,4 | – | 80 | `src/data/dunscarZirkel.js:110` |
| Dicker Moorschal | – | – | 6 | `src/data/vorratStuecke.js:73` |
| Leder-Atemmaske | – | 0,92 | – | `src/data/vorratStuecke.js:82` |
| Kettenhaube der Bahnwache | – | – | 18 | `src/data/vorratStuecke.js:84` |
| Kurhaube | – | – | 220 | `src/data/preisAbgleich.js:67` |
| Fuhrmannshut | – | – | 180 | `src/data/preisAbgleich.js:69` |
| Druckerschurz | – | 0,85 | 100 | `src/data/preisAbgleich.js:70` |
| Dampfmantel | – | – | 300 | `src/data/preisAbgleich.js:71` |
| Reisepelerine | – | – | 130 | `src/data/preisAbgleich.js:72` |
| Rohrpostkapsel am Band | – | 0,7 | 40 | `src/data/preisAbgleich.js:77` |
| Aschemantel der Gefallenen | – | 0,9 | 420 | `src/data/calderwickZirkel.js:41` |
| Robe der Quittungsschreiber | – | – | 300 | `src/data/calderwickZirkel.js:44` |
| Fallhut | – | – | 280 | `src/data/calderwickZirkel.js:47` |
| Zylinder des Obersetzers | – | – | 200 | `src/data/calderwickZirkel.js:50` |
| Amulett der Gefallenenkasse | – | 0,65 | 60 | `src/data/calderwickZirkel.js:53` |
| Glutsiegel | – | – | 80 | `src/data/calderwickZirkel.js:56` |

### Situative Quellen

| Quelle | Wirkung und Zugang | Fundstelle |
|---|---|---|
| Relikt des Verfalls | Der Moor-Pfad kann es bereits während seiner Prüfung von Seq 5 auf 4 aus fünf Stücken formen. Der Kern gibt +100 Höchst-LP, ×0,80 eingehenden Schaden und ×1,50 Heilmittel. Ab dem ersten Rundenwechsel heilt jeder aktive Kern den Träger um gerundet 6 % und seinen stehenden Partner um gerundet 3 % der **jeweils eigenen** Höchst-LP. Kosten je Runde 0. Die Giftwirkung kann ein langes defensives Gefecht von selbst beenden. | `src/core/Seq4.js:762`, `src/core/Seq4.js:774`, `src/core/Seq4.js:811`, `src/core/Artifacts.js:29`, `src/core/CombatRunde.js:104` |
| Eigenschaften des Relikts | Zusätzliche Moor-Eigenschaften haben den Faktor 3, geerbte Vorteile 1,5, Flüche 0,5. Bei multiplikativen Werten wirkt der Faktor auf die Abweichung von 1. Der Schutz einer einzelnen positiven Eigenschaft hat eine Untergrenze von 0,5. Der feste Kern kommt separat dazu. | `src/data/seq4Dr.js:49`, `src/core/Artifacts.js:30`, `src/core/Artifacts.js:42`, `src/core/Artifacts.js:54`, `src/core/Artifacts.js:71` |
| Artefaktbindung und Groll | Ohne Groll gehen die Vorteile durch die Bindungsstufen mit Faktoren 1 / 1,25 / 1,5 / 2. Die letzte Stufe verstärkt Flüche auf 1,25. Groll multipliziert den Vorteil mit 1 / 0,5 / 0 / 0. Bei der Gärtnerschnur bedeutet ein verdoppelter Vorteil für Heilmittel daher ×2,60. | `src/data/launen.js:13`, `src/data/launen.js:26`, `src/core/Launen.js:24`, `src/core/Launen.js:120`, `src/data/preisAbgleich.js:111` |
| Begleithund | Sein passiver Lebensbonus beträgt 6 + 6 × Tierstufe. Der aktive Hund halbiert bei Kampfbeginn einmal den ersten durch den Schild gelangenden Treffer gegen P1, abgerundet und mindestens 1. Ein vollständig abgefangener Treffer lässt den Schutz für später stehen. | `src/core/Tiere.js:14`, `src/core/Tiere.js:111`, `src/core/CombatGegner.js:345` |
| Persönliche Macken | Zitternde Hände beim Kessel multiplizieren Heilmittel mit 0,92. Rost im Blut bei Eisen und Schiefes Gleichgewicht bei Waage multiplizieren erlittenen Schaden mit 1,04. | `src/data/macken.js:38`, `src/data/macken.js:42`, `src/data/macken.js:50`, `src/core/Pathways.js:437` |
