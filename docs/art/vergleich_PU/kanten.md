# PU · Materialgrenzen

Auf [main 6a04ea85](https://github.com/Wuerfelduell/Nebelakten/commit/6a04ea85d7cebe466faf274fba714793a6c3bd84) treffen in 80 Karten 64 unterschiedliche Materialpaare an 17798 Zellseiten aufeinander. PU zeichnet an 15794 dieser Seiten einen Übergang (88,7 %). Bei 30 Paaren sind alle Seiten abgedeckt, darunter alle 15 häufigsten. 2004 Seiten bleiben ohne eigene Randzeichnung.

Zusätzlich wurden die 99 zur Laufzeit geladenen Karten-IDs einschließlich Varianten getrennt ausgewertet. Dort liegen an 70.453 Positionen 20.410 Materialgrenzen. PU deckt davon 18.201 mit einem Rand ab, ebenfalls in 30 vollständig gelösten Paaren. Für Tag und Nacht fehlte bei keiner vorgesehenen Grenze die Maske oder die gewählte Variante. Die folgenden Tabellen beziehen sich auf die 80 JSON-Karten und zählen Varianten nicht mehrfach.

## Kontakte in der Reihenfolge ihrer Häufigkeit

Jede gemeinsame Seite wird nach rechts oder unten genau einmal gezählt. Der Kartenrand, gleiche Materialien und reine Requisiten zählen nicht. „Krone“ umfasst Wandabdeckung und dunklen Mauerkern. „Zimmerboden“ umfasst auch Akzente desselben Belags. Grundlage sind die gewählten Bilder aus `tileIndexFor` und ihre Materialzuordnung in `belag`. Ein Kontakt zählt als gelöst, wenn die gewählte Kachel an genau dieser Seite das Richtungsbit und sichtbare Randpixel trägt. Tag und Nacht wurden getrennt geprüft und ergaben identische Kontaktzahlen.

|Materialpaar|Karten|Seiten vorher|Mit Rand|Offen|Zeichnung|
|---|---:|---:|---:|---|
|Krone ↔ Zimmerboden|48|2716|2716|0|sockel|
|Krone ↔ Wand|60|1798|1798|0|sims|
|Wand ↔ Zimmerboden|48|1685|1685|0|sockel|
|Schlick ↔ Wasser|2|1360|1360|0|salz|
|Gras ↔ Wasser|4|1009|1009|0|binsen|
|Dach ↔ Fassade|12|715|715|0|traufe|
|Gehweg ↔ Pflaster|6|700|700|0|gehweg_pflaster|
|Krone ↔ Schotter|5|668|668|0|staub|
|Bruchstein ↔ Krone|4|640|640|0|kies|
|Steg ↔ Wasser|14|587|587|0|planken_wasser|
|Fassade ↔ Pflaster|5|464|464|0|fuss|
|Schotter ↔ Wand|5|436|436|0|staub|
|Fassade ↔ Gehweg|6|387|387|0|fuss|
|Bruchstein ↔ Wand|4|372|372|0|kies|
|Kalk ↔ Krone|3|360|360|0|kalk|
|Gras ↔ Torf|3|280|280|0|gras_matsch|
|Gras ↔ Kies|2|262|262|0|kies_gras|
|Asche ↔ Gras|2|248|248|0|brand|
|Fassade ↔ Tür|12|237|237|0|laibung|
|Kalk ↔ Wand|3|220|220|0|kalk|
|Kai ↔ Wasser|6|207|207|0|kai|
|Schlick ↔ Steg|2|203|0|203|—|
|Gras ↔ Pflaster|4|170|170|0|pflaster_gras|
|Dach ↔ Pflaster|2|167|0|167|—|
|Kai ↔ Pflaster|3|130|0|130|—|
|Pflaster ↔ Steg|4|122|0|122|—|
|Lichtriss ↔ Zimmerboden|1|122|0|122|—|
|Wasser ↔ Zimmerboden|2|120|0|120|—|
|Gras ↔ Steg|3|108|0|108|—|
|Krone ↔ Schlick|1|102|0|102|—|
|Kai ↔ Steg|4|99|0|99|—|
|Schlick ↔ Wand|1|98|0|98|—|
|Dach ↔ Krone|1|83|0|83|—|
|Dach ↔ Wand|1|83|83|0|traufe|
|Tür ↔ Zimmerboden|34|76|0|76|—|
|Fassade ↔ Steg|3|76|76|0|fuss|
|Krone ↔ Tür|34|71|71|0|laibung|
|Steg ↔ Torf|3|63|0|63|—|
|Torf ↔ Wasser|3|51|0|51|—|
|Asche ↔ Kies|2|43|0|43|—|
|Dach ↔ Schlick|1|43|0|43|—|
|Gehweg ↔ Tür|6|41|0|41|—|
|Bahnsteig ↔ Gleis|1|40|0|40|—|
|Gleis ↔ Pflaster|1|40|0|40|—|
|Krone ↔ Wasser|3|38|0|38|—|
|Bahnsteig ↔ Pflaster|1|37|0|37|—|
|Pflaster ↔ Tür|3|29|0|29|—|
|Dach ↔ Wasser|2|26|0|26|—|
|Wand ↔ Wasser|2|25|0|25|—|
|Gehweg ↔ Steg|2|24|0|24|—|
|Gehweg ↔ Gras|2|18|0|18|—|
|Fassade ↔ Wasser|1|17|0|17|—|
|Krone ↔ Lichtriss|1|11|11|0|sims|
|Dach ↔ Gehweg|2|10|0|10|—|
|Lichtriss ↔ Wand|1|10|10|0|sockel|
|Fassade ↔ Gras|1|9|9|0|fuss|
|Dach ↔ Tür|3|9|9|0|traufe|
|Dach ↔ Gras|1|8|0|8|—|
|Steg ↔ Tür|3|8|0|8|—|
|Steg ↔ Zimmerboden|1|6|0|6|—|
|Tür ↔ Wand|2|4|4|0|laibung|
|Bahnsteig ↔ Steg|1|3|0|3|—|
|Tür ↔ Wasser|1|3|0|3|—|
|Gras ↔ Tür|1|1|0|1|—|

## Wahl im Spiel

Norden, Osten, Süden und Westen belegen die unteren vier Bits. Die übrigen Bits stehen für Innenecken zwischen je zwei freien Seiten. Daraus ergeben sich 46 Randformen sowie der freie Boden. Für die beiden Zeichnungen jeder Randform verwendet die Karte den festen Ortswert mit Seed 167. Die ersten 64 Zellen liegen auf dem jeweiligen Hauptblatt. Die übrigen 28 Zellen pro Zeichnung liegen paarweise auf den Blättern `pu_winkel_0` bis `pu_winkel_8`, jeweils ab Position 0 oder 32. Auf den untersuchten Karten tragen 16201 Felder einen Rand, einschließlich reiner Innenecken. Eine einzelne Zeichnung kann mehrere Seiten verbinden.

|Randzeichnung|Felder am Tag|Verschiedene Masken am Tag|Verwendete Kombinationen aus Maske und Variante|
|---|---:|---:|---:|
|sockel|4389|19|37|
|sims|2181|19|34|
|salz|1351|46|86|
|staub|1236|12|23|
|kies|1124|12|21|
|binsen|1082|44|82|
|fuss|931|15|27|
|traufe|809|9|14|
|gehweg_pflaster|689|8|13|
|kalk|624|12|20|
|planken_wasser|513|38|60|
|gras_matsch|285|29|47|
|kies_gras|278|29|47|
|kai|211|8|12|
|pflaster_gras|204|13|23|
|laibung|155|8|13|
|brand|139|33|56|

Bei den D_02-Blättern für Gehweg/Pflaster, Kies/Gras, Gras/Matsch, Pflaster/Gras und Planken/Wasser waren in den 64×64-Vorlagen beide Beläge fest eingebrannt. Das erzeugte Farbwechsel zu den neuen Böden. Zellen 1–15 tragen jetzt den ersten Randsatz mit transparentem Zentrum. Innenwinkel und die zweite Fassung kommen von den PU-Blättern. Schnee tritt hier nicht auf. Pflaster grenzt auf diesen Karten nicht direkt an Wasser oder Matsch.

Bei Wasser liegt die Kontur auf dem Land. Die vier Bildphasen laufen im vorhandenen 260-ms-Takt. Lichtrisse erhalten den Rand auf der Wandseite und behalten ihre Animation. Die Sockel greifen auf den begehbaren Boden über. Die Laibung bleibt auf der Tür, der Traufschatten auf dem Dach. Der Texturaufbau zeichnet erst das Basisfeld, dann die transparente Kante in dieselbe Kachel. Während des Spiels gibt es dafür keine zusätzlichen Sprites.

Die Belegungstabelle enthält die beobachteten Kombinationen aus Grundbild, Maskencode und Variante bei Tag und Nacht. Wird eine Karte später umgebaut, fällt eine fehlende Variante zunächst auf die andere Fassung, eine unbekannte Form auf das Grundbild zurück.

## Karten einzeln

¹ Grenzzellen zählt die beteiligten Positionen beider Materialien ohne Doppelzählung innerhalb eines Paares. „Mit Rand“ und „Offen“ beziehen sich auf Seiten.

### altmarkt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Dach ↔ Fassade|112|224|112|0|
|Gehweg ↔ Pflaster|104|208|104|0|
|Fassade ↔ Gehweg|100|200|100|0|
|Gras ↔ Pflaster|47|83|47|0|
|Fassade ↔ Tür|36|48|36|0|
|Kai ↔ Pflaster|28|52|0|28|
|Kai ↔ Wasser|20|36|20|0|
|Gehweg ↔ Tür|12|24|0|12|
|Gehweg ↔ Gras|8|16|0|8|

### ankerhof

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Dach ↔ Fassade|30|60|30|0|
|Gehweg ↔ Pflaster|30|60|30|0|
|Pflaster ↔ Steg|30|60|0|30|
|Kai ↔ Steg|29|56|0|29|
|Kai ↔ Wasser|27|54|27|0|
|Fassade ↔ Gehweg|26|52|26|0|
|Fassade ↔ Tür|12|16|12|0|
|Steg ↔ Wasser|5|8|5|0|
|Gehweg ↔ Tür|4|8|0|4|

### ashgrove

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Gehweg ↔ Pflaster|270|532|270|0|
|Dach ↔ Fassade|135|267|135|0|
|Fassade ↔ Gehweg|116|230|116|0|
|Fassade ↔ Pflaster|52|102|52|0|
|Fassade ↔ Tür|39|52|39|0|
|Dach ↔ Pflaster|34|68|0|34|
|Gras ↔ Pflaster|27|46|27|0|
|Gehweg ↔ Steg|16|32|0|16|
|Gehweg ↔ Tür|13|26|0|13|
|Steg ↔ Wasser|12|24|12|0|
|Dach ↔ Gehweg|3|6|0|3|

### atelier

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|64|114|64|0|
|Krone ↔ Wand|24|41|24|0|
|Wand ↔ Zimmerboden|17|32|17|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### ballsaal

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|64|126|64|0|
|Krone ↔ Wand|36|70|36|0|
|Wand ↔ Zimmerboden|28|56|28|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### crypt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|36|70|36|0|
|Krone ↔ Wand|20|38|20|0|
|Wand ↔ Zimmerboden|18|36|18|0|

### docks

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Dach ↔ Fassade|34|68|34|0|
|Gehweg ↔ Pflaster|34|68|34|0|
|Pflaster ↔ Steg|34|68|0|34|
|Fassade ↔ Gehweg|30|60|30|0|
|Kai ↔ Steg|30|56|0|30|
|Kai ↔ Wasser|26|52|26|0|
|Steg ↔ Wasser|16|28|16|0|
|Fassade ↔ Tür|12|16|12|0|
|Gehweg ↔ Tür|4|8|0|4|

### ebba

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Gras ↔ Kies|88|128|88|0|
|Asche ↔ Gras|10|20|10|0|
|Fassade ↔ Gras|9|16|9|0|
|Dach ↔ Gras|8|14|0|8|
|Dach ↔ Fassade|6|12|6|0|
|Fassade ↔ Tür|3|4|3|0|
|Asche ↔ Kies|1|2|0|1|
|Gras ↔ Tür|1|2|0|1|

### gaskanaele

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Wasser ↔ Zimmerboden|87|132|0|87|
|Krone ↔ Zimmerboden|57|110|57|0|
|Wand ↔ Zimmerboden|48|94|48|0|
|Krone ↔ Wand|47|92|47|0|
|Steg ↔ Zimmerboden|6|9|0|6|
|Krone ↔ Wasser|6|10|0|6|
|Steg ↔ Wasser|2|4|2|0|

### giesserei

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|60|118|60|0|
|Krone ↔ Wand|34|66|34|0|
|Wand ↔ Zimmerboden|24|48|24|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### haus_morrow

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|46|82|46|0|
|Wand ↔ Zimmerboden|34|56|34|0|
|Krone ↔ Wand|26|47|26|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### haus_vey

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|57|100|57|0|
|Krone ↔ Wand|24|43|24|0|
|Wand ↔ Zimmerboden|17|32|17|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### katakomben

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|314|553|314|0|
|Wand ↔ Zimmerboden|193|328|193|0|
|Krone ↔ Wand|164|286|164|0|

### kontor_thorne

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|70|124|70|0|
|Krone ↔ Wand|28|51|28|0|
|Wand ↔ Zimmerboden|26|50|26|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### kraterwald

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Asche ↔ Gras|238|321|238|0|
|Gras ↔ Kies|174|283|174|0|
|Asche ↔ Kies|42|63|0|42|

### marsch

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Gras ↔ Wasser|328|492|328|0|
|Gras ↔ Torf|163|241|163|0|
|Torf ↔ Wasser|45|81|0|45|
|Steg ↔ Torf|41|57|0|41|
|Steg ↔ Wasser|35|50|35|0|
|Gras ↔ Steg|6|12|0|6|

### nachtmarkt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Fassade ↔ Pflaster|30|60|30|0|
|Kai ↔ Pflaster|30|60|0|30|
|Kai ↔ Wasser|30|60|30|0|

### nordtor

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Gehweg ↔ Pflaster|246|492|246|0|
|Dach ↔ Fassade|129|254|129|0|
|Fassade ↔ Gehweg|114|228|114|0|
|Gras ↔ Pflaster|54|86|54|0|
|Fassade ↔ Tür|21|28|21|0|
|Gehweg ↔ Gras|10|20|0|10|
|Gehweg ↔ Steg|8|16|0|8|
|Gehweg ↔ Tür|7|14|0|7|
|Dach ↔ Gehweg|7|14|0|7|
|Steg ↔ Wasser|4|8|4|0|

### pestgassen

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Fassade ↔ Pflaster|307|592|307|0|
|Dach ↔ Pflaster|133|247|0|133|
|Dach ↔ Fassade|98|196|98|0|
|Fassade ↔ Tür|63|84|63|0|
|Pflaster ↔ Tür|20|40|0|20|
|Gehweg ↔ Pflaster|16|21|16|0|
|Gehweg ↔ Tür|1|2|0|1|
|Fassade ↔ Gehweg|1|2|1|0|

### resonanzkammer

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|42|82|42|0|
|Krone ↔ Wand|20|38|20|0|
|Wand ↔ Zimmerboden|18|36|18|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### revier

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|49|96|49|0|
|Wand ↔ Zimmerboden|31|55|31|0|
|Krone ↔ Wand|29|56|29|0|
|Krone ↔ Tür|4|8|4|0|
|Tür ↔ Zimmerboden|4|8|0|4|
|Tür ↔ Wand|2|4|2|0|

### rostkapelle

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|38|74|38|0|
|Krone ↔ Wand|24|46|24|0|
|Wand ↔ Zimmerboden|18|36|18|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### schlachthof

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|48|94|48|0|
|Krone ↔ Wand|31|57|31|0|
|Wand ↔ Zimmerboden|7|14|7|0|
|Tür ↔ Zimmerboden|4|7|0|4|
|Krone ↔ Tür|3|6|3|0|

### schleierhaus

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Wand ↔ Zimmerboden|80|132|80|0|
|Krone ↔ Zimmerboden|59|109|59|0|
|Krone ↔ Wand|38|68|38|0|
|Tür ↔ Zimmerboden|6|10|0|6|
|Tür ↔ Wand|2|4|2|0|
|Krone ↔ Tür|2|4|2|0|

### spiegelkabinett

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|45|88|45|0|
|Krone ↔ Wand|26|50|26|0|
|Wand ↔ Zimmerboden|22|44|22|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### sternwarte

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|36|70|36|0|
|Krone ↔ Wand|18|34|18|0|
|Wand ↔ Zimmerboden|16|32|16|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### tavern

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|31|60|31|0|
|Krone ↔ Wand|20|38|20|0|
|Wand ↔ Zimmerboden|6|12|6|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### theater

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Wand ↔ Zimmerboden|114|186|114|0|
|Krone ↔ Zimmerboden|62|122|62|0|
|Krone ↔ Wand|40|78|40|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### traumkeller

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|38|74|38|0|
|Krone ↔ Wand|20|38|20|0|
|Wand ↔ Zimmerboden|18|36|18|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### uhrturm

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Wand ↔ Zimmerboden|78|124|78|0|
|Krone ↔ Zimmerboden|46|90|46|0|
|Krone ↔ Wand|24|46|24|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### waisenhaus

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|77|138|77|0|
|Krone ↔ Wand|36|56|36|0|
|Wand ↔ Zimmerboden|35|65|35|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### warehouse

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|36|70|36|0|
|Krone ↔ Wand|22|42|22|0|
|Wand ↔ Zimmerboden|16|32|16|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### pfandhaus

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|24|46|24|0|
|Krone ↔ Wand|16|30|16|0|
|Wand ↔ Zimmerboden|6|12|6|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### bestatter

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|41|71|41|0|
|Krone ↔ Wand|20|35|20|0|
|Wand ↔ Zimmerboden|15|28|15|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### hafenmeisterei

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|27|52|27|0|
|Krone ↔ Wand|18|34|18|0|
|Wand ↔ Zimmerboden|11|22|11|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### mietskaserne

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|36|62|36|0|
|Krone ↔ Wand|18|31|18|0|
|Wand ↔ Zimmerboden|16|30|16|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### revier_fluegel

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Wand ↔ Zimmerboden|71|112|71|0|
|Krone ↔ Zimmerboden|69|122|69|0|
|Krone ↔ Wand|39|67|39|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### buero

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|25|48|25|0|
|Krone ↔ Wand|16|30|16|0|
|Wand ↔ Zimmerboden|11|22|11|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### treffen_waage

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|32|62|32|0|
|Krone ↔ Wand|18|34|18|0|
|Wand ↔ Zimmerboden|16|32|16|0|

### treffen_kreide

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|28|54|28|0|
|Krone ↔ Wand|18|34|18|0|
|Wand ↔ Zimmerboden|6|12|6|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### treffen_russ

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|32|62|32|0|
|Krone ↔ Wand|20|38|20|0|
|Wand ↔ Zimmerboden|18|36|18|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### treffen_lichtlose

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|32|62|32|0|
|Krone ↔ Wand|20|38|20|0|
|Wand ↔ Zimmerboden|18|36|18|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### treffen_salz

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|32|62|32|0|
|Krone ↔ Wand|20|38|20|0|
|Wand ↔ Zimmerboden|18|36|18|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### wx_bahnhof

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Kai ↔ Pflaster|72|144|0|72|
|Kai ↔ Wasser|72|144|72|0|
|Bahnsteig ↔ Gleis|40|80|0|40|
|Gleis ↔ Pflaster|40|80|0|40|
|Dach ↔ Fassade|37|74|37|0|
|Fassade ↔ Pflaster|37|74|37|0|
|Bahnsteig ↔ Pflaster|37|72|0|37|
|Fassade ↔ Tür|6|9|6|0|
|Pflaster ↔ Steg|5|10|0|5|
|Kai ↔ Steg|4|8|0|4|
|Steg ↔ Wasser|4|8|4|0|
|Dach ↔ Tür|3|6|3|0|
|Pflaster ↔ Tür|3|6|0|3|
|Bahnsteig ↔ Steg|3|6|0|3|

### wx_torfstich

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Gras ↔ Torf|80|116|80|0|
|Steg ↔ Wasser|39|55|39|0|
|Gras ↔ Wasser|23|32|23|0|
|Steg ↔ Torf|1|2|0|1|
|Torf ↔ Wasser|1|2|0|1|

### wx_kahn

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|22|42|22|0|
|Krone ↔ Wand|16|30|16|0|
|Wand ↔ Zimmerboden|10|20|10|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### wx_zelle

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|16|30|16|0|
|Krone ↔ Wand|11|20|11|0|
|Wand ↔ Zimmerboden|8|16|8|0|

### wx_salzmarkt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Pflaster ↔ Steg|53|64|0|53|
|Dach ↔ Fassade|40|80|40|0|
|Steg ↔ Wasser|40|80|40|0|
|Fassade ↔ Steg|35|70|35|0|
|Fassade ↔ Tür|15|20|15|0|
|Steg ↔ Tür|5|10|0|5|

### wx_bojenhafen

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Steg ↔ Wasser|42|68|42|0|
|Dach ↔ Fassade|38|76|38|0|
|Fassade ↔ Steg|38|76|38|0|
|Kai ↔ Steg|36|68|0|36|
|Kai ↔ Wasser|32|64|32|0|
|Fassade ↔ Tür|4|6|4|0|
|Dach ↔ Tür|2|4|2|0|
|Steg ↔ Tür|2|4|0|2|

### wx_oberstadt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Dach ↔ Fassade|44|88|44|0|
|Gras ↔ Pflaster|42|68|42|0|
|Fassade ↔ Pflaster|38|76|38|0|
|Fassade ↔ Tür|18|24|18|0|
|Pflaster ↔ Tür|6|12|0|6|

### wx_pfahldorf

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Steg ↔ Wasser|142|202|142|0|
|Dach ↔ Wasser|24|40|0|24|
|Fassade ↔ Wasser|17|26|0|17|
|Gras ↔ Wasser|17|32|17|0|
|Dach ↔ Fassade|12|24|12|0|
|Fassade ↔ Tür|8|12|8|0|
|Gras ↔ Steg|5|8|0|5|
|Dach ↔ Tür|4|8|4|0|
|Fassade ↔ Steg|3|6|3|0|
|Tür ↔ Wasser|3|6|0|3|
|Steg ↔ Tür|1|2|0|1|

### wx_akademie

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Wand ↔ Zimmerboden|40|63|40|0|
|Krone ↔ Zimmerboden|40|72|40|0|
|Krone ↔ Wand|28|53|28|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### wx_lucent

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|17|32|17|0|
|Krone ↔ Wand|14|26|14|0|
|Wand ↔ Zimmerboden|8|16|8|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### wx_vergessmoor

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Gras ↔ Wasser|641|732|641|0|
|Gras ↔ Steg|97|155|0|97|
|Gras ↔ Torf|37|55|37|0|
|Steg ↔ Torf|21|38|0|21|
|Torf ↔ Wasser|5|10|0|5|

### wx_wachhaus

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|58|99|58|0|
|Krone ↔ Wand|36|61|36|0|
|Wand ↔ Zimmerboden|29|55|29|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### wx_leuchtturm

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|243|442|243|0|
|Krone ↔ Wand|152|279|152|0|
|Wand ↔ Zimmerboden|142|262|142|0|
|Lichtriss ↔ Zimmerboden|122|153|0|122|
|Krone ↔ Lichtriss|11|22|11|0|
|Lichtriss ↔ Wand|10|20|10|0|

### wx_salzwatt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Schlick ↔ Wasser|908|1053|908|0|
|Schlick ↔ Steg|98|156|0|98|
|Steg ↔ Wasser|39|70|39|0|

### wx_glocke

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|31|55|31|0|
|Krone ↔ Wand|22|39|22|0|
|Wand ↔ Zimmerboden|18|34|18|0|
|Tür ↔ Zimmerboden|2|4|0|2|
|Krone ↔ Tür|2|4|2|0|

### wx_altstadt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Schlick ↔ Wasser|452|605|452|0|
|Schlick ↔ Steg|105|159|0|105|
|Krone ↔ Schlick|102|178|0|102|
|Schlick ↔ Wand|98|170|0|98|
|Dach ↔ Krone|83|166|0|83|
|Dach ↔ Wand|83|166|83|0|
|Dach ↔ Schlick|43|86|0|43|
|Steg ↔ Wasser|16|29|16|0|
|Wand ↔ Wasser|15|30|0|15|
|Krone ↔ Wasser|9|18|0|9|
|Dach ↔ Wasser|2|4|0|2|

### wx_flossfriedhof

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Steg ↔ Wasser|191|324|191|0|

### wx_lichtamt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Wand ↔ Zimmerboden|83|137|83|0|
|Krone ↔ Zimmerboden|73|138|73|0|
|Krone ↔ Wand|37|69|37|0|

### wx_torfbrueche

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|153|290|153|0|
|Wand ↔ Zimmerboden|95|174|95|0|
|Krone ↔ Wand|94|178|94|0|
|Wasser ↔ Zimmerboden|33|61|0|33|
|Krone ↔ Wasser|23|44|0|23|
|Wand ↔ Wasser|10|20|0|10|

### ds_endbahnhof

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Schotter|136|252|136|0|
|Schotter ↔ Wand|78|138|78|0|
|Krone ↔ Wand|20|40|20|0|

### ds_schwellenring

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Kalk ↔ Krone|140|266|140|0|
|Kalk ↔ Wand|100|188|100|0|
|Krone ↔ Wand|48|96|48|0|

### ds_arbeiterbogen

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Kalk ↔ Krone|118|222|118|0|
|Kalk ↔ Wand|72|132|72|0|
|Krone ↔ Wand|20|40|20|0|

### ds_kalkmarkt

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Kalk ↔ Krone|102|191|102|0|
|Kalk ↔ Wand|48|92|48|0|
|Krone ↔ Wand|4|8|4|0|

### ds_bruchstufen

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Bruchstein ↔ Krone|136|252|136|0|
|Bruchstein ↔ Wand|78|138|78|0|
|Krone ↔ Wand|20|40|20|0|

### ds_signalhang

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Schotter|140|266|140|0|
|Schotter ↔ Wand|100|188|100|0|
|Krone ↔ Wand|48|96|48|0|

### ds_speisewagen

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|51|98|51|0|
|Wand ↔ Zimmerboden|27|52|27|0|
|Krone ↔ Wand|5|10|5|0|

### ds_runddepot

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Schotter|49|94|49|0|
|Schotter ↔ Wand|29|53|29|0|
|Krone ↔ Wand|3|6|3|0|

### ds_pruefhaus

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|50|96|50|0|
|Wand ↔ Zimmerboden|32|58|32|0|
|Krone ↔ Wand|4|8|4|0|

### ds_teesaal

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|59|112|59|0|
|Wand ↔ Zimmerboden|35|66|35|0|
|Krone ↔ Wand|11|22|11|0|

### ds_lohnbuero

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|51|98|51|0|
|Wand ↔ Zimmerboden|27|52|27|0|
|Krone ↔ Wand|5|10|5|0|

### ds_nachtzug_wagen

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|49|94|49|0|
|Wand ↔ Zimmerboden|29|53|29|0|
|Krone ↔ Wand|3|6|3|0|

### ds_nachtzug_lok

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Zimmerboden|50|96|50|0|
|Wand ↔ Zimmerboden|32|58|32|0|
|Krone ↔ Wand|4|8|4|0|

### ds_rangierwueste

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Schotter|207|388|207|0|
|Schotter ↔ Wand|151|278|151|0|
|Krone ↔ Wand|83|166|83|0|

### ds_klopfbruch

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Bruchstein ↔ Krone|159|298|159|0|
|Bruchstein ↔ Wand|91|164|91|0|
|Krone ↔ Wand|29|58|29|0|

### ds_rufschlucht

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Bruchstein ↔ Krone|138|255|138|0|
|Bruchstein ↔ Wand|52|100|52|0|
|Krone ↔ Wand|4|8|4|0|

### ds_letzter_bahnsteig

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Krone ↔ Schotter|136|252|136|0|
|Schotter ↔ Wand|78|138|78|0|
|Krone ↔ Wand|20|40|20|0|

### ds_unterschicht

|Kontakt|Kanten vorher|Grenzzellen¹|Mit Rand|Offen|
|---|---:|---:|---:|---:|
|Bruchstein ↔ Krone|207|388|207|0|
|Bruchstein ↔ Wand|151|278|151|0|
|Krone ↔ Wand|83|166|83|0|
