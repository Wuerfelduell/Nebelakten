# Weltbestand Nebelakten

Stand: 22.12.2026, Hauptbranch nach PR #493. Diese Datei beschreibt nur, was im Code, in den Spieltexten und in den
Docs schon steht. Nichts ist neu erfunden. Wo Quellen sich widersprechen oder etwas fehlt, steht es unter
„Offene Fragen“ und nicht als Tatsache im Text.

## Legende

| Marke | Bedeutung |
|---|---|
| **[fest]** | Im Spiel verankert: Daten oder Code werden geladen, Spieler begegnen dem Punkt im normalen Spielweg (Ort, Figur, Kampf, Auftrag, Regel). |
| **[angedeutet]** | Im Spiel vorhanden, aber nur als Gerücht, Gesprächssatz, Zeitungszeile oder Andeutung. Nicht ausgespielt, nicht erklärt. |
| **[nur Doc]** | Steht nur in Docs, Konzepten oder abgeschalteten Daten. Im laufenden Spiel nicht erreichbar. |
| *(K4+)* | Gebaut und durchspielbar, liegt aber hinter der Early-Access-Grenze (Ende Kapitel 3). Laut `README.md` und `docs/FEATURES.md` „in Arbeit“. |

Pfade sind relativ zum Repo. `src/data/packs/<name>/` sind geladene Datenpakete (Import in `src/data/index.js`).
Englische Fassungen liegen in `src/i18n/en/` und sind hier nicht einzeln genannt.

---

## 1. Orte

### 1.1 Die Welt im Großen

- **Sieben Kapitel, sieben Schauplätze** · [fest] · Kettlegate (K1), Wexmoor (K2), Dunscar (K3), Calderwick (K4),
  Briarholt (K5), „Der zweite Aufstieg“ (K6, Calderwick bis Himmelsstadt), Varrowmouth (K7).
  Fundstelle: `src/core/Statistik.js` (`KAPITEL_NAMEN`), `README.md`.
- **Reise nur vorwärts** · [fest] · Keine Rückreise in frühere Städte. Ausnahme: Pendelzug Calderwick ↔ Dunscar, und
  ab Sequenz 3 die „Heimkehr“ nach Kettlegate und Wexmoor. Fundstelle: `src/data/lexikon.js` (Eintrag `heimkehr`),
  `src/data/heimkehr.js`, `src/core/Heimkehr.js`.
- **Bahn verbindet die Städte** · [fest] · Fahrkarte und Zug nach Wexmoor, Nachtzug/Endbahnhof Dunscar, Zug nach
  „oben“ ab Dunscar, Linie Calderwick ↔ Briarholt, Küstenbahn nach Varrowmouth. Fundstelle: `src/data/wexmoor.json`
  (`travel`), `src/data/uebergaenge.js`, `src/data/aufstieg.js`, `src/data/zweiterAufstieg.js` (`K7_ANREISE`).
- **Geografie zwischen den Städten** (Himmelsrichtungen, Entfernungen, Landesname) · [nur Doc/fehlt] · Im Code steht
  keine Landkarte, die die Städte zueinander verortet. Es gibt nur Stadtkarten je Stadt. Siehe Offene Fragen.

### 1.2 Kettlegate (Kapitel 1)

Hafen- und Industriestadt mit Gaslaternen, Kanälen und Nebel. Der Spieler kommt als freier Ermittler neu in die Stadt.
Fundstelle: `src/data/campaign.json` (`start.intro`, `travel`), `src/data/ladetexte.js` (`LADE_ZITATE.kettlegate`).

- **Polizeirevier Kettlegate** · [fest] · Start, Büro von Inspektorin Marlowe, Archiv, Zellen; ab Rang „Geachteter
  Ermittler“ ein eigenes Büro im hinteren Flügel. Fundstelle: `campaign.json` (`travel`, `ranks`), `src/data/maps/revier.json`.
- **Ashgrove Lane** · [fest] · Gaslaternen am Kanal, Fall 1; dort auch Waisenhaus St. Brigid (Fall 8). Fundstelle:
  `campaign.json`, `src/data/maps/ashgrove.json`, `src/data/maps/waisenhaus.json`.
- **Ruine von St. Ebba** · [fest] · Friedhof und abgebrannte Kapelle, Fall 2; darunter Krypta und Katakomben
  (Gefahrenstufe 2). Fundstelle: `campaign.json`, `src/data/maps/ebba.json`, `crypt.json`, `katakomben.json`.
- **Kanalhafen** · [fest] · Lagerhäuser, Kräne, Fall 3; dahinter der Ankerhof der Rostbrüder. Fundstelle:
  `campaign.json`, `src/data/maps/docks.json`, `warehouse.json`, `ankerhof.json`, `src/data/factions.json` (`travel`).
- **Altmarkt** · [fest] · Brunnen, Marktstände, Kapelle (Pater Ambrose), Kontor Thorne (Fall 7), Putzmacherei Grau
  (Schleierschwestern), Haus Morrow. Fundstelle: `campaign.json`, `src/data/maps/altmarkt.json`, `kontor_thorne.json`,
  `schleierhaus.json`, `haus_morrow.json`.
- **Nordtor-Viertel** · [fest] · Lumen-Theater, Uhrturm, Schlachthof, Gaskanäle, Fall 4. Fundstelle: `campaign.json`,
  `src/data/maps/nordtor.json`, `theater.json`, `uhrturm.json`, `schlachthof.json`, `gaskanaele.json`.
- **Sternwarte am Krater** · [fest] · Hügel vor der Stadt mit Teleskop, Sitz von Professor Starling, Fall 9.
  Ein Meteoritenkrater mit totem Wald liegt daneben. Fundstelle: `campaign.json`, `src/data/maps/sternwarte.json`,
  `kraterwald.json`, `src/data/case_09.json`.
- **Glockengießerei Brannock** · [fest] · Am Kanal hinter dem Hafen, Fall 5. Fundstelle: `campaign.json`, `giesserei.json`.
- **Villa Ashcombe** · [fest] · Ballsaal im Villenviertel, Fall 6. Fundstelle: `campaign.json`, `ballsaal.json`.
- **Nachtmarkt unter der Krähenbrücke** · [fest] · Händler, Formeln, Tränke; „fragt nicht, woher du kommst“.
  Fundstelle: `src/data/travel.json`, `src/data/maps/nachtmarkt.json`, `ladetexte.js`.
- **Gefahrengebiete** · [fest] · Schwarzwasser-Marsch (Stufe 1), Katakomben (2), Pestgassen/Quarantäne (3),
  Kraterwald (4). Fundstelle: `src/data/travel.json`, `src/data/wilds.json`.
- **Weitere Innenkarten** · [fest] · u. a. Rostkapelle, Spiegelkabinett, Traumkeller, Resonanzkammer, Atelier, Haus Vey,
  Wirtshaus („Ertrunkener Mond“, Wirtin Maud). Fundstelle: `src/data/maps/*.json`, `campaign.json` (`npcs.maud`).
- **Zeitungen** · [fest] · Kettlegater Kurier, Kettlegater Nebelbote. Fundstelle: `src/data/lore.js` (`NEWSPAPERS`).

### 1.3 Wexmoor (Kapitel 2)

Moorstadt mit Schleusen, Salz und einem Leuchtturm. Der Spieler kommt als Gesuchter an.
Fundstelle: `src/data/wexmoor.json` (`travel`, `case.facts`), `ladetexte.js` (`LADE_ZITATE.wexmoor`).

- **Güterbahnhof und Schleusenviertel** · [fest] · Ankunft, große Schleuse. Fundstelle: `wexmoor.json` (`travel`).
- **Torfstich am Moorrand** · [fest] · Unterschlupf, „keine Streife traut sich her“. Fundstelle: `wexmoor.json`.
- **Salzmarkt** · [fest] · Märkte, Pfandleihe, Wirtshaus „Zur Ertrunkenen Glocke“. Fundstelle: `wexmoor.json`.
- **Bojenhafen** · [fest] · Glockenbojen, Fischer, Schmuggler, Blick zum Leuchtturm. Fundstelle: `wexmoor.json`.
- **Oberstadt** · [fest] · Lichtamt, Akademie der Sternkunde, Wachhaus. Fundstelle: `wexmoor.json`.
- **Altes Pfahldorf** · [fest] · Gestelzte Hütten der Moorleute; darunter der trockene Schrein der Täfelchengilde.
  Fundstelle: `wexmoor.json`, `src/data/packs/k2_gilde/treffen_namensgilde.json`.
- **Leuchtturm** · [fest] · Brennt seit dreißig Jahren ohne Öl, mit dem Licht von Fremden; oben ein Wesen aus gestohlenem Licht.
  Fundstelle: `wexmoor.json` (Fakten `wx_no_oil`, `wx_tower_strangers`, Kampf-Intro „Das Feuer oben im Turm ist kein Feuer“).
- **Gefahrengebiete** · [fest] · Vergessmoor, Leuchtturm(insel), Salzwatt, Versunkene Altstadt; dazu Flößfriedhof und
  Torfbrüche. Fundstelle: `wexmoor.json` (`zones`), `src/data/packs/k2_orte/`.
- **Versunkene Altstadt / siebtes Schleusentor** · [fest] · Unter Pfahldorf liegt das alte Wexmoor mit Rathaus und
  einem Tor, das seit dreihundert Jahren offen steht. Fundstelle: `wexmoor.json` (Aufträge `k2_s_druce`, `k2_s_marlowe`).
- **Zeitung** · [fest] · Wexmoorer Bote. Fundstelle: `lore.js`.

### 1.4 Dunscar (Kapitel 3, Ende des Early Access)

Bergbau-, Kalk- und Bahnstadt. „Polizei gibt’s hier nicht, nur den Fels.“ Offene Welt ab Ankunft.
Fundstelle: `src/data/dunscarOrtskundige.js`, `README.md`, `docs/FEATURES.md`.

- **Viertel** · [fest] · Endbahnhof, Schwellenring (Pfiffs Speisewagen, Runddepot), Arbeiterbogen (Gasthaus „Zum
  Prellbock“), Kalkmarkt (Kalkapotheke), Bruchstufen, Signalhang (Stellwerk). Fundstelle: `src/data/dunscarOrtskundige.js`,
  `src/data/dunscarAusbau.js`, `src/data/dunscarKulisse.js`.
- **Gefahrengebiete** · [fest] · Rangierwüste (4), Klopfbruch (4), Rufschlucht (5), Unterschicht (6), Schlackengrube (7).
  Fundstelle: Reiseziele über `src/data/packs/k3_orte/`, `src/data/dunscarSchlacke.js`.
- **Der Nachtzug** · [fest] · Fünfteilige Akte „Der letzte Zug“: eine Strecke, die seit siebzig Jahren stillliegt,
  ein Nachhall des Fahrmeisters (Perrin Gallowmere). Fundstelle: `src/data/packs/k3_akte/quests.json`.
- **Steinbruch / „unter dem Fels“** · [angedeutet] · Dort soll der Alte schlafen; Großmütter brachten Brot in den
  Bruch. Fundstelle: `src/data/dunscarStimmen.js` (Mabel), `src/data/dunscarOrtskundige.js` (`gott`).
- **Zeitung** · [fest] · Dunscarer Kalkblatt. Fundstelle: `lore.js`.

### 1.5 Himmelsstadt *(K3-Ende, K4+)*

- **Himmelsstadt, erster Besuch** · [fest] · Erreichbar mit dem Zug nach oben ab Dunscar. Vorhof (Halbgötter),
  Höfe (Heilige), Grat (Engel), dahinter der Thron des Alten. Keine Monster. Niemand dort fällt; der Spieler wird
  immer verbrannt und stürzt nach Calderwick. Fundstelle: `src/data/aufstieg.js` (Kopfkommentar, `HIMMEL`).
- **Himmelsstadt, zweiter Besuch** · [fest] *(K4+)* · Gleicher Grundriss, diesmal „fällt dort jeder“. Thron-Szene mit
  dem Alten. Fundstelle: `src/data/zweiterAufstieg.js` (`HIMMEL2`, `hs2_thron`).

### 1.6 Calderwick (Kapitel 4) *(K4+)*

Terrassenstadt der „Gefallenen“, die aus der Himmelsstadt gestürzt sind; viel Papier, Formulare, Rohrpost.
Fundstelle: `src/data/calderwickStory.js`, `ladetexte.js` (`LADE_ZITATE.calderwick`).

- **Sechs Terrassen** · [fest] · Gleisfuß (Aufschlagstelle, Fallbuch, Aufzug), Setzergasse, Quittungsmarkt, Röhrenhof,
  Witwenterrasse, Kronenarchiv. Fundstelle: `src/data/calderwickStadtplan.js`, Reiseziele `cw_*`.
- **Gefahrengebiete** · [fest] · Alte Setzerei, Sortiergrube, Nullfundament, Landstraße. Fundstelle: Reiseziele `cw_*`,
  `reise_landstrasse`.
- **Zehn Pfadviertel** (Gefahr 8, je Pfad eins) · [fest] · Dunkelglas-, Garn-, Larven-, Hall-, Sud-, Nieten-, Türen-,
  Gewichts-, Faul- und Stillviertel. Jedes mit Gildenhof, Gildenhalle, Verderbnisherden und einem „Herz der Verderbnis“.
  Betreten ab Sequenz 4 des jeweiligen Pfades. Fundstelle: `src/data/aufstieg.js` (`CW_GEBIETE`), `src/data/pfadviertel.js`,
  `src/data/pfadviertelPlan.js`, `src/data/pfadviertelLeben.js`.
- **Zweiter Zug über dem Kronenarchiv** · [fest] · Ein Gleis endet in der Luft, Schaffner ohne Gesicht.
  Fundstelle: `src/data/zweiterAufstieg.js` (`ZUG2_TEXT`).
- **Zeitung** · [fest] · Calderwicker Anzeiger. Fundstelle: `lore.js`.

### 1.7 Briarholt (Kapitel 5) *(K4+)*

Kurstadt. Laut Rahmen „die Kur der Gefallenen“: Die Klinik entnimmt Patienten ihr „Gewicht“, das über eine Leitung zu
Starling geht. Fundstelle: `src/data/briarholtStory.js`, `src/data/packs/k5_akte/`, `src/data/packs/k5_orte/`.

- **Orte** · [fest] · Kutschenhof, Kesselgrund, Winterpromenade, Glasgärten, Stillenhäuser, Wurzelkranz, Bügelraum
  (Fallwand, Abfahrt der Küstenbahn), Klinik, Mutterhaus, Labor, Verteilanlage. Jeder Außenort gibt es in einer kalten
  und einer warmen Fassung. Fundstelle: Reiseziele `bh_*` und `bh_*__warm`, `src/data/briarholtKulisse.js`.
- **Gefahrengebiete** · [fest] · Kaltes Palmhaus, Verlassene Wäscherei, Wurzelkammer. Fundstelle: Reiseziele `bh_*`.
- **Zeitung** · [fest] · Briarholter Kurblatt. Fundstelle: `lore.js`.

### 1.8 Varrowmouth (Kapitel 7) *(K4+)*

„Die Stadt, die das Meer vergaß“: Gezeitenstadt mit Pegelrat, Register und Wrackfeld.
Fundstelle: `src/data/varrowmouth.js` (Kopfkommentar), `src/data/vmTage.js`, `src/data/gezeitenStimmung.js`.

- **Orte** · [fest] · Zollhafen (Pegeluhr, Fähranleger), Stegviertel (Tams Lotsenkammer), Schlickgassen (bei Ebbe, „die
  Ärmsten wohnen am tiefsten“), Oberstraße (Pegelrat), Wrackfeld (nur bei Ebbe), Leuchtbank, Registerkeller, Grenzzaun,
  altes Leuchtfeuer (Ort des Finales). Fundstelle: Reiseziele `vm_*`, `src/data/varrowmouthFinale.js`.
- **Gezeiten** · [fest] · Flut räumt Wrackfeld und Schlickgassen; am alten Leuchtfeuer stehen Ebbe und Flut still.
  Fundstelle: `varrowmouth.js`, `varrowmouthFinale.js`.
- **Zeitung** · [fest] · Varrowmouther Pegelblatt. Fundstelle: `lore.js`.

### 1.9 Abgeschaltet oder nur geplant

- **Nebelseite** (Spiegelkarten der Städte, „Dünne Stellen“) · [nur Doc] · Seit 07.12. nicht mehr erreichbar; Karten
  bleiben nur für alte Spielstände. Fundstelle: `src/data/nebelseite.js` (Kopfkommentar), `docs/story/nebelseite/README.md`.
- **Kapitel 8 „Unter dem Fels“** · [nur Doc] · Konzept für Sequenz 0: Rückkehr nach Dunscar, Abstieg in den Steinbruch.
  Nichts gebaut. Fundstelle: `docs/roadmap/seq0_konzept.md`.

---

## 2. Figuren

Das Spiel kennt rund 400 benannte Figuren (`src/data/campaign.json`, `src/data/wexmoor.json`, `src/data/factions.json`,
`src/data/packs/*/npcs.json` und die Story-Module). Hier stehen die Figuren, die die Geschichte tragen.

### 2.1 Spielerfigur

- **Der Ermittler** · [fest] · Freier Ermittler, neu in Kettlegate, auf Empfehlung eines früheren Kollegen von Marlowe
  angefordert; der Rest des Reviers hält ihn für einen Scharlatan. Ohne Namen, Herkunft oder Vorgeschichte im Code.
  Im Koop mit eigenem Pfad als zweiter Spieler. Fundstelle: `campaign.json` (`start.intro`), `lexikon.js` (`koop`).

### 2.2 Durchgehende Figuren

- **Professor Lucius Starling** · [fest] · Astronom an der Sternwarte, Gegenspieler über alle Kapitel, „immer genau eine
  Stufe voraus“. Studierte an der Akademie in Wexmoor bei Magistra Brandt und wurde vor über fünfzig Jahren
  hinausgeworfen. K1: erntet Licht (Lebenskraft) von Menschen in einen Stern, Sequenz 4 in Phase 2. K2: halb aus Licht,
  lebt als „Mr. Lucent“ von Lampenöl. K3: Heiliger (Sequenz 3) am Endbahnhof. K6: Erzengel (Sequenz 1), „Hand des Alten“,
  fiel vor 41 Jahren schon einmal nach Calderwick; stirbt nach dem Sturz und hinterlässt seinen Rest. Auch in
  Menschenform nicht okkult gezeichnet. Fundstelle: `src/data/starlingBogen.js`, `case_09.json`, `wexmoor.json`
  (Fakten `wx_starling_student`, `wx_halblicht`), `src/data/zweiterAufstieg.js`, `src/data/ladetexte.js` (`LADE_ECHOS`).
- **Inspektorin Marlowe** · [fest] · Leiterin des Reviers, gibt Tipps; in späteren Städten per Telegramm erreichbar.
  Fundstelle: `campaign.json`, `src/data/marloweTelegramm.js`, `lexikon.js` (`wegweiser`).
- **Sergeant Holt** · [fest] · Wachhabender, Kampftraining. Fundstelle: `campaign.json`.
- **Constable Price** · [fest] · Streifenpolizist, Gegenspieler im Revier (Fall 7, Haftbefehl gegen den Spieler,
  folgt nach Wexmoor). Fundstelle: `campaign.json`, `wexmoor.json` (`price_wx`), `case_09.json`.
- **Der Rivale** · [fest] · Ab Wexmoor ein zweiter Pfadgänger auf dem eigenen Pfad; Kampf, Diebstahl, Bündnis.
  Fundstelle: `src/data/rivale.js`, `src/data/rivaleBogen.js`, `lexikon.js` (`rivale`).
- **Gefährten** · [fest] · Zunder (K2), Pfiff (K3), Ida Bellcross und Klammer Crayford (K4), Frost Bellweather (K5).
  Fundstelle: `src/data/chronik.js` (`BEGLEITER_KAPITEL`).

### 2.3 Kettlegate

- **Revier** · [fest] · Miss Pimm (Archivarin), Constable Rook, Dr. Fenwick (Polizeiarzt), Barnaby (Häftling).
  Dr. Varga reinigt korrumpierte Gegenstände. Fundstelle: `campaign.json` (`npcs`), `lexikon.js` (`korruption`).
- **Fall-Figuren** · [fest] · Elias Thorne (Lampenanzünder, F1), Hester und Ivy Marsh (F2), Miriam Vey (Chorleiterin)
  und ihr Chor (F3, F5), Madame Odile Varenne und Felix Dunmore (Lumen-Theater, F4), Meister Hugh Brannock (F5),
  Lady Cordelia Ashcombe, Ada Whitlock, Lucan Mews (F6), Josiah und Edmund Thorne (F7), Miss Imogen Wren und das
  Waisenhaus St. Brigid (F8). Fundstelle: `campaign.json` (`npcs`), `src/data/quests.json` (Fallzusammenfassungen).
- **Lilian Vey** · [fest] · „Ein Echo“: ein Mädchen, „kaum mehr als ein Schimmer“, auf einer Bettkante (Fall 5).
  Fundstelle: `campaign.json`, `src/data/dialogues/fall5.json`.
- **Stadtvolk** · [fest] · u. a. Pater Ambrose (Priester der Altmarkt-Kapelle), Küster Anselm, Moll (Totengräber),
  Kit (Straßenjunge), Nan Kettle, Madame Orsolya (Wahrsagerin), Mr. Halloway (Pfandleiher). Fundstelle: `campaign.json`.

### 2.4 Wexmoor

- **Juna „Zunder“ Fenn** · [fest] · Rußgesellschaft, Wexmoorer Zweig; hilft dem Gesuchten. Ihre Mutter kam aus
  Kettlegate und ging zum Turm. Fundstelle: `wexmoor.json` (`npcs.zunder`, Auftrag `k2_s_fenn`).
- **Lichtmeisterin Ilse Brandt** · [fest] · Leitet das Lichtamt, ehemalige Professorin („Magistra Brandt“),
  Pfadgängerin der Laterne, Sequenz 5, Starling unterstellt; ist „L.“ aus Starlings Briefen. Endgegnerin K2.
  Fundstelle: `wexmoor.json` (Auftrag `k2_akt5`), `starlingBogen.js`.
- **Wachtmeisterin Bryony Hale** · [fest] · Grauspäherin, lieferte zwölf Jahre lang Fremde ans Lichtamt aus.
  Fundstelle: `wexmoor.json` (Auftrag `k2_s_hale`).
- **Weitere** · [fest] · Hesper Quell (Wirtin), Gesa Brack (Bojenmeisterin), Mutter Sedge (Älteste im Pfahldorf),
  Abel Druce (Schleusenwärter), Magistra Edda Wyle, Mr. Lucent (Starlings Lichthülle), Elsbeth Rowe, sieben Einzelgänger
  (z. B. Hagen Wisp, der Reetkönig). Fundstelle: `wexmoor.json` (`npcs`).

### 2.5 Dunscar

- **Ansel „Pfiff“ Cedrow** · [fest] · Pensionierter Signalwart, Speisewagen als Bleibe. Fundstelle: `src/data/packs/k3_akte/npcs.json`.
- **Stimmen der Stadt** · [fest] · u. a. Mabel Caskett (Wirtin), Dr. Corin Huxford, Nellie Swarth, Esther Brindle,
  Jonas Pelham, Adaine Quarrell, Oren Fallowby, Willa Trentfold; Ortskundige wie Lotte Brack und Anton Riegel.
  Fundstelle: `src/data/dunscarStimmen.js`, `src/data/dunscarOrtskundige.js`.
- **Perrin Gallowmere** · [fest] · „Nachhall des Fahrmeisters“ im Nachtzug. Fundstelle: `k3_akte`.

### 2.6 Calderwick, Briarholt, Himmelsstadt *(K4+)*

- **Vera Darnell** · [fest] · Führt das Fallbuch am Gleisfuß, fiel vor neun Jahren als Halbgott. Fundstelle:
  `src/data/calderwickStory.js`.
- **Oswin Wetherby** · [fest] · Direktor des Kronenarchivs, gefallener Engel, betreibt „die Ernte“ der Gefallenen.
  Fundstelle: `calderwickStory.js`.
- **Weitere Gefallene** · [fest] · Ida Bellcross (gefallene Halbengel), Noel Bellcross, Klammer Crayford, Ruth Malliver,
  Bramwell Hesk, Ewan Pritch, Silas Rook (fiel als Halbgott der Uhr) u. a.; neun von ihnen bürgen für den zweiten Zug.
  Fundstelle: `calderwickStory.js`, `zweiterAufstieg.js` (`BUERGEN`).
- **Ruben „Frost“ Bellweather, Dr. Meriel Greavesend** · [fest] · Heizer und Klinikleiterin in Briarholt.
  Fundstelle: `briarholtStory.js`, `src/data/packs/k5_akte/`.
- **Der Sammler der Linie** · [fest] · Ein Heiliger in Starlings Dienst. Fundstelle: `briarholtStory.js`.
- **Zehn Engel an der Schwelle** · [fest] · Je Pfad ein Einzelgänger in Briarholt, erzählt Sequenz 2. Fundstelle:
  `src/data/seq1Beyonder.js`.
- **Schaffner des Alten / Schaffner ohne Gesicht** · [fest] · Wächter der Züge nach oben. Fundstelle: `aufstieg.js`,
  `zweiterAufstieg.js`.

### 2.7 Varrowmouth *(K4+)*

- **Ismay Harrow** · [fest] · Pegelherrin, Vorsitzende des Pegelrats; in Wahrheit ein verteilter Erzengel (Sequenz 1),
  den der Spieler beim Vorlesen der Schlusszeile unwissentlich zusammensetzt. Hat „die Krone schon einmal abgelegt“.
  Drei Enden: „Der Letzte von uns“, „Ismay siegt“, geheim „Würdig“. Fundstelle: `src/data/varrowmouthFinale.js`,
  `src/data/varrowmouthHinweise.js`.
- **Tam Verrin, Nell Quarrie, Pater Osric Dale** · [fest] · Lotsin, Kind aus den Schlickgassen, Leuchtfeuerwärter.
  Fundstelle: `src/data/packs/k6_figuren/` bzw. NPC-Daten `vmn_*`.
- **Pegelrat** · [fest] · Sieben Zollherren der Ämter (Zoll, Pegel, Register, Hafen, Zunft, Kirche, Armenhaus).
  Fundstelle: NPC-Daten `vmn_rat_1` bis `vmn_rat_7`.

### 2.8 Die großen Abwesenden

- **Der Alte** · siehe Abschnitt 4.

---

## 3. Fraktionen und Geheimbünde

- **Polizei Kettlegate** · [fest] · Ränge Zivilist, Hilfsermittler, Ermittler, Vertrauter des Reviers, Geachteter
  Ermittler; Ansehen öffnet Akten. Fundstelle: `campaign.json` (`ranks`), `lexikon.js` (`ansehen`).
- **Die Rostbrüder** · [fest] · Hafenarbeiter am Ankerhof, Pfad des Eisens, trinken Rostwasser; Motto „Das Fleisch
  rostet, das Eisen bleibt.“ Ränge bis Rostvater (Vater Odo Harn). Fundstelle: `src/data/factions.json`.
- **Die Schleierschwestern** · [fest] · Frauen mit fremden Gesichtern, Pfad der Maske, verkaufen Geheimnisse,
  Putzmacherei am Altmarkt; Motto „Ein Gesicht ist nur geliehen.“ Oberhaupt Mutter Ysolde. Fundstelle: `factions.json`.
- **Veys Chor** · [fest] · Chor um Miriam Vey mit Fanatikern; trägt Fälle 3 und 5. Fundstelle: `campaign.json`, `quests.json`.
- **Zirkel (geheime Treffen)** · [fest] · Ab Fall 4, Treffen reihum alle 5 Spielminuten, Auktionen.
  Kettlegate: Stille Waage (Zutaten), Kreidezirkel (Formeln), Rußgesellschaft (Raritäten).
  Wexmoor: Die Lichtlosen (hassen das Lichtamt), Die Salzbrüder, Die Täfelchengilde (Namen und Nachklang).
  Dunscar: dieselben Zirkel sind nachgezogen und mit örtlichen Runden verschmolzen (Schichtbund, Hebelrunde im Stellwerk,
  Kalkofen, Streusalzspeicher). Calderwick: Der Bleisatz (Waffen), Die Pfandrunde (Artefakte).
  Fundstelle: `src/data/treffen.json`, `src/data/packs/k2_gilde/treffen_namensgilde.json`, `src/data/dunscarZirkel.js`,
  `src/data/calderwickZirkel.js`, `lexikon.js` (`zirkel`).
- **Lichtamt und Grauspäher (Wexmoor)** · [fest] · Das Lichtamt hält den Leuchtturm; die Grauspäher sind die Stadtwache
  und verhaften Fremde auf Anweisung des Lichtamts. Fundstelle: `wexmoor.json` (Fakten `wx_order_lichtamt`, `wx_ausgeliefert`).
- **Akademie der Sternkunde (Wexmoor)** · [fest] · Starlings alte Schule. Fundstelle: `wexmoor.json`.
- **Sekten** · [fest] ab Kapitel 3, Ermittlungsketten erst mit der Heimkehr · Der Aschenbund (Zeichen Aschekreis,
  will Register verbrennen), Die Flutkinder (Knotenseil, gefährliche Taufe), Der Stumme Chor (Kreidemund, sammelt Stimmen
  in Wachs). Je vier Ränge (Novize bis Haupt), Umtriebe-Stufen 0 bis 3. Fundstelle: `src/core/Sekten.js`,
  `src/data/packs/sekten/`, Lehre in `docs/story/sekten/kulte.json`.
- **Einzelgänger** · [fest] · Pfadgänger ohne Zirkel, Freund oder Feind für immer; bürgen für Zirkel. Fundstelle:
  `lexikon.js` (`einzelgaenger`), `wexmoor.json` (`loners`).
- **Kopfgeldjäger** · [fest] · Ab fünf getöteten Pfadgängern jagt je Stadt einer den Spieler. Fundstelle:
  `src/data/kopfgeldjaeger.js`, `lexikon.js` (`kopfgeld`).
- **Gilden der Pfadviertel** *(K4+)* · [fest] · Je Pfad eine Gilde mit Oberhaupt, Krämer, Gläubigen und Vorbeter;
  die Leute unten sagen, „die Gilde da oben hat uns vergessen“. Fundstelle: `src/data/pfadviertel.js`,
  `src/data/pfadviertelLeben.js`.
- **Kasse der Gefallenen, Kronenarchiv** *(K4+)* · [fest] · Kopfgelder auf abtrünnige Gefallene; Archiv als Machtzentrum
  Wetherbys. Fundstelle: `calderwickStory.js`.
- **Die Linie / die Ernte** *(K4+)* · [fest] · Kisten mit Gefallenen gehen von Calderwick nach Briarholt; was die Klinik
  entnimmt, geht hinauf zu Starling. Fundstelle: `calderwickStory.js`, `briarholtStory.js`.
- **Der Pegelrat** *(K4+)* · [fest] · Regiert Varrowmouth über sieben Ämter. Fundstelle: NPC-Daten `vmn_rat_*`.
- **Die Unverzeichneten** *(K4+)* · [angedeutet] · Nur als Titel „Kielraum-Wirtin der Unverzeichneten“ (Dessa Orren).
  Fundstelle: NPC-Daten `vmn_kielwirtin`.

---

## 4. Götter und Glaube

- **Der Alte** · [fest] als Figur im Thronsaal *(K4+)*, [angedeutet] in Dunscar ·
  - Dunscar: „Unter Dunscar schläft einer, der älter ist als jede Weiche. Wer ihm etwas bringt, bekommt Schutz.“
    Mabels Großmutter brachte ihm jeden Winter Brot in den Bruch; Starling habe ihm „etwas Besseres als Brot“ gebracht.
    Huxford: Wen er berührt, der stirbt nicht. Die Kapitelaufgabe K3 nennt ihn einen „uralten Gott“, der Starling
    beschützt. Fundstelle: `src/data/dunscarOrtskundige.js`, `src/data/dunscarStimmen.js`, `src/data/packs/k3_akte/quests.json`
    (`k3_rache`), `src/data/dunscarAnschlag.js` („Spur des Alten“, Opfermarken).
  - Himmelsstadt: Thron, auf dem „niemand sitzt, und doch ist er voll“. Spricht ohne Mund, hat „eine Hand verloren“
    (Starling), sucht weder Diener noch Nachfolger, sondern „jemanden, der ihm gegenübersitzt“. Gibt die Trankformel für
    Sequenz 0, aber kein Ritual. Fundstelle: `src/data/zweiterAufstieg.js` (`hs2_thron`, Kopfkommentar).
  - Calderwick: „Ein Gott werden, wie der Alte.“ Fundstelle: `src/data/aufstieg.js` (Gerede ab `k4_arrived`).
- **Sequenz 0 = Gott werden** · [angedeutet] · „Dass jeder hier davon träumt und keiner es sagt. Ein Gott werden.“
  „Ein Pfad trägt nur einen Gott.“ Fundstelle: `src/data/calderwickStory.js` (Dialoge Ruth Malliver u. a.).
  Ausgearbeitet nur im Konzept, ausdrücklich ohne Pfad-Gottheiten und ohne „wahren Gott“. Fundstelle:
  `docs/roadmap/seq0_konzept.md` (Abschnitt 8).
- **Stufen als heilige Ränge** · [fest] · Sequenz 4 Halbgott, 3 Heiliger, 2 Engel, 1 Erzengel. Die Bewohner der
  Himmelsstadt beten („Ein Heiliger unterbricht sein Gebet“). Fundstelle: `src/data/erfolge.js`, `src/data/zweiterAufstieg.js`.
- **Gläubige des Spielers** · [fest] *(ab Sequenz 4/3, Heimkehr)* · Wem der Spieler hilft, der „glaubt jetzt an dich“;
  Gebete sind als Flüstern hörbar; kleine Schreine mit einer Figur im Mantel des Spielers. Ausdrücklich „wichtig für
  spätere Rituale“. Fundstelle: `src/data/heimkehr.js` (`GLAEUBIGER_TEXT`, `GEBET_FLUESTERN`, Schreine).
- **Gläubige der Pfade** *(K4+)* · [fest] · In jedem Pfadviertel Gläubige als Passanten und ein Vorbeter; vier
  erloschene Zeichen lassen sich weihen. Wem oder was genau sie glauben, steht nicht im Text. Fundstelle:
  `src/data/pfadviertelLeben.js`.
- **Kirchen und Alltagsglaube** · [angedeutet] · Altmarkt-Kapelle mit Pater Ambrose, Kapellenruine St. Ebba mit
  Küster, Waisenhaus St. Brigid, Kirchenamt im Pegelrat, Pater Osric Dale. Redewendungen „Gott zum Gruße“,
  „Gott sei Dank“, „Gott befohlen“. Eine benannte Kirche, Lehre oder Gottheit gibt es nicht. Fundstelle:
  `src/data/dialogues/ebba.json`, `src/data/dialogues/altmarkt.json`, `campaign.json`, NPC-Daten `vmn_rat_6`.
- **Sekten-Glaube** · [fest] · Aschenbund (frei nur, wer in keinem Register steht), Flutkinder (Atem als geliehene Gabe
  des Wassers), Stummer Chor (der einzelne Name stört die gemeinsame Stimme). Fundstelle: `docs/story/sekten/kulte.json`,
  `src/data/packs/sekten/`.
- **Volksglaube und Sprichwörter** · [angedeutet] · z. B. „Das Moor vergisst nichts“, „In der Rufschlucht antwortet immer
  jemand. Nur nicht immer ein Mensch.“, Brot ans Fenster stellen. Fundstelle: `src/data/ladetexte.js`, `dunscarStimmen.js`.

---

## 5. Regeln der Welt

### 5.1 Magie: Pfade, Tränke, Sequenzen

- **Zehn Pfade** · [fest] · Laterne („Bring Licht ins Verborgene“), Faden („Verknüpfe, was getrennt scheint“), Maske
  („Spiele jede Rolle, aber verliere dich nicht“), Echo („Höre, was nicht mehr spricht“), Kessel („Nichts vergeht, alles
  verwandelt sich“), Eisen („Stehe, wo andere fallen“), Schlüssel („Nimm, was man dir verwehrt“), Waage („Trage deinen
  Anteil, bevor du fremde Schuld wiegst“), Moor („Bewahre die Herkunft, auch wenn der Name fehlt“), Uhr („Erkenne die
  Abweichung, ohne den Ablauf zu leugnen“). Jeder mit eigener Herkunftslegende aus Kettlegate bzw. Wexmoor.
  Fundstelle: `src/data/pathways.json` (`principle`, `lore`), `src/data/packs/sequenzen/neue_pfade.json`.
- **„Sieben Pfade kennt man in Kettlegate“** · [angedeutet] · Sabeth Orr am Nachtmarkt: „Es gibt mehr, aber die anderen
  wollen nicht gefunden werden.“ Waage, Moor und Uhr sind die drei späteren Pfade; dass sie vorerst trotzdem im Kettlegater
  Laden liegen, ist laut `AGENTS.md` Absicht. Fundstelle: `src/data/dialogues/nachtmarkt.json`, `src/core/Einstiegstipps.js`.
- **Sequenzen 9 bis 1** · [fest] · Je kleiner die Zahl, desto stärker; keine Stufe überspringbar. Namen 9 bis 5 je Pfad
  (z. B. Laterne: Laternenträger, Funkenhüter, Leuchtfeuer, Nebelbrecher, Flammenzeuge). Sequenz 4 und 2 sind große
  Sprünge. Fundstelle: `pathways.json` (`seqs`), `src/data/seqHoch.js`, `lexikon.js` (`pfad`).
- **Sequenz 0** · [nur Doc] · Formel im Spiel bekannt (drei Reste von Erzengeln), Ritual und Kapitel fehlen.
  Fundstelle: `zweiterAufstieg.js`, `docs/roadmap/seq0_konzept.md`.
- **Lebende Erzengel** · [fest] · Nur Starling, Ismay und der Spieler. Fundstelle: `docs/roadmap/seq0_konzept.md`
  (Story-Regeln), `src/data/seq1Beyonder.js` (Einzelgänger erzählt als Sequenz 2).
- **Trank = Formel + Hauptzutat + Nebenzutaten, gebraut am Braukessel** · [fest] · Fundstelle: `lexikon.js` (`trank`).
- **Verdauung** · [fest] · Ein Trank muss durch Handeln nach dem Grundsatz verdaut werden; zu frühes Trinken riskiert
  Kontrollverlust. Ab Sequenz 6 zehnmal langsamer je Stufe. Fundstelle: `lexikon.js` (`verdauung`).
- **Rituale und Wächter** · [fest] · Ab Sequenz 6 vor jedem Trank; ab Sequenz 4 allein; Schwellenwächter vor 4,
  Grenzwächter vor 2. Fundstelle: `lexikon.js` (`rituale`), `src/data/sequenzen.js`, `src/data/seq4.js`.
- **Nachbarpfade und Wechsel** · [fest] · Paare Laterne/Schlüssel, Echo/Maske, Faden/Uhr, Waage/Eisen, Kessel/Moor;
  einmaliger Wechsel ab Sequenz 4. In Dunscar als Weichen-Bild erzählt. Fundstelle: `src/data/nachbarpfade.js`,
  `dunscarOrtskundige.js` (`wechsel`).
- **Pfadgestalt** · [fest] · Ab Sequenz 4 mythische Gestalt; Menschen ohne Pfad brechen vor ihr zusammen. Fundstelle:
  `lexikon.js` (`gestalt`).
- **Geistsicht** · [fest] · Zeigt verborgene Spuren und eine Aura um jeden Pfadgänger, kostet Nerven. Fundstelle:
  `lexikon.js` (`geistsicht`).
- **Pfadgänger-Rest** · [fest] · Was der Trank aus einem gefallenen Pfadgänger gemacht hat, ersetzt die Hauptzutat.
  Fundstelle: `lexikon.js` (`beyonder_rest`), `src/data/beyonderRest.js`.
- **Artefakte** · [fest] · Starke Vorteile, schwere Nachteile, streiten um den Träger, binden sich mit der Zeit und
  „wollen“ etwas. Fundstelle: `lexikon.js` (`artefakte`, `launen`), `pathways.json` (`artifacts`).
- **Die Narbe** *(K4+)* · [fest] · Wer oben verbrannt wurde, trägt eine Narbe aus Licht; sie zwingt Wesen, „für einen
  Atemzug ihr eigenes Gewicht zu tragen“. Fundstelle: `zweiterAufstieg.js`, `src/core/Narbe.js`.
- **Gewicht / geborgte Macht** *(K4+)* · [angedeutet] · Starling „wurde nur von fremdem Gewicht schwer“; die Klinik
  entnimmt Gewicht. Als Bild durchgehend, als Regel nur über die Narbe. Fundstelle: `zweiterAufstieg.js`, `briarholtStory.js`.

### 5.2 Geist: Nerven, Unruhe, Kontrollverlust

- **Unruhe** · [fest] · „Die Stimmen, die mit dem Pfad kommen“, 0 bis 100. Ab 65 dunkle Fußspuren, bei 100
  Kontrollverlust. Fundstelle: `lexikon.js` (`unruhe`, `unruhe_spuren`).
- **Kontrollverlust und Korruption** · [fest] · Kostet Geld, Leben, Verdauung; „Tentakel fressen sich“ in getragene
  Ausrüstung. Fundstelle: `lexikon.js` (`kontrollverlust`, `korruption`).
- **Bleibende Macken** · [fest] · Wer knapp am Kontrollverlust vorbeikommt, behält eine pfadtypische Eigenheit.
  Fundstelle: `lexikon.js` (`macken`), `src/data/macken.js`.
- **Träume** · [fest] · Hinweise, ein Wesen, „das sich für deinen Pfad interessiert“, ab Sequenz 4 Visionen.
  Fundstelle: `lexikon.js` (`schlafen`).

### 5.3 Nebel

- **Nebel als Stimmung** · [fest] · Über allen Städten, Titel und Ton des Spiels. Fundstelle: `README.md`, `ladetexte.js`.
- **Nebel als Wetter** · [fest] · Eine von fünf Wetterlagen je Stadt; hilft Maske und Echo im Kampf. Fundstelle:
  `lexikon.js` (`wetter`), `src/core/Wetter.js`.
- **Nebelnächte** · [fest] · Etwa jede sechste Nacht: Gegner 30 % stärker, doppelte Beute, Nebelkrämerin auf dem Markt.
  Fundstelle: `lexikon.js` (`nebelnacht`), `src/data/nebelnacht.js`.
- **Nebel als Stoff** · [fest] · Nebeltau („in Glasschalen über dem Kanal gesammelt, Grundlage jedes Tranks“),
  Nebelherz („das kalte Herz eines großen okkulten Wesens“), Nebelhusten (Legende des Kessel-Pfades).
  Fundstelle: `pathways.json` (`items`, `kessel.lore`).
- **Woher der Nebel kommt** · [angedeutet] · Nur Gerede: „Der Nebel kommt nicht von der Marsch, er kommt aus den Kellern“.
  Keine Erklärung im Spiel. Fundstelle: `src/data/gebaeude.json`.
- **Nebelseite als Ebene hinter der Stadt** · [nur Doc] · Abgeschaltet (siehe 1.9).

### 5.4 Tod

- **Niederlage im Kampf** · [fest] · Kein Tod: Man wacht mit wenig Leben auf, verliert Geld in Gefahrengebieten,
  Pfadgänger bekommen Unruhe. Auf „Albtraum“ ist ein Sturz endgültig und löscht den Spielstand (Ausnahme: Story-Niederlagen).
  Fundstelle: `lexikon.js` (`leben`), `src/core/CombatRunde.js`.
- **Die Toten sprechen** · [fest] · Pfad des Echos: „Unter Kettlegate liegen mehr Tote als darüber Lebende“; Echos wie
  Lilian Vey und der Nachhall des Fahrmeisters. Fundstelle: `pathways.json` (`echo.lore`), `fall5.json`, `k3_akte`.
- **Licht als Lebenskraft** · [fest] · Starling erntet Licht aus Menschen; in Wexmoor brennt der Leuchtturm mit dem Licht
  von Fremden; befreite Lichter „fliegen nach Hause“. Fundstelle: `case_09.json` (Enden), `wexmoor.json` (Deduktion `dk2_warum`).
- **Das Moor nimmt Namen** · [angedeutet] · Moor verschluckt Menschen und Namen; die Täfelchengilde bringt Namen zurück;
  der alte Rat sitzt unter Pfahldorf „noch immer zu Gericht“. Fundstelle: `wexmoor.json` (`k2_s_sedge`),
  `src/data/packs/k2_gilde/quests.json`, `neue_pfade.json` (`sq_moor.lore`).
- **Fallen statt sterben** *(K3-Ende, K4+)* · [fest] · Wer oben verliert, stürzt nach Calderwick und wird ein Gefallener;
  im zweiten Besuch fällt dort jeder. Starling stirbt „nach der Ankunft“. Fundstelle: `aufstieg.js`, `zweiterAufstieg.js`,
  `ladetexte.js` (`LADE_ECHOS`, Fallbuch).
- **Berührt vom Alten** · [angedeutet] · „Sie sterben nicht. Das ist das Schlimme.“ Fundstelle: `dunscarStimmen.js` (Huxford).
- **Reste als Überbleibsel** · [fest] · Was ein Pfadgänger oder Erzengel war, bleibt als „Gewicht“ zurück („kalt und
  schwer wie ein Stein aus Licht“). Fundstelle: `starlingBogen.js` (`rest_koenig_starling`).

---

## 6. Ton und Stil

- **Genre** · [fest] · Düsteres 2D-Pixel-Mystery, viktorianisch-okkult, eigene Welt. Fundstelle: `README.md`, `AGENTS.md`.
- **Bildwelt** · [fest] · Neblige viktorianische Industriestädte, Gaslaternen, Ruß, Kanäle, Moor, Kalkbrüche; „okkult,
  melancholisch, nicht blutig“; ernste, erwachsene Figuren. Bernstein für Licht, Glut und Heiliges, Türkis nur in
  Einzelpixeln für Okkultes. Fundstelle: `docs/codex/STIL.md`.
- **Anrede** · [fest] · Im Spiel wird immer geduzt, auch von Starling und Ismay; ein Test prüft das. Fundstelle:
  `AGENTS.md`, `tests/anrede_spieldaten.test.js`, `starlingBogen.js` (Kopfkommentar).
- **Begriffe** · [fest] · „Pfadgänger“ (EN „Pathwalker“), Pfadgestalt, Rest; Sequenz-Stufen bleiben. Fundstelle:
  `lexikon.js`, `docs/roadmap/seq0_konzept.md` (Story-Regeln), `docs/qa/copyright_check.md`.
- **Eigenständigkeit** · [fest] · Bewusste Abgrenzung von „Lord of the Mysteries“ (keine Pfad-Gottheiten, kein „wahrer
  Gott“, keine Anker-Mechanik). Fundstelle: `docs/qa/copyright_check.md`, `docs/roadmap/seq0_konzept.md` (Abschnitt 8).
- **Härte** · [fest] · Bewusst schwer: Albtraum-Grad löscht den Stand, Story-Bosse kaum zu schaffen, Niederlage gegen
  Starling ist ein normaler Story-Weg. Fundstelle: `README.md`, `starlingBogen.js`, `lexikon.js` (`leben`).
- **Erzählweise** · [fest] · Ermittlung über Quellen und Schlussfolgerungen; Zeitungen jeder Stadt reagieren auf Taten;
  Ladebildschirme zitieren Stimmen der Welt mit Sprecherrolle („Bergmann“, „Wirt am Bahnhof“). Kurze, trockene Sätze,
  oft mit einer Wendung am Ende („Kettlegate schläft nie. Es tut nur so.“). Fundstelle: `ladetexte.js`, `lore.js`,
  `src/data/zeitungEcho.js`.
- **Zweisprachigkeit** · [fest] · Jeder neue Text auch englisch. Fundstelle: `AGENTS.md`, `src/i18n/en/`.

---

## 7. Offene Fragen

Gesammelt aus den Quellen selbst. Keine davon ist hier entschieden.

1. **Wo ist der Alte?** Dunscar erzählt, er schlafe unter dem Fels (`dunscarOrtskundige.js`, `dunscarStimmen.js`), die
   Himmelsstadt zeigt seinen Thron oben (`zweiterAufstieg.js`). Ismay verlegt das Ritual „unter den Fels, wo er es selbst
   gelernt hat“ (`varrowmouthFinale.js`, laut `seq0_konzept.md`). Ob oben und unten derselbe Ort, zwei Erscheinungen oder
   bloß Legende sind, sagt kein Text.
2. **Was ist der Alte?** Im Spiel „uralter Gott“ (`k3_akte/quests.json`), im Konzept „kein Pfadgott, sondern eine eigene
   Figur ohne Pfad“ (`seq0_konzept.md`). Herkunft, Name, Verhältnis zu den Pfaden: offen.
3. **Sequenz 0 und Kapitel 8:** Ritual, dritter Rest und Enden nur Konzept; vier offene Entscheidungen stehen in
   `docs/roadmap/seq0_konzept.md` (Abschnitt 11). Was aus `char_seq1_<pfad>` wird, ist ebenfalls offen.
4. **Woher kommt der Nebel?** Weder Code noch Docs erklären ihn. Nebeltau und Nebelherz deuten auf etwas Okkultes,
   aber ohne Auflösung. Die Nebelseite, die das hätte tragen können, ist abgeschaltet.
5. **Wem glauben die Menschen?** Es gibt Kapellen, Priester, ein Kirchenamt und Redewendungen mit „Gott“, aber keine
   benannte Religion. Auch die Gläubigen der Pfadviertel haben kein genanntes Gegenüber.
6. **Weltkarte:** Lage der Städte zueinander, Landesname, Hauptstadt und Zeitrechnung fehlen. Bekannt ist nur die
   Reihenfolge der Bahnstrecken (Abschnitt 1.1). Eine offene Geografie-Frage zum Meer in K2 ist in der Projektarbeit
   notiert, aber nicht im Repo beantwortet.
7. **Wexmoor-Zeitachse:** Entschieden (Seb, 22.12.): Der Leuchtturm brennt seit **dreißig Jahren** mit dem Licht von
   Fremden, vorher mit Öl wie jeder Turm. Davor sank Wexmoor drei Jahrhunderte lang einen Zoll im Jahr (Pegel, `k2_s_druce`),
   bis das Licht kam. Dreihundert Jahre alt bleiben nur die Stadt, das Lichtamt und seine Verträge (Ratsbuch), die
   versunkene Altstadt und ihr offenes siebtes Tor. Brandt ist seit vierzig Jahren Lichtmeisterin und hat das Licht
   zehn Jahre später angefangen. Fundstelle: `src/data/wexmoor.json`.
8. **Starlings Weg nach oben:** Rauswurf vor über fünfzig Jahren, erster Sturz vor 41 Jahren, Wiederaufstieg „mit dem
   zweiten Zug“ gegen zwölf Gefallene (`calderwickStory.js`, `zweiterAufstieg.js`). Was zwischen Rauswurf und Sternwarte
   geschah, ist nicht erzählt.
9. **Ismays Vorgeschichte:** Sie hat „die Krone schon einmal abgelegt“ (`varrowmouthFinale.js`); wann, warum und wie sie
   sich verteilt hat, bleibt Andeutung. Vera nennt einen „zweiten gefallenen König“ (`docs/FEATURES.md`, K6).
10. **Die Gefallenen und die Verderbnis:** Was die „Verderbnis“ in den Pfadvierteln ist und warum die Gilden „oben“ sind,
    wird nicht erklärt (`pfadviertel.js`, `pfadviertelLeben.js`).
11. **Die Unverzeichneten von Varrowmouth:** Nur als Titel vorhanden (`vmn_kielwirtin`).
12. **Briarholt kalt/warm:** Jeder Ort hat zwei Fassungen; die erzählerische Begründung steht nicht in den hier
    gelesenen Texten (nur im Kartenaufbau `bh_*__warm`).
13. **Spielerfigur:** Name, Herkunft und der „frühere Kollege“, der den Ermittler empfohlen hat, sind nirgends erzählt
    (`campaign.json`).
14. **Veraltete Doc-Angaben:** `docs/story/README.md` nennt `vorrat_figuren/` und `vorrat_items/` „nicht eingebaut“;
    beide Pakete werden inzwischen in `src/data/index.js` geladen. Für den Weltbestand gilt der Code.
15. **Ungenutzte Fundstücke aus Docs:** `docs/story/lore/offene_punkte.md` nennt Wexmoor-Gegner mit übernommenen
    Angriffsnamen (z. B. „Skalpell“ beim Schlickaal) und einen Zahlenfehler bei Miriam Vey. Ob das noch so im Spiel
    steht, ist hier nicht neu geprüft.
