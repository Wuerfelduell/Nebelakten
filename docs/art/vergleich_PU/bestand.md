# PU · Kacheln in Kettlegate, Wexmoor und Dunscar

## Messbereich

Auf [main 6a04ea85](https://github.com/Wuerfelduell/Nebelakten/commit/6a04ea85d7cebe466faf274fba714793a6c3bd84) wurden alle 80 Karten aus den JSON-Dateien der ersten drei Kapitel ausgewertet. Für jede Position läuft `tileIndexFor` mit den originalen Zeilen und dem Kartenthema. `buildingFacades` liefert die Fassade pro Haus, `facadeAtNight` die Nachtfassung. Derselbe Durchlauf mit PU ergibt bei eingeschalteten Effekten 5897 verschiedene gewählte Schlüssel einschließlich der kombinierten Ränder bei Tag und Nacht. Bei ausgeschalteten Effekten kommen zwei weitere Ruhezeichnungen für das Kanalwasser hinzu.

|Spielebene des Ausgangsstands|Schlüssel|Vorkommen|
|---|---:|---:|
|Grundbilder am Tag|1220|56335|
|Grundbilder bei Nacht|1220|56335|
|Grundbilder aus beiden Zeiten ohne Doppelzählung|1284|—|
|Erreichbare Animationsbilder bei aktivierten Effekten|40|2015 Orte|
|Nur registrierte Reservebilder|4|0|
|Insgesamt gemessen|1328|—|

Die Auswahl enthält die Einzelkarten, Gebäude, geheimen Treffen, die Wexmoor-Karten und die Kartenpakete `k2_orte` und `k3_orte`. Dazu gehören der Speisewagen mit eigenem Thema und die angepassten Laternenböden in Wexmoor. Bei einem Vergleich zählt jede Karte einmal. Die Zuordnung zu den Blättern stammt aus `TILE_CELLS`. Die zwei bisherigen Zeichenfunktionen `wallTop` und `cryptTop` liefern die Referenzfarben für die Wandkronen. Der Test in [codex_pu_kacheln.test.js](../../../tests/codex_pu_kacheln.test.js) prüft die Begehbarkeit.

## Befund und Bearbeitung

Im Ausgangsstand haben 39 Schlüssel ein einfarbiges Quadrat von mindestens 7×7 Pixeln. Bei 64 Schlüsseln gibt es gerade Wiederholungen über mindestens acht Zellen. Diese beiden Kennzahlen, wenige Varianten und hohe Farbsprünge waren Anlass zur Sichtprüfung. Die Wandkronen, der helle Stadtboden in Dunscar, das Bahngelände sowie Wasser und Stege waren Schwerpunkte. Ein Fensterrahmen darf einen kräftigen Kontrast haben. Von den 39 auffälligen Bildern wurden 38 erneuert. Das verbliebene große Quadrat liegt im ungenutzten `wx2anim_mist_0`. Das einzige türkise Randpixel der Ausgangsmessung liegt im unveränderten Podestmotiv `j_resonanzkammer_dais_46`. Die vier registrierten Nebelbilder `wx2anim_mist_0` bis `wx2anim_mist_3` sind auf keiner Karte aktiv und bleiben unverändert.

Die Materialvorlagen wurden ganzzahlig mit nächstem Nachbarn abgetastet. Kontur, Glanzpixel, gemeinsame Randwerte und Farbgruppen wurden im 16er-Raster abgestimmt. Die Farbreduktion betrifft ausschließlich die erneuerten Bildzellen. Bisherige Boden- und Wandzellen bleiben an ihren Adressen. Die [Kontaktmessung](kanten.md) zählt die tatsächlich gewählten Übergänge je Karte.

## Nachweis je Bildzelle

|Prüfung|Ergebnis|
|---|---:|
|Ersetzte Zellen auf 65 bestehenden Blättern|670|
|Davon auf D_02|75|
|Kleinster geänderter Pixelanteil einer ersetzten Zelle|57,42 %|
|Unveränderte Zellen auf denselben Blättern, RGBA-pixelgleich|3492|
|Belegte Zellen auf 28 neuen Blättern|1624|
|Höchste Zahl sichtbarer Farben je Blatt|40|
|Halbtransparente Pixel in den geänderten und neuen Dateien|0|
|Neue oder ersetzte Zellen mit einfarbigem, sichtbarem 7×7-Quadrat|0|
|Türkise Randpixel auf neuen und ersetzten Zellen|0|

Die Standardprüfung in [pruefung.txt](pruefung.txt) wendet die 40-%-Grenze auf ganze Blätter an und meldet daher NACHBESSERN. Die folgende Prüfung vergleicht jede 16×16-Zelle der bearbeiteten Blätter einzeln mit `main`. Der Nenner umfasst die vorher oder nachher sichtbaren Pixel. Der Zähler umfasst davon alle mit geändertem RGBA-Wert. „Identisch“ verlangt Gleichheit aller 256 RGBA-Werte einschließlich der transparenten Pixel. Zu den unveränderten Bereichen gehören auch die neueren Requisiten in den Blättern für Altmarkt und Wexmoor-Bahnhof. Die Zellnummern beginnen links oben mit 0 und laufen zeilenweise. Alle hier nicht unter „Ersetzt“ genannten Zellen der Bestandsblätter sind identisch.

|Blatt|Farben|Identisch|Ersetzt oder neu|Zellnummer und Änderung|
|---|---:|---:|---:|---|
|02_01_cobblestone.png|24|28|4|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %)|
|02_02_sidewalk.png|24|22|2|0 (100 %) · 2 (100 %)|
|02_05_canal.png|21|30|2|0 (100 %) · 1 (100 %)|
|02_07_interiors.png|35|36|12|8 (100 %) · 9 (100 %) · 10 (100 %) · 16 (100 %) · 17 (100 %) · 18 (100 %) · 19 (100 %) · 20 (100 %) · 21 (100 %) · 24 (100 %) · 25 (100 %) · 26 (100 %)|
|02_08_occult_basement.png|35|29|11|0 (100 %) · 1 (100 %) · 3 (100 %) · 4 (100 %) · 8 (100 %) · 9 (100 %) · 11 (100 %) · 12 (100 %) · 16 (100 %) · 17 (100 %) · 28 (100 %)|
|11_01_police_station_tiles.png|36|45|3|0 (100 %) · 1 (100 %) · 9 (94,14 %)|
|12b_01_st_ebba_cemetery_tiles.png|29|46|2|3 (100 %) · 6 (100 %)|
|12b_03_crypt_tiles.png|34|46|2|11 (100 %) · 29 (100 %)|
|13_01_docks_tiles.png|37|45|3|0 (100 %) · 1 (100 %) · 8 (100 %)|
|13_02_auction_tiles.png|30|24|8|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (95,7 %) · 5 (98,44 %) · 6 (99,22 %) · 7 (98,05 %)|
|13_03_sanatorium_tiles.png|33|24|8|1 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %)|
|A_07_nachtmarkt_tiles.png|23|63|1|28 (99,61 %)|
|C_03_lagerhaus_tiles.png|29|38|10|0 (100 %) · 1 (100 %) · 2 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 12 (99,61 %) · 16 (100 %) · 17 (100 %) · 18 (100 %)|
|C_04_altmarkt_tiles.png|39|189|3|0 (70,31 %) · 1 (67,19 %) · 2 (74,61 %)|
|C_05_taverne.png|37|117|11|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (98,05 %) · 5 (97,66 %) · 6 (100 %) · 7 (94,53 %) · 8 (94,92 %) · 9 (96,88 %) · 11 (91,02 %)|
|C_09_gaskanaele.png|39|268|20|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 23 (100 %) · 24 (100 %) · 25 (100 %) · 26 (100 %) · 27 (100 %) · 28 (100 %) · 29 (100 %) · 108 (100 %)|
|C_09_schlachthof.png|38|272|16|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (99,22 %) · 5 (98,05 %) · 6 (97,66 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 17 (100 %) · 18 (100 %) · 19 (100 %) · 20 (100 %) · 21 (100 %)|
|C_09_sternwarte.png|40|277|11|0 (100 %) · 1 (100 %) · 2 (100 %) · 9 (98,44 %) · 10 (96,88 %) · 11 (99,22 %) · 12 (98,05 %) · 13 (100 %) · 14 (100 %) · 15 (100 %) · 16 (100 %)|
|C_09_theater.png|30|283|5|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %)|
|C_09_uhrturm.png|38|271|17|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 12 (98,05 %) · 13 (98,44 %) · 14 (98,44 %) · 15 (98,05 %) · 17 (97,27 %) · 24 (100 %) · 25 (100 %) · 26 (100 %) · 27 (100 %)|
|C_bahnhof_wexmoor_v2.png|40|60|4|4 (85,55 %) · 5 (84,38 %) · 6 (80,86 %) · 7 (78,52 %)|
|D_01_nachtmarkt_boden.png|19|18|6|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 22 (100 %) · 23 (100 %)|
|D_02_gehweg_pflaster.png|10|1|15|1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %)|
|D_02_gras_matsch.png|10|1|15|1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %)|
|D_02_kies_gras.png|7|1|15|1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %)|
|D_02_pflaster_gras.png|11|1|15|1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %)|
|D_02_planken_wasser.png|9|1|15|1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %)|
|D_08_wohnung_tiles.png|33|53|11|0 (100 %) · 1 (100 %) · 16 (100 %) · 17 (100 %) · 18 (100 %) · 24 (100 %) · 25 (100 %) · 26 (100 %) · 48 (100 %) · 49 (100 %) · 50 (100 %)|
|ds_bahn.png|29|43|5|9 (100 %) · 31 (100 %) · 45 (100 %) · 46 (100 %) · 47 (100 %)|
|ds_bruch.png|37|22|10|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (98,83 %) · 5 (99,22 %) · 6 (98,83 %) · 7 (97,66 %) · 8 (100 %) · 9 (100 %)|
|ds_innen.png|31|24|8|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 8 (100 %) · 9 (100 %) · 12 (100 %) · 13 (100 %)|
|ds_schlucht.png|37|24|8|0 (100 %) · 1 (100 %) · 16 (100 %) · 17 (100 %) · 18 (100 %) · 19 (100 %) · 20 (100 %) · 22 (100 %)|
|ds_stadt.png|36|26|6|0 (100 %) · 1 (100 %) · 5 (100 %) · 6 (100 %) · 8 (100 %) · 9 (100 %)|
|ds_zug.png|34|28|4|0 (100 %) · 1 (100 %) · 11 (100 %) · 31 (100 %)|
|G_01_katakomben.png|23|54|10|0 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 37 (100 %) · 40 (100 %) · 42 (100 %) · 43 (100 %) · 49 (100 %) · 51 (100 %)|
|G_01_kraterwald.png|32|50|14|0 (100 %) · 1 (100 %) · 8 (100 %) · 16 (100 %) · 17 (100 %) · 23 (100 %) · 24 (100 %) · 25 (100 %) · 33 (100 %) · 34 (100 %) · 35 (100 %) · 42 (100 %) · 43 (100 %) · 50 (100 %)|
|G_01_marsch.png|35|34|30|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 13 (100 %) · 14 (99,22 %) · 15 (98,83 %) · 16 (100 %) · 17 (100 %) · 18 (100 %) · 24 (100 %) · 25 (100 %) · 28 (100 %) · 30 (100 %) · 32 (63,28 %) · 33 (60,16 %) · 34 (57,81 %) · 40 (66,41 %) · 42 (66,8 %) · 48 (100 %) · 49 (100 %) · 51 (100 %) · 52 (100 %) · 53 (100 %) · 54 (100 %) · 55 (100 %)|
|G_01_pestgassen.png|24|56|8|0 (100 %) · 1 (100 %) · 8 (100 %) · 9 (100 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %)|
|gd_gras.png|4|0|2|0 (100 %) · 1 (100 %)|
|J_giesserei_tiles.png|30|50|14|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 8 (100 %) · 9 (100 %) · 20 (100 %) · 23 (98,05 %) · 24 (100 %) · 25 (99,61 %) · 26 (100 %) · 27 (100 %)|
|J_haus_vey_tiles.png|20|56|8|0 (100 %) · 1 (100 %) · 5 (100 %) · 6 (100 %) · 56 (100 %) · 57 (100 %) · 61 (100 %) · 62 (100 %)|
|J_resonanzkammer_tiles.png|35|53|11|0 (100 %) · 7 (100 %) · 8 (100 %) · 15 (100 %) · 32 (100 %) · 33 (100 %) · 37 (100 %) · 38 (100 %) · 39 (100 %) · 56 (100 %) · 63 (100 %)|
|K_atelier_tiles.png|37|52|12|0 (100 %) · 1 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 27 (100 %) · 28 (100 %) · 30 (100 %) · 32 (100 %) · 35 (100 %) · 36 (100 %)|
|K_ballsaal_tiles.png|32|56|8|0 (100 %) · 1 (100 %) · 2 (100 %) · 22 (100 %) · 30 (100 %) · 40 (57,42 %) · 56 (100 %) · 58 (100 %)|
|K_spiegelkabinett_tiles.png|32|46|18|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 41 (72,27 %) · 42 (87,11 %) · 43 (85,55 %) · 45 (91,02 %) · 46 (88,67 %) · 47 (83,59 %) · 48 (100 %) · 50 (100 %) · 52 (100 %) · 54 (100 %)|
|M_kontor_tiles.png|34|38|10|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 24 (100 %) · 25 (100 %) · 26 (100 %) · 28 (100 %) · 29 (100 %) · 30 (100 %)|
|M_traumkeller_tiles.png|37|29|19|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 8 (100 %) · 10 (100 %) · 16 (100 %) · 17 (100 %) · 18 (100 %) · 19 (100 %) · 20 (100 %) · 21 (100 %) · 22 (100 %) · 23 (100 %) · 30 (100 %) · 31 (100 %) · 45 (100 %) · 46 (100 %) · 47 (100 %)|
|M_waisenhaus_tiles.png|38|28|20|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 24 (100 %) · 25 (100 %) · 26 (100 %) · 27 (100 %) · 28 (100 %) · 32 (100 %) · 33 (100 %) · 34 (100 %) · 35 (100 %) · 40 (100 %) · 41 (100 %) · 42 (100 %)|
|O_kreide_tiles.png|34|22|10|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 16 (100 %) · 17 (100 %) · 18 (98,05 %) · 20 (94,53 %) · 21 (100 %) · 22 (98,05 %)|
|O_russ_tiles.png|34|22|10|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 6 (100 %) · 16 (100 %) · 17 (100 %) · 20 (96,88 %) · 21 (95,7 %) · 23 (98,05 %)|
|O_waage_tiles.png|40|22|10|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 16 (100 %) · 17 (100 %) · 20 (100 %) · 21 (100 %) · 22 (100 %) · 23 (100 %)|
|pu_binsen.png|4|0|64|neu|
|pu_brand.png|4|0|64|neu|
|pu_dielen_und_stein.png|36|0|31|neu|
|pu_fuss.png|4|0|64|neu|
|pu_gassen_und_kanal.png|40|0|29|neu|
|pu_gehweg_pflaster.png|4|0|64|neu|
|pu_gras_matsch.png|4|0|64|neu|
|pu_kai.png|4|0|64|neu|
|pu_kalk.png|4|0|64|neu|
|pu_kies.png|4|0|64|neu|
|pu_kies_gras.png|4|0|64|neu|
|pu_laibung.png|4|0|64|neu|
|pu_pflaster_gras.png|4|0|64|neu|
|pu_planken_wasser.png|4|0|64|neu|
|pu_salz.png|4|0|64|neu|
|pu_sims.png|4|0|64|neu|
|pu_sockel.png|4|0|64|neu|
|pu_staub.png|4|0|64|neu|
|pu_traufe.png|4|0|64|neu|
|pu_winkel_0.png|8|0|56|neu|
|pu_winkel_1.png|8|0|56|neu|
|pu_winkel_2.png|8|0|56|neu|
|pu_winkel_3.png|8|0|56|neu|
|pu_winkel_4.png|8|0|56|neu|
|pu_winkel_5.png|8|0|56|neu|
|pu_winkel_6.png|8|0|56|neu|
|pu_winkel_7.png|8|0|56|neu|
|pu_winkel_8.png|4|0|28|neu|
|Q_kajuete_tiles_v2.png|39|16|8|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 8 (100 %) · 9 (92,97 %) · 15 (94,14 %) · 16 (95,31 %)|
|R_innen_wexmoor_v2.png|40|16|24|0 (99,61 %) · 1 (99,22 %) · 2 (99,22 %) · 3 (99,22 %) · 4 (87,5 %) · 5 (91,41 %) · 8 (100 %) · 9 (99,22 %) · 10 (100 %) · 11 (98,83 %) · 12 (100 %) · 13 (100 %) · 16 (98,83 %) · 17 (100 %) · 18 (96,09 %) · 19 (93,75 %) · 20 (98,05 %) · 21 (98,44 %) · 24 (98,44 %) · 25 (95,7 %) · 26 (94,14 %) · 27 (96,88 %) · 28 (97,66 %) · 29 (96,48 %)|
|R_leuchtturm_tiles_v2.png|34|28|4|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %)|
|R_oberstadt_tiles_v2.png|34|60|4|48 (100 %) · 49 (100 %) · 50 (100 %) · 51 (100 %)|
|R_torf_tiles_v2.png|32|60|4|42 (100 %) · 43 (100 %) · 44 (100 %) · 45 (100 %)|
|R_vergessmoor_tiles_v2.png|31|39|9|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %)|
|R_wexmoor_tiles_v2.png|40|44|20|0 (98,83 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (82,03 %) · 5 (88,28 %) · 6 (87,89 %) · 7 (87,89 %) · 8 (82,03 %) · 9 (78,12 %) · 10 (84,38 %) · 11 (86,33 %) · 20 (100 %) · 22 (100 %) · 24 (100 %) · 26 (100 %) · 48 (99,61 %) · 49 (99,22 %) · 50 (99,61 %) · 51 (100 %)|
|S_lichtlose_tiles.png|28|16|16|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (99,61 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %)|
|S_salz_tiles.png|32|20|12|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 12 (97,66 %) · 13 (97,66 %) · 14 (98,83 %) · 15 (98,83 %)|
|S_salzwatt_tiles_v2.png|40|16|16|0 (100 %) · 1 (100 %) · 2 (99,22 %) · 3 (99,22 %) · 4 (97,27 %) · 5 (98,44 %) · 6 (96,09 %) · 7 (96,48 %) · 20 (100 %) · 21 (100 %) · 24 (100 %) · 25 (100 %) · 26 (100 %) · 27 (100 %) · 30 (100 %) · 31 (100 %)|
|V_01_glocke_tiles.png|36|18|6|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %)|
|W_01_altstadt_tiles.png|40|19|13|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 6 (100 %) · 8 (100 %) · 10 (100 %) · 12 (100 %) · 13 (98,83 %) · 14 (100 %) · 29 (100 %) · 31 (100 %)|
|kettlegate_tileanim.png|15|4|8|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %)|
|wexmoor_v2_tileanim.png|37|12|24|0 (100 %) · 1 (100 %) · 2 (100 %) · 3 (100 %) · 4 (100 %) · 5 (100 %) · 6 (100 %) · 7 (100 %) · 8 (100 %) · 9 (100 %) · 10 (100 %) · 11 (100 %) · 12 (100 %) · 13 (100 %) · 14 (100 %) · 15 (100 %) · 16 (100 %) · 17 (100 %) · 18 (100 %) · 19 (100 %) · 32 (100 %) · 33 (100 %) · 34 (100 %) · 35 (100 %)|

## Nahtproben

Die Tafeln `kacheln_alt_neu_flaechen` zeigen links und rechts je 36 Zellen. Die Tabelle zählt für alle 82 Gruppen die im Spiel vorkommenden Ruhezeichnungen nach Abzug der aufgesetzten Randbilder. Mehrere Schlüssel mit identischen Pixeln zählen nur einmal. Zeitliche Animationsphasen zählen hier nicht als eigene Variante.

Für jede Gruppe wurden alle geordneten Variantenpaare einschließlich gleicher Partner geprüft, horizontal und vertikal. Die beiden Mittelwerte zeigen die mittlere absolute RGB-Differenz pro Kanal an den 16 Randpixeln. Das Maximum ist der höchste Mittelwert einer einzelnen gemeinsamen Seite. Unterschiede durch natürliche Materialstruktur bleiben messbar.

- **Kanalwasser** nutzt bei abgeschalteten Effekten vier Ruhezeichnungen an 570 Positionen. Die Messung ergibt 131, 123, 150 und 166 Vorkommen für `water0`, `water1`, `pu_water_2` und `pu_water_3`. Bei eingeschalteten Effekten laufen weiterhin die zwei Kanalreihen mit je vier Phasen.
- **Salzwatt** hat im offenen Uferbereich den hellen Schimmer. Im Schatten von Stegen und Pfählen kommen die vier dunkleren Wasserbilder von Wexmoor dazu. Der Farbwechsel am Rand eines Schattens ist in der Nahtprobe enthalten.
- **Rußzimmer** verwendet auf genau vier Aschefeldern alle vier Varianten. Die feste Auswahl nutzt dort den Saatwert 368, sonst für die zusätzlichen Bodenvarianten 163.

|Gruppe|Bisherige Schlüssel|Ruhezeichnungen danach|Mittel vorher|Mittel nachher|Maximum nachher|
|---|---:|---:|---:|---:|---:|
|walk|2|4|4,2|4,1|9,2|
|altmarkt_floor|3|4|0|7,6|14,7|
|grass|2|4|4,7|3,4|7|
|water|2|4|2,2|8|20,4|
|cobble|4|4|18,8|5,2|10|
|planks|2|4|67,1|4,8|8,3|
|k_atelier_floor|2|4|0|3,2|6,3|
|wood|2|4|1,9|4|7,8|
|k_atelier_dark|4|4|5,9|4,8|11|
|k_ballsaal_floor|3|4|0|4,4|10,3|
|stone|1|4|8,7|3,9|8,8|
|charred|1|4|41,8|3,8|9,6|
|path|1|4|59,8|5|9,3|
|gaskanaele_floor|7|7|0|4,3|8,8|
|gaskanaele_water|1|4|25,3|4,6|13,2|
|j_giesserei_floor|4|4|13,1|3,5|8,7|
|b_interieur_floor|3|4|5,5|4,8|11|
|j_haus_vey_floor|8|8|6,5|5,2|11,2|
|g_katakomben_floor|10|10|5,6|5,3|11,8|
|m_kontor_floor|4|4|6,7|4,8|11|
|m_kontor_stone|6|6|11|4,5|8,8|
|g_kraterwald_floor|5|5|5,7|4,3|8|
|g_kraterwald_ash|5|5|9,9|4,1|9,6|
|g_kraterwald_path|4|4|4,1|5|9,3|
|g_marsch_water|4|4|7|3,9|8,5|
|g_marsch_floor|7|7|12,5|3,5|6,2|
|g_marsch_mud|4|4|10|3,6|6,8|
|g_marsch_wood|3|4|6|4,8|8,3|
|d_nachtmarkt_floor|6|6|0|6|13,1|
|g_pestgassen_floor|8|8|11,7|5,8|10|
|j_resonanzkammer_floor|6|6|13,9|4,8|9,8|
|warehouse_floor|3|4|0|3,2|6,3|
|schlachthof_floor|5|5|0|5,8|11,1|
|b_keller_floor|6|6|8,4|4,5|8,8|
|k_spiegelkabinett_floor|12|12|12,9|6,6|14,8|
|sternwarte_floor|3|4|21,3|4,7|8,8|
|tavern_floor|3|4|0|3,2|6,3|
|theater_floor|5|5|0|5,8|12,8|
|m_traumkeller_floor|8|8|16,1|4,7|8,8|
|uhrturm_floor|8|8|0|5|9,8|
|m_waisenhaus_floor|4|4|5|3,2|6,3|
|m_waisenhaus_dorm|4|4|6|6|10,3|
|b_auktion_floor|3|4|21|4,4|10,3|
|b_sanatorium_floor|4|4|95,6|6|11,1|
|d_wohnung_floor|2|4|5,4|4,8|11|
|o_waage_floor|4|4|11,8|3,9|8,8|
|o_kreide_floor|4|4|7,3|4,8|11|
|o_russ_floor|4|4|10,7|3,2|6,3|
|o_russ_ash|1|4|5,2|4,8|8,3|
|s_lichtlose_floor|4|4|0|6|10,3|
|s_lichtlose_ash|4|4|9,7|4,8|8,3|
|s_salz_floor|4|4|0|5,9|11,5|
|r_wexmoor_path|4|4|28,9|4,8|10,9|
|r_wexmoor_wood|4|4|29,5|4,4|7,5|
|r_wexmoor_floor|4|4|34|4,8|8,2|
|r_wexmoor_water|4|4|12,2|3,9|8,5|
|r_torf_floor|4|4|16,6|3,6|6,8|
|q_kajuete_floor|4|4|13,4|4,9|8,4|
|r_zelle_floor|4|4|9|4,8|10,9|
|r_oberstadt_floor|4|4|28,1|4,1|9,2|
|r_akademie_floor|4|4|16,5|4,1|7,7|
|r_lucent_floor|4|4|10,6|7,1|12,1|
|r_vergessmoor_water|4|4|0,1|3,9|8,5|
|r_vergessmoor_floor|4|4|7,5|4,9|8,4|
|r_wachhaus_floor|4|4|10,1|5,2|9,9|
|r_leuchtturm_floor|4|4|54,9|5,8|11,1|
|s_salzwatt_deep|2|4|6,5|4,4|12,5|
|s_salzwatt_water|2|5|12,1|11,4|35,9|
|s_salzwatt_floor|4|4|8,9|5,2|10,2|
|s_salzwatt_path|4|4|34,1|4,8|8,3|
|v_glocke_floor|4|4|19,2|4,9|8,4|
|w_altstadt_deep|1|4|2|3,9|8,5|
|w_altstadt_water|4|4|0|3,9|8,5|
|w_altstadt_floor|4|4|0|5,9|11,5|
|w_altstadt_wood|1|4|14,7|4,8|8,3|
|ds_bahn_floor|2|4|36,2|4,6|10,1|
|ds_stadt_floor|2|4|24,9|5,2|12,2|
|ds_bruch_floor|4|4|26,9|6,7|13,5|
|ds_zug_floor|2|4|22,8|4,8|11|
|ds_innen_floor|3|4|19,5|3,2|6,3|
|ds_teesaal_floor|4|4|18,8|3,2|6,3|
|ds_schlucht_floor|4|4|33|6|12,1|

## Einzelmessung des Ausgangsstands

Die Nummern verweisen auf die Tafeln `kacheln_alt_neu_01` bis `kacheln_alt_neu_17`. Jede Position zeigt links das frühere und rechts das spätere Bild bei vierfacher Vergrößerung. Die Schraffur zeigt Transparenz. Koordinaten sind in Pixeln angegeben.

- **Fläche** ist die größte vierfach zusammenhängende einfarbige Fläche in sichtbaren Pixeln. **Quadrat** ist die Seitenlänge des größten einfarbigen Quadrats.
- **Feld** zählt das größte zusammenhängende Vorkommen desselben Schlüssels in Zellen, **Lauf** die längste gerade Folge und **Paare** gleiche Nachbarpaare. Für reine Nachtfassaden gilt die Nachtmessung, sonst die Tagmessung. Eine einzelne Zelle ergibt einen Lauf der Länge 1.
- **L/R** und **O/U** geben für jedes der 16 gegenüberliegenden Randpixel die mittlere absolute RGB-Differenz an, zuerst von oben nach unten, dann von links nach rechts. **Nachbarn** ist der Mittelwert über reale gemeinsame Grenzen inklusive Untergrund.
- **Türkis** zählt sichtbare Randpixel mit G > 140, G−R ≥ 60, B−R ≥ 40 und |G−B| < 50. **Halb** zählt Pixel mit 0 < Alpha < 255.
- **Tag** und **Nacht** zählen die von `tileIndexFor` direkt gewählten Grundbilder. Die separat eingesetzten Animationsphasen stehen in der folgenden Häufigkeitsliste.

|Nr.|Schlüssel|Quelle @ x,y|Tag|Nacht|Farben|Fläche|Quadrat|Feld|Lauf|Paare|L/R|O/U|Nachbarn|Türkis|Halb|Änderung %|
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---:|---:|---:|---:|
|1|fac_holz_eave_0|D_03_fassade_holz.png @ 0,48|29|29|16|36|3|5|5|14|0 19 0 19 0 0 0 0 19 0 31 24 0 23 45 61|16 16 19 46 61 46 46 46 46 8 0 19 46 61 46 46|23,4|0|0|gleich|
|2|fac_holz_eave_1|D_03_fassade_holz.png @ 16,48|27|27|14|20|2|3|3|12|0 19 0 0 0 9 0 0 13 0 22 0 13 16 24 24|0 16 8 57 46 46 61 46 46 27 0 26 34 26 16 24|22,6|0|0|gleich|
|3|fac_holz_wall_4|D_03_fassade_holz.png @ 16,0|22|22|12|56|4|2|2|1|19 0 0 0 49 57 55 74 55 74 74 74 74 27 46 27|0 0 39 27 27 27 16 27 27 46 27 34 34 39 27 46|38,0|0|0|gleich|
|4|fac_holz_window_0|D_03_fassade_holz.png @ 0,16|11|11|16|30|2|1|1|0|0 0 16 0 0 0 0 0 0 0 0 16 19 0 0 0|0 16 39 57 8 16 20 19 46 74 74 74 74 0 16 0|28,7|0|0|gleich|
|5|fac_holz_window_3|D_03_fassade_holz.png @ 64,16|6|6|15|23|3|1|1|0|16 16 16 16 16 0 16 16 16 34 34 19 16 16 0 16|0 0 11 0 0 0 18 50 50 50 55 90 55 28 21 0|29,2|0|0|gleich|
|6|fac_holz_wall_2|D_03_fassade_holz.png @ 0,0|32|32|11|38|4|4|3|7|19 0 0 0 30 74 74 74 74 74 74 74 74 74 46 46|19 19 58 27 46 27 27 27 27 27 27 34 34 27 27 46|38,0|0|0|gleich|
|7|fac_holz_wall_3|D_03_fassade_holz.png @ 0,0|33|33|11|38|4|3|2|8|19 0 0 0 30 74 74 74 74 74 74 74 74 74 46 46|19 19 58 27 46 27 27 27 27 27 27 34 34 27 27 46|38,3|0|0|gleich|
|8|fac_holz_window_5|D_03_fassade_holz.png @ 32,16|4|4|13|22|2|2|2|1|16 0 16 0 0 16 0 16 0 0 16 0 16 0 16 0|16 0 30 74 74 74 46 46 74 57 57 46 57 19 0 0|31,3|0|0|gleich|
|9|fac_holz_wall_0|D_03_fassade_holz.png @ 0,0|26|26|11|38|4|3|2|4|19 0 0 0 30 74 74 74 74 74 74 74 74 74 46 46|19 19 58 27 46 27 27 27 27 27 27 34 34 27 27 46|38,0|0|0|gleich|
|10|fac_holz_window_2|D_03_fassade_holz.png @ 64,16|8|8|15|23|3|1|1|0|16 16 16 16 16 0 16 16 16 34 34 19 16 16 0 16|0 0 11 0 0 0 18 50 50 50 55 90 55 28 21 0|29,4|0|0|gleich|
|11|fac_holz_window_4|D_03_fassade_holz.png @ 16,16|7|7|13|37|2|1|1|0|0 0 16 0 19 0 0 0 19 16 16 0 0 0 19 16|0 16 39 46 46 46 74 74 74 46 46 57 46 0 16 16|29,1|0|0|gleich|
|12|fac_holz_wall_1|D_03_fassade_holz.png @ 0,0|30|30|11|38|4|2|2|4|19 0 0 0 30 74 74 74 74 74 74 74 74 74 46 46|19 19 58 27 46 27 27 27 27 27 27 34 34 27 27 46|38,8|0|0|gleich|
|13|fac_holz_wall_5|D_03_fassade_holz.png @ 32,0|27|27|16|25|4|3|2|5|19 16 0 16 30 74 74 74 74 74 90 55 74 74 46 46|19 19 45 46 27 55 27 27 0 31 0 14 34 27 27 46|41,2|0|0|gleich|
|14|fac_holz_window_6|D_03_fassade_holz.png @ 80,16|5|5|13|20|3|1|1|0|16 16 16 16 13 0 0 34 16 0 34 19 16 16 16 34|19 0 0 0 0 0 28 113 0 18 57 73 50 18 55 0|30,4|0|0|gleich|
|15|fac_holz_window_1|D_03_fassade_holz.png @ 0,16|1|1|16|30|2|1|1|0|0 0 16 0 0 0 0 0 0 0 0 16 19 0 0 0|0 16 39 57 8 16 20 19 46 74 74 74 74 0 16 0|19,3|0|0|gleich|
|16|fac_holz_door_0|D_03_fassade_holz.png @ 0,32|5|5|17|36|2|1|1|0|37 0 13 46 28 0 0 0 0 0 0 0 0 28 16 0|48 16 57 74 120 86 84 47 69 84 64 60 133 97 96 16|39,3|0|0|gleich|
|17|fac_holz_door_1|D_03_fassade_holz.png @ 16,32|7|7|15|29|3|1|1|0|104 100 104 104 104 104 76 26 0 14 0 15 23 63 27 27|19 50 18 39 15 25 25 36 22 25 25 25 40 26 36 113|44,2|0|0|gleich|
|18|walk1|02_02_sidewalk.png @ 32,0|145|145|6|63|3|3|3|24|8 8 8 0 0 8 0 0 0 0 8 0 0 8 0 0|8 0 8 8 8 8 0 0 8 8 8 8 31 8 24 0|16,5|0|0|100|
|19|walk0|02_02_sidewalk.png @ 0,0|576|576|2|99|3|23|23|457|8 0 0 0 8 0 8 8 8 0 8 0 0 8 0 0|8 8 8 8 0 0 8 8 8 0 0 0 0 0 0 0|16,9|0|0|100|
|20|altmarkt_floor_cobble_2|C_04_altmarkt_tiles.png @ 16,0|397|397|6|65|3|23|7|273|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,7|0|0|67,19|
|21|altmarkt_floor_cobble_1|C_04_altmarkt_tiles.png @ 0,0|406|406|7|93|3|20|8|263|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,9|0|0|70,31|
|22|altmarkt_floor_cobble_3|C_04_altmarkt_tiles.png @ 32,0|349|349|7|48|3|12|6|203|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,9|0|0|74,61|
|23|grass1|gd_gras.png @ 16,0|384|384|7|109|4|50|8|328|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|22 22 0 22 0 0 0 0 0 0 0 0 0 22 0 22|8,4|0|0|100|
|24|grass0|gd_gras.png @ 0,0|366|366|7|139|4|37|7|294|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,2|0|0|100|
|25|deadTree|12b_01_st_ebba_cemetery_tiles.png @ 112,64|23|23|6|6|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 50 0 0 50 0 0 50 0 0 0 0 0 0|11,2|0|0|gleich|
|26|altmarkt_stallBase_cobble_2|C_04_altmarkt_tiles.png @ 16,0|24|24|6|65|3|3|3|16|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,6|0|0|67,19|
|27|crate|13_01_docks_tiles.png @ 0,48|81|81|13|12|1|4|4|38|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 33 75 70 75 75 75 75 75 50 33 0 0 0 0 0|48,6|0|0|gleich|
|28|barrel|13_01_docks_tiles.png @ 80,64|58|58|16|7|1|4|3|11|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|58,6|0|0|gleich|
|29|quay|13_01_docks_tiles.png @ 0,16|77|77|12|20|2|24|20|72|87 107 98 87 87 87 87 107 98 87 57 87 107 87 50 107|20 22 52 22 24 16 0 15 20 52 24 16 24 20 20 0|65,3|0|0|100|
|30|water1|02_05_canal.png @ 16,0|282|282|3|141|4|22|8|217|0 0 0 11 0 0 11 11 0 0 0 0 11 0 0 0|0 0 0 11 11 0 0 0 0 0 0 0 0 0 11 0|7,7|0|0|100|
|31|water0|02_05_canal.png @ 0,0|288|288|2|213|5|20|8|233|0 11 11 0 0 0 0 0 0 0 11 0 0 0 0 0|0 11 11 11 0 0 0 0 11 0 0 0 0 0 0 0|7,0|0|0|100|
|32|fac_holz_roof_3|D_03_fassade_holz.png @ 48,64|38|38|10|13|2|5|4|17|13 25 24 15 25 19 0 8 0 0 13 8 0 15 25 24|27 8 0 20 18 20 25 26 18 22 8 16 0 16 0 16|16,4|0|0|gleich|
|33|fac_holz_roof_1|D_03_fassade_holz.png @ 16,64|19|19|8|15|2|3|2|5|0 0 22 0 0 19 9 19 0 13 0 19 0 0 0 0|0 0 16 16 34 0 16 30 30 19 20 40 0 0 0 0|13,9|0|0|gleich|
|34|fac_holz_roof_0|D_03_fassade_holz.png @ 0,64|24|24|7|30|2|6|6|9|16 19 19 9 0 0 15 19 0 16 13 0 19 14 19 0|0 22 16 16 0 0 16 0 16 19 0 30 16 0 16 16|15,2|0|0|gleich|
|35|fac_holz_roof_2|D_03_fassade_holz.png @ 32,64|31|31|9|24|2|4|4|15|0 0 0 0 19 19 9 0 0 13 0 19 16 0 19 19|19 0 0 0 16 16 0 0 0 19 0 0 0 0 0 0|14,6|0|0|gleich|
|36|fac_fabrik_eave_0|D_03_fassade_fabrik.png @ 0,48|32|32|8|40|3|5|5|14|0 0 0 0 0 0 0 0 13 0 0 22 0 0 0 0|22 22 49 49 36 0 22 22 22 22 22 22 49 49 49 22|6,5|0|0|gleich|
|37|fac_fabrik_eave_1|D_03_fassade_fabrik.png @ 16,48|32|32|10|42|3|3|3|14|22 0 0 0 0 22 0 0 0 0 0 15 0 0 0 0|22 22 49 49 15 22 22 22 36 22 22 22 49 49 49 0|6,9|0|0|gleich|
|38|fac_fabrik_wall_4|D_03_fassade_fabrik.png @ 16,0|22|22|9|22|3|2|2|1|0 0 15 0 0 0 13 0 0 19 13 19 0 0 0 0|0 0 0 0 15 0 19 0 84 0 0 63 15 19 0 0|14,1|0|0|gleich|
|39|fac_fabrik_window_0|D_03_fassade_fabrik.png @ 16,16|9|9|14|27|2|2|2|3|0 0 0 0 27 27 27 27 36 27 36 27 27 27 27 0|0 0 0 27 27 22 36 22 36 36 27 18 36 27 15 0|15,8|0|0|gleich|
|40|fac_fabrik_window_2|D_03_fassade_fabrik.png @ 16,16|7|7|14|27|2|1|1|0|0 0 0 0 27 27 27 27 36 27 36 27 27 27 27 0|0 0 0 27 27 22 36 22 36 36 27 18 36 27 15 0|16,5|0|0|gleich|
|41|fac_fabrik_wall_2|D_03_fassade_fabrik.png @ 0,0|14|14|4|51|3|1|1|0|0 0 19 0 13 0 0 0 0 19 0 0 0 0 15 19|19 0 15 15 19 0 0 15 19 0 0 0 23 0 19 0|11,3|0|0|gleich|
|42|fac_fabrik_wall_3|D_03_fassade_fabrik.png @ 0,0|15|15|4|51|3|2|2|4|0 0 19 0 13 0 0 0 0 19 0 0 0 0 15 19|19 0 15 15 19 0 0 15 19 0 0 0 23 0 19 0|12,3|0|0|gleich|
|43|fac_fabrik_window_3|D_03_fassade_fabrik.png @ 0,16|8|8|19|35|3|2|2|2|0 0 19 0 27 27 27 27 27 27 36 27 27 27 27 0|0 0 0 15 36 36 36 36 36 36 36 27 36 27 15 0|17,0|0|0|gleich|
|44|fac_fabrik_wall_0|D_03_fassade_fabrik.png @ 0,0|15|15|4|51|3|1|1|0|0 0 19 0 13 0 0 0 0 19 0 0 0 0 15 19|19 0 15 15 19 0 0 15 19 0 0 0 23 0 19 0|14,8|0|0|gleich|
|45|fac_fabrik_wall_5|D_03_fassade_fabrik.png @ 32,0|10|10|10|26|3|1|1|0|0 0 15 15 0 0 0 0 0 0 0 0 0 0 0 0|0 19 0 0 15 0 0 0 0 0 15 0 15 0 0 0|16,9|0|0|gleich|
|46|fac_fabrik_door_0|D_03_fassade_fabrik.png @ 0,32|3|3|17|22|3|1|1|0|0 0 0 0 19 0 0 0 19 15 0 0 0 0 19 0|0 0 0 69 36 15 15 106 72 57 0 0 27 36 0 0|22,3|0|0|gleich|
|47|fac_fabrik_wall_1|D_03_fassade_fabrik.png @ 0,0|18|18|4|51|3|3|3|7|0 0 19 0 13 0 0 0 0 19 0 0 0 0 15 19|19 0 15 15 19 0 0 15 19 0 0 0 23 0 19 0|15,9|0|0|gleich|
|48|fac_fabrik_door_1|D_03_fassade_fabrik.png @ 16,32|5|5|16|16|2|1|1|0|0 0 19 0 0 13 0 15 0 0 19 15 15 23 27 13|15 36 63 51 120 106 86 84 106 84 84 106 133 25 36 27|25,6|0|0|gleich|
|49|cobble1|02_01_cobblestone.png @ 16,0|403|403|9|16|2|9|5|181|30 20 10 0 20 0 30 20 10 0 0 20 10 10 0 10|10 65 60 0 0 10 16 10 50 30 20 20 0 10 28 30|20,2|0|0|100|
|50|cobble0|02_01_cobblestone.png @ 0,0|465|465|9|12|2|15|6|234|16 40 0 30 16 11 17 0 11 0 20 11 0 0 20 0|10 75 50 22 0 30 16 10 50 30 30 30 60 20 20 13|20,9|0|0|100|
|51|cobble3|02_01_cobblestone.png @ 48,0|386|386|12|18|2|8|4|157|0 20 0 17 30 15 31 17 30 15 37 37 16 16 15 16|13 75 0 15 10 10 30 30 15 30 40 11 0 0 40 10|20,6|0|0|100|
|52|cobble2|02_01_cobblestone.png @ 32,0|431|431|10|17|2|10|5|201|13 0 30 30 40 50 20 0 16 0 0 30 31 5 16 13|13 50 20 20 0 0 30 40 15 20 0 0 0 0 10 13|19,8|0|0|100|
|53|planks1|13_01_docks_tiles.png @ 16,0|57|57|12|25|2|8|7|36|50 98 98 98 98 98 98 75 79 79 98 75 98 75 79 0|50 50 50 33 79 98 98 50 50 50 50 79 98 79 61 0|65,7|0|0|100|
|54|planks0|13_01_docks_tiles.png @ 0,0|71|71|10|28|2|22|11|52|50 75 75 75 75 75 75 75 75 79 75 79 75 75 75 0|50 50 61 98 79 79 33 50 50 50 46 75 75 75 46 0|60,2|0|0|100|
|55|fac_putz_eave_0|D_03_fassade_putz.png @ 0,48|53|53|11|24|2|5|5|24|49 49 13 27 27 13 49 49 13 96 27 23 96 0 63 63|0 47 25 47 25 25 25 47 47 69 25 25 47 69 25 25|39,5|0|0|gleich|
|56|fac_putz_eave_1|D_03_fassade_putz.png @ 16,48|48|48|12|16|2|3|3|21|0 0 0 0 24 15 0 0 0 0 0 0 15 0 0 0|25 47 25 25 47 40 36 47 25 47 69 25 47 0 36 25|30,8|0|0|gleich|
|57|fac_putz_wall_4|D_03_fassade_putz.png @ 16,0|31|31|11|71|3|2|2|2|0 19 0 13 33 0 0 0 37 0 12 39 33 33 39 39|96 96 23 58 58 58 39 58 36 96 96 96 23 58 58 58|46,3|0|0|gleich|
|58|fac_putz_window_0|D_03_fassade_putz.png @ 0,16|9|9|19|18|3|1|1|0|58 58 58 36 96 63 96 96 96 96 96 96 58 58 58 39|0 0 19 22 26 34 34 45 34 34 34 16 16 16 19 19|37,4|0|0|gleich|
|59|fac_putz_window_3|D_03_fassade_putz.png @ 64,16|10|10|19|47|3|2|2|1|0 0 40 57 57 57 18 0 37 0 29 12 57 39 0 33|39 57 39 12 24 19 19 0 19 8 8 57 57 39 24 12|35,9|0|0|gleich|
|60|fac_putz_wall_2|D_03_fassade_putz.png @ 0,0|43|43|12|69|3|2|2|6|0 39 39 23 63 96 127 96 96 96 133 133 23 58 39 58|0 58 58 58 58 58 39 36 96 96 39 58 58 58 58 58|51,5|0|0|gleich|
|61|fac_putz_wall_3|D_03_fassade_putz.png @ 0,0|36|36|12|69|3|3|3|7|0 39 39 23 63 96 127 96 96 96 133 133 23 58 39 58|0 58 58 58 58 58 39 36 96 96 39 58 58 58 58 58|53,9|0|0|gleich|
|62|fac_putz_window_5|D_03_fassade_putz.png @ 32,16|11|11|16|23|3|2|2|3|0 0 8 33 0 33 0 0 0 0 39 22 0 0 0 0|0 22 0 16 34 34 34 30 45 34 16 34 45 0 19 0|25,8|0|0|gleich|
|63|fac_putz_wall_0|D_03_fassade_putz.png @ 0,0|38|38|12|69|3|3|2|8|0 39 39 23 63 96 127 96 96 96 133 133 23 58 39 58|0 58 58 58 58 58 39 36 96 96 39 58 58 58 58 58|52,3|0|0|gleich|
|64|fac_putz_window_2|D_03_fassade_putz.png @ 64,16|5|5|19|47|3|1|1|0|0 0 40 57 57 57 18 0 37 0 29 12 57 39 0 33|39 57 39 12 24 19 19 0 19 8 8 57 57 39 24 12|38,6|0|0|gleich|
|65|fac_putz_window_4|D_03_fassade_putz.png @ 16,16|6|6|14|18|2|1|1|0|19 39 60 37 33 0 39 57 60 39 75 19 0 0 0 0|0 20 0 27 34 13 26 34 13 45 13 34 34 8 19 19|32,2|0|0|gleich|
|66|fac_putz_window_6|D_03_fassade_putz.png @ 80,16|5|5|17|21|3|1|1|0|34 19 16 57 39 33 0 0 0 0 0 16 0 19 75 57|39 39 39 57 12 12 12 0 22 22 19 19 0 0 0 16|33,3|0|0|gleich|
|67|fac_putz_wall_1|D_03_fassade_putz.png @ 0,0|47|47|12|69|3|3|3|11|0 39 39 23 63 96 127 96 96 96 133 133 23 58 39 58|0 58 58 58 58 58 39 36 96 96 39 58 58 58 58 58|54,4|0|0|gleich|
|68|fac_putz_wall_5|D_03_fassade_putz.png @ 32,0|46|46|15|58|3|3|3|6|0 0 0 0 24 0 0 0 0 0 33 0 39 39 12 34|23 39 58 58 58 96 96 36 27 49 0 39 36 58 58 58|41,5|0|0|gleich|
|69|fac_putz_window_1|D_03_fassade_putz.png @ 0,16|4|4|19|18|3|1|1|0|58 58 58 36 96 63 96 96 96 96 96 96 58 58 58 39|0 0 19 22 26 34 34 45 34 34 34 16 16 16 19 19|35,2|0|0|gleich|
|70|fac_putz_door_0|D_03_fassade_putz.png @ 0,32|4|4|16|28|2|1|1|0|36 0 13 63 96 96 96 96 96 96 96 63 96 63 63 49|0 15 14 88 11 19 15 9 15 15 15 14 14 84 0 18|54,1|0|0|gleich|
|71|fac_putz_door_1|D_03_fassade_putz.png @ 16,32|9|9|18|29|2|1|1|0|33 33 33 34 19 19 0 19 34 26 51 36 27 27 27 27|69 0 47 13 36 63 36 36 36 51 36 23 36 60 47 63|39,6|0|0|gleich|
|72|fence|12b_01_st_ebba_cemetery_tiles.png @ 32,80|353|353|6|9|1|44|44|339|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 74 74 74 70 74 70 74 74 57 70 74 74 70 0 0|12,6|0|0|gleich|
|73|bridgeLeft|gd_bruecke.png @ 0,0|11|11|9|14|2|4|4|7|55 43 11 11 20 28 43 43 0 37 37 7 28 20 28 55|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|11,3|0|0|gleich|
|74|bridgeMid|gd_bruecke.png @ 16,0|21|21|6|16|2|8|4|24|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,4|0|0|gleich|
|75|bridgeRight|gd_bruecke.png @ 32,0|11|11|10|19|2|4|4|7|23 21 28 28 37 28 37 43 0 37 37 0 28 20 9 23|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,9|0|0|gleich|
|76|fac_putz_roof_1|D_03_fassade_putz.png @ 16,64|56|56|7|38|2|6|4|28|25 25 0 22 0 25 0 0 0 0 0 18 37 0 0 0|0 0 0 0 0 22 0 0 18 0 0 0 0 0 36 25|9,7|0|0|gleich|
|77|fac_putz_roof_0|D_03_fassade_putz.png @ 0,64|54|54|5|42|3|7|3|21|49 49 13 49 49 49 49 49 49 13 49 49 73 27 49 49|0 0 0 0 0 22 0 0 0 0 22 0 0 0 0 0|18,4|0|0|gleich|
|78|fac_putz_roof_2|D_03_fassade_putz.png @ 32,64|59|59|6|33|2|8|5|28|0 0 15 0 0 24 0 0 0 0 22 22 60 0 0 0|0 0 0 0 0 0 0 0 0 0 0 22 22 22 0 0|9,5|0|0|gleich|
|79|fac_putz_roof_3|D_03_fassade_putz.png @ 48,64|47|47|4|33|3|4|3|15|0 0 0 22 0 0 22 0 0 0 0 0 0 0 0 0|0 0 0 0 22 0 0 0 0 22 0 0 0 0 0 0|9,0|0|0|gleich|
|80|k_atelier_wallDark_30|K_atelier_tiles.png @ 96,48|22|22|6|143|4|4|4|12|0 0 0 0 0 0 0 0 27 27 0 0 27 0 0 27|22 22 22 22 76 49 49 49 49 49 22 49 49 49 22 49|32,0|0|0|100|
|81|k_atelier_wallTop_35|K_atelier_tiles.png @ 48,64|12|12|4|211|10|5|5|7|0 0 0 0 0 0 0 0 0 0 0 28 28 0 28 0|28 28 0 28 28 28 28 0 0 57 0 28 28 57 28 28|20,6|0|0|100|
|82|k_atelier_wallTop_36|K_atelier_tiles.png @ 64,64|5|5|4|208|10|2|2|1|0 0 0 0 0 0 0 0 0 0 0 0 28 0 0 0|28 28 28 57 50 28 0 28 28 57 28 28 28 28 28 28|22,4|0|0|100|
|83|k_atelier_wallTop_32|K_atelier_tiles.png @ 0,64|5|5|3|213|8|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 28 0 0 0|28 28 0 28 28 28 0 28 0 28 28 28 28 28 0 28|37,5|0|0|100|
|84|k_atelier_wallDark_27|K_atelier_tiles.png @ 48,48|16|16|5|143|4|2|2|2|0 0 0 0 0 0 27 0 0 0 0 0 0 0 0 27|49 49 49 49 76 49 22 22 22 22 22 22 49 22 49 22|32,8|0|0|100|
|85|k_atelier_wallDark_28|K_atelier_tiles.png @ 64,48|20|20|8|77|6|4|3|8|0 0 8 0 0 0 27 27 27 27 0 27 0 0 0 27|49 49 22 49 49 30 19 0 0 0 19 30 49 49 19 22|30,1|0|0|100|
|86|k_atelier_wallFace_43|K_atelier_tiles.png @ 48,80|3|3|6|90|6|1|1|0|0 21 0 21 28 0 0 0 0 0 0 0 0 0 0 0|105 102 102 102 102 133 105 127 102 102 102 102 102 102 105 105|27,6|0|0|gleich|
|87|k_atelier_wallFace_41|K_atelier_tiles.png @ 16,80|3|3|9|72|6|3|3|2|74 133 102 102 84 84 49 30 30 8 35 22 22 49 30 19|19 19 19 0 105 102 102 102 102 102 105 154 102 105 102 74|38,5|0|0|gleich|
|88|k_atelier_wallFace_40|K_atelier_tiles.png @ 0,80|3|3|6|90|5|1|1|0|0 0 0 0 0 0 0 0 0 0 27 0 0 8 0 8|105 102 102 102 102 102 102 102 102 102 102 102 102 102 102 102|26,2|0|0|gleich|
|89|k_atelier_skylight_48|K_atelier_tiles.png @ 0,96|1|1|11|37|4|1|1|0|19 30 64 64 8 23 23 0 0 31 54 54 54 9 11 0|19 27 87 87 118 91 118 0 118 118 118 118 87 118 27 0|54,7|0|0|gleich|
|90|k_atelier_skylight_49|K_atelier_tiles.png @ 16,96|1|1|10|43|5|1|1|0|0 31 0 0 19 0 0 31 31 31 31 0 0 11 0 0|87 118 118 118 118 87 91 27 118 118 118 118 87 87 87 87|38,4|0|0|gleich|
|91|k_atelier_skylight_50|K_atelier_tiles.png @ 32,96|1|1|10|52|5|1|1|0|31 0 0 0 19 0 0 0 0 31 31 0 0 0 11 0|87 87 118 118 118 118 87 87 27 118 118 118 118 87 87 118|38,5|0|0|gleich|
|92|k_atelier_skylight_51|K_atelier_tiles.png @ 48,96|1|1|12|69|6|1|1|0|0 22 76 57 46 32 33 33 33 33 42 42 33 76 76 76|0 9 118 118 118 118 87 83 57 64 76 40 40 46 46 76|49,6|0|0|gleich|
|93|k_atelier_wallFace_42|K_atelier_tiles.png @ 32,80|4|4|9|58|3|1|1|0|133 133 102 102 102 102 30 30 30 30 8 8 30 8 30 19|102 102 105 102 102 102 102 102 102 102 102 102 39 19 19 49|37,0|0|0|gleich|
|94|k_atelier_wallFace_44|K_atelier_tiles.png @ 64,80|4|4|6|84|6|1|1|0|0 21 0 0 21 28 0 27 0 30 27 27 0 0 0 8|102 102 124 102 102 102 102 102 102 105 102 102 102 102 105 105|26,9|0|0|gleich|
|95|k_atelier_wallFace_46|K_atelier_tiles.png @ 96,80|1|1|7|87|6|1|1|0|28 0 0 0 0 0 0 0 0 0 27 30 27 30 0 8|102 102 105 102 105 102 102 102 102 102 102 102 102 102 105 77|24,8|0|0|gleich|
|96|k_atelier_floor_1|K_atelier_tiles.png @ 16,0|34|34|7|50|2|8|4|16|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,9|0|0|100|
|97|tavern_shelf_bar_4|C_05_taverne.png @ 16,16|14|14|12|43|3|2|2|5|0 0 0 0 0 0 0 11 14 26 15 9 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|22,1|0|0|gleich|
|98|tavern_shelf_bar_5|C_05_taverne.png @ 32,16|13|13|12|24|3|1|1|0|0 58 58 58 49 23 36 11 39 39 39 23 159 23 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|27,2|0|0|gleich|
|99|k_atelier_floor_0|K_atelier_tiles.png @ 0,0|105|105|6|111|5|105|13|144|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|6,2|0|0|100|
|100|wood0|11_01_police_station_tiles.png @ 0,0|331|331|6|87|6|48|9|281|0 0 0 0 0 0 0 0 0 0 17 0 0 0 14 0|0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0|6,1|0|0|100|
|101|k_atelier_dark_6|K_atelier_tiles.png @ 96,0|20|20|5|203|5|8|3|11|27 0 30 30 30 8 0 8 0 0 0 30 8 30 30 30|0 8 0 0 8 0 0 0 0 0 0 0 8 0 0 8|11,6|0|0|100|
|102|k_atelier_dark_5|K_atelier_tiles.png @ 80,0|17|17|5|203|4|3|3|6|8 30 0 8 0 8 0 8 19 8 8 0 0 0 0 0|0 8 0 8 27 8 0 0 0 30 0 0 20 19 19 8|12,3|0|0|100|
|103|k_atelier_dark_7|K_atelier_tiles.png @ 112,0|10|10|5|94|3|2|2|2|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 8 0 0 0 0 0 0 0 0 0 0 0|10,3|0|0|100|
|104|k_atelier_dark_4|K_atelier_tiles.png @ 64,0|12|12|4|150|7|3|3|6|0 0 27 0 0 0 19 0 0 0 0 30 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|11,9|0|0|100|
|105|wood1|11_01_police_station_tiles.png @ 16,0|338|338|6|121|5|34|6|294|0 0 0 0 0 20 0 9 0 0 0 0 0 0 9 0|0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0|5,8|0|0|100|
|106|k_atelier_checker_8|K_atelier_tiles.png @ 0,16|1|1|6|54|4|1|1|0|114 150 150 150 150 150 135 135 129 150 150 129 150 150 157 150|129 135 129 114 129 129 150 157 150 135 150 150 135 154 150 135|109,0|0|0|gleich|
|107|k_atelier_checker_9|K_atelier_tiles.png @ 16,16|1|1|6|56|4|1|1|0|135 150 150 129 150 129 135 135 150 150 150 135 150 150 150 129|150 150 150 129 129 129 114 150 150 135 129 150 150 150 150 114|91,2|0|0|gleich|
|108|k_atelier_checker_10|K_atelier_tiles.png @ 32,16|1|1|6|55|3|1|1|0|150 150 150 129 157 129 150 135 129 154 150 150 150 150 150 150|150 150 154 150 150 150 150 129 114 150 150 129 150 129 129 150|73,0|0|0|gleich|
|109|tavern_bar_bar_0|C_05_taverne.png @ 208,0|11|11|15|39|3|2|2|3|0 0 90 58 0 0 8 0 16 0 0 93 30 129 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|27,2|0|0|gleich|
|110|tavern_bar_bar_1|C_05_taverne.png @ 224,0|26|26|15|23|2|6|4|21|0 0 0 0 19 22 75 60 88 39 30 27 0 15 39 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|23,6|0|0|gleich|
|111|tavern_bar_bar_2|C_05_taverne.png @ 240,0|11|11|11|41|3|2|2|3|0 0 0 0 19 28 0 0 0 13 0 15 14 11 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|26,9|0|0|gleich|
|112|k_atelier_stain_11|K_atelier_tiles.png @ 48,16|7|7|6|66|4|2|2|1|0 9 0 19 9 19 19 19 19 27 0 9 0 19 9 9|0 15 0 0 0 27 27 27 19 9 23 27 0 9 15 9|19,8|0|0|gleich|
|113|k_atelier_checker_16|K_atelier_tiles.png @ 0,32|1|1|6|54|4|1|1|0|114 154 150 150 157 129 150 157 150 150 150 129 150 150 135 150|129 150 150 157 150 129 150 154 129 150 129 150 157 157 150 135|128,1|0|0|gleich|
|114|k_atelier_checker_17|K_atelier_tiles.png @ 16,32|1|1|6|48|3|1|1|0|150 150 135 129 135 150 157 157 133 150 129 135 150 150 135 129|150 135 150 129 157 150 129 150 129 150 129 157 157 150 157 129|110,1|0|0|gleich|
|115|k_atelier_checker_18|K_atelier_tiles.png @ 32,32|1|1|6|53|4|1|1|0|150 129 150 129 150 129 135 157 129 150 150 150 129 150 135 133|129 150 150 129 150 129 150 135 150 129 129 129 150 150 157 154|90,9|0|0|gleich|
|116|k_atelier_stain_12|K_atelier_tiles.png @ 64,16|1|1|6|52|3|1|1|0|0 9 0 19 0 19 19 19 0 0 19 9 0 0 9 9|9 0 9 19 9 0 9 0 0 0 19 0 15 0 0 0|21,6|0|0|gleich|
|117|k_atelier_checker_24|K_atelier_tiles.png @ 0,48|1|1|6|59|4|1|1|0|150 150 129 150 150 150 150 150 150 150 157 129 150 129 150 129|150 150 150 150 150 150 150 129 129 150 129 150 150 157 135 129|109,2|0|0|gleich|
|118|k_atelier_checker_25|K_atelier_tiles.png @ 16,48|1|1|6|54|4|1|1|0|150 150 114 150 150 129 135 135 154 150 150 150 150 150 150 129|150 150 135 150 157 129 150 150 135 157 129 150 154 150 157 129|91,4|0|0|gleich|
|119|k_atelier_checker_26|K_atelier_tiles.png @ 32,48|1|1|6|59|4|1|1|0|129 150 150 129 150 150 150 150 150 150 129 150 150 150 150 150|150 150 150 129 150 150 150 114 150 150 150 150 129 129 150 129|73,8|0|0|gleich|
|120|k_atelier_stain_14|K_atelier_tiles.png @ 96,16|3|3|6|44|2|1|1|0|9 0 0 19 19 0 27 15 15 19 0 0 0 0 19 9|9 9 9 23 9 0 9 9 15 0 0 9 15 9 0 9|27,1|0|0|gleich|
|121|tavern_barrel_barrel_side|C_05_taverne.png @ 144,16|17|17|14|10|2|6|6|9|0 0 33 56 39 14 14 0 26 23 49 14 23 56 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|20,3|0|0|gleich|
|122|wallDoor|11_01_police_station_tiles.png @ 80,32|73|73|18|16|2|2|2|36|11 0 17 27 0 0 0 0 0 0 0 0 0 0 0 0|11 11 26 17 29 26 26 20 26 26 26 26 0 26 0 0|22,1|0|0|gleich|
|123|k_ballsaal_wallSide_49|K_ballsaal_tiles.png @ 16,96|40|40|8|33|4|7|7|25|0 0 0 0 0 0 0 0 0 22 23 0 23 0 0 0|31 78 54 54 54 31 100 31 100 54 54 54 54 54 78 31|33,9|0|0|gleich|
|124|k_ballsaal_wallTop_15|K_ballsaal_tiles.png @ 112,16|15|15|17|55|4|4|4|6|43 91 0 45 0 23 24 54 54 23 23 54 23 23 54 54|0 0 31 31 0 0 31 31 0 78 0 100 69 42 54 97|30,3|0|0|gleich|
|125|k_ballsaal_wallTop_14|K_ballsaal_tiles.png @ 96,16|10|10|13|97|4|3|3|2|0 0 23 32 0 0 0 0 0 31 0 0 0 0 0 31|31 0 31 31 31 31 31 31 31 0 31 31 31 31 31 0|22,3|0|0|gleich|
|126|k_ballsaal_mirrorTop_33|K_ballsaal_tiles.png @ 16,64|5|5|15|31|3|1|1|0|0 0 22 15 45 0 73 60 0 0 0 0 0 0 0 23|31 32 34 100 45 78 31 31 31 31 31 64 54 34 0 54|20,6|0|0|gleich|
|127|k_ballsaal_mirrorTop_32|K_ballsaal_tiles.png @ 0,64|2|2|16|95|6|1|1|0|0 23 32 84 40 47 74 45 45 45 45 45 45 45 45 45|54 0 34 54 101 0 31 0 0 68 56 0 0 0 0 100|18,7|0|0|gleich|
|128|k_ballsaal_curtainTop_35|K_ballsaal_tiles.png @ 48,64|2|2|10|50|3|1|1|0|0 0 28 0 35 0 0 0 0 0 0 0 0 0 0 0|0 0 35 0 0 35 35 20 35 35 16 0 35 10 35 0|40,9|0|0|gleich|
|129|k_ballsaal_wallSide_48|K_ballsaal_tiles.png @ 0,96|32|32|8|49|4|5|5|18|0 0 0 0 0 0 0 0 0 0 23 0 0 13 43 100|68 31 54 31 31 54 31 31 54 54 54 54 54 54 78 31|33,6|0|0|gleich|
|130|k_ballsaal_wallFace_57|K_ballsaal_tiles.png @ 16,112|7|7|4|44|3|3|3|2|23 23 23 23 23 23 23 23 23 23 23 23 0 0 0 0|0 23 0 23 23 0 23 23 23 23 0 23 0 0 0 23|24,5|0|0|gleich|
|131|k_ballsaal_wallFace_30|K_ballsaal_tiles.png @ 96,48|8|8|6|96|8|3|3|2|0 0 0 0 0 0 0 0 0 0 0 0 23 0 0 23|54 31 31 31 31 31 31 31 31 31 31 31 31 31 31 31|20,4|0|0|100|
|132|k_ballsaal_mirrorFace_41|K_ballsaal_tiles.png @ 16,80|5|5|12|29|5|1|1|0|0 0 23 23 0 23 23 60 68 129 0 23 15 0 0 0|23 114 54 45 0 47 83 0 68 23 23 47 0 54 78 23|23,5|0|0|gleich|
|133|k_ballsaal_wallFace_58|K_ballsaal_tiles.png @ 32,112|3|3|9|92|8|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|22,9|0|0|100|
|134|k_ballsaal_wallFace_22|K_ballsaal_tiles.png @ 96,32|5|5|5|72|8|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|31 31 31 31 31 31 31 31 31 31 31 31 31 31 31 31|24,2|0|0|100|
|135|k_ballsaal_mirrorFace_40|K_ballsaal_tiles.png @ 0,80|2|2|15|69|7|1|1|0|45 45 45 45 45 45 37 74 34 19 54 23 36 23 0 0|23 0 47 0 69 23 54 54 54 54 54 54 54 54 78 68|22,0|0|0|57,42|
|136|k_ballsaal_curtainFace_43|K_ballsaal_tiles.png @ 48,80|2|2|11|50|3|1|1|0|35 56 35 0 0 0 0 16 0 0 0 0 0 0 0 0|0 0 0 0 0 35 0 0 0 30 0 50 16 0 50 35|43,9|0|0|gleich|
|137|k_ballsaal_wallFace_56|K_ballsaal_tiles.png @ 0,112|2|2|6|90|9|1|1|0|0 23 23 23 23 23 23 23 23 23 23 23 47 47 23 23|0 36 23 0 0 0 0 0 0 0 0 0 0 0 0 23|25,1|0|0|100|
|138|k_ballsaal_railing_39|K_ballsaal_tiles.png @ 112,64|3|3|15|96|6|2|2|1|0 0 0 0 0 0 0 0 0 28 0 0 13 60 127 54|0 54 54 0 23 54 54 0 23 54 54 54 23 54 54 54|32,6|0|0|gleich|
|139|k_ballsaal_railing_47|K_ballsaal_tiles.png @ 112,80|1|1|16|33|2|1|1|0|0 0 0 23 0 0 0 83 60 0 0 96 0 0 0 0|78 54 78 54 54 97 121 78 78 54 54 78 78 78 78 78|48,0|0|0|gleich|
|140|k_ballsaal_railing_55|K_ballsaal_tiles.png @ 112,96|2|2|9|41|4|1|1|0|0 0 0 83 100 100 100 100 100 43 0 0 0 0 97 57|68 68 100 47 47 47 47 68 100 68 31 31 31 0 47 33|39,6|0|0|gleich|
|141|k_ballsaal_floor_1|K_ballsaal_tiles.png @ 16,0|182|182|7|54|3|26|6|130|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,7|0|0|100|
|142|k_ballsaal_floor_0|K_ballsaal_tiles.png @ 0,0|177|177|8|36|3|31|7|131|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,5|0|0|100|
|143|k_ballsaal_floor_2|K_ballsaal_tiles.png @ 32,0|83|83|13|43|3|4|2|21|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,7|0|0|100|
|144|k_ballsaal_stage_60|K_ballsaal_tiles.png @ 64,112|4|4|14|48|6|2|2|1|0 23 0 0 68 0 0 0 0 0 0 31 0 114 23 23|24 33 57 33 33 15 47 47 47 47 47 60 50 83 47 47|33,2|0|0|gleich|
|145|k_ballsaal_stage_63|K_ballsaal_tiles.png @ 112,112|4|4|13|49|3|3|3|2|24 23 0 0 68 0 23 23 0 0 23 31 0 60 23 23|47 47 68 33 33 83 47 47 47 47 36 33 33 57 42 0|32,1|0|0|gleich|
|146|k_ballsaal_stage_62|K_ballsaal_tiles.png @ 96,112|3|3|8|41|3|2|2|1|0 23 23 0 0 23 0 0 23 23 23 0 0 0 0 0|47 47 68 50 50 68 47 47 47 47 47 38 50 38 47 47|25,4|0|0|gleich|
|147|k_ballsaal_stage_61|K_ballsaal_tiles.png @ 80,112|1|1|10|36|3|1|1|0|0 0 23 0 0 0 23 0 0 0 0 0 0 0 0 0|47 47 57 50 50 68 47 47 47 47 47 49 50 49 47 47|29,8|0|0|gleich|
|148|k_ballsaal_parquet_8|K_ballsaal_tiles.png @ 0,16|1|1|11|20|2|1|1|0|15 14 41 10 10 56 35 14 21 10 0 26 19 0 10 21|14 19 43 19 32 43 19 0 14 21 19 16 16 19 10 0|38,6|0|0|gleich|
|149|k_ballsaal_parquet_9|K_ballsaal_tiles.png @ 16,16|8|8|11|26|2|8|8|7|0 0 21 26 0 0 0 21 0 0 0 0 14 20 0 10|10 10 14 0 0 60 27 19 55 43 55 0 26 14 10 15|21,8|0|0|gleich|
|150|k_ballsaal_parquet_10|K_ballsaal_tiles.png @ 32,16|1|1|12|14|2|1|1|0|14 10 26 10 10 43 19 0 0 19 19 0 14 10 21 19|10 0 19 14 0 32 10 0 0 0 56 0 19 32 19 0|36,7|0|0|gleich|
|151|tavern_tableBase_floor_2|C_05_taverne.png @ 16,0|35|35|7|26|3|2|2|17|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|24,5|0|0|100|
|152|k_ballsaal_parquet_17|K_ballsaal_tiles.png @ 16,32|48|48|10|40|2|48|8|82|10 74 0 0 0 0 27 74 19 74 27 0 0 19 14 10|15 26 0 0 0 10 28 74 58 55 19 0 19 10 10 0|20,9|0|0|gleich|
|153|k_ballsaal_parquet_16|K_ballsaal_tiles.png @ 0,32|5|5|10|40|2|5|5|4|19 21 0 0 19 0 71 92 14 19 60 0 0 14 19 0|21 0 0 0 0 0 0 19 14 0 0 30 0 14 19 10|20,9|0|0|gleich|
|154|k_ballsaal_parquet_18|K_ballsaal_tiles.png @ 32,32|5|5|9|28|2|5|5|4|19 14 0 14 19 0 71 71 19 0 60 0 21 0 19 19|0 20 20 14 30 19 0 20 20 0 0 0 28 10 0 0|23,8|0|0|gleich|
|155|k_ballsaal_parquet_24|K_ballsaal_tiles.png @ 0,48|1|1|12|21|2|1|1|0|10 10 32 26 0 19 19 0 0 10 43 19 19 43 21 0|21 19 43 19 19 43 10 0 21 49 19 19 19 14 14 19|31,1|0|0|gleich|
|156|k_ballsaal_parquet_25|K_ballsaal_tiles.png @ 16,48|8|8|11|35|2|8|8|7|0 0 0 0 0 14 0 19 0 0 0 0 0 0 0 14|19 19 0 14 19 0 43 43 19 43 0 19 21 21 26 10|14,1|0|0|gleich|
|157|k_ballsaal_parquet_26|K_ballsaal_tiles.png @ 32,48|1|1|12|30|3|1|1|0|15 10 26 21 19 10 0 21 21 10 43 10 19 43 21 0|14 21 19 19 19 0 0 14 0 19 43 19 19 27 19 21|32,1|0|0|gleich|
|158|k_ballsaal_carpet_11|K_ballsaal_tiles.png @ 48,16|1|1|9|77|2|1|1|0|0 0 35 0 35 35 0 35 0 35 0 35 35 35 35 35|0 0 0 56 35 35 0 35 0 35 0 35 0 35 0 35|25,9|0|0|gleich|
|159|k_ballsaal_carpet_12|K_ballsaal_tiles.png @ 64,16|2|2|4|58|2|2|2|1|0 0 35 0 35 35 35 35 35 35 35 35 35 35 35 35|0 35 0 35 0 35 0 35 0 35 0 35 0 35 0 35|14,0|0|0|gleich|
|160|k_ballsaal_carpet_13|K_ballsaal_tiles.png @ 80,16|1|1|9|66|2|1|1|0|0 0 35 0 35 0 0 35 0 35 0 35 0 35 0 0|0 0 35 0 35 0 35 0 35 0 35 0 32 15 0 0|19,8|0|0|gleich|
|161|k_ballsaal_carpet_19|K_ballsaal_tiles.png @ 48,32|3|3|6|38|2|3|3|2|0 35 0 35 0 35 0 35 0 35 0 35 0 35 0 35|0 0 35 0 0 35 35 35 35 35 35 35 35 35 35 35|22,3|0|0|gleich|
|162|k_ballsaal_carpet_20|K_ballsaal_tiles.png @ 64,32|6|6|2|5|1|6|3|7|35 35 35 35 35 35 35 35 35 35 35 35 35 35 35 35|35 35 35 35 35 35 35 35 35 35 35 35 35 35 35 35|20,4|0|0|gleich|
|163|k_ballsaal_carpet_21|K_ballsaal_tiles.png @ 80,32|3|3|6|33|2|3|3|2|35 0 35 0 35 0 35 0 35 0 35 0 35 0 35 0|35 35 35 35 35 35 35 35 35 35 35 0 21 0 0 0|20,4|0|0|gleich|
|164|k_ballsaal_carpet_27|K_ballsaal_tiles.png @ 48,48|1|1|6|64|2|1|1|0|35 0 35 0 35 0 35 0 35 0 35 0 35 35 0 0|0 0 10 56 0 35 0 35 0 35 0 35 0 35 0 35|21,6|0|0|gleich|
|165|k_ballsaal_carpet_28|K_ballsaal_tiles.png @ 64,48|2|2|3|37|2|2|2|1|0 35 35 35 35 35 35 35 35 35 0 35 35 35 0 0|0 0 35 0 35 0 35 0 35 0 35 0 35 0 35 0|14,6|0|0|gleich|
|166|k_ballsaal_carpet_29|K_ballsaal_tiles.png @ 80,48|1|1|10|62|2|1|1|0|0 35 0 0 0 0 35 35 0 35 0 10 0 35 0 0|0 35 0 35 0 35 0 35 0 35 0 35 70 35 0 0|23,2|0|0|gleich|
|167|cryptTop|Zeichenfunktion|60|60|2|240|15|60|20|60|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|13 13 13 13 13 13 13 13 13 13 13 13 13 13 13 13|20,0|0|0|neu|
|168|cryptFace|12b_03_crypt_tiles.png @ 80,48|18|18|9|34|3|18|18|17|98 0 20 67 70 70 70 70 70 70 70 67 18 16 5 70|0 40 40 60 31 57 40 31 40 40 40 28 28 37 37 28|48,5|0|0|100|
|169|stone|12b_03_crypt_tiles.png @ 48,16|170|170|5|217|5|160|18|291|0 0 0 0 0 20 21 20 0 0 0 0 20 0 20 20|0 20 0 20 20 20 40 20 0 0 0 0 0 0 0 20|12,3|0|0|100|
|170|altar|12b_03_crypt_tiles.png @ 64,32|9|9|18|45|4|2|2|4|0 10 0 16 16 16 16 16 16 0 0 16 0 57 16 70|0 67 67 70 70 70 70 70 70 70 70 70 70 70 70 70|28,7|0|0|gleich|
|171|fac_fabrik_window_1|D_03_fassade_fabrik.png @ 80,16|1|1|11|58|2|1|1|0|0 0 0 0 19 0 0 0 0 0 19 0 19 0 19 0|0 0 0 0 15 0 0 0 15 0 19 0 0 0 0 0|9,2|0|0|gleich|
|172|fac_fabrik_window_4|D_03_fassade_fabrik.png @ 64,16|1|1|15|58|3|1|1|0|0 0 19 15 0 0 0 0 0 0 0 0 0 0 19 0|0 0 19 0 15 0 0 15 0 0 19 15 0 0 0 0|8,5|0|0|gleich|
|173|rubble|12b_01_st_ebba_cemetery_tiles.png @ 96,32|41|41|11|7|1|7|7|33|0 0 0 0 0 0 0 0 0 0 0 0 33 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|44,1|0|0|gleich|
|174|charred|12b_01_st_ebba_cemetery_tiles.png @ 96,0|99|99|7|132|5|99|14|162|50 0 50 50 50 50 50 50 50 46 50 50 50 50 50 0|0 0 0 50 50 50 50 50 50 50 50 50 50 50 50 50|42,0|0|0|100|
|175|path|12b_01_st_ebba_cemetery_tiles.png @ 48,0|48|48|3|204|10|48|35|47|0 75 0 98 0 98 98 0 98 0 0 98 0 0 0 0|0 98 98 98 98 98 98 98 98 75 98 98 98 98 98 0|50,8|0|0|100|
|176|grave|12b_01_st_ebba_cemetery_tiles.png @ 48,64|23|23|14|25|4|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,6|0|0|gleich|
|177|roofEaveBottom|02_04_roofs_v2.png @ 0,16|6|6|13|32|4|6|6|5|30 30 30 11 30 30 11 30 30 30 10 20 98 11 21 10|0 0 0 24 21 0 0 50 30 40 34 40 30 30 21 20|23,4|0|0|gleich|
|178|brick|02_03_facades.png @ 0,0|9|9|7|17|2|6|3|7|0 9 11 7 9 6 7 11 6 7 0 7 11 14 11 0|9 0 14 9 14 9 9 29 18 29 14 0 20 14 26 9|13,3|0|0|gleich|
|179|window|02_03_facades.png @ 0,16|2|2|17|10|2|1|1|0|6 11 0 11 0 6 7 11 7 0 7 7 9 0 9 0|29 14 26 20 24 24 24 10 10 24 24 20 19 26 9 26|14,4|0|0|gleich|
|180|openGrave|gd_grab_offen.png @ 0,0|1|1|10|32|4|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,9|0|0|gleich|
|181|door|02_03_facades.png @ 0,32|1|1|13|20|2|1|1|0|0 0 0 0 0 0 0 9 6 9 6 6 0 0 9 9|7 14 29 23 26 0 11 109 109 19 9 26 28 9 11 14|14,9|0|0|gleich|
|182|gaskanaele_wallTop_wall_9|C_09_gaskanaele.png @ 144,0|78|78|13|50|3|5|3|22|13 73 49 0 13 23 23 15 19 23 36 23 26 19 19 13|0 27 13 13 0 0 27 27 13 0 0 36 36 36 36 0|16,0|0|0|100|
|183|gaskanaele_wallTop_wall_8|C_09_gaskanaele.png @ 128,0|80|80|13|38|3|7|5|36|27 96 27 13 11 23 23 23 36 23 36 23 39 23 23 13|15 15 15 15 14 15 27 27 27 23 27 27 0 13 27 0|20,5|0|0|100|
|184|gaskanaele_wallTop_wall_10|C_09_gaskanaele.png @ 160,0|74|74|9|70|3|8|4|35|49 49 13 13 0 14 14 23 36 23 27 23 23 23 23 27|22 22 22 36 23 22 22 0 36 36 0 0 22 22 0 0|20,1|0|0|100|
|185|gaskanaele_wallTop_wall_11|C_09_gaskanaele.png @ 176,0|86|86|12|61|3|10|4|39|0 0 0 11 11 9 19 9 27 23 27 23 23 16 22 0|0 0 0 0 0 0 13 27 26 22 22 22 22 26 36 0|17,8|0|0|100|
|186|gaskanaele_wallFace_wall_1|C_09_gaskanaele.png @ 16,0|6|6|9|45|3|1|1|0|36 0 15 0 0 15 23 0 16 14 19 13 16 20 0 15|15 36 36 15 36 36 36 36 15 36 22 36 36 36 36 36|20,4|0|0|100|
|187|gaskanaele_wallFace_wall_2|C_09_gaskanaele.png @ 32,0|8|8|11|71|3|1|1|0|49 36 14 0 9 15 14 14 14 0 0 0 13 23 23 27|0 0 22 0 22 22 0 15 15 26 36 22 36 36 36 22|21,1|0|0|100|
|188|gaskanaele_wallFace_wall_5|C_09_gaskanaele.png @ 80,0|10|10|14|57|3|2|2|2|27 63 27 0 23 23 23 23 23 23 36 23 39 23 36 27|0 13 13 13 13 13 13 13 13 13 22 0 15 22 22 0|20,6|0|0|100|
|189|gaskanaele_floor_floor_2|C_09_gaskanaele.png @ 16,16|29|29|8|72|3|4|2|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|6,0|0|0|100|
|190|gaskanaele_floor_floor_0|C_09_gaskanaele.png @ 368,0|33|33|8|79|4|6|3|10|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|4,9|0|0|100|
|191|gaskanaele_floor_floor_3|C_09_gaskanaele.png @ 32,16|27|27|8|123|3|3|3|6|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|7,3|0|0|100|
|192|gaskanaele_floor_floor_5|C_09_gaskanaele.png @ 64,16|24|24|8|133|2|2|2|2|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|6,7|0|0|100|
|193|gaskanaele_wallFace_wall_6|C_09_gaskanaele.png @ 96,0|4|4|13|58|3|2|2|1|49 63 27 0 23 36 23 14 26 14 19 14 22 20 27 13|36 36 26 22 15 15 15 15 15 27 27 27 27 13 13 0|20,1|0|0|100|
|194|gaskanaele_wallFace_wall_4|C_09_gaskanaele.png @ 64,0|3|3|14|76|3|1|1|0|27 73 13 0 0 11 23 23 23 23 15 23 15 18 24 13|15 36 26 22 0 14 13 27 27 27 27 27 27 13 13 0|16,5|0|0|100|
|195|gaskanaele_wallFace_wall_7|C_09_gaskanaele.png @ 112,0|3|3|11|85|3|1|1|0|0 0 15 0 14 14 14 14 23 0 15 13 23 13 0 0|15 22 0 22 0 15 15 0 36 36 15 22 0 23 0 15|19,5|0|0|100|
|196|gaskanaele_wallFace_wall_3|C_09_gaskanaele.png @ 48,0|5|5|13|59|4|1|1|0|49 63 23 0 11 23 23 23 36 23 23 23 36 39 36 13|0 0 27 27 27 27 27 27 27 15 0 15 22 22 36 36|19,2|0|0|100|
|197|gaskanaele_wallFace_wall_0|C_09_gaskanaele.png @ 0,0|7|7|11|46|2|2|2|1|0 0 0 0 0 14 13 0 0 0 0 13 0 0 18 0|0 22 22 36 36 23 36 36 36 36 23 36 36 36 22 0|20,3|0|0|100|
|198|gaskanaele_floor_floor_6|C_09_gaskanaele.png @ 80,16|36|36|9|75|2|5|3|11|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,7|0|0|100|
|199|gaskanaele_floor_floor_1|C_09_gaskanaele.png @ 0,16|29|29|8|106|3|4|3|10|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|6,1|0|0|100|
|200|gaskanaele_floor_floor_4|C_09_gaskanaele.png @ 48,16|31|31|8|84|3|3|2|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,5|0|0|100|
|201|gaskanaele_water_water|C_09_gaskanaele.png @ 192,64|45|45|11|111|8|25|25|41|0 19 18 68 25 100 22 15 0 0 0 0 0 0 22 0|36 27 36 27 27 13 27 49 36 36 36 36 36 27 36 36|21,2|0|0|100|
|202|gc_shelf_4|GC_revier_moebel.png @ 64,0|6|6|15|60|2|2|2|1|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|21,4|0|0|gleich|
|203|j_giesserei_wallTop_5|J_giesserei_tiles.png @ 80,0|29|29|4|249|9|3|3|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,0|0|0|100|
|204|j_giesserei_wallTop_4|J_giesserei_tiles.png @ 64,0|23|23|4|252|11|3|3|6|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|9,0|0|0|100|
|205|j_giesserei_wallTop_8|J_giesserei_tiles.png @ 0,16|25|25|5|242|8|2|2|4|0 0 0 0 0 0 0 0 0 0 0 0 0 15 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|11,2|0|0|100|
|206|j_giesserei_wallTop_9|J_giesserei_tiles.png @ 16,16|21|21|4|207|5|2|2|3|0 0 0 0 0 0 0 15 0 15 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|9,7|0|0|100|
|207|j_giesserei_wallFace_24|J_giesserei_tiles.png @ 0,48|6|6|10|22|2|2|2|1|0 16 0 0 0 0 8 0 0 19 19 8 0 0 0 0|27 27 24 24 24 22 24 36 27 24 27 27 24 24 27 27|21,7|0|0|100|
|208|j_giesserei_wallFace_23|J_giesserei_tiles.png @ 112,32|5|5|10|23|2|1|1|0|0 0 18 0 19 0 19 0 0 0 8 0 20 19 8 8|24 27 24 24 24 25 24 51 36 36 51 12 57 24 27 27|24,9|0|0|98,05|
|209|j_giesserei_wallFace_27|J_giesserei_tiles.png @ 48,48|2|2|10|24|2|1|1|0|33 25 36 36 19 8 20 0 8 8 20 20 0 0 23 8|57 49 60 22 60 57 60 36 15 19 25 39 24 24 27 27|24,6|0|0|100|
|210|j_giesserei_wallFace_20|J_giesserei_tiles.png @ 64,32|4|4|9|48|2|1|1|0|0 0 22 0 0 19 0 8 0 8 0 0 0 0 8 19|36 27 24 24 27 27 24 24 24 24 24 24 25 24 27 27|22,7|0|0|100|
|211|j_giesserei_wallFace_26|J_giesserei_tiles.png @ 32,48|5|5|10|21|2|1|1|0|24 57 22 36 20 8 20 19 0 19 31 20 8 19 19 8|24 36 24 36 49 0 0 23 23 0 19 8 8 20 8 8|19,8|0|0|100|
|212|j_giesserei_wallFace_25|J_giesserei_tiles.png @ 16,48|4|4|10|19|3|2|2|1|0 0 22 0 0 8 0 19 8 0 0 0 20 8 8 0|24 24 27 24 24 25 12 27 36 27 24 24 27 27 24 24|22,2|0|0|99,61|
|213|j_giesserei_window_28|J_giesserei_tiles.png @ 64,48|6|6|14|8|2|1|1|0|0 0 19 0 19 20 0 8 8 19 0 19 0 0 8 8|0 8 19 8 8 19 25 0 0 31 0 31 8 0 0 8|16,8|0|0|gleich|
|214|j_giesserei_floor_3|J_giesserei_tiles.png @ 48,0|97|97|5|28|2|6|4|46|0 23 19 19 19 0 19 20 8 0 0 19 23 23 23 23|23 8 20 0 0 23 0 8 0 0 26 26 26 8 0 0|14,9|0|0|100|
|215|j_giesserei_crate_35|J_giesserei_tiles.png @ 48,64|6|6|12|21|3|3|2|3|0 13 0 0 0 0 8 0 0 19 0 0 0 36 36 36|23 15 13 0 13 23 0 13 13 0 0 15 0 13 36 13|16,6|0|0|gleich|
|216|j_giesserei_crate_34|J_giesserei_tiles.png @ 32,64|4|4|9|47|5|1|1|0|0 23 0 0 0 0 8 0 0 0 0 0 0 19 19 0|23 15 23 23 23 26 23 36 23 0 23 23 23 23 23 23|15,9|0|0|gleich|
|217|j_giesserei_crate_36|J_giesserei_tiles.png @ 64,64|4|4|8|92|5|2|2|1|15 0 8 19 0 0 0 0 0 0 19 0 0 0 0 27|45 20 45 31 31 31 31 31 31 31 31 31 31 31 36 57|20,8|0|0|gleich|
|218|j_giesserei_floor_2|J_giesserei_tiles.png @ 32,0|88|88|5|21|3|8|3|32|8 8 0 20 0 15 8 8 22 8 0 8 0 0 0 0|20 31 45 20 0 20 15 19 23 19 15 0 15 20 0 19|15,2|0|0|100|
|219|j_giesserei_sand_57|J_giesserei_tiles.png @ 16,112|12|12|6|109|3|2|2|1|0 0 0 25 36 25 25 25 25 25 25 0 0 25 0 0|0 0 25 0 0 25 25 0 0 25 25 25 0 0 25 0|21,1|0|0|gleich|
|220|j_giesserei_floor_1|J_giesserei_tiles.png @ 16,0|87|87|8|14|2|8|4|28|0 0 22 8 19 0 0 0 0 0 0 8 0 8 8 0|19 19 23 20 26 26 20 20 0 20 23 20 19 20 19 19|15,0|0|0|100|
|221|j_giesserei_floor_0|J_giesserei_tiles.png @ 0,0|95|95|4|29|3|8|5|45|0 0 0 15 19 20 15 20 20 0 8 0 8 8 8 0|0 0 20 8 8 20 8 26 0 8 20 0 8 8 0 0|13,1|0|0|100|
|222|j_giesserei_sand_56|J_giesserei_tiles.png @ 0,112|21|21|7|123|4|8|6|8|0 0 0 0 25 25 25 25 25 25 25 25 0 25 0 0|0 0 0 25 25 25 25 25 25 25 25 25 0 36 0 0|21,4|0|0|gleich|
|223|j_giesserei_crate_33|J_giesserei_tiles.png @ 16,64|6|6|10|45|3|2|2|2|0 0 0 0 0 0 19 0 19 18 19 0 0 0 0 19|23 15 15 15 23 23 23 23 23 23 0 23 23 23 23 15|16,9|0|0|gleich|
|224|j_giesserei_slag_55|J_giesserei_tiles.png @ 112,96|8|8|6|210|5|2|2|1|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 15 0 0 0 0 0 0 0 15 0|13,6|0|0|gleich|
|225|j_giesserei_sand_12|J_giesserei_tiles.png @ 64,16|11|11|7|60|3|2|2|1|25 25 25 0 0 0 0 0 0 0 0 0 0 36 25 0|25 0 25 0 25 0 0 22 25 0 0 0 25 0 0 0|23,4|0|0|gleich|
|226|j_giesserei_slag_52|J_giesserei_tiles.png @ 64,96|3|3|6|157|5|1|1|0|15 0 15 0 0 0 15 0 0 0 0 0 0 0 0 0|15 0 0 0 15 0 0 0 0 0 15 15 0 15 0 0|14,2|0|0|gleich|
|227|j_giesserei_sand_13|J_giesserei_tiles.png @ 80,16|10|10|6|84|4|3|2|2|0 0 0 25 25 25 25 25 0 0 0 25 0 0 25 0|0 25 25 25 0 0 25 25 25 25 25 25 47 25 25 0|21,2|0|0|gleich|
|228|j_giesserei_slag_53|J_giesserei_tiles.png @ 80,96|6|6|6|74|4|1|1|0|0 0 0 22 100 15 0 0 22 15 0 0 0 0 0 0|0 0 15 0 0 0 0 0 0 0 0 0 0 0 0 0|19,5|0|0|gleich|
|229|j_giesserei_slag_54|J_giesserei_tiles.png @ 96,96|8|8|6|195|5|1|1|0|0 15 15 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|14,6|0|0|gleich|
|230|j_giesserei_bench_41|J_giesserei_tiles.png @ 16,80|3|3|9|30|3|3|3|2|8 0 22 19 19 0 0 0 0 0 0 0 0 0 0 0|23 18 0 26 26 26 26 15 26 26 26 26 23 27 22 26|13,3|0|0|gleich|
|231|j_giesserei_shelf_42|J_giesserei_tiles.png @ 32,80|1|1|8|32|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 19 0 0 0 0 0 0 19 0 0 0 0 0|18,6|0|0|gleich|
|232|j_giesserei_shelf_43|J_giesserei_tiles.png @ 48,80|2|2|9|16|2|2|2|1|0 0 0 0 0 13 0 0 0 0 0 0 0 0 0 0|0 0 22 19 22 19 19 0 0 0 0 0 19 58 0 0|18,6|0|0|gleich|
|233|b_interieur_wallTop_24|02_07_interiors.png @ 0,48|22|22|5|137|7|3|3|9|0 0 0 17 0 17 0 0 11 0 0 0 0 0 0 0|11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 11|9,6|0|0|100|
|234|b_interieur_wallTop_25|02_07_interiors.png @ 16,48|23|23|5|139|5|2|2|5|0 11 0 17 6 17 0 0 0 0 0 0 0 0 0 0|11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 11|7,0|0|0|100|
|235|b_interieur_wallTop_26|02_07_interiors.png @ 32,48|25|25|4|147|7|6|5|13|0 0 0 17 0 0 0 0 0 0 0 0 0 0 18 0|11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 11|7,2|0|0|100|
|236|b_interieur_wallFace_19|02_07_interiors.png @ 48,32|4|4|4|160|3|2|2|1|0 0 11 0 0 0 11 0 0 11 0 0 0 0 0 0|11 11 0 11 0 11 20 11 11 11 11 0 11 0 0 11|8,6|0|0|100|
|237|b_interieur_wallFace_17|02_07_interiors.png @ 16,32|6|6|5|153|3|3|3|2|0 0 11 0 0 10 0 0 0 0 11 0 0 0 0 0|11 11 0 11 0 11 11 20 11 11 13 0 11 0 11 11|6,3|0|0|100|
|238|b_interieur_wallFace_16|02_07_interiors.png @ 0,32|5|5|4|154|3|2|2|1|0 0 11 0 0 0 0 0 0 0 0 0 0 0 0 0|11 11 0 11 0 11 11 11 11 11 11 0 11 0 11 11|6,1|0|0|100|
|239|b_interieur_wallFace_21|02_07_interiors.png @ 80,32|4|4|4|155|3|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|11 0 0 11 0 11 11 11 11 11 11 0 11 0 11 11|9,4|0|0|100|
|240|b_interieur_wallFace_20|02_07_interiors.png @ 64,32|5|5|3|157|3|1|1|0|0 0 11 0 0 0 0 0 0 0 0 0 0 0 0 0|11 11 0 11 0 11 11 11 11 11 11 0 11 0 11 11|6,9|0|0|100|
|241|b_interieur_wallFace_18|02_07_interiors.png @ 32,32|4|4|4|127|3|1|1|0|0 0 11 0 0 0 0 0 0 11 0 0 0 0 0 0|11 11 0 11 0 11 11 0 11 20 0 0 11 0 0 11|8,1|0|0|100|
|242|b_interieur_floor_8|02_07_interiors.png @ 0,16|55|55|4|135|3|10|4|38|18 0 0 0 0 0 0 0 0 0 0 0 18 0 0 0|18 0 0 18 0 0 0 0 0 0 0 0 0 0 0 0|7,4|0|0|100|
|243|b_interieur_floor_10|02_07_interiors.png @ 32,16|48|48|2|123|4|9|4|28|0 0 0 0 18 0 0 18 0 0 18 0 0 0 0 0|0 18 0 18 18 18 18 18 0 0 0 0 0 0 0 0|7,5|0|0|100|
|244|b_interieur_floor_9|02_07_interiors.png @ 16,16|50|50|3|156|4|7|3|31|0 0 0 0 0 0 0 0 0 0 18 0 18 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 18 0 0|6,3|0|0|100|
|245|tavern_shelf_bar_3|C_05_taverne.png @ 0,16|6|6|12|24|3|1|1|0|0 0 0 0 0 28 0 11 15 15 15 15 27 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|23,3|0|0|gleich|
|246|j_haus_vey_wallTop_18|J_haus_vey_tiles.png @ 32,32|13|13|10|106|5|2|2|1|12 0 0 0 15 0 0 18 0 27 0 0 0 0 0 0|12 0 0 12 12 0 0 12 33 12 12 0 0 12 12 0|11,2|0|0|gleich|
|247|j_haus_vey_wallTop_17|J_haus_vey_tiles.png @ 16,32|22|22|8|114|5|3|3|5|0 12 0 15 0 0 0 0 0 27 0 0 0 0 0 0|12 12 12 12 12 12 12 12 27 12 12 12 12 12 12 12|12,4|0|0|gleich|
|248|j_haus_vey_wallTop_21|J_haus_vey_tiles.png @ 80,32|24|24|7|110|6|3|3|8|0 0 15 19 0 0 0 27 27 0 27 0 0 0 0 0|12 12 12 12 12 12 12 12 12 12 12 12 12 12 12 12|12,1|0|0|gleich|
|249|j_haus_vey_wallTop_22|J_haus_vey_tiles.png @ 96,32|17|17|10|91|5|2|2|3|0 21 9 0 19 0 0 0 27 0 0 0 0 0 0 0|12 12 12 12 12 12 12 12 12 12 12 27 12 12 12 12|11,9|0|0|gleich|
|250|j_haus_vey_wallFace_27|J_haus_vey_tiles.png @ 48,48|5|5|9|90|6|2|2|1|0 0 33 33 33 33 33 33 60 88 22 0 0 0 0 8|27 27 27 27 27 27 27 27 51 57 27 24 39 57 46 24|14,5|0|0|gleich|
|251|j_haus_vey_wallFace_26|J_haus_vey_tiles.png @ 32,48|3|3|9|113|5|2|2|1|0 0 0 21 0 0 0 0 19 9 0 0 0 0 0 0|27 27 27 27 60 27 27 36 27 27 27 27 27 27 27 27|8,5|0|0|gleich|
|252|j_haus_vey_wallFace_30|J_haus_vey_tiles.png @ 96,48|4|4|10|104|5|2|2|1|0 0 0 0 0 0 0 0 0 9 0 0 0 0 0 0|27 49 27 27 27 27 27 51 27 27 60 49 60 60 77 27|9,9|0|0|gleich|
|253|j_haus_vey_wallFace_25|J_haus_vey_tiles.png @ 16,48|1|1|10|86|4|1|1|0|0 0 0 33 0 0 0 0 0 0 0 0 0 0 0 0|36 36 51 36 36 36 51 36 36 36 36 36 57 57 51 36|15,1|0|0|gleich|
|254|j_haus_vey_wallFace_24|J_haus_vey_tiles.png @ 0,48|2|2|10|51|4|1|1|0|33 33 33 33 33 33 33 33 57 88 27 23 8 8 8 20|57 57 57 39 19 23 23 23 51 36 36 36 36 36 27 36|18,8|0|0|gleich|
|255|j_haus_vey_wallFace_29|J_haus_vey_tiles.png @ 80,48|4|4|10|105|4|2|2|1|0 0 0 0 0 0 0 0 12 9 0 0 0 0 0 0|27 27 27 36 27 27 27 27 27 27 27 27 60 0 51 27|10,2|0|0|gleich|
|256|j_haus_vey_picture_28|J_haus_vey_tiles.png @ 64,48|1|1|9|69|5|1|1|0|33 21 33 21 21 33 21 21 33 60 22 19 19 0 8 8|57 46 57 57 23 27 27 27 27 27 27 27 27 27 27 27|18,2|0|0|gleich|
|257|j_haus_vey_cabinet_34|J_haus_vey_tiles.png @ 32,64|2|2|10|18|3|2|2|1|0 0 0 15 15 0 0 0 9 9 11 11 9 9 13 11|9 26 26 49 8 8 19 19 0 0 19 30 22 49 26 13|20,8|0|0|gleich|
|258|j_haus_vey_cabinet_33|J_haus_vey_tiles.png @ 16,64|1|1|10|51|6|1|1|0|0 0 27 0 0 0 0 0 0 0 0 0 0 0 0 19|22 8 49 30 0 30 27 20 26 30 30 30 30 23 22 8|21,8|0|0|gleich|
|259|j_haus_vey_floor_5|J_haus_vey_tiles.png @ 80,0|27|27|4|62|4|4|4|4|0 0 8 0 22 22 19 19 19 22 0 22 0 22 22 8|8 22 19 0 19 22 0 8 0 8 0 19 0 0 0 0|10,7|0|0|100|
|260|j_haus_vey_floor_0|J_haus_vey_tiles.png @ 0,0|22|22|4|54|3|5|5|5|8 0 0 8 0 0 20 22 19 8 0 8 0 8 0 0|0 0 8 0 8 19 0 19 0 0 8 8 0 0 8 8|7,8|0|0|100|
|261|j_haus_vey_floor_57|J_haus_vey_tiles.png @ 16,112|18|18|6|138|4|2|2|1|0 0 0 0 19 0 0 0 0 0 19 0 0 0 0 0|0 19 0 0 0 0 8 0 0 0 0 0 19 0 0 0|6,5|0|0|100|
|262|j_haus_vey_floor_56|J_haus_vey_tiles.png @ 0,112|22|22|5|167|6|3|2|4|0 0 0 19 19 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|7,2|0|0|100|
|263|j_haus_vey_floor_61|J_haus_vey_tiles.png @ 80,112|17|17|3|70|3|4|3|5|8 0 0 0 0 0 0 0 8 8 19 8 0 0 0 0|0 0 0 0 0 0 0 8 0 0 0 0 0 8 8 8|5,7|0|0|100|
|264|j_haus_vey_floor_6|J_haus_vey_tiles.png @ 96,0|27|27|5|80|3|3|2|7|0 0 22 8 0 22 22 8 22 8 19 8 0 0 22 22|19 8 8 19 8 0 19 19 0 0 8 8 22 0 22 8|10,0|0|0|100|
|265|j_haus_vey_cabinet_35|J_haus_vey_tiles.png @ 48,64|2|2|9|47|3|2|2|1|0 0 9 0 9 0 0 9 0 72 9 9 0 0 11 9|0 0 23 57 57 57 57 72 57 57 57 72 57 30 0 9|22,3|0|0|gleich|
|266|j_haus_vey_floor_62|J_haus_vey_tiles.png @ 96,112|22|22|5|101|3|4|3|4|8 8 8 0 0 0 0 0 0 19 0 19 0 0 0 0|0 8 0 0 19 0 0 0 19 8 0 19 19 0 8 8|8,8|0|0|100|
|267|j_haus_vey_wear_58|J_haus_vey_tiles.png @ 32,112|9|9|7|48|4|2|2|2|0 0 0 0 19 0 0 19 0 0 19 19 0 0 0 0|0 0 8 19 0 22 0 0 0 0 0 8 0 0 0 0|5,6|0|0|gleich|
|268|j_haus_vey_floor_1|J_haus_vey_tiles.png @ 16,0|20|20|4|25|2|4|4|6|20 8 19 8 31 0 19 0 8 0 8 8 8 8 19 0|0 0 19 0 0 0 0 19 19 19 8 0 0 0 19 20|9,7|0|0|100|
|269|j_haus_vey_wear_63|J_haus_vey_tiles.png @ 112,112|5|5|10|142|4|1|1|0|0 0 0 0 0 0 0 0 19 0 0 0 0 0 0 8|0 0 0 0 0 0 8 19 0 0 0 0 0 0 0 8|7,4|0|0|gleich|
|270|j_haus_vey_wear_60|J_haus_vey_tiles.png @ 64,112|3|3|9|160|4|1|1|0|0 0 8 0 0 19 0 0 0 0 0 0 0 0 0 0|0 0 8 22 19 19 0 0 8 0 0 0 0 8 0 0|6,3|0|0|gleich|
|271|j_haus_vey_wear_4|J_haus_vey_tiles.png @ 64,0|1|1|9|48|4|1|1|0|8 0 8 0 0 8 0 0 0 0 0 0 0 0 8 8|0 8 0 19 0 20 8 0 0 8 8 0 8 0 0 0|8,5|0|0|gleich|
|272|wallTop|Zeichenfunktion|3706|3706|2|240|15|636|52|4914|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|14 14 14 14 14 14 14 14 14 14 14 14 14 14 14 14|19,4|0|0|neu|
|273|g_katakomben_wallFace_61|G_01_katakomben.png @ 80,112|41|41|12|25|2|2|2|6|22 24 51 36 15 27 15 13 0 0 0 0 0 0 36 0|36 15 15 15 15 15 15 22 0 0 0 0 27 15 15 15|16,8|0|0|gleich|
|274|g_katakomben_wallFace_10|G_01_katakomben.png @ 32,16|47|47|13|22|2|2|2|5|22 25 69 0 0 0 22 15 15 0 0 13 15 0 36 0|0 22 22 22 0 0 22 0 0 0 22 0 36 22 0 22|17,0|0|0|gleich|
|275|g_katakomben_wallFace_9|G_01_katakomben.png @ 16,16|48|48|11|38|2|3|3|12|0 0 0 15 15 15 15 15 0 0 0 0 0 0 0 0|0 22 22 0 0 0 0 0 0 0 0 0 0 0 22 0|11,9|0|0|gleich|
|276|g_katakomben_candle_14|G_01_katakomben.png @ 96,16|8|8|11|27|2|1|1|0|0 22 15 0 0 15 15 0 15 0 0 0 15 0 0 0|36 36 0 25 22 22 22 22 22 22 22 22 36 22 22 36|17,0|0|0|gleich|
|277|g_katakomben_wallTop_8|G_01_katakomben.png @ 0,16|221|221|5|144|4|13|13|155|0 0 0 25 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 15 0 15 0 0 0|13,4|0|0|gleich|
|278|g_katakomben_wallFace_60|G_01_katakomben.png @ 64,112|52|52|11|10|2|3|3|11|22 25 36 36 15 27 0 13 23 0 19 0 0 0 36 0|15 15 22 36 36 15 15 15 15 15 15 0 15 15 15 36|18,3|0|0|gleich|
|279|g_katakomben_moss_1|G_01_katakomben.png @ 16,0|77|77|5|156|4|2|2|3|0 0 0 36 0 0 0 0 18 0 0 0 22 22 0 0|0 0 18 0 18 0 0 18 18 0 0 0 19 0 0 0|10,1|0|0|gleich|
|280|g_katakomben_moss_38|G_01_katakomben.png @ 96,64|80|80|5|133|5|2|2|5|0 36 0 0 22 0 0 15 26 0 0 0 18 0 36 0|0 0 0 0 18 0 0 18 0 0 0 0 0 0 22 0|10,7|0|0|gleich|
|281|g_katakomben_floor_40|G_01_katakomben.png @ 0,80|149|149|5|236|7|3|2|17|0 0 0 0 0 0 0 27 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,4|0|0|100|
|282|g_katakomben_floor_0|G_01_katakomben.png @ 0,0|127|127|4|189|7|3|2|9|0 0 0 22 0 0 0 0 0 22 22 22 22 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 36 0 0 0|9,3|0|0|100|
|283|g_katakomben_pillar_31|G_01_katakomben.png @ 112,48|16|16|10|47|2|1|1|0|0 0 0 0 0 15 0 0 0 0 0 0 15 0 0 0|36 36 36 36 36 15 19 57 22 36 0 0 36 36 36 36|21,7|0|0|gleich|
|284|g_katakomben_floor_5|G_01_katakomben.png @ 80,0|161|161|5|73|3|3|2|29|0 0 0 15 0 0 22 22 22 22 22 0 0 0 22 0|0 0 0 22 0 22 22 22 0 0 22 0 22 0 0 0|11,4|0|0|100|
|285|g_katakomben_floor_6|G_01_katakomben.png @ 96,0|139|139|4|227|5|4|3|21|0 0 0 0 0 0 0 0 0 0 0 0 22 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|7,4|0|0|100|
|286|g_katakomben_floor_4|G_01_katakomben.png @ 64,0|173|173|6|135|6|3|2|37|0 0 0 36 0 0 0 0 24 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 22 22 0 0 22 0 0 0|7,8|0|0|100|
|287|g_katakomben_candle_15|G_01_katakomben.png @ 112,16|3|3|12|27|3|1|1|0|22 0 0 0 0 0 15 15 0 0 15 13 15 0 0 15|22 22 0 18 22 22 22 22 22 22 22 22 36 0 22 15|15,6|0|0|gleich|
|288|g_katakomben_niche_13|G_01_katakomben.png @ 80,16|21|21|12|17|2|2|2|2|0 25 84 22 0 15 19 0 27 36 15 0 15 15 19 15|36 22 22 22 22 22 22 22 22 22 22 22 22 22 22 22|19,2|0|0|gleich|
|289|g_katakomben_rubble_47|G_01_katakomben.png @ 112,80|16|16|7|81|3|2|2|2|0 0 0 0 0 0 0 22 0 0 0 0 0 0 0 0|0 0 0 22 0 0 0 22 0 0 0 0 0 0 0 0|11,8|0|0|gleich|
|290|g_katakomben_floor_42|G_01_katakomben.png @ 32,80|124|124|4|216|5|4|2|19|0 0 0 0 36 0 36 0 0 0 0 22 0 0 0 0|0 0 0 0 0 0 24 0 0 0 0 0 36 0 0 0|9,8|0|0|100|
|291|g_katakomben_bones_62|G_01_katakomben.png @ 96,112|13|13|11|25|3|1|1|0|0 36 0 0 0 0 15 15 0 15 15 0 15 0 15 0|36 36 36 51 0 36 15 22 15 0 0 15 36 36 36 36|34,0|0|0|gleich|
|292|g_katakomben_rubble_46|G_01_katakomben.png @ 96,80|17|17|7|162|5|2|2|1|0 0 0 0 22 0 36 22 0 0 0 0 0 22 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|18,8|0|0|gleich|
|293|g_katakomben_floor_43|G_01_katakomben.png @ 48,80|123|123|4|85|5|6|4|31|0 0 0 0 0 0 22 22 0 0 22 22 0 0 0 0|0 0 0 24 0 0 0 0 36 22 22 22 36 22 0 0|10,0|0|0|100|
|294|g_katakomben_floor_37|G_01_katakomben.png @ 80,64|129|129|4|229|6|2|2|12|0 0 24 0 0 0 36 24 0 0 36 0 36 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,8|0|0|100|
|295|g_katakomben_floor_51|G_01_katakomben.png @ 48,96|153|153|5|201|5|4|3|22|0 0 0 22 0 0 0 0 0 0 0 0 0 0 0 0|22 0 0 0 22 0 0 0 22 0 0 0 0 0 22 22|9,4|0|0|100|
|296|g_katakomben_bones_63|G_01_katakomben.png @ 112,112|4|4|12|18|2|1|1|0|0 0 15 0 0 0 15 15 0 15 0 0 0 0 0 0|36 36 36 36 15 0 0 36 22 19 0 0 63 36 36 36|29,5|0|0|gleich|
|297|g_katakomben_floor_49|G_01_katakomben.png @ 16,96|146|146|6|118|5|4|4|24|24 22 0 0 22 24 0 22 0 0 0 22 22 0 0 0|0 0 0 0 0 0 0 0 0 22 22 22 15 22 22 24|11,0|0|0|100|
|298|g_katakomben_rubble_45|G_01_katakomben.png @ 80,80|15|15|6|179|5|2|2|3|0 0 0 0 0 0 24 22 0 0 0 0 22 22 0 0|0 0 0 0 0 0 0 0 0 0 0 0 24 0 0 0|15,6|0|0|gleich|
|299|g_katakomben_niche_12|G_01_katakomben.png @ 64,16|4|4|12|38|3|1|1|0|0 0 0 15 0 15 0 0 15 15 15 15 0 15 15 0|22 36 36 15 0 0 36 22 36 57 0 36 0 51 36 22|16,2|0|0|gleich|
|300|g_katakomben_pillar_30|G_01_katakomben.png @ 96,48|13|13|9|53|4|1|1|0|0 40 0 22 0 0 0 0 0 0 0 22 0 15 0 0|0 22 22 0 36 0 0 0 22 22 22 15 22 22 22 0|18,5|0|0|gleich|
|301|g_katakomben_rubble_44|G_01_katakomben.png @ 64,80|12|12|6|181|4|1|1|0|0 0 0 0 36 0 0 22 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 24 0 0|17,7|0|0|gleich|
|302|g_katakomben_niche_11|G_01_katakomben.png @ 48,16|5|5|11|36|3|1|1|0|0 0 0 15 0 0 0 0 0 0 0 15 0 0 15 0|22 22 36 0 0 0 0 36 22 0 0 0 15 36 36 22|13,9|0|0|gleich|
|303|g_katakomben_grave_16|G_01_katakomben.png @ 0,32|8|8|11|54|4|1|1|0|0 25 25 36 36 36 36 22 20 22 22 22 22 0 22 22|22 22 36 0 22 22 22 22 22 22 22 22 36 22 0 0|12,9|0|0|gleich|
|304|g_katakomben_grave_19|G_01_katakomben.png @ 48,32|3|3|12|36|4|1|1|0|22 20 51 0 0 15 0 15 22 0 0 15 15 15 15 15|0 0 25 22 0 22 0 0 22 0 0 0 22 36 0 36|16,6|0|0|gleich|
|305|g_katakomben_grave_17|G_01_katakomben.png @ 16,32|3|3|11|24|2|1|1|0|22 25 84 36 22 0 22 22 36 15 0 0 0 15 15 36|15 0 47 22 0 0 22 22 22 22 22 0 22 36 0 0|17,6|0|0|gleich|
|306|g_katakomben_grave_18|G_01_katakomben.png @ 32,32|4|4|11|31|3|1|1|0|22 0 36 15 22 0 22 22 0 15 0 15 15 15 0 0|0 0 22 15 22 0 0 22 0 0 22 0 22 36 22 22|14,7|0|0|gleich|
|307|m_kontor_wallTop_18|M_kontor_tiles.png @ 32,32|25|25|5|63|4|5|5|12|0 0 16 0 0 0 0 0 0 0 0 0 0 0 15 0|15 15 0 15 0 15 0 0 0 15 15 0 15 15 15 15|10,2|0|0|gleich|
|308|m_kontor_wallTop_17|M_kontor_tiles.png @ 16,32|19|19|5|62|4|3|3|5|16 0 0 0 0 0 0 0 15 15 0 15 15 15 15 0|15 15 0 15 15 15 15 15 15 15 15 15 15 15 15 30|12,9|0|0|gleich|
|309|m_kontor_wallTop_16|M_kontor_tiles.png @ 0,32|14|14|5|63|5|3|3|5|0 0 16 0 11 0 0 0 0 0 0 0 0 0 15 0|15 15 0 15 15 15 15 15 15 15 15 15 15 15 15 15|11,1|0|0|gleich|
|310|m_kontor_cellarTop_31|M_kontor_tiles.png @ 112,48|32|32|7|70|3|32|16|31|13 13 13 13 0 15 27 0 0 0 13 0 0 13 0 0|13 13 15 23 13 13 13 0 13 27 13 0 0 0 13 0|10,9|0|0|gleich|
|311|m_kontor_wallFace_11|M_kontor_tiles.png @ 48,16|6|6|9|43|4|2|2|2|34 0 9 15 19 19 0 19 19 19 0 13 27 19 0 0|15 15 15 23 15 0 15 30 49 49 49 49 43 49 34 49|17,6|0|0|gleich|
|312|m_kontor_wallFace_9|M_kontor_tiles.png @ 16,16|2|2|8|68|4|1|1|0|16 15 9 13 8 19 19 19 19 27 27 30 0 0 0 0|30 30 30 16 30 30 30 30 30 30 30 30 16 23 0 15|15,3|0|0|gleich|
|313|m_kontor_wallFace_15|M_kontor_tiles.png @ 112,16|4|4|9|53|3|2|2|1|27 15 15 19 13 19 19 19 19 0 0 15 0 15 15 15|49 49 30 19 76 76 76 76 76 76 76 49 34 34 49 61|21,5|0|0|gleich|
|314|m_kontor_wallFace_8|M_kontor_tiles.png @ 0,16|2|2|8|56|4|1|1|0|0 0 15 0 19 19 0 19 0 19 0 16 11 0 0 15|16 16 30 30 30 30 30 16 16 30 30 30 30 30 49 30|15,8|0|0|gleich|
|315|m_kontor_wallFace_12|M_kontor_tiles.png @ 64,16|2|2|9|62|3|1|1|0|27 0 0 19 19 19 19 0 0 0 0 0 15 0 0 0|76 76 34 34 58 61 76 76 76 76 49 49 19 49 76 49|24,2|0|0|gleich|
|316|m_kontor_cellarFace_42|M_kontor_tiles.png @ 32,80|4|4|8|50|4|3|3|2|15 15 15 15 0 0 15 14 0 0 0 0 15 0 0 15|15 15 15 0 15 0 15 15 0 15 15 0 0 0 0 15|10,5|0|0|gleich|
|317|m_kontor_cellarFace_40|M_kontor_tiles.png @ 0,80|4|4|9|46|4|3|3|2|15 15 15 15 18 15 19 0 0 0 19 0 15 36 15 23|19 10 10 15 0 0 0 0 15 0 15 15 0 0 0 0|12,1|0|0|gleich|
|318|m_kontor_floor_3|M_kontor_tiles.png @ 48,0|46|46|5|123|5|8|4|23|15 0 15 0 0 0 15 0 0 0 0 0 0 0 0 0|0 16 0 16 0 16 0 0 0 0 0 0 0 0 0 15|6,1|0|0|100|
|319|m_kontor_floor_2|M_kontor_tiles.png @ 32,0|30|30|4|140|6|4|3|11|0 0 0 0 0 0 0 15 0 14 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,7|0|0|100|
|320|m_kontor_floor_1|M_kontor_tiles.png @ 16,0|51|51|5|154|4|9|4|27|0 15 0 0 15 0 0 0 15 0 0 0 0 0 0 15|0 15 0 0 15 15 15 15 15 15 30 15 15 0 15 15|8,8|0|0|100|
|321|m_kontor_floor_0|M_kontor_tiles.png @ 0,0|51|51|5|64|4|13|5|31|0 0 0 16 16 0 0 16 15 0 0 16 15 15 0 0|0 16 16 0 16 16 16 16 16 16 16 16 0 0 0 0|9,0|0|0|100|
|322|m_kontor_stone_26|M_kontor_tiles.png @ 32,48|15|15|8|44|5|3|2|4|0 15 15 15 0 0 0 15 18 10 0 15 36 0 0 19|19 10 10 0 15 15 15 15 15 15 15 9 15 15 15 0|11,3|0|0|100|
|323|m_kontor_stone_30|M_kontor_tiles.png @ 96,48|12|12|9|71|3|2|2|1|13 27 13 0 15 27 27 0 18 19 10 18 15 15 13 13|0 13 0 0 13 13 15 0 13 13 15 15 27 13 0 0|12,9|0|0|100|
|324|m_kontor_stone_25|M_kontor_tiles.png @ 16,48|14|14|8|87|3|2|2|3|15 13 15 15 0 15 15 15 19 18 11 18 15 18 15 0|0 15 0 0 0 15 9 0 0 0 15 0 0 0 15 15|10,0|0|0|100|
|325|m_kontor_stone_29|M_kontor_tiles.png @ 80,48|15|15|6|124|4|4|2|5|0 0 15 0 0 0 0 0 15 15 27 27 27 27 27 31|10 15 0 0 13 15 0 27 27 10 0 27 15 22 27 27|12,0|0|0|100|
|326|m_kontor_wet_41|M_kontor_tiles.png @ 16,80|3|3|10|58|3|1|1|0|15 15 0 15 15 15 15 0 15 0 15 15 15 0 0 0|15 0 15 15 0 15 0 0 36 15 15 15 0 15 15 0|10,5|0|0|gleich|
|327|m_kontor_stone_24|M_kontor_tiles.png @ 0,48|14|14|9|163|5|4|4|6|0 19 15 0 0 15 10 0 0 0 0 15 0 15 15 15|15 0 0 15 15 0 15 15 15 15 15 15 15 15 15 0|9,5|0|0|100|
|328|tavern_shelf_bar_6|C_05_taverne.png @ 48,16|8|8|13|22|2|3|3|2|0 90 90 90 0 0 27 16 9 14 13 13 13 0 33 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|20,1|0|0|gleich|
|329|m_kontor_stone_28|M_kontor_tiles.png @ 64,48|14|14|7|64|4|3|2|4|0 0 0 0 13 0 0 0 15 15 0 0 10 0 0 19|19 19 10 0 10 0 15 18 15 0 0 27 19 27 27 0|10,3|0|0|100|
|330|m_kontor_coal_35|M_kontor_tiles.png @ 48,64|2|2|12|67|3|1|1|0|15 0 0 16 34 0 0 0 0 0 0 0 0 11 0 0|15 15 15 39 15 23 15 15 23 15 15 15 30 15 15 0|11,9|0|0|gleich|
|331|m_kontor_coal_33|M_kontor_tiles.png @ 16,64|3|3|14|43|4|2|2|1|0 15 16 0 0 15 0 0 0 0 0 0 15 0 0 0|15 15 15 15 0 0 0 0 16 15 30 15 15 0 15 15|11,6|0|0|gleich|
|332|m_kontor_wet_27|M_kontor_tiles.png @ 48,48|3|3|7|82|4|1|1|0|0 13 0 15 0 15 0 0 0 0 15 15 15 15 15 15|15 0 0 15 0 0 0 15 0 0 0 0 0 0 0 0|11,2|0|0|gleich|
|333|m_kontor_coal_34|M_kontor_tiles.png @ 32,64|1|1|14|47|2|1|1|0|0 16 34 34 19 16 0 0 0 0 0 0 0 0 0 0|15 15 27 15 15 0 15 8 0 15 0 15 15 15 15 15|11,5|0|0|gleich|
|334|m_kontor_wet_43|M_kontor_tiles.png @ 48,80|7|7|9|158|3|1|1|0|15 15 15 0 15 15 0 0 0 0 0 0 0 0 15 10|18 0 15 15 18 15 15 15 13 15 0 15 15 15 15 0|10,1|0|0|gleich|
|335|g_kraterwald_trees_14|G_01_kraterwald.png @ 96,16|178|178|10|52|3|5|4|60|0 18 0 0 0 0 0 0 0 0 0 0 22 22 0 0|0 25 0 0 49 25 22 51 49 25 27 22 22 36 0 0|10,4|0|0|gleich|
|336|g_kraterwald_trees_6|G_01_kraterwald.png @ 96,0|178|178|9|149|3|7|4|36|0 0 22 0 0 0 0 22 0 0 0 0 0 0 0 0|0 0 0 0 22 25 18 36 0 0 25 49 49 49 0 0|9,3|0|0|gleich|
|337|g_kraterwald_trees_7|G_01_kraterwald.png @ 112,0|160|160|9|23|2|4|4|36|0 22 22 0 0 25 18 0 22 36 0 0 0 0 0 0|0 49 25 22 25 49 25 18 36 27 0 0 25 19 25 0|13,7|0|0|gleich|
|338|g_kraterwald_trees_48|G_01_kraterwald.png @ 0,96|143|143|9|63|3|3|2|24|0 0 22 22 0 0 0 0 22 0 0 0 0 22 22 0|0 0 22 22 22 0 0 0 0 22 22 0 25 0 22 0|8,4|0|0|gleich|
|339|g_kraterwald_floor_16|G_01_kraterwald.png @ 0,32|194|194|5|209|4|7|3|46|0 0 0 0 0 0 0 0 0 0 0 0 0 22 0 0|0 0 0 0 0 0 0 0 0 22 0 0 0 0 0 0|4,8|0|0|100|
|340|g_kraterwald_floor_23|G_01_kraterwald.png @ 112,32|169|169|7|82|3|3|3|35|0 22 0 0 0 0 22 22 0 22 0 0 0 0 0 0|22 0 0 0 0 22 68 22 0 22 0 0 22 0 0 22|7,5|0|0|100|
|341|g_kraterwald_floor_8|G_01_kraterwald.png @ 0,16|167|167|7|42|3|4|3|29|22 22 0 0 22 0 22 0 22 22 22 22 0 0 22 0|22 22 22 0 22 22 22 22 22 22 0 0 22 22 0 0|10,1|0|0|100|
|342|g_kraterwald_floor_0|G_01_kraterwald.png @ 0,0|197|197|4|227|5|4|3|45|0 0 0 0 0 24 0 0 22 0 0 0 0 0 0 0|0 0 0 0 0 22 0 0 0 0 0 0 22 0 0 0|5,5|0|0|100|
|343|g_kraterwald_floor_1|G_01_kraterwald.png @ 16,0|195|195|5|197|5|6|4|46|0 22 0 0 0 0 0 22 0 0 0 0 0 0 0 0|0 0 0 0 0 22 0 0 0 0 0 0 0 0 22 0|5,1|0|0|100|
|344|g_kraterwald_tufts_28|G_01_kraterwald.png @ 64,48|29|29|10|170|3|2|2|3|0 0 0 0 0 0 0 0 0 0 0 0 0 22 0 0|0 22 22 0 0 22 22 24 0 0 0 0 0 0 0 0|5,7|0|0|gleich|
|345|g_kraterwald_ash_35|G_01_kraterwald.png @ 48,64|37|37|5|62|5|4|2|7|0 0 22 22 0 0 0 22 22 0 0 0 0 0 0 0|0 0 0 0 0 49 0 22 0 0 36 0 24 0 0 0|7,4|0|0|100|
|346|g_kraterwald_tufts_10|G_01_kraterwald.png @ 32,16|32|32|10|128|3|2|2|3|0 22 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 22 22 0 22 0 0 0 0 0 0 0 0 0 0 0|5,4|0|0|gleich|
|347|g_kraterwald_tufts_20|G_01_kraterwald.png @ 64,32|40|40|11|59|3|2|2|5|0 22 0 0 0 0 0 0 0 0 22 0 0 0 0 22|22 0 22 0 0 0 22 0 0 22 0 22 22 0 0 0|6,8|0|0|gleich|
|348|g_kraterwald_ash_50|G_01_kraterwald.png @ 32,96|33|33|5|140|4|3|2|4|0 22 0 0 0 0 0 0 36 0 0 22 0 22 36 0|0 0 22 0 0 22 0 0 0 0 0 0 0 0 0 0|7,7|0|0|100|
|349|g_kraterwald_ash_42|G_01_kraterwald.png @ 32,80|35|35|5|178|4|4|4|9|0 0 0 0 36 0 0 0 0 0 0 0 36 36 0 0|0 0 0 0 22 22 22 0 0 0 22 0 0 0 0 0|7,2|0|0|100|
|350|g_kraterwald_tufts_2|G_01_kraterwald.png @ 32,0|34|34|10|43|3|2|2|2|22 0 22 22 22 0 0 0 0 22 0 0 0 0 22 22|0 22 22 22 0 24 22 0 0 22 0 22 0 0 22 0|9,3|0|0|gleich|
|351|g_kraterwald_path_25|G_01_kraterwald.png @ 16,48|85|85|6|94|4|6|4|30|0 0 22 0 0 0 0 0 22 0 0 0 0 22 0 0|0 0 0 22 0 0 0 0 0 0 0 0 22 22 0 0|4,7|0|0|100|
|352|g_kraterwald_path_24|G_01_kraterwald.png @ 0,48|104|104|6|196|4|5|4|42|0 0 22 0 0 0 0 0 0 0 0 0 0 0 22 0|0 0 0 22 0 0 0 0 0 0 22 0 0 0 0 0|3,9|0|0|100|
|353|g_kraterwald_path_34|G_01_kraterwald.png @ 32,64|101|101|7|184|3|7|3|44|0 0 22 0 22 0 0 0 0 0 0 0 0 0 22 22|22 0 22 0 0 0 22 0 0 0 0 0 22 22 0 0|5,8|0|0|100|
|354|g_kraterwald_ash_43|G_01_kraterwald.png @ 48,80|42|42|6|123|5|3|2|11|0 36 36 24 0 24 22 36 22 36 36 36 60 0 15 22|0 36 0 0 0 0 0 36 24 24 24 15 15 36 36 22|15,5|0|0|100|
|355|g_kraterwald_path_17|G_01_kraterwald.png @ 16,32|88|88|5|204|4|8|3|44|0 22 0 0 0 0 0 0 0 0 0 22 22 22 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|4,0|0|0|100|
|356|g_kraterwald_ash_33|G_01_kraterwald.png @ 16,64|47|47|10|81|3|5|4|10|0 22 22 0 49 0 49 49 22 22 0 0 0 0 0 0|0 0 0 22 0 0 0 0 0 0 22 22 0 22 0 0|9,5|0|0|100|
|357|g_kraterwald_shards_15|G_01_kraterwald.png @ 112,16|17|17|11|67|3|2|2|2|22 22 22 22 22 0 22 0 22 0 0 22 36 22 22 0|0 0 36 0 25 15 20 0 19 27 15 15 0 22 22 22|14,4|0|0|gleich|
|358|g_kraterwald_shards_21|G_01_kraterwald.png @ 80,32|18|18|8|168|3|2|2|3|0 22 22 0 0 22 0 0 0 0 0 0 0 22 0 0|0 0 0 22 0 22 0 22 0 22 0 0 0 0 0 0|10,0|0|0|gleich|
|359|g_kraterwald_shards_41|G_01_kraterwald.png @ 16,80|14|14|12|136|3|3|2|6|0 22 0 0 0 0 0 0 0 0 0 22 0 0 0 0|0 0 0 0 0 0 0 0 22 0 0 0 22 0 0 0|8,0|0|0|gleich|
|360|g_kraterwald_shards_40|G_01_kraterwald.png @ 0,80|12|12|9|68|4|1|1|0|0 0 0 0 22 0 22 0 0 22 0 0 22 0 0 0|0 22 0 0 0 22 0 0 0 0 22 0 0 0 0 0|10,2|0|0|gleich|
|361|g_kraterwald_rocks_4|G_01_kraterwald.png @ 64,0|2|2|7|151|3|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 22|22 0 22 0 0 22 0 0 0 0 0 22 24 0 0 0|7,3|0|0|gleich|
|362|g_kraterwald_shards_47|G_01_kraterwald.png @ 112,80|13|13|8|162|4|2|2|2|36 36 15 0 15 15 0 15 0 0 0 0 0 15 15 0|22 22 22 22 45 47 24 45 22 45 0 15 22 15 15 15|21,1|0|0|gleich|
|363|g_kraterwald_shards_22|G_01_kraterwald.png @ 96,32|14|14|8|95|3|3|3|4|0 0 0 0 0 0 0 22 0 0 0 0 0 0 22 0|0 0 22 0 0 0 0 0 0 0 0 0 0 0 0 0|8,7|0|0|gleich|
|364|g_kraterwald_rocks_13|G_01_kraterwald.png @ 80,16|2|2|8|79|3|1|1|0|0 36 22 0 0 0 22 0 0 0 0 0 0 0 0 0|0 0 22 22 22 0 0 0 0 0 0 0 22 0 0 0|9,7|0|0|gleich|
|365|g_kraterwald_rocks_12|G_01_kraterwald.png @ 64,16|3|3|7|124|4|1|1|0|0 22 0 0 0 22 0 0 0 0 0 0 0 0 22 0|0 22 22 0 0 0 22 0 0 22 0 0 22 22 0 0|10,2|0|0|gleich|
|366|g_kraterwald_rocks_5|G_01_kraterwald.png @ 80,0|4|4|10|82|3|2|2|1|0 0 0 0 0 22 22 0 22 22 0 0 0 0 0 22|0 22 0 0 0 22 22 0 0 0 0 0 0 22 0 22|9,1|0|0|gleich|
|367|g_kraterwald_shards_9|G_01_kraterwald.png @ 16,16|13|13|8|45|2|3|3|4|22 22 0 0 22 22 22 0 0 22 0 0 22 0 22 22|0 0 0 22 22 22 22 0 22 0 22 0 0 0 22 0|11,8|0|0|gleich|
|368|g_marsch_reeds_14|G_01_marsch.png @ 96,16|218|218|12|144|4|9|8|60|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,3|0|0|99,22|
|369|g_marsch_water_3|G_01_marsch.png @ 48,0|145|145|4|199|5|8|5|54|13 0 0 13 0 0 0 0 0 0 0 0 0 0 0 0|0 0 13 0 0 0 13 0 0 0 0 13 13 13 0 13|6,9|0|0|100|
|370|g_marsch_water_1|G_01_marsch.png @ 16,0|138|138|4|69|4|7|4|50|0 0 13 13 13 13 13 13 0 13 13 13 13 0 13 13|13 13 0 13 0 0 0 13 13 13 13 13 13 0 13 0|8,5|0|0|100|
|371|g_marsch_water_0|G_01_marsch.png @ 0,0|138|138|4|178|4|6|3|49|13 0 13 13 13 13 0 0 13 0 13 13 13 13 0 13|13 0 0 0 13 13 15 49 27 13 13 13 0 0 0 13|9,4|0|0|100|
|372|g_marsch_water_2|G_01_marsch.png @ 32,0|126|126|4|110|4|7|4|53|0 13 13 13 0 13 13 13 13 0 0 0 0 0 0 0|13 0 0 13 13 13 0 0 0 0 13 13 0 0 0 13|6,8|0|0|100|
|373|g_marsch_shoreS_42|G_01_marsch.png @ 32,80|75|75|9|132|5|4|4|22|0 0 0 0 0 0 0 0 0 15 0 36 49 0 19 19|23 15 23 23 15 23 23 15 23 23 23 14 14 23 15 15|12,8|0|0|66,8|
|374|g_marsch_shoreS_40|G_01_marsch.png @ 0,80|73|73|10|131|6|4|4|21|0 0 13 13 13 13 0 0 0 15 72 51 60 0 0 13|23 14 23 23 23 15 23 36 15 23 15 36 23 23 15 14|14,6|0|0|66,41|
|375|g_marsch_floor_24|G_01_marsch.png @ 0,48|929|929|6|8|2|47|9|733|0 0 15 0 19 15 0 15 15 0 14 15 0 0 0 15|0 0 13 23 15 15 15 23 15 40 15 13 15 0 14 15|13,2|0|0|100|
|376|g_marsch_floor_25|G_01_marsch.png @ 16,48|296|296|7|19|2|4|4|52|0 15 14 0 27 23 15 15 13 15 0 13 0 0 0 13|15 15 23 19 23 14 15 13 19 27 15 0 13 23 23 19|17,1|0|0|100|
|377|g_marsch_floor_28|G_01_marsch.png @ 64,48|401|401|7|63|2|6|3|109|0 0 0 0 15 0 14 14 15 15 14 14 14 23 14 0|0 0 23 0 14 14 0 23 0 14 14 0 23 14 15 0|12,0|0|0|100|
|378|g_marsch_floor_51|G_01_marsch.png @ 48,96|145|145|6|37|2|5|3|35|13 15 14 23 51 14 27 36 23 0 23 23 13 13 0 13|0 13 13 0 13 13 0 51 27 0 13 36 36 51 23 0|15,9|0|0|100|
|379|g_marsch_floor_30|G_01_marsch.png @ 96,48|166|166|8|103|3|3|2|16|0 0 0 0 0 0 0 0 14 0 0 0 14 0 0 0|0 0 0 14 0 0 0 0 0 14 0 0 15 0 0 0|8,5|0|0|100|
|380|g_marsch_floor_48|G_01_marsch.png @ 0,96|149|149|5|99|3|4|4|37|13 13 13 13 13 13 13 13 13 13 13 13 0 0 0 0|13 13 13 0 0 13 13 13 0 13 13 13 13 13 13 0|11,3|0|0|100|
|381|g_marsch_reeds_15|G_01_marsch.png @ 112,16|159|159|12|159|5|4|4|34|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,0|0|0|98,83|
|382|g_marsch_reeds_13|G_01_marsch.png @ 80,16|218|218|10|174|4|8|5|61|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 15 23 0 0 14 0 0 0 0 0 0|5,7|0|0|100|
|383|g_marsch_gas_5|G_01_marsch.png @ 80,0|6|6|7|30|3|1|1|0|0 0 0 0 0 13 0 0 13 0 13 0 13 0 0 0|0 13 0 0 13 13 0 0 0 0 13 13 13 13 0 0|8,8|0|0|gleich|
|384|g_marsch_shoreN_32|G_01_marsch.png @ 0,64|55|55|10|68|3|3|3|10|0 0 23 0 0 27 23 72 14 0 0 0 0 0 0 0|0 0 0 0 0 13 13 13 13 13 0 0 27 23 15 0|10,1|0|0|63,28|
|385|g_marsch_shoreN_33|G_01_marsch.png @ 16,64|60|60|10|47|3|3|3|12|0 0 23 13 23 0 49 40 15 9 0 0 0 0 0 0|0 0 0 0 13 13 0 13 13 13 0 0 14 0 0 0|9,8|0|0|60,16|
|386|g_marsch_floor_49|G_01_marsch.png @ 16,96|118|118|7|55|2|3|2|22|0 0 13 13 0 0 0 0 0 13 13 13 0 0 0 0|13 13 13 13 0 13 0 13 0 0 0 13 13 13 0 13|11,1|0|0|100|
|387|g_marsch_rocks_53|G_01_marsch.png @ 80,96|28|28|6|48|3|2|2|1|13 13 0 0 0 0 13 13 0 0 0 0 0 0 0 13|0 0 0 0 0 0 13 0 0 13 13 13 13 13 13 0|9,0|0|0|100|
|388|g_marsch_gas_7|G_01_marsch.png @ 112,0|5|5|7|46|3|1|1|0|0 13 0 0 0 0 0 0 0 0 0 0 0 0 0 13|13 13 0 0 0 0 0 13 0 0 13 13 13 13 13 0|9,0|0|0|gleich|
|389|g_marsch_rocks_52|G_01_marsch.png @ 64,96|31|31|11|67|3|2|2|1|0 0 0 13 13 0 0 0 13 13 0 13 0 0 0 0|0 0 36 23 0 13 0 0 13 13 13 13 13 0 0 0|10,2|0|0|100|
|390|g_marsch_rocks_54|G_01_marsch.png @ 96,96|21|21|9|45|3|2|2|2|13 13 0 13 13 13 13 13 13 13 0 0 13 13 0 13|0 23 13 23 13 13 13 13 13 13 0 13 13 0 0 0|12,2|0|0|100|
|391|g_marsch_rocks_55|G_01_marsch.png @ 112,96|35|35|12|26|2|1|1|0|0 0 13 13 13 63 0 0 63 0 0 0 0 0 13 0|0 0 0 13 13 13 36 0 0 0 13 13 0 0 0 0|12,8|0|0|100|
|392|g_marsch_shoreN_34|G_01_marsch.png @ 32,64|53|53|10|44|3|3|3|9|0 0 23 0 0 0 0 0 13 0 0 0 0 13 0 0|0 0 0 0 0 0 13 13 0 13 23 13 0 14 0 0|9,4|0|0|57,81|
|393|g_marsch_mud_11|G_01_marsch.png @ 48,16|92|92|8|21|3|7|5|39|14 0 14 13 0 15 0 14 14 14 0 0 14 14 14 14|0 14 13 14 0 23 15 15 0 14 15 14 0 0 0 0|10,3|0|0|100|
|394|g_marsch_mud_8|G_01_marsch.png @ 0,16|85|85|8|73|2|5|3|23|14 0 14 0 0 0 0 14 13 14 0 0 0 14 14 0|14 15 0 15 15 23 0 0 15 26 0 23 0 14 15 0|10,8|0|0|100|
|395|g_marsch_mud_9|G_01_marsch.png @ 16,16|90|90|9|19|2|10|5|34|15 15 15 15 13 23 0 13 0 15 14 13 15 0 14 0|14 0 15 15 36 14 0 14 19 15 0 15 20 15 14 15|12,1|0|0|100|
|396|g_marsch_mud_10|G_01_marsch.png @ 32,16|105|105|9|53|2|7|5|42|0 0 0 0 14 14 14 0 14 0 0 0 14 0 14 15|9 0 14 14 0 0 14 19 15 0 15 0 15 14 0 14|9,5|0|0|100|
|397|g_marsch_wood_17|G_01_marsch.png @ 16,32|9|9|8|29|3|1|1|0|0 0 0 19 0 0 0 16 0 0 0 0 30 0 0 0|0 0 14 0 13 0 0 0 0 0 0 13 0 23 0 0|16,0|0|0|100|
|398|g_marsch_wood_16|G_01_marsch.png @ 0,32|8|8|10|32|3|1|1|0|0 0 0 0 19 0 19 0 19 0 12 0 0 0 0 0|0 0 15 13 0 0 0 0 13 0 0 0 0 0 0 0|15,1|0|0|100|
|399|g_marsch_wood_18|G_01_marsch.png @ 32,32|5|5|10|33|2|1|1|0|0 0 0 0 0 13 19 19 0 22 8 14 0 0 13 13|13 0 0 13 0 0 0 0 0 0 0 0 13 14 0 0|13,1|0|0|100|
|400|g_marsch_gas_6|G_01_marsch.png @ 96,0|1|1|8|83|3|1|1|0|0 0 0 13 0 0 0 0 0 0 13 13 13 0 13 0|0 0 0 13 13 13 0 0 0 0 0 0 0 0 13 0|8,9|0|0|gleich|
|401|g_marsch_gas_4|G_01_marsch.png @ 64,0|1|1|7|143|3|1|1|0|0 0 0 0 0 0 0 13 0 0 0 0 13 0 0 0|0 0 0 0 0 0 13 0 0 13 13 13 13 13 0 0|7,9|0|0|gleich|
|402|nmArch|A_07_nachtmarkt_tiles.png @ 0,32|30|30|8|90|6|30|30|29|21 0 14 13 14 14 14 13 13 23 63 13 36 23 14 13|85 85 96 63 85 85 85 85 63 23 45 51 51 51 72 51|19,5|0|0|gleich|
|403|nmWall0|A_07_nachtmarkt_tiles.png @ 0,80|15|15|7|18|3|2|2|4|14 13 0 0 13 0 0 0 0 0 14 14 14 23 14 0|0 14 0 0 14 23 13 14 0 0 0 13 0 0 14 14|12,7|0|0|gleich|
|404|nmWall1|A_07_nachtmarkt_tiles.png @ 16,80|11|11|8|19|2|3|3|4|0 0 0 0 0 0 0 14 0 0 14 0 14 0 0 14|0 14 0 0 0 0 13 0 0 13 13 14 34 13 0 14|12,2|0|0|gleich|
|405|nmLedge|A_07_nachtmarkt_tiles.png @ 0,96|4|4|10|45|3|1|1|0|0 0 14 0 0 23 0 0 0 0 13 13 13 14 0 13|0 13 0 0 0 0 14 14 14 0 0 14 0 0 0 13|13,5|0|0|gleich|
|406|d_nachtmarkt_floor_0|D_01_nachtmarkt_boden.png @ 0,0|36|36|6|20|3|7|4|10|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,0|0|0|100|
|407|d_nachtmarkt_floor_23|D_01_nachtmarkt_boden.png @ 48,80|43|43|6|15|3|10|5|18|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,1|0|0|100|
|408|d_nachtmarkt_floor_22|D_01_nachtmarkt_boden.png @ 32,80|40|40|6|19|3|4|3|15|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,0|0|0|100|
|409|d_nachtmarkt_floor_3|D_01_nachtmarkt_boden.png @ 48,0|32|32|7|25|2|3|3|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,0|0|0|100|
|410|d_nachtmarkt_floor_1|D_01_nachtmarkt_boden.png @ 16,0|31|31|6|22|2|3|3|6|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,6|0|0|100|
|411|d_nachtmarkt_floor_2|D_01_nachtmarkt_boden.png @ 32,0|33|33|6|22|2|4|3|11|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,5|0|0|100|
|412|d_nachtmarkt_accent_8|D_01_nachtmarkt_boden.png @ 0,32|6|6|9|11|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0,0|0|0|gleich|
|413|d_nachtmarkt_accent_5|D_01_nachtmarkt_boden.png @ 16,16|8|8|11|13|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,6|0|0|gleich|
|414|d_nachtmarkt_accent_7|D_01_nachtmarkt_boden.png @ 48,16|2|2|10|13|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0,0|0|0|gleich|
|415|d_nachtmarkt_accent_4|D_01_nachtmarkt_boden.png @ 0,16|1|1|9|12|3|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0,0|0|0|gleich|
|416|d_nachtmarkt_accent_9|D_01_nachtmarkt_boden.png @ 16,32|1|1|9|12|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0,0|0|0|gleich|
|417|nmRail|A_08_kampfgrube.png @ 64,0|4|4|11|6|1|4|4|3|0 0 0 58 14 14 33 14 13 45 45 13 49 13 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|23,7|0|0|gleich|
|418|nmQuay|A_07_nachtmarkt_tiles.png @ 64,48|30|30|10|56|3|30|30|29|0 0 0 0 0 0 0 0 13 0 14 0 0 0 36 0|23 23 23 0 14 36 51 23 23 23 0 18 35 23 36 23|9,7|0|0|99,61|
|419|fac_stein_eave_0|D_03_fassade_stein.png @ 0,48|29|29|13|24|3|5|5|14|22 45 22 22 15 45 22 22 45 83 74 13 0 22 22 0|60 82 82 60 82 82 82 82 82 82 82 82 82 105 82 82|47,6|0|0|gleich|
|420|fac_stein_eave_1|D_03_fassade_stein.png @ 16,48|35|35|12|42|2|4|4|17|36 73 36 36 15 36 36 49 60 83 72 0 0 36 36 0|45 82 60 82 82 82 82 60 82 82 82 82 82 82 82 82|50,5|0|0|gleich|
|421|fac_stein_roof_2|D_03_fassade_stein.png @ 32,64|37|37|6|37|2|4|2|13|36 36 36 51 36 36 51 45 36 60 0 51 36 0 36 45|15 25 22 0 24 0 25 25 0 0 25 36 0 18 0 24|29,7|0|0|gleich|
|422|fac_stein_roof_0|D_03_fassade_stein.png @ 0,64|37|37|5|109|3|3|2|12|22 22 22 22 45 22 22 22 36 22 0 22 22 0 22 60|15 0 22 0 0 22 0 24 0 0 24 24 24 24 0 24|24,1|0|0|gleich|
|423|fac_stein_roof_1|D_03_fassade_stein.png @ 16,64|38|38|4|46|3|3|3|12|36 36 15 36 36 36 36 36 0 36 36 36 36 36 36 36|0 0 22 24 0 24 24 0 0 22 0 24 24 24 24 0|30,7|0|0|gleich|
|424|fac_stein_roof_3|D_03_fassade_stein.png @ 48,64|30|30|5|24|2|4|3|8|36 45 36 22 45 36 36 45 36 22 0 36 36 0 36 36|0 0 0 45 24 0 24 24 0 0 0 22 24 0 24 0|29,8|0|0|gleich|
|425|fac_stein_wall_4|D_03_fassade_stein.png @ 16,0|30|30|11|15|3|4|4|7|25 18 18 0 37 37 18 45 37 37 33 18 37 37 18 18|47 84 84 84 84 47 84 27 70 84 70 33 50 70 50 74|45,9|0|0|gleich|
|426|fac_stein_wall_2|D_03_fassade_stein.png @ 0,0|34|34|8|43|3|3|2|8|27 48 50 25 28 50 50 33 50 50 25 70 70 70 70 77|0 70 97 49 97 84 84 84 84 70 50 70 84 70 84 50|52,2|0|0|gleich|
|427|fac_stein_window_5|D_03_fassade_stein.png @ 32,16|9|9|17|14|3|2|2|1|18 18 0 37 37 37 48 28 70 37 50 33 33 47 70 27|18 24 23 26 36 36 23 23 23 36 23 26 26 26 27 27|46,6|0|0|gleich|
|428|fac_stein_window_6|D_03_fassade_stein.png @ 80,16|9|9|14|39|3|1|1|0|0 0 0 0 20 20 20 0 20 0 0 0 0 0 0 27|27 18 25 25 0 8 8 0 0 0 18 18 8 0 25 0|37,6|0|0|gleich|
|429|fac_stein_wall_5|D_03_fassade_stein.png @ 32,0|34|34|14|16|3|3|2|8|0 20 20 0 0 0 0 50 37 37 33 37 37 37 37 37|47 77 74 50 50 84 50 0 0 0 13 84 64 64 77 84|45,4|0|0|gleich|
|430|fac_stein_wall_0|D_03_fassade_stein.png @ 0,0|23|23|8|43|3|2|2|2|27 48 50 25 28 50 50 33 50 50 25 70 70 70 70 77|0 70 97 49 97 84 84 84 84 70 50 70 84 70 84 50|50,7|0|0|gleich|
|431|fac_stein_window_4|D_03_fassade_stein.png @ 16,16|11|11|16|16|2|2|2|2|27 18 18 37 37 33 37 50 16 50 28 48 70 57 50 25|25 24 39 51 22 26 19 15 0 23 36 36 26 23 24 27|46,2|0|0|gleich|
|432|fac_stein_window_0|D_03_fassade_stein.png @ 0,16|6|6|18|14|2|1|1|0|0 16 18 37 48 16 18 50 33 70 48 50 50 33 50 27|0 24 23 23 23 23 23 23 23 23 23 36 23 36 18 27|46,4|0|0|gleich|
|433|fac_stein_window_2|D_03_fassade_stein.png @ 64,16|6|6|18|17|3|1|1|0|0 0 18 0 0 0 0 37 37 0 20 0 16 37 37 0|0 8 0 0 18 0 0 24 24 18 24 27 0 27 0 0|38,4|0|0|gleich|
|434|fac_stein_wall_1|D_03_fassade_stein.png @ 0,0|45|45|8|43|3|6|5|16|27 48 50 25 28 50 50 33 50 50 25 70 70 70 70 77|0 70 97 49 97 84 84 84 84 70 50 70 84 70 84 50|51,8|0|0|gleich|
|435|fac_stein_window_3|D_03_fassade_stein.png @ 64,16|3|3|18|17|3|2|2|1|0 0 18 0 0 0 0 37 37 0 20 0 16 37 37 0|0 8 0 0 18 0 0 24 24 18 24 27 0 27 0 0|33,6|0|0|gleich|
|436|fac_stein_wall_3|D_03_fassade_stein.png @ 0,0|19|19|8|43|3|2|2|1|27 48 50 25 28 50 50 33 50 50 25 70 70 70 70 77|0 70 97 49 97 84 84 84 84 70 50 70 84 70 84 50|50,5|0|0|gleich|
|437|fac_stein_window_1|D_03_fassade_stein.png @ 0,16|6|6|18|14|2|2|2|1|0 16 18 37 48 16 18 50 33 70 48 50 50 33 50 27|0 24 23 23 23 23 23 23 23 23 23 36 23 36 18 27|44,6|0|0|gleich|
|438|fac_stein_door_1|D_03_fassade_stein.png @ 16,32|3|3|13|38|3|1|1|0|94 74 57 74 60 50 55 74 74 77 69 51 36 26 36 15|20 84 15 27 36 19 19 23 19 19 23 19 27 25 19 120|42,6|0|0|gleich|
|439|fac_stein_door_0|D_03_fassade_stein.png @ 0,32|4|4|16|26|3|1|1|0|0 20 0 37 0 18 0 0 0 18 18 18 18 50 50 18|97 84 97 84 113 100 15 15 15 27 86 120 47 77 120 84|43,7|0|0|gleich|
|440|fac_slum_wall_2|D_03_fassade_slum.png @ 0,0|79|79|13|42|3|4|3|18|0 58 85 11 58 58 39 85 85 23 58 58 85 58 85 39|33 72 90 72 72 72 72 72 90 56 90 90 90 72 56 72|59,3|0|0|gleich|
|441|fac_slum_wall_3|D_03_fassade_slum.png @ 0,0|99|99|13|42|3|4|4|20|0 58 85 11 58 58 39 85 85 23 58 58 85 58 85 39|33 72 90 72 72 72 72 72 90 56 90 90 90 72 56 72|57,7|0|0|gleich|
|442|fac_slum_wall_5|D_03_fassade_slum.png @ 32,0|83|83|16|19|3|4|4|20|0 39 39 23 39 23 58 58 23 39 58 58 58 58 58 58|33 105 90 96 128 72 128 82 128 41 60 160 33 72 72 90|58,5|0|0|gleich|
|443|fac_slum_wall_0|D_03_fassade_slum.png @ 0,0|85|85|13|42|3|5|4|21|0 58 85 11 58 58 39 85 85 23 58 58 85 58 85 39|33 72 90 72 72 72 72 72 90 56 90 90 90 72 56 72|58,7|0|0|gleich|
|444|fac_slum_wall_4|D_03_fassade_slum.png @ 16,0|90|90|13|27|4|4|3|21|0 58 58 23 58 58 58 58 58 58 58 58 58 85 23 58|33 90 45 72 41 90 90 90 72 146 129 146 56 72 90 90|60,2|0|0|gleich|
|445|fac_slum_wall_1|D_03_fassade_slum.png @ 0,0|66|66|13|42|3|2|2|9|0 58 85 11 58 58 39 85 85 23 58 58 85 58 85 39|33 72 90 72 72 72 72 72 90 56 90 90 90 72 56 72|57,2|0|0|gleich|
|446|g_pestgassen_floor_13|G_01_pestgassen.png @ 80,16|123|123|12|41|3|2|2|14|22 22 22 0 0 22 18 18 18 18 18 18 22 22 0 0|0 0 22 0 22 0 0 22 0 22 0 0 22 22 22 22|15,1|0|0|100|
|447|g_pestgassen_floor_15|G_01_pestgassen.png @ 112,16|127|127|5|64|5|5|4|23|0 0 18 0 0 22 0 22 22 22 0 0 0 0 0 22|22 0 0 0 22 0 22 0 24 22 0 0 15 22 22 0|13,7|0|0|100|
|448|g_pestgassen_weeds_11|G_01_pestgassen.png @ 48,16|87|87|7|14|3|2|2|8|22 22 22 18 22 22 0 0 18 25 22 23 19 19 0 22|0 22 19 15 22 19 0 0 0 22 18 22 0 0 19 0|15,3|0|0|gleich|
|449|g_pestgassen_floor_9|G_01_pestgassen.png @ 16,16|127|127|7|146|3|4|4|15|0 0 45 0 0 15 0 0 0 0 0 24 22 24 0 0|22 0 0 22 0 0 0 0 24 0 0 24 22 0 0 22|13,4|0|0|100|
|450|g_pestgassen_floor_0|G_01_pestgassen.png @ 0,0|91|91|4|111|4|7|4|14|22 22 22 36 22 22 22 22 22 22 15 0 0 22 22 22|0 0 0 15 0 0 0 15 0 0 0 0 36 0 0 0|15,8|0|0|100|
|451|g_pestgassen_floor_8|G_01_pestgassen.png @ 0,16|132|132|5|133|4|4|4|30|22 22 22 22 22 0 0 0 0 0 0 0 0 0 0 22|22 0 22 0 22 22 22 0 0 36 0 0 0 22 22 22|14,4|0|0|100|
|452|g_pestgassen_floor_14|G_01_pestgassen.png @ 96,16|112|112|6|137|3|4|3|19|0 0 0 22 22 15 15 0 0 0 0 22 22 22 22 22|0 0 0 0 22 0 15 22 0 22 22 22 0 22 22 22|16,9|0|0|100|
|453|g_pestgassen_floor_12|G_01_pestgassen.png @ 64,16|125|125|7|195|5|3|3|22|0 0 22 24 0 22 0 0 0 0 0 0 22 24 0 0|0 0 0 0 0 0 0 22 22 22 22 22 22 0 0 0|13,5|0|0|100|
|454|g_pestgassen_floor_1|G_01_pestgassen.png @ 16,0|102|102|4|197|4|3|2|18|0 0 0 22 0 22 0 0 0 22 0 0 24 0 0 0|0 0 22 36 0 22 0 0 24 0 0 0 36 0 0 0|12,0|0|0|100|
|455|g_pestgassen_rubble_37|G_01_pestgassen.png @ 80,64|9|9|12|39|4|1|1|0|0 0 0 19 19 0 0 22 22 22 31 0 22 8 22 22|0 22 0 0 22 18 22 0 22 22 0 0 0 22 22 22|15,4|0|0|gleich|
|456|g_pestgassen_weeds_3|G_01_pestgassen.png @ 48,0|76|76|6|137|4|3|2|10|22 0 0 0 0 18 22 18 22 22 22 18 18 18 22 18|19 18 18 19 0 0 22 0 0 0 0 0 36 0 0 0|13,5|0|0|gleich|
|457|g_pestgassen_weeds_2|G_01_pestgassen.png @ 32,0|43|43|6|154|4|2|2|3|18 0 0 22 0 18 0 0 24 0 0 22 0 0 0 0|18 18 0 14 18 18 0 19 0 22 18 0 19 0 0 0|14,4|0|0|gleich|
|458|g_pestgassen_weeds_10|G_01_pestgassen.png @ 32,16|52|52|8|93|3|3|3|7|0 18 18 37 18 23 0 0 0 18 0 0 18 0 0 0|0 0 18 19 22 22 36 22 36 36 19 19 0 19 18 0|15,4|0|0|gleich|
|459|g_pestgassen_rubble_39|G_01_pestgassen.png @ 112,64|6|6|12|101|4|1|1|0|0 0 0 0 15 0 15 0 19 22 31 22 22 0 22 22|0 22 15 22 0 0 22 36 22 0 0 0 0 22 22 22|16,3|0|0|gleich|
|460|fac_slum_roof_1|D_03_fassade_slum.png @ 16,64|29|29|13|20|4|3|3|9|0 13 49 49 49 73 13 49 49 49 49 0 13 27 27 27|0 22 36 0 0 36 0 0 36 0 0 22 22 0 22 27|39,8|0|0|gleich|
|461|fac_slum_roof_2|D_03_fassade_slum.png @ 32,64|26|26|11|31|3|6|6|9|27 27 13 0 0 49 49 49 13 49 49 0 13 27 49 49|0 22 22 22 0 0 22 0 0 22 22 22 0 15 22 22|37,8|0|0|gleich|
|462|fac_slum_roof_3|D_03_fassade_slum.png @ 48,64|20|20|15|9|2|5|5|7|31 31 31 24 25 25 25 57 47 73 47 68 40 47 40 25|31 68 31 33 25 19 25 38 25 38 36 33 13 58 22 25|50,6|0|0|gleich|
|463|fac_slum_roof_0|D_03_fassade_slum.png @ 0,64|23|23|9|62|4|3|3|7|49 49 13 27 49 49 49 49 49 73 27 49 49 49 49 49|0 24 24 36 22 36 22 15 49 27 49 49 22 25 0 0|36,5|0|0|gleich|
|464|fac_slum_eave_1|D_03_fassade_slum.png @ 16,48|55|55|15|16|2|9|9|26|33 33 58 0 27 49 49 49 0 27 49 27 96 49 0 0|0 72 72 72 72 90 90 72 90 90 72 72 72 72 105 33|48,9|0|0|gleich|
|465|fac_slum_eave_0|D_03_fassade_slum.png @ 0,48|43|43|16|9|2|4|4|16|0 0 0 0 0 0 0 0 82 49 49 13 36 13 0 0|33 72 90 82 33 72 72 90 72 41 72 72 56 72 72 33|47,8|0|0|gleich|
|466|fac_slum_window_0|D_03_fassade_slum.png @ 16,16|23|23|17|24|4|2|2|1|23 23 39 39 39 39 58 39 39 58 58 85 85 85 85 58|0 0 0 0 49 49 49 49 49 15 76 49 76 23 19 34|44,2|0|0|gleich|
|467|fac_slum_window_2|D_03_fassade_slum.png @ 48,16|24|24|18|16|2|2|2|4|19 22 23 16 19 46 46 46 16 0 0 0 0 27 0 0|19 49 21 20 54 0 30 16 13 16 34 26 34 49 27 0|35,7|0|0|gleich|
|468|fac_slum_window_1|D_03_fassade_slum.png @ 48,16|17|17|18|16|2|2|2|2|19 22 23 16 19 46 46 46 16 0 0 0 0 27 0 0|19 49 21 20 54 0 30 16 13 16 34 26 34 49 27 0|33,6|0|0|gleich|
|469|fac_slum_window_3|D_03_fassade_slum.png @ 80,16|16|16|17|43|5|3|3|3|32 32 32 57 61 46 49 19 0 0 0 27 22 27 19 0|32 21 27 34 26 49 26 40 49 26 16 34 34 0 0 0|38,8|0|0|gleich|
|470|fac_slum_window_4|D_03_fassade_slum.png @ 16,16|29|29|17|24|4|2|2|2|23 23 39 39 39 39 58 39 39 58 58 85 85 85 85 58|0 0 0 0 49 49 49 49 49 15 76 49 76 23 19 34|42,5|0|0|gleich|
|471|fac_slum_window_6|D_03_fassade_slum.png @ 0,16|27|27|21|23|2|2|2|5|73 63 58 23 58 58 85 85 85 85 85 85 85 85 85 58|0 12 49 33 49 87 26 72 34 34 40 40 72 49 40 32|50,3|0|0|gleich|
|472|fac_slum_window_5|D_03_fassade_slum.png @ 112,16|20|20|19|21|3|2|2|3|58 0 39 58 58 58 0 62 0 39 58 58 58 58 58 58|0 0 0 40 61 49 34 12 22 12 12 58 32 57 38 0|26,2|0|0|gleich|
|473|fac_slum_door_1|D_03_fassade_slum.png @ 16,32|7|7|19|29|2|1|1|0|39 23 85 85 0 23 23 39 39 39 39 39 23 0 11 11|0 38 42 41 63 51 25 25 25 25 36 25 20 63 19 30|37,9|0|0|gleich|
|474|fac_slum_door_0|D_03_fassade_slum.png @ 0,32|14|14|14|30|2|1|1|0|58 0 23 23 13 0 23 58 23 39 39 39 58 58 58 39|0 19 0 0 40 23 40 19 40 40 40 19 15 87 64 19|32,6|0|0|gleich|
|475|g_pestgassen_barricade_41|G_01_pestgassen.png @ 16,80|30|30|10|65|3|3|3|8|0 0 0 24 0 0 15 0 0 0 15 15 0 23 36 15|15 15 0 15 15 15 15 15 15 15 0 0 0 0 0 0|17,4|0|0|gleich|
|476|g_pestgassen_barricade_43|G_01_pestgassen.png @ 48,80|30|30|15|49|3|3|3|8|0 0 84 0 0 26 20 31 20 20 45 15 26 20 26 27|27 0 15 15 15 15 15 27 15 15 27 15 31 20 15 0|17,8|0|0|gleich|
|477|g_pestgassen_rubble_38|G_01_pestgassen.png @ 96,64|5|5|12|45|3|1|1|0|0 0 0 0 0 0 15 0 36 22 19 22 20 22 19 31|31 0 19 0 36 15 36 0 0 22 36 22 0 0 0 0|17,7|0|0|gleich|
|478|g_pestgassen_barricade_42|G_01_pestgassen.png @ 32,80|27|27|16|49|3|2|2|4|0 0 15 15 0 45 19 20 20 0 68 15 23 19 22 15|0 0 19 0 15 15 27 27 15 15 15 15 15 15 15 15|18,2|0|0|gleich|
|479|j_resonanzkammer_wallDark_33|J_resonanzkammer_tiles.png @ 16,64|9|9|6|85|3|2|2|2|13 22 22 22 0 0 0 0 22 0 0 0 0 0 0 22|27 15 15 27 0 15 0 27 15 27 49 49 49 49 13 36|19,6|0|0|100|
|480|j_resonanzkammer_wallTop_17|J_resonanzkammer_tiles.png @ 16,32|3|3|11|17|2|1|1|0|0 22 0 15 13 0 15 23 26 23 0 0 0 0 0 27|0 27 36 26 0 15 27 27 36 27 27 27 36 27 27 27|17,6|0|0|gleich|
|481|j_resonanzkammer_wallTop_18|J_resonanzkammer_tiles.png @ 32,32|3|3|10|12|2|1|1|0|0 12 0 19 0 13 15 36 39 26 0 15 27 39 72 31|58 39 26 26 13 27 27 36 27 27 27 27 36 27 27 27|21,0|0|0|gleich|
|482|j_resonanzkammer_wallTop_19|J_resonanzkammer_tiles.png @ 48,32|2|2|12|19|2|1|1|0|13 19 27 20 0 15 36 15 26 45 26 45 36 58 72 20|26 39 58 36 0 15 13 36 27 27 27 36 27 13 27 27|16,0|0|0|gleich|
|483|j_resonanzkammer_wallTop_20|J_resonanzkammer_tiles.png @ 64,32|2|2|11|13|2|1|1|0|0 31 46 19 0 15 23 23 23 26 26 26 39 45 85 8|23 15 15 27 36 27 27 0 27 13 27 13 26 39 45 26|17,2|0|0|gleich|
|484|j_resonanzkammer_wallTop_21|J_resonanzkammer_tiles.png @ 80,32|2|2|11|11|2|1|1|0|13 22 46 20 0 13 13 49 58 45 0 0 27 58 45 20|15 27 27 36 27 36 27 27 27 13 15 13 39 39 26 39|21,9|0|0|gleich|
|485|j_resonanzkammer_wallTop_22|J_resonanzkammer_tiles.png @ 96,32|2|2|11|19|2|1|1|0|0 19 27 15 0 15 0 23 45 26 0 0 15 22 0 27|27 15 27 36 27 23 27 13 27 13 27 13 39 26 39 0|15,2|0|0|gleich|
|486|j_resonanzkammer_wallTop_23|J_resonanzkammer_tiles.png @ 112,32|2|2|10|29|4|1|1|0|13 45 57 15 15 15 0 15 0 0 0 31 72 0 27 15|27 15 15 15 0 13 13 15 36 27 27 13 27 58 26 0|8,6|0|0|gleich|
|487|j_resonanzkammer_wallTop_16|J_resonanzkammer_tiles.png @ 0,32|2|2|11|34|4|1|1|0|0 45 57 15 15 15 13 15 15 0 0 31 45 19 15 15|13 39 39 13 13 27 23 36 36 13 13 0 15 0 9 27|8,9|0|0|gleich|
|488|j_resonanzkammer_wallFace_25|J_resonanzkammer_tiles.png @ 16,48|3|3|15|16|2|1|1|0|0 19 0 26 23 0 0 0 0 0 0 15 19 19 15 27|13 100 104 113 13 13 23 15 13 23 23 45 0 15 26 15|19,9|0|0|gleich|
|489|j_resonanzkammer_wallFace_26|J_resonanzkammer_tiles.png @ 32,48|3|3|13|16|2|1|1|0|0 19 0 49 23 13 15 36 36 15 15 0 23 23 27 86|100 113 113 85 0 0 26 15 0 23 36 45 0 15 23 15|24,3|0|0|gleich|
|490|j_resonanzkammer_wallFace_27|J_resonanzkammer_tiles.png @ 48,48|2|2|17|18|3|1|1|0|0 46 74 23 0 27 13 0 72 9 13 0 0 0 27 100|113 100 141 85 0 45 15 15 45 23 0 15 15 15 36 13|22,6|0|0|gleich|
|491|j_resonanzkammer_wallFace_28|J_resonanzkammer_tiles.png @ 64,48|2|2|17|11|2|1|1|0|0 0 77 23 15 0 15 23 72 13 15 15 15 15 36 54|0 23 36 36 27 0 23 15 23 0 26 15 100 129 113 54|20,8|0|0|gleich|
|492|j_resonanzkammer_wallFace_29|J_resonanzkammer_tiles.png @ 80,48|2|2|14|15|2|1|1|0|13 46 8 22 23 27 15 15 15 15 15 0 23 23 39 57|15 26 0 15 26 0 15 23 15 23 0 0 113 129 100 85|23,1|0|0|gleich|
|493|j_resonanzkammer_wallFace_30|J_resonanzkammer_tiles.png @ 96,48|2|2|12|22|3|1|1|0|0 19 8 39 26 15 0 0 0 0 0 15 23 23 36 57|15 26 15 0 23 0 0 23 15 26 0 0 113 129 85 72|20,5|0|0|gleich|
|494|j_resonanzkammer_wallFace_31|J_resonanzkammer_tiles.png @ 112,48|2|2|11|34|3|1|1|0|15 23 0 26 0 0 15 15 0 0 15 15 15 0 15 15|15 0 15 15 0 36 15 36 0 15 0 0 31 23 15 15|12,2|0|0|gleich|
|495|j_resonanzkammer_wallFace_24|J_resonanzkammer_tiles.png @ 0,48|2|2|11|34|3|1|1|0|15 23 15 26 0 0 0 0 0 0 15 15 0 0 15 15|15 0 20 31 0 0 15 0 15 15 36 0 15 15 0 15|11,2|0|0|gleich|
|496|j_resonanzkammer_wallDark_38|J_resonanzkammer_tiles.png @ 96,64|7|7|8|92|4|3|3|2|0 0 0 0 22 36 22 22 0 15 22 22 0 15 0 0|15 27 27 27 27 27 27 27 15 15 27 58 45 27 39 15|24,2|0|0|100|
|497|j_resonanzkammer_wallDark_32|J_resonanzkammer_tiles.png @ 0,64|14|14|4|166|5|3|3|4|0 0 0 0 0 0 0 0 22 0 0 0 0 0 0 0|15 15 27 27 27 13 15 15 27 27 15 15 27 15 27 15|20,7|0|0|100|
|498|j_resonanzkammer_floor_63|J_resonanzkammer_tiles.png @ 112,112|36|36|11|32|3|4|3|11|0 0 0 0 0 0 19 19 22 8 0 19 8 8 0 0|19 19 20 20 19 20 20 31 20 40 35 31 20 20 19 19|15,7|0|0|100|
|499|j_resonanzkammer_floor_15|J_resonanzkammer_tiles.png @ 112,16|23|23|7|77|4|4|2|7|15 0 8 0 0 19 45 22 22 0 8 8 8 0 8 8|26 57 19 20 19 0 0 8 8 46 19 22 22 8 31 19|15,2|0|0|100|
|500|j_resonanzkammer_floor_8|J_resonanzkammer_tiles.png @ 0,16|36|36|7|86|5|4|4|9|0 22 22 19 19 19 45 31 22 31 22 8 19 0 8 8|23 57 8 22 22 22 19 20 20 20 20 20 8 20 49 26|18,0|0|0|100|
|501|j_resonanzkammer_floor_7|J_resonanzkammer_tiles.png @ 112,0|35|35|9|83|4|5|4|12|0 8 0 0 19 0 45 22 22 8 8 49 0 0 8 0|0 31 0 0 22 19 19 19 19 22 19 0 0 0 20 0|14,1|0|0|100|
|502|j_resonanzkammer_floor_0|J_resonanzkammer_tiles.png @ 0,0|34|34|6|94|5|8|5|13|8 8 19 0 19 19 45 22 22 22 22 0 19 19 8 8|8 19 0 19 0 0 19 8 8 0 0 0 19 19 45 8|14,4|0|0|100|
|503|j_resonanzkammer_floor_56|J_resonanzkammer_tiles.png @ 0,112|26|26|9|86|4|5|3|10|0 8 9 0 19 19 19 27 22 22 19 0 0 19 0 0|8 19 8 8 22 31 22 8 8 20 8 8 8 8 8 8|15,2|0|0|100|
|504|j_resonanzkammer_dais_45|J_resonanzkammer_tiles.png @ 80,80|2|2|11|62|4|2|2|1|19 19 0 0 19 0 15 19 0 8 0 0 0 0 0 22|0 0 0 31 15 15 15 0 19 15 18 25 0 25 22 40|16,6|0|0|gleich|
|505|j_resonanzkammer_dais_36|J_resonanzkammer_tiles.png @ 64,64|4|4|9|27|3|2|2|1|0 0 0 0 0 0 22 0 0 22 0 0 22 0 0 0|27 15 27 27 27 15 27 15 27 45 58 27 39 27 15 27|18,3|0|0|gleich|
|506|j_resonanzkammer_dais_34|J_resonanzkammer_tiles.png @ 32,64|1|1|10|14|2|1|1|0|13 0 0 0 0 0 22 0 0 0 0 27 0 0 36 36|13 13 27 0 15 13 15 49 15 13 73 36 49 13 60 36|22,4|0|0|gleich|
|507|j_resonanzkammer_dais_46|J_resonanzkammer_tiles.png @ 96,80|2|2|12|45|5|1|1|0|31 31 31 31 36 31 31 31 0 0 0 0 0 0 22 0|31 22 25 40 92 22 22 22 22 0 31 0 31 0 0 0|19,5|1|0|gleich|
|508|j_resonanzkammer_dais_47|J_resonanzkammer_tiles.png @ 112,80|2|2|12|75|5|1|1|0|0 0 0 0 0 0 0 22 25 25 0 0 0 0 0 0|0 0 0 0 15 31 31 0 15 68 22 0 0 0 0 0|13,7|0|0|gleich|
|509|j_resonanzkammer_dais_44|J_resonanzkammer_tiles.png @ 64,80|1|1|10|71|4|1|1|0|0 0 0 0 0 0 26 0 31 19 0 0 0 15 0 0|0 0 0 0 0 0 0 15 0 31 31 20 0 0 19 0|8,9|0|0|gleich|
|510|j_resonanzkammer_wallDark_37|J_resonanzkammer_tiles.png @ 80,64|10|10|9|123|6|2|2|1|0 22 22 22 22 22 22 22 22 22 0 0 0 15 0 19|15 23 27 27 85 15 27 27 27 23 58 39 27 15 27 23|22,8|0|0|100|
|511|j_resonanzkammer_wallDark_39|J_resonanzkammer_tiles.png @ 112,64|8|8|7|100|4|1|1|0|0 0 0 0 0 0 0 0 15 0 22 0 0 0 0 0|15 23 26 45 15 26 45 26 0 15 15 15 27 27 27 15|21,9|0|0|100|
|512|j_resonanzkammer_steps_42|J_resonanzkammer_tiles.png @ 32,80|4|4|12|25|3|2|2|2|36 36 84 15 23 15 0 13 0 0 13 22 36 22 20 15|0 15 15 15 0 68 22 22 36 13 32 36 22 15 22 22|23,9|0|0|gleich|
|513|j_resonanzkammer_ring_0|J_resonanzkammer_tiles.png @ 0,0|1|1|6|94|5|1|1|0|8 8 19 0 19 19 45 22 22 22 22 0 19 19 8 8|8 19 0 19 0 0 19 8 8 0 0 0 19 19 45 8|9,5|0|0|100|
|514|j_resonanzkammer_ring_1|J_resonanzkammer_tiles.png @ 16,0|1|1|9|53|3|1|1|0|8 0 0 0 0 0 19 55 45 19 19 19 19 8 0 0|8 8 31 19 0 0 8 0 8 19 15 19 0 22 45 0|12,7|0|0|gleich|
|515|j_resonanzkammer_ring_2|J_resonanzkammer_tiles.png @ 32,0|1|1|9|25|3|1|1|0|8 8 19 19 0 8 0 0 49 27 8 8 0 46 20 0|8 23 8 20 19 31 22 0 19 8 0 8 8 0 20 0|15,9|0|0|gleich|
|516|j_resonanzkammer_ring_3|J_resonanzkammer_tiles.png @ 48,0|1|1|9|25|3|1|1|0|0 0 0 0 0 0 0 0 27 0 19 19 0 0 0 0|8 23 0 0 8 8 0 0 15 0 0 0 8 0 20 8|14,2|0|0|gleich|
|517|j_resonanzkammer_ring_4|J_resonanzkammer_tiles.png @ 64,0|1|1|8|19|3|1|1|0|8 0 19 0 19 19 0 8 30 49 8 8 8 19 20 19|19 8 19 8 19 0 22 27 46 0 0 19 20 0 20 8|13,8|0|0|gleich|
|518|j_resonanzkammer_ring_5|J_resonanzkammer_tiles.png @ 80,0|1|1|8|34|3|1|1|0|0 0 0 0 0 19 19 46 20 19 22 8 0 0 19 0|8 20 19 8 19 27 19 22 19 19 19 19 0 22 20 8|13,9|0|0|gleich|
|519|j_resonanzkammer_ring_6|J_resonanzkammer_tiles.png @ 96,0|1|1|9|76|4|1|1|0|0 0 0 8 0 0 19 0 0 19 19 0 8 8 8 8|27 20 22 22 22 0 55 8 22 0 0 19 0 19 20 30|13,7|0|0|gleich|
|520|j_resonanzkammer_ring_7|J_resonanzkammer_tiles.png @ 112,0|1|1|9|83|4|1|1|0|0 8 0 0 19 0 45 22 22 8 8 49 0 0 8 0|0 31 0 0 22 19 19 19 19 22 19 0 0 0 20 0|9,6|0|0|100|
|521|j_resonanzkammer_ring_8|J_resonanzkammer_tiles.png @ 0,16|1|1|7|86|5|1|1|0|0 22 22 19 19 19 45 31 22 31 22 8 19 0 8 8|23 57 8 22 22 22 19 20 20 20 20 20 8 20 49 26|15,7|0|0|100|
|522|j_resonanzkammer_ring_9|J_resonanzkammer_tiles.png @ 16,16|1|1|14|52|3|1|1|0|0 19 19 0 0 0 46 27 31 19 19 19 22 8 22 19|49 49 45 22 20 20 20 19 20 8 72 68 0 19 49 30|16,1|0|0|gleich|
|523|j_resonanzkammer_ring_10|J_resonanzkammer_tiles.png @ 32,16|1|1|14|24|3|1|1|0|0 0 0 0 8 19 19 19 31 0 31 22 0 24 8 0|26 57 20 26 8 20 31 8 19 19 20 20 20 20 57 26|16,3|0|0|gleich|
|524|j_resonanzkammer_ring_11|J_resonanzkammer_tiles.png @ 48,16|1|1|12|23|2|1|1|0|0 19 0 0 0 0 0 0 27 15 0 19 19 0 0 0|20 22 20 20 20 20 20 19 0 19 20 20 20 8 49 20|15,2|0|0|gleich|
|525|j_resonanzkammer_ring_12|J_resonanzkammer_tiles.png @ 64,16|1|1|16|30|3|1|1|0|15 0 0 0 0 19 0 8 20 32 19 0 0 19 8 0|20 57 8 8 19 20 31 19 0 19 19 8 26 20 57 26|17,5|0|0|gleich|
|526|j_resonanzkammer_ring_13|J_resonanzkammer_tiles.png @ 80,16|1|1|14|38|3|1|1|0|19 0 19 0 0 19 19 20 22 22 19 8 8 0 8 19|31 57 31 19 45 49 8 26 31 20 20 31 19 26 57 30|17,5|0|0|gleich|
|527|j_resonanzkammer_ring_14|J_resonanzkammer_tiles.png @ 96,16|1|1|12|74|4|1|1|0|0 0 0 0 0 0 0 19 0 19 19 19 0 0 0 0|26 49 0 0 0 49 49 0 20 31 22 20 8 8 49 26|16,3|0|0|gleich|
|528|j_resonanzkammer_ring_15|J_resonanzkammer_tiles.png @ 112,16|1|1|7|77|4|1|1|0|15 0 8 0 0 19 45 22 22 0 8 8 8 0 8 8|26 57 19 20 19 0 0 8 8 46 19 22 22 8 31 19|12,9|0|0|100|
|529|j_resonanzkammer_ring_56|J_resonanzkammer_tiles.png @ 0,112|1|1|9|86|4|1|1|0|0 8 9 0 19 19 19 27 22 22 19 0 0 19 0 0|8 19 8 8 22 31 22 8 8 20 8 8 8 8 8 8|12,3|0|0|100|
|530|j_resonanzkammer_ring_57|J_resonanzkammer_tiles.png @ 16,112|1|1|18|42|3|1|1|0|0 0 13 19 0 0 0 46 0 31 19 19 19 0 19 8|8 0 19 22 8 8 19 19 8 22 19 27 22 19 8 0|13,0|0|0|gleich|
|531|j_resonanzkammer_ring_58|J_resonanzkammer_tiles.png @ 32,112|1|1|17|18|3|1|1|0|8 8 9 0 0 0 0 19 19 45 0 0 0 57 20 0|0 8 8 8 22 22 22 22 20 0 46 8 8 8 0 8|15,7|0|0|gleich|
|532|j_resonanzkammer_ring_59|J_resonanzkammer_tiles.png @ 48,112|1|1|19|10|2|1|1|0|0 0 9 0 19 0 0 0 0 21 0 0 0 0 19 0|0 8 0 19 31 24 8 0 0 0 0 8 46 20 0 0|13,8|0|0|gleich|
|533|j_resonanzkammer_ring_60|J_resonanzkammer_tiles.png @ 64,112|1|1|19|29|3|1|1|0|8 8 11 0 0 0 0 0 0 30 46 19 19 27 20 0|0 0 46 0 39 58 58 58 58 39 39 36 19 46 19 8|20,3|0|0|gleich|
|534|j_resonanzkammer_ring_61|J_resonanzkammer_tiles.png @ 80,112|1|1|17|30|3|1|1|0|0 0 0 0 0 0 0 0 22 27 19 8 19 22 0 0|20 19 19 31 51 19 20 31 31 31 31 25 31 20 20 20|15,6|0|0|gleich|
|535|j_resonanzkammer_ring_62|J_resonanzkammer_tiles.png @ 96,112|1|1|18|48|4|1|1|0|0 0 0 19 19 0 19 0 0 0 0 19 0 8 0 0|19 19 37 20 36 78 68 18 31 20 31 31 20 20 20 19|14,4|0|0|gleich|
|536|j_resonanzkammer_ring_63|J_resonanzkammer_tiles.png @ 112,112|1|1|11|32|3|1|1|0|0 0 0 0 0 0 19 19 22 8 0 19 8 8 0 0|19 19 20 20 19 20 20 31 20 40 35 31 20 20 19 19|13,4|0|0|100|
|537|wallFace|11_01_police_station_tiles.png @ 16,16|97|97|13|27|2|15|15|85|0 17 17 0 17 0 8 0 0 27 15 0 9 0 0 0|28 28 28 37 43 37 43 37 28 37 28 28 43 43 28 28|10,8|0|0|94,14|
|538|gc_shelf_0|GC_revier_moebel.png @ 0,0|11|11|14|46|2|1|1|0|0 69 28 0 0 0 42 42 42 69 0 0 42 42 46 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|32,7|0|0|gleich|
|539|gc_shelf_2|GC_revier_moebel.png @ 32,0|13|13|15|30|3|2|2|2|0 0 0 0 0 69 42 42 42 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|25,3|0|0|gleich|
|540|gc_shelf_6|GC_revier_moebel.png @ 96,0|10|10|16|46|4|3|3|6|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|21,6|0|0|gleich|
|541|gc_shelf_7|GC_revier_moebel.png @ 112,0|10|10|14|33|5|1|1|0|0 0 0 17 0 0 0 0 0 0 17 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|30,6|0|0|gleich|
|542|gc_shelf_5|GC_revier_moebel.png @ 80,0|8|8|17|29|3|1|1|0|0 0 0 0 0 0 0 17 17 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|27,2|0|0|gleich|
|543|gc_shelf_1|GC_revier_moebel.png @ 16,0|14|14|14|41|3|3|3|7|0 0 0 0 0 0 41 41 41 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|30,1|0|0|gleich|
|544|gc_shelf_3|GC_revier_moebel.png @ 48,0|9|9|15|46|2|1|1|0|0 69 28 0 0 0 0 0 0 69 0 93 42 42 46 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|28,2|0|0|gleich|
|545|gc_desk_5|GC_revier_moebel.png @ 80,16|5|5|13|19|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|33 33 33 33 33 33 33 33 33 33 33 33 33 33 33 33|16,1|0|0|gleich|
|546|gc_desk_2|GC_revier_moebel.png @ 32,16|2|2|14|17|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|33 33 33 33 33 33 33 33 33 33 33 33 33 33 33 33|8,7|0|0|gleich|
|547|gc_desk_7|GC_revier_moebel.png @ 112,16|10|10|11|22|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|33 33 33 33 33 33 33 33 33 33 33 33 33 33 33 33|18,2|0|0|gleich|
|548|gc_desk_0|GC_revier_moebel.png @ 0,16|13|13|7|57|4|1|1|0|0 46 46 46 46 46 69 69 93 46 17 28 0 0 0 0|33 33 33 33 33 33 33 33 33 33 33 33 33 33 33 33|21,0|0|0|gleich|
|549|bars|11_01_police_station_tiles.png @ 0,64|5|5|12|58|2|5|5|4|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|163 163 0 0 0 31 0 0 0 0 31 23 0 0 163 163|28,8|0|0|gleich|
|550|gc_desk_1|GC_revier_moebel.png @ 16,16|3|3|13|17|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|33 33 33 33 33 33 33 33 33 33 33 33 33 33 33 33|7,8|0|0|gleich|
|551|gc_desk_6|GC_revier_moebel.png @ 96,16|2|2|14|23|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|33 33 33 33 33 33 33 33 33 33 33 33 33 33 33 33|7,4|0|0|gleich|
|552|gc_desk_3|GC_revier_moebel.png @ 48,16|8|8|7|54|3|1|1|0|0 46 46 46 46 46 69 69 93 46 17 28 0 0 0 0|33 33 33 33 33 33 33 33 33 33 33 33 33 33 33 33|24,5|0|0|gleich|
|553|warehouse_wallTop_tile_16|C_03_lagerhaus_tiles.png @ 0,32|58|58|12|28|3|3|3|21|39 23 23 16 0 0 27 20 0 0 29 33 33 57 22 31|58 63 58 27 11 11 26 31 31 22 22 22 22 22 22 20|27,4|0|0|100|
|554|warehouse_wallTop_tile_17|C_03_lagerhaus_tiles.png @ 16,32|56|56|11|76|4|2|2|12|0 0 0 0 0 0 0 13 13 0 0 0 0 0 0 0|16 20 8 31 22 22 22 8 22 22 22 22 20 22 31 16|17,2|0|0|100|
|555|warehouse_wallTop_tile_18|C_03_lagerhaus_tiles.png @ 32,32|64|64|11|68|4|5|5|27|0 0 0 0 0 0 13 0 0 0 8 0 0 0 0 0|16 26 22 22 22 22 22 22 22 22 22 22 8 8 20 16|14,3|0|0|100|
|556|warehouse_wallFace_tile_10|C_03_lagerhaus_tiles.png @ 32,16|7|7|9|41|3|2|2|1|0 0 0 0 24 0 33 33 33 0 24 24 25 8 0 19|20 22 22 22 22 22 22 22 22 22 8 22 8 8 22 8|17,2|0|0|100|
|557|warehouse_wallFace_tile_09|C_03_lagerhaus_tiles.png @ 16,16|19|19|9|68|4|3|3|6|19 0 0 0 0 12 29 33 57 57 24 0 0 8 0 0|8 8 8 8 22 22 22 22 22 22 22 22 8 20 22 22|15,7|0|0|100|
|558|warehouse_wallFace_tile_08|C_03_lagerhaus_tiles.png @ 0,16|18|18|9|65|3|2|2|6|0 0 13 13 24 24 33 0 33 33 29 20 0 0 0 19|20 20 8 8 22 22 22 22 22 22 22 22 22 8 22 8|13,4|0|0|100|
|559|warehouse_wallFace_tile_12|C_03_lagerhaus_tiles.png @ 64,16|14|14|15|32|2|2|2|3|0 0 13 0 0 0 0 0 33 20 24 19 0 0 19 19|20 8 22 8 22 22 22 22 22 8 22 22 8 8 22 8|13,8|0|0|99,61|
|560|warehouse_floor_floor_3|C_03_lagerhaus_tiles.png @ 32,0|142|142|5|95|4|10|4|78|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,3|0|0|100|
|561|warehouse_floor_floor_2|C_03_lagerhaus_tiles.png @ 16,0|131|131|3|90|4|10|4|75|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,9|0|0|100|
|562|warehouse_debris_floor_broken|C_03_lagerhaus_tiles.png @ 48,0|31|31|7|55|4|3|2|4|0 0 0 0 0 0 0 0 0 16 0 0 0 0 0 0|16 0 0 0 0 0 0 0 0 0 26 0 0 0 8 16|10,7|0|0|gleich|
|563|warehouse_floor_floor_1|C_03_lagerhaus_tiles.png @ 0,0|150|150|3|174|5|13|5|93|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,4|0|0|100|
|564|schlachthof_wallTop_wall_9|C_09_schlachthof.png @ 144,0|17|17|10|37|2|2|2|1|60 36 13 58 58 26 58 58 36 49 26 39 36 39 36 45|32 25 0 34 24 20 32 37 39 32 25 25 34 0 0 0|31,7|0|0|100|
|565|schlachthof_wallTop_wall_8|C_09_schlachthof.png @ 128,0|24|24|11|47|2|3|3|5|51 36 11 30 49 58 51 39 36 39 58 39 26 58 23 23|27 34 37 24 34 24 24 34 34 34 24 24 27 24 24 0|32,7|0|0|100|
|566|schlachthof_wallTop_wall_10|C_09_schlachthof.png @ 160,0|21|21|14|15|2|2|2|6|51 36 13 23 45 39 45 39 36 26 26 39 58 39 39 39|24 24 24 20 0 20 20 20 20 0 0 0 20 24 12 13|32,0|0|0|100|
|567|schlachthof_wallTop_wall_11|C_09_schlachthof.png @ 176,0|21|21|13|17|2|2|2|5|63 36 0 39 45 39 45 39 36 58 63 45 36 39 39 51|0 20 20 20 20 20 20 20 0 20 0 20 20 24 0 13|31,3|0|0|100|
|568|schlachthof_wallFace_wall_5|C_09_schlachthof.png @ 80,0|5|5|8|38|3|2|2|1|73 49 0 39 39 39 58 49 36 58 63 63 63 49 49 63|20 0 20 36 0 20 0 24 0 0 0 0 25 0 0 0|35,8|0|0|98,05|
|569|schlachthof_wallFace_wall_2|C_09_schlachthof.png @ 32,0|5|5|10|62|3|3|3|2|16 15 0 0 0 0 0 0 0 0 16 19 0 8 8 29|34 57 57 24 57 25 0 8 0 0 20 34 25 73 24 73|27,4|0|0|100|
|570|schlachthof_wallFace_wall_0|C_09_schlachthof.png @ 0,0|4|4|11|202|8|1|1|0|0 0 0 8 0 0 0 0 8 0 0 34 8 16 16 34|34 49 25 24 34 57 34 57 57 34 24 57 24 60 24 0|26,1|0|0|100|
|571|schlachthof_wallFace_wall_6|C_09_schlachthof.png @ 96,0|6|6|11|22|2|2|2|1|51 49 0 30 58 36 36 49 39 39 63 39 63 39 36 96|33 20 0 24 20 20 20 0 0 0 0 0 0 0 0 13|31,6|0|0|97,66|
|572|schlachthof_wallFace_wall_1|C_09_schlachthof.png @ 16,0|3|3|8|201|6|1|1|0|8 0 0 0 19 0 0 0 0 0 0 34 16 0 13 0|27 73 24 24 34 34 57 24 57 57 24 24 34 24 12 24|30,8|0|0|100|
|573|schlachthof_wallFace_wall_3|C_09_schlachthof.png @ 48,0|3|3|9|77|4|1|1|0|0 16 19 0 0 16 15 19 19 19 14 0 15 15 15 33|24 57 57 34 34 24 57 34 57 57 57 57 27 24 36 57|39,0|0|0|100|
|574|schlachthof_wallFace_wall_4|C_09_schlachthof.png @ 64,0|1|1|10|33|2|1|1|0|0 36 0 8 31 19 22 8 19 0 27 0 25 18 22 33|0 33 0 0 20 0 20 0 20 0 25 20 27 0 0 33|37,8|0|0|99,22|
|575|schlachthof_floor_floor_4|C_09_schlachthof.png @ 336,0|50|50|8|38|3|4|3|15|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,2|0|0|100|
|576|schlachthof_floor_floor_3|C_09_schlachthof.png @ 320,0|40|40|7|35|4|4|2|11|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|7,5|0|0|100|
|577|schlachthof_floor_floor_1|C_09_schlachthof.png @ 288,0|41|41|4|120|4|4|3|8|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,3|0|0|100|
|578|schlachthof_wet_wet_floor_2|C_09_schlachthof.png @ 192,16|13|13|6|122|4|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|4,6|0|0|gleich|
|579|schlachthof_wet_wet_floor_0|C_09_schlachthof.png @ 160,16|7|7|6|89|4|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,8|0|0|gleich|
|580|schlachthof_floor_floor_2|C_09_schlachthof.png @ 304,0|45|45|7|113|4|4|3|13|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,7|0|0|100|
|581|schlachthof_floor_floor_0|C_09_schlachthof.png @ 272,0|49|49|5|50|3|4|4|19|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,7|0|0|100|
|582|schlachthof_wet_wet_floor_3|C_09_schlachthof.png @ 208,16|5|5|6|102|5|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,9|0|0|gleich|
|583|schlachthof_wet_wet_floor_1|C_09_schlachthof.png @ 176,16|15|15|6|117|4|3|3|2|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|7,3|0|0|gleich|
|584|schlachthof_wet_wet_floor_4|C_09_schlachthof.png @ 224,16|5|5|6|86|5|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|6,5|0|0|gleich|
|585|b_keller_wallTop_28|02_08_occult_basement.png @ 64,48|90|90|5|164|6|88|30|87|30 30 50 0 11 11 11 11 11 11 11 11 11 11 11 11|0 0 0 0 0 0 0 0 0 0 11 40 20 20 20 40|14,4|0|0|100|
|586|b_keller_wallFace_11|02_08_occult_basement.png @ 48,16|12|12|10|33|3|3|3|4|0 0 57 10 0 11 11 21 21 21 21 21 0 11 24 11|40 37 37 37 40 30 10 30 30 30 30 30 30 40 30 30|15,1|0|0|100|
|587|b_keller_wallFace_4|02_08_occult_basement.png @ 64,0|12|12|6|52|4|3|3|2|0 0 0 10 0 0 11 21 21 11 11 11 11 11 11 11|30 30 30 30 30 30 30 20 30 20 20 30 30 30 30 40|13,0|0|0|100|
|588|b_keller_wallFace_3|02_08_occult_basement.png @ 48,0|15|15|6|48|3|3|3|5|0 0 20 10 21 0 11 21 11 21 11 11 0 21 21 11|40 30 30 30 40 20 10 20 20 20 40 30 30 20 20 30|12,9|0|0|100|
|589|b_keller_wallFace_12|02_08_occult_basement.png @ 64,16|15|15|8|25|3|3|3|5|0 0 0 0 0 11 21 11 0 11 11 11 0 11 11 11|30 30 30 30 40 30 30 30 30 37 10 37 30 37 30 40|12,1|0|0|100|
|590|b_keller_floor_9|02_08_occult_basement.png @ 16,16|38|38|6|38|3|3|2|11|18 20 0 0 10 18 18 10 17 13 10 11 30 10 10 17|17 10 10 40 0 0 0 18 0 10 18 16 21 0 0 18|12,1|0|0|100|
|591|b_keller_floor_8|02_08_occult_basement.png @ 0,16|46|46|5|41|5|6|4|12|0 0 0 10 10 0 10 10 10 10 0 24 13 13 13 11|11 0 0 10 0 0 0 0 0 21 11 10 10 0 0 0|9,2|0|0|100|
|592|b_keller_floor_1|02_08_occult_basement.png @ 16,0|48|48|6|112|4|4|3|16|0 30 17 10 10 0 10 10 10 10 20 0 0 18 0 10|10 0 10 28 10 0 10 10 10 11 0 0 17 10 10 0|10,0|0|0|100|
|593|b_keller_floor_0|02_08_occult_basement.png @ 0,0|43|43|4|72|6|7|4|12|11 0 0 0 11 10 11 13 10 11 0 0 10 0 10 10|11 0 0 10 0 0 11 10 10 10 0 21 10 0 10 10|8,9|0|0|100|
|594|b_keller_floor_16|02_08_occult_basement.png @ 0,32|39|39|5|182|5|5|3|14|10 0 0 0 0 11 10 11 0 0 0 0 11 10 0 0|0 0 10 10 0 0 0 0 21 10 10 0 0 0 0 10|7,2|0|0|100|
|595|b_keller_floor_17|02_08_occult_basement.png @ 16,32|43|43|6|83|3|3|2|10|0 0 0 10 10 30 10 18 0 30 16 0 0 10 10 10|0 10 10 0 0 0 10 21 0 0 0 10 0 10 10 10|9,3|0|0|100|
|596|k_spiegelkabinett_wallTop_8|K_spiegelkabinett_tiles.png @ 0,16|22|22|9|35|4|16|16|15|0 0 28 30 10 0 0 16 26 54 54 54 54 46 46 0|0 0 0 0 30 0 30 0 0 0 30 30 30 30 30 0|24,1|0|0|gleich|
|597|k_spiegelkabinett_wallTop_9|K_spiegelkabinett_tiles.png @ 16,16|22|22|9|29|4|16|16|15|0 0 30 10 10 15 0 16 0 16 82 0 27 27 46 0|0 0 30 30 30 76 49 0 30 30 49 49 0 0 30 0|27,3|0|0|gleich|
|598|k_spiegelkabinett_wallTop_10|K_spiegelkabinett_tiles.png @ 32,16|6|6|9|26|3|1|1|0|0 0 0 10 10 28 0 28 0 0 54 0 0 10 10 30|0 0 0 0 0 30 0 30 30 0 0 0 0 30 30 30|31,8|0|0|gleich|
|599|k_spiegelkabinett_wallTop_11|K_spiegelkabinett_tiles.png @ 48,16|6|6|9|28|3|1|1|0|0 10 0 10 27 0 28 28 20 20 20 26 55 27 27 30|0 76 46 76 28 0 48 74 49 76 30 28 19 19 0 30|30,5|0|0|gleich|
|600|k_spiegelkabinett_wallTop_12|K_spiegelkabinett_tiles.png @ 64,16|5|5|10|34|4|1|1|0|0 0 28 28 15 15 0 54 82 54 54 82 82 48 41 0|0 0 0 0 30 30 30 0 0 0 0 0 30 30 30 0|28,8|0|0|gleich|
|601|k_spiegelkabinett_wallTop_13|K_spiegelkabinett_tiles.png @ 80,16|5|5|10|27|3|1|1|0|0 0 30 15 26 15 26 16 0 16 82 0 0 0 46 0|0 0 28 30 0 46 76 10 30 30 76 76 10 28 0 0|38,2|0|0|gleich|
|602|k_spiegelkabinett_wallTop_14|K_spiegelkabinett_tiles.png @ 96,16|6|6|10|23|3|1|1|0|0 0 0 0 30 0 28 28 0 28 0 0 0 0 10 0|0 0 0 0 0 30 30 74 76 0 0 0 0 0 0 0|45,4|0|0|gleich|
|603|k_spiegelkabinett_wallTop_15|K_spiegelkabinett_tiles.png @ 112,16|6|6|9|26|3|1|1|0|0 10 10 0 28 57 28 0 26 20 15 26 28 27 55 0|30 46 46 46 0 0 76 76 49 46 28 28 48 19 28 30|35,5|0|0|gleich|
|604|k_spiegelkabinett_wallFace_21|K_spiegelkabinett_tiles.png @ 80,32|5|5|8|32|3|2|2|1|10 0 0 15 0 0 0 15 15 0 26 10 10 10 10 10|0 0 15 0 28 55 55 55 0 0 0 10 0 28 28 0|26,4|0|0|gleich|
|605|k_spiegelkabinett_wallFace_18|K_spiegelkabinett_tiles.png @ 32,32|4|4|8|44|3|3|3|2|48 48 48 48 48 70 70 48 76 70 48 46 76 76 49 76|28 10 28 0 46 0 0 27 10 0 28 30 27 46 46 0|39,9|0|0|gleich|
|606|k_spiegelkabinett_wallFace_16|K_spiegelkabinett_tiles.png @ 0,32|3|3|8|49|4|1|1|0|0 0 15 15 0 15 15 0 15 0 0 10 0 15 10 30|10 0 15 0 0 27 27 27 10 15 0 0 28 28 0 28|26,0|0|0|gleich|
|607|k_spiegelkabinett_wallFace_22|K_spiegelkabinett_tiles.png @ 96,32|5|5|9|44|3|2|2|1|76 70 70 70 70 70 70 70 70 76 70 70 74 76 19 21|0 0 10 27 28 55 55 55 0 0 10 35 28 74 74 55|45,4|0|0|gleich|
|608|k_spiegelkabinett_wallFace_17|K_spiegelkabinett_tiles.png @ 16,32|3|3|9|27|3|1|1|0|0 0 15 15 15 15 15 15 15 15 0 0 10 10 0 0|0 0 0 14 28 74 55 46 10 28 28 0 27 28 0 0|36,4|0|0|gleich|
|609|k_spiegelkabinett_wallFace_19|K_spiegelkabinett_tiles.png @ 48,32|3|3|7|48|4|1|1|0|28 10 10 10 10 0 10 15 10 10 10 10 30 28 0 30|10 10 46 27 76 46 0 10 0 0 49 19 0 27 0 0|24,7|0|0|gleich|
|610|k_spiegelkabinett_wallFace_20|K_spiegelkabinett_tiles.png @ 64,32|1|1|8|54|3|1|1|0|0 15 0 16 0 0 0 0 0 0 16 0 15 15 10 28|15 15 15 0 0 28 28 28 0 15 15 0 0 0 28 35|31,5|0|0|gleich|
|611|k_spiegelkabinett_floor_7|K_spiegelkabinett_tiles.png @ 112,0|16|16|9|57|3|4|2|5|0 8 0 0 0 0 0 8 0 8 0 0 49 0 0 19|8 8 10 0 0 0 8 8 8 0 0 0 22 32 30 22|14,3|0|0|100|
|612|k_spiegelkabinett_floor_4|K_spiegelkabinett_tiles.png @ 64,0|25|25|5|129|5|2|2|2|8 0 30 0 30 30 30 0 0 0 0 0 30 0 30 8|8 0 30 0 0 30 30 30 0 0 0 46 19 0 19 8|16,6|0|0|100|
|613|k_spiegelkabinett_arrow_40|K_spiegelkabinett_tiles.png @ 0,80|7|7|9|120|3|1|1|0|0 0 30 0 0 0 0 0 30 0 0 30 0 30 30 0|0 30 30 30 30 0 0 10 0 0 0 10 0 30 0 0|13,1|0|0|gleich|
|614|k_spiegelkabinett_floor_1|K_spiegelkabinett_tiles.png @ 16,0|23|23|8|25|2|2|2|2|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|11,5|0|0|100|
|615|k_spiegelkabinett_floor_50|K_spiegelkabinett_tiles.png @ 32,96|18|18|5|44|3|4|2|4|0 8 0 30 8 0 8 0 30 30 8 0 30 0 8 0|0 0 0 0 0 0 0 19 19 19 22 19 19 0 0 0|13,9|0|0|100|
|616|k_spiegelkabinett_floor_5|K_spiegelkabinett_tiles.png @ 80,0|23|23|9|80|3|3|3|4|0 0 0 28 30 0 0 0 10 19 21 10 0 10 10 26|0 0 21 21 21 0 21 21 21 0 21 0 27 48 48 26|20,4|0|0|100|
|617|k_spiegelkabinett_chalk_43|K_spiegelkabinett_tiles.png @ 48,80|1|1|7|211|5|1|1|0|0 0 0 0 49 0 0 0 0 0 0 0 0 0 30 0|0 0 0 0 27 0 19 0 0 49 0 0 0 0 19 0|20,1|0|0|85,55|
|618|k_spiegelkabinett_chalk_47|K_spiegelkabinett_tiles.png @ 112,80|1|1|4|202|7|1|1|0|0 30 0 19 19 19 27 0 0 0 0 19 0 0 0 0|0 27 27 0 0 0 0 0 0 0 0 0 0 0 27 0|13,1|0|0|83,59|
|619|k_spiegelkabinett_chalk_45|K_spiegelkabinett_tiles.png @ 80,80|3|3|5|229|7|2|2|1|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 27 27 19 0 0 27 0 0 0 0 0 0 0 0|14,2|0|0|91,02|
|620|k_spiegelkabinett_chalk_41|K_spiegelkabinett_tiles.png @ 16,80|1|1|8|103|4|1|1|0|27 30 0 0 0 0 0 0 0 0 0 0 0 64 19 0|27 30 30 30 0 0 0 0 0 49 0 0 0 0 0 0|12,5|0|0|72,27|
|621|k_spiegelkabinett_floor_48|K_spiegelkabinett_tiles.png @ 0,96|18|18|7|41|3|2|2|1|30 0 30 30 8 30 0 30 0 0 0 0 0 27 30 30|30 30 30 30 8 0 0 0 0 19 0 46 19 46 76 30|21,0|0|0|100|
|622|k_spiegelkabinett_floor_54|K_spiegelkabinett_tiles.png @ 96,96|24|24|6|183|4|4|3|4|8 0 19 0 0 8 0 0 0 8 0 19 0 19 8 0|8 8 8 0 0 0 8 0 0 0 46 0 0 46 19 0|13,6|0|0|100|
|623|k_spiegelkabinett_floor_2|K_spiegelkabinett_tiles.png @ 32,0|24|24|6|29|3|3|3|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|10,9|0|0|100|
|624|k_spiegelkabinett_floor_6|K_spiegelkabinett_tiles.png @ 96,0|19|19|6|38|3|2|2|1|0 8 0 0 8 0 19 19 0 0 0 19 8 8 8 19|0 0 0 0 0 0 0 0 0 0 19 19 46 19 19 19|15,5|0|0|100|
|625|k_spiegelkabinett_chalk_46|K_spiegelkabinett_tiles.png @ 96,80|2|2|6|218|7|2|2|1|0 0 0 0 0 0 27 30 0 0 0 27 0 0 0 0|0 0 27 27 0 0 19 19 0 0 0 0 0 0 0 0|13,6|0|0|88,67|
|626|k_spiegelkabinett_chalk_42|K_spiegelkabinett_tiles.png @ 32,80|2|2|7|175|7|2|2|1|0 19 49 0 49 0 0 0 0 27 0 0 0 0 0 0|0 0 30 0 0 0 19 19 0 30 0 49 0 0 0 0|16,4|0|0|87,11|
|627|k_spiegelkabinett_floor_52|K_spiegelkabinett_tiles.png @ 64,96|16|16|6|73|4|1|1|0|27 30 27 30 30 0 0 30 27 0 0 0 30 0 30 0|27 0 0 30 30 0 30 30 30 28 0 49 0 30 0 0|24,7|0|0|100|
|628|k_spiegelkabinett_floor_0|K_spiegelkabinett_tiles.png @ 0,0|22|22|8|58|3|3|2|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|8,9|0|0|100|
|629|k_spiegelkabinett_mirror_32|K_spiegelkabinett_tiles.png @ 0,64|12|12|17|16|2|2|2|1|8 0 0 27 0 0 27 0 0 0 27 30 0 8 27 27|8 61 10 25 60 91 60 101 32 49 34 34 34 46 32 27|21,4|0|0|gleich|
|630|k_spiegelkabinett_mirror_34|K_spiegelkabinett_tiles.png @ 32,64|6|6|15|54|3|1|1|0|8 27 0 30 0 30 27 30 27 0 30 0 30 0 0 27|8 30 10 57 57 57 57 74 41 96 57 57 34 22 30 27|24,9|0|0|gleich|
|631|k_spiegelkabinett_mirror_33|K_spiegelkabinett_tiles.png @ 16,64|12|12|17|32|3|3|3|3|8 0 0 27 0 8 30 30 27 0 0 0 30 0 27 0|30 58 30 34 57 57 20 64 59 27 20 57 34 46 54 27|20,1|0|0|gleich|
|632|k_spiegelkabinett_floor_3|K_spiegelkabinett_tiles.png @ 48,0|24|24|6|20|2|3|2|4|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|9,0|0|0|100|
|633|k_spiegelkabinett_mirror_35|K_spiegelkabinett_tiles.png @ 48,64|9|9|15|38|3|2|2|2|8 27 0 30 27 27 30 30 0 0 0 30 8 30 0 27|8 30 10 34 57 57 34 86 90 118 57 57 60 30 32 27|24,7|0|0|gleich|
|634|sternwarte_wallTop_wall_5|C_09_sternwarte.png @ 224,0|9|9|9|16|2|2|2|1|0 8 36 23 14 22 19 8 22 36 12 0 0 14 0 16|24 24 0 0 12 20 24 24 40 27 19 12 24 40 24 40|24,3|0|0|100|
|635|sternwarte_wallTop_wall_4|C_09_sternwarte.png @ 208,0|18|18|16|11|2|3|3|3|0 18 0 20 0 36 14 23 19 15 23 23 15 0 18 0|40 9 0 19 16 24 51 36 40 40 40 40 51 40 40 40|30,0|0|0|100|
|636|sternwarte_wallTop_wall_6|C_09_sternwarte.png @ 240,0|18|18|9|16|2|2|2|4|19 8 13 0 0 0 0 0 0 12 0 0 0 19 0 0|19 19 13 40 24 34 24 0 24 24 40 27 40 0 0 0|26,3|0|0|100|
|637|sternwarte_wallTop_wall_7|C_09_sternwarte.png @ 256,0|13|13|13|16|2|2|2|2|0 0 27 14 0 8 0 0 8 15 16 19 14 0 19 0|40 0 25 63 40 24 27 24 24 24 24 24 51 25 25 40|27,0|0|0|100|
|638|sternwarte_wallFace_wall_2|C_09_sternwarte.png @ 176,0|1|1|15|19|2|1|1|0|0 0 15 14 0 0 0 22 12 36 19 25 22 45 19 8|27 24 40 24 24 24 27 24 24 24 27 40 40 40 0 24|14,7|0|0|99,22|
|639|sternwarte_wallFace_wall_1|C_09_sternwarte.png @ 160,0|5|5|9|17|2|3|3|2|12 0 15 0 0 19 19 0 0 0 0 0 0 19 19 0|24 19 13 40 24 40 27 27 24 24 40 24 24 0 24 19|20,5|0|0|96,88|
|640|sternwarte_wallFace_wall_0|C_09_sternwarte.png @ 144,0|6|6|9|18|2|2|2|2|51 23 36 14 13 26 26 26 26 15 51 36 14 15 23 14|0 27 22 0 40 40 36 40 27 27 27 24 24 27 27 40|25,0|0|0|98,44|
|641|sternwarte_wallFace_wall_3|C_09_sternwarte.png @ 192,0|4|4|14|16|2|2|2|1|51 26 0 13 26 45 45 51 51 26 45 51 39 23 58 45|0 27 24 24 24 51 51 40 40 40 40 40 40 51 34 12|29,8|0|0|98,05|
|642|sternwarte_floor_floor_round_1|C_09_sternwarte.png @ 16,0|51|51|11|88|4|11|7|35|13 39 39 58 23 39 39 39 58 58 58 23 58 58 58 0|13 23 23 23 23 23 23 39 58 11 23 23 23 23 23 0|25,5|0|0|100|
|643|sternwarte_floor_floor_round_0|C_09_sternwarte.png @ 0,0|62|62|13|53|4|13|5|48|13 23 58 13 23 23 23 23 23 23 23 23 14 14 15 0|0 0 0 0 0 0 0 0 0 0 0 0 11 11 13 13|16,8|0|0|100|
|644|sternwarte_floor_floor_round_2|C_09_sternwarte.png @ 32,0|48|48|9|49|3|10|4|26|23 39 58 39 39 39 39 39 39 39 39 39 58 39 39 23|0 13 13 0 13 0 34 27 22 14 0 0 13 13 0 0|24,2|0|0|100|
|645|tavern_wallTop_wall_0|C_05_taverne.png @ 48,0|28|28|8|46|3|6|5|16|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 26 30 30 26 26 30 26 26 30 26 26 30 30 39 0|16,7|0|0|100|
|646|tavern_wallTop_wall_3|C_05_taverne.png @ 96,0|30|30|9|74|4|7|7|18|39 23 23 11 63 63 85 85 85 39 23 23 39 39 13 0|39 23 26 30 26 11 11 13 23 23 23 23 11 0 0 0|26,9|0|0|100|
|647|tavern_wallFace_wall_window_0|C_05_taverne.png @ 128,0|2|2|13|32|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 30 16 16 16 16 16 16 16 16 16 16 16 30 0 0|16,6|0|0|94,92|
|648|tavern_wallFace_wall_2|C_05_taverne.png @ 80,0|5|5|12|35|3|3|3|2|58 23 23 11 63 63 63 63 63 23 23 39 36 39 13 11|49 30 45 26 45 45 30 30 26 30 26 30 30 39 39 0|25,0|0|0|97,66|
|649|tavern_wallFace_wall_1|C_05_taverne.png @ 64,0|5|5|15|20|3|2|2|1|36 13 23 23 13 27 27 27 27 23 13 13 13 13 13 13|23 26 30 30 30 45 26 26 30 26 26 45 23 27 39 0|22,0|0|0|98,05|
|650|tavern_wallFace_wall_window_3|C_05_taverne.png @ 176,0|2|2|13|50|3|1|1|0|30 23 13 0 39 39 39 39 39 39 39 39 39 30 0 16|0 39 16 30 30 0 0 0 0 15 11 23 23 23 0 15|18,2|0|0|91,02|
|651|tavern_wallFace_wall_4|C_05_taverne.png @ 112,0|2|2|9|38|3|1|1|0|0 0 0 15 0 21 21 21 0 13 0 0 0 8 0 9|30 26 26 39 30 26 30 39 26 0 0 13 39 39 30 26|22,6|0|0|94,53|
|652|tavern_wallFace_wall_window_1|C_05_taverne.png @ 144,0|2|2|13|49|3|1|1|0|0 0 15 14 21 0 21 0 0 0 0 15 16 16 0 0|16 16 16 16 16 16 30 16 16 16 16 30 0 0 0 16|22,9|0|0|96,88|
|653|tavern_floor_floor_2|C_05_taverne.png @ 16,0|41|41|7|26|3|6|3|25|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,5|0|0|100|
|654|tavern_floor_floor_3|C_05_taverne.png @ 32,0|43|43|9|43|2|8|4|24|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,4|0|0|100|
|655|tavern_floor_floor_1|C_05_taverne.png @ 0,0|49|49|6|178|4|8|4|35|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|1,8|0|0|100|
|656|theater_wallTop_backstage_0|C_09_theater.png @ 320,16|106|106|6|103|3|106|36|105|11 39 23 39 39 39 39 39 39 39 39 23 39 23 39 0|11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 0|21,7|0|0|gleich|
|657|theater_wallFace_backstage_2|C_09_theater.png @ 352,16|21|21|6|112|3|4|4|7|11 39 23 39 39 39 39 23 39 39 39 11 39 36 39 0|11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 0|26,2|0|0|gleich|
|658|theater_wallFace_backstage_1|C_09_theater.png @ 336,16|18|18|6|113|4|3|3|2|11 39 23 39 39 23 23 39 39 39 39 23 39 23 39 0|11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 0|26,3|0|0|gleich|
|659|theater_wallFace_backstage_0|C_09_theater.png @ 320,16|18|18|6|103|3|2|2|5|11 39 23 39 39 39 39 39 39 39 39 23 39 23 39 0|11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 0|26,7|0|0|gleich|
|660|theater_wallFace_backstage_3|C_09_theater.png @ 368,16|15|15|12|98|3|2|2|4|23 39 39 39 39 39 39 23 39 39 39 23 39 39 39 0|23 23 11 11 11 11 11 11 11 11 11 11 11 11 11 0|27,5|0|0|gleich|
|661|theater_floor_floor_3|C_09_theater.png @ 48,0|95|95|5|173|3|5|4|34|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,6|0|0|100|
|662|theater_floor_floor_2|C_09_theater.png @ 32,0|94|94|5|169|3|10|7|32|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,1|0|0|100|
|663|theater_floor_floor_1|C_09_theater.png @ 16,0|88|88|5|140|4|5|4|26|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,2|0|0|100|
|664|theater_floor_floor_0|C_09_theater.png @ 0,0|102|102|5|142|4|6|4|45|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,2|0|0|100|
|665|theater_floor_floor_4|C_09_theater.png @ 64,0|89|89|5|150|4|5|3|30|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,6|0|0|100|
|666|theater_seat_seat_0|C_09_theater.png @ 192,0|25|25|9|40|4|3|3|8|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 56 56 0 56 41 41 56 56 41 72 0 0 0|2,2|0|0|gleich|
|667|theater_seat_seat_2|C_09_theater.png @ 224,0|19|19|8|41|5|3|3|4|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 72 33 0 56 41 41 41 41 0 41 72 0 0 0|2,7|0|0|gleich|
|668|theater_seat_seat_1|C_09_theater.png @ 208,0|16|16|10|49|6|4|4|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 72 33 33 23 15 11 15 15 33 33 56 0 0|5,6|0|0|gleich|
|669|m_traumkeller_wallDark_45|M_traumkeller_tiles.png @ 80,80|20|20|4|199|8|5|4|10|31 31 31 31 13 13 13 13 13 31 31 0 0 0 0 0|31 31 31 31 13 13 13 13 0 0 0 0 0 0 0 0|17,0|0|0|100|
|670|m_traumkeller_wallTop_10|M_traumkeller_tiles.png @ 32,16|10|10|16|25|2|4|4|4|45 69 15 0 15 0 22 18 19 0 0 0 0 15 0 9|15 72 57 54 51 69 36 51 44 65 84 72 84 72 51 64|17,4|0|0|100|
|671|m_traumkeller_wallTop_8|M_traumkeller_tiles.png @ 0,16|8|8|15|9|2|3|3|3|58 84 23 0 0 19 19 10 36 23 15 13 15 13 13 0|0 57 72 84 32 85 58 71 51 36 36 55 15 63 36 58|19,0|0|0|100|
|672|m_traumkeller_wallDark_47|M_traumkeller_tiles.png @ 112,80|9|9|1|256|16|3|3|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|14,4|0|0|100|
|673|m_traumkeller_wallFace_19|M_traumkeller_tiles.png @ 48,32|5|5|12|24|2|2|2|1|0 0 19 23 23 20 25 0 18 20 19 26 18 19 0 19|19 10 19 19 11 16 11 21 25 26 0 0 36 18 0 0|16,9|0|0|100|
|674|m_traumkeller_wallFace_18|M_traumkeller_tiles.png @ 32,32|3|3|11|26|3|2|2|1|19 19 0 22 0 18 0 18 0 18 18 18 22 18 18 0|19 19 18 22 11 19 15 21 25 21 13 9 19 19 8 0|15,7|0|0|100|
|675|m_traumkeller_wallFace_21|M_traumkeller_tiles.png @ 80,32|3|3|12|12|2|2|2|1|18 18 0 18 19 12 0 0 0 14 0 15 0 0 27 18|18 18 18 18 8 16 11 0 8 14 19 9 10 15 27 18|17,5|0|0|100|
|676|m_traumkeller_wallFace_17|M_traumkeller_tiles.png @ 16,32|1|1|12|11|2|1|1|0|10 10 0 18 10 12 9 15 11 9 13 15 18 18 18 10|0 10 0 31 0 40 18 36 10 8 25 15 10 36 19 0|16,3|0|0|100|
|677|m_traumkeller_wallFace_16|M_traumkeller_tiles.png @ 0,32|2|2|12|17|2|1|1|0|19 19 0 0 11 0 9 11 13 15 11 15 0 0 0 0|19 19 18 27 0 18 18 18 22 19 0 0 18 0 18 0|13,4|0|0|100|
|678|m_traumkeller_wallFace_20|M_traumkeller_tiles.png @ 64,32|4|4|12|14|3|2|2|1|0 0 0 0 0 0 0 0 19 0 13 0 18 18 18 0|0 19 18 18 25 19 19 8 25 11 0 0 23 19 0 0|16,2|0|0|100|
|679|m_traumkeller_wallDark_46|M_traumkeller_tiles.png @ 96,80|15|15|5|228|13|4|4|6|13 13 13 13 0 13 31 0 0 0 0 0 0 0 0 0|13 13 13 13 13 13 31 13 0 0 0 0 0 0 0 0|17,0|0|0|100|
|680|m_traumkeller_floor_31|M_traumkeller_tiles.png @ 112,48|15|15|11|24|3|2|2|2|0 10 10 10 19 36 36 49 22 22 19 19 19 19 0 0|0 19 19 0 22 22 18 18 32 18 19 0 0 0 0 0|17,6|0|0|100|
|681|m_traumkeller_floor_22|M_traumkeller_tiles.png @ 96,32|17|17|8|14|3|3|2|3|0 0 19 0 18 25 24 0 19 21 8 21 25 19 19 19|0 10 20 31 32 0 10 23 19 0 8 19 19 10 22 19|16,2|0|0|100|
|682|m_traumkeller_threads_4|M_traumkeller_tiles.png @ 64,0|3|3|11|37|2|1|1|0|19 19 19 0 19 27 23 19 19 0 36 18 22 18 18 22|0 0 23 22 40 18 19 19 19 68 18 36 22 0 27 18|19,7|0|0|gleich|
|683|m_traumkeller_threads_7|M_traumkeller_tiles.png @ 112,0|6|6|12|48|3|1|1|0|19 19 0 18 18 0 35 22 0 18 22 36 27 18 18 19|0 0 19 18 0 18 36 22 22 25 40 114 44 19 27 0|22,8|0|0|gleich|
|684|m_traumkeller_floor_0|M_traumkeller_tiles.png @ 0,0|20|20|8|25|2|6|4|7|19 19 0 18 18 19 22 18 8 18 23 22 18 18 0 18|19 10 0 19 18 0 22 18 25 18 22 22 32 36 27 18|17,4|0|0|100|
|685|m_traumkeller_floor_23|M_traumkeller_tiles.png @ 112,32|14|14|11|19|2|2|2|1|0 0 21 18 26 31 31 0 0 8 8 8 0 18 22 22|22 10 15 15 10 8 22 0 18 8 18 0 19 19 10 0|17,6|0|0|100|
|686|m_traumkeller_floor_30|M_traumkeller_tiles.png @ 96,48|17|17|9|69|3|5|3|5|10 19 0 19 0 0 18 18 19 18 0 19 19 0 10 19|19 10 22 22 19 10 19 32 25 25 0 18 18 19 19 10|16,4|0|0|100|
|687|m_traumkeller_floor_3|M_traumkeller_tiles.png @ 48,0|26|26|10|37|3|4|4|8|19 13 13 13 23 19 19 18 15 18 15 0 19 0 0 0|0 0 0 0 19 0 15 19 18 10 0 23 0 0 10 19|16,1|0|0|100|
|688|m_traumkeller_floor_1|M_traumkeller_tiles.png @ 16,0|21|21|11|14|2|4|4|6|19 18 22 22 0 0 19 19 19 18 0 22 0 18 19 0|10 31 18 36 22 36 36 63 36 31 23 23 36 19 49 19|19,4|0|0|100|
|689|m_traumkeller_floor_2|M_traumkeller_tiles.png @ 32,0|22|22|10|21|2|3|3|4|18 18 0 36 22 23 27 18 36 0 18 22 19 22 0 0|18 18 18 18 18 18 18 19 49 22 18 24 25 18 0 36|18,4|0|0|100|
|690|m_traumkeller_threads_35|M_traumkeller_tiles.png @ 48,64|7|7|12|18|2|1|1|0|19 19 19 0 18 18 18 23 0 0 40 152 44 58 0 18|0 0 0 0 22 22 35 22 22 40 18 18 0 0 19 23|23,1|0|0|gleich|
|691|m_traumkeller_dais_25|M_traumkeller_tiles.png @ 16,48|2|2|11|11|2|1|1|0|0 13 26 22 19 10 31 18 0 10 19 10 36 8 19 18|18 0 23 23 26 31 13 21 8 0 19 31 27 0 19 0|18,1|0|0|gleich|
|692|m_traumkeller_dais_28|M_traumkeller_tiles.png @ 64,48|2|2|8|43|3|2|2|1|0 0 0 0 19 0 8 8 19 19 20 18 27 27 19 0|19 19 19 19 0 19 19 0 19 8 25 31 8 36 19 19|15,1|0|0|gleich|
|693|m_traumkeller_dais_24|M_traumkeller_tiles.png @ 0,48|1|1|12|22|2|1|1|0|10 49 13 36 27 40 31 63 36 19 18 18 18 8 0 19|0 0 36 19 18 18 18 36 40 0 18 19 19 19 19 19|21,1|0|0|gleich|
|694|m_traumkeller_threads_5|M_traumkeller_tiles.png @ 80,0|8|8|11|61|3|1|1|0|19 0 0 18 18 15 18 18 18 18 19 22 18 0 0 18|18 18 19 19 19 18 36 19 25 0 22 44 22 10 18 0|16,8|0|0|gleich|
|695|m_traumkeller_threads_6|M_traumkeller_tiles.png @ 96,0|6|6|13|35|2|1|1|0|19 19 0 18 22 0 51 18 18 0 36 0 32 0 18 22|0 0 22 44 78 35 0 22 19 114 18 18 18 19 18 18|22,4|0|0|gleich|
|696|m_traumkeller_dais_26|M_traumkeller_tiles.png @ 32,48|1|1|12|51|3|1|1|0|10 10 23 19 22 26 22 31 15 13 8 34 12 16 13 11|0 0 19 0 18 8 26 27 18 51 26 26 18 36 26 15|20,4|0|0|gleich|
|697|m_traumkeller_dais_29|M_traumkeller_tiles.png @ 80,48|1|1|10|9|2|1|1|0|10 10 0 19 19 18 25 0 18 8 18 10 19 23 10 0|0 0 19 19 8 0 18 18 32 18 18 19 0 15 10 10|15,1|0|0|gleich|
|698|m_traumkeller_dais_27|M_traumkeller_tiles.png @ 48,48|1|1|11|14|2|1|1|0|0 0 18 10 19 18 19 19 23 20 18 15 15 31 19 0|15 22 11 10 0 0 19 22 19 26 10 0 19 20 15 15|18,0|0|0|gleich|
|699|m_traumkeller_threads_39|M_traumkeller_tiles.png @ 112,64|2|2|12|29|2|1|1|0|19 19 23 13 13 0 0 15 19 18 44 118 44 58 19 0|19 18 0 18 18 35 35 35 22 27 18 22 0 0 19 10|19,6|0|0|gleich|
|700|m_traumkeller_threads_37|M_traumkeller_tiles.png @ 80,64|2|2|13|36|2|1|1|0|18 19 15 0 0 19 19 19 0 0 18 22 44 48 0 19|18 19 19 60 22 18 18 19 0 25 10 19 27 0 19 10|17,7|0|0|gleich|
|701|uhrturm_wallTop_wall_13|C_09_uhrturm.png @ 16,16|18|18|11|18|2|3|3|4|16 13 0 15 19 23 12 15 31 8 19 8 25 22 0 0|57 57 36 0 22 8 0 19 27 51 57 57 57 57 57 69|32,2|0|0|100|
|702|uhrturm_wallTop_wall_12|C_09_uhrturm.png @ 0,16|22|22|16|13|2|3|3|5|0 15 0 0 19 0 36 15 0 20 20 19 20 20 57 15|51 36 57 57 57 72 40 36 36 51 36 57 36 36 36 36|32,3|0|0|100|
|703|uhrturm_wallTop_wall_14|C_09_uhrturm.png @ 32,16|20|20|13|18|2|3|3|5|21 0 0 15 113 25 13 22 34 39 39 39 39 36 63 27|85 27 57 72 57 36 36 57 36 36 36 51 0 8 13 36|31,1|0|0|100|
|704|uhrturm_wallTop_wall_15|C_09_uhrturm.png @ 48,16|14|14|14|16|2|1|1|0|27 13 13 15 0 25 8 8 0 0 0 19 0 19 0 0|31 57 57 57 45 27 19 27 37 36 31 57 57 57 36 57|26,1|0|0|100|
|705|uhrturm_wallFace_wall_3|C_09_uhrturm.png @ 240,0|11|11|10|25|3|2|2|1|27 16 0 14 18 0 13 31 8 8 8 0 8 0 27 20|36 0 0 8 23 14 19 19 19 19 19 15 15 15 0 8|21,5|0|0|98,05|
|706|uhrturm_wallFace_wall_1|C_09_uhrturm.png @ 208,0|10|10|10|35|3|3|3|2|0 0 0 0 8 8 19 0 0 8 0 0 0 25 21 0|31 20 20 36 36 20 36 31 23 0 22 20 31 36 36 31|19,8|0|0|98,44|
|707|uhrturm_wallFace_wall_0|C_09_uhrturm.png @ 192,0|10|10|11|17|3|2|2|2|58 58 0 0 19 19 19 20 8 8 0 0 8 19 58 14|13 19 19 31 20 31 22 20 31 36 20 36 20 0 19 34|19,4|0|0|98,05|
|708|uhrturm_wallFace_wall_5|C_09_uhrturm.png @ 272,0|9|9|18|15|2|2|2|1|23 39 13 58 36 0 27 36 63 39 26 36 36 27 72 27|15 15 19 19 19 19 0 19 20 19 19 19 19 19 0 0|21,5|0|0|97,27|
|709|uhrturm_wallFace_wall_2|C_09_uhrturm.png @ 224,0|8|8|9|22|2|3|3|2|19 8 13 0 22 20 0 8 0 8 19 8 0 25 0 0|20 31 36 36 31 13 20 31 36 31 20 36 20 36 20 31|19,0|0|0|98,44|
|710|uhrturm_floor_floor_7|C_09_uhrturm.png @ 112,0|29|29|9|31|4|4|3|6|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,0|0|0|100|
|711|uhrturm_floor_floor_4|C_09_uhrturm.png @ 64,0|31|31|9|25|3|3|2|6|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,8|0|0|100|
|712|uhrturm_floor_floor_3|C_09_uhrturm.png @ 48,0|38|38|9|11|2|4|4|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|4,1|0|0|100|
|713|uhrturm_floor_floor_2|C_09_uhrturm.png @ 32,0|41|41|9|26|2|4|4|11|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,7|0|0|100|
|714|uhrturm_floor_floor_0|C_09_uhrturm.png @ 0,0|36|36|8|48|4|5|2|10|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|4,2|0|0|100|
|715|uhrturm_floor_floor_5|C_09_uhrturm.png @ 80,0|25|25|10|11|2|2|2|3|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,5|0|0|100|
|716|uhrturm_floor_floor_1|C_09_uhrturm.png @ 16,0|33|33|9|25|3|3|2|10|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|4,6|0|0|100|
|717|uhrturm_floor_floor_6|C_09_uhrturm.png @ 96,0|26|26|9|17|2|5|3|6|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|4,5|0|0|100|
|718|m_waisenhaus_wallTop_28|M_waisenhaus_tiles.png @ 64,48|15|15|8|108|5|2|2|2|0 15 27 16 37 37 0 0 0 37 20 37 0 0 0 0|0 13 13 13 13 13 13 13 13 13 13 13 13 13 13 0|52,2|0|0|100|
|719|m_waisenhaus_wallTop_26|M_waisenhaus_tiles.png @ 32,48|17|17|7|137|7|2|2|3|13 0 0 8 13 0 0 0 0 0 0 0 37 20 37 18|90 110 110 110 110 110 110 110 110 73 73 110 60 61 61 60|52,3|0|0|100|
|720|m_waisenhaus_wallTop_27|M_waisenhaus_tiles.png @ 48,48|29|29|10|92|5|4|4|10|13 0 0 0 0 15 97 97 97 94 124 133 70 37 37 0|97 97 110 97 97 97 110 110 110 97 97 60 97 97 97 110|55,7|0|0|100|
|721|m_waisenhaus_wallTop_24|M_waisenhaus_tiles.png @ 0,48|18|18|6|144|9|2|2|3|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|110 110 110 110 110 110 110 110 110 110 110 110 110 110 110 110|51,8|0|0|100|
|722|m_waisenhaus_window_29|M_waisenhaus_tiles.png @ 80,48|6|6|15|43|4|2|2|1|0 15 27 0 20 0 0 0 0 0 0 20 0 0 0 0|8 0 0 0 0 0 13 13 0 0 0 13 13 13 0 8|62,3|0|0|gleich|
|723|m_waisenhaus_wallTop_25|M_waisenhaus_tiles.png @ 16,48|17|17|9|105|9|2|2|5|16 13 0 16 13 16 77 97 97 94 110 124 37 0 0 0|94 97 97 97 27 73 110 110 110 110 110 110 110 110 110 110|55,6|0|0|100|
|724|m_waisenhaus_wallFace_41|M_waisenhaus_tiles.png @ 16,80|6|6|9|60|5|2|2|1|0 37 37 0 37 37 37 60 60 13 13 13 13 40 0 61|73 73 94 33 16 16 48 28 28 48 37 48 16 18 37 16|30,4|0|0|100|
|725|m_waisenhaus_wallFace_34|M_waisenhaus_tiles.png @ 32,64|5|5|8|102|6|3|3|2|0 0 0 0 0 0 37 20 0 0 0 0 0 0 0 0|48 48 48 16 48 28 48 48 28 16 48 16 28 16 16 48|16,7|0|0|100|
|726|m_waisenhaus_wallFace_32|M_waisenhaus_tiles.png @ 0,64|4|4|6|136|8|1|1|0|0 0 0 0 0 0 20 20 20 18 0 0 0 0 0 0|97 97 77 77 77 60 97 97 97 60 97 97 60 60 97 97|29,4|0|0|100|
|727|m_waisenhaus_wallFace_42|M_waisenhaus_tiles.png @ 32,80|7|7|8|89|5|2|2|2|0 0 0 0 0 0 18 0 13 0 0 0 0 0 0 16|48 48 16 28 16 16 28 48 37 48 28 16 28 16 28 37|28,7|0|0|100|
|728|m_waisenhaus_wallFace_33|M_waisenhaus_tiles.png @ 16,64|2|2|8|65|5|1|1|0|0 18 0 37 37 37 37 0 60 73 0 13 13 13 13 61|73 73 60 33 48 48 48 48 48 48 28 28 48 28 28 16|24,4|0|0|100|
|729|m_waisenhaus_wallFace_35|M_waisenhaus_tiles.png @ 48,64|4|4|10|68|5|1|1|0|37 37 37 37 37 37 37 18 60 73 0 13 13 13 13 61|48 48 16 48 28 48 28 37 48 48 33 40 72 60 110 73|23,7|0|0|100|
|730|m_waisenhaus_wallFace_40|M_waisenhaus_tiles.png @ 0,80|1|1|8|108|6|1|1|0|37 37 0 0 0 0 0 18 9 0 0 0 0 0 0 0|57 57 94 94 94 94 94 94 57 57 94 74 57 74 94 94|16,1|0|0|100|
|731|m_waisenhaus_floor_3|M_waisenhaus_tiles.png @ 48,0|40|40|6|87|4|8|4|19|0 0 0 0 0 0 0 21 0 0 0 0 0 0 0 0|0 0 33 21 0 0 0 0 0 0 0 21 21 0 0 0|10,5|0|0|100|
|732|m_waisenhaus_floor_2|M_waisenhaus_tiles.png @ 32,0|42|42|6|142|3|5|3|21|0 21 0 12 0 0 0 16 0 0 0 0 0 0 0 0|0 0 0 21 0 0 21 0 0 0 0 0 21 0 0 0|9,3|0|0|100|
|733|m_waisenhaus_floor_1|M_waisenhaus_tiles.png @ 16,0|54|54|4|161|7|9|4|28|0 21 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 27 16 16 16 0 0 27 16 0 0 0 0 0 0|10,5|0|0|100|
|734|m_waisenhaus_floor_0|M_waisenhaus_tiles.png @ 0,0|58|58|4|159|5|13|5|37|0 0 16 0 0 0 0 0 16 16 0 0 0 16 0 16|16 0 0 0 16 16 0 0 0 0 0 0 0 0 0 0|11,4|0|0|100|
|735|m_waisenhaus_dorm_10|M_waisenhaus_tiles.png @ 32,16|34|34|3|150|4|4|3|11|0 0 0 0 0 0 0 19 0 0 0 0 0 0 0 0|0 0 0 19 19 19 19 19 0 0 0 19 19 0 0 0|7,8|0|0|100|
|736|m_waisenhaus_dorm_9|M_waisenhaus_tiles.png @ 16,16|41|41|3|81|4|4|3|16|0 0 0 0 19 0 19 0 19 19 19 19 19 19 19 0|0 0 0 19 0 0 0 19 19 19 0 0 0 0 0 0|9,5|0|0|100|
|737|m_waisenhaus_dorm_11|M_waisenhaus_tiles.png @ 48,16|46|46|4|61|4|6|3|20|19 19 19 0 0 0 0 19 19 19 19 0 0 0 0 0|0 0 0 19 27 27 27 0 0 0 0 19 0 0 0 19|9,3|0|0|100|
|738|m_waisenhaus_dorm_8|M_waisenhaus_tiles.png @ 0,16|41|41|2|94|4|8|6|20|19 19 19 0 0 0 0 0 0 0 0 19 19 19 19 0|19 0 0 19 0 0 0 19 0 0 0 0 19 0 0 0|8,7|0|0|100|
|739|m_waisenhaus_under_9|M_waisenhaus_tiles.png @ 16,16|32|32|3|81|4|4|2|32|0 0 0 0 19 0 19 0 19 19 19 19 19 19 19 0|0 0 0 19 0 0 0 19 19 19 0 0 0 0 0 0|7,0|0|0|100|
|740|b_auktion_wallTop_3|13_02_auction_tiles.png @ 48,0|46|46|10|23|3|46|16|45|14 0 0 0 0 0 0 0 0 0 0 0 0 0 0 14|0 41 41 41 41 41 41 41 41 41 41 37 41 41 41 0|21,3|0|0|100|
|741|b_auktion_wallFace_6|13_02_auction_tiles.png @ 96,0|1|1|12|19|2|1|1|0|102 70 50 75 57 98 70 74 70 74 98 70 33 75 50 61|0 41 70 70 41 41 41 41 41 41 41 70 41 41 41 41|29,1|0|0|99,22|
|742|b_auktion_wallFace_5|13_02_auction_tiles.png @ 80,0|5|5|13|20|2|3|3|2|0 0 17 0 0 17 10 0 0 0 0 10 17 0 17 0|0 28 32 52 41 41 41 41 41 70 41 41 41 70 41 0|19,8|0|0|98,44|
|743|b_auktion_wallFace_4|13_02_auction_tiles.png @ 64,0|4|4|11|30|1|2|2|1|0 0 0 0 0 0 0 0 0 0 0 0 17 0 0 0|0 41 41 70 41 41 70 70 41 41 41 41 41 41 41 0|20,1|0|0|95,7|
|744|b_auktion_wallFace_7|13_02_auction_tiles.png @ 112,0|4|4|13|12|2|2|2|1|70 102 70 50 46 33 33 33 46 46 46 33 33 33 33 33|0 70 41 41 52 70 70 41 52 41 70 41 18 48 22 37|24,8|0|0|98,05|
|745|b_auktion_floor_0|13_02_auction_tiles.png @ 0,0|32|32|7|16|2|12|5|26|79 79 61 61 61 61 50 79 75 79 50 75 75 75 50 75|6 29 0 14 26 18 0 0 29 18 11 29 0 0 0 0|33,1|0|0|100|
|746|b_auktion_floor_2|13_02_auction_tiles.png @ 32,0|32|32|5|23|3|10|4|19|0 0 11 11 11 11 11 11 0 0 0 11 11 11 11 0|0 0 7 11 0 0 0 11 0 0 0 0 0 0 0 0|15,9|0|0|100|
|747|b_auktion_floor_1|13_02_auction_tiles.png @ 16,0|18|18|5|32|2|3|2|7|11 9 11 26 14 14 14 20 9 14 14 11 9 9 0 11|0 20 20 0 11 14 11 0 20 18 29 7 20 9 20 0|16,7|0|0|100|
|748|b_sanatorium_wallTop_9|13_03_sanatorium_tiles.png @ 16,16|10|10|11|100|6|3|3|3|57 70 57 98 124 170 191 191 191 191 170 170 170 70 70 70|13 16 18 0 16 16 16 16 16 0 0 16 10 16 0 0|85,0|0|0|100|
|749|b_sanatorium_wallTop_8|13_03_sanatorium_tiles.png @ 0,16|17|17|8|110|6|3|3|6|67 70 57 131 170 191 191 191 191 191 170 170 163 70 70 70|16 16 16 16 13 16 0 0 16 0 10 16 16 16 16 0|58,1|0|0|100|
|750|b_sanatorium_wallTop_10|13_03_sanatorium_tiles.png @ 32,16|16|16|9|101|6|2|2|4|67 70 57 131 170 191 191 191 191 191 191 170 163 74 70 70|16 16 10 16 16 0 16 0 16 16 13 0 16 16 16 0|68,6|0|0|100|
|751|b_sanatorium_wallTop_11|13_03_sanatorium_tiles.png @ 48,16|16|16|9|96|5|2|2|2|67 70 57 131 191 191 191 191 191 191 191 191 163 70 70 70|16 16 10 16 10 16 0 16 16 0 13 13 16 16 16 0|72,0|0|0|100|
|752|b_sanatorium_wallFace_10|13_03_sanatorium_tiles.png @ 32,16|1|1|9|101|6|1|1|0|67 70 57 131 170 191 191 191 191 191 191 170 163 74 70 70|16 16 10 16 16 0 16 0 16 16 13 0 16 16 16 0|74,1|0|0|100|
|753|b_sanatorium_wallFace_9|13_03_sanatorium_tiles.png @ 16,16|6|6|11|100|6|3|3|2|57 70 57 98 124 170 191 191 191 191 170 170 170 70 70 70|13 16 18 0 16 16 16 16 16 0 0 16 10 16 0 0|71,5|0|0|100|
|754|b_sanatorium_wallFace_8|13_03_sanatorium_tiles.png @ 0,16|5|5|8|110|6|2|2|1|67 70 57 131 170 191 191 191 191 191 170 170 163 70 70 70|16 16 16 16 13 16 0 0 16 0 10 16 16 16 16 0|87,4|0|0|100|
|755|b_sanatorium_wallFace_11|13_03_sanatorium_tiles.png @ 48,16|4|4|9|96|5|2|2|1|67 70 57 131 191 191 191 191 191 191 191 191 163 70 70 70|16 16 10 16 10 16 0 16 16 0 13 13 16 16 16 0|88,1|0|0|100|
|756|b_sanatorium_floor_4|13_03_sanatorium_tiles.png @ 64,0|25|25|8|82|6|3|2|9|22 0 8 8 0 0 0 0 0 23 23 16 0 0 22 0|98 131 163 131 131 163 163 131 131 131 131 124 131 124 107 87|80,0|0|0|100|
|757|b_sanatorium_floor_1|13_03_sanatorium_tiles.png @ 16,0|32|32|10|71|6|10|4|18|98 101 101 124 124 131 131 101 131 131 131 131 131 131 107 0|98 98 124 124 124 124 131 131 163 163 131 131 163 163 131 0|85,3|0|0|100|
|758|b_sanatorium_floor_5|13_03_sanatorium_tiles.png @ 80,0|24|24|6|72|6|5|3|8|101 124 124 131 131 163 131 101 131 163 131 124 98 98 98 0|0 98 107 124 124 131 131 131 131 131 163 163 163 131 131 101|92,0|0|0|100|
|759|b_sanatorium_floor_6|13_03_sanatorium_tiles.png @ 96,0|33|33|10|83|4|8|4|19|101 131 131 131 163 163 163 101 163 163 163 163 163 131 124 0|0 107 131 163 132 163 163 163 131 163 163 131 131 131 124 101|98,7|0|0|100|
|760|d_wohnung_wallTop_48|D_08_wohnung_tiles.png @ 0,96|19|19|6|68|4|3|3|7|27 0 13 0 16 0 0 0 16 0 16 16 0 0 0 0|61 34 61 34 34 61 34 34 34 34 61 34 34 61 61 34|23,7|0|0|100|
|761|d_wohnung_wallTop_49|D_08_wohnung_tiles.png @ 16,96|21|21|6|37|3|4|4|9|0 0 13 0 0 16 16 0 0 16 16 0 16 16 0 0|34 61 61 34 61 34 61 34 34 34 61 61 34 34 34 34|28,4|0|0|100|
|762|d_wohnung_wallTop_50|D_08_wohnung_tiles.png @ 32,96|12|12|7|37|4|3|3|5|0 15 0 0 16 0 0 0 0 0 0 0 16 0 0 0|61 61 61 61 61 61 61 61 61 61 61 61 34 34 61 61|25,7|0|0|100|
|763|d_wohnung_wallFace_24|D_08_wohnung_tiles.png @ 0,48|1|1|7|30|2|1|1|0|0 12 21 0 12 0 12 0 0 0 0 39 27 24 19 0|16 40 16 16 16 40 40 16 40 40 40 40 34 16 16 16|23,9|0|0|100|
|764|d_wohnung_wallFace_17|D_08_wohnung_tiles.png @ 16,32|5|5|8|19|2|3|3|2|24 21 21 21 0 0 0 0 0 0 0 33 0 19 13 0|40 40 16 16 73 73 73 13 34 16 61 27 34 34 16 16|23,7|0|0|100|
|765|d_wohnung_wallFace_16|D_08_wohnung_tiles.png @ 0,32|3|3|7|19|2|1|1|0|19 27 21 21 19 0 24 0 0 0 0 0 33 12 0 0|16 61 40 16 16 40 40 40 40 40 61 40 34 16 16 34|21,1|0|0|100|
|766|d_wohnung_wallFace_18|D_08_wohnung_tiles.png @ 32,32|2|2|10|16|2|1|1|0|18 0 0 15 0 0 0 0 0 21 0 0 21 12 8 0|73 57 73 73 73 73 73 73 90 90 90 90 73 73 73 90|38,1|0|0|100|
|767|d_wohnung_wallFace_25|D_08_wohnung_tiles.png @ 16,48|2|2|9|29|2|1|1|0|22 0 21 0 0 21 0 0 0 0 0 0 21 27 0 0|34 34 16 73 61 61 61 0 0 16 40 40 34 16 16 13|21,9|0|0|100|
|768|d_wohnung_wallFace_26|D_08_wohnung_tiles.png @ 32,48|1|1|11|26|3|1|1|0|20 0 0 14 12 0 0 0 21 0 0 0 0 0 0 0|90 90 110 90 110 110 110 110 110 110 90 97 110 90 110 110|47,0|0|0|100|
|769|d_wohnung_floor_1|D_08_wohnung_tiles.png @ 16,0|44|44|6|103|5|18|6|38|0 19 9 0 0 0 0 0 0 0 0 0 26 0 0 0|0 19 0 0 0 0 0 0 0 0 34 19 0 30 19 0|8,4|0|0|100|
|770|d_wohnung_floor_0|D_08_wohnung_tiles.png @ 0,0|47|47|6|105|4|23|7|47|0 0 14 0 0 0 15 0 0 0 0 19 0 0 0 16|0 0 19 0 0 0 19 19 0 0 0 0 0 19 19 16|7,6|0|0|100|
|771|o_waage_wallTop_21|O_waage_tiles.png @ 80,32|18|18|11|15|2|5|4|6|31 19 0 13 0 13 13 15 15 15 0 0 14 13 0 13|22 19 23 15 8 61 85 57 57 19 72 77 13 23 15 15|21,3|0|0|100|
|772|o_waage_wallTop_20|O_waage_tiles.png @ 64,32|22|22|12|10|2|3|3|7|28 20 15 0 57 36 15 15 34 45 0 16 0 23 13 0|49 15 15 13 27 19 13 15 15 13 23 0 0 12 93 77|21,8|0|0|100|
|773|o_waage_wallTop_17|O_waage_tiles.png @ 16,32|14|14|10|13|2|3|3|5|0 19 0 0 13 15 19 0 15 0 0 0 15 15 0 13|14 15 51 39 23 0 23 14 14 45 36 45 23 34 23 23|16,0|0|0|100|
|774|o_waage_wallFace_22|O_waage_tiles.png @ 96,32|6|6|13|21|2|3|3|3|0 15 55 27 0 15 14 15 19 19 0 0 0 13 19 23|23 19 8 0 15 0 19 19 0 0 50 27 8 8 0 0|14,6|0|0|100|
|775|o_waage_wallFace_23|O_waage_tiles.png @ 112,32|4|4|13|11|2|2|2|1|0 15 0 22 14 0 15 19 0 19 16 15 19 15 19 31|20 15 0 8 19 22 15 8 8 39 8 19 0 0 19 10|13,8|0|0|100|
|776|o_waage_wallFace_16|O_waage_tiles.png @ 0,32|3|3|10|10|2|2|2|1|19 19 0 8 0 0 0 26 8 0 0 0 0 0 0 0|23 15 23 0 15 15 13 23 23 27 23 23 13 15 15 15|16,6|0|0|100|
|777|o_waage_niche_19|O_waage_tiles.png @ 48,32|1|1|17|16|2|1|1|0|19 0 0 19 45 100 43 0 39 36 58 58 63 36 23 23|26 19 27 12 34 27 27 8 12 22 45 22 22 27 13 22|25,4|0|0|gleich|
|778|o_waage_grate_24|O_waage_tiles.png @ 0,48|2|2|18|11|2|1|1|0|15 19 20 31 16 15 51 19 31 12 27 20 22 19 8 13|14 19 0 23 36 19 16 8 31 20 26 20 13 0 8 19|19,0|0|0|gleich|
|779|o_waage_floor_3|O_waage_tiles.png @ 48,0|28|28|9|13|2|8|4|17|23 0 0 0 0 0 0 15 0 8 0 19 15 15 0 19|15 0 23 19 14 19 15 16 8 39 19 23 19 19 19 0|12,5|0|0|100|
|780|o_waage_floor_2|O_waage_tiles.png @ 32,0|24|24|11|35|3|5|3|6|23 0 0 0 0 0 0 15 0 8 0 19 15 15 0 19|15 0 23 19 14 19 15 16 8 39 19 23 19 19 19 0|12,5|0|0|100|
|781|o_waage_floor_1|O_waage_tiles.png @ 16,0|24|24|10|20|2|3|2|7|23 0 0 0 0 0 0 15 0 8 0 19 15 15 0 19|15 0 23 19 14 19 15 16 8 39 19 23 19 19 19 0|12,3|0|0|100|
|782|o_waage_floor_0|O_waage_tiles.png @ 0,0|35|35|9|15|2|14|5|27|23 0 0 0 0 0 0 15 0 8 0 19 15 15 0 19|15 0 23 19 14 19 15 16 8 39 19 23 19 19 19 0|12,6|0|0|100|
|783|o_waage_wet_7|O_waage_tiles.png @ 112,0|11|11|17|13|3|2|2|1|0 0 14 31 8 0 8 0 19 13 23 13 0 15 0 13|0 40 13 19 15 15 18 15 13 14 40 13 26 23 8 13|14,6|0|0|gleich|
|784|o_waage_wet_4|O_waage_tiles.png @ 64,0|6|6|14|15|2|1|1|0|15 0 0 8 15 19 31 0 15 0 15 19 15 23 0 8|19 23 20 0 19 19 19 23 19 19 19 23 0 15 45 26|15,2|0|0|gleich|
|785|o_kreide_wallTop_21|O_kreide_tiles.png @ 80,32|18|18|11|19|3|5|4|6|58 15 0 0 27 0 28 19 0 27 27 72 45 26 16 19|0 0 19 0 0 0 0 0 15 15 13 23 13 58 58 39|25,0|0|0|100|
|786|o_kreide_wallTop_17|O_kreide_tiles.png @ 16,32|22|22|10|62|2|3|3|7|27 26 0 40 46 19 19 46 19 46 19 19 16 0 74 19|0 0 0 0 0 0 0 0 0 0 0 0 0 15 46 46|24,9|0|0|100|
|787|o_kreide_wallTop_16|O_kreide_tiles.png @ 0,32|12|12|11|27|2|2|2|3|27 19 0 8 19 0 0 19 22 0 0 0 0 19 22 15|31 22 49 60 57 36 49 49 57 36 61 57 61 49 57 61|30,2|0|0|100|
|788|o_kreide_wallFace_20|O_kreide_tiles.png @ 64,32|7|7|16|11|2|3|3|4|19 16 34 31 39 57 21 27 72 72 72 0 23 0 0 19|19 0 16 27 46 61 23 39 27 11 23 13 23 15 19 19|25,6|0|0|94,53|
|789|o_kreide_wallFace_22|O_kreide_tiles.png @ 96,32|6|6|15|23|2|2|2|2|84 26 13 36 39 39 45 26 39 26 26 23 0 14 8 13|118 55 55 13 0 0 0 0 0 45 0 0 0 0 0 22|31,8|0|0|98,05|
|790|o_kreide_wallFace_18|O_kreide_tiles.png @ 32,32|3|3|17|17|2|2|2|1|19 19 9 15 15 0 31 31 45 27 45 105 74 58 13 22|22 0 0 0 0 22 0 0 0 0 34 27 46 46 8 19|29,2|0|0|98,05|
|791|o_kreide_shelf_26|O_kreide_tiles.png @ 32,48|6|6|12|18|2|3|3|4|26 16 14 39 13 26 0 23 85 13 0 71 8 45 19 0|0 0 22 0 0 8 13 0 23 26 8 13 36 14 14 26|20,9|0|0|gleich|
|792|o_kreide_shelf_28|O_kreide_tiles.png @ 64,48|4|4|18|29|3|2|2|2|28 58 26 58 23 39 39 39 39 39 39 39 36 39 0 0|74 74 0 77 77 22 46 90 116 90 100 58 74 46 102 46|32,9|0|0|gleich|
|793|o_kreide_floor_2|O_kreide_tiles.png @ 32,0|20|20|5|71|3|5|3|8|16 0 16 0 8 26 13 0 16 0 0 16 8 0 0 0|16 0 16 0 0 0 16 0 0 0 26 0 26 16 0 0|9,5|0|0|100|
|794|o_kreide_floor_3|O_kreide_tiles.png @ 48,0|31|31|6|15|2|7|3|18|16 0 16 0 8 26 13 0 16 0 0 16 8 0 0 0|16 0 16 0 0 0 16 0 0 0 26 0 26 16 0 0|9,5|0|0|100|
|795|o_kreide_floor_1|O_kreide_tiles.png @ 16,0|24|24|6|47|3|3|2|9|16 0 16 0 8 26 13 0 16 0 0 16 8 0 0 0|16 0 16 0 0 0 16 0 0 0 26 0 26 16 0 0|10,4|0|0|100|
|796|o_kreide_floor_0|O_kreide_tiles.png @ 0,0|33|33|5|25|2|13|5|23|16 0 16 0 8 26 13 0 16 0 0 16 8 0 0 0|16 0 16 0 0 0 16 0 0 0 26 0 26 16 0 0|9,5|0|0|100|
|797|o_kreide_chalk_8|O_kreide_tiles.png @ 0,16|1|1|12|39|3|1|1|0|16 14 0 8 14 0 0 13 57 0 8 0 0 0 0 8|0 0 8 0 0 8 57 13 0 8 26 8 8 0 8 13|12,7|0|0|gleich|
|798|o_kreide_chalk_7|O_kreide_tiles.png @ 112,0|2|2|13|25|3|1|1|0|0 0 49 0 16 0 0 57 16 0 0 13 0 16 0 0|0 16 13 13 0 0 13 40 16 66 13 0 0 0 0 0|14,1|0|0|gleich|
|799|o_kreide_chalk_15|O_kreide_tiles.png @ 112,16|3|3|11|11|2|2|2|1|8 8 8 26 0 8 0 14 16 0 8 129 16 24 13 13|0 16 0 0 16 14 27 13 0 0 57 74 8 8 0 16|16,2|0|0|gleich|
|800|o_kreide_chalk_11|O_kreide_tiles.png @ 48,16|1|1|12|33|3|1|1|0|0 16 0 0 16 0 16 105 0 16 73 16 16 0 0 0|0 16 0 34 0 13 13 0 16 0 16 57 16 16 16 0|11,6|0|0|gleich|
|801|o_kreide_chalk_5|O_kreide_tiles.png @ 80,0|1|1|14|75|3|1|1|0|8 8 16 19 8 18 0 13 13 0 0 0 0 26 13 0|16 0 16 8 19 16 8 34 0 13 16 8 0 13 16 13|15,5|0|0|gleich|
|802|o_kreide_chalk_9|O_kreide_tiles.png @ 16,16|1|1|11|24|2|1|1|0|0 0 13 0 0 23 102 16 8 61 16 16 0 57 0 13|0 16 8 24 0 0 0 0 0 0 22 0 16 0 34 13|12,0|0|0|gleich|
|803|o_kreide_chalk_12|O_kreide_tiles.png @ 64,16|1|1|10|59|3|1|1|0|16 8 0 26 26 8 8 14 0 0 0 110 16 0 0 0|0 16 13 16 16 13 8 0 13 34 0 0 8 16 16 16|22,8|0|0|gleich|
|804|o_russ_wallTop_17|O_russ_tiles.png @ 16,32|33|33|11|56|2|7|6|19|0 8 0 15 19 0 15 0 26 0 0 0 14 15 0 13|45 51 9 63 51 85 58 63 63 85 85 63 51 23 45 58|26,4|0|0|100|
|805|o_russ_wallTop_16|O_russ_tiles.png @ 0,32|23|23|12|21|2|5|5|9|0 23 0 0 14 0 0 0 15 15 15 15 15 15 0 13|39 36 11 58 58 85 63 58 58 58 58 63 58 39 45 26|28,0|0|0|100|
|806|o_russ_wallFace_21|O_russ_tiles.png @ 80,32|8|8|12|18|2|4|4|5|13 15 13 34 19 0 0 27 36 15 15 0 0 20 23 0|0 20 14 0 0 13 15 0 0 26 14 13 0 0 26 13|13,3|0|0|95,7|
|807|o_russ_wallFace_23|O_russ_tiles.png @ 112,32|7|7|12|51|3|2|2|2|8 0 0 13 13 0 0 15 0 13 0 13 0 0 0 0|23 26 26 34 45 45 22 45 34 45 45 45 45 45 26 26|20,2|0|0|98,05|
|808|o_russ_wallFace_20|O_russ_tiles.png @ 64,32|3|3|12|15|3|2|2|1|15 15 0 34 13 0 0 15 15 23 26 23 0 20 0 0|15 45 15 14 0 13 14 0 0 23 27 0 0 0 24 0|14,5|0|0|96,88|
|809|o_russ_floor_3|O_russ_tiles.png @ 48,0|37|37|6|132|4|8|4|22|0 13 13 0 36 15 15 13 13 15 13 0 15 13 13 13|13 0 0 13 0 0 15 13 15 27 15 13 0 13 13 0|11,7|0|0|100|
|810|o_russ_floor_2|O_russ_tiles.png @ 32,0|28|28|5|170|5|5|3|8|0 13 13 0 36 15 15 13 13 15 13 0 15 13 13 13|13 0 0 13 0 0 15 13 15 27 15 13 0 13 13 0|11,6|0|0|100|
|811|o_russ_floor_1|O_russ_tiles.png @ 16,0|35|35|4|153|4|3|3|15|0 13 13 0 36 15 15 13 13 15 13 0 15 13 13 13|13 0 0 13 0 0 15 13 15 27 15 13 0 13 13 0|12,6|0|0|100|
|812|o_russ_floor_0|O_russ_tiles.png @ 0,0|40|40|5|39|3|13|5|27|0 13 13 0 36 15 15 13 13 15 13 0 15 13 13 13|13 0 0 13 0 0 15 13 15 27 15 13 0 13 13 0|12,0|0|0|100|
|813|o_russ_ash_6|O_russ_tiles.png @ 96,0|4|4|7|104|3|1|1|0|0 15 0 0 0 15 0 0 0 19 0 19 15 19 0 0|0 0 0 19 0 19 0 0 0 0 0 0 15 0 15 0|16,1|0|0|100|
|814|s_lichtlose_wallTop_13|S_lichtlose_tiles.png @ 80,16|12|12|6|28|3|3|3|3|0 15 11 15 0 0 13 0 0 15 0 0 0 0 13 0|0 16 16 16 0 34 30 16 0 16 16 0 16 16 0 0|11,4|0|0|100|
|815|s_lichtlose_wallTop_12|S_lichtlose_tiles.png @ 64,16|14|14|6|48|3|3|3|4|0 0 0 0 0 0 16 16 0 27 0 0 0 0 16 0|0 16 0 0 0 15 13 0 16 16 8 0 16 16 16 0|9,1|0|0|100|
|816|s_lichtlose_wallTop_14|S_lichtlose_tiles.png @ 96,16|17|17|7|16|2|3|3|5|0 0 0 15 0 0 0 0 0 0 0 0 13 11 16 0|0 13 13 16 0 16 13 13 34 27 8 0 13 0 34 0|11,5|0|0|100|
|817|s_lichtlose_wallTop_15|S_lichtlose_tiles.png @ 112,16|13|13|9|27|2|2|2|1|0 0 0 15 0 0 16 13 0 49 13 0 0 0 13 0|0 0 13 16 0 16 0 0 40 16 0 15 13 0 0 0|10,5|0|0|100|
|818|s_lichtlose_wallFace_10|S_lichtlose_tiles.png @ 32,16|2|2|6|59|3|1|1|0|0 0 8 8 22 16 0 15 0 15 15 0 0 0 0 0|13 34 27 34 34 13 34 13 34 13 34 34 13 34 16 13|13,0|0|0|100|
|819|s_lichtlose_wallFace_9|S_lichtlose_tiles.png @ 16,16|6|6|6|35|3|3|3|2|0 0 12 12 24 0 0 0 0 0 0 15 0 27 0 0|40 16 16 34 34 16 49 30 24 40 16 55 40 34 16 40|14,5|0|0|100|
|820|s_lichtlose_wallFace_8|S_lichtlose_tiles.png @ 0,16|6|6|7|80|3|2|2|2|19 0 12 19 19 0 15 0 0 15 0 0 15 15 0 0|34 16 16 34 40 16 16 55 34 34 34 40 40 16 34 16|14,6|0|0|100|
|821|s_lichtlose_wallFace_11|S_lichtlose_tiles.png @ 48,16|4|4|10|42|2|2|2|1|0 33 33 12 21 0 15 15 0 0 0 0 15 0 0 0|40 73 40 16 73 40 40 39 40 61 40 73 61 16 40 40|19,1|0|0|99,61|
|822|s_lichtlose_floor_3|S_lichtlose_tiles.png @ 48,0|33|33|6|64|4|6|3|18|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,0|0|0|100|
|823|s_lichtlose_floor_2|S_lichtlose_tiles.png @ 32,0|22|22|6|140|4|3|2|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,8|0|0|100|
|824|s_lichtlose_floor_1|S_lichtlose_tiles.png @ 16,0|28|28|5|92|3|3|3|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|3,4|0|0|100|
|825|s_lichtlose_ash_4|S_lichtlose_tiles.png @ 64,0|8|8|9|45|2|1|1|0|16 0 0 16 0 16 40 0 13 8 16 0 16 8 8 0|16 0 8 0 16 19 40 13 0 16 8 0 0 19 19 0|9,4|0|0|100|
|826|s_lichtlose_floor_0|S_lichtlose_tiles.png @ 0,0|35|35|5|161|3|11|4|23|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|2,5|0|0|100|
|827|s_lichtlose_ash_5|S_lichtlose_tiles.png @ 80,0|7|7|7|41|3|1|1|0|16 0 8 16 16 16 0 13 13 0 8 0 13 0 0 0|16 16 8 16 0 16 16 13 0 8 16 16 0 0 19 0|8,9|0|0|100|
|828|s_lichtlose_ash_6|S_lichtlose_tiles.png @ 96,0|7|7|7|72|3|1|1|0|0 16 13 0 0 16 0 16 0 16 16 0 0 13 0 0|0 19 0 0 13 16 13 8 0 0 8 15 0 19 0 0|8,0|0|0|100|
|829|s_lichtlose_ash_7|S_lichtlose_tiles.png @ 112,0|4|4|8|21|2|2|2|1|34 34 13 13 22 8 0 19 0 8 0 0 13 19 0 16|19 13 0 0 16 46 0 8 19 8 22 0 13 0 0 0|11,1|0|0|100|
|830|s_salz_wallTop_9|S_salz_tiles.png @ 16,16|12|12|15|89|3|3|3|3|25 37 0 0 0 0 0 27 24 0 0 0 0 25 0 33|25 33 0 97 108 0 143 22 20 110 51 31 84 0 70 33|41,7|0|0|100|
|831|s_salz_wallTop_8|S_salz_tiles.png @ 0,16|14|14|15|85|3|3|3|4|13 20 0 0 0 13 0 25 0 0 0 0 0 0 27 60|0 107 64 36 0 70 40 70 70 33 33 70 0 33 70 73|38,3|0|0|100|
|832|s_salz_wallTop_10|S_salz_tiles.png @ 32,16|17|17|15|70|4|3|3|5|13 13 27 27 0 0 0 27 0 0 0 0 33 84 139 33|27 110 147 15 97 97 73 97 60 124 73 110 91 73 124 73|50,4|0|0|100|
|833|s_salz_wallTop_11|S_salz_tiles.png @ 48,16|13|13|14|85|3|2|2|1|0 13 18 25 25 0 0 0 25 70 84 33 64 84 37 37|73 143 97 27 111 110 104 147 110 147 97 60 110 60 147 110|49,8|0|0|100|
|834|s_salz_wallFace_14|S_salz_tiles.png @ 96,16|2|2|16|27|2|1|1|0|55 90 16 22 40 27 12 0 12 0 12 24 24 0 22 75|12 33 55 0 61 88 23 161 170 76 88 161 124 88 170 124|47,6|0|0|98,83|
|835|s_salz_wallFace_13|S_salz_tiles.png @ 80,16|6|6|13|76|3|3|3|2|0 8 22 8 8 24 24 0 0 24 24 12 24 18 40 24|40 147 139 15 147 124 63 120 110 106 73 133 0 0 30 16|51,1|0|0|97,66|
|836|s_salz_wallFace_12|S_salz_tiles.png @ 64,16|6|6|14|54|3|2|2|2|15 16 34 25 25 25 18 8 24 19 24 12 24 0 0 39|34 8 0 11 63 96 40 147 124 63 96 143 30 88 133 88|47,4|0|0|97,66|
|837|s_salz_wallFace_15|S_salz_tiles.png @ 112,16|4|4|15|90|3|2|2|1|55 49 8 27 40 24 24 24 12 12 12 12 12 12 19 22|27 170 124 11 124 124 55 147 161 88 88 57 0 40 57 12|46,2|0|0|98,83|
|838|s_salz_sand_7|S_salz_tiles.png @ 112,0|10|10|13|18|2|2|2|1|0 46 8 16 61 12 61 110 48 37 110 51 0 37 19 0|94 97 94 94 75 75 94 147 94 88 108 94 110 97 134 94|52,3|0|0|gleich|
|839|s_salz_floor_2|S_salz_tiles.png @ 32,0|20|20|13|13|2|3|2|2|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|9,2|0|0|100|
|840|s_salz_sand_5|S_salz_tiles.png @ 80,0|6|6|13|26|2|2|2|1|0 19 8 16 19 0 8 8 0 0 8 16 60 88 34 75|19 8 0 19 34 46 108 24 0 94 97 48 16 40 12 94|30,6|0|0|gleich|
|841|s_salz_floor_0|S_salz_tiles.png @ 0,0|35|35|8|34|3|11|4|20|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|9,8|0|0|100|
|842|s_salz_sand_6|S_salz_tiles.png @ 96,0|9|9|14|10|2|1|1|0|8 0 16 13 19 0 16 19 22 94 97 57 39 94 104 37|97 0 0 24 19 8 57 152 94 24 97 130 134 60 131 57|36,7|0|0|gleich|
|843|s_salz_floor_3|S_salz_tiles.png @ 48,0|27|27|13|19|3|5|3|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|11,0|0|0|100|
|844|s_salz_floor_1|S_salz_tiles.png @ 16,0|29|29|12|44|3|3|2|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|12,0|0|0|100|
|845|s_salz_sand_4|S_salz_tiles.png @ 64,0|8|8|8|29|2|1|1|0|0 27 13 16 19 0 0 0 0 0 16 27 8 0 34 0|0 16 0 19 0 19 19 0 0 8 0 21 13 8 19 0|10,7|0|0|gleich|
|846|fac_wx_bahnhof_eave_0|wexmoor_v2_bahnhof.png @ 0,48|8|8|27|14|2|5|5|6|24 95 24 40 25 92 84 62 24 83 12 83 70 26 0 0|83 106 122 23 70 12 22 25 60 50 48 13 0 0 0 106|42,7|0|0|gleich|
|847|fac_wx_bahnhof_eave_1|wexmoor_v2_bahnhof.png @ 16,48|4|4|28|15|2|3|3|2|125 32 105 22 13 35 33 23 30 38 84 91 42 15 12 0|0 117 42 80 44 82 9 60 22 34 35 12 94 34 95 125|42,6|0|0|gleich|
|848|fac_wx_salzspeicher_eave_0|wexmoor_v2_salzspeicher.png @ 0,48|8|0|13|44|3|2|2|1|0 0 0 17 15 12 0 0 0 0 0 12 0 0 0 0|16 5 5 5 16 12 16 16 5 0 5 29 16 16 16 16|12,4|0|0|gleich|
|849|fac_wx_salzspeicher_eave_1|wexmoor_v2_salzspeicher.png @ 16,48|12|0|15|39|3|3|3|5|0 19 12 0 15 12 13 0 0 10 0 0 0 0 0 0|16 5 23 29 35 35 16 29 16 35 16 29 16 5 16 16|8,8|0|0|gleich|
|850|fac_wx_fischhalle_eave_0|wexmoor_v2_fischhalle.png @ 0,48|14|14|16|30|2|2|2|3|0 19 0 0 0 9 23 0 0 0 0 0 0 0 0 0|29 35 48 16 29 48 16 16 16 35 35 16 60 35 16 29|11,6|0|0|gleich|
|851|fac_wx_fischhalle_eave_1|wexmoor_v2_fischhalle.png @ 16,48|24|24|18|15|2|3|3|12|19 0 0 0 0 0 23 12 0 0 0 0 0 12 12 13|48 48 48 29 48 29 48 48 48 48 29 35 35 35 35 16|14,0|0|0|gleich|
|852|fac_wx_bahnhof_wall_4|wexmoor_v2_bahnhof.png @ 16,0|2|2|21|29|3|1|1|0|0 0 102 0 0 0 0 0 13 0 0 5 0 0 0 0|0 0 25 0 62 35 70 47 0 0 71 12 84 0 0 0|42,1|0|0|gleich|
|853|fac_wx_bahnhof_window_0|wexmoor_v2_bahnhof.png @ 0,16|2|2|24|18|3|1|1|0|75 0 42 21 21 12 12 35 25 0 25 25 12 12 0 71|0 42 19 166 105 94 10 145 10 41 41 60 102 106 52 145|53,3|0|0|gleich|
|854|fac_wx_bahnhof_window_3|wexmoor_v2_bahnhof.png @ 64,16|1|1|19|31|4|1|1|0|9 0 5 0 0 5 0 0 0 0 12 16 24 0 19 0|9 93 19 117 29 29 34 48 15 41 41 29 22 16 17 0|34,5|0|0|gleich|
|855|fac_wx_bahnhof_wall_2|wexmoor_v2_bahnhof.png @ 0,0|1|1|19|43|3|1|1|0|0 0 47 38 8 57 21 12 35 22 22 16 29 17 42 83|83 12 0 0 12 83 0 83 71 83 0 0 0 42 0 0|40,4|0|0|gleich|
|856|fac_wx_bahnhof_wall_3|wexmoor_v2_bahnhof.png @ 0,0|1|1|19|43|3|1|1|0|0 0 47 38 8 57 21 12 35 22 22 16 29 17 42 83|83 12 0 0 12 83 0 83 71 83 0 0 0 42 0 0|42,8|0|0|gleich|
|857|fac_wx_bahnhof_door_0|wexmoor_v2_bahnhof.png @ 0,32|1|1|26|11|2|1|1|0|16 17 17 42 12 63 83 125 63 72 45 51 106 134 13 51|36 98 73 93 22 31 23 56 23 16 56 28 31 31 47 98|46,3|0|0|gleich|
|858|fac_wx_bahnhof_wall_5|wexmoor_v2_bahnhof.png @ 32,0|2|2|21|19|2|1|1|0|0 83 36 51 8 0 0 0 0 0 0 0 0 5 0 12|12 12 12 0 83 35 72 8 12 12 83 0 0 0 0 0|41,8|0|0|gleich|
|859|fac_wx_bahnhof_wall_0|wexmoor_v2_bahnhof.png @ 0,0|1|1|19|43|3|1|1|0|0 0 47 38 8 57 21 12 35 22 22 16 29 17 42 83|83 12 0 0 12 83 0 83 71 83 0 0 0 42 0 0|33,3|0|0|gleich|
|860|fac_wx_bahnhof_window_2|wexmoor_v2_bahnhof.png @ 64,16|1|1|19|31|4|1|1|0|9 0 5 0 0 5 0 0 0 0 12 16 24 0 19 0|9 93 19 117 29 29 34 48 15 41 41 29 22 16 17 0|35,3|0|0|gleich|
|861|fac_wx_salzspeicher_wall_4|wexmoor_v2_salzspeicher.png @ 16,0|3|0|18|23|3|1|1|0|10 7 12 12 12 42 50 38 38 62 38 62 38 62 38 22|11 16 35 21 22 23 36 8 0 30 15 20 8 47 10 8|27,7|0|0|gleich|
|862|fac_wx_salzspeicher_window_2|wexmoor_v2_salzspeicher.png @ 64,16|2|0|19|33|3|2|2|1|0 0 0 0 0 0 0 5 0 0 13 0 0 0 0 0|0 0 11 0 13 13 13 13 13 13 12 13 13 0 11 0|22,6|0|0|gleich|
|863|fac_wx_salzspeicher_wall_3|wexmoor_v2_salzspeicher.png @ 0,0|4|0|16|37|3|2|2|1|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|18,8|0|0|gleich|
|864|fac_wx_salzspeicher_wall_1|wexmoor_v2_salzspeicher.png @ 0,0|2|0|16|37|3|1|1|0|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|18,2|0|0|gleich|
|865|fac_wx_salzspeicher_wall_2|wexmoor_v2_salzspeicher.png @ 0,0|4|0|16|37|3|1|1|0|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|19,5|0|0|gleich|
|866|fac_wx_salzspeicher_door_0|wexmoor_v2_salzspeicher.png @ 0,32|2|0|21|17|2|1|1|0|0 0 0 13 13 0 0 0 0 0 13 0 0 0 0 0|12 133 109 60 23 23 0 58 28 0 153 82 109 109 0 12|35,6|0|0|gleich|
|867|fac_wx_salzspeicher_wall_5|wexmoor_v2_salzspeicher.png @ 32,0|3|0|18|18|3|1|1|0|0 8 47 42 62 62 50 38 38 50 50 50 35 62 50 38|18 18 22 20 0 8 18 7 7 0 16 0 32 12 16 20|23,7|0|0|gleich|
|868|fac_wx_salzspeicher_window_4|wexmoor_v2_salzspeicher.png @ 16,16|3|0|21|24|3|1|1|0|0 0 0 13 0 11 0 0 0 13 0 0 0 0 0 13|13 0 0 13 13 25 13 13 13 13 13 13 16 14 11 0|24,4|0|0|gleich|
|869|fac_wx_salzspeicher_window_6|wexmoor_v2_salzspeicher.png @ 80,16|1|0|16|40|3|1|1|0|13 13 0 0 0 0 13 0 0 0 13 5 0 0 0 0|13 0 0 0 13 13 13 13 13 13 13 13 0 5 5 0|20,0|0|0|gleich|
|870|fac_wx_fischhalle_wall_3|wexmoor_v2_fischhalle.png @ 0,0|2|2|7|45|3|1|1|0|19 25 5 0 0 0 0 0 16 0 5 0 0 0 0 12|5 16 35 16 23 16 0 0 19 19 19 35 0 5 35 35|25,0|0|0|gleich|
|871|fac_wx_fischhalle_wall_2|wexmoor_v2_fischhalle.png @ 0,0|8|8|7|45|3|1|1|0|19 25 5 0 0 0 0 0 16 0 5 0 0 0 0 12|5 16 35 16 23 16 0 0 19 19 19 35 0 5 35 35|20,1|0|0|gleich|
|872|fac_wx_fischhalle_window_4|wexmoor_v2_fischhalle.png @ 16,16|2|2|15|29|2|1|1|0|0 12 0 0 0 5 0 5 0 12 13 0 0 0 13 12|12 0 100 82 82 82 82 82 82 82 82 82 100 109 0 0|21,1|0|0|gleich|
|873|fac_wx_fischhalle_window_5|wexmoor_v2_fischhalle.png @ 32,16|2|2|18|10|2|1|1|0|0 5 0 0 0 0 12 13 0 0 0 13 12 0 0 13|0 13 13 13 13 18 32 8 42 29 11 13 0 13 38 13|18,3|0|0|gleich|
|874|fac_wx_fischhalle_wall_4|wexmoor_v2_fischhalle.png @ 16,0|7|7|15|38|3|1|1|0|0 0 5 0 0 13 16 0 0 0 0 0 0 0 0 12|35 35 16 35 23 5 0 16 35 0 51 93 72 0 16 23|25,1|0|0|gleich|
|875|fac_wx_fischhalle_door_0|wexmoor_v2_fischhalle.png @ 0,32|2|2|18|20|2|1|1|0|41 36 0 13 38 18 5 14 25 25 24 13 5 14 0 12|0 0 24 24 12 16 18 9 22 42 9 16 18 35 0 29|28,6|0|0|gleich|
|876|fac_wx_fischhalle_wall_1|wexmoor_v2_fischhalle.png @ 0,0|6|6|7|45|3|1|1|0|19 25 5 0 0 0 0 0 16 0 5 0 0 0 0 12|5 16 35 16 23 16 0 0 19 19 19 35 0 5 35 35|18,6|0|0|gleich|
|877|fac_wx_fischhalle_window_6|wexmoor_v2_fischhalle.png @ 80,16|1|1|16|25|2|1|1|0|0 0 0 0 0 13 0 13 0 0 0 0 0 0 0 12|12 16 12 0 0 0 0 12 12 16 16 12 16 12 16 0|20,8|0|0|gleich|
|878|fac_wx_fischhalle_window_3|wexmoor_v2_fischhalle.png @ 64,16|3|3|15|14|3|1|1|0|0 0 16 12 12 0 0 0 13 0 0 0 0 0 0 0|12 16 12 82 100 38 100 100 82 82 109 0 82 29 12 12|17,9|0|0|gleich|
|879|fac_wx_fischhalle_wall_5|wexmoor_v2_fischhalle.png @ 32,0|3|3|15|25|3|1|1|0|19 25 5 0 25 35 18 13 17 25 29 0 0 0 0 0|16 35 5 5 35 19 5 92 93 72 13 19 19 19 19 35|23,0|0|0|gleich|
|880|r_wexmoor_path_51|R_wexmoor_tiles_v2.png @ 48,96|75|75|18|10|2|5|4|29|0 27 35 0 59 44 35 36 0 10 95 75 14 0 55 52|18 13 41 59 35 35 22 72 75 73 0 33 33 68 55 35|41,1|0|0|100|
|881|r_wexmoor_path_50|R_wexmoor_tiles_v2.png @ 32,96|73|73|16|16|2|6|5|29|7 24 0 33 24 24 7 10 35 13 18 125 0 35 24 35|75 35 68 55 55 18 22 72 68 0 44 0 69 20 10 35|37,3|0|0|99,61|
|882|r_wexmoor_wood_4|R_wexmoor_tiles_v2.png @ 64,0|34|34|12|22|2|3|3|10|0 0 0 0 0 10 0 10 16 0 0 0 0 20 75 10|0 10 0 0 0 0 10 16 20 0 10 6 16 36 0 10|24,9|0|0|82,03|
|883|r_wexmoor_path_49|R_wexmoor_tiles_v2.png @ 16,96|78|78|18|13|2|5|4|28|13 0 0 41 18 40 44 44 24 24 0 35 20 24 0 37|15 0 0 24 0 24 16 0 0 22 0 20 16 0 40 25|34,9|0|0|99,22|
|884|r_wexmoor_path_48|R_wexmoor_tiles_v2.png @ 0,96|80|80|15|21|3|6|4|38|22 16 0 44 20 24 35 44 40 0 24 44 35 10 14 20|22 51 44 0 24 24 0 58 10 36 44 0 14 10 64 20|31,5|0|0|99,61|
|885|r_wexmoor_wood_6|R_wexmoor_tiles_v2.png @ 96,0|39|39|18|68|3|3|3|9|0 6 16 6 16 16 16 20 64 75 0 20 20 92 64 20|20 13 8 85 58 106 16 9 20 8 115 85 91 84 6 0|38,3|0|0|87,89|
|886|c_bahnhof_wx_edge_7|C_bahnhof_wexmoor_v2.png @ 112,0|9|9|24|37|3|1|1|0|0 0 47 29 16 0 20 13 0 13 60 66 55 117 12 50|62 0 83 25 42 0 0 42 32 32 60 42 0 62 0 12|38,8|0|0|78,52|
|887|c_bahnhof_wx_edge_6|C_bahnhof_wexmoor_v2.png @ 96,0|14|14|22|29|2|3|3|5|0 0 0 14 19 48 13 13 0 17 20 44 0 0 0 18|42 25 26 71 12 12 84 42 25 25 62 0 0 48 12 25|34,6|0|0|80,86|
|888|c_bahnhof_wx_edge_5|C_bahnhof_wexmoor_v2.png @ 80,0|13|13|21|79|5|2|2|4|0 0 26 42 25 12 17 0 0 0 20 0 0 40 12 10|32 26 0 62 12 26 41 26 32 12 62 0 62 12 32 36|32,0|0|0|84,38|
|889|c_bahnhof_wx_edge_4|C_bahnhof_wexmoor_v2.png @ 64,0|7|7|22|98|7|2|2|2|0 0 0 0 0 41 37 16 0 0 0 23 125 119 72 0|25 32 62 0 26 0 42 25 26 32 0 42 12 32 42 25|41,0|0|0|85,55|
|890|c_bahnhof_wx_rails_11|C_bahnhof_wexmoor_v2.png @ 48,16|23|23|15|31|2|4|3|9|0 13 10 13 12 0 0 0 13 13 0 45 0 0 20 0|25 12 12 41 32 25 0 12 13 60 16 12 0 25 25 25|21,3|0|0|gleich|
|891|c_bahnhof_wx_rails_10|C_bahnhof_wexmoor_v2.png @ 32,16|17|17|16|66|2|4|2|7|12 80 35 0 24 0 0 41 48 0 25 22 0 0 25 16|25 0 0 13 41 13 12 0 25 84 25 25 42 12 41 29|22,3|0|0|gleich|
|892|c_bahnhof_wx_rails_9|C_bahnhof_wexmoor_v2.png @ 16,16|22|22|16|28|2|8|6|11|0 84 12 0 13 0 0 13 13 32 24 5 0 0 29 16|13 12 0 30 48 36 48 29 35 29 48 13 0 12 60 29|21,6|0|0|gleich|
|893|c_bahnhof_wx_rails_8|C_bahnhof_wexmoor_v2.png @ 0,16|18|18|18|32|2|6|5|8|26 0 10 0 23 0 0 0 0 12 13 13 0 0 13 16|25 0 12 25 16 11 12 12 25 42 25 12 26 13 41 15|21,6|0|0|gleich|
|894|r_wexmoor_wood_5|R_wexmoor_tiles_v2.png @ 80,0|34|34|11|29|2|3|3|9|5 14 14 20 14 13 13 14 13 14 30 30 30 16 30 30|38 10 0 7 0 5 10 16 12 10 7 12 0 0 0 6|28,1|0|0|88,28|
|895|r_wexmoor_quayS_60|R_wexmoor_tiles_v2.png @ 64,112|68|68|9|42|2|22|22|63|0 13 13 13 0 11 0 13 11 13 0 26 19 11 13 0|0 13 13 0 13 13 11 13 20 13 20 13 20 13 13 0|23,9|0|0|gleich|
|896|r_wexmoor_floor_1|R_wexmoor_tiles_v2.png @ 16,0|197|197|17|26|3|8|4|57|16 26 20 12 0 0 16 30 13 16 32 0 5 9 16 42|16 34 85 91 74 30 22 10 13 10 0 40 42 75 42 42|31,4|0|0|100|
|897|r_wexmoor_floor_3|R_wexmoor_tiles_v2.png @ 48,0|231|231|19|41|2|8|4|95|22 30 16 26 6 0 0 0 10 10 83 91 52 64 52 40|18 58 64 34 55 80 105 51 92 91 75 91 91 51 40 36|41,1|0|0|100|
|898|r_wexmoor_floor_2|R_wexmoor_tiles_v2.png @ 32,0|221|221|18|16|2|8|4|86|12 14 0 0 15 0 20 0 5 30 134 0 57 83 91 30|32 42 30 18 36 60 52 105 91 80 85 84 117 117 72 50|40,8|0|0|100|
|899|r_wexmoor_floor_0|R_wexmoor_tiles_v2.png @ 0,0|230|230|13|25|2|15|6|101|5 12 0 0 0 20 16 12 6 14 32 0 0 6 6 16|0 0 20 20 20 0 0 22 22 15 30 0 10 10 10 18|22,1|0|0|98,83|
|900|r_wexmoor_water_24|R_wexmoor_tiles_v2.png @ 0,48|181|181|17|15|2|5|4|76|0 0 0 26 32 47 26 0 15 38 10 14 0 32 16 0|12 12 32 12 84 0 71 32 0 12 89 32 0 12 0 12|20,3|0|0|100|
|901|r_wexmoor_water_20|R_wexmoor_tiles_v2.png @ 64,32|193|193|4|238|7|9|5|72|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 25 60 0 0 0 0 0|8,4|0|0|100|
|902|r_wexmoor_water_22|R_wexmoor_tiles_v2.png @ 96,32|222|222|4|242|7|16|6|124|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|6,8|0|0|100|
|903|r_wexmoor_reeds_28|R_wexmoor_tiles_v2.png @ 64,48|17|17|5|173|4|1|1|0|0 0 0 0 0 0 32 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|10,4|0|0|gleich|
|904|r_wexmoor_edgeE_9|R_wexmoor_tiles_v2.png @ 16,16|44|44|5|150|5|5|5|30|47 25 32 47 47 47 47 47 32 25 47 47 47 32 47 25|0 0 0 12 12 12 12 12 12 32 25 20 32 0 15 22|14,6|0|0|78,12|
|905|r_wexmoor_bridge_52|R_wexmoor_tiles_v2.png @ 64,96|8|8|17|62|4|8|4|10|0 0 0 12 0 14 30 30 16 21 30 40 0 0 0 0|0 0 0 0 0 0 0 0 12 0 0 0 0 0 0 0|20,5|0|0|gleich|
|906|r_wexmoor_edgeW_11|R_wexmoor_tiles_v2.png @ 48,16|51|51|5|153|6|7|7|37|32 12 25 25 25 25 25 25 32 25 32 32 32 32 25 12|20 15 0 12 20 12 12 12 0 0 0 0 0 12 0 0|12,5|0|0|86,33|
|907|r_wexmoor_water_26|R_wexmoor_tiles_v2.png @ 32,48|161|161|19|140|6|4|3|50|0 26 20 0 16 0 0 0 0 0 0 0 0 0 0 0|0 0 0 134 0 125 0 70 0 0 0 0 0 0 0 0|14,5|0|0|100|
|908|r_wexmoor_reeds_29|R_wexmoor_tiles_v2.png @ 80,48|12|12|5|156|3|2|2|1|0 0 0 32 12 35 0 0 12 0 12 0 0 0 0 0|0 0 32 12 0 0 0 0 0 0 0 0 0 0 0 0|9,3|0|0|gleich|
|909|r_wexmoor_quayN_58|R_wexmoor_tiles_v2.png @ 32,112|36|36|9|17|3|22|22|34|22 0 0 0 16 13 33 11 0 11 13 20 13 0 0 12|105 83 83 95 25 95 95 95 95 95 95 13 95 95 83 95|44,6|0|0|gleich|
|910|r_wexmoor_wood_7|R_wexmoor_tiles_v2.png @ 112,0|34|34|21|32|3|3|3|8|91 64 125 0 10 0 23 23 40 75 75 55 75 33 33 22|33 50 48 75 58 60 42 36 42 72 40 34 36 41 36 36|45,2|0|0|87,89|
|911|fac_wx_salzspeicher_nacht_eave_0|wexmoor_v2_salzspeicher_nacht.png @ 0,48|0|8|13|44|3|2|2|1|0 0 0 17 15 12 0 0 0 0 0 12 0 0 0 0|16 5 5 5 16 12 16 16 5 0 5 29 16 16 16 16|12,5|0|0|gleich|
|912|fac_wx_salzspeicher_nacht_eave_1|wexmoor_v2_salzspeicher_nacht.png @ 16,48|0|12|15|39|3|3|3|5|0 19 12 0 15 12 13 0 0 10 0 0 0 0 0 0|16 5 23 29 35 35 16 29 16 35 16 29 16 5 16 16|9,0|0|0|gleich|
|913|fac_wx_salzspeicher_nacht_wall_4|wexmoor_v2_salzspeicher_nacht.png @ 16,0|0|3|18|23|3|1|1|0|10 7 12 12 12 42 50 38 38 62 38 62 38 62 38 22|11 16 35 21 22 23 36 8 0 30 15 20 8 47 10 8|28,1|0|0|gleich|
|914|fac_wx_salzspeicher_nacht_window_2|wexmoor_v2_salzspeicher_nacht.png @ 64,16|0|2|19|63|3|2|2|1|0 12 0 0 0 0 0 13 0 0 12 0 0 0 0 13|0 13 13 13 25 25 25 25 25 25 25 25 25 13 13 13|27,0|0|0|gleich|
|915|fac_wx_salzspeicher_nacht_wall_3|wexmoor_v2_salzspeicher_nacht.png @ 0,0|0|4|16|37|3|2|2|1|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|19,3|0|0|gleich|
|916|fac_wx_salzspeicher_nacht_wall_1|wexmoor_v2_salzspeicher_nacht.png @ 0,0|0|2|16|37|3|1|1|0|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|18,2|0|0|gleich|
|917|fac_wx_salzspeicher_nacht_wall_2|wexmoor_v2_salzspeicher_nacht.png @ 0,0|0|4|16|37|3|1|1|0|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|19,5|0|0|gleich|
|918|fac_wx_salzspeicher_nacht_door_0|wexmoor_v2_salzspeicher_nacht.png @ 0,32|0|2|21|17|2|1|1|0|0 0 0 13 13 0 0 0 0 0 13 0 0 0 0 0|12 133 109 60 23 23 0 58 28 0 153 82 109 109 0 12|35,6|0|0|gleich|
|919|fac_wx_salzspeicher_nacht_wall_5|wexmoor_v2_salzspeicher_nacht.png @ 32,0|0|3|18|18|3|1|1|0|0 8 47 42 62 62 50 38 38 50 50 50 35 62 50 38|18 18 22 20 0 8 18 7 7 0 16 0 32 12 16 20|24,3|0|0|gleich|
|920|fac_wx_salzspeicher_nacht_window_4|wexmoor_v2_salzspeicher_nacht.png @ 16,16|0|3|22|20|3|1|1|0|0 0 0 0 0 13 0 0 0 0 12 0 0 0 0 0|0 0 25 25 13 25 25 25 25 12 25 13 25 0 13 0|27,3|0|0|gleich|
|921|fac_wx_salzspeicher_nacht_window_6|wexmoor_v2_salzspeicher_nacht.png @ 80,16|0|1|17|54|3|1|1|0|0 0 0 12 0 0 13 0 0 0 12 13 0 0 0 0|0 0 0 13 12 25 13 0 0 13 25 25 13 13 0 0|23,9|0|0|gleich|
|922|r_torf_floor_45|R_torf_tiles_v2.png @ 80,80|19|19|8|35|2|2|2|4|35 35 12 26 35 21 35 21 0 0 14 26 14 0 14 14|21 21 0 15 20 30 35 35 47 20 6 16 20 20 26 0|17,2|0|0|100|
|923|r_torf_floor_44|R_torf_tiles_v2.png @ 64,80|9|9|9|22|2|2|2|1|0 35 47 12 12 12 21 0 50 14 0 14 0 0 14 0|20 20 32 0 12 0 12 12 0 0 14 32 26 26 21 20|15,5|0|0|100|
|924|r_torf_floor_43|R_torf_tiles_v2.png @ 48,80|22|22|8|22|3|3|3|8|47 35 30 12 0 0 14 0 42 35 21 0 12 14 47 0|12 12 25 0 12 12 12 26 12 20 35 30 35 20 35 35|16,9|0|0|100|
|925|r_torf_floor_42|R_torf_tiles_v2.png @ 32,80|13|13|8|52|3|4|4|6|0 53 47 47 26 0 12 35 35 30 35 12 47 42 47 0|0 0 0 0 0 0 12 0 0 26 26 14 14 12 12 0|17,8|0|0|100|
|926|r_torf_wet_46|R_torf_tiles_v2.png @ 96,80|5|5|12|79|2|2|2|1|0 16 53 30 21 0 12 14 0 0 0 12 32 20 12 0|12 0 35 47 47 12 48 60 48 48 48 48 20 65 26 12|17,9|0|0|gleich|
|927|r_wexmoor_edgeS_10|R_wexmoor_tiles_v2.png @ 32,16|114|114|5|150|5|12|12|97|0 0 0 0 0 0 0 0 0 0 12 13 0 35 0 15|47 47 32 47 32 32 25 12 32 32 32 32 47 47 47 32|9,9|0|0|84,38|
|928|r_wexmoor_edgeN_8|R_wexmoor_tiles_v2.png @ 0,16|193|193|5|105|4|40|40|172|0 11 0 0 0 13 0 0 0 0 0 0 0 0 0 0|12 25 25 25 25 12 12 12 12 12 12 12 25 12 12 12|21,2|0|0|82,03|
|929|r_torf_wet_47|R_torf_tiles_v2.png @ 112,80|3|3|12|46|4|1|1|0|0 39 14 12 12 20 14 33 0 0 12 0 0 20 20 12|47 14 0 0 0 12 12 12 58 35 20 0 0 53 35 35|15,7|0|0|gleich|
|930|q_kajuete_wallTop_8|Q_kajuete_tiles_v2.png @ 0,16|44|44|17|35|3|44|16|43|13 0 0 0 26 87 16 26 30 50 13 71 94 62 50 0|12 26 26 26 0 71 32 0 12 12 12 26 26 14 14 25|25,8|0|0|100|
|931|q_kajuete_wallFace_15|Q_kajuete_tiles_v2.png @ 112,16|5|5|13|11|2|3|3|2|0 50 58 50 36 26 14 26 16 36 0 14 26 16 36 0|12 0 26 14 12 42 62 12 14 12 0 42 0 14 14 12|21,6|0|0|94,14|
|932|q_kajuete_wallFace_16|Q_kajuete_tiles_v2.png @ 0,32|5|5|14|96|6|2|2|1|0 0 0 0 0 0 0 12 0 0 24 15 0 0 14 0|12 12 0 12 12 12 0 0 12 12 0 0 0 12 0 12|19,8|0|0|95,31|
|933|q_kajuete_wallFace_9|Q_kajuete_tiles_v2.png @ 16,16|2|2|14|34|3|2|2|1|0 0 12 0 0 0 10 0 12 0 0 0 0 0 16 0|12 12 26 26 26 26 26 26 26 12 26 25 26 26 26 12|16,5|0|0|92,97|
|934|q_kajuete_porthole_12|Q_kajuete_tiles_v2.png @ 64,16|2|2|19|24|3|2|2|1|14 36 0 59 59 44 44 72 70 59 36 44 44 44 20 0|26 14 42 42 26 42 30 62 50 62 62 62 62 62 12 12|37,1|0|0|gleich|
|935|q_kajuete_floor_1|Q_kajuete_tiles_v2.png @ 16,0|14|14|9|97|3|3|2|5|0 14 30 30 12 0 14 14 14 14 0 0 14 14 14 0|0 30 71 50 30 14 14 14 13 14 14 0 0 0 0 0|14,1|0|0|100|
|936|q_kajuete_floor_0|Q_kajuete_tiles_v2.png @ 0,0|26|26|9|68|4|14|5|24|0 0 0 14 14 0 0 14 0 0 0 14 0 0 0 0|0 0 0 0 0 0 14 14 0 14 14 0 14 0 14 0|8,6|0|0|100|
|937|q_kajuete_floor_2|Q_kajuete_tiles_v2.png @ 32,0|15|15|10|49|3|5|3|7|0 20 26 0 12 14 12 14 14 14 14 20 8 0 0 12|0 0 20 14 14 0 14 30 14 14 16 50 50 30 14 12|14,9|0|0|100|
|938|q_kajuete_wet_6|Q_kajuete_tiles_v2.png @ 96,0|2|2|12|35|3|1|1|0|12 26 35 20 0 14 14 0 14 14 0 35 35 20 0 12|0 20 12 35 0 0 0 14 14 0 14 14 20 35 0 0|13,8|0|0|gleich|
|939|q_kajuete_wet_7|Q_kajuete_tiles_v2.png @ 112,0|4|4|12|34|3|1|1|0|0 14 14 14 5 0 14 0 14 14 14 14 14 20 20 0|12 14 12 26 14 14 6 5 13 5 15 13 0 14 14 12|13,7|0|0|gleich|
|940|q_kajuete_floor_3|Q_kajuete_tiles_v2.png @ 48,0|17|17|11|129|3|5|3|8|14 20 0 21 0 14 21 14 14 13 14 14 14 14 14 0|14 0 50 71 14 94 6 71 0 14 0 14 14 14 14 0|16,6|0|0|100|
|941|r_zelle_wallTop_28|R_innen_wexmoor_v2.png @ 64,48|32|32|13|22|2|32|11|32|13 13 13 10 20 20 32 20 0 16 17 9 0 14 14 14|14 13 5 0 0 14 14 14 14 14 14 14 14 5 0 13|13,4|0|0|97,66|
|942|r_zelle_wallFace_29|R_innen_wexmoor_v2.png @ 80,48|9|9|20|16|2|9|9|8|0 25 0 23 14 0 18 22 61 48 19 17 35 34 20 14|13 5 13 5 5 11 5 5 5 11 5 5 5 5 5 5|17,1|0|0|96,48|
|943|r_zelle_floor_27|R_innen_wexmoor_v2.png @ 48,48|7|7|12|94|4|1|1|0|0 0 0 0 16 0 0 0 0 12 5 0 0 0 0 5|0 0 0 5 0 19 17 29 20 0 0 19 19 0 5 5|12,5|0|0|96,88|
|944|r_zelle_floor_26|R_innen_wexmoor_v2.png @ 32,48|7|7|10|20|3|5|3|5|18 10 0 14 0 10 5 15 10 0 28 5 0 19 16 5|12 18 9 0 5 24 12 15 0 9 9 11 0 0 16 9|10,9|0|0|94,14|
|945|r_zelle_floor_25|R_innen_wexmoor_v2.png @ 16,48|4|4|11|36|3|1|1|0|10 0 10 29 16 0 0 9 10 9 0 0 5 0 0 0|0 5 0 5 0 9 9 0 9 10 16 5 5 10 15 10|12,9|0|0|95,7|
|946|r_zelle_bars_32|R_innen_wexmoor_v2.png @ 0,64|11|11|17|12|2|4|4|8|13 0 14 36 0 20 20 42 30 13 36 15 28 0 6 0|26 23 0 12 13 17 13 0 0 0 20 15 13 7 9 23|20,6|0|0|gleich|
|947|r_zelle_floor_24|R_innen_wexmoor_v2.png @ 0,48|14|14|13|63|4|7|3|9|12 12 11 0 12 5 5 0 0 0 16 5 5 5 0 0|0 12 12 0 5 0 0 5 0 44 19 0 0 24 12 12|12,2|0|0|98,44|
|948|fac_wx_fischerhaus_eave_0|wexmoor_v2_fischerhaus.png @ 0,48|8|8|17|14|2|5|5|4|20 20 0 0 0 19 0 0 64 64 12 0 0 12 41 41|83 47 94 23 66 47 47 66 70 66 64 47 47 82 31 22|36,3|0|0|gleich|
|949|fac_wx_fischerhaus_eave_1|wexmoor_v2_fischerhaus.png @ 16,48|3|3|19|14|2|1|1|0|20 20 0 19 19 9 16 13 38 15 15 0 0 0 16 0|42 47 66 66 47 47 40 42 47 82 66 70 66 64 82 22|43,8|0|0|gleich|
|950|fac_wx_seilerhaus_eave_0|wexmoor_v2_seilerhaus.png @ 0,48|4|4|19|12|2|2|2|1|24 0 6 12 44 12 12 13 28 0 0 0 42 83 57 20|40 49 36 44 44 24 0 25 36 26 26 36 34 18 34 44|18,9|0|0|gleich|
|951|fac_wx_seilerhaus_eave_1|wexmoor_v2_seilerhaus.png @ 16,48|5|5|18|13|2|3|3|2|18 0 0 12 0 20 0 13 0 22 0 12 35 44 49 15|34 0 34 26 18 36 44 20 34 36 36 59 44 34 20 36|19,8|0|0|gleich|
|952|fac_wx_apotheke_eave_1|wexmoor_v2_apotheke.png @ 16,48|6|6|18|16|2|3|3|2|0 33 0 0 13 60 60 24 0 0 0 13 14 23 23 0|85 40 60 93 68 60 40 68 60 68 60 23 93 68 40 85|62,9|0|0|gleich|
|953|fac_wx_apotheke_eave_0|wexmoor_v2_apotheke.png @ 0,48|4|4|19|18|2|2|2|1|93 68 48 48 13 60 60 16 159 30 0 94 72 153 153 173|13 93 60 95 68 42 85 68 93 68 68 51 68 85 101 68|64,8|0|0|gleich|
|954|fac_wx_fischerhaus_wall_4|wexmoor_v2_fischerhaus.png @ 16,0|3|3|16|30|2|1|1|0|36 20 0 12 12 41 60 41 60 25 36 41 41 36 42 42|106 64 94 64 64 94 47 47 94 36 41 44 44 106 64 28|44,5|0|0|gleich|
|955|fac_wx_fischerhaus_window_0|wexmoor_v2_fischerhaus.png @ 0,16|1|1|17|15|2|1|1|0|36 8 12 41 41 41 41 29 29 36 62 60 62 36 29 41|106 58 66 44 41 64 66 106 66 94 47 44 47 106 42 31|48,8|0|0|gleich|
|956|fac_wx_fischerhaus_window_3|wexmoor_v2_fischerhaus.png @ 64,16|1|1|19|15|2|1|1|0|20 10 12 25 42 60 42 62 41 41 42 41 41 36 41 41|62 42 42 22 38 31 62 13 13 42 13 22 20 42 42 42|41,4|0|0|gleich|
|957|fac_wx_fischerhaus_wall_2|wexmoor_v2_fischerhaus.png @ 0,0|3|3|14|26|3|1|1|0|64 16 0 9 22 42 44 64 44 8 42 44 20 22 13 9|64 64 94 82 64 64 106 66 24 64 106 70 66 66 42 9|40,6|0|0|gleich|
|958|fac_wx_fischerhaus_wall_3|wexmoor_v2_fischerhaus.png @ 0,0|1|1|14|26|3|1|1|0|64 16 0 9 22 42 44 64 44 8 42 44 20 22 13 9|64 64 94 82 64 64 106 66 24 64 106 70 66 66 42 9|43,8|0|0|gleich|
|959|fac_wx_fischerhaus_window_5|wexmoor_v2_fischerhaus.png @ 32,16|2|2|16|13|2|2|2|1|0 8 0 11 16 18 0 13 13 16 18 18 18 13 0 13|71 66 66 106 47 58 66 106 66 64 94 47 44 106 42 58|39,3|0|0|gleich|
|960|fac_wx_seilerhaus_wall_0|wexmoor_v2_seilerhaus.png @ 0,0|3|3|14|40|2|1|1|0|15 0 26 62 35 50 50 58 35 35 50 50 62 62 42 12|62 62 35 50 50 35 50 58 58 35 35 35 35 47 35 35|34,6|0|0|gleich|
|961|fac_wx_seilerhaus_wall_4|wexmoor_v2_seilerhaus.png @ 16,0|3|3|10|29|2|2|2|1|0 0 0 58 70 58 71 84 58 58 71 58 58 84 35 0|35 35 47 35 50 58 50 50 50 50 50 35 50 50 50 35|37,3|0|0|gleich|
|962|fac_wx_seilerhaus_wall_2|wexmoor_v2_seilerhaus.png @ 0,0|2|2|14|40|2|1|1|0|15 0 26 62 35 50 50 58 35 35 50 50 62 62 42 12|62 62 35 50 50 35 50 58 58 35 35 35 35 47 35 35|38,8|0|0|gleich|
|963|fac_wx_seilerhaus_window_2|wexmoor_v2_seilerhaus.png @ 64,16|1|1|17|10|2|1|1|0|50 70 50 50 58 84 71 94 84 58 71 12 47 12 83 134|12 23 12 15 64 79 64 13 26 64 51 26 134 0 26 72|46,9|0|0|gleich|
|964|fac_wx_seilerhaus_window_4|wexmoor_v2_seilerhaus.png @ 16,16|1|1|14|38|4|1|1|0|62 35 50 50 50 50 50 50 50 35 50 35 58 50 50 62|0 36 47 38 15 0 38 0 0 28 18 0 28 134 12 0|49,1|0|0|gleich|
|965|fac_wx_seilerhaus_window_0|wexmoor_v2_seilerhaus.png @ 0,16|1|1|17|19|2|1|1|0|62 50 62 62 62 50 62 58 62 50 62 50 50 62 62 62|0 15 12 64 13 25 38 94 70 134 28 0 38 96 0 0|47,6|0|0|gleich|
|966|fac_wx_seilerhaus_wall_3|wexmoor_v2_seilerhaus.png @ 0,0|2|2|14|40|2|2|2|1|15 0 26 62 35 50 50 58 35 35 50 50 62 62 42 12|62 62 35 50 50 35 50 58 58 35 35 35 35 47 35 35|45,6|0|0|gleich|
|967|fac_wx_apotheke_wall_1|wexmoor_v2_apotheke.png @ 0,0|4|4|17|72|4|1|1|0|13 72 100 121 96 72 72 72 122 153 160 160 173 94 122 109|13 122 145 160 178 160 160 173 160 160 160 173 160 160 105 109|112,7|0|0|gleich|
|968|fac_wx_apotheke_window_0|wexmoor_v2_apotheke.png @ 0,16|2|2|21|12|2|2|2|1|115 160 160 144 144 153 137 135 144 160 160 160 160 160 137 99|36 23 51 60 23 51 20 20 20 53 71 32 23 32 0 53|86,0|0|0|gleich|
|969|fac_wx_apotheke_wall_4|wexmoor_v2_apotheke.png @ 16,0|3|3|15|31|3|1|1|0|14 16 38 81 8 115 30 44 51 0 0 0 8 0 16 51|94 145 133 145 133 166 166 160 173 173 153 145 160 166 160 131|103,7|0|0|gleich|
|970|fac_wx_apotheke_wall_3|wexmoor_v2_apotheke.png @ 0,0|3|3|17|72|4|2|2|1|13 72 100 121 96 72 72 72 122 153 160 160 173 94 122 109|13 122 145 160 178 160 160 173 160 160 160 173 160 160 105 109|131,6|0|0|gleich|
|971|fac_wx_apotheke_window_1|wexmoor_v2_apotheke.png @ 0,16|1|1|21|12|2|1|1|0|115 160 160 144 144 153 137 135 144 160 160 160 160 160 137 99|36 23 51 60 23 51 20 20 20 53 71 32 23 32 0 53|41,1|0|0|gleich|
|972|fac_wx_apotheke_window_4|wexmoor_v2_apotheke.png @ 16,16|1|1|20|20|2|1|1|0|83 0 0 0 0 0 0 0 0 0 0 0 0 0 8 51|8 28 0 51 95 75 73 95 95 75 13 13 75 83 62 39|72,3|0|0|gleich|
|973|fac_wx_apotheke_wall_2|wexmoor_v2_apotheke.png @ 0,0|2|2|17|72|4|1|1|0|13 72 100 121 96 72 72 72 122 153 160 160 173 94 122 109|13 122 145 160 178 160 160 173 160 160 160 173 160 160 105 109|115,7|0|0|gleich|
|974|fac_wx_salzspeicher_window_5|wexmoor_v2_salzspeicher.png @ 32,16|1|0|17|25|2|1|1|0|13 0 0 12 0 0 0 0 0 0 13 0 13 0 0 0|13 0 5 25 25 25 25 25 13 25 26 25 25 0 0 0|13,4|0|0|gleich|
|975|fac_wx_salzspeicher_window_0|wexmoor_v2_salzspeicher.png @ 0,16|1|0|21|34|3|1|1|0|0 0 0 0 13 0 0 0 13 0 0 0 0 0 0 5|0 0 25 13 13 25 13 13 0 109 25 13 13 25 0 5|11,6|0|0|gleich|
|976|fac_wx_fischhalle_window_2|wexmoor_v2_fischhalle.png @ 64,16|1|1|15|14|3|1|1|0|0 0 16 12 12 0 0 0 13 0 0 0 0 0 0 0|12 16 12 82 100 38 100 100 82 82 109 0 82 29 12 12|18,3|0|0|gleich|
|977|fac_wx_fischhalle_window_1|wexmoor_v2_fischhalle.png @ 0,16|2|2|15|29|2|1|1|0|0 0 0 12 16 0 12 5 0 12 13 0 0 0 0 16|16 16 16 109 100 82 100 109 58 100 100 100 70 13 16 0|21,1|0|0|gleich|
|978|fac_wx_fischerhaus_wall_5|wexmoor_v2_fischerhaus.png @ 32,0|3|3|16|31|2|1|1|0|36 30 0 30 0 44 74 74 22 38 40 64 82 57 38 38|36 59 106 44 64 94 70 47 47 82 66 44 44 106 40 38|37,7|0|0|gleich|
|979|fac_wx_fischerhaus_door_0|wexmoor_v2_fischerhaus.png @ 0,32|1|1|19|23|3|1|1|0|0 0 10 36 44 20 40 42 20 17 0 24 0 20 36 24|24 0 47 36 62 22 23 23 22 31 22 45 18 0 13 0|36,3|0|0|gleich|
|980|fac_wx_seilerhaus_wall_1|wexmoor_v2_seilerhaus.png @ 0,0|4|4|14|40|2|2|2|2|15 0 26 62 35 50 50 58 35 35 50 50 62 62 42 12|62 62 35 50 50 35 50 58 58 35 35 35 35 47 35 35|34,7|0|0|gleich|
|981|fac_wx_seilerhaus_door_1|wexmoor_v2_seilerhaus.png @ 16,32|1|1|19|22|2|1|1|0|12 0 12 0 0 12 12 0 13 0 0 58 0 30 30 26|12 72 0 79 121 121 134 121 121 121 109 121 74 62 54 26|27,8|0|0|gleich|
|982|fac_wx_apotheke_wall_5|wexmoor_v2_apotheke.png @ 32,0|1|1|19|77|3|1|1|0|13 60 23 28 71 0 0 89 89 38 81 8 0 8 0 0|145 122 109 84 145 72 84 72 109 12 90 29 122 145 145 133|113,9|0|0|gleich|
|983|fac_wx_apotheke_wall_0|wexmoor_v2_apotheke.png @ 0,0|2|2|17|72|4|1|1|0|13 72 100 121 96 72 72 72 122 153 160 160 173 94 122 109|13 122 145 160 178 160 160 173 160 160 160 173 160 160 105 109|114,3|0|0|gleich|
|984|fac_wx_apotheke_door_1|wexmoor_v2_apotheke.png @ 16,32|1|1|22|24|3|1|1|0|23 20 0 0 0 0 61 115 89 90 61 89 62 51 19 16|51 60 9 44 53 83 71 51 62 62 51 145 53 23 68 23|70,3|0|0|gleich|
|985|fac_wx_salzspeicher_wall_0|wexmoor_v2_salzspeicher.png @ 0,0|2|0|16|37|3|1|1|0|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|27,8|0|0|gleich|
|986|fac_wx_fischhalle_wall_0|wexmoor_v2_fischhalle.png @ 0,0|2|2|7|45|3|1|1|0|19 25 5 0 0 0 0 0 16 0 5 0 0 0 0 12|5 16 35 16 23 16 0 0 19 19 19 35 0 5 35 35|15,4|0|0|gleich|
|987|r_salzmarkt_sand_56|R_salzmarkt_tiles_v2.png @ 0,112|6|6|24|17|2|1|1|0|13 83 143 32 82 75 20 44 26 26 0 0 12 0 20 18|13 30 30 30 18 30 115 143 143 143 159 143 75 89 18 18|46,5|0|0|gleich|
|988|r_salzmarkt_sand_57|R_salzmarkt_tiles_v2.png @ 16,112|8|8|23|18|2|1|1|0|58 38 28 28 51 173 64 51 22 80 47 40 58 42 8 0|30 38 40 35 40 36 30 115 115 143 143 138 115 115 42 28|57,6|0|0|gleich|
|989|fac_wx_salzspeicher_nacht_window_5|wexmoor_v2_salzspeicher_nacht.png @ 32,16|0|1|22|46|3|1|1|0|13 0 0 12 0 0 13 13 0 0 0 13 0 0 0 13|0 13 13 25 25 25 12 12 25 25 25 25 13 13 13 0|14,1|0|0|gleich|
|990|fac_wx_salzspeicher_nacht_window_0|wexmoor_v2_salzspeicher_nacht.png @ 0,16|0|1|21|20|3|1|1|0|0 0 0 0 0 0 0 13 0 0 12 0 0 0 0 0|0 13 13 25 12 12 12 12 94 58 25 12 25 13 0 0|13,8|0|0|gleich|
|991|fac_wx_salzspeicher_nacht_wall_0|wexmoor_v2_salzspeicher_nacht.png @ 0,0|0|2|16|37|3|1|1|0|9 20 0 12 12 13 0 12 0 0 0 0 0 12 0 5|16 18 10 18 22 64 23 18 10 18 18 13 7 16 16 16|28,7|0|0|gleich|
|992|fac_wx_bojenwart_eave_0|wexmoor_v2_bojenwart.png @ 0,48|13|13|20|29|3|5|5|7|0 23 0 0 35 72 0 13 23 25 30 44 0 122 84 48|0 19 48 35 0 0 0 0 0 35 0 0 0 23 0 48|26,9|0|0|gleich|
|993|fac_wx_bojenwart_eave_1|wexmoor_v2_bojenwart.png @ 16,48|11|11|16|39|3|3|3|5|0 0 0 13 0 0 13 13 0 0 0 0 0 0 13 12|48 19 0 0 35 0 0 0 35 0 0 0 0 0 48 60|18,9|0|0|gleich|
|994|fac_wx_bojenwart_wall_4|wexmoor_v2_bojenwart.png @ 16,0|4|4|19|44|4|1|1|0|0 0 0 23 0 0 0 0 0 0 0 0 9 9 28 18|23 13 12 12 9 12 24 10 10 10 22 10 12 10 12 23|50,7|0|0|gleich|
|995|fac_wx_bojenwart_window_0|wexmoor_v2_bojenwart.png @ 0,16|2|2|20|23|2|1|1|0|74 83 92 93 92 92 93 92 92 50 51 51 51 51 51 72|13 16 28 44 23 51 23 23 23 51 40 24 23 24 28 0|77,8|0|0|gleich|
|996|fac_wx_bojenwart_window_3|wexmoor_v2_bojenwart.png @ 64,16|1|1|19|16|2|1|1|0|71 94 94 71 94 94 71 94 94 94 94 94 94 94 94 71|0 20 28 23 28 23 23 19 23 23 28 24 28 28 24 0|87,9|0|0|gleich|
|997|fac_wx_bojenwart_wall_2|wexmoor_v2_bojenwart.png @ 0,0|3|3|21|34|4|1|1|0|0 13 13 42 26 26 42 32 32 14 42 42 62 42 14 12|60 23 48 23 23 23 0 24 24 23 23 24 15 48 13 48|37,7|0|0|gleich|
|998|fac_wx_bojenwart_wall_3|wexmoor_v2_bojenwart.png @ 0,0|4|4|21|34|4|1|1|0|0 13 13 42 26 26 42 32 32 14 42 42 62 42 14 12|60 23 48 23 23 23 0 24 24 23 23 24 15 48 13 48|40,4|0|0|gleich|
|999|fac_wx_bojenwart_window_5|wexmoor_v2_bojenwart.png @ 32,16|2|2|19|49|3|2|2|1|20 0 0 0 0 20 0 20 24 20 20 0 0 0 0 20|20 23 72 23 23 23 23 40 28 28 28 23 23 23 74 20|52,8|0|0|gleich|
|1000|fac_wx_bojenwart_wall_0|wexmoor_v2_bojenwart.png @ 0,0|2|2|21|34|4|1|1|0|0 13 13 42 26 26 42 32 32 14 42 42 62 42 14 12|60 23 48 23 23 23 0 24 24 23 23 24 15 48 13 48|53,9|0|0|gleich|
|1001|fac_wx_bojenwart_window_2|wexmoor_v2_bojenwart.png @ 64,16|2|2|19|16|2|1|1|0|71 94 94 71 94 94 71 94 94 94 94 94 94 94 94 71|0 20 28 23 28 23 23 19 23 23 28 24 28 28 24 0|75,7|0|0|gleich|
|1002|fac_wx_bojenwart_window_4|wexmoor_v2_bojenwart.png @ 16,16|1|1|18|22|3|1|1|0|25 24 29 29 29 41 41 41 41 41 29 29 29 41 29 29|12 28 28 28 23 23 28 28 0 0 28 44 19 28 28 16|75,9|0|0|gleich|
|1003|fac_wx_bojenwart_door_0|wexmoor_v2_bojenwart.png @ 0,32|1|1|18|20|2|1|1|0|16 16 0 0 0 0 0 0 0 0 0 0 19 24 12 0|82 38 0 32 19 29 11 16 18 18 18 18 20 29 13 93|55,7|0|0|gleich|
|1004|fac_wx_bojenwart_wall_1|wexmoor_v2_bojenwart.png @ 0,0|1|1|21|34|4|1|1|0|0 13 13 42 26 26 42 32 32 14 42 42 62 42 14 12|60 23 48 23 23 23 0 24 24 23 23 24 15 48 13 48|27,0|0|0|gleich|
|1005|fac_wx_bojenwart_wall_5|wexmoor_v2_bojenwart.png @ 32,0|1|1|18|43|4|1|1|0|13 0 30 94 94 94 94 105 94 50 50 105 105 105 58 35|48 23 48 31 23 23 23 45 24 23 24 65 47 72 23 15|29,4|0|0|gleich|
|1006|fac_wx_fischhalle_window_0|wexmoor_v2_fischhalle.png @ 0,16|2|2|15|29|2|2|2|1|0 0 0 12 16 0 12 5 0 12 13 0 0 0 0 16|16 16 16 109 100 82 100 109 58 100 100 100 70 13 16 0|21,3|0|0|gleich|
|1007|fac_wx_fischhalle_door_1|wexmoor_v2_fischhalle.png @ 16,32|1|1|18|25|3|1|1|0|12 12 0 0 0 16 0 0 16 0 12 12 13 0 12 12|12 24 0 62 30 22 22 31 13 13 31 30 83 44 20 12|28,6|0|0|gleich|
|1008|fac_wx_oberstadt_eave_0|wexmoor_v2_oberstadt.png @ 0,48|5|0|20|50|3|5|5|4|23 0 23 44 16 16 16 48 51 44 0 0 16 16 19 0|69 92 92 92 92 92 92 92 92 92 92 92 92 92 92 92|55,5|0|0|gleich|
|1009|fac_wx_ratshaus_eave_1|wexmoor_v2_ratshaus.png @ 16,48|4|4|16|28|3|3|3|2|0 0 0 19 0 25 25 28 0 0 0 25 153 50 94 0|50 50 50 50 93 41 50 41 74 50 41 84 41 50 23 50|43,6|0|0|gleich|
|1010|fac_wx_ratshaus_eave_0|wexmoor_v2_ratshaus.png @ 0,48|3|3|20|38|2|3|3|2|48 25 16 35 48 0 48 64 51 0 44 13 122 18 72 63|26 41 50 41 23 93 41 41 41 50 50 23 41 41 50 41|42,6|0|0|gleich|
|1011|fac_wx_akademie_eave_0|wexmoor_v2_akademie.png @ 0,48|4|0|20|36|3|2|2|1|0 0 8 0 25 0 0 28 0 0 0 0 19 0 0 0|117 117 117 117 125 125 125 117 117 125 125 117 117 117 117 117|62,6|0|0|gleich|
|1012|fac_wx_akademie_eave_1|wexmoor_v2_akademie.png @ 16,48|4|0|20|30|3|2|2|1|0 0 0 0 25 0 16 0 0 25 13 12 0 25 25 0|117 117 117 117 125 117 117 125 117 117 117 117 117 117 117 117|65,9|0|0|gleich|
|1013|fac_wx_lucent_eave_0|wexmoor_v2_lucent.png @ 0,48|3|0|26|23|2|1|1|0|0 20 20 0 16 0 24 0 22 8 38 13 50 58 32 21|21 8 84 17 15 15 10 25 115 29 17 17 25 128 0 0|33,2|0|0|gleich|
|1014|fac_wx_lucent_eave_1|wexmoor_v2_lucent.png @ 16,48|5|0|26|21|2|3|3|2|13 16 22 16 18 12 16 0 0 14 0 15 0 0 0 0|30 6 84 59 12 36 0 114 96 62 22 47 47 128 44 18|27,4|0|0|gleich|
|1015|fac_wx_wachhaus_eave_1|wexmoor_v2_wachhaus.png @ 16,48|5|0|10|48|3|2|2|2|0 0 25 19 0 0 0 0 0 13 0 0 12 0 19 0|73 73 73 73 73 73 73 73 57 73 73 73 73 73 73 73|68,1|0|0|gleich|
|1016|fac_wx_wachhaus_eave_0|wexmoor_v2_wachhaus.png @ 0,48|2|0|9|46|3|1|1|0|0 0 0 19 0 0 0 0 0 0 0 0 5 0 19 0|73 73 73 73 57 73 57 73 73 73 69 73 73 73 73 73|66,9|0|0|gleich|
|1017|fac_wx_glocke_eave_1|wexmoor_v2_glocke.png @ 16,48|5|5|24|14|2|3|3|2|0 8 0 0 0 0 0 20 0 0 0 0 23 50 0 0|33 117 117 94 117 69 117 117 73 117 117 73 117 117 117 33|58,4|0|0|gleich|
|1018|fac_wx_glocke_eave_0|wexmoor_v2_glocke.png @ 0,48|4|4|23|10|2|2|2|2|0 23 31 31 0 23 60 20 18 16 23 0 23 27 16 0|33 94 94 117 117 117 69 117 94 69 117 94 92 94 117 33|45,6|0|0|gleich|
|1019|fac_wx_oberstadt_wall_4|wexmoor_v2_oberstadt.png @ 16,0|2|0|16|59|3|1|1|0|6 0 0 0 23 0 32 0 20 44 71 0 23 20 0 19|99 64 125 146 133 80 153 102 39 131 58 131 109 125 64 74|67,3|0|0|gleich|
|1020|fac_wx_oberstadt_window_0|wexmoor_v2_oberstadt.png @ 0,16|1|0|24|8|2|1|1|0|59 75 51 95 71 71 75 51 95 71 51 71 71 51 28 55|23 30 13 23 20 28 32 32 72 51 44 44 28 44 109 19|81,0|0|0|gleich|
|1021|fac_wx_oberstadt_window_3|wexmoor_v2_oberstadt.png @ 64,16|1|0|21|31|3|1|1|0|19 0 0 28 0 0 20 0 20 0 0 0 0 0 0 13|29 0 26 13 53 71 60 23 32 61 61 11 0 64 72 0|65,7|0|0|gleich|
|1022|fac_wx_oberstadt_wall_2|wexmoor_v2_oberstadt.png @ 0,0|2|0|19|50|3|1|1|0|14 18 13 18 51 40 75 19 51 51 44 51 51 33 19 13|57 102 30 131 125 93 74 98 125 102 109 131 102 133 72 83|65,7|0|0|gleich|
|1023|fac_wx_oberstadt_window_6|wexmoor_v2_oberstadt.png @ 80,16|1|0|25|55|3|1|1|0|49 39 0 0 0 0 0 0 0 20 20 20 0 20 20 32|61 0 20 44 23 71 113 95 83 87 71 44 20 28 0 78|87,3|0|0|gleich|
|1024|fac_wx_ratshaus_window_5|wexmoor_v2_ratshaus.png @ 32,16|3|3|21|19|3|2|2|1|87 62 0 0 0 51 44 28 0 20 20 28 20 0 28 8|20 28 20 0 68 71 0 20 20 20 23 60 20 0 44 115|57,5|0|0|gleich|
|1025|fac_wx_ratshaus_wall_0|wexmoor_v2_ratshaus.png @ 0,0|3|3|20|30|2|1|1|0|22 51 125 69 24 87 115 55 95 87 87 131 102 102 51 24|57 125 115 92 30 143 143 135 92 135 143 135 143 115 54 58|83,0|0|0|gleich|
|1026|fac_wx_ratshaus_window_0|wexmoor_v2_ratshaus.png @ 0,16|1|1|21|11|2|1|1|0|23 72 75 75 79 79 95 95 71 40 51 60 79 79 102 102|36 87 96 39 0 20 44 122 178 109 44 20 0 62 83 115|83,7|0|0|gleich|
|1027|fac_wx_ratshaus_wall_5|wexmoor_v2_ratshaus.png @ 32,0|2|2|22|22|2|1|1|0|7 25 39 51 20 20 28 8 28 0 0 0 51 23 51 44|86 109 135 130 123 137 135 143 0 19 44 35 0 125 135 135|69,4|0|0|gleich|
|1028|fac_wx_akademie_window_0|wexmoor_v2_akademie.png @ 0,16|3|0|23|12|2|2|2|1|0 0 0 0 8 8 8 0 0 0 0 36 0 25 15 38|23 81 115 0 121 75 75 75 75 51 75 75 32 92 87 61|70,9|0|0|gleich|
|1029|fac_wx_akademie_window_2|wexmoor_v2_akademie.png @ 64,16|2|0|23|19|2|2|2|1|0 14 0 8 8 8 0 0 0 0 0 0 0 38 38 26|89 81 102 81 51 108 81 64 57 44 57 89 131 89 120 115|76,4|0|0|gleich|
|1030|fac_wx_akademie_window_6|wexmoor_v2_akademie.png @ 80,16|1|0|21|9|2|1|1|0|8 0 0 0 8 0 8 0 0 0 8 8 0 36 0 38|44 89 79 51 51 81 71 51 44 57 28 81 20 51 64 89|84,1|0|0|gleich|
|1031|fac_wx_akademie_wall_5|wexmoor_v2_akademie.png @ 32,0|1|0|22|19|2|1|1|0|5 0 20 8 23 8 0 20 0 0 0 20 0 0 15 11|56 34 100 109 109 100 72 109 64 102 109 109 108 24 96 59|64,4|0|0|gleich|
|1032|fac_wx_akademie_wall_4|wexmoor_v2_akademie.png @ 16,0|2|0|21|27|2|1|1|0|16 75 47 118 82 77 93 137 141 141 93 50 0 8 23 28|109 13 58 44 33 31 72 45 40 45 102 100 82 109 109 66|63,1|0|0|gleich|
|1033|fac_wx_lucent_window_0|wexmoor_v2_lucent.png @ 0,16|3|0|25|22|2|2|2|1|8 92 35 15 21 0 8 10 0 8 0 10 14 0 8 0|8 23 35 92 22 74 72 72 47 71 47 50 51 122 87 0|44,2|0|0|gleich|
|1034|fac_wx_lucent_window_1|wexmoor_v2_lucent.png @ 0,16|1|0|25|22|2|1|1|0|8 92 35 15 21 0 8 10 0 8 0 10 14 0 8 0|8 23 35 92 22 74 72 72 47 71 47 50 51 122 87 0|43,7|0|0|gleich|
|1035|fac_wx_lucent_wall_4|wexmoor_v2_lucent.png @ 16,0|3|0|16|98|6|1|1|0|0 0 0 0 0 0 0 30 40 20 20 35 12 0 0 12|12 32 26 42 42 47 47 47 47 47 42 32 32 26 26 0|53,0|0|0|gleich|
|1036|fac_wx_lucent_window_6|wexmoor_v2_lucent.png @ 80,16|1|0|22|10|2|1|1|0|20 0 30 0 14 21 14 21 12 0 0 6 0 6 14 15|0 0 0 35 108 16 31 30 9 49 17 16 135 14 0 35|33,4|0|0|gleich|
|1037|fac_wx_lucent_wall_1|wexmoor_v2_lucent.png @ 0,0|2|0|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|60,3|0|0|gleich|
|1038|fac_wx_lucent_window_5|wexmoor_v2_lucent.png @ 32,16|1|0|27|10|2|1|1|0|6 0 6 8 0 69 5 72 105 105 36 94 13 29 29 80|20 36 20 52 89 28 85 50 11 70 9 50 15 12 0 66|69,8|0|0|gleich|
|1039|fac_wx_wachhaus_window_1|wexmoor_v2_wachhaus.png @ 0,16|1|0|18|16|3|1|1|0|19 20 0 20 0 79 0 0 0 8 0 0 8 71 20 51|28 71 51 71 71 23 44 131 121 115 20 44 44 32 28 60|92,1|0|0|gleich|
|1040|fac_wx_wachhaus_wall_2|wexmoor_v2_wachhaus.png @ 0,0|2|0|17|43|3|1|1|0|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|66,3|0|0|gleich|
|1041|fac_wx_wachhaus_wall_5|wexmoor_v2_wachhaus.png @ 32,0|2|0|25|51|4|1|1|0|8 20 20 8 0 0 0 51 8 8 89 178 157 137 83 63|53 41 89 90 89 28 178 8 79 8 157 0 8 60 32 123|70,1|0|0|gleich|
|1042|fac_wx_wachhaus_window_5|wexmoor_v2_wachhaus.png @ 32,16|1|0|22|18|2|1|1|0|19 20 8 8 0 0 44 89 81 57 20 71 0 0 0 20|53 53 20 71 51 44 125 8 71 28 102 51 71 42 53 51|80,7|0|0|gleich|
|1043|fac_wx_wachhaus_window_4|wexmoor_v2_wachhaus.png @ 16,16|1|0|20|14|2|1|1|0|0 0 0 8 0 8 0 8 61 0 8 0 8 28 0 0|44 153 20 20 20 20 8 95 24 95 51 44 20 28 60 44|69,6|0|0|gleich|
|1044|fac_wx_wachhaus_window_0|wexmoor_v2_wachhaus.png @ 0,16|1|0|18|16|3|1|1|0|19 20 0 20 0 79 0 0 0 8 0 0 8 71 20 51|28 71 51 71 71 23 44 131 121 115 20 44 44 32 28 60|72,5|0|0|gleich|
|1045|fac_wx_wachhaus_wall_1|wexmoor_v2_wachhaus.png @ 0,0|2|0|17|43|3|1|1|0|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|70,9|0|0|gleich|
|1046|fac_wx_glocke_window_6|wexmoor_v2_glocke.png @ 80,16|1|1|22|18|2|1|1|0|0 23 23 44 0 23 20 20 23 44 23 23 0 23 9 0|12 75 72 95 109 86 92 98 115 55 72 72 115 115 75 12|66,4|0|0|gleich|
|1047|fac_wx_glocke_window_3|wexmoor_v2_glocke.png @ 64,16|3|3|23|24|3|1|1|0|12 16 16 28 23 0 0 20 20 0 40 51 19 44 0 0|12 40 95 55 48 92 86 109 74 95 92 95 72 58 40 0|57,8|0|0|gleich|
|1048|fac_wx_glocke_wall_5|wexmoor_v2_glocke.png @ 32,0|5|5|23|18|2|1|1|0|0 0 23 16 0 51 71 51 0 28 16 28 16 35 60 0|0 38 36 60 37 80 119 119 119 119 131 119 105 72 37 0|37,7|0|0|gleich|
|1049|fac_wx_glocke_window_0|wexmoor_v2_glocke.png @ 0,16|1|1|23|15|2|1|1|0|0 16 51 0 60 20 40 44 0 23 32 51 51 44 30 0|12 92 109 51 75 51 51 75 35 75 95 95 51 58 42 12|57,5|0|0|gleich|
|1050|fac_wx_glocke_window_2|wexmoor_v2_glocke.png @ 64,16|1|1|23|24|3|1|1|0|12 16 16 28 23 0 0 20 20 0 40 51 19 44 0 0|12 40 95 55 48 92 86 109 74 95 92 95 72 58 40 0|57,1|0|0|gleich|
|1051|fac_wx_glocke_wall_2|wexmoor_v2_glocke.png @ 0,0|5|5|19|37|2|4|3|3|0 28 71 28 44 40 71 0 24 0 23 23 40 0 12 0|0 48 38 50 36 38 36 23 36 70 34 22 40 53 36 0|35,6|0|0|gleich|
|1052|fac_wx_oberstadt_wall_5|wexmoor_v2_oberstadt.png @ 32,0|1|0|24|28|3|1|1|0|19 23 20 90 125 40 44 20 0 23 71 20 95 12 0 0|74 93 64 44 115 117 93 125 115 115 93 0 105 16 12 93|64,5|0|0|gleich|
|1053|fac_wx_oberstadt_door_0|wexmoor_v2_oberstadt.png @ 0,32|1|0|25|46|3|1|1|0|18 38 0 28 51 73 71 83 95 75 75 72 44 33 23 16|33 23 123 36 11 66 47 23 24 41 47 47 96 28 92 10|52,2|0|0|gleich|
|1054|fac_wx_oberstadt_wall_3|wexmoor_v2_oberstadt.png @ 0,0|1|0|19|50|3|1|1|0|14 18 13 18 51 40 75 19 51 51 44 51 51 33 19 13|57 102 30 131 125 93 74 98 125 102 109 131 102 133 72 83|55,3|0|0|gleich|
|1055|fac_wx_ratshaus_wall_4|wexmoor_v2_ratshaus.png @ 16,0|1|1|16|35|3|1|1|0|0 0 0 51 0 0 0 0 0 0 28 8 0 0 8 51|58 83 102 135 135 135 87 115 137 143 143 125 109 146 146 109|67,3|0|0|gleich|
|1056|fac_wx_ratshaus_wall_1|wexmoor_v2_ratshaus.png @ 0,0|2|2|20|30|2|1|1|0|22 51 125 69 24 87 115 55 95 87 87 131 102 102 51 24|57 125 115 92 30 143 143 135 92 135 143 135 143 115 54 58|74,8|0|0|gleich|
|1057|fac_wx_ratshaus_door_1|wexmoor_v2_ratshaus.png @ 16,32|1|1|24|12|2|1|1|0|23 0 28 8 0 8 60 32 0 0 20 44 28 32 0 18|92 108 12 20 20 145 117 47 98 98 133 0 23 72 38 51|53,0|0|0|gleich|
|1058|fac_wx_ratshaus_wall_2|wexmoor_v2_ratshaus.png @ 0,0|1|1|20|30|2|1|1|0|22 51 125 69 24 87 115 55 95 87 87 131 102 102 51 24|57 125 115 92 30 143 143 135 92 135 143 135 143 115 54 58|86,8|0|0|gleich|
|1059|fac_wx_akademie_wall_1|wexmoor_v2_akademie.png @ 0,0|4|0|22|25|2|2|2|1|13 0 47 79 42 71 64 71 71 81 71 0 51 89 51 64|58 58 93 98 72 102 109 98 45 29 72 45 15 117 122 109|60,0|0|0|gleich|
|1060|fac_wx_akademie_wall_3|wexmoor_v2_akademie.png @ 0,0|1|0|22|25|2|1|1|0|13 0 47 79 42 71 64 71 71 81 71 0 51 89 51 64|58 58 93 98 72 102 109 98 45 29 72 45 15 117 122 109|55,5|0|0|gleich|
|1061|fac_wx_akademie_door_1|wexmoor_v2_akademie.png @ 16,32|1|0|25|17|2|1|1|0|0 0 0 8 0 0 8 8 0 0 0 20 20 0 28 51|64 0 0 0 117 74 73 50 50 51 50 74 51 0 94 15|50,1|0|0|gleich|
|1062|fac_wx_akademie_wall_0|wexmoor_v2_akademie.png @ 0,0|1|0|22|25|2|1|1|0|13 0 47 79 42 71 64 71 71 81 71 0 51 89 51 64|58 58 93 98 72 102 109 98 45 29 72 45 15 117 122 109|58,6|0|0|gleich|
|1063|fac_wx_lucent_wall_3|wexmoor_v2_lucent.png @ 0,0|1|0|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|40,8|0|0|gleich|
|1064|fac_wx_lucent_wall_0|wexmoor_v2_lucent.png @ 0,0|2|0|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|43,2|0|0|gleich|
|1065|fac_wx_lucent_door_1|wexmoor_v2_lucent.png @ 16,32|1|0|18|10|2|1|1|0|8 15 35 15 5 6 15 23 0 8 21 15 8 6 35 5|18 8 35 15 0 9 9 9 9 18 50 58 0 21 8 21|46,0|0|0|gleich|
|1066|fac_wx_lucent_wall_2|wexmoor_v2_lucent.png @ 0,0|1|0|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|61,8|0|0|gleich|
|1067|fac_wx_wachhaus_wall_0|wexmoor_v2_wachhaus.png @ 0,0|1|0|17|43|3|1|1|0|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|64,1|0|0|gleich|
|1068|fac_wx_wachhaus_door_1|wexmoor_v2_wachhaus.png @ 16,32|1|0|24|38|3|1|1|0|20 0 8 0 28 0 0 8 8 0 20 0 9 13 26 10|92 113 160 72 24 38 26 58 38 38 38 50 123 63 72 108|52,8|0|0|gleich|
|1069|fac_wx_wachhaus_wall_3|wexmoor_v2_wachhaus.png @ 0,0|2|0|17|43|3|2|2|1|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|56,9|0|0|gleich|
|1070|fac_wx_glocke_wall_0|wexmoor_v2_glocke.png @ 0,0|1|1|19|37|2|1|1|0|0 28 71 28 44 40 71 0 24 0 23 23 40 0 12 0|0 48 38 50 36 38 36 23 36 70 34 22 40 53 36 0|30,1|0|0|gleich|
|1071|fac_wx_glocke_door_1|wexmoor_v2_glocke.png @ 16,32|1|1|23|12|2|1|1|0|0 33 71 40 44 20 0 0 51 44 58 24 14 9 6 12|0 22 52 71 35 42 0 94 94 33 40 10 94 108 80 12|36,7|0|0|gleich|
|1072|r_oberstadt_floor_48|R_oberstadt_tiles_v2.png @ 0,96|135|135|17|26|3|26|7|115|20 20 20 20 10 0 20 20 20 0 0 0 0 0 20 10|14 0 0 36 13 18 33 57 59 49 60 69 87 41 59 36|28,4|0|0|100|
|1073|r_oberstadt_floor_49|R_oberstadt_tiles_v2.png @ 16,96|133|133|18|26|3|24|7|113|22 23 44 10 51 87 6 60 95 18 24 102 12 10 20 10|0 36 51 0 24 16 24 0 74 20 10 24 0 51 0 12|31,8|0|0|100|
|1074|r_oberstadt_floor_50|R_oberstadt_tiles_v2.png @ 32,96|6|6|21|21|3|1|1|0|30 20 36 0 30 0 18 10 44 30 20 20 59 0 20 8|15 20 12 24 24 72 59 13 12 95 75 51 44 15 40 10|29,8|0|0|100|
|1075|r_oberstadt_floor_51|R_oberstadt_tiles_v2.png @ 48,96|6|6|21|16|2|1|1|0|20 0 14 0 15 20 36 13 13 55 0 20 0 0 0 18|40 14 22 44 95 115 122 35 20 13 70 85 36 30 12 10|35,5|0|0|100|
|1076|fac_wx_oberstadt_nacht_eave_0|wexmoor_v2_oberstadt_nacht.png @ 0,48|0|5|20|50|3|5|5|4|23 0 23 44 16 16 16 48 51 44 0 0 16 16 19 0|69 92 92 92 92 92 92 92 92 92 92 92 92 92 92 92|55,8|0|0|gleich|
|1077|fac_wx_akademie_nacht_eave_0|wexmoor_v2_akademie_nacht.png @ 0,48|0|4|20|36|3|2|2|1|0 0 8 0 25 0 0 28 0 0 0 0 19 0 0 0|117 117 117 117 125 125 125 117 117 125 125 117 117 117 117 117|62,9|0|0|gleich|
|1078|fac_wx_akademie_nacht_eave_1|wexmoor_v2_akademie_nacht.png @ 16,48|0|4|20|30|3|2|2|1|0 0 0 0 25 0 16 0 0 25 13 12 0 25 25 0|117 117 117 117 125 117 117 125 117 117 117 117 117 117 117 117|63,7|0|0|gleich|
|1079|fac_wx_lucent_nacht_eave_0|wexmoor_v2_lucent_nacht.png @ 0,48|0|3|26|23|2|1|1|0|0 20 20 0 16 0 24 0 22 8 38 13 50 58 32 21|21 8 84 17 15 15 10 25 115 29 17 17 25 128 0 0|32,3|0|0|gleich|
|1080|fac_wx_lucent_nacht_eave_1|wexmoor_v2_lucent_nacht.png @ 16,48|0|5|26|21|2|3|3|2|13 16 22 16 18 12 16 0 0 14 0 15 0 0 0 0|30 6 84 59 12 36 0 114 96 62 22 47 47 128 44 18|26,5|0|0|gleich|
|1081|fac_wx_wachhaus_nacht_eave_1|wexmoor_v2_wachhaus_nacht.png @ 16,48|0|5|10|48|3|2|2|2|0 0 25 19 0 0 0 0 0 13 0 0 12 0 19 0|73 73 73 73 73 73 73 73 57 73 73 73 73 73 73 73|68,5|0|0|gleich|
|1082|fac_wx_wachhaus_nacht_eave_0|wexmoor_v2_wachhaus_nacht.png @ 0,48|0|2|9|46|3|1|1|0|0 0 0 19 0 0 0 0 0 0 0 0 5 0 19 0|73 73 73 73 57 73 57 73 73 73 69 73 73 73 73 73|63,8|0|0|gleich|
|1083|fac_wx_oberstadt_nacht_wall_4|wexmoor_v2_oberstadt_nacht.png @ 16,0|0|2|16|59|3|1|1|0|6 0 0 0 23 0 32 0 20 44 71 0 23 20 0 19|99 64 125 146 133 80 153 102 39 131 58 131 109 125 64 74|67,6|0|0|gleich|
|1084|fac_wx_oberstadt_nacht_window_0|wexmoor_v2_oberstadt_nacht.png @ 0,16|0|1|23|26|3|1|1|0|10 51 75 115 73 71 51 62 73 95 73 62 46 75 44 51|20 35 10 23 0 20 23 28 28 32 23 23 0 23 44 69|83,7|0|0|gleich|
|1085|fac_wx_oberstadt_nacht_window_3|wexmoor_v2_oberstadt_nacht.png @ 64,16|0|1|21|17|2|1|1|0|51 23 23 32 0 0 0 20 0 23 0 0 0 0 32 75|51 18 13 13 23 23 20 23 28 0 75 24 13 44 72 75|67,4|0|0|gleich|
|1086|fac_wx_oberstadt_nacht_wall_2|wexmoor_v2_oberstadt_nacht.png @ 0,0|0|2|19|50|3|1|1|0|14 18 13 18 51 40 75 19 51 51 44 51 51 33 19 13|57 102 30 131 125 93 74 98 125 102 109 131 102 133 72 83|62,4|0|0|gleich|
|1087|fac_wx_oberstadt_nacht_window_6|wexmoor_v2_oberstadt_nacht.png @ 80,16|0|1|20|12|2|1|1|0|20 19 0 0 20 20 20 0 0 0 0 0 20 0 23 62|75 19 0 53 23 20 51 95 23 95 92 23 23 51 0 33|83,8|0|0|gleich|
|1088|fac_wx_akademie_nacht_window_0|wexmoor_v2_akademie_nacht.png @ 0,16|0|3|29|16|2|2|2|1|20 20 0 8 8 0 0 8 0 8 0 0 8 0 9 0|51 95 145 98 115 53 44 27 20 47 27 93 115 125 75 71|74,7|0|0|gleich|
|1089|fac_wx_akademie_nacht_window_2|wexmoor_v2_akademie_nacht.png @ 64,16|0|2|24|32|3|2|2|1|0 13 0 0 8 0 0 0 0 0 0 0 0 20 0 19|16 22 55 53 79 60 60 60 44 44 53 60 44 79 35 22|74,0|0|0|gleich|
|1090|fac_wx_akademie_nacht_window_6|wexmoor_v2_akademie_nacht.png @ 80,16|0|1|24|30|3|1|1|0|16 20 8 0 8 8 8 8 0 0 0 8 0 0 51 0|0 29 79 44 51 44 51 44 60 60 44 51 60 79 52 16|77,7|0|0|gleich|
|1091|fac_wx_akademie_nacht_wall_5|wexmoor_v2_akademie_nacht.png @ 32,0|0|1|22|19|2|1|1|0|5 0 20 8 23 8 0 20 0 0 0 20 0 0 15 11|56 34 100 109 109 100 72 109 64 102 109 109 108 24 96 59|63,3|0|0|gleich|
|1092|fac_wx_akademie_nacht_wall_4|wexmoor_v2_akademie_nacht.png @ 16,0|0|2|21|27|2|1|1|0|16 75 47 118 82 77 93 137 141 141 93 50 0 8 23 28|109 13 58 44 33 31 72 45 40 45 102 100 82 109 109 66|65,5|0|0|gleich|
|1093|fac_wx_lucent_nacht_window_0|wexmoor_v2_lucent_nacht.png @ 0,16|0|3|22|11|2|2|2|1|51 86 21 10 15 0 5 15 0 0 6 0 6 6 0 0|0 0 47 51 59 18 34 24 63 70 70 99 81 125 93 51|47,4|0|0|gleich|
|1094|fac_wx_lucent_nacht_window_1|wexmoor_v2_lucent_nacht.png @ 0,16|0|1|22|11|2|1|1|0|51 86 21 10 15 0 5 15 0 0 6 0 6 6 0 0|0 0 47 51 59 18 34 24 63 70 70 99 81 125 93 51|45,6|0|0|gleich|
|1095|fac_wx_lucent_nacht_wall_4|wexmoor_v2_lucent_nacht.png @ 16,0|0|3|16|98|6|1|1|0|0 0 0 0 0 0 0 30 40 20 20 35 12 0 0 12|12 32 26 42 42 47 47 47 47 47 42 32 32 26 26 0|55,3|0|0|gleich|
|1096|fac_wx_lucent_nacht_window_6|wexmoor_v2_lucent_nacht.png @ 80,16|0|1|20|47|2|1|1|0|26 0 12 12 12 30 26 32 12 26 14 14 20 20 14 20|14 15 15 42 102 98 98 42 92 21 93 47 87 0 0 32|35,3|0|0|gleich|
|1097|fac_wx_lucent_nacht_wall_1|wexmoor_v2_lucent_nacht.png @ 0,0|0|2|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|60,6|0|0|gleich|
|1098|fac_wx_lucent_nacht_window_5|wexmoor_v2_lucent_nacht.png @ 32,16|0|1|22|25|2|1|1|0|42 42 42 20 30 50 13 0 106 84 62 159 0 121 159 140|0 0 114 117 20 117 98 89 20 121 79 95 118 30 79 98|76,7|0|0|gleich|
|1099|fac_wx_wachhaus_nacht_window_1|wexmoor_v2_wachhaus_nacht.png @ 0,16|0|1|24|37|4|1|1|0|60 40 20 0 0 0 0 0 0 20 0 0 0 20 0 0|60 44 20 98 98 44 44 92 134 122 44 23 93 98 44 0|91,2|0|0|gleich|
|1100|fac_wx_wachhaus_nacht_wall_2|wexmoor_v2_wachhaus_nacht.png @ 0,0|0|2|17|43|3|1|1|0|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|65,7|0|0|gleich|
|1101|fac_wx_wachhaus_nacht_wall_5|wexmoor_v2_wachhaus_nacht.png @ 32,0|0|2|25|51|4|1|1|0|8 20 20 8 0 0 0 51 8 8 89 178 157 137 83 63|53 41 89 90 89 28 178 8 79 8 157 0 8 60 32 123|69,1|0|0|gleich|
|1102|fac_wx_wachhaus_nacht_window_5|wexmoor_v2_wachhaus_nacht.png @ 32,16|0|1|28|15|2|1|1|0|20 23 20 0 20 0 0 53 62 20 0 20 0 44 44 20|0 0 20 44 0 75 157 71 20 117 93 20 33 0 44 0|79,3|0|0|gleich|
|1103|fac_wx_wachhaus_nacht_window_4|wexmoor_v2_wachhaus_nacht.png @ 16,16|0|1|25|14|2|1|1|0|83 20 0 0 0 0 0 44 71 83 0 0 0 0 93 0|83 133 73 95 44 20 134 145 134 20 20 85 75 166 0 0|72,3|0|0|gleich|
|1104|fac_wx_wachhaus_nacht_window_0|wexmoor_v2_wachhaus_nacht.png @ 0,16|0|1|24|37|4|1|1|0|60 40 20 0 0 0 0 0 0 20 0 0 0 20 0 0|60 44 20 98 98 44 44 92 134 122 44 23 93 98 44 0|72,0|0|0|gleich|
|1105|fac_wx_wachhaus_nacht_wall_1|wexmoor_v2_wachhaus_nacht.png @ 0,0|0|2|17|43|3|1|1|0|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|70,2|0|0|gleich|
|1106|fac_wx_oberstadt_nacht_wall_5|wexmoor_v2_oberstadt_nacht.png @ 32,0|0|1|24|28|3|1|1|0|19 23 20 90 125 40 44 20 0 23 71 20 95 12 0 0|74 93 64 44 115 117 93 125 115 115 93 0 105 16 12 93|64,5|0|0|gleich|
|1107|fac_wx_oberstadt_nacht_door_0|wexmoor_v2_oberstadt_nacht.png @ 0,32|0|1|25|46|3|1|1|0|18 38 0 28 51 73 71 83 95 75 75 72 44 33 23 16|33 23 123 36 11 66 47 23 24 41 47 47 96 28 92 10|51,6|0|0|gleich|
|1108|fac_wx_oberstadt_nacht_wall_3|wexmoor_v2_oberstadt_nacht.png @ 0,0|0|1|19|50|3|1|1|0|14 18 13 18 51 40 75 19 51 51 44 51 51 33 19 13|57 102 30 131 125 93 74 98 125 102 109 131 102 133 72 83|55,3|0|0|gleich|
|1109|fac_wx_akademie_nacht_wall_1|wexmoor_v2_akademie_nacht.png @ 0,0|0|4|22|25|2|2|2|1|13 0 47 79 42 71 64 71 71 81 71 0 51 89 51 64|58 58 93 98 72 102 109 98 45 29 72 45 15 117 122 109|62,4|0|0|gleich|
|1110|fac_wx_akademie_nacht_wall_3|wexmoor_v2_akademie_nacht.png @ 0,0|0|1|22|25|2|1|1|0|13 0 47 79 42 71 64 71 71 81 71 0 51 89 51 64|58 58 93 98 72 102 109 98 45 29 72 45 15 117 122 109|54,6|0|0|gleich|
|1111|fac_wx_akademie_nacht_door_1|wexmoor_v2_akademie_nacht.png @ 16,32|0|1|25|17|2|1|1|0|0 0 0 8 0 0 8 8 0 0 0 20 20 0 28 51|64 0 0 0 117 74 73 50 50 51 50 74 51 0 94 15|49,7|0|0|gleich|
|1112|fac_wx_akademie_nacht_wall_0|wexmoor_v2_akademie_nacht.png @ 0,0|0|1|22|25|2|1|1|0|13 0 47 79 42 71 64 71 71 81 71 0 51 89 51 64|58 58 93 98 72 102 109 98 45 29 72 45 15 117 122 109|58,6|0|0|gleich|
|1113|fac_wx_lucent_nacht_wall_3|wexmoor_v2_lucent_nacht.png @ 0,0|0|1|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|44,8|0|0|gleich|
|1114|fac_wx_lucent_nacht_wall_0|wexmoor_v2_lucent_nacht.png @ 0,0|0|2|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|43,2|0|0|gleich|
|1115|fac_wx_lucent_nacht_door_1|wexmoor_v2_lucent_nacht.png @ 16,32|0|1|18|10|2|1|1|0|8 15 35 15 5 6 15 23 0 8 21 15 8 6 35 5|18 8 35 15 0 9 9 9 9 18 50 58 0 21 8 21|51,9|0|0|gleich|
|1116|fac_wx_lucent_nacht_wall_2|wexmoor_v2_lucent_nacht.png @ 0,0|0|1|18|98|6|1|1|0|0 0 0 0 0 0 12 39 53 87 28 23 28 19 72 108|26 42 134 134 159 134 134 134 106 134 134 134 134 125 134 134|71,0|0|0|gleich|
|1117|fac_wx_wachhaus_nacht_wall_0|wexmoor_v2_wachhaus_nacht.png @ 0,0|0|1|17|43|3|1|1|0|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|65,1|0|0|gleich|
|1118|fac_wx_wachhaus_nacht_door_1|wexmoor_v2_wachhaus_nacht.png @ 16,32|0|1|24|38|3|1|1|0|20 0 8 0 28 0 0 8 8 0 20 0 9 13 26 10|92 113 160 72 24 38 26 58 38 38 38 50 123 63 72 108|51,0|0|0|gleich|
|1119|fac_wx_wachhaus_nacht_wall_3|wexmoor_v2_wachhaus_nacht.png @ 0,0|0|2|17|43|3|2|2|1|123 71 71 102 28 28 102 8 20 133 0 57 44 51 20 44|51 51 60 51 5 8 8 0 123 28 8 51 89 20 20 115|60,5|0|0|gleich|
|1120|fac_wx_pfahlhaus_eave_0|wexmoor_v2_pfahlhaus.png @ 0,48|2|0|15|15|2|2|2|1|0 13 13 0 0 0 0 49 0 14 0 12 0 0 0 0|28 17 20 20 20 17 42 20 20 17 30 17 20 17 17 28|28,0|0|0|gleich|
|1121|fac_wx_pfahlhaus_eave_1|wexmoor_v2_pfahlhaus.png @ 16,48|2|0|16|13|2|2|2|1|17 13 13 12 0 0 13 0 14 15 12 0 0 0 0 0|48 20 20 17 17 20 20 42 52 17 17 30 13 52 50 30|30,2|0|0|gleich|
|1122|fac_wx_schilfhuette_eave_1|wexmoor_v2_schilfhuette.png @ 16,48|3|3|14|9|2|2|2|1|59 57 36 26 5 16 16 16 42 62 50 35 35 0 0 0|36 95 95 95 80 75 75 75 75 75 129 59 95 95 80 95|44,6|0|0|gleich|
|1123|fac_wx_schilfhuette_eave_0|wexmoor_v2_schilfhuette.png @ 0,48|1|1|13|44|4|1|1|0|0 0 0 0 0 0 0 0 59 42 62 42 36 0 34 0|75 80 75 80 59 75 75 59 103 75 75 75 65 103 80 75|43,9|0|0|gleich|
|1124|fac_wx_pfahlhaus_wall_3|wexmoor_v2_pfahlhaus.png @ 0,0|1|0|15|13|2|1|1|0|0 12 16 35 0 36 36 74 92 36 12 23 28 64 0 10|6 10 8 16 8 16 0 0 0 10 0 0 16 30 6 16|33,7|0|0|gleich|
|1125|fac_wx_pfahlhaus_window_4|wexmoor_v2_pfahlhaus.png @ 16,16|1|0|12|59|4|1|1|0|0 12 12 12 12 0 0 12 12 0 0 0 0 0 0 12|0 16 14 16 13 10 16 15 16 0 15 0 21 16 21 12|30,9|0|0|gleich|
|1126|fac_wx_pfahlhaus_door_0|wexmoor_v2_pfahlhaus.png @ 0,32|1|0|15|14|2|1|1|0|0 0 0 0 18 26 18 26 13 13 26 13 10 0 8 10|6 16 83 36 83 40 71 36 71 40 71 40 0 70 36 16|35,2|0|0|gleich|
|1127|fac_wx_pfahlhaus_wall_5|wexmoor_v2_pfahlhaus.png @ 32,0|1|0|15|39|2|1|1|0|6 0 47 42 35 20 30 20 20 20 15 15 0 8 20 8|15 6 42 18 16 0 0 10 0 0 0 0 0 30 0 16|24,5|0|0|gleich|
|1128|fac_wx_schilfhuette_wall_4|wexmoor_v2_schilfhuette.png @ 16,0|1|1|13|6|2|1|1|0|0 14 14 30 38 14 26 20 84 58 0 70 95 13 30 26|33 95 75 33 103 129 129 103 80 57 65 80 129 33 95 59|50,8|0|0|gleich|
|1129|fac_wx_schilfhuette_door_0|wexmoor_v2_schilfhuette.png @ 0,32|1|1|19|16|2|1|1|0|0 35 35 19 19 30 30 50 30 30 12 49 50 0 20 30|0 35 12 0 62 42 42 42 0 42 26 47 83 0 58 30|35,6|0|0|gleich|
|1130|fac_wx_schilfhuette_window_4|wexmoor_v2_schilfhuette.png @ 16,16|1|1|14|12|2|1|1|0|0 0 0 13 0 84 0 0 0 0 0 12 30 0 0 12|0 20 12 58 54 49 38 58 21 35 54 70 84 14 0 12|35,6|0|0|gleich|
|1131|fac_wx_schilfhuette_wall_1|wexmoor_v2_schilfhuette.png @ 0,0|1|1|13|12|2|1|1|0|0 42 70 70 12 32 70 38 30 30 30 50 35 30 30 30|45 75 33 103 75 59 59 129 95 45 80 80 80 129 95 75|48,6|0|0|gleich|
|1132|fac_wx_fischerhaus_wall_0|wexmoor_v2_fischerhaus.png @ 0,0|1|1|14|26|3|1|1|0|64 16 0 9 22 42 44 64 44 8 42 44 20 22 13 9|64 64 94 82 64 64 106 66 24 64 106 70 66 66 42 9|51,3|0|0|gleich|
|1133|fac_wx_fischerhaus_window_1|wexmoor_v2_fischerhaus.png @ 0,16|1|1|17|15|2|1|1|0|36 8 12 41 41 41 41 29 29 36 62 60 62 36 29 41|106 58 66 44 41 64 66 106 66 94 47 44 47 106 42 31|38,1|0|0|gleich|
|1134|fac_wx_fischerhaus_door_1|wexmoor_v2_fischerhaus.png @ 16,32|1|1|17|22|2|1|1|0|14 0 0 35 38 35 60 41 60 29 48 24 0 0 0 0|14 20 106 24 122 93 93 93 93 93 93 109 106 0 20 0|42,9|0|0|gleich|
|1135|fac_wx_torfschuppen_eave_0|wexmoor_v2_torfschuppen.png @ 0,48|3|3|17|11|1|3|3|2|0 0 0 0 0 0 0 0 75 12 0 12 41 12 32 41|33 73 33 57 57 65 75 103 98 65 65 59 57 57 73 73|25,9|0|0|gleich|
|1136|fac_wx_torfschuppen_eave_1|wexmoor_v2_torfschuppen.png @ 16,48|1|1|15|16|2|1|1|0|33 33 12 42 70 0 41 0 41 41 12 41 70 12 41 25|0 57 57 73 57 57 57 57 69 57 57 57 73 73 69 57|37,6|0|0|gleich|
|1137|fac_wx_torfschuppen_wall_4|wexmoor_v2_torfschuppen.png @ 16,0|1|1|15|16|2|1|1|0|0 83 83 42 83 83 26 42 62 62 62 83 62 47 62 83|33 69 33 103 103 65 59 75 75 75 57 57 57 57 45 115|38,2|0|0|gleich|
|1138|fac_wx_torfschuppen_window_5|wexmoor_v2_torfschuppen.png @ 32,16|1|1|17|16|2|1|1|0|41 12 25 25 12 41 12 25 12 26 0 25 60 25 12 41|0 0 0 10 0 9 9 19 29 31 8 0 0 0 0 0|29,3|0|0|gleich|
|1139|fac_wx_torfschuppen_door_1|wexmoor_v2_torfschuppen.png @ 16,32|1|1|10|43|2|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 50 0 0 20 30 20 20 20 18 8 8 20 0 0 0|27,3|0|0|gleich|
|1140|fac_wx_torfschuppen_wall_3|wexmoor_v2_torfschuppen.png @ 0,0|1|1|13|23|2|1|1|0|0 22 36 38 20 12 0 14 11 32 14 12 14 11 18 18|75 33 75 73 73 73 57 73 73 73 73 75 75 73 73 57|38,9|0|0|gleich|
|1141|fac_wx_pfahlhaus_nacht_eave_0|wexmoor_v2_pfahlhaus_nacht.png @ 0,48|0|2|15|15|2|2|2|1|0 13 13 0 0 0 0 49 0 14 0 12 0 0 0 0|28 17 20 20 20 17 42 20 20 17 30 17 20 17 17 28|28,6|0|0|gleich|
|1142|fac_wx_pfahlhaus_nacht_eave_1|wexmoor_v2_pfahlhaus_nacht.png @ 16,48|0|2|16|13|2|2|2|1|17 13 13 12 0 0 13 0 14 15 12 0 0 0 0 0|48 20 20 17 17 20 20 42 52 17 17 30 13 52 50 30|30,2|0|0|gleich|
|1143|fac_wx_pfahlhaus_nacht_wall_3|wexmoor_v2_pfahlhaus_nacht.png @ 0,0|0|1|15|13|2|1|1|0|0 12 16 35 0 36 36 74 92 36 12 23 28 64 0 10|6 10 8 16 8 16 0 0 0 10 0 0 16 30 6 16|36,3|0|0|gleich|
|1144|fac_wx_pfahlhaus_nacht_window_4|wexmoor_v2_pfahlhaus_nacht.png @ 16,16|0|1|16|28|3|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 5 6 13 14 13 14 13 0 14 5 0 0 0|35,9|0|0|gleich|
|1145|fac_wx_pfahlhaus_nacht_door_0|wexmoor_v2_pfahlhaus_nacht.png @ 0,32|0|1|15|14|2|1|1|0|0 0 0 0 18 26 18 26 13 13 26 13 10 0 8 10|6 16 83 36 83 40 71 36 71 40 71 40 0 70 36 16|36,9|0|0|gleich|
|1146|fac_wx_pfahlhaus_nacht_wall_5|wexmoor_v2_pfahlhaus_nacht.png @ 32,0|0|1|15|39|2|1|1|0|6 0 47 42 35 20 30 20 20 20 15 15 0 8 20 8|15 6 42 18 16 0 0 10 0 0 0 0 0 30 0 16|24,5|0|0|gleich|
|1147|r_akademie_wallTop_4|R_innen_wexmoor_v2.png @ 64,0|71|71|10|38|2|71|24|70|23 0 0 0 13 21 13 0 0 0 23 35 0 20 6 0|23 0 26 14 20 50 14 20 20 20 20 0 14 30 38 0|16,7|0|0|87,5|
|1148|r_akademie_wallFace_5|R_innen_wexmoor_v2.png @ 80,0|38|38|12|21|2|22|22|33|58 84 26 35 5 5 5 44 0 6 14 47 26 0 35 64|26 0 20 20 20 20 35 20 20 20 20 20 20 20 14 20|26,0|0|0|91,41|
|1149|r_akademie_floor_2|R_innen_wexmoor_v2.png @ 32,0|29|29|9|24|3|5|3|11|0 10 0 35 6 35 22 44 21 22 0 16 0 0 8 0|8 22 10 15 20 35 8 15 35 14 8 0 22 0 0 8|17,7|0|0|99,22|
|1150|r_akademie_floor_3|R_innen_wexmoor_v2.png @ 48,0|42|42|11|16|2|6|3|20|0 12 12 10 8 0 0 8 0 8 8 0 0 0 0 13|0 25 25 6 0 15 0 8 15 8 6 15 0 26 25 13|16,6|0|0|99,22|
|1151|r_akademie_floor_1|R_innen_wexmoor_v2.png @ 16,0|42|42|10|12|3|6|3|19|16 30 0 8 6 30 16 21 0 0 16 32 0 21 26 30|20 8 10 23 10 30 8 8 12 22 10 11 18 30 8 6|17,9|0|0|99,22|
|1152|r_akademie_floor_0|R_innen_wexmoor_v2.png @ 0,0|40|40|10|16|2|6|4|17|16 20 42 47 6 38 22 13 5 11 22 22 42 32 11 0|6 18 0 12 13 0 21 16 22 5 35 21 38 14 21 10|19,4|0|0|99,61|
|1153|r_lucent_wallTop_12|R_innen_wexmoor_v2.png @ 64,16|38|38|16|47|3|38|14|37|20 23 22 18 0 16 23 23 0 0 0 0 0 0 0 16|40 28 28 51 73 51 73 51 51 73 40 40 51 73 40 71|46,0|0|0|100|
|1154|r_lucent_wallFace_13|R_innen_wexmoor_v2.png @ 80,16|12|12|23|24|2|12|12|11|122 93 47 47 28 53 31 47 108 122 0 75 9 33 16 0|23 23 94 94 94 105 105 105 105 122 94 94 105 94 94 105|65,7|0|0|100|
|1155|r_lucent_floor_9|R_innen_wexmoor_v2.png @ 16,16|11|11|10|135|4|3|2|5|19 0 0 0 0 19 19 0 19 0 19 19 19 19 19 19|0 0 0 19 22 25 25 0 0 0 19 0 0 0 0 0|24,0|0|0|99,22|
|1156|r_lucent_floor_8|R_innen_wexmoor_v2.png @ 0,16|22|22|9|66|4|11|4|19|0 0 0 0 0 0 0 0 0 0 0 19 0 0 0 0|0 0 0 0 0 0 19 19 19 44 22 25 19 0 0 0|17,0|0|0|100|
|1157|r_lucent_floor_10|R_innen_wexmoor_v2.png @ 32,16|11|11|10|52|4|5|3|6|0 0 0 0 0 0 0 0 0 0 19 19 0 19 0 0|0 19 19 19 0 0 19 19 0 0 0 22 19 19 0 0|19,3|0|0|100|
|1158|r_lucent_floor_11|R_innen_wexmoor_v2.png @ 48,16|9|9|17|21|3|2|2|1|0 0 19 19 35 29 19 0 0 19 0 0 19 19 0 0|0 19 0 0 0 0 19 17 0 0 17 0 0 0 12 0|26,2|0|0|98,83|
|1159|r_vergessmoor_ghost_4|R_vergessmoor_tiles_v2.png @ 64,0|21|21|6|197|6|1|1|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 12 12 12 0 0 0 0 0 0 0 0|16,2|0|0|100|
|1160|r_vergessmoor_water_2|R_vergessmoor_tiles_v2.png @ 32,0|69|69|3|228|6|2|2|7|0 0 0 0 0 12 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|16,8|0|0|100|
|1161|r_vergessmoor_water_0|R_vergessmoor_tiles_v2.png @ 0,0|47|47|2|232|6|2|2|3|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|15,8|0|0|100|
|1162|r_vergessmoor_water_1|R_vergessmoor_tiles_v2.png @ 16,0|51|51|2|198|5|3|2|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|15,9|0|0|100|
|1163|r_vergessmoor_water_3|R_vergessmoor_tiles_v2.png @ 48,0|49|49|2|202|5|2|2|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|15,9|0|0|100|
|1164|r_vergessmoor_floor_6|R_vergessmoor_tiles_v2.png @ 96,0|21|21|10|74|4|4|4|7|0 0 0 0 0 0 42 47 12 42 35 47 47 25 0 0|0 0 12 12 0 0 0 0 0 12 0 0 0 0 0 0|14,6|0|0|100|
|1165|r_vergessmoor_floor_7|R_vergessmoor_tiles_v2.png @ 112,0|12|12|10|69|3|2|2|2|0 0 0 0 0 12 18 6 12 0 8 12 0 10 12 0|0 0 0 0 0 0 0 0 0 0 0 0 12 12 0 0|14,0|0|0|100|
|1166|r_vergessmoor_floor_9|R_vergessmoor_tiles_v2.png @ 16,16|16|16|12|74|3|2|2|1|0 0 0 0 26 62 26 26 12 47 0 0 0 0 0 0|0 0 25 25 0 0 0 0 0 0 0 25 25 0 0 0|14,0|0|0|100|
|1167|r_vergessmoor_floor_8|R_vergessmoor_tiles_v2.png @ 0,16|23|23|9|75|5|3|3|6|0 0 0 0 0 12 14 14 53 42 0 42 65 47 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|14,1|0|0|100|
|1168|r_wachhaus_wallTop_20|R_innen_wexmoor_v2.png @ 64,32|228|228|20|64|3|122|32|260|25 0 20 23 7 0 0 0 0 0 0 0 20 10 0 0|25 20 14 20 14 20 14 20 14 14 14 13 20 14 14 0|19,2|0|0|98,05|
|1169|r_wachhaus_wallFace_21|R_innen_wexmoor_v2.png @ 80,32|82|82|25|29|2|15|15|69|0 23 16 58 73 27 23 131 105 85 75 75 58 6 39 5|14 14 14 14 14 14 14 14 14 14 14 14 13 13 13 13|37,8|0|0|98,44|
|1170|r_wachhaus_floor_17|R_innen_wexmoor_v2.png @ 16,32|193|193|13|192|4|12|7|121|0 0 0 17 0 0 0 4 0 22 28 0 0 0 0 0|0 0 0 0 28 17 0 17 0 0 0 0 0 0 0 0|10,9|0|0|100|
|1171|r_wachhaus_floor_16|R_innen_wexmoor_v2.png @ 0,32|232|232|17|84|4|26|8|172|0 0 0 12 13 0 0 0 0 0 0 0 0 0 0 0|0 25 25 25 0 0 12 0 0 48 0 25 25 25 0 0|11,5|0|0|98,83|
|1172|r_wachhaus_floor_18|R_innen_wexmoor_v2.png @ 32,32|201|201|15|86|3|14|5|113|0 0 0 9 17 19 0 13 13 13 28 19 0 19 19 19|9 19 17 34 17 0 17 19 30 17 9 19 17 0 0 17|14,7|0|0|96,09|
|1173|r_wachhaus_floor_19|R_innen_wexmoor_v2.png @ 48,32|21|21|18|21|3|2|2|1|19 0 0 0 0 0 48 28 0 13 19 0 13 25 19 19|0 0 48 19 0 0 0 23 17 19 30 50 17 17 19 0|13,9|0|0|93,75|
|1174|r_leuchtturm_wallTop_8|R_leuchtturm_tiles_v2.png @ 0,16|127|127|21|14|3|9|9|102|15 16 0 0 18 17 13 19 0 0 38 20 0 0 0 0|11 18 13 16 18 0 13 10 10 0 18 18 0 24 23 22|17,8|0|0|gleich|
|1175|r_leuchtturm_wallFace_9|R_leuchtturm_tiles_v2.png @ 16,16|110|110|26|6|2|9|9|74|0 0 0 0 0 0 0 20 20 0 0 20 13 6 13 0|13 12 20 5 24 18 12 23 7 10 16 24 20 18 10 13|13,4|0|0|gleich|
|1176|r_leuchtturm_niche_19|R_leuchtturm_tiles_v2.png @ 48,32|17|17|20|11|2|2|2|2|0 16 20 17 0 24 13 20 0 0 0 17 0 0 12 24|13 10 9 0 20 0 35 0 0 20 22 0 9 0 18 12|20,3|0|0|gleich|
|1177|r_leuchtturm_floor_2|R_leuchtturm_tiles_v2.png @ 32,0|154|154|15|19|2|5|4|45|0 9 10 20 20 40 13 23 0 24 51 9 20 64 0 24|58 51 42 118 135 75 75 40 40 92 83 42 70 81 66 82|50,5|0|0|100|
|1178|r_leuchtturm_floor_1|R_leuchtturm_tiles_v2.png @ 16,0|182|182|17|23|2|5|4|76|0 16 10 19 18 20 20 20 20 42 0 64 16 44 47 20|38 60 58 133 133 94 109 122 17 51 66 82 26 109 82 58|50,0|0|0|100|
|1179|r_leuchtturm_floor_0|R_leuchtturm_tiles_v2.png @ 0,0|172|172|21|7|2|10|6|64|20 71 57 14 29 50 51 58 30 105 122 122 44 35 35 28|94 94 36 30 30 58 105 109 82 122 122 122 42 77 93 102|56,9|0|0|100|
|1180|r_leuchtturm_floor_3|R_leuchtturm_tiles_v2.png @ 48,0|172|172|21|13|2|8|4|79|0 57 74 20 29 18 15 51 71 50 71 82 63 23 0 13|57 40 109 92 145 134 94 109 82 109 80 94 58 28 105 69|53,8|0|0|100|
|1181|r_leuchtturm_ring_6|R_leuchtturm_tiles_v2.png @ 96,0|20|20|14|22|2|2|2|2|0 9 18 19 35 13 26 13 0 17 66 26 22 23 25 47|82 93 42 35 66 66 82 42 58 66 60 14 23 38 44 35|38,8|0|0|gleich|
|1182|r_leuchtturm_ring_4|R_leuchtturm_tiles_v2.png @ 64,0|19|19|14|27|2|2|2|1|11 16 35 19 22 18 13 22 23 19 17 25 0 42 25 23|28 58 133 16 25 20 42 60 66 82 48 35 82 58 82 58|47,2|0|0|gleich|
|1183|r_leuchtturm_glow_26|R_leuchtturm_tiles_v2.png @ 32,48|2|2|16|10|1|1|1|0|6 8 8 15 0 0 10 0 15 23 15 8 12 0 20 10|0 8 8 8 15 0 15 0 8 0 0 0 0 0 8 16|31,7|0|0|gleich|
|1184|r_leuchtturm_glow_27|R_leuchtturm_tiles_v2.png @ 48,48|3|3|22|7|1|1|1|0|0 16 0 15 23 23 49 55 42 36 20 15 15 20 70 36|36 20 28 20 75 15 15 23 15 12 28 0 15 8 15 0|40,6|0|0|gleich|
|1185|r_leuchtturm_glow_24|R_leuchtturm_tiles_v2.png @ 0,48|5|5|18|9|2|1|1|0|6 30 6 21 23 15 20 15 47 75 28 0 28 0 15 0|0 10 0 21 0 23 23 36 0 22 20 8 55 23 0 6|39,6|0|0|gleich|
|1186|r_leuchtturm_glow_25|R_leuchtturm_tiles_v2.png @ 16,48|6|6|20|7|2|1|1|0|6 8 15 28 15 30 10 15 8 28 23 0 20 8 28 16|0 15 0 8 0 0 0 8 8 8 23 23 15 0 0 10|39,4|0|0|gleich|
|1187|r_leuchtturm_sand_31|R_leuchtturm_tiles_v2.png @ 112,48|7|7|27|7|2|2|2|2|0 20 13 10 36 41 38 10 58 40 63 0 42 59 46 46|24 60 106 58 20 98 81 18 22 42 74 70 82 82 71 71|40,8|0|0|gleich|
|1188|r_leuchtturm_sand_30|R_leuchtturm_tiles_v2.png @ 96,48|13|13|23|7|1|4|3|6|13 71 16 12 5 50 36 71 38 22 0 0 51 98 38 46|58 77 64 13 0 29 16 5 0 12 29 29 31 29 12 24|35,9|0|0|gleich|
|1189|s_salzwatt_deep_21|S_salzwatt_tiles_v2.png @ 80,32|18|18|8|151|3|2|2|2|0 12 0 12 12 0 0 12 0 0 0 0 12 0 12 0|0 12 12 12 12 12 12 16 37 37 16 0 0 12 12 0|12,4|0|0|100|
|1190|s_salzwatt_water_31|S_salzwatt_tiles_v2.png @ 112,48|210|210|6|36|3|5|5|60|0 0 0 0 0 5 12 0 0 0 5 0 5 12 12 0|0 16 5 35 35 5 5 5 0 5 23 56 23 23 16 0|16,9|0|0|100|
|1191|s_salzwatt_water_30|S_salzwatt_tiles_v2.png @ 96,48|202|202|6|102|3|6|6|49|44 44 0 0 0 0 23 0 5 0 12 0 16 12 16 23|5 12 5 23 23 23 16 16 5 0 0 5 16 44 44 25|20,1|0|0|100|
|1192|s_salzwatt_deep_20|S_salzwatt_tiles_v2.png @ 64,32|18|18|3|184|4|2|2|2|5 0 0 0 0 0 0 0 0 12 12 0 0 12 12 0|16 12 12 0 0 0 0 12 12 12 0 0 0 12 12 12|11,0|0|0|100|
|1193|s_salzwatt_floor_2|S_salzwatt_tiles_v2.png @ 32,0|246|246|9|32|2|8|5|74|0 0 8 8 0 15 15 0 0 15 15 8 15 10 0 0|8 15 8 0 8 15 15 0 8 8 0 15 8 0 0 8|14,5|0|0|99,22|
|1194|s_salzwatt_floor_3|S_salzwatt_tiles_v2.png @ 48,0|232|232|14|20|2|8|4|81|0 0 21 0 15 0 15 0 22 0 28 0 20 0 15 8|10 22 22 22 28 22 28 28 28 28 10 10 10 15 0 15|16,5|0|0|99,22|
|1195|s_salzwatt_floor_1|S_salzwatt_tiles_v2.png @ 16,0|237|237|11|24|2|6|4|78|0 15 8 0 0 8 0 22 0 10 0 0 0 0 0 0|0 15 8 15 15 15 0 15 15 0 0 0 0 15 0 0|14,6|0|0|100|
|1196|s_salzwatt_floor_0|S_salzwatt_tiles_v2.png @ 0,0|245|245|9|64|3|11|5|88|15 0 0 0 10 15 0 15 15 8 0 0 10 15 15 0|15 8 0 0 0 10 21 35 15 15 0 15 10 0 0 0|14,5|0|0|100|
|1197|s_salzwatt_stakes_23|S_salzwatt_tiles_v2.png @ 112,32|43|43|22|32|3|2|2|3|20 0 20 0 0 0 0 0 0 0 0 0 0 0 0 0|137 137 137 137 153 137 137 137 137 137 160 144 137 137 137 117|68,1|0|0|gleich|
|1198|s_salzwatt_sand_7|S_salzwatt_tiles_v2.png @ 112,0|24|24|18|20|2|1|1|0|108 122 152 125 131 115 131 92 92 87 115 0 110 87 59 15|115 64 51 95 131 138 131 92 9 51 110 131 87 152 64 23|63,0|0|0|96,48|
|1199|s_salzwatt_debris_22|S_salzwatt_tiles_v2.png @ 96,32|19|19|18|18|2|1|1|0|110 23 110 30 15 15 0 64 59 15 8 10 8 21 0 87|0 16 21 0 0 15 10 15 94 14 110 135 26 38 0 23|29,6|0|0|gleich|
|1200|s_salzwatt_sand_4|S_salzwatt_tiles_v2.png @ 64,0|24|24|15|30|2|1|1|0|0 0 38 0 23 0 40 15 23 83 146 138 143 87 0 110|15 23 0 8 0 0 20 8 44 87 21 0 0 0 10 125|31,1|0|0|97,27|
|1201|s_salzwatt_sand_5|S_salzwatt_tiles_v2.png @ 80,0|11|11|17|25|2|1|1|0|8 87 138 131 125 131 143 8 131 30 131 131 64 131 15 72|92 8 18 8 87 87 51 92 110 59 18 0 8 18 10 15|45,5|0|0|98,44|
|1202|s_salzwatt_sand_6|S_salzwatt_tiles_v2.png @ 96,0|22|22|16|13|2|2|2|1|9 44 0 0 20 8 0 20 8 23 44 23 13 15 102 59|19 29 102 138 108 102 143 15 64 131 143 135 131 95 92 87|76,6|0|0|96,09|
|1203|s_salzwatt_path_26|S_salzwatt_tiles_v2.png @ 32,48|23|23|16|18|3|3|3|8|15 106 54 36 28 40 58 18 70 50 38 58 38 13 18 18|38 50 58 30 20 40 71 38 18 50 50 71 38 71 36 8|31,6|0|0|100|
|1204|s_salzwatt_path_27|S_salzwatt_tiles_v2.png @ 48,48|15|15|15|27|3|3|3|4|12 0 14 42 47 47 0 71 35 36 62 35 22 0 13 0|58 50 58 30 45 40 71 58 30 58 50 58 38 58 20 50|29,6|0|0|100|
|1205|s_salzwatt_path_24|S_salzwatt_tiles_v2.png @ 0,48|16|16|16|18|3|2|2|4|23 0 0 0 20 12 0 12 0 20 35 12 13 0 0 0|58 30 44 35 28 28 50 38 30 58 71 71 50 40 45 35|27,6|0|0|100|
|1206|s_salzwatt_path_25|S_salzwatt_tiles_v2.png @ 16,48|15|15|16|18|2|4|4|5|12 0 8 0 0 13 0 15 0 30 0 0 0 0 13 13|58 35 50 58 58 38 58 50 21 30 40 71 50 30 50 38|29,2|0|0|100|
|1207|v_glocke_wallTop_4|V_01_glocke_tiles.png @ 64,0|69|69|14|15|3|69|20|82|0 29 29 45 22 23 4 24 0 0 22 18 24 22 22 0|0 0 4 0 19 0 0 4 4 0 4 4 0 0 0 0|17,2|0|0|100|
|1208|v_glocke_porthole_18|V_01_glocke_tiles.png @ 32,32|6|6|14|20|2|2|2|2|0 0 19 0 23 23 15 26 0 15 0 15 15 0 23 19|0 0 19 0 4 19 0 0 0 19 0 0 0 23 19 19|16,8|0|0|gleich|
|1209|v_glocke_wallFace_5|V_01_glocke_tiles.png @ 80,0|12|12|9|30|2|3|3|6|0 0 0 19 19 19 19 0 0 0 15 19 15 15 0 0|26 23 45 61 45 45 45 30 26 45 45 45 45 23 45 26|25,8|0|0|100|
|1210|v_glocke_floor_1|V_01_glocke_tiles.png @ 16,0|16|16|14|63|3|3|2|5|0 25 0 0 25 0 0 25 23 25 0 15 0 0 0 0|0 25 0 33 47 33 33 33 0 0 0 0 0 33 33 0|32,1|0|0|100|
|1211|v_glocke_floor_0|V_01_glocke_tiles.png @ 0,0|27|27|9|15|2|8|5|17|0 19 19 13 19 0 8 23 21 19 0 23 0 0 15 19|19 0 19 19 19 18 18 18 19 30 20 8 18 19 0 0|20,4|0|0|100|
|1212|v_glocke_floor_2|V_01_glocke_tiles.png @ 32,0|16|16|10|30|2|4|2|5|0 8 18 30 21 18 0 0 21 0 0 0 0 18 0 8|0 0 0 7 0 18 0 18 18 0 0 18 0 18 18 8|19,1|0|0|100|
|1213|v_glocke_floor_3|V_01_glocke_tiles.png @ 48,0|19|19|9|50|3|6|3|10|0 0 0 8 18 0 20 20 15 8 0 18 18 18 8 19|20 8 19 21 18 0 0 8 0 0 0 18 18 8 20 8|16,0|0|0|100|
|1214|v_glocke_carpet_21|V_01_glocke_tiles.png @ 80,32|5|5|11|28|2|2|2|1|0 0 0 20 0 18 18 8 0 18 18 0 18 8 0 20|19 8 8 8 8 8 0 8 8 8 8 18 15 0 8 8|20,6|0|0|gleich|
|1215|w_altstadt_deep_12|W_01_altstadt_tiles.png @ 64,16|24|24|4|211|5|2|2|2|0 0 0 0 0 0 0 0 0 11 27 0 27 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|27,1|0|0|100|
|1216|w_altstadt_water_4|W_01_altstadt_tiles.png @ 64,0|60|60|11|117|3|3|3|9|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|13,2|0|0|100|
|1217|w_altstadt_water_6|W_01_altstadt_tiles.png @ 96,0|67|67|11|45|3|4|4|5|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|15,5|0|0|100|
|1218|w_altstadt_water_8|W_01_altstadt_tiles.png @ 0,16|62|62|10|38|2|4|4|11|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|14,2|0|0|100|
|1219|w_altstadt_water_10|W_01_altstadt_tiles.png @ 32,16|53|53|9|50|3|2|2|4|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|15,9|0|0|100|
|1220|w_altstadt_floor_2|W_01_altstadt_tiles.png @ 32,0|234|234|11|18|2|7|4|90|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,4|0|0|100|
|1221|w_altstadt_floor_3|W_01_altstadt_tiles.png @ 48,0|229|229|10|10|2|5|4|90|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,9|0|0|100|
|1222|w_altstadt_floor_1|W_01_altstadt_tiles.png @ 16,0|244|244|10|9|2|7|5|91|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|5,4|0|0|100|
|1223|w_altstadt_floor_0|W_01_altstadt_tiles.png @ 0,0|243|243|10|7|2|7|5|85|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|6,3|0|0|100|
|1224|w_altstadt_reeds_28|W_01_altstadt_tiles.png @ 64,48|20|20|10|22|2|1|1|0|19 19 23 12 19 19 23 12 19 8 23 12 12 0 12 0|23 0 0 19 23 23 12 12 12 23 12 0 23 12 12 12|25,0|0|0|gleich|
|1225|w_altstadt_debris_22|W_01_altstadt_tiles.png @ 96,32|39|39|13|12|2|2|2|4|30 15 0 15 0 15 15 34 15 15 0 15 0 15 0 15|30 40 55 0 16 0 0 0 16 15 0 0 49 13 15 15|23,4|0|0|gleich|
|1226|w_altstadt_wallTop_13|W_01_altstadt_tiles.png @ 80,16|83|83|15|81|4|6|6|67|20 0 60 27 12 19 0 23 0 12 12 0 0 0 0 22|25 55 47 36 36 18 27 27 0 60 25 60 47 27 27 45|21,9|0|0|98,83|
|1227|w_altstadt_roof_31|W_01_altstadt_tiles.png @ 112,48|119|119|13|12|2|12|6|132|22 0 33 0 0 0 32 96 27 55 27 0 0 70 0 0|22 24 27 0 60 37 64 24 24 27 18 20 25 37 0 0|24,5|0|0|100|
|1228|w_altstadt_wallFace_14|W_01_altstadt_tiles.png @ 96,16|54|54|11|38|2|5|5|27|33 0 19 23 19 0 0 0 0 19 0 0 0 12 19 0|80 36 36 47 57 36 36 69 36 36 57 12 47 36 47 47|18,9|0|0|100|
|1229|w_altstadt_window_21|W_01_altstadt_tiles.png @ 80,32|29|29|16|14|2|4|4|8|19 0 0 0 19 20 0 0 19 19 0 0 19 31 0 19|19 36 15 23 63 23 23 47 47 15 13 0 0 27 19 19|18,7|0|0|gleich|
|1230|w_altstadt_bridge_30|W_01_altstadt_tiles.png @ 96,48|22|22|10|18|2|14|14|20|27 15 36 21 15 30 25 39 25 34 20 21 21 30 31 20|27 0 13 19 0 0 0 0 19 0 8 39 34 0 0 20|17,6|0|0|gleich|
|1231|w_altstadt_wood_29|W_01_altstadt_tiles.png @ 80,48|38|38|10|17|2|17|17|34|0 0 31 13 0 13 19 0 0 8 19 0 13 8 8 19|19 15 16 19 23 16 27 20 20 20 20 16 40 36 13 0|14,2|0|0|100|
|1232|ds_stadt_wallFace_9|ds_stadt.png @ 16,16|520|520|14|24|3|46|46|437|19 31 0 0 0 0 0 0 0 0 0 0 0 0 18 18|0 29 47 84 0 29 47 37 0 42 33 64 29 54 31 37|20,9|0|0|100|
|1233|ds_bahn_floor_45|ds_bahn.png @ 80,80|1730|1730|10|6|1|36|10|1527|32 29 18 67 45 0 66 90 18 0 31 37 50 31 31 0|32 32 19 18 37 38 28 90 46 19 29 50 0 31 29 0|38,5|0|0|100|
|1234|ds_bahn_debris_31|ds_bahn.png @ 112,48|27|27|20|6|2|1|1|0|64 92 47 20 33 22 27 0 92 25 0 0 0 24 33 24|0 33 18 0 18 18 33 0 0 18 22 69 27 0 29 47|48,6|0|0|100|
|1235|ds_bahn_floor_9|ds_bahn.png @ 16,16|1851|1851|11|5|1|69|10|1756|31 33 69 41 41 33 37 69 0 90 29 78 0 32 47 0|31 64 0 29 21 0 29 46 23 69 47 45 54 0 64 19|39,2|0|0|100|
|1236|ds_bahn_debris_46|ds_bahn.png @ 96,80|52|52|13|8|2|1|1|0|28 0 45 0 45 32 45 28 32 28 34 0 45 31 32 31|45 0 19 31 28 32 31 28 45 45 16 28 31 0 18 34|37,1|0|0|100|
|1237|ds_bahn_debris_47|ds_bahn.png @ 112,80|47|47|18|5|1|1|1|0|29 64 33 18 92 45 25 18 47 37 0 45 0 69 0 29|0 78 0 47 47 54 29 0 45 25 25 45 64 69 20 0|41,0|0|0|100|
|1238|ds_stadt_wallTop_8|ds_stadt.png @ 0,16|230|230|16|29|3|9|9|179|13 68 69 46 0 25 0 24 29 18 18 0 0 24 28 33|79 45 36 72 47 51 86 83 47 96 86 100 69 69 57 72|37,8|0|0|100|
|1239|ds_stadt_window_13|ds_stadt.png @ 80,16|22|22|20|15|2|2|2|4|29 29 47 0 0 18 0 0 18 0 24 29 29 18 0 33|33 47 29 0 0 0 24 47 20 47 29 0 31 0 0 29|33,5|0|0|gleich|
|1240|ds_stadt_window_12|ds_stadt.png @ 64,16|9|9|13|24|2|1|1|0|29 19 47 18 16 18 33 0 0 18 0 29 0 0 29 0|0 24 29 0 0 29 0 47 23 0 47 0 0 0 29 29|30,8|0|0|gleich|
|1241|ds_stadt_floor_1|ds_stadt.png @ 16,0|1124|1124|4|116|2|70|10|1014|36 36 0 0 24 0 0 0 36 36 15 0 24 0 0 0|0 36 60 60 36 0 15 36 36 15 0 36 60 60 36 36|24,1|0|0|100|
|1242|ds_stadt_debris_5|ds_stadt.png @ 80,0|30|30|4|119|2|1|1|0|36 36 15 0 24 0 0 0 15 15 0 0 24 0 0 0|36 60 60 0 15 36 36 0 36 60 60 36 0 15 36 0|20,1|0|0|100|
|1243|ds_stadt_floor_0|ds_stadt.png @ 0,0|1169|1169|4|112|2|76|10|1093|60 36 0 0 22 0 0 0 36 36 15 0 24 0 0 0|0 36 60 60 36 36 0 36 60 60 36 36 0 36 60 60|25,5|0|0|100|
|1244|ds_stadt_debris_6|ds_stadt.png @ 96,0|49|49|6|37|2|1|1|0|60 36 0 0 0 0 0 0 36 18 0 0 24 0 0 0|0 36 60 60 36 36 0 36 60 60 36 18 51 36 37 60|22,1|0|0|100|
|1245|ds_bruch_wallFace_9|ds_bruch.png @ 16,16|260|260|10|14|2|46|46|227|66 32 0 90 45 45 45 69 0 45 45 31 69 69 47 31|0 31 31 45 31 0 31 31 31 38 0 28 67 69 45 38|41,7|0|0|100|
|1246|ds_bruch_floor_2|ds_bruch.png @ 32,0|707|707|10|23|3|7|5|292|34 0 45 32 0 66 21 38 32 66 66 0 21 38 38 0|28 28 50 38 32 38 32 21 0 0 0 45 38 45 50 32|31,9|0|0|100|
|1247|ds_bruch_floor_3|ds_bruch.png @ 48,0|689|689|11|62|2|8|4|303|32 50 32 32 21 67 21 0 0 0 0 21 21 21 0 45|31 32 34 67 21 50 45 50 21 28 90 114 38 38 21 0|33,0|0|0|100|
|1248|ds_bruch_debris_4|ds_bruch.png @ 64,0|52|52|12|7|2|1|1|0|0 37 0 28 28 0 0 0 28 34 18 54 31 32 34 31|31 31 29 23 18 47 18 29 54 0 31 19 0 19 0 0|38,9|0|0|98,83|
|1249|ds_bruch_floor_0|ds_bruch.png @ 0,0|756|756|10|56|2|14|5|375|21 21 38 32 0 21 0 0 0 38 21 0 21 38 0 45|45 31 38 0 32 38 38 0 0 21 20 21 21 66 0 21|30,5|0|0|100|
|1250|ds_bruch_floor_1|ds_bruch.png @ 16,0|714|714|9|18|2|8|4|334|45 0 0 34 50 32 0 34 21 0 21 0 21 50 50 32|32 28 0 21 0 50 46 31 32 28 18 34 31 31 46 45|30,4|0|0|100|
|1251|ds_bruch_debris_5|ds_bruch.png @ 80,0|98|98|11|11|2|1|1|0|29 19 23 24 0 31 29 69 54 0 47 0 0 31 31 0|29 31 54 29 47 24 45 0 92 114 0 29 0 42 23 0|48,9|0|0|99,22|
|1252|ds_bruch_wet_6|ds_bruch.png @ 96,0|60|60|13|30|2|1|1|0|0 19 18 18 42 23 37 18 0 0 0 18 0 0 29 0|0 18 18 0 0 0 0 18 18 29 66 29 18 28 29 0|40,9|0|0|98,83|
|1253|ds_bruch_wet_7|ds_bruch.png @ 112,0|52|52|13|33|2|2|2|3|18 0 0 19 18 0 16 29 0 0 0 0 0 18 0 19|37 0 0 37 37 0 0 0 0 0 19 0 0 0 16 0|38,6|0|0|97,66|
|1254|ds_bruch_wallTop_8|ds_bruch.png @ 0,16|126|126|12|29|3|9|9|96|21 0 38 66 24 29 0 18 29 47 0 29 0 24 45 0|66 38 50 50 66 31 46 0 90 66 67 66 90 46 45 45|38,1|0|0|100|
|1255|ds_zug_window_14|ds_zug.png @ 96,16|4|4|18|27|3|2|2|2|0 0 25 0 0 0 0 0 0 0 0 0 0 13 0 0|23 27 27 27 27 27 27 27 27 27 27 27 27 27 27 23|15,9|0|0|gleich|
|1256|ds_zug_wallFace_11|ds_zug.png @ 48,16|64|64|12|36|2|22|22|51|0 0 18 22 12 18 25 19 19 25 25 25 25 19 0 25|0 0 21 49 49 49 27 0 49 49 25 27 25 27 0 25|25,2|0|0|100|
|1257|ds_zug_window_13|ds_zug.png @ 80,16|4|4|16|33|3|1|1|0|19 19 0 8 0 0 0 0 0 0 0 0 0 27 0 0|15 27 27 27 27 27 27 27 27 27 39 36 27 27 27 23|25,5|0|0|gleich|
|1258|ds_zug_window_15|ds_zug.png @ 112,16|3|3|14|38|3|1|1|0|8 19 19 8 15 0 0 20 20 20 20 20 0 27 0 15|26 15 27 27 27 36 27 27 27 27 27 27 27 27 27 19|22,0|0|0|gleich|
|1259|ds_zug_floor_1|ds_zug.png @ 16,0|349|349|8|31|3|27|7|303|39 0 0 26 36 22 19 26 31 0 8 19 0 8 8 0|39 36 39 27 27 0 39 26 26 22 22 8 0 0 0 0|21,1|0|0|100|
|1260|ds_zug_floor_0|ds_zug.png @ 0,0|428|428|10|10|2|100|10|453|49 18 0 31 36 19 25 18 0 25 0 18 22 31 8 31|22 22 22 24 27 36 39 36 39 39 39 39 27 36 45 58|25,9|0|0|100|
|1261|ds_zug_wallTop_31|ds_zug.png @ 112,48|6|6|12|73|3|3|3|3|0 63 18 0 0 22 36 26 36 22 22 36 36 33 49 22|0 25 0 0 0 0 22 0 0 25 0 22 0 0 0 22|27,0|0|0|100|
|1262|ds_innen_wallFace_9|ds_innen.png @ 16,16|51|51|7|30|2|22|22|46|33 18 18 34 20 20 29 18 47 0 0 34 23 0 32 29|20 54 18 47 78 24 0 50 20 31 33 78 54 50 64 0|42,1|0|0|100|
|1263|ds_innen_floor_1|ds_innen.png @ 16,0|180|180|8|22|2|11|7|125|0 19 19 9 30 19 31 19 0 22 19 0 0 0 19 22|0 19 27 0 19 26 19 19 0 0 0 19 0 0 22 22|20,1|0|0|100|
|1264|ds_innen_floor_3|ds_innen.png @ 48,0|145|145|11|18|2|10|4|80|0 25 8 0 0 22 19 0 19 0 0 0 12 0 49 63|12 19 8 22 19 0 0 0 22 22 63 0 21 27 58 58|21,7|0|0|100|
|1265|ds_innen_floor_0|ds_innen.png @ 0,0|191|191|7|30|3|15|6|145|13 22 8 0 22 0 0 0 0 0 0 22 8 0 0 0|36 36 23 23 36 27 30 9 30 36 30 23 19 27 19 23|23,1|0|0|100|
|1266|ds_innen_wallTop_8|ds_innen.png @ 0,16|5|5|10|17|2|3|3|3|18 50 25 18 0 29 28 0 28 0 28 0 28 28 0 32|19 50 18 29 50 50 29 29 18 29 0 18 29 18 18 50|39,5|0|0|100|
|1267|ds_teesaal_wallFace_13|ds_innen.png @ 80,16|31|31|11|29|3|22|22|28|0 20 0 22 19 15 0 0 0 0 0 0 8 0 0 19|36 69 36 69 69 69 32 57 37 27 60 45 45 37 27 27|15,6|0|0|100|
|1268|ds_teesaal_floor_2|ds_innen.png @ 32,0|45|45|7|16|2|6|3|18|31 19 19 15 0 0 0 19 20 22 19 0 0 0 19 22|22 22 22 31 31 19 26 31 0 0 36 27 0 22 20 31|18,2|0|0|100|
|1269|ds_teesaal_floor_3|ds_innen.png @ 48,0|36|36|11|18|2|5|3|16|0 25 8 0 0 22 19 0 19 0 0 0 12 0 49 63|12 19 8 22 19 0 0 0 22 22 63 0 21 27 58 58|19,3|0|0|100|
|1270|ds_teesaal_carpet_6|ds_innen.png @ 96,0|32|32|8|184|5|3|3|8|0 19 0 0 0 8 0 0 0 0 0 0 30 0 0 0|20 0 0 0 0 0 0 0 0 20 0 0 19 0 0 20|17,4|0|0|gleich|
|1271|ds_teesaal_floor_0|ds_innen.png @ 0,0|51|51|7|30|3|12|5|24|13 22 8 0 22 0 0 0 0 0 0 22 8 0 0 0|36 36 23 23 36 27 30 9 30 36 30 23 19 27 19 23|21,1|0|0|100|
|1272|ds_teesaal_floor_1|ds_innen.png @ 16,0|45|45|8|22|2|8|4|15|0 19 19 9 30 19 31 19 0 22 19 0 0 0 19 22|0 19 27 0 19 26 19 19 0 0 0 19 0 0 22 22|18,6|0|0|100|
|1273|ds_teesaal_carpet_7|ds_innen.png @ 112,0|37|37|8|159|4|3|2|9|20 19 27 0 0 0 0 0 19 0 0 0 0 0 0 0|20 0 0 8 0 8 12 0 0 31 19 8 19 0 0 0|16,3|0|0|gleich|
|1274|ds_teesaal_wallTop_12|ds_innen.png @ 64,16|9|9|11|37|4|5|5|7|29 0 33 27 19 15 0 8 8 8 0 8 8 0 19 19|37 27 37 27 27 37 27 27 60 27 60 60 60 37 27 69|27,3|0|0|100|
|1275|ds_schlucht_grooves_3|ds_schlucht.png @ 48,0|6|6|16|8|2|2|2|1|46 25 18 18 92 47 12 40 55 39 77 50 25 33 47 27|19 50 33 33 22 47 57 69 28 33 50 50 47 16 45 0|40,6|0|0|gleich|
|1276|ds_schlucht_wallFace_0|ds_schlucht.png @ 0,0|19|19|12|15|2|3|3|9|0 25 25 25 22 45 36 0 22 0 0 0 0 0 0 69|22 0 69 86 69 25 25 40 129 36 51 69 135 36 51 47|29,7|0|0|100|
|1277|ds_schlucht_wallFace_1|ds_schlucht.png @ 16,0|19|19|13|15|2|5|5|8|40 47 0 25 36 36 22 0 0 22 0 22 0 36 0 72|36 36 150 114 114 64 64 47 114 36 22 25 36 22 31 0|32,3|0|0|100|
|1278|ds_schlucht_grooves_2|ds_schlucht.png @ 32,0|4|4|15|13|2|1|1|0|0 36 47 25 33 47 25 47 39 12 21 39 39 21 25 0|25 0 36 33 20 25 42 25 78 55 40 47 86 21 40 25|32,0|0|0|gleich|
|1279|ds_schlucht_floor_18|ds_schlucht.png @ 32,32|304|304|10|15|2|9|5|143|0 0 24 54 54 31 75 75 31 31 31 31 54 31 0 0|47 47 47 47 47 29 29 19 37 31 31 46 31 31 78 47|35,2|0|0|100|
|1280|ds_schlucht_floor_19|ds_schlucht.png @ 48,32|294|294|9|20|2|8|4|139|24 0 0 23 31 31 31 46 0 31 31 0 25 20 31 31|54 78 54 54 75 54 31 31 25 0 0 19 31 0 47 47|33,9|0|0|100|
|1281|ds_schlucht_debris_22|ds_schlucht.png @ 96,32|34|34|16|13|2|2|2|1|0 0 45 28 0 0 28 21 16 31 0 0 0 45 45 28|45 0 45 45 69 78 57 28 57 45 45 57 28 45 0 18|44,4|0|0|100|
|1282|ds_schlucht_floor_16|ds_schlucht.png @ 0,32|321|321|12|40|3|14|5|163|47 0 23 0 23 29 23 23 23 31 29 19 19 46 45 31|0 29 0 19 37 19 38 19 47 92 47 64 69 64 92 78|35,9|0|0|100|
|1283|ds_schlucht_floor_17|ds_schlucht.png @ 16,32|316|316|11|31|3|9|5|158|0 0 24 23 31 23 0 23 23 31 0 54 52 32 31 31|47 78 29 47 0 23 29 29 29 29 32 47 78 78 78 78|35,2|0|0|100|
|1284|ds_schlucht_wallTop_20|ds_schlucht.png @ 64,32|2|2|16|8|2|1|1|0|16 78 28 69 78 78 64 78 25 25 0 22 47 69 78 114|57 21 0 22 47 33 64 12 25 22 19 21 46 18 28 45|55,2|0|0|100|
|1285|kganim_kanal_0_0|kettlegate_tileanim.png @ 0,0|0|0|2|213|5|0|0|0|0 11 11 0 0 0 0 0 0 0 11 0 0 0 0 0|0 11 11 11 0 0 0 0 11 0 0 0 0 0 0 0|—|0|0|100|
|1286|kganim_kanal_0_1|kettlegate_tileanim.png @ 16,0|0|0|2|213|4|0|0|0|0 11 11 0 0 0 0 0 0 0 11 0 0 0 0 0|0 11 11 11 0 0 0 0 11 0 0 0 0 0 0 0|—|0|0|100|
|1287|kganim_kanal_0_2|kettlegate_tileanim.png @ 32,0|0|0|3|213|4|0|0|0|0 11 11 0 0 0 0 0 0 0 11 0 0 0 0 0|0 11 11 11 0 0 0 0 11 0 0 0 0 0 0 0|—|0|0|100|
|1288|kganim_kanal_0_3|kettlegate_tileanim.png @ 48,0|0|0|2|213|5|0|0|0|0 11 11 0 0 0 0 0 0 0 11 0 0 0 0 0|0 11 11 11 0 0 0 0 11 0 0 0 0 0 0 0|—|0|0|100|
|1289|kganim_kanal_1_0|kettlegate_tileanim.png @ 0,16|0|0|3|141|4|0|0|0|0 0 0 11 0 0 11 11 0 0 0 0 11 0 0 0|0 0 0 11 11 0 0 0 0 0 0 0 0 0 11 0|—|0|0|100|
|1290|kganim_kanal_1_1|kettlegate_tileanim.png @ 16,16|0|0|3|207|5|0|0|0|0 0 0 11 0 0 11 11 0 0 0 0 11 0 0 0|0 0 0 11 11 0 0 0 0 0 0 0 0 0 11 0|—|0|0|100|
|1291|kganim_kanal_1_2|kettlegate_tileanim.png @ 32,16|0|0|4|207|4|0|0|0|0 0 0 11 0 0 11 11 0 0 0 0 11 0 0 0|0 0 0 11 11 0 0 0 0 0 0 0 0 0 11 0|—|0|0|100|
|1292|kganim_kanal_1_3|kettlegate_tileanim.png @ 48,16|0|0|3|207|4|0|0|0|0 0 0 11 0 0 11 11 0 0 0 0 11 0 0 0|0 0 0 11 11 0 0 0 0 0 0 0 0 0 11 0|—|0|0|100|
|1293|wx2anim_water_0_0|wexmoor_v2_tileanim.png @ 0,0|0|0|5|145|5|0|0|0|0 0 25 41 12 0 0 12 0 12 0 0 0 0 0 0|0 12 25 41 41 41 25 25 12 12 12 0 0 0 0 0|—|0|0|100|
|1294|wx2anim_water_0_1|wexmoor_v2_tileanim.png @ 16,0|0|0|5|151|5|0|0|0|0 0 12 12 0 0 0 0 0 0 0 12 0 0 0 0|0 0 12 12 41 41 36 25 12 12 12 12 12 12 0 0|—|0|0|100|
|1295|wx2anim_water_0_2|wexmoor_v2_tileanim.png @ 32,0|0|0|5|142|5|0|0|0|0 0 0 12 12 12 0 0 12 0 12 12 0 0 0 0|0 12 12 41 41 41 25 12 12 12 12 12 12 0 0 0|—|0|0|100|
|1296|wx2anim_water_0_3|wexmoor_v2_tileanim.png @ 48,0|0|0|4|143|5|0|0|0|0 0 0 0 0 0 0 0 12 0 12 12 0 0 0 0|0 0 0 12 25 41 41 41 25 12 12 12 12 12 0 0|—|0|0|100|
|1297|wx2anim_water_1_0|wexmoor_v2_tileanim.png @ 0,16|0|0|5|113|4|0|0|0|0 0 12 12 0 0 0 12 24 0 0 0 0 0 0 0|0 0 0 0 12 12 12 12 0 0 0 0 0 0 0 0|—|0|0|100|
|1298|wx2anim_water_1_1|wexmoor_v2_tileanim.png @ 16,16|0|0|4|156|4|0|0|0|0 0 0 0 0 12 0 12 0 0 12 0 0 12 0 0|0 0 0 12 12 12 12 12 0 0 0 0 0 0 0 0|—|0|0|100|
|1299|wx2anim_water_1_2|wexmoor_v2_tileanim.png @ 32,16|0|0|5|149|5|0|0|0|0 0 0 0 12 0 0 0 0 0 12 0 0 0 0 0|0 0 0 0 0 0 12 12 0 0 0 0 0 0 0 0|—|0|0|100|
|1300|wx2anim_water_1_3|wexmoor_v2_tileanim.png @ 48,16|0|0|5|154|4|0|0|0|0 0 12 0 12 41 0 0 0 0 0 0 12 0 0 0|0 0 0 0 0 0 12 12 12 0 0 0 0 0 0 0|—|0|0|100|
|1301|wx2anim_water_2_0|wexmoor_v2_tileanim.png @ 0,32|0|0|5|223|5|0|0|0|0 0 0 0 0 0 0 0 0 0 12 0 0 0 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|—|0|0|100|
|1302|wx2anim_water_2_1|wexmoor_v2_tileanim.png @ 16,32|0|0|4|227|5|0|0|0|0 0 0 0 0 0 0 12 0 0 0 12 0 12 0 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|—|0|0|100|
|1303|wx2anim_water_2_2|wexmoor_v2_tileanim.png @ 32,32|0|0|4|226|6|0|0|0|0 0 0 0 0 0 0 0 0 0 0 0 12 0 12 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|—|0|0|100|
|1304|wx2anim_water_2_3|wexmoor_v2_tileanim.png @ 48,32|0|0|4|218|6|0|0|0|0 0 0 0 0 0 12 0 0 12 0 0 12 0 12 0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|—|0|0|100|
|1305|wx2anim_water_3_0|wexmoor_v2_tileanim.png @ 0,48|0|0|4|179|7|0|0|0|0 12 0 0 0 0 0 0 0 12 0 12 0 0 0 0|0 12 12 12 12 12 12 12 12 0 0 0 0 0 0 0|—|0|0|100|
|1306|wx2anim_water_3_1|wexmoor_v2_tileanim.png @ 16,48|0|0|5|181|6|0|0|0|0 0 0 12 0 0 0 0 0 0 0 0 12 0 0 0|0 12 12 12 12 25 25 25 12 0 0 0 0 0 0 0|—|0|0|100|
|1307|wx2anim_water_3_2|wexmoor_v2_tileanim.png @ 32,48|0|0|4|183|7|0|0|0|0 0 12 0 0 0 0 0 0 12 12 12 0 0 12 0|0 0 12 41 41 41 41 41 41 25 12 12 0 0 0 0|—|0|0|100|
|1308|wx2anim_water_3_3|wexmoor_v2_tileanim.png @ 48,48|0|0|5|202|6|0|0|0|0 0 0 0 0 0 0 12 0 0 12 0 0 0 0 0|0 0 12 25 41 41 41 41 12 12 0 0 0 0 0 0|—|0|0|100|
|1309|wx2anim_ghost_reflection_0|wexmoor_v2_tileanim.png @ 0,64|0|0|10|201|5|0|0|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 25 84 131 131 25 36 0 0 0 0 0|—|0|0|100|
|1310|wx2anim_ghost_reflection_1|wexmoor_v2_tileanim.png @ 16,64|0|0|11|205|5|0|0|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 25 60 131 117 25 25 0 0 0 0 0|—|0|0|100|
|1311|wx2anim_ghost_reflection_2|wexmoor_v2_tileanim.png @ 32,64|0|0|11|200|5|0|0|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 36 84 131 131 25 36 0 0 0 0 0|—|0|0|100|
|1312|wx2anim_ghost_reflection_3|wexmoor_v2_tileanim.png @ 48,64|0|0|11|206|6|0|0|0|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 25 84 131 117 25 92 0 0 0 0 0|—|0|0|100|
|1313|wx2anim_mist_0|wexmoor_v2_tileanim.png @ 0,80|0|0|2|146|7|0|0|0|0 0 0 0 0 0 0 0 0 0 12 0 0 0 0 12|0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 12|—|0|0|gleich|
|1314|wx2anim_mist_1|wexmoor_v2_tileanim.png @ 16,80|0|0|3|118|4|0|0|0|0 0 0 0 0 0 0 0 0 0 12 0 12 12 12 0|12 0 0 0 12 12 12 12 12 12 12 0 0 0 12 12|—|0|0|gleich|
|1315|wx2anim_mist_2|wexmoor_v2_tileanim.png @ 32,80|0|0|7|117|6|0|0|0|0 0 0 0 0 0 0 0 12 25 36 29 24 12 29 13|25 36 41 41 41 36 25 12 12 12 12 12 12 12 12 12|—|0|0|gleich|
|1316|wx2anim_mist_3|wexmoor_v2_tileanim.png @ 48,80|0|0|6|83|4|0|0|0|0 0 0 0 0 0 12 13 16 0 0 0 16 29 48 29|41 41 60 60 41 41 41 25 25 25 25 12 12 12 12 12|—|0|0|gleich|
|1317|wx2anim_cracks_1_0|wexmoor_v2_tileanim.png @ 0,96|0|0|13|49|3|0|0|0|20 20 0 20 20 24 23 20 20 0 0 20 14 0 16 16|20 0 20 0 0 0 0 0 24 24 0 24 35 20 0 16|—|0|0|gleich|
|1318|wx2anim_cracks_1_1|wexmoor_v2_tileanim.png @ 16,96|0|0|12|24|3|0|0|0|20 20 0 0 0 44 23 0 0 0 0 20 14 7 16 10|20 0 20 0 0 0 0 20 24 24 0 0 58 7 10 10|—|0|0|gleich|
|1319|wx2anim_cracks_1_2|wexmoor_v2_tileanim.png @ 32,96|0|0|18|31|3|0|0|0|30 30 20 0 24 24 23 20 0 0 0 20 20 7 16 6|30 0 0 0 20 0 0 23 24 24 0 16 35 7 8 6|—|0|0|gleich|
|1320|wx2anim_cracks_1_3|wexmoor_v2_tileanim.png @ 48,96|0|0|12|45|3|0|0|0|30 20 14 0 24 24 23 20 20 0 0 35 20 7 10 0|30 15 0 0 0 0 0 23 24 24 0 24 35 20 15 0|—|0|0|gleich|
|1321|wx2anim_cracks_2_0|wexmoor_v2_tileanim.png @ 0,112|0|0|12|46|3|0|0|0|20 42 0 24 42 44 24 23 0 24 24 42 0 35 40 51|30 20 40 20 20 35 20 0 0 0 0 23 24 44 58 40|—|0|0|gleich|
|1322|wx2anim_cracks_2_1|wexmoor_v2_tileanim.png @ 16,112|0|0|17|43|3|0|0|0|40 42 0 0 66 44 35 14 0 24 24 42 0 64 52 51|51 20 40 35 20 20 35 0 24 0 0 23 24 36 36 40|—|0|0|gleich|
|1323|wx2anim_cracks_2_2|wexmoor_v2_tileanim.png @ 32,112|0|0|17|32|3|0|0|0|20 23 0 0 66 69 35 22 0 24 24 42 0 35 64 51|30 20 40 20 0 13 20 0 0 0 0 23 24 58 44 40|—|0|0|gleich|
|1324|wx2anim_cracks_2_3|wexmoor_v2_tileanim.png @ 48,112|0|0|13|33|3|0|0|0|20 40 24 0 47 44 24 23 20 20 24 42 24 64 64 51|30 20 40 35 20 20 35 0 0 0 0 23 24 44 58 40|—|0|0|gleich|
|1325|wx2anim_shimmer_0|wexmoor_v2_tileanim.png @ 0,128|0|0|16|44|4|0|0|0|57 74 85 77 24 92 105 80 5 6 91 22 40 77 33 24|0 0 57 80 80 91 91 23 19 66 93 117 125 85 74 80|—|0|0|100|
|1326|wx2anim_shimmer_1|wexmoor_v2_tileanim.png @ 16,128|0|0|16|29|2|0|0|0|38 57 85 77 24 115 108 80 10 15 80 19 0 77 35 20|0 20 57 58 80 85 85 19 44 77 77 117 102 85 74 58|—|0|0|100|
|1327|wx2anim_shimmer_2|wexmoor_v2_tileanim.png @ 32,128|0|0|16|64|3|0|0|0|36 51 74 66 30 115 131 91 18 6 80 19 0 66 35 24|20 0 57 82 80 85 80 19 48 66 77 93 125 85 74 80|—|0|0|100|
|1328|wx2anim_shimmer_3|wexmoor_v2_tileanim.png @ 48,128|0|0|15|46|3|0|0|0|51 51 74 66 35 93 131 91 9 10 80 23 23 58 35 44|20 20 57 57 85 85 74 28 19 77 77 121 125 91 85 74|—|0|0|100|

## Animationsorte pro Karte auf main

Jede Zeile fasst vier Phasenschlüssel zusammen. Der Bereich `_[0–3]` steht für die vier Endungen `_0`, `_1`, `_2` und `_3`. In einem vollständigen Zyklus erscheint jede Phase bei aktivierter Animation einmal pro Ort. Die Anzahl ist für Tag und Nacht gleich. Die übrigen Karten verwenden keine dieser Phasen.

|Karte|Animationsgruppe|Orte je Phase|
|---|---|---:|
|altmarkt|`kganim_kanal_0_[0–3]`|13|
|altmarkt|`kganim_kanal_1_[0–3]`|11|
|ankerhof|`kganim_kanal_0_[0–3]`|26|
|ankerhof|`kganim_kanal_1_[0–3]`|31|
|ashgrove|`kganim_kanal_0_[0–3]`|71|
|ashgrove|`kganim_kanal_1_[0–3]`|97|
|docks|`kganim_kanal_0_[0–3]`|52|
|docks|`kganim_kanal_1_[0–3]`|34|
|nachtmarkt|`kganim_kanal_0_[0–3]`|31|
|nachtmarkt|`kganim_kanal_1_[0–3]`|29|
|nordtor|`kganim_kanal_0_[0–3]`|67|
|nordtor|`kganim_kanal_1_[0–3]`|53|
|wx_bahnhof|`wx2anim_water_0_[0–3]`|19|
|wx_bahnhof|`wx2anim_water_1_[0–3]`|17|
|wx_bahnhof|`wx2anim_water_2_[0–3]`|15|
|wx_bahnhof|`wx2anim_water_3_[0–3]`|12|
|wx_torfstich|`wx2anim_water_0_[0–3]`|48|
|wx_torfstich|`wx2anim_water_1_[0–3]`|45|
|wx_torfstich|`wx2anim_water_2_[0–3]`|41|
|wx_torfstich|`wx2anim_water_3_[0–3]`|33|
|wx_bojenhafen|`wx2anim_water_0_[0–3]`|33|
|wx_bojenhafen|`wx2anim_water_1_[0–3]`|35|
|wx_bojenhafen|`wx2anim_water_2_[0–3]`|21|
|wx_bojenhafen|`wx2anim_water_3_[0–3]`|26|
|wx_pfahldorf|`wx2anim_water_0_[0–3]`|36|
|wx_pfahldorf|`wx2anim_water_1_[0–3]`|63|
|wx_pfahldorf|`wx2anim_water_2_[0–3]`|42|
|wx_pfahldorf|`wx2anim_water_3_[0–3]`|40|
|wx_vergessmoor|`wx2anim_ghost_reflection_[0–3]`|21|
|wx_vergessmoor|`wx2anim_water_0_[0–3]`|47|
|wx_vergessmoor|`wx2anim_water_1_[0–3]`|51|
|wx_vergessmoor|`wx2anim_water_2_[0–3]`|69|
|wx_vergessmoor|`wx2anim_water_3_[0–3]`|49|
|wx_leuchtturm|`wx2anim_cracks_1_[0–3]`|19|
|wx_leuchtturm|`wx2anim_cracks_2_[0–3]`|20|
|wx_salzwatt|`wx2anim_shimmer_[0–3]`|412|
|wx_flossfriedhof|`wx2anim_water_0_[0–3]`|57|
|wx_flossfriedhof|`wx2anim_water_1_[0–3]`|62|
|wx_flossfriedhof|`wx2anim_water_2_[0–3]`|62|
|wx_flossfriedhof|`wx2anim_water_3_[0–3]`|50|
|wx_torfbrueche|`kganim_kanal_0_[0–3]`|28|
|wx_torfbrueche|`kganim_kanal_1_[0–3]`|27|

## Häufigkeiten pro Karte auf main

### altmarkt

altmarkt · 56 × 32

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|altmarkt_floor_cobble_1|406|406|
|altmarkt_floor_cobble_2|397|397|
|altmarkt_floor_cobble_3|349|349|
|altmarkt_stallBase_cobble_2|24|24|
|barrel|8|8|
|crate|8|8|
|deadTree|4|4|
|fac_holz_door_0|5|5|
|fac_holz_door_1|7|7|
|fac_holz_eave_0|29|29|
|fac_holz_eave_1|27|27|
|fac_holz_roof_0|24|24|
|fac_holz_roof_1|19|19|
|fac_holz_roof_2|31|31|
|fac_holz_roof_3|38|38|
|fac_holz_wall_0|26|26|
|fac_holz_wall_1|30|30|
|fac_holz_wall_2|32|32|
|fac_holz_wall_3|33|33|
|fac_holz_wall_4|22|22|
|fac_holz_wall_5|27|27|
|fac_holz_window_0|11|11|
|fac_holz_window_1|1|1|
|fac_holz_window_2|8|8|
|fac_holz_window_3|6|6|
|fac_holz_window_4|7|7|
|fac_holz_window_5|4|4|
|fac_holz_window_6|5|5|
|grass0|24|24|
|grass1|20|20|
|quay|24|24|
|walk0|89|89|
|walk1|23|23|
|water0|13|13|
|water1|11|11|

### ankerhof

Grundthema · 30 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|2|2|
|cobble0|40|40|
|cobble1|26|26|
|cobble2|24|24|
|cobble3|22|22|
|crate|6|6|
|fac_fabrik_door_0|2|2|
|fac_fabrik_door_1|2|2|
|fac_fabrik_eave_0|15|15|
|fac_fabrik_eave_1|15|15|
|fac_fabrik_wall_0|8|8|
|fac_fabrik_wall_1|7|7|
|fac_fabrik_wall_2|6|6|
|fac_fabrik_wall_3|7|7|
|fac_fabrik_wall_4|11|11|
|fac_fabrik_wall_5|5|5|
|fac_fabrik_window_0|6|6|
|fac_fabrik_window_2|3|3|
|fac_fabrik_window_3|3|3|
|planks0|20|20|
|planks1|16|16|
|quay|27|27|
|walk0|23|23|
|walk1|7|7|
|water0|26|26|
|water1|31|31|

### ashgrove

Grundthema · 64 × 28

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|4|4|
|bridgeLeft|6|6|
|bridgeMid|12|12|
|bridgeRight|6|6|
|cobble0|153|153|
|cobble1|117|117|
|cobble2|147|147|
|cobble3|135|135|
|crate|5|5|
|deadTree|2|2|
|fac_putz_door_0|4|4|
|fac_putz_door_1|9|9|
|fac_putz_eave_0|53|53|
|fac_putz_eave_1|48|48|
|fac_putz_roof_0|54|54|
|fac_putz_roof_1|56|56|
|fac_putz_roof_2|59|59|
|fac_putz_roof_3|47|47|
|fac_putz_wall_0|38|38|
|fac_putz_wall_1|47|47|
|fac_putz_wall_2|43|43|
|fac_putz_wall_3|36|36|
|fac_putz_wall_4|31|31|
|fac_putz_wall_5|46|46|
|fac_putz_window_0|9|9|
|fac_putz_window_1|4|4|
|fac_putz_window_2|5|5|
|fac_putz_window_3|10|10|
|fac_putz_window_4|6|6|
|fac_putz_window_5|11|11|
|fac_putz_window_6|5|5|
|fence|112|112|
|grass0|13|13|
|grass1|7|7|
|walk0|227|227|
|walk1|57|57|
|water0|71|71|
|water1|97|97|

### atelier

k_atelier · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|k_atelier_checker_10|1|1|
|k_atelier_checker_16|1|1|
|k_atelier_checker_17|1|1|
|k_atelier_checker_18|1|1|
|k_atelier_checker_24|1|1|
|k_atelier_checker_25|1|1|
|k_atelier_checker_26|1|1|
|k_atelier_checker_8|1|1|
|k_atelier_checker_9|1|1|
|k_atelier_dark_4|12|12|
|k_atelier_dark_5|17|17|
|k_atelier_dark_6|20|20|
|k_atelier_dark_7|10|10|
|k_atelier_floor_0|105|105|
|k_atelier_floor_1|34|34|
|k_atelier_skylight_48|1|1|
|k_atelier_skylight_49|1|1|
|k_atelier_skylight_50|1|1|
|k_atelier_skylight_51|1|1|
|k_atelier_stain_11|7|7|
|k_atelier_stain_12|1|1|
|k_atelier_stain_14|3|3|
|k_atelier_wallDark_27|16|16|
|k_atelier_wallDark_28|20|20|
|k_atelier_wallDark_30|22|22|
|k_atelier_wallFace_40|3|3|
|k_atelier_wallFace_41|3|3|
|k_atelier_wallFace_42|4|4|
|k_atelier_wallFace_43|3|3|
|k_atelier_wallFace_44|4|4|
|k_atelier_wallFace_46|1|1|
|k_atelier_wallTop_32|5|5|
|k_atelier_wallTop_35|12|12|
|k_atelier_wallTop_36|5|5|
|tavern_bar_bar_0|2|2|
|tavern_bar_bar_1|3|3|
|tavern_bar_bar_2|2|2|
|tavern_barrel_barrel_side|2|2|
|tavern_shelf_bar_4|2|2|
|tavern_shelf_bar_5|1|1|
|wallDoor|2|2|
|wood0|1|1|
|wood1|1|1|

### ballsaal

k_ballsaal · 36 × 20

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|k_ballsaal_carpet_11|1|1|
|k_ballsaal_carpet_12|2|2|
|k_ballsaal_carpet_13|1|1|
|k_ballsaal_carpet_19|3|3|
|k_ballsaal_carpet_20|6|6|
|k_ballsaal_carpet_21|3|3|
|k_ballsaal_carpet_27|1|1|
|k_ballsaal_carpet_28|2|2|
|k_ballsaal_carpet_29|1|1|
|k_ballsaal_curtainFace_43|2|2|
|k_ballsaal_curtainTop_35|2|2|
|k_ballsaal_floor_0|177|177|
|k_ballsaal_floor_1|182|182|
|k_ballsaal_floor_2|83|83|
|k_ballsaal_mirrorFace_40|2|2|
|k_ballsaal_mirrorFace_41|5|5|
|k_ballsaal_mirrorTop_32|2|2|
|k_ballsaal_mirrorTop_33|5|5|
|k_ballsaal_parquet_10|1|1|
|k_ballsaal_parquet_16|5|5|
|k_ballsaal_parquet_17|48|48|
|k_ballsaal_parquet_18|5|5|
|k_ballsaal_parquet_24|1|1|
|k_ballsaal_parquet_25|8|8|
|k_ballsaal_parquet_26|1|1|
|k_ballsaal_parquet_8|1|1|
|k_ballsaal_parquet_9|8|8|
|k_ballsaal_railing_39|3|3|
|k_ballsaal_railing_47|1|1|
|k_ballsaal_railing_55|2|2|
|k_ballsaal_stage_60|4|4|
|k_ballsaal_stage_61|1|1|
|k_ballsaal_stage_62|3|3|
|k_ballsaal_stage_63|4|4|
|k_ballsaal_wallFace_22|5|5|
|k_ballsaal_wallFace_30|8|8|
|k_ballsaal_wallFace_56|2|2|
|k_ballsaal_wallFace_57|7|7|
|k_ballsaal_wallFace_58|3|3|
|k_ballsaal_wallSide_48|32|32|
|k_ballsaal_wallSide_49|40|40|
|k_ballsaal_wallTop_14|10|10|
|k_ballsaal_wallTop_15|15|15|
|tavern_tableBase_floor_2|12|12|
|wallDoor|2|2|
|wood0|5|5|
|wood1|3|3|

### crypt

Grundthema · 20 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|altar|2|2|
|cryptFace|18|18|
|cryptTop|60|60|
|stone|160|160|

### docks

Grundthema · 34 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|2|2|
|cobble0|45|45|
|cobble1|29|29|
|cobble2|28|28|
|cobble3|27|27|
|crate|5|5|
|fac_fabrik_door_0|1|1|
|fac_fabrik_door_1|3|3|
|fac_fabrik_eave_0|17|17|
|fac_fabrik_eave_1|17|17|
|fac_fabrik_wall_0|7|7|
|fac_fabrik_wall_1|11|11|
|fac_fabrik_wall_2|8|8|
|fac_fabrik_wall_3|8|8|
|fac_fabrik_wall_4|11|11|
|fac_fabrik_wall_5|5|5|
|fac_fabrik_window_0|3|3|
|fac_fabrik_window_1|1|1|
|fac_fabrik_window_2|4|4|
|fac_fabrik_window_3|5|5|
|fac_fabrik_window_4|1|1|
|planks0|51|51|
|planks1|41|41|
|quay|26|26|
|walk0|25|25|
|walk1|9|9|
|water0|52|52|
|water1|34|34|

### ebba

Grundthema · 40 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|altar|2|2|
|brick|9|9|
|charred|99|99|
|deadTree|6|6|
|door|1|1|
|fence|37|37|
|grass0|287|287|
|grass1|318|318|
|grave|23|23|
|openGrave|1|1|
|path|48|48|
|roofEaveBottom|6|6|
|rubble|41|41|
|window|2|2|

### gaskanaele

gaskanaele · 48 × 13

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|bridgeLeft|1|1|
|bridgeMid|1|1|
|bridgeRight|1|1|
|gaskanaele_floor_floor_0|33|33|
|gaskanaele_floor_floor_1|29|29|
|gaskanaele_floor_floor_2|29|29|
|gaskanaele_floor_floor_3|27|27|
|gaskanaele_floor_floor_4|31|31|
|gaskanaele_floor_floor_5|24|24|
|gaskanaele_floor_floor_6|36|36|
|gaskanaele_wallFace_wall_0|7|7|
|gaskanaele_wallFace_wall_1|6|6|
|gaskanaele_wallFace_wall_2|8|8|
|gaskanaele_wallFace_wall_3|5|5|
|gaskanaele_wallFace_wall_4|3|3|
|gaskanaele_wallFace_wall_5|10|10|
|gaskanaele_wallFace_wall_6|4|4|
|gaskanaele_wallFace_wall_7|3|3|
|gaskanaele_wallTop_wall_10|74|74|
|gaskanaele_wallTop_wall_11|86|86|
|gaskanaele_wallTop_wall_8|80|80|
|gaskanaele_wallTop_wall_9|78|78|
|gaskanaele_water_water|45|45|
|gc_shelf_4|3|3|

### giesserei

j_giesserei · 34 × 18

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|4|4|
|j_giesserei_bench_41|3|3|
|j_giesserei_crate_33|6|6|
|j_giesserei_crate_34|4|4|
|j_giesserei_crate_35|6|6|
|j_giesserei_crate_36|4|4|
|j_giesserei_floor_0|95|95|
|j_giesserei_floor_1|87|87|
|j_giesserei_floor_2|88|88|
|j_giesserei_floor_3|97|97|
|j_giesserei_sand_12|11|11|
|j_giesserei_sand_13|10|10|
|j_giesserei_sand_56|21|21|
|j_giesserei_sand_57|12|12|
|j_giesserei_shelf_42|1|1|
|j_giesserei_shelf_43|2|2|
|j_giesserei_slag_52|3|3|
|j_giesserei_slag_53|6|6|
|j_giesserei_slag_54|8|8|
|j_giesserei_slag_55|8|8|
|j_giesserei_wallFace_20|4|4|
|j_giesserei_wallFace_23|5|5|
|j_giesserei_wallFace_24|6|6|
|j_giesserei_wallFace_25|4|4|
|j_giesserei_wallFace_26|5|5|
|j_giesserei_wallFace_27|2|2|
|j_giesserei_wallTop_4|23|23|
|j_giesserei_wallTop_5|29|29|
|j_giesserei_wallTop_8|25|25|
|j_giesserei_wallTop_9|21|21|
|j_giesserei_window_28|6|6|
|wallDoor|2|2|
|wood0|1|1|
|wood1|3|3|

### haus_morrow

b_interieur · 22 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|b_interieur_floor_10|48|48|
|b_interieur_floor_8|55|55|
|b_interieur_floor_9|50|50|
|b_interieur_wallFace_16|5|5|
|b_interieur_wallFace_17|6|6|
|b_interieur_wallFace_18|4|4|
|b_interieur_wallFace_19|4|4|
|b_interieur_wallFace_20|5|5|
|b_interieur_wallFace_21|4|4|
|b_interieur_wallTop_24|22|22|
|b_interieur_wallTop_25|23|23|
|b_interieur_wallTop_26|25|25|
|tavern_barrel_barrel_side|1|1|
|tavern_shelf_bar_3|1|1|
|tavern_shelf_bar_4|2|2|
|tavern_shelf_bar_5|2|2|
|tavern_tableBase_floor_2|5|5|
|wallDoor|2|2|

### haus_vey

j_haus_vey · 22 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|j_haus_vey_cabinet_33|1|1|
|j_haus_vey_cabinet_34|2|2|
|j_haus_vey_cabinet_35|2|2|
|j_haus_vey_floor_0|22|22|
|j_haus_vey_floor_1|20|20|
|j_haus_vey_floor_5|27|27|
|j_haus_vey_floor_56|22|22|
|j_haus_vey_floor_57|18|18|
|j_haus_vey_floor_6|27|27|
|j_haus_vey_floor_61|17|17|
|j_haus_vey_floor_62|22|22|
|j_haus_vey_picture_28|1|1|
|j_haus_vey_wallFace_24|2|2|
|j_haus_vey_wallFace_25|1|1|
|j_haus_vey_wallFace_26|3|3|
|j_haus_vey_wallFace_27|5|5|
|j_haus_vey_wallFace_29|4|4|
|j_haus_vey_wallFace_30|4|4|
|j_haus_vey_wallTop_17|22|22|
|j_haus_vey_wallTop_18|13|13|
|j_haus_vey_wallTop_21|24|24|
|j_haus_vey_wallTop_22|17|17|
|j_haus_vey_wear_4|1|1|
|j_haus_vey_wear_58|9|9|
|j_haus_vey_wear_60|3|3|
|j_haus_vey_wear_63|5|5|
|tavern_bar_bar_0|2|2|
|tavern_bar_bar_1|2|2|
|tavern_bar_bar_2|2|2|
|tavern_barrel_barrel_side|2|2|
|tavern_tableBase_floor_2|2|2|
|wallDoor|2|2|
|wood0|1|1|
|wood1|1|1|

### katakomben

g_katakomben · 52 × 38

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|g_katakomben_bones_62|5|5|
|g_katakomben_bones_63|3|3|
|g_katakomben_candle_14|5|5|
|g_katakomben_candle_15|2|2|
|g_katakomben_floor_0|77|77|
|g_katakomben_floor_37|77|77|
|g_katakomben_floor_4|95|95|
|g_katakomben_floor_40|85|85|
|g_katakomben_floor_42|71|71|
|g_katakomben_floor_43|69|69|
|g_katakomben_floor_49|81|81|
|g_katakomben_floor_5|95|95|
|g_katakomben_floor_51|84|84|
|g_katakomben_floor_6|86|86|
|g_katakomben_grave_16|8|8|
|g_katakomben_grave_17|3|3|
|g_katakomben_grave_18|4|4|
|g_katakomben_grave_19|3|3|
|g_katakomben_moss_1|44|44|
|g_katakomben_moss_38|52|52|
|g_katakomben_niche_11|2|2|
|g_katakomben_niche_12|2|2|
|g_katakomben_niche_13|13|13|
|g_katakomben_pillar_30|13|13|
|g_katakomben_pillar_31|16|16|
|g_katakomben_rubble_44|5|5|
|g_katakomben_rubble_45|2|2|
|g_katakomben_rubble_46|8|8|
|g_katakomben_rubble_47|8|8|
|g_katakomben_wallFace_10|28|28|
|g_katakomben_wallFace_60|33|33|
|g_katakomben_wallFace_61|25|25|
|g_katakomben_wallFace_9|30|30|
|g_katakomben_wallTop_8|138|138|
|wallTop|704|704|

### kontor_thorne

m_kontor · 26 × 16

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|m_kontor_cellarFace_40|4|4|
|m_kontor_cellarFace_42|4|4|
|m_kontor_cellarTop_31|32|32|
|m_kontor_coal_33|3|3|
|m_kontor_coal_34|1|1|
|m_kontor_coal_35|2|2|
|m_kontor_floor_0|51|51|
|m_kontor_floor_1|51|51|
|m_kontor_floor_2|30|30|
|m_kontor_floor_3|46|46|
|m_kontor_stone_24|14|14|
|m_kontor_stone_25|14|14|
|m_kontor_stone_26|15|15|
|m_kontor_stone_28|14|14|
|m_kontor_stone_29|15|15|
|m_kontor_stone_30|12|12|
|m_kontor_wallFace_11|6|6|
|m_kontor_wallFace_12|2|2|
|m_kontor_wallFace_15|4|4|
|m_kontor_wallFace_8|2|2|
|m_kontor_wallFace_9|2|2|
|m_kontor_wallTop_16|14|14|
|m_kontor_wallTop_17|19|19|
|m_kontor_wallTop_18|25|25|
|m_kontor_wet_27|3|3|
|m_kontor_wet_41|3|3|
|m_kontor_wet_43|7|7|
|tavern_bar_bar_0|2|2|
|tavern_bar_bar_1|4|4|
|tavern_bar_bar_2|2|2|
|tavern_barrel_barrel_side|2|2|
|tavern_shelf_bar_3|1|1|
|tavern_shelf_bar_5|2|2|
|tavern_shelf_bar_6|1|1|
|tavern_tableBase_floor_2|2|2|
|wallDoor|2|2|
|wood0|2|2|
|wood1|1|1|

### kraterwald

g_kraterwald · 60 × 40

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|g_kraterwald_ash_33|47|47|
|g_kraterwald_ash_35|37|37|
|g_kraterwald_ash_42|35|35|
|g_kraterwald_ash_43|42|42|
|g_kraterwald_ash_50|33|33|
|g_kraterwald_floor_0|197|197|
|g_kraterwald_floor_1|195|195|
|g_kraterwald_floor_16|194|194|
|g_kraterwald_floor_23|169|169|
|g_kraterwald_floor_8|167|167|
|g_kraterwald_path_17|88|88|
|g_kraterwald_path_24|104|104|
|g_kraterwald_path_25|85|85|
|g_kraterwald_path_34|101|101|
|g_kraterwald_rocks_12|3|3|
|g_kraterwald_rocks_13|2|2|
|g_kraterwald_rocks_4|2|2|
|g_kraterwald_rocks_5|4|4|
|g_kraterwald_shards_15|17|17|
|g_kraterwald_shards_21|18|18|
|g_kraterwald_shards_22|14|14|
|g_kraterwald_shards_40|12|12|
|g_kraterwald_shards_41|14|14|
|g_kraterwald_shards_47|13|13|
|g_kraterwald_shards_9|13|13|
|g_kraterwald_trees_14|178|178|
|g_kraterwald_trees_48|143|143|
|g_kraterwald_trees_6|178|178|
|g_kraterwald_trees_7|160|160|
|g_kraterwald_tufts_10|32|32|
|g_kraterwald_tufts_2|34|34|
|g_kraterwald_tufts_20|40|40|
|g_kraterwald_tufts_28|29|29|

### marsch

g_marsch · 60 × 40

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|g_marsch_floor_24|126|126|
|g_marsch_floor_25|144|144|
|g_marsch_floor_28|140|140|
|g_marsch_floor_30|106|106|
|g_marsch_floor_48|149|149|
|g_marsch_floor_49|118|118|
|g_marsch_floor_51|145|145|
|g_marsch_gas_4|1|1|
|g_marsch_gas_5|6|6|
|g_marsch_gas_6|1|1|
|g_marsch_gas_7|5|5|
|g_marsch_mud_10|101|101|
|g_marsch_mud_11|86|86|
|g_marsch_mud_8|80|80|
|g_marsch_mud_9|85|85|
|g_marsch_reeds_13|75|75|
|g_marsch_reeds_14|84|84|
|g_marsch_reeds_15|56|56|
|g_marsch_rocks_52|15|15|
|g_marsch_rocks_53|13|13|
|g_marsch_rocks_54|8|8|
|g_marsch_rocks_55|11|11|
|g_marsch_shoreN_32|47|47|
|g_marsch_shoreN_33|52|52|
|g_marsch_shoreN_34|49|49|
|g_marsch_shoreS_40|64|64|
|g_marsch_shoreS_42|64|64|
|g_marsch_water_0|138|138|
|g_marsch_water_1|138|138|
|g_marsch_water_2|126|126|
|g_marsch_water_3|145|145|
|g_marsch_wood_16|8|8|
|g_marsch_wood_17|9|9|
|g_marsch_wood_18|5|5|

### nachtmarkt

nachtmarkt · 30 × 13

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|1|1|
|crate|2|2|
|d_nachtmarkt_accent_4|1|1|
|d_nachtmarkt_accent_5|8|8|
|d_nachtmarkt_accent_7|2|2|
|d_nachtmarkt_accent_8|6|6|
|d_nachtmarkt_accent_9|1|1|
|d_nachtmarkt_floor_0|36|36|
|d_nachtmarkt_floor_1|31|31|
|d_nachtmarkt_floor_2|33|33|
|d_nachtmarkt_floor_22|40|40|
|d_nachtmarkt_floor_23|43|43|
|d_nachtmarkt_floor_3|32|32|
|nmArch|30|30|
|nmLedge|4|4|
|nmQuay|30|30|
|nmRail|4|4|
|nmWall0|15|15|
|nmWall1|11|11|
|water0|31|31|
|water1|29|29|

### nordtor

Grundthema · 64 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|4|4|
|bridgeLeft|4|4|
|bridgeMid|8|8|
|bridgeRight|4|4|
|cobble0|227|227|
|cobble1|231|231|
|cobble2|232|232|
|cobble3|202|202|
|crate|4|4|
|deadTree|4|4|
|fac_stein_door_0|4|4|
|fac_stein_door_1|3|3|
|fac_stein_eave_0|29|29|
|fac_stein_eave_1|35|35|
|fac_stein_roof_0|37|37|
|fac_stein_roof_1|38|38|
|fac_stein_roof_2|37|37|
|fac_stein_roof_3|30|30|
|fac_stein_wall_0|23|23|
|fac_stein_wall_1|45|45|
|fac_stein_wall_2|34|34|
|fac_stein_wall_3|19|19|
|fac_stein_wall_4|30|30|
|fac_stein_wall_5|34|34|
|fac_stein_window_0|6|6|
|fac_stein_window_1|6|6|
|fac_stein_window_2|6|6|
|fac_stein_window_3|3|3|
|fac_stein_window_4|11|11|
|fac_stein_window_5|9|9|
|fac_stein_window_6|9|9|
|fence|120|120|
|grass0|27|27|
|grass1|29|29|
|walk0|209|209|
|walk1|47|47|
|water0|67|67|
|water1|53|53|

### pestgassen

g_pestgassen · 58 × 38

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|11|11|
|crate|4|4|
|deadTree|5|5|
|fac_slum_door_0|14|14|
|fac_slum_door_1|7|7|
|fac_slum_eave_0|43|43|
|fac_slum_eave_1|55|55|
|fac_slum_roof_0|23|23|
|fac_slum_roof_1|29|29|
|fac_slum_roof_2|26|26|
|fac_slum_roof_3|20|20|
|fac_slum_wall_0|85|85|
|fac_slum_wall_1|66|66|
|fac_slum_wall_2|79|79|
|fac_slum_wall_3|99|99|
|fac_slum_wall_4|90|90|
|fac_slum_wall_5|83|83|
|fac_slum_window_0|23|23|
|fac_slum_window_1|17|17|
|fac_slum_window_2|24|24|
|fac_slum_window_3|16|16|
|fac_slum_window_4|29|29|
|fac_slum_window_5|20|20|
|fac_slum_window_6|27|27|
|g_pestgassen_barricade_41|30|30|
|g_pestgassen_barricade_42|27|27|
|g_pestgassen_barricade_43|30|30|
|g_pestgassen_floor_0|91|91|
|g_pestgassen_floor_1|102|102|
|g_pestgassen_floor_12|125|125|
|g_pestgassen_floor_13|123|123|
|g_pestgassen_floor_14|112|112|
|g_pestgassen_floor_15|127|127|
|g_pestgassen_floor_8|132|132|
|g_pestgassen_floor_9|127|127|
|g_pestgassen_rubble_37|9|9|
|g_pestgassen_rubble_38|5|5|
|g_pestgassen_rubble_39|6|6|
|g_pestgassen_weeds_10|52|52|
|g_pestgassen_weeds_11|87|87|
|g_pestgassen_weeds_2|43|43|
|g_pestgassen_weeds_3|76|76|
|walk0|3|3|
|walk1|2|2|

### resonanzkammer

j_resonanzkammer · 20 × 16

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|j_resonanzkammer_dais_34|1|1|
|j_resonanzkammer_dais_36|4|4|
|j_resonanzkammer_dais_44|1|1|
|j_resonanzkammer_dais_45|2|2|
|j_resonanzkammer_dais_46|2|2|
|j_resonanzkammer_dais_47|2|2|
|j_resonanzkammer_floor_0|34|34|
|j_resonanzkammer_floor_15|23|23|
|j_resonanzkammer_floor_56|26|26|
|j_resonanzkammer_floor_63|36|36|
|j_resonanzkammer_floor_7|35|35|
|j_resonanzkammer_floor_8|36|36|
|j_resonanzkammer_ring_0|1|1|
|j_resonanzkammer_ring_1|1|1|
|j_resonanzkammer_ring_10|1|1|
|j_resonanzkammer_ring_11|1|1|
|j_resonanzkammer_ring_12|1|1|
|j_resonanzkammer_ring_13|1|1|
|j_resonanzkammer_ring_14|1|1|
|j_resonanzkammer_ring_15|1|1|
|j_resonanzkammer_ring_2|1|1|
|j_resonanzkammer_ring_3|1|1|
|j_resonanzkammer_ring_4|1|1|
|j_resonanzkammer_ring_5|1|1|
|j_resonanzkammer_ring_56|1|1|
|j_resonanzkammer_ring_57|1|1|
|j_resonanzkammer_ring_58|1|1|
|j_resonanzkammer_ring_59|1|1|
|j_resonanzkammer_ring_6|1|1|
|j_resonanzkammer_ring_60|1|1|
|j_resonanzkammer_ring_61|1|1|
|j_resonanzkammer_ring_62|1|1|
|j_resonanzkammer_ring_63|1|1|
|j_resonanzkammer_ring_7|1|1|
|j_resonanzkammer_ring_8|1|1|
|j_resonanzkammer_ring_9|1|1|
|j_resonanzkammer_steps_42|4|4|
|j_resonanzkammer_wallDark_32|14|14|
|j_resonanzkammer_wallDark_33|9|9|
|j_resonanzkammer_wallDark_37|10|10|
|j_resonanzkammer_wallDark_38|7|7|
|j_resonanzkammer_wallDark_39|8|8|
|j_resonanzkammer_wallFace_24|2|2|
|j_resonanzkammer_wallFace_25|3|3|
|j_resonanzkammer_wallFace_26|3|3|
|j_resonanzkammer_wallFace_27|2|2|
|j_resonanzkammer_wallFace_28|2|2|
|j_resonanzkammer_wallFace_29|2|2|
|j_resonanzkammer_wallFace_30|2|2|
|j_resonanzkammer_wallFace_31|2|2|
|j_resonanzkammer_wallTop_16|2|2|
|j_resonanzkammer_wallTop_17|3|3|
|j_resonanzkammer_wallTop_18|3|3|
|j_resonanzkammer_wallTop_19|2|2|
|j_resonanzkammer_wallTop_20|2|2|
|j_resonanzkammer_wallTop_21|2|2|
|j_resonanzkammer_wallTop_22|2|2|
|j_resonanzkammer_wallTop_23|2|2|
|wallDoor|2|2|
|wood0|3|3|
|wood1|1|1|

### revier

Grundthema · 30 × 16

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|bars|5|5|
|gc_desk_0|2|2|
|gc_desk_1|2|2|
|gc_desk_2|1|1|
|gc_desk_3|1|1|
|gc_desk_5|1|1|
|gc_desk_6|1|1|
|gc_desk_7|2|2|
|gc_shelf_0|1|1|
|gc_shelf_1|1|1|
|gc_shelf_2|2|2|
|gc_shelf_3|1|1|
|gc_shelf_5|1|1|
|gc_shelf_6|2|2|
|gc_shelf_7|1|1|
|wallDoor|4|4|
|wallFace|33|33|
|wallTop|86|86|
|wood0|164|164|
|wood1|169|169|

### rostkapelle

warehouse · 24 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|altar|2|2|
|barrel|4|4|
|crate|4|4|
|gc_shelf_5|1|1|
|gc_shelf_7|1|1|
|stone|2|2|
|wallDoor|2|2|
|warehouse_debris_floor_broken|13|13|
|warehouse_floor_floor_1|61|61|
|warehouse_floor_floor_2|57|57|
|warehouse_floor_floor_3|53|53|
|warehouse_wallFace_tile_08|6|6|
|warehouse_wallFace_tile_09|7|7|
|warehouse_wallFace_tile_10|4|4|
|warehouse_wallFace_tile_12|5|5|
|warehouse_wallTop_tile_16|21|21|
|warehouse_wallTop_tile_17|20|20|
|warehouse_wallTop_tile_18|25|25|

### schlachthof

schlachthof · 30 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|3|3|
|crate|9|9|
|gc_desk_0|1|1|
|gc_desk_3|1|1|
|gc_shelf_0|1|1|
|gc_shelf_1|9|9|
|gc_shelf_2|4|4|
|gc_shelf_3|2|2|
|gc_shelf_5|1|1|
|gc_shelf_6|3|3|
|schlachthof_floor_floor_0|49|49|
|schlachthof_floor_floor_1|41|41|
|schlachthof_floor_floor_2|45|45|
|schlachthof_floor_floor_3|40|40|
|schlachthof_floor_floor_4|50|50|
|schlachthof_wallFace_wall_0|4|4|
|schlachthof_wallFace_wall_1|3|3|
|schlachthof_wallFace_wall_2|5|5|
|schlachthof_wallFace_wall_3|3|3|
|schlachthof_wallFace_wall_4|1|1|
|schlachthof_wallFace_wall_5|5|5|
|schlachthof_wallFace_wall_6|6|6|
|schlachthof_wallTop_wall_10|21|21|
|schlachthof_wallTop_wall_11|21|21|
|schlachthof_wallTop_wall_8|24|24|
|schlachthof_wallTop_wall_9|17|17|
|schlachthof_wet_wet_floor_0|7|7|
|schlachthof_wet_wet_floor_1|15|15|
|schlachthof_wet_wet_floor_2|13|13|
|schlachthof_wet_wet_floor_3|5|5|
|schlachthof_wet_wet_floor_4|5|5|
|wallDoor|3|3|
|wood0|1|1|
|wood1|2|2|

### schleierhaus

b_keller · 30 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|b_keller_floor_0|43|43|
|b_keller_floor_1|48|48|
|b_keller_floor_16|39|39|
|b_keller_floor_17|43|43|
|b_keller_floor_8|46|46|
|b_keller_floor_9|38|38|
|b_keller_wallFace_11|12|12|
|b_keller_wallFace_12|15|15|
|b_keller_wallFace_3|15|15|
|b_keller_wallFace_4|12|12|
|b_keller_wallTop_28|90|90|
|tavern_bar_bar_0|1|1|
|tavern_bar_bar_1|3|3|
|tavern_bar_bar_2|1|1|
|tavern_barrel_barrel_side|2|2|
|tavern_shelf_bar_5|2|2|
|tavern_shelf_bar_6|2|2|
|tavern_tableBase_floor_2|2|2|
|wallDoor|4|4|
|wood0|1|1|
|wood1|1|1|

### spiegelkabinett

k_spiegelkabinett · 26 × 16

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|k_spiegelkabinett_arrow_40|7|7|
|k_spiegelkabinett_chalk_41|1|1|
|k_spiegelkabinett_chalk_42|2|2|
|k_spiegelkabinett_chalk_43|1|1|
|k_spiegelkabinett_chalk_45|3|3|
|k_spiegelkabinett_chalk_46|2|2|
|k_spiegelkabinett_chalk_47|1|1|
|k_spiegelkabinett_floor_0|22|22|
|k_spiegelkabinett_floor_1|23|23|
|k_spiegelkabinett_floor_2|24|24|
|k_spiegelkabinett_floor_3|24|24|
|k_spiegelkabinett_floor_4|25|25|
|k_spiegelkabinett_floor_48|18|18|
|k_spiegelkabinett_floor_5|23|23|
|k_spiegelkabinett_floor_50|18|18|
|k_spiegelkabinett_floor_52|16|16|
|k_spiegelkabinett_floor_54|24|24|
|k_spiegelkabinett_floor_6|19|19|
|k_spiegelkabinett_floor_7|16|16|
|k_spiegelkabinett_mirror_32|12|12|
|k_spiegelkabinett_mirror_33|12|12|
|k_spiegelkabinett_mirror_34|6|6|
|k_spiegelkabinett_mirror_35|9|9|
|k_spiegelkabinett_wallFace_16|3|3|
|k_spiegelkabinett_wallFace_17|3|3|
|k_spiegelkabinett_wallFace_18|4|4|
|k_spiegelkabinett_wallFace_19|3|3|
|k_spiegelkabinett_wallFace_20|1|1|
|k_spiegelkabinett_wallFace_21|5|5|
|k_spiegelkabinett_wallFace_22|5|5|
|k_spiegelkabinett_wallTop_10|6|6|
|k_spiegelkabinett_wallTop_11|6|6|
|k_spiegelkabinett_wallTop_12|5|5|
|k_spiegelkabinett_wallTop_13|5|5|
|k_spiegelkabinett_wallTop_14|6|6|
|k_spiegelkabinett_wallTop_15|6|6|
|k_spiegelkabinett_wallTop_8|22|22|
|k_spiegelkabinett_wallTop_9|22|22|
|wallDoor|2|2|
|wood0|1|1|
|wood1|3|3|

### sternwarte

sternwarte · 18 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|crate|4|4|
|gc_desk_0|1|1|
|gc_desk_3|1|1|
|gc_desk_6|1|1|
|gc_shelf_0|1|1|
|gc_shelf_1|1|1|
|gc_shelf_3|1|1|
|gc_shelf_4|2|2|
|sternwarte_floor_floor_round_0|62|62|
|sternwarte_floor_floor_round_1|51|51|
|sternwarte_floor_floor_round_2|48|48|
|sternwarte_wallFace_wall_0|6|6|
|sternwarte_wallFace_wall_1|5|5|
|sternwarte_wallFace_wall_2|1|1|
|sternwarte_wallFace_wall_3|4|4|
|sternwarte_wallTop_wall_4|18|18|
|sternwarte_wallTop_wall_5|9|9|
|sternwarte_wallTop_wall_6|18|18|
|sternwarte_wallTop_wall_7|13|13|
|stone|1|1|
|wallDoor|2|2|
|wood0|1|1|
|wood1|1|1|

### tavern

tavern · 20 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|tavern_bar_bar_0|1|1|
|tavern_bar_bar_1|4|4|
|tavern_bar_bar_2|1|1|
|tavern_barrel_barrel_side|6|6|
|tavern_floor_floor_1|49|49|
|tavern_floor_floor_2|41|41|
|tavern_floor_floor_3|43|43|
|tavern_shelf_bar_3|1|1|
|tavern_shelf_bar_4|3|3|
|tavern_shelf_bar_5|2|2|
|tavern_tableBase_floor_2|8|8|
|tavern_wallFace_wall_1|5|5|
|tavern_wallFace_wall_2|5|5|
|tavern_wallFace_wall_4|2|2|
|tavern_wallFace_wall_window_0|2|2|
|tavern_wallFace_wall_window_1|2|2|
|tavern_wallFace_wall_window_3|2|2|
|tavern_wallTop_wall_0|28|28|
|tavern_wallTop_wall_3|30|30|
|wallDoor|2|2|
|wood0|1|1|
|wood1|2|2|

### theater

theater · 36 × 20

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|2|2|
|crate|2|2|
|gc_shelf_3|2|2|
|gc_shelf_5|2|2|
|theater_floor_floor_0|102|102|
|theater_floor_floor_1|88|88|
|theater_floor_floor_2|94|94|
|theater_floor_floor_3|95|95|
|theater_floor_floor_4|89|89|
|theater_seat_seat_0|25|25|
|theater_seat_seat_1|16|16|
|theater_seat_seat_2|19|19|
|theater_wallFace_backstage_0|18|18|
|theater_wallFace_backstage_1|18|18|
|theater_wallFace_backstage_2|21|21|
|theater_wallFace_backstage_3|15|15|
|theater_wallTop_backstage_0|106|106|
|wallDoor|2|2|
|wood0|2|2|
|wood1|2|2|

### traumkeller

m_traumkeller · 20 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|m_traumkeller_dais_24|1|1|
|m_traumkeller_dais_25|2|2|
|m_traumkeller_dais_26|1|1|
|m_traumkeller_dais_27|1|1|
|m_traumkeller_dais_28|2|2|
|m_traumkeller_dais_29|1|1|
|m_traumkeller_floor_0|20|20|
|m_traumkeller_floor_1|21|21|
|m_traumkeller_floor_2|22|22|
|m_traumkeller_floor_22|17|17|
|m_traumkeller_floor_23|14|14|
|m_traumkeller_floor_3|26|26|
|m_traumkeller_floor_30|17|17|
|m_traumkeller_floor_31|15|15|
|m_traumkeller_threads_35|7|7|
|m_traumkeller_threads_37|2|2|
|m_traumkeller_threads_39|2|2|
|m_traumkeller_threads_4|3|3|
|m_traumkeller_threads_5|8|8|
|m_traumkeller_threads_6|6|6|
|m_traumkeller_threads_7|6|6|
|m_traumkeller_wallDark_45|20|20|
|m_traumkeller_wallDark_46|15|15|
|m_traumkeller_wallDark_47|9|9|
|m_traumkeller_wallFace_16|2|2|
|m_traumkeller_wallFace_17|1|1|
|m_traumkeller_wallFace_18|3|3|
|m_traumkeller_wallFace_19|5|5|
|m_traumkeller_wallFace_20|4|4|
|m_traumkeller_wallFace_21|3|3|
|m_traumkeller_wallTop_10|10|10|
|m_traumkeller_wallTop_8|8|8|
|wallDoor|2|2|
|wood0|3|3|
|wood1|1|1|

### uhrturm

uhrturm · 20 × 20

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|2|2|
|crate|6|6|
|gc_desk_0|2|2|
|gc_desk_3|1|1|
|gc_desk_7|1|1|
|gc_shelf_5|1|1|
|gc_shelf_7|1|1|
|stone|1|1|
|uhrturm_floor_floor_0|36|36|
|uhrturm_floor_floor_1|33|33|
|uhrturm_floor_floor_2|41|41|
|uhrturm_floor_floor_3|38|38|
|uhrturm_floor_floor_4|31|31|
|uhrturm_floor_floor_5|25|25|
|uhrturm_floor_floor_6|26|26|
|uhrturm_floor_floor_7|29|29|
|uhrturm_wallFace_wall_0|10|10|
|uhrturm_wallFace_wall_1|10|10|
|uhrturm_wallFace_wall_2|8|8|
|uhrturm_wallFace_wall_3|11|11|
|uhrturm_wallFace_wall_5|9|9|
|uhrturm_wallTop_wall_12|22|22|
|uhrturm_wallTop_wall_13|18|18|
|uhrturm_wallTop_wall_14|20|20|
|uhrturm_wallTop_wall_15|14|14|
|wallDoor|2|2|
|wood0|1|1|
|wood1|1|1|

### waisenhaus

m_waisenhaus · 30 × 18

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|m_waisenhaus_dorm_10|34|34|
|m_waisenhaus_dorm_11|46|46|
|m_waisenhaus_dorm_8|41|41|
|m_waisenhaus_dorm_9|41|41|
|m_waisenhaus_floor_0|58|58|
|m_waisenhaus_floor_1|54|54|
|m_waisenhaus_floor_2|42|42|
|m_waisenhaus_floor_3|40|40|
|m_waisenhaus_under_9|32|32|
|m_waisenhaus_wallFace_32|4|4|
|m_waisenhaus_wallFace_33|2|2|
|m_waisenhaus_wallFace_34|5|5|
|m_waisenhaus_wallFace_35|4|4|
|m_waisenhaus_wallFace_40|1|1|
|m_waisenhaus_wallFace_41|6|6|
|m_waisenhaus_wallFace_42|7|7|
|m_waisenhaus_wallTop_24|18|18|
|m_waisenhaus_wallTop_25|17|17|
|m_waisenhaus_wallTop_26|17|17|
|m_waisenhaus_wallTop_27|29|29|
|m_waisenhaus_wallTop_28|15|15|
|m_waisenhaus_window_29|6|6|
|tavern_bar_bar_0|2|2|
|tavern_bar_bar_1|6|6|
|tavern_bar_bar_2|2|2|
|tavern_barrel_barrel_side|2|2|
|tavern_shelf_bar_3|1|1|
|tavern_shelf_bar_5|2|2|
|tavern_shelf_bar_6|1|1|
|wallDoor|2|2|
|wood0|1|1|
|wood1|2|2|

### warehouse

warehouse · 22 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|altar|2|2|
|barrel|2|2|
|crate|6|6|
|stone|2|2|
|wallDoor|2|2|
|warehouse_debris_floor_broken|13|13|
|warehouse_floor_floor_1|53|53|
|warehouse_floor_floor_2|51|51|
|warehouse_floor_floor_3|51|51|
|warehouse_wallFace_tile_08|6|6|
|warehouse_wallFace_tile_09|7|7|
|warehouse_wallFace_tile_10|2|2|
|warehouse_wallFace_tile_12|5|5|
|warehouse_wallTop_tile_16|21|21|
|warehouse_wallTop_tile_17|20|20|
|warehouse_wallTop_tile_18|21|21|

### pfandhaus

b_auktion · 16 × 10

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|b_auktion_floor_0|32|32|
|b_auktion_floor_1|18|18|
|b_auktion_floor_2|32|32|
|b_auktion_wallFace_4|4|4|
|b_auktion_wallFace_5|5|5|
|b_auktion_wallFace_6|1|1|
|b_auktion_wallFace_7|4|4|
|b_auktion_wallTop_3|46|46|
|stone|1|1|
|tavern_bar_bar_0|1|1|
|tavern_bar_bar_1|4|4|
|tavern_bar_bar_2|1|1|
|tavern_shelf_bar_3|1|1|
|tavern_shelf_bar_4|3|3|
|tavern_shelf_bar_5|1|1|
|tavern_shelf_bar_6|3|3|
|wallDoor|2|2|
|wood1|1|1|

### bestatter

b_sanatorium · 18 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|b_sanatorium_floor_1|32|32|
|b_sanatorium_floor_4|25|25|
|b_sanatorium_floor_5|24|24|
|b_sanatorium_floor_6|33|33|
|b_sanatorium_wallFace_10|1|1|
|b_sanatorium_wallFace_11|4|4|
|b_sanatorium_wallFace_8|5|5|
|b_sanatorium_wallFace_9|6|6|
|b_sanatorium_wallTop_10|16|16|
|b_sanatorium_wallTop_11|16|16|
|b_sanatorium_wallTop_8|17|17|
|b_sanatorium_wallTop_9|10|10|
|stone|2|2|
|tavern_shelf_bar_4|2|2|
|tavern_shelf_bar_5|1|1|
|tavern_tableBase_floor_2|2|2|
|wallDoor|2|2|

### hafenmeisterei

warehouse · 18 × 10

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|crate|3|3|
|gc_desk_0|1|1|
|gc_desk_2|1|1|
|gc_desk_7|1|1|
|gc_shelf_0|1|1|
|gc_shelf_2|1|1|
|gc_shelf_3|1|1|
|wallDoor|2|2|
|warehouse_debris_floor_broken|5|5|
|warehouse_floor_floor_1|36|36|
|warehouse_floor_floor_2|23|23|
|warehouse_floor_floor_3|38|38|
|warehouse_wallFace_tile_08|6|6|
|warehouse_wallFace_tile_09|5|5|
|warehouse_wallFace_tile_10|1|1|
|warehouse_wallFace_tile_12|4|4|
|warehouse_wallTop_tile_16|16|16|
|warehouse_wallTop_tile_17|16|16|
|warehouse_wallTop_tile_18|18|18|
|wood1|1|1|

### mietskaserne

d_wohnung · 16 × 10

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|d_wohnung_floor_0|47|47|
|d_wohnung_floor_1|44|44|
|d_wohnung_wallFace_16|3|3|
|d_wohnung_wallFace_17|5|5|
|d_wohnung_wallFace_18|2|2|
|d_wohnung_wallFace_24|1|1|
|d_wohnung_wallFace_25|2|2|
|d_wohnung_wallFace_26|1|1|
|d_wohnung_wallTop_48|19|19|
|d_wohnung_wallTop_49|21|21|
|d_wohnung_wallTop_50|12|12|
|stone|1|1|
|wallDoor|2|2|

### revier_fluegel

Grundthema · 32 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|crate|2|2|
|gc_desk_5|1|1|
|gc_desk_7|1|1|
|gc_shelf_0|1|1|
|gc_shelf_2|1|1|
|gc_shelf_3|1|1|
|gc_shelf_6|3|3|
|wallDoor|2|2|
|wallFace|50|50|
|wallTop|98|98|
|wood0|96|96|
|wood1|96|96|

### buero

Grundthema · 16 × 10

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|gc_desk_0|1|1|
|gc_desk_1|1|1|
|gc_desk_7|1|1|
|gc_shelf_0|1|1|
|gc_shelf_2|1|1|
|gc_shelf_3|1|1|
|wallDoor|2|2|
|wallFace|14|14|
|wallTop|46|46|
|wood0|46|46|
|wood1|46|46|

### treffen_waage

o_waage · 18 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|o_waage_floor_0|35|35|
|o_waage_floor_1|24|24|
|o_waage_floor_2|24|24|
|o_waage_floor_3|28|28|
|o_waage_grate_24|2|2|
|o_waage_niche_19|1|1|
|o_waage_wallFace_16|3|3|
|o_waage_wallFace_22|6|6|
|o_waage_wallFace_23|4|4|
|o_waage_wallTop_17|14|14|
|o_waage_wallTop_20|22|22|
|o_waage_wallTop_21|18|18|
|o_waage_wet_4|6|6|
|o_waage_wet_7|11|11|

### treffen_kreide

o_kreide · 18 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|o_kreide_chalk_11|1|1|
|o_kreide_chalk_12|1|1|
|o_kreide_chalk_15|3|3|
|o_kreide_chalk_5|1|1|
|o_kreide_chalk_7|2|2|
|o_kreide_chalk_8|1|1|
|o_kreide_chalk_9|1|1|
|o_kreide_floor_0|33|33|
|o_kreide_floor_1|24|24|
|o_kreide_floor_2|20|20|
|o_kreide_floor_3|31|31|
|o_kreide_shelf_26|6|6|
|o_kreide_shelf_28|4|4|
|o_kreide_wallFace_18|3|3|
|o_kreide_wallFace_20|7|7|
|o_kreide_wallFace_22|6|6|
|o_kreide_wallTop_16|12|12|
|o_kreide_wallTop_17|22|22|
|o_kreide_wallTop_21|18|18|
|wallDoor|2|2|

### treffen_russ

o_russ · 20 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|o_russ_ash_6|4|4|
|o_russ_floor_0|40|40|
|o_russ_floor_1|35|35|
|o_russ_floor_2|28|28|
|o_russ_floor_3|37|37|
|o_russ_wallFace_20|3|3|
|o_russ_wallFace_21|8|8|
|o_russ_wallFace_23|7|7|
|o_russ_wallTop_16|23|23|
|o_russ_wallTop_17|33|33|
|wallDoor|2|2|

### treffen_lichtlose

s_lichtlose · 20 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|s_lichtlose_ash_4|8|8|
|s_lichtlose_ash_5|7|7|
|s_lichtlose_ash_6|7|7|
|s_lichtlose_ash_7|4|4|
|s_lichtlose_floor_0|35|35|
|s_lichtlose_floor_1|28|28|
|s_lichtlose_floor_2|22|22|
|s_lichtlose_floor_3|33|33|
|s_lichtlose_wallFace_10|2|2|
|s_lichtlose_wallFace_11|4|4|
|s_lichtlose_wallFace_8|6|6|
|s_lichtlose_wallFace_9|6|6|
|s_lichtlose_wallTop_12|14|14|
|s_lichtlose_wallTop_13|12|12|
|s_lichtlose_wallTop_14|17|17|
|s_lichtlose_wallTop_15|13|13|
|wallDoor|2|2|

### treffen_salz

s_salz · 20 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|s_salz_floor_0|35|35|
|s_salz_floor_1|29|29|
|s_salz_floor_2|20|20|
|s_salz_floor_3|27|27|
|s_salz_sand_4|8|8|
|s_salz_sand_5|6|6|
|s_salz_sand_6|9|9|
|s_salz_sand_7|10|10|
|s_salz_wallFace_12|6|6|
|s_salz_wallFace_13|6|6|
|s_salz_wallFace_14|2|2|
|s_salz_wallFace_15|4|4|
|s_salz_wallTop_10|17|17|
|s_salz_wallTop_11|13|13|
|s_salz_wallTop_8|14|14|
|s_salz_wallTop_9|12|12|
|wallDoor|2|2|

### wx_bahnhof

c_bahnhof_wx · 40 × 18

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|4|4|
|c_bahnhof_wx_edge_4|7|7|
|c_bahnhof_wx_edge_5|13|13|
|c_bahnhof_wx_edge_6|14|14|
|c_bahnhof_wx_edge_7|9|9|
|c_bahnhof_wx_rails_10|17|17|
|c_bahnhof_wx_rails_11|23|23|
|c_bahnhof_wx_rails_8|18|18|
|c_bahnhof_wx_rails_9|22|22|
|crate|7|7|
|fac_wx_bahnhof_door_0|1|1|
|fac_wx_bahnhof_eave_0|8|8|
|fac_wx_bahnhof_eave_1|4|4|
|fac_wx_bahnhof_wall_0|1|1|
|fac_wx_bahnhof_wall_2|1|1|
|fac_wx_bahnhof_wall_3|1|1|
|fac_wx_bahnhof_wall_4|2|2|
|fac_wx_bahnhof_wall_5|2|2|
|fac_wx_bahnhof_window_0|2|2|
|fac_wx_bahnhof_window_2|1|1|
|fac_wx_bahnhof_window_3|1|1|
|fac_wx_fischhalle_door_0|1|1|
|fac_wx_fischhalle_eave_0|6|6|
|fac_wx_fischhalle_eave_1|10|10|
|fac_wx_fischhalle_wall_1|2|2|
|fac_wx_fischhalle_wall_2|4|4|
|fac_wx_fischhalle_wall_3|2|2|
|fac_wx_fischhalle_wall_4|2|2|
|fac_wx_fischhalle_wall_5|1|1|
|fac_wx_fischhalle_window_3|1|1|
|fac_wx_fischhalle_window_4|1|1|
|fac_wx_fischhalle_window_5|1|1|
|fac_wx_fischhalle_window_6|1|1|
|fac_wx_salzspeicher_door_0|1|0|
|fac_wx_salzspeicher_eave_0|5|0|
|fac_wx_salzspeicher_eave_1|7|0|
|fac_wx_salzspeicher_nacht_door_0|0|1|
|fac_wx_salzspeicher_nacht_eave_0|0|5|
|fac_wx_salzspeicher_nacht_eave_1|0|7|
|fac_wx_salzspeicher_nacht_wall_1|0|1|
|fac_wx_salzspeicher_nacht_wall_2|0|1|
|fac_wx_salzspeicher_nacht_wall_3|0|2|
|fac_wx_salzspeicher_nacht_wall_4|0|2|
|fac_wx_salzspeicher_nacht_wall_5|0|1|
|fac_wx_salzspeicher_nacht_window_2|0|2|
|fac_wx_salzspeicher_nacht_window_4|0|1|
|fac_wx_salzspeicher_nacht_window_6|0|1|
|fac_wx_salzspeicher_wall_1|1|0|
|fac_wx_salzspeicher_wall_2|1|0|
|fac_wx_salzspeicher_wall_3|2|0|
|fac_wx_salzspeicher_wall_4|2|0|
|fac_wx_salzspeicher_wall_5|1|0|
|fac_wx_salzspeicher_window_2|2|0|
|fac_wx_salzspeicher_window_4|1|0|
|fac_wx_salzspeicher_window_6|1|0|
|fence|40|40|
|r_wexmoor_bridge_52|8|8|
|r_wexmoor_edgeE_9|2|2|
|r_wexmoor_edgeW_11|2|2|
|r_wexmoor_floor_0|1|1|
|r_wexmoor_floor_1|1|1|
|r_wexmoor_floor_2|3|3|
|r_wexmoor_floor_3|3|3|
|r_wexmoor_path_48|80|80|
|r_wexmoor_path_49|78|78|
|r_wexmoor_path_50|73|73|
|r_wexmoor_path_51|75|75|
|r_wexmoor_quayN_58|36|36|
|r_wexmoor_quayS_60|36|36|
|r_wexmoor_reeds_28|3|3|
|r_wexmoor_reeds_29|2|2|
|r_wexmoor_water_20|19|19|
|r_wexmoor_water_22|17|17|
|r_wexmoor_water_24|15|15|
|r_wexmoor_water_26|12|12|

### wx_torfstich

r_torf · 40 × 17

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|g_marsch_floor_24|138|138|
|g_marsch_floor_25|33|33|
|g_marsch_floor_28|40|40|
|g_marsch_floor_30|13|13|
|g_marsch_reeds_13|39|39|
|g_marsch_reeds_14|49|49|
|g_marsch_reeds_15|30|30|
|g_marsch_rocks_53|1|1|
|g_marsch_rocks_54|1|1|
|g_marsch_rocks_55|3|3|
|g_marsch_shoreN_32|8|8|
|g_marsch_shoreN_33|8|8|
|g_marsch_shoreN_34|4|4|
|g_marsch_shoreS_40|9|9|
|g_marsch_shoreS_42|11|11|
|r_torf_floor_42|13|13|
|r_torf_floor_43|22|22|
|r_torf_floor_44|9|9|
|r_torf_floor_45|19|19|
|r_torf_wet_46|5|5|
|r_torf_wet_47|3|3|
|r_wexmoor_edgeE_9|4|4|
|r_wexmoor_edgeN_8|13|13|
|r_wexmoor_edgeS_10|13|13|
|r_wexmoor_edgeW_11|6|6|
|r_wexmoor_floor_0|4|4|
|r_wexmoor_floor_1|4|4|
|r_wexmoor_floor_2|2|2|
|r_wexmoor_floor_3|4|4|
|r_wexmoor_water_20|48|48|
|r_wexmoor_water_22|45|45|
|r_wexmoor_water_24|41|41|
|r_wexmoor_water_26|33|33|
|r_wexmoor_wood_4|1|1|
|r_wexmoor_wood_5|1|1|
|r_wexmoor_wood_6|2|2|
|r_wexmoor_wood_7|1|1|

### wx_kahn

q_kajuete · 16 × 9

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|q_kajuete_floor_0|26|26|
|q_kajuete_floor_1|14|14|
|q_kajuete_floor_2|15|15|
|q_kajuete_floor_3|17|17|
|q_kajuete_porthole_12|2|2|
|q_kajuete_wallFace_15|5|5|
|q_kajuete_wallFace_16|5|5|
|q_kajuete_wallFace_9|2|2|
|q_kajuete_wallTop_8|44|44|
|q_kajuete_wet_6|2|2|
|q_kajuete_wet_7|4|4|
|tavern_shelf_bar_3|1|1|
|tavern_shelf_bar_4|2|2|
|tavern_shelf_bar_6|1|1|
|tavern_tableBase_floor_2|2|2|
|wallDoor|2|2|

### wx_zelle

r_zelle · 11 × 7

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|r_zelle_bars_32|4|4|
|r_zelle_floor_24|14|14|
|r_zelle_floor_25|4|4|
|r_zelle_floor_26|7|7|
|r_zelle_floor_27|7|7|
|r_zelle_wallFace_29|9|9|
|r_zelle_wallTop_28|32|32|

### wx_salzmarkt

r_salzmarkt · 40 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|fac_wx_apotheke_door_1|1|1|
|fac_wx_apotheke_eave_0|4|4|
|fac_wx_apotheke_eave_1|6|6|
|fac_wx_apotheke_wall_0|2|2|
|fac_wx_apotheke_wall_1|4|4|
|fac_wx_apotheke_wall_2|2|2|
|fac_wx_apotheke_wall_3|3|3|
|fac_wx_apotheke_wall_4|3|3|
|fac_wx_apotheke_wall_5|1|1|
|fac_wx_apotheke_window_0|2|2|
|fac_wx_apotheke_window_1|1|1|
|fac_wx_apotheke_window_4|1|1|
|fac_wx_fischerhaus_door_0|1|1|
|fac_wx_fischerhaus_eave_0|6|6|
|fac_wx_fischerhaus_eave_1|1|1|
|fac_wx_fischerhaus_wall_2|3|3|
|fac_wx_fischerhaus_wall_3|1|1|
|fac_wx_fischerhaus_wall_4|3|3|
|fac_wx_fischerhaus_wall_5|2|2|
|fac_wx_fischerhaus_window_0|1|1|
|fac_wx_fischerhaus_window_3|1|1|
|fac_wx_fischerhaus_window_5|2|2|
|fac_wx_fischhalle_door_0|1|1|
|fac_wx_fischhalle_eave_0|2|2|
|fac_wx_fischhalle_eave_1|4|4|
|fac_wx_fischhalle_wall_0|1|1|
|fac_wx_fischhalle_wall_1|1|1|
|fac_wx_fischhalle_wall_2|2|2|
|fac_wx_fischhalle_wall_4|2|2|
|fac_wx_fischhalle_wall_5|2|2|
|fac_wx_fischhalle_window_1|1|1|
|fac_wx_fischhalle_window_2|1|1|
|fac_wx_fischhalle_window_3|1|1|
|fac_wx_salzspeicher_door_0|1|0|
|fac_wx_salzspeicher_eave_0|3|0|
|fac_wx_salzspeicher_eave_1|5|0|
|fac_wx_salzspeicher_nacht_door_0|0|1|
|fac_wx_salzspeicher_nacht_eave_0|0|3|
|fac_wx_salzspeicher_nacht_eave_1|0|5|
|fac_wx_salzspeicher_nacht_wall_0|0|2|
|fac_wx_salzspeicher_nacht_wall_1|0|1|
|fac_wx_salzspeicher_nacht_wall_2|0|3|
|fac_wx_salzspeicher_nacht_wall_3|0|2|
|fac_wx_salzspeicher_nacht_wall_4|0|1|
|fac_wx_salzspeicher_nacht_wall_5|0|2|
|fac_wx_salzspeicher_nacht_window_0|0|1|
|fac_wx_salzspeicher_nacht_window_4|0|2|
|fac_wx_salzspeicher_nacht_window_5|0|1|
|fac_wx_salzspeicher_wall_0|2|0|
|fac_wx_salzspeicher_wall_1|1|0|
|fac_wx_salzspeicher_wall_2|3|0|
|fac_wx_salzspeicher_wall_3|2|0|
|fac_wx_salzspeicher_wall_4|1|0|
|fac_wx_salzspeicher_wall_5|2|0|
|fac_wx_salzspeicher_window_0|1|0|
|fac_wx_salzspeicher_window_4|2|0|
|fac_wx_salzspeicher_window_5|1|0|
|fac_wx_seilerhaus_door_1|1|1|
|fac_wx_seilerhaus_eave_0|4|4|
|fac_wx_seilerhaus_eave_1|5|5|
|fac_wx_seilerhaus_wall_0|3|3|
|fac_wx_seilerhaus_wall_1|4|4|
|fac_wx_seilerhaus_wall_2|2|2|
|fac_wx_seilerhaus_wall_3|2|2|
|fac_wx_seilerhaus_wall_4|3|3|
|fac_wx_seilerhaus_window_0|1|1|
|fac_wx_seilerhaus_window_2|1|1|
|fac_wx_seilerhaus_window_4|1|1|
|r_salzmarkt_sand_56|6|6|
|r_salzmarkt_sand_57|8|8|
|r_wexmoor_edgeN_8|40|40|
|r_wexmoor_floor_0|86|86|
|r_wexmoor_floor_1|72|72|
|r_wexmoor_floor_2|70|70|
|r_wexmoor_floor_3|78|78|
|r_wexmoor_wood_4|18|18|
|r_wexmoor_wood_5|19|19|
|r_wexmoor_wood_6|23|23|
|r_wexmoor_wood_7|20|20|

### wx_bojenhafen

r_wexmoor · 40 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|2|2|
|crate|4|4|
|fac_wx_bojenwart_door_0|1|1|
|fac_wx_bojenwart_eave_0|13|13|
|fac_wx_bojenwart_eave_1|11|11|
|fac_wx_bojenwart_wall_0|2|2|
|fac_wx_bojenwart_wall_1|1|1|
|fac_wx_bojenwart_wall_2|3|3|
|fac_wx_bojenwart_wall_3|4|4|
|fac_wx_bojenwart_wall_4|4|4|
|fac_wx_bojenwart_wall_5|1|1|
|fac_wx_bojenwart_window_0|2|2|
|fac_wx_bojenwart_window_2|2|2|
|fac_wx_bojenwart_window_3|1|1|
|fac_wx_bojenwart_window_4|1|1|
|fac_wx_bojenwart_window_5|2|2|
|fac_wx_fischhalle_door_1|1|1|
|fac_wx_fischhalle_eave_0|6|6|
|fac_wx_fischhalle_eave_1|10|10|
|fac_wx_fischhalle_wall_0|1|1|
|fac_wx_fischhalle_wall_1|3|3|
|fac_wx_fischhalle_wall_2|2|2|
|fac_wx_fischhalle_wall_4|3|3|
|fac_wx_fischhalle_window_0|2|2|
|fac_wx_fischhalle_window_1|1|1|
|fac_wx_fischhalle_window_3|1|1|
|fac_wx_fischhalle_window_4|1|1|
|fac_wx_fischhalle_window_5|1|1|
|r_wexmoor_edgeE_9|4|4|
|r_wexmoor_edgeN_8|20|20|
|r_wexmoor_edgeS_10|12|12|
|r_wexmoor_edgeW_11|4|4|
|r_wexmoor_floor_0|46|46|
|r_wexmoor_floor_1|30|30|
|r_wexmoor_floor_2|40|40|
|r_wexmoor_floor_3|42|42|
|r_wexmoor_quayS_60|32|32|
|r_wexmoor_reeds_28|4|4|
|r_wexmoor_reeds_29|5|5|
|r_wexmoor_water_20|33|33|
|r_wexmoor_water_22|35|35|
|r_wexmoor_water_24|21|21|
|r_wexmoor_water_26|26|26|
|r_wexmoor_wood_4|12|12|
|r_wexmoor_wood_5|12|12|
|r_wexmoor_wood_6|5|5|
|r_wexmoor_wood_7|11|11|

### wx_oberstadt

r_oberstadt · 44 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|deadTree|2|2|
|fac_wx_akademie_door_1|1|0|
|fac_wx_akademie_eave_0|4|0|
|fac_wx_akademie_eave_1|4|0|
|fac_wx_akademie_nacht_door_1|0|1|
|fac_wx_akademie_nacht_eave_0|0|4|
|fac_wx_akademie_nacht_eave_1|0|4|
|fac_wx_akademie_nacht_wall_0|0|1|
|fac_wx_akademie_nacht_wall_1|0|4|
|fac_wx_akademie_nacht_wall_3|0|1|
|fac_wx_akademie_nacht_wall_4|0|2|
|fac_wx_akademie_nacht_wall_5|0|1|
|fac_wx_akademie_nacht_window_0|0|3|
|fac_wx_akademie_nacht_window_2|0|2|
|fac_wx_akademie_nacht_window_6|0|1|
|fac_wx_akademie_wall_0|1|0|
|fac_wx_akademie_wall_1|4|0|
|fac_wx_akademie_wall_3|1|0|
|fac_wx_akademie_wall_4|2|0|
|fac_wx_akademie_wall_5|1|0|
|fac_wx_akademie_window_0|3|0|
|fac_wx_akademie_window_2|2|0|
|fac_wx_akademie_window_6|1|0|
|fac_wx_glocke_door_1|1|1|
|fac_wx_glocke_eave_0|4|4|
|fac_wx_glocke_eave_1|5|5|
|fac_wx_glocke_wall_0|1|1|
|fac_wx_glocke_wall_2|5|5|
|fac_wx_glocke_wall_5|5|5|
|fac_wx_glocke_window_0|1|1|
|fac_wx_glocke_window_2|1|1|
|fac_wx_glocke_window_3|3|3|
|fac_wx_glocke_window_6|1|1|
|fac_wx_lucent_door_1|1|0|
|fac_wx_lucent_eave_0|3|0|
|fac_wx_lucent_eave_1|5|0|
|fac_wx_lucent_nacht_door_1|0|1|
|fac_wx_lucent_nacht_eave_0|0|3|
|fac_wx_lucent_nacht_eave_1|0|5|
|fac_wx_lucent_nacht_wall_0|0|2|
|fac_wx_lucent_nacht_wall_1|0|2|
|fac_wx_lucent_nacht_wall_2|0|1|
|fac_wx_lucent_nacht_wall_3|0|1|
|fac_wx_lucent_nacht_wall_4|0|3|
|fac_wx_lucent_nacht_window_0|0|3|
|fac_wx_lucent_nacht_window_1|0|1|
|fac_wx_lucent_nacht_window_5|0|1|
|fac_wx_lucent_nacht_window_6|0|1|
|fac_wx_lucent_wall_0|2|0|
|fac_wx_lucent_wall_1|2|0|
|fac_wx_lucent_wall_2|1|0|
|fac_wx_lucent_wall_3|1|0|
|fac_wx_lucent_wall_4|3|0|
|fac_wx_lucent_window_0|3|0|
|fac_wx_lucent_window_1|1|0|
|fac_wx_lucent_window_5|1|0|
|fac_wx_lucent_window_6|1|0|
|fac_wx_oberstadt_door_0|1|0|
|fac_wx_oberstadt_eave_0|5|0|
|fac_wx_oberstadt_nacht_door_0|0|1|
|fac_wx_oberstadt_nacht_eave_0|0|5|
|fac_wx_oberstadt_nacht_wall_2|0|2|
|fac_wx_oberstadt_nacht_wall_3|0|1|
|fac_wx_oberstadt_nacht_wall_4|0|2|
|fac_wx_oberstadt_nacht_wall_5|0|1|
|fac_wx_oberstadt_nacht_window_0|0|1|
|fac_wx_oberstadt_nacht_window_3|0|1|
|fac_wx_oberstadt_nacht_window_6|0|1|
|fac_wx_oberstadt_wall_2|2|0|
|fac_wx_oberstadt_wall_3|1|0|
|fac_wx_oberstadt_wall_4|2|0|
|fac_wx_oberstadt_wall_5|1|0|
|fac_wx_oberstadt_window_0|1|0|
|fac_wx_oberstadt_window_3|1|0|
|fac_wx_oberstadt_window_6|1|0|
|fac_wx_ratshaus_door_1|1|1|
|fac_wx_ratshaus_eave_0|3|3|
|fac_wx_ratshaus_eave_1|4|4|
|fac_wx_ratshaus_wall_0|3|3|
|fac_wx_ratshaus_wall_1|2|2|
|fac_wx_ratshaus_wall_2|1|1|
|fac_wx_ratshaus_wall_4|1|1|
|fac_wx_ratshaus_wall_5|2|2|
|fac_wx_ratshaus_window_0|1|1|
|fac_wx_ratshaus_window_5|3|3|
|fac_wx_wachhaus_door_1|1|0|
|fac_wx_wachhaus_eave_0|2|0|
|fac_wx_wachhaus_eave_1|5|0|
|fac_wx_wachhaus_nacht_door_1|0|1|
|fac_wx_wachhaus_nacht_eave_0|0|2|
|fac_wx_wachhaus_nacht_eave_1|0|5|
|fac_wx_wachhaus_nacht_wall_0|0|1|
|fac_wx_wachhaus_nacht_wall_1|0|2|
|fac_wx_wachhaus_nacht_wall_2|0|2|
|fac_wx_wachhaus_nacht_wall_3|0|2|
|fac_wx_wachhaus_nacht_wall_5|0|2|
|fac_wx_wachhaus_nacht_window_0|0|1|
|fac_wx_wachhaus_nacht_window_1|0|1|
|fac_wx_wachhaus_nacht_window_4|0|1|
|fac_wx_wachhaus_nacht_window_5|0|1|
|fac_wx_wachhaus_wall_0|1|0|
|fac_wx_wachhaus_wall_1|2|0|
|fac_wx_wachhaus_wall_2|2|0|
|fac_wx_wachhaus_wall_3|2|0|
|fac_wx_wachhaus_wall_5|2|0|
|fac_wx_wachhaus_window_0|1|0|
|fac_wx_wachhaus_window_1|1|0|
|fac_wx_wachhaus_window_4|1|0|
|fac_wx_wachhaus_window_5|1|0|
|fence|44|44|
|g_marsch_floor_24|16|16|
|g_marsch_floor_28|10|10|
|r_oberstadt_floor_48|135|135|
|r_oberstadt_floor_49|133|133|
|r_oberstadt_floor_50|6|6|
|r_oberstadt_floor_51|6|6|

### wx_pfahldorf

r_wexmoor · 38 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|altar|1|1|
|fac_wx_fischerhaus_door_1|1|1|
|fac_wx_fischerhaus_eave_0|2|2|
|fac_wx_fischerhaus_eave_1|2|2|
|fac_wx_fischerhaus_wall_0|1|1|
|fac_wx_fischerhaus_wall_5|1|1|
|fac_wx_fischerhaus_window_1|1|1|
|fac_wx_pfahlhaus_door_0|1|0|
|fac_wx_pfahlhaus_eave_0|2|0|
|fac_wx_pfahlhaus_eave_1|2|0|
|fac_wx_pfahlhaus_nacht_door_0|0|1|
|fac_wx_pfahlhaus_nacht_eave_0|0|2|
|fac_wx_pfahlhaus_nacht_eave_1|0|2|
|fac_wx_pfahlhaus_nacht_wall_3|0|1|
|fac_wx_pfahlhaus_nacht_wall_5|0|1|
|fac_wx_pfahlhaus_nacht_window_4|0|1|
|fac_wx_pfahlhaus_wall_3|1|0|
|fac_wx_pfahlhaus_wall_5|1|0|
|fac_wx_pfahlhaus_window_4|1|0|
|fac_wx_schilfhuette_door_0|1|1|
|fac_wx_schilfhuette_eave_0|1|1|
|fac_wx_schilfhuette_eave_1|3|3|
|fac_wx_schilfhuette_wall_1|1|1|
|fac_wx_schilfhuette_wall_4|1|1|
|fac_wx_schilfhuette_window_4|1|1|
|fac_wx_torfschuppen_door_1|1|1|
|fac_wx_torfschuppen_eave_0|3|3|
|fac_wx_torfschuppen_eave_1|1|1|
|fac_wx_torfschuppen_wall_3|1|1|
|fac_wx_torfschuppen_wall_4|1|1|
|fac_wx_torfschuppen_window_5|1|1|
|grass0|15|15|
|grass1|10|10|
|r_wexmoor_edgeE_9|9|9|
|r_wexmoor_edgeN_8|56|56|
|r_wexmoor_edgeS_10|51|51|
|r_wexmoor_edgeW_11|11|11|
|r_wexmoor_floor_0|16|16|
|r_wexmoor_floor_1|12|12|
|r_wexmoor_floor_2|14|14|
|r_wexmoor_floor_3|17|17|
|r_wexmoor_reeds_28|10|10|
|r_wexmoor_reeds_29|5|5|
|r_wexmoor_water_20|36|36|
|r_wexmoor_water_22|63|63|
|r_wexmoor_water_24|42|42|
|r_wexmoor_water_26|40|40|
|r_wexmoor_wood_4|3|3|
|r_wexmoor_wood_5|2|2|
|r_wexmoor_wood_6|9|9|
|r_wexmoor_wood_7|2|2|

### wx_akademie

r_akademie · 24 × 12

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|gc_desk_0|2|2|
|gc_desk_3|2|2|
|gc_desk_5|1|1|
|gc_desk_7|1|1|
|gc_shelf_0|2|2|
|gc_shelf_1|3|3|
|gc_shelf_2|4|4|
|gc_shelf_4|1|1|
|gc_shelf_5|2|2|
|gc_shelf_6|2|2|
|gc_shelf_7|4|4|
|r_akademie_floor_0|40|40|
|r_akademie_floor_1|42|42|
|r_akademie_floor_2|29|29|
|r_akademie_floor_3|42|42|
|r_akademie_wallFace_5|38|38|
|r_akademie_wallTop_4|71|71|
|wallDoor|2|2|

### wx_lucent

r_lucent · 14 × 8

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|barrel|3|3|
|gc_desk_0|1|1|
|gc_desk_7|1|1|
|gc_shelf_0|1|1|
|gc_shelf_7|1|1|
|r_lucent_floor_10|11|11|
|r_lucent_floor_11|9|9|
|r_lucent_floor_8|22|22|
|r_lucent_floor_9|11|11|
|r_lucent_wallFace_13|12|12|
|r_lucent_wallTop_12|38|38|
|wallDoor|2|2|

### wx_vergessmoor

r_vergessmoor · 56 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|g_marsch_floor_24|649|649|
|g_marsch_floor_25|119|119|
|g_marsch_floor_28|211|211|
|g_marsch_floor_30|47|47|
|g_marsch_mud_10|4|4|
|g_marsch_mud_11|6|6|
|g_marsch_mud_8|5|5|
|g_marsch_mud_9|5|5|
|g_marsch_reeds_13|104|104|
|g_marsch_reeds_14|85|85|
|g_marsch_reeds_15|73|73|
|g_marsch_rocks_52|16|16|
|g_marsch_rocks_53|14|14|
|g_marsch_rocks_54|12|12|
|g_marsch_rocks_55|21|21|
|r_vergessmoor_floor_6|21|21|
|r_vergessmoor_floor_7|12|12|
|r_vergessmoor_floor_8|23|23|
|r_vergessmoor_floor_9|16|16|
|r_vergessmoor_ghost_4|21|21|
|r_vergessmoor_water_0|47|47|
|r_vergessmoor_water_1|51|51|
|r_vergessmoor_water_2|69|69|
|r_vergessmoor_water_3|49|49|

### wx_wachhaus

r_wachhaus · 30 × 11

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|gc_desk_0|1|1|
|gc_desk_3|1|1|
|gc_shelf_0|1|1|
|gc_shelf_7|1|1|
|r_wachhaus_floor_16|64|64|
|r_wachhaus_floor_17|47|47|
|r_wachhaus_floor_18|51|51|
|r_wachhaus_floor_19|5|5|
|r_wachhaus_wallFace_21|28|28|
|r_wachhaus_wallTop_20|122|122|
|r_zelle_bars_32|7|7|
|wallDoor|2|2|

### wx_leuchtturm

r_leuchtturm · 50 × 36

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|g_katakomben_bones_62|8|8|
|g_katakomben_bones_63|1|1|
|g_katakomben_rubble_44|5|5|
|g_katakomben_rubble_45|6|6|
|g_katakomben_rubble_46|7|7|
|g_katakomben_rubble_47|3|3|
|r_leuchtturm_floor_0|172|172|
|r_leuchtturm_floor_1|182|182|
|r_leuchtturm_floor_2|154|154|
|r_leuchtturm_floor_3|172|172|
|r_leuchtturm_glow_24|5|5|
|r_leuchtturm_glow_25|6|6|
|r_leuchtturm_glow_26|2|2|
|r_leuchtturm_glow_27|3|3|
|r_leuchtturm_niche_19|17|17|
|r_leuchtturm_ring_4|19|19|
|r_leuchtturm_ring_6|20|20|
|r_leuchtturm_sand_30|13|13|
|r_leuchtturm_sand_31|7|7|
|r_leuchtturm_wallFace_9|110|110|
|r_leuchtturm_wallTop_8|127|127|
|wallTop|761|761|

### wx_salzwatt

s_salzwatt · 54 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|s_salzwatt_debris_22|19|19|
|s_salzwatt_deep_20|18|18|
|s_salzwatt_deep_21|18|18|
|s_salzwatt_floor_0|245|245|
|s_salzwatt_floor_1|237|237|
|s_salzwatt_floor_2|246|246|
|s_salzwatt_floor_3|232|232|
|s_salzwatt_path_24|16|16|
|s_salzwatt_path_25|15|15|
|s_salzwatt_path_26|23|23|
|s_salzwatt_path_27|15|15|
|s_salzwatt_sand_4|24|24|
|s_salzwatt_sand_5|11|11|
|s_salzwatt_sand_6|22|22|
|s_salzwatt_sand_7|24|24|
|s_salzwatt_stakes_23|43|43|
|s_salzwatt_water_30|202|202|
|s_salzwatt_water_31|210|210|

### wx_glocke

v_glocke · 20 × 9

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|gc_desk_0|1|1|
|gc_desk_3|1|1|
|gc_desk_5|2|2|
|gc_desk_7|2|2|
|gc_shelf_0|1|1|
|gc_shelf_7|1|1|
|v_glocke_carpet_21|5|5|
|v_glocke_floor_0|27|27|
|v_glocke_floor_1|16|16|
|v_glocke_floor_2|16|16|
|v_glocke_floor_3|19|19|
|v_glocke_porthole_18|6|6|
|v_glocke_wallFace_5|12|12|
|v_glocke_wallTop_4|69|69|
|wallDoor|2|2|

### wx_altstadt

w_altstadt · 54 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|w_altstadt_bridge_30|22|22|
|w_altstadt_debris_22|39|39|
|w_altstadt_deep_12|24|24|
|w_altstadt_floor_0|243|243|
|w_altstadt_floor_1|244|244|
|w_altstadt_floor_2|234|234|
|w_altstadt_floor_3|229|229|
|w_altstadt_reeds_28|20|20|
|w_altstadt_roof_31|119|119|
|w_altstadt_wallFace_14|54|54|
|w_altstadt_wallTop_13|83|83|
|w_altstadt_water_10|53|53|
|w_altstadt_water_4|60|60|
|w_altstadt_water_6|67|67|
|w_altstadt_water_8|62|62|
|w_altstadt_window_21|29|29|
|w_altstadt_wood_29|38|38|

### wx_flossfriedhof

r_torf · 40 × 18

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|r_wexmoor_edgeE_9|25|25|
|r_wexmoor_edgeN_8|64|64|
|r_wexmoor_edgeS_10|38|38|
|r_wexmoor_edgeW_11|28|28|
|r_wexmoor_floor_0|77|77|
|r_wexmoor_floor_1|78|78|
|r_wexmoor_floor_2|92|92|
|r_wexmoor_floor_3|87|87|
|r_wexmoor_water_20|57|57|
|r_wexmoor_water_22|62|62|
|r_wexmoor_water_24|62|62|
|r_wexmoor_water_26|50|50|

### wx_lichtamt

r_wachhaus · 32 × 20

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|r_wachhaus_floor_16|168|168|
|r_wachhaus_floor_17|146|146|
|r_wachhaus_floor_18|150|150|
|r_wachhaus_floor_19|16|16|
|r_wachhaus_wallFace_21|54|54|
|r_wachhaus_wallTop_20|106|106|

### wx_torfbrueche

g_katakomben · 48 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|g_katakomben_candle_14|3|3|
|g_katakomben_candle_15|1|1|
|g_katakomben_floor_0|50|50|
|g_katakomben_floor_37|52|52|
|g_katakomben_floor_4|78|78|
|g_katakomben_floor_40|64|64|
|g_katakomben_floor_42|53|53|
|g_katakomben_floor_43|54|54|
|g_katakomben_floor_49|65|65|
|g_katakomben_floor_5|66|66|
|g_katakomben_floor_51|69|69|
|g_katakomben_floor_6|53|53|
|g_katakomben_moss_1|33|33|
|g_katakomben_moss_38|28|28|
|g_katakomben_niche_11|3|3|
|g_katakomben_niche_12|2|2|
|g_katakomben_niche_13|8|8|
|g_katakomben_rubble_44|2|2|
|g_katakomben_rubble_45|7|7|
|g_katakomben_rubble_46|2|2|
|g_katakomben_rubble_47|5|5|
|g_katakomben_wallFace_10|19|19|
|g_katakomben_wallFace_60|19|19|
|g_katakomben_wallFace_61|16|16|
|g_katakomben_wallFace_9|18|18|
|g_katakomben_wallTop_8|83|83|
|wallTop|532|532|
|water0|28|28|
|water1|27|27|

### ds_endbahnhof

ds_bahn · 44 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bahn_debris_31|6|6|
|ds_bahn_debris_46|11|11|
|ds_bahn_debris_47|10|10|
|ds_bahn_floor_45|372|372|
|ds_bahn_floor_9|387|387|
|ds_stadt_wallFace_9|60|60|
|ds_stadt_wallTop_8|18|18|
|wallTop|104|104|

### ds_schwellenring

ds_stadt · 44 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_stadt_debris_5|10|10|
|ds_stadt_debris_6|16|16|
|ds_stadt_floor_0|371|371|
|ds_stadt_floor_1|351|351|
|ds_stadt_wallFace_9|77|77|
|ds_stadt_wallTop_8|46|46|
|ds_stadt_window_12|3|3|
|ds_stadt_window_13|8|8|
|wallTop|86|86|

### ds_arbeiterbogen

ds_stadt · 44 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_stadt_debris_5|10|10|
|ds_stadt_debris_6|16|16|
|ds_stadt_floor_0|387|387|
|ds_stadt_floor_1|382|382|
|ds_stadt_wallFace_9|49|49|
|ds_stadt_wallTop_8|18|18|
|ds_stadt_window_12|3|3|
|ds_stadt_window_13|8|8|
|wallTop|95|95|

### ds_kalkmarkt

ds_stadt · 44 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_stadt_debris_5|10|10|
|ds_stadt_debris_6|17|17|
|ds_stadt_floor_0|411|411|
|ds_stadt_floor_1|391|391|
|ds_stadt_wallFace_9|35|35|
|ds_stadt_wallTop_8|2|2|
|ds_stadt_window_12|3|3|
|ds_stadt_window_13|6|6|
|wallTop|93|93|

### ds_bruchstufen

ds_bruch · 44 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bruch_debris_4|13|13|
|ds_bruch_debris_5|26|26|
|ds_bruch_floor_0|183|183|
|ds_bruch_floor_1|179|179|
|ds_bruch_floor_2|173|173|
|ds_bruch_floor_3|177|177|
|ds_bruch_wallFace_9|60|60|
|ds_bruch_wallTop_8|18|18|
|ds_bruch_wet_6|20|20|
|ds_bruch_wet_7|15|15|
|wallTop|104|104|

### ds_signalhang

ds_bahn · 44 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bahn_debris_31|6|6|
|ds_bahn_debris_46|10|10|
|ds_bahn_debris_47|10|10|
|ds_bahn_floor_45|351|351|
|ds_bahn_floor_9|371|371|
|ds_stadt_wallFace_9|88|88|
|ds_stadt_wallTop_8|46|46|
|wallTop|86|86|

### ds_speisewagen

ds_zug_speisewagen · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_zug_floor_0|142|142|
|ds_zug_floor_1|116|116|
|ds_zug_wallFace_11|25|25|
|ds_zug_wallTop_31|3|3|
|wallTop|50|50|

### ds_runddepot

ds_bahn · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bahn_debris_31|1|1|
|ds_bahn_debris_46|6|6|
|ds_bahn_debris_47|2|2|
|ds_bahn_floor_45|114|114|
|ds_bahn_floor_9|138|138|
|ds_stadt_wallFace_9|24|24|
|ds_stadt_wallTop_8|1|1|
|wallTop|50|50|

### ds_pruefhaus

ds_innen · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_innen_floor_0|95|95|
|ds_innen_floor_1|90|90|
|ds_innen_floor_3|73|73|
|ds_innen_wallFace_9|26|26|
|ds_innen_wallTop_8|2|2|
|wallTop|50|50|

### ds_teesaal

ds_teesaal · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_teesaal_carpet_6|32|32|
|ds_teesaal_carpet_7|37|37|
|ds_teesaal_floor_0|51|51|
|ds_teesaal_floor_1|45|45|
|ds_teesaal_floor_2|45|45|
|ds_teesaal_floor_3|36|36|
|ds_teesaal_wallFace_13|31|31|
|ds_teesaal_wallTop_12|9|9|
|wallTop|50|50|

### ds_lohnbuero

ds_innen · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_innen_floor_0|96|96|
|ds_innen_floor_1|90|90|
|ds_innen_floor_3|72|72|
|ds_innen_wallFace_9|25|25|
|ds_innen_wallTop_8|3|3|
|wallTop|50|50|

### ds_nachtzug_wagen

ds_zug · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_zug_floor_0|144|144|
|ds_zug_floor_1|117|117|
|ds_zug_wallFace_11|18|18|
|ds_zug_wallTop_31|1|1|
|ds_zug_window_13|2|2|
|ds_zug_window_14|2|2|
|ds_zug_window_15|2|2|
|wallTop|50|50|

### ds_nachtzug_lok

ds_zug · 24 × 14

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_zug_floor_0|142|142|
|ds_zug_floor_1|116|116|
|ds_zug_wallFace_11|21|21|
|ds_zug_wallTop_31|2|2|
|ds_zug_window_13|2|2|
|ds_zug_window_14|2|2|
|ds_zug_window_15|1|1|
|wallTop|50|50|

### ds_rangierwueste

ds_bahn · 48 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bahn_debris_31|8|8|
|ds_bahn_debris_46|14|14|
|ds_bahn_debris_47|15|15|
|ds_bahn_floor_45|521|521|
|ds_bahn_floor_9|568|568|
|ds_stadt_wallFace_9|127|127|
|ds_stadt_wallTop_8|81|81|
|wallTop|106|106|

### ds_klopfbruch

ds_bruch · 48 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bruch_debris_4|19|19|
|ds_bruch_debris_5|36|36|
|ds_bruch_floor_0|294|294|
|ds_bruch_floor_1|279|279|
|ds_bruch_floor_2|284|284|
|ds_bruch_floor_3|263|263|
|ds_bruch_wallFace_9|73|73|
|ds_bruch_wallTop_8|27|27|
|ds_bruch_wet_6|23|23|
|ds_bruch_wet_7|18|18|
|wallTop|124|124|

### ds_rufschlucht

ds_schlucht · 48 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_schlucht_debris_22|34|34|
|ds_schlucht_floor_16|321|321|
|ds_schlucht_floor_17|316|316|
|ds_schlucht_floor_18|304|304|
|ds_schlucht_floor_19|294|294|
|ds_schlucht_grooves_2|4|4|
|ds_schlucht_grooves_3|6|6|
|ds_schlucht_wallFace_0|19|19|
|ds_schlucht_wallFace_1|19|19|
|ds_schlucht_wallTop_20|2|2|
|wallTop|121|121|

### ds_letzter_bahnsteig

ds_bahn · 44 × 22

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bahn_debris_31|6|6|
|ds_bahn_debris_46|11|11|
|ds_bahn_debris_47|10|10|
|ds_bahn_floor_45|372|372|
|ds_bahn_floor_9|387|387|
|ds_stadt_wallFace_9|60|60|
|ds_stadt_wallTop_8|18|18|
|wallTop|104|104|

### ds_unterschicht

ds_bruch · 48 × 30

|Schlüssel|Tag|Nacht|
|---|---:|---:|
|ds_bruch_debris_4|20|20|
|ds_bruch_debris_5|36|36|
|ds_bruch_floor_0|279|279|
|ds_bruch_floor_1|256|256|
|ds_bruch_floor_2|250|250|
|ds_bruch_floor_3|249|249|
|ds_bruch_wallFace_9|127|127|
|ds_bruch_wallTop_8|81|81|
|ds_bruch_wet_6|17|17|
|ds_bruch_wet_7|19|19|
|wallTop|106|106|
