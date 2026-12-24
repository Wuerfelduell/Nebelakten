# PU · Spielvergleich K1 bis K3

Links steht [main 6a04ea85](https://github.com/Wuerfelduell/Nebelakten/commit/6a04ea85d7cebe466faf274fba714793a6c3bd84), rechts PU. Die folgenden 25 Paare sind Aufnahmen aus dem laufenden Spiel. Die 21 separaten Dateien mit dem Präfix `ebene_` zeigen nur die Kachelschicht. Dadurch lassen sich Böden auch unter Requisiten und Spielfiguren prüfen.

## Kettlegate

[Altmarkt](karten_alt_neu_altmarkt.png) · [Revier](karten_alt_neu_revier.png) · [Nachtmarkt](karten_alt_neu_nachtmarkt.png) · [Taverne](karten_alt_neu_tavern.png) · [Ballsaal](karten_alt_neu_ballsaal.png) · [Docks](karten_alt_neu_docks.png) · [St. Ebba](karten_alt_neu_ebba.png) · [Marsch](karten_alt_neu_marsch.png) · [Haus Morrow](karten_alt_neu_haus_morrow.png) · [Ashgrove](karten_alt_neu_ashgrove.png) · [Gaskanäle](karten_alt_neu_gaskanaele.png)

![Altmarkt vor und nach PU](karten_alt_neu_altmarkt.png)

## Wexmoor

[Bahnhof](karten_alt_neu_wx_bahnhof.png) · [Torfstich](karten_alt_neu_wx_torfstich.png) · [Salzwatt](karten_alt_neu_wx_salzwatt.png) · [Oberstadt](karten_alt_neu_wx_oberstadt.png) · [Pfahldorf](karten_alt_neu_wx_pfahldorf.png) · [Vergessmoor](karten_alt_neu_wx_vergessmoor.png)

![Torfstich vor und nach PU](karten_alt_neu_wx_torfstich.png)

## Dunscar

[Endbahnhof](karten_alt_neu_ds_endbahnhof.png) · [Kalkmarkt](karten_alt_neu_ds_kalkmarkt.png) · [Schwellenring](karten_alt_neu_ds_schwellenring.png) · [Arbeiterbogen](karten_alt_neu_ds_arbeiterbogen.png) · [Rangierwüste](karten_alt_neu_ds_rangierwueste.png) · [Bruchstufen](karten_alt_neu_ds_bruchstufen.png) · [Speisewagen](karten_alt_neu_ds_speisewagen.png) · [Lohnbüro](karten_alt_neu_ds_lohnbuero.png)

![Bruchstufen vor und nach PU](karten_alt_neu_ds_bruchstufen.png)

## Aufnahmeverfahren

Beide Stände wurden mit `npm ci` und `npm run build` gebaut. `node tools/kulisse/karten.mjs --ziel <Ordner>` hat auf main 174 Karten aufgenommen. Die 25 Vergleichspaare stammen aus zwei gezielten Durchläufen desselben Werkzeugs mit identischer Kartenliste bei Tag, klarem Wetter, abgeschaltetem Licht und ohne Kämpfe. Requisiten und Figuren sind Teil der aufgenommenen Szene. Animation und Bewegung können sich zwischen Aufnahmen unterscheiden.

Der installierte Chromium-Starter hatte keine ausführbare Browserdatei. Playwright verwendete deshalb lokal Chromium 158. Für Vite wurde die Loopback-Adresse vorgegeben. Die Browsersteuerung wartete vor dem Schnappschuss auf das Ende der Kameraeinblendung. Altmarkt und Ashgrove wurden auf der PU-Seite mit 25 zusätzlichen Bildern Wartezeit wiederholt. Beide Ausschnitte jeder Tafel wurden pixelweise gegen die jeweilige Originalaufnahme geprüft. Karten bis 480 Pixel Breite sind doppelt so groß dargestellt, alle anderen in Originalauflösung.

## Karten und Kollision

Die Daten in [bestand.md](bestand.md) und [kanten.md](kanten.md) beziehen sich auf die 80 Karten aus den JSON-Dateien. Die zweite Prüfung vergleicht die im Browser geladenen Kartenzeilen aus main. 18 der 80 Vorlagen ändern sich beim Laden. Dazu kommen 19 weitere IDs einschließlich der Varianten. Geprüft wurde jede Position einmal am Tag und einmal bei Nacht, mit dem Fassadenthema des jeweiligen Hauses.

| Messung | Ergebnis je Tageszeit |
|---|---:|
| Geladene Karten-IDs | 99 |
| Felder | 70.453 |
| Unterschiede in der Begehbarkeit | 0 |
| Animationsorte | 2.140 |
| Ausgefallene oder zusätzliche Animationsorte | 0 |
| Davon mit geänderter Bildfolge | 23 |
| Grenzseiten mit Übergang | 18.201 von 20.410 |

An den 23 geänderten Stellen im Salzwatt fällt der Schatten von Stegen oder Pfählen auf das Wasser. Dort laufen vier Moorwasserphasen anstelle der vier helleren Schimmerphasen. Alle 6.032 geprüften Bildausschnitte einschließlich der Untergründe und der aktiven Phasen sind vorhanden. Sämtliche Kollisionen stimmen mit main überein.

## Bildnachweise

- Die [ersten acht Tafeln](kacheln_alt_neu_01.png) zeigen 1.328 Alt-Neu-Paare in vierfacher Vergrößerung. Der Pixelvergleich beider Hälften ergab keine Abweichung von der jeweils adressierten Quelle.
- [Tafeln 09 bis 17](kacheln_alt_neu_09.png) enthalten 60 zusätzliche Grundbilder und 17 Sätze mit je 92 Randzeichnungen. Zu jeder Randmaske gibt es eine Vorschau auf einem Grundbild.
- Die [sechs Flächentafeln](kacheln_alt_neu_flaechen_01.png) zeigen je Bodenart ein Feld von 6×6 Zellen. Alle 82 Gruppen besitzen mindestens vier verschiedene Ruhezeichnungen.
- Der [Standardprüfer](pruefung.txt) wertet ganze Blätter aus. Die [Zellmessung](bestand.md) dokumentiert die 670 geänderten und die 3.492 unveränderten Zellen einzeln bzw. je Blatt.

## Datenmenge und Prüfung

Die neuen Varianten und die Innenwinkel teilen sich Blätter mit bis zu 64 Zellen. Die Zahl der neuen Blätter sinkt von 52 im bisherigen Entwurf auf 28. Das verlustfreie Speichern mit indizierter Palette spart bei 17 Blättern 189.809 Bytes. Der Vergleich der dekodierten RGBA-Werte vor und nach der Kompression ist pixelgenau. Über die 93 neuen oder bearbeiteten Spiel-PNGs ergibt sich gegenüber main ein Zuwachs von 7.937 Bytes. Start und vollständiges Nachladen werden in der [PR-Beschreibung](https://github.com/Wuerfelduell/Nebelakten/pull/488) getrennt ausgewiesen.

[Tests und Build](https://github.com/Wuerfelduell/Nebelakten/actions/runs/51250481162), [Rauchtest](https://github.com/Wuerfelduell/Nebelakten/actions/runs/51250481148) und [Durchspieltest](https://github.com/Wuerfelduell/Nebelakten/actions/runs/51250481154) waren für den Code auf 7e516a00 grün. Die nachfolgenden Änderungen beschränken sich auf die verlustfreie PNG-Kompression und die Vergleichsdokumentation.
