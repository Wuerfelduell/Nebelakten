# PV – Requisiten und Figuren nach Sebs Durchsicht

24 Requisiten und acht Laufblätter sind neu gezeichnet. Die sechs weiteren geprüften Laufblätter sind unverändert. Links steht jeweils `main` bei `807d7c3`, rechts PV.

## Im Spiel

| Karte | Sichtprüfung |
| --- | --- |
| [Altmarkt](karten_alt_neu_altmarkt.png) | Brot, Flaschen, Stoffe und Kräuter unterscheiden die vier großen Stände. Bei den kleineren Ständen und Karren erkennt man Ware, Gestell und Räder. Am Kastanienstand wechseln Rauch und Glut. |
| [Bahnhof Wexmoor](karten_alt_neu_wx_bahnhof.png) | Lok und beide Wagen stehen im Profil. Bei den gemessenen Ankern 136 und 139 liegt die Radunterkante jeweils auf Kartenzeile 132, die Puffermitte auf 122. Kiosk und Wärterhütte haben verschiedene Dachformen. |
| [Speisewagen](karten_alt_neu_ds_speisewagen.png) | Hinter den vier Vorhangphasen bleiben Fensterrahmen und Nachtlandschaft an derselben Stelle. Die beiden Bänke haben sichtbare Sitzflächen und Armlehnen. Gurte und Netz halten die Koffer. |
| [Kalkmarkt](karten_alt_neu_ds_kalkmarkt.png) | Maßstab und Figurenvergleich siehe Tabelle. Kräuterfrau und Prediger stehen weiterhin 16 Pixel versetzt übereinander. |
| [Nordtor](karten_alt_neu_nordtor.png) | Die Holzlatten lassen den Untergrund durchscheinen. Der Rand um die Bank ist transparent. |
| [Endbahnhof](karten_alt_neu_ds_endbahnhof.png) | An beiden Stellen wählt das Spiel `src_pt_alt` mit dem Frame `dsp_endbahnhof_waiting_bench`. Die PT-Mischung bleibt erhalten. Die reguläre Fassung sieht man im [Bankvergleich](nah_dsp_endbahnhof_waiting_bench.png). |

Die sechs Paare stammen aus `tools/kulisse/karten.mjs`, jeweils nach dem Build. Der Bildausschnitt zeigt die vollständige Spielkarte. Wexmoor und der Speisewagen sind zweifach vergrößert. Die Passanten und Animationsphasen können sich zwischen den Aufnahmen unterscheiden.

## Kalkmarkt

Die Links öffnen die vierfach vergrößerten Laufblätter. Die Spalte „Sonde“ nennt die Position in Spielpixeln aus `tools/look/sonde.mjs`. Alle 14 Blätter verwenden vier Reihen mit je vier Zellen à 16 × 32 Pixel. Die Fußlinie liegt auf Zeile 30. Für die neu gezeichneten Figuren beträgt die Höhe in jeder Phase 29 oder 30 Pixel.

| Figur | Sonde (x/y) | Entscheidung | Grund |
| --- | --- | --- | --- |
| [Trödlerin](nah_npc_k3h_troedlerin.png) | 72/239 | Behalten | Hochgestecktes Haar, schräger Schultertuchrand und der gestufte Rock lesen sich bei 29–30 px klar. |
| [Steinmetz](nah_npc_k3h_steinmetz.png) | 168/239 | Behalten | Die 29–30 px hohe Figur hat kräftige Unterarme, eine kurze Schürze und eine deutliche Schrittstellung. |
| [Waffenhändlerin](nah_npc_ds_waffenhaendlerin.png) | 264/239 | Neu | Der breite, fast unmodellierte Kopf dominierte den schmalen Mantel. Knoten, Lederriemen und Stockdegen bleiben erkennbar. |
| [Kleiderhändlerin](nah_npc_ds_kleiderhaendlerin.png) | 72/287 | Neu | Das punktförmige Gesicht und der steife Rock wirkten puppenhaft. Der Federhut sitzt tiefer, das Kleid hat Falten und die Hutschachtel einen hellen Deckel. |
| [Kräuterfrau](nah_npc_ds_kraeuterfrau.png) | 168/287 | Neu | Sie blieb mit 26–27 px unter dem Maßstab der Nachbarinnen. Kopftuch, Flechtkorb und die Hände am Kräuterbund sind getrennt lesbar. |
| [Prediger](nah_npc_nba_prediger_geber.png) | 168/303 | Neu | 23–24 px ließen den Erwachsenen kindlich wirken. Langer Mantel, grauer Bart, Buch und Laterne geben ihm eine eigene Silhouette. |
| [Marktaufsicht](nah_npc_ds_ok_kalkmarkt.png) | 392/207 | Neu | Das helle Gesicht unter dem großen Haarbogen und der ausgestellte Rock verzerrten die Proportionen. Der dunkle Oberkörper setzt sich jetzt vom Ocker der Schürze ab. |
| [Kerbholz](nah_npc_tm_ds_kerbholz.png) | 584/223 | Behalten | Haarknoten, geneigte Schultern und Schürzenfalten passen zu den anderen erwachsenen Figuren. Höhe 29–30 px. |
| [Träger](nah_npc_fa2_traeger.png) | 200/223 | Neu | Die alten Ärmel lagen symmetrisch neben der flachen Weste. Kappe, Hemdfalten und die gestaffelten Arme zeigen das Gewicht beim Gehen. |
| [Vance](nah_npc_fa2_vance.png) | 104/255 | Behalten | Das kühle Haar und der weit ausschwingende Mantel zeichnen die Haltung auch von hinten klar. Höhe 29–30 px. |
| [Secondhändlerin](nah_npc_k3n_secondhaendler.png) | 424/143 | Behalten | Die schmale Hutkrempe, der Kragen und die abgesetzten Rocksäume wirken im gleichen Maßstab wie die Trödlerin. |
| [Rattenfänger](nah_npc_rattenfaenger.png) | 447/175 | Neu | 26–27 px und ein sehr dunkler Rumpf drückten die Figur zusammen. Tuch, Käfig und kleines Begleittier bleiben als Erkennungsmerkmale erhalten. |
| [Bettler](nah_npc_kgl_e_bettler.png) | 153/175 | Behalten | Der gebückte Gang und der Stock erklären die geringere Höhe im Profil. Aufgerichtet erreicht er 29 px. Mantel und Hut haben die passende Breite. |
| [Pelham](nah_npc_k3_pelham.png) | 552/111 | Neu | Bei 24–25 px wirkten Kopf und Arbeitsschürze zu breit. Längere Beine, Hemdärmel und Lederschürze stellen den Maßstab wieder her. |

Der Rattenfänger und der Bettler wechseln als Passanten. Für den Bettler habe ich die Abfrage aus `tools/look/sonde.mjs` zusätzlich mit der Spieluhr aus `tools/kulisse/karten.mjs` ausgeführt. Bei `state.playTime = 150` und synchronisierter Uhr erschien er auf dem Kalkmarkt. Die Positionen stammen aus mehreren Durchläufen.

<details>
<summary>Messwerte der 14 Figuren auf ds_kalkmarkt</summary>

Die Einträge enthalten Textur, Frame, x, y, Skalierung, Breite, Höhe und Typ.

```json
[
  ["npc_k3h_troedlerin","0",72,239,1,16,32,"Sprite"],
  ["npc_k3h_steinmetz","0",168,239,1,16,32,"Sprite"],
  ["npc_ds_waffenhaendlerin","0",264,239,1,16,32,"Sprite"],
  ["npc_ds_kleiderhaendlerin","0",72,287,1,16,32,"Sprite"],
  ["npc_ds_kraeuterfrau","0",168,287,1,16,32,"Sprite"],
  ["npc_nba_prediger_geber","0",168,303,1,16,32,"Sprite"],
  ["npc_ds_ok_kalkmarkt","0",392,207,1,16,32,"Sprite"],
  ["npc_tm_ds_kerbholz","0",584,223,1,16,32,"Sprite"],
  ["npc_fa2_traeger","0",200,223,1,16,32,"Sprite"],
  ["npc_fa2_vance","0",104,255,1,16,32,"Sprite"],
  ["npc_k3n_secondhaendler","0",424,143,1,16,32,"Sprite"],
  ["npc_rattenfaenger","6",447,175,1,16,32,"Sprite"],
  ["npc_kgl_e_bettler","5",153,175,1,16,32,"Sprite"],
  ["npc_k3_pelham","0",552,111,1,16,32,"Sprite"]
]
```

</details>

Die Händlerinnen Greta und Wilma haben eigene Laufblätter. In `manifest-figuren-eigen2.json` wurden nur die beiden SHA-256-Werte dieser PNGs aktualisiert.

## Requisiten im Vierfachvergleich

| Gruppe | Alt und neu, einschließlich aller Phasen |
| --- | --- |
| Altmarkt | [Bäckerei](nah_market_stall_0.png) · [Flaschen](nah_market_stall_1.png) · [Stoffe](nah_market_stall_2.png) · [Kräuter](nah_market_stall_3.png) |
| Kettlegate | [Kastanien](nah_kgl_kastanien.png) · [Zeitungen](nah_kgl_zeitung.png) · [Öl](nah_kgl_oel.png) |
| Waren und Karren | [Fisch](nah_kgm_fischstand.png) · [Gewürze](nah_kgm_gewuerzstand.png) · [Käse](nah_kgm_kaesestand.png) · [Geflügel](nah_kgm_gefluegel.png) · [Blumen](nah_kgm_blumenkarren.png) · [Obst](nah_fruit_cart.png) |
| Bänke | [Uhrturm](nah_d_uhrturm_bench.png) · [Wexmoor](nah_wx2_bahn_bank.png) · [Dunscar](nah_dsp_endbahnhof_waiting_bench.png) |
| Wexmoor | [Lok](nah_wx_lok.png) · [Güterwagen](nah_r_bahnhof_gueterwagen.png) · [Kiosk](nah_wx2_bahn_kiosk.png) · [Wärterhütte](nah_r_bahnhof_waerterhuette.png) |
| Speisewagen | [Vorhänge](nah_i2_zugvorhang.png) · [Rote Bank](nah_i2_speisewagen_polsterbank.png) · [Grüne Bank](nah_i2_speisewagen_polsterbank2.png) · [Gepäcknetz](nah_i2_speisewagen_gepaecknetz.png) |

## Abnahme

Der [Originalbericht](pruefung.txt) von `python3 tools/codex/pruefen.py PV` meldet bei neun Sammelblättern weniger als 40 % Änderung über die gesamte Datei. Die [Gesamttafel](tafel.png) zeigt die Blätter vollständig. Für PV gilt die Grenze je ersetztem Ausschnitt.

Der [Regionsvergleich](regionen.txt) erfasst jede Richtung und Phase einzeln. Alle 157 Einzelbilder liegen bei mindestens 88,12 %. Von 281.088 Pixeln außerhalb der Ausschnitte weicht kein einziger RGBA-Wert von `main` ab. Auch vollständig transparente Pixel wurden verglichen. Alle 23 Spielblätter haben höchstens 40 deckende Farben und ausschließlich Alpha 0 oder 255.

`tests/codex_pv.test.js` prüft die registrierten Ausschnitte, Maße, Alpha, den transparenten Rand aller fünf Sitzbänke und die Fußlinie der neu gezeichneten Laufblätter.
