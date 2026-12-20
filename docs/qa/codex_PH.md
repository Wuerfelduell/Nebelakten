# PH – Logik- und Designprüfung K1–K4-Einstieg

Stand 20.12.2026 · main `17e0d953` · unabhängige Prüfung der Daten, Spielzustände und Darstellung. Kein vollständiger Durchspieltest.

**EA-Urteil.** Der Abschluss wirkt bewusst. Sieg verändert die Reise, Niederlage führt die Geschichte weiter. Pfiffs Zettel, der leere Thron und der Hinweis auf das spielbare Calderwick geben dem Sturz einen Abschluss. Das größte Risiko für neue Spieler liegt früher. Wer im Notizbuch Hilfe sucht, liest teils schon die Lösung. Wer eine falsche Vermutung ausprobieren will, kann damit eine Akte schließen.

| Bereich | Note | Stark | Mittel | Klein | Begründung |
|---|---:|---:|---:|---:|---|
| Story-Logik | 7/10 | 3 | 2 | 0 | Die Enden greifen gut ineinander, doch mehrere Enthüllungen kommen vor ihren Belegen. |
| Spieldesign | 7/10 | 1 | 2 | 1 | Der Hauptweg hat klare Etappen, aber Aufgabenliste und Dialog signalisieren Verbindlichkeit uneinheitlich. |
| Visuelles Design | 8/10 | 0 | 2 | 1 | Die Bildsprache trägt die Handlung, einzelne Bildfolgen und Bedienhinweise verlieren den Takt. |
| Gesamt | 7,3/10 | 4 | 6 | 2 | Gleich gewichteter Mittelwert, 12 Befunde. |

## A · Story-Logik

### STARK

**A1 · Fall 8 löst den Wasserweg aus Räumungsbrief und Tee.** `src/data/case_07.json:39–48,107–117`, `src/data/case_08.json:92–103,168–190`, `src/core/GameState.js:365–377`. Bei offenen Fällen 7 und 8, `briefed_08`, ohne Wasserglas, Hale oder nasse Nachthemden ergibt `foreclosure + sleep_tea` bereits „Miss Wren hat ihm im Schlaf ein Kind geschickt, mit Wasser aus dem Kanal.“ Im geladenen Spielzustand war `canal_water` noch `unknown`. Auch `coal_prints + benji_missing` nennt das Kanalwasser. Die vorsichtige Teilenthüllung `e7__d7_child` (01–16) wird damit umgangen. A beide Schlüsse auf Motiv bzw. Identität beschränken. B nach dem Wasserbeleg jeweils eine ausführliche Fassung zeigen. **A empfohlen**, damit die halbe Lösung spielbar bleibt.

**A2 · Wexmoor nennt Lehrerin und Rauswurf vor dem Akademiebesuch.** `src/data/wexmoor.json:162–173,652–676,11622–11640,11757–11769`, `src/data/kernszenen.js:134,146–148`. Sechs `k2_known_*`-Viertel, `dk2_turm` und `dk2_fremde`, noch kein `wx_starling_student`. Zunder vermutet „Wenn dein Professor hier war …“. Direkt darauf sagt `k2_a2` (lokal 00:05, Bilder 15–26) „Er hat hier bei Magistra Brandt studiert und wurde hinausgeworfen.“ Die Aufgabe fragt erst danach, wer ihn kannte. A den Rauswurf als Enthüllung an `dk2_schueler` hängen. B beim Auftakt nur auf die Akademie verweisen. **B empfohlen**, die Akte und Wyle liefern bereits die Pointe.

**A3 · Zwei Nachtzug-Auftakte beantworten die nächsten Ermittlungen.** `src/data/packs/k3_akte/dialogues.json:167–182,199–214,2466,2501–2513`, `platzierung.json:1198–1215,1226–1237,1303–1315` im selben Ordner, `src/data/kernszenen.js:141–142`. Unmittelbar nach Pfiffs Bestätigung mit `k3z_akt2_done`, vor `k3a_34_d`, sagt `k3z_3` (00:07, Bild 40) „… dass er tot ist“. Erst jetzt kann man seine Todesanzeige untersuchen. Analog verrät `k3z_4` (00:03/00:07, Bilder 01–40) mit `k3z_akt3_done` vor `k3a_41_d/42_d` die Vertuschung und das Wachstum durch die Rufe. Der Vorhauer belegt schon die absichtliche Sperre, aber noch nicht die offizielle Vertuschung. Dieselben Vorgriffe stehen in `src/data/packs/k3_akte/quests.json:162,239`. A in beiden Medien die offenen Fragen formulieren. B die Aussagen nach den Schlüssen nachreichen. **A empfohlen**.

### MITTEL

**A4 · Fall 9 zeigt ein Wasserzeichen ohne Papierbefund.** `src/data/maps/sternwarte.json:95–122`, `src/data/case_09.json:70–74,118–134,175–184`, `src/data/kernszenen.js:125`. Bei aktivem Fall 9 genügen Briefentwürfe und Löschpapier für `d9_falle`. Ohne `marlowe_letters` zeigt `e10` (Bilder 15–26) den durchscheinenden Stern und sagt „Sein Stern steckt im Papier.“ Die zwei untersuchten Texte liefern Handschrift und Anklage, Marlowe beschreibt das Wasserzeichen. A Stern auch beim Prüfen der Entwürfe entdecken lassen. B hier nur Handschrift und Spiegelschrift zeigen. **A empfohlen**, das erhält den Bildanschluss an Wexmoor.

**A5 · Calderwick zählt die Vermissten vor Vera.** `src/core/GameState.js:741–744`, `src/data/calderwickStory.js:142–144,340–344`, `src/data/kernszenen.js:145`. Nach der K3-Karte, noch vor dem ersten Fallbucheintrag, verraten `k4_auftakt` (00:07–00:09, Bilder 23–40) und Auftragsübersicht „Zwölf … dieselbe Tinte“ samt Starling-Spur. Vera präsentiert die gestrichenen Namen später als Entdeckung. A beim Aufprall nur die fremde Stadt und den ersten Anlaufpunkt nennen. B die Buchbilder ausdrücklich als Vorausblick kennzeichnen. **A empfohlen**, Vera behält den ersten Hinweis.

## B · Spieldesign

### STARK

**B1 · Die Aufgabenliste verrät Täter und Zielort.** `src/core/GameState.js:787–788`, `src/ui/UiNotizbuch.js:686–691`, `src/data/quests.json:989–1025,1293–1310`, `src/data/dialogues/fall5.json:401–411`. Direkt nach Nans Auftrag, vor `d8_tea` und `d8_thread`, Fall 8 im Notizbuch öffnen. Alle Schritte werden ausgegeben, einschließlich „Steig in den Keller von St. Brigid und stell Miss Wren“. Entsprechend fragt Fall 5 nach der Verschleierten und nennt weiter unten schon Miriam Vey. A künftige Schritte neutral beschriften und mit dem Beleg konkretisieren. B nur erledigte und aktuell offene Schritte anzeigen. **A empfohlen**, parallele Ermittlungswege bleiben erkennbar.

### MITTEL

**B2 · Eine Vermutung über Hester schließt sofort die Akte.** `src/data/dialogues/revier.json:377–381,539–550,598–618`, `src/ui/UiDialog.js:174–177`, `src/core/GameState.js:601,1062–1074`, `src/data/case_02.json:87–92`. Bei aktivem Fall 2 über „Ich weiß, was mit Hester geschehen ist“ zu „Ich höre.“ gehen. „Hester ist weggelaufen“ bzw. „Küster Anselm steckt dahinter“ führt direkt zum Ende mit `hester_lost`. Der Rückweg „Noch nicht“ liegt davor. Die Folgen erklärt erst das Endbild. A alle endgültigen Antworten gleich mit „Akte abschließen“ markieren. B neutrale Bestätigung wie am letzten Bahnsteig. **A empfohlen**, ohne falsche Antworten hervorzuheben.

**B3 · Wexmoor schließt einen offen angezeigten Ermittlungsschritt ab.** `src/data/wexmoor.json:595–602,11622–11640,11757–11769`, `src/data/kernszenen.js:156,166`. Alle sechs Viertel kennen, `dk2_turm` und `dk2_fremde` ziehen, `dk2_erwartet` auslassen. Zunder beendet Akt I trotz offenem „Finde heraus, wer wusste, dass du kommst“. Die Einladung über die Fahrkarte kann dadurch erst später verständlich werden. A Schritt als optional markieren und als offene Spur behalten. B für Zunders Bericht voraussetzen. **A empfohlen**, der bestehende Weg bleibt offen.

### KLEIN

**B4 · Der dritte Hinweis wird unmittelbar doppelt erklärt.** `src/core/GameState.js:647–651`, `src/data/aufstieg.js:114–116`, `src/ui/Ui.js:152,754,761–769`, `src/data/kernszenen.js:151–152`. Bei aktiver Suche, dritter Spur, vor `auf_starling_gesehen` und `kapitel3_done` melden Hinweis und `k3_bahnsteig` (01–40) beide „Endbahnhof, letztes Gleis“. A die kurze Meldung auf „3/3“ begrenzen. B den Ortsnamen nur als dauerhaften Wegweiser wiederholen. **A empfohlen**, die Szene behält den Auftritt.

## C · Visuelles Design

### MITTEL

**C1 · Die Waage erreicht ihr Schlussbild früh.** `src/data/kernszenen.js:50–55`, `src/data/kernszenenTakt.js:46`, `src/ui/Zwischenszene.js:29–44,487–501,536–543`. Lokale Clips `k3_thron_s` und `k3_thron_n`, ca. 00:13–00:17, zweite Einstellung Bild 40. Nach 5,640 s endet die Waagenbewegung. Bei normaler Lesezeit bleiben 4,566 s bzw. 4,398 s allein für Kamera und Effekte. Ähnlich `e5__voice_bell` (Bild 18, 4,374 s Rest). A das letzte Kippen und die Glut über die zweite Zeile verteilen. B am Endbild einmalig Glut abfallen lassen. **A empfohlen**, gleiche Lesezeit, keine Schleife.

**C2 · „Weiter“ wirkt mehrere Sekunden lang defekt.** `src/ui/Zwischenszene.js:449–450,459–463,563–571,590–594`, `src/style.css:2188`. In `k3_thron_s` ab 00:09 beim leeren Thron E oder „Weiter“ drücken. Der sichtbare Knopf reagiert bis zum Abschluss der Folge nicht, beim Thron 5,64 s ab Einstellungsbeginn. Die separate Sekunde für Esc bleibt davon unberührt. A „Weiter“ bis zur Freigabe gedimmt darstellen. B erst dann einblenden. **A empfohlen**, die Position bleibt stabil.

### KLEIN

**C3 · Kasusfehler in der Untersuchungsauswahl.** `src/data/packs/k3_akte/dialogues.json:2501–2507`, `src/i18n/en/kapitel3_akte.json:254–255`. Nach `k3z_akt2_done` am letzten Bahnsteig steht „Eigener Listeneintrag untersuchen.“ Vorschlag „Eigenen Listeneintrag untersuchen.“ und den exakten DE-Schlüssel in EN mitziehen.

## Prüfumfang und Gegenproben

### 1 · Tote, Festnahmen, Verschwundene

Alle 32 K1-Ausgänge im aufgebauten Content gegen Folgeflags, Platzierungen und ausgewählte Stimmen geprüft. Kürzel mit dem jeweiligen Fallpräfix, etwa `c2_runaway`.

| Fall | Geprüfte Ausgänge | Gegenprobe |
|---|---|---|
| 1 | good, half, drowned | Elias nur mit `elias_rescued` im Revier. Beide Todespfade getrennt vom Rettungspfad. |
| 2 | perfect, good, runaway, anselm | Hester gerettet, verstummt oder vermisst. Moll bei Rettung ausgeblendet, Anselm durch Kassenbuch entlastet. |
| 3 | perfect, good, holt | Rook verhaftet oder fort. Holt bei Suspendierung auch beim Fest verborgen. |
| 4 | perfect, good, early, mask | Felix bzw. Pell ausgeblendet, Stimmenverlust vom Arrest getrennt. |
| 5 | perfect, good, early, rust | Veys Haft sperrt die spätere Fahndung und öffnet die Befragung. |
| 6 | perfect, good, early, seer | Mews im Atelier an aktiven Fall gebunden, falsche Festnahme betrifft Orsolya. |
| 7 | heir, wren | Edmund und Wren mit getrennten Haftflags, Wren nach falschem Pfeifer-Verdacht weiter verfolgbar. |
| 8 | perfect, good, early, piper | Benji gefunden, verstummt oder weiter vermisst. Reed und Wren getrennt. |
| 9 | perfect, good, early, vey | Marlowe, Kit, Hinterausgang bzw. offene Kutschentür. Keine Identifizierung des unbekannten Helfers im Fluchttext. |

**Geprüft, kein Fehler.** Besonders aussagekräftig sind `src/data/maps/revier.json:865–924`, `src/data/packs/lore/zeitungen.json:102–131,398–462`, `src/data/packs/lore/gerede.json:48–55`, `src/data/dialogues/revier.json:641–656,1553–1557` und `src/data/dialogues/fall9.json:39–45`. Die gemeinsame Marke `hester_lost` wird im Kurier mit `c2_wrong` korrekt getrennt. Für Wexmoor und Dunscar siehe 6.

### 2 · Namen und Figuren

Unter den kartengebundenen NPCs der ersten drei Städte fiel „Constable Price“ mit zwei IDs auf. Der Schritt „Werde Constable Price aus Kettlegate los“ erklärt die Wiederkehr (`src/data/wexmoor.json:718–777`). Elias und Josiah Thorne sind Lampenanzünder und Bankier. Hester ist beim Briefing und in f2 vierzehn. EN-Stichprobe Brandt, Starling, Lichtamt und Fahrmeister konsistent (`src/i18n/GLOSSAR.md:66,82`, `src/i18n/en/kernszenen.json:96–99,107,122–125`).

### 3 · Geografie

Kanal und Brücke, Moorbahnhof auf Pfählen, Endbahnhof am Kalkfels, Wolkenfahrt und Aufprall stimmen mit den geprüften Ortszeilen überein. Das Moor hat ausdrücklich Gezeiten trotz fehlender Meersicht (`src/data/wexmoor.json:1894–1902`). Die Verladestelle beim Meer-Ende ist ein eigener Reiseweg (`src/data/uebergaenge.js:100–103,150–155`).

### 4 · Zeitlinie

Nachtzug und Einfahrt gegen Morgen passen zusammen (`src/data/uebergaenge.js:39–42,74–79`). Siebzig Jahre Stilllegung in `k3z_1` entsprechen dem Aushang (`src/data/packs/k3_akte/case.json:175`). Die über fünfzig Jahre seit Starlings Ausschluss beziehen sich auf ein anderes Ereignis (`src/data/wexmoor.json:58`). Kein belastbarer Jahreszeitenbruch in den verglichenen Passagen.

### 5 · Spielerwissen

Siehe A1–A5 und B1. Alle zwölf Erstteile von e2, e4–e8 einzeln über `kernszeneFuer` ausgelöst und mit beiden Schlüssen die Vollfassung geprüft (`src/data/kernszenen.js:97–129,180–193`). Bei e7 trennt das Bild Kinderspuren 01–16 von Glas und Kanal 17–40. Die spätere Traumtür erklärt die scheinbar körperlichen Spuren (`src/data/case_08.json:202,224`).

### 6 · Übergänge und Enden

K1-Flucht kürzt bei `c9_wrong` und `star_shattered` vor Marlowes Bahnsteigbild auf 26 Bilder. Für `c9_wrong` passt die Vey-Variante im Rückblick vor der ebenfalls zutreffenden Razzia. K2-Abschiede rein/Hale, moor/Zunder, lichtmeister/Amt und meer/Kit samt Zunder führen nach Dunscar. Der Zeugenbrief prüft `k2_starling_witness`. Hale und Zunder erhalten ihre Antwort am Bahnsteig (`src/data/kernszenen.js:82–89`, `src/data/uebergaenge.js:18–42,96–113`, `src/data/starlingBogen.js:70–95`).

Vier Thron-Textvarianten geprüft. Bei Sieg reist man selbst mit dem Fahrschein, bei Niederlage trägt Starling einen oder beide. Der Sturz führt zur Narbe. Pfiffs fünf Zettel passen zu offen, Feierabend, Stilllegung, Gegenstimme und vollzählig. Die Karte benennt EA-Ende und Fortsetzung (`src/data/starlingBogen.js:100–112,152–161`, `src/data/zwischenszenen.js:141–150`, `src/data/aufstieg.js:37–65`, `src/core/GameState.js:721–744`).

### 7 · Ziele

Siehe B1/B3. Für den Hauptweg alle Schrittlisten bis zur Eintragung bei Vera gelesen. K1-Abreise nennt Stadtkarte und Zug. Der Aufbau ersetzt den einzelnen Dunscar-Hinweis in Ziel und Kartenobjekt durch dieselbe Dreierbedingung (`src/data/uebergaenge.js:179–185`, `src/data/aufstieg.js:120–145`). Kein zusätzlicher Zwang zur Nachtzugakte.

### 8 · Fallstricke

Siehe B2. Die Abreisen warnen und erlauben Umkehr (`src/data/uebergaenge.js:26–43,117–124`). „Vollzählig“ ist schon mit `k3z_akt4_done` und `k3a_44_d` möglich. Der Text beschreibt die Konsequenz und verlangt Bestätigung mit Rückweg (`src/data/packs/k3_akte/dialogues.json:3949–3964,4066–4090`). Daher kein ungewarnter Verlust.

### 9 · Belohnung und Rhythmus

K1-Grundansehen für die jeweils besten Einzelfallausgänge 20/30/30/30/35/35/18/34/40. Bei 7 und 8 zählt der gemeinsame Abschluss als eigener Weg. Kein umgekehrtes Gefälle im direkten Vergleich perfekt/gut/früh. Neue Schlüsse lösen unmittelbar ein Ereignis aus, wiederholte Endbestätigung zahlt nicht erneut (`src/core/GameState.js:344–353,1062–1074`). Nachtzugurteile unterscheiden sich in Gegenstand und Ansehen (+12/+6/+8/−10, `src/data/packs/k3_akte/case.json:895–1005`). Keine Bewertung der Kampfhärte.

### 10 · Spielfluss

Siehe B4. Auslösung bei neuem Schluss, aktivem Auftrag oder Bahnsteigflag. Der Abspieler wartet bei offenem Fenster, laufender Reise und Ladebild. Die Kapitelgrenzen werden bei der Auswahl geprüft (`src/ui/Ui.js:174–178,754–769`, `src/data/kernszenen.js:75,82,127,146–151,166,185`). Das belegt die normale Reihenfolge, keine Garantie für jeden Speicher- oder Netzwerkwechsel.

### 11 · Bildlogik, Spoiler, Bewegung

Die drei Windows-Sammelvideos und Zeitmarken waren in der Cloud nicht vorhanden. Ersatz waren 45 Repo-Folgen mit je 40 PNGs, 55 Szenen-IDs einschließlich Teilen plus zwei Thronvarianten. Alle Bilder numerisch geprüft, je Folge 01/08/14/18/23/27/32/36/40 als Kontaktbogen gesichtet, auffällige Übergänge gezielt nachgesehen. Sechs Szenen zusätzlich aus dem Build aufgenommen. Zeitangaben gelten nur für diese Einzelclips. Kein vollständiger Sichtvergleich jedes Zwischenbilds oder der PC-Aufnahme.

**Sprünge.** 1.755 Nachbarpaare, mittlerer absoluter RGB-Abstand je Kanal auf 0–255. Größere Ausschläge bei `k2e_brandt` 26→27 (75,37, Siegel zur Linse), `f6` 16→17 (55,93, Saal zur Platte) und `k2_a2` 26→27 (55,43, Buch zum Grab). Das sind erkennbare Schnitte. Kein identisches Bild innerhalb derselben Folge. Die 45 Taktlisten haben je 40 Werte, der kürzeste beträgt 90 ms. Der Abspieler geht einmal vorwärts, die letzte Standzeit folgt dem Text (C1). Keine belegte Rückwärtsschleife. In den sechs Clips bei 960×540 blieben die Kernaussagen lesbar. Keine Messung der Bildrate auf Sebs PC.

### 12 · Look-Konsistenz

Kühles Mauerwerk und warmes Lampenlicht verbinden die 480×270-Bilder. Marlowes Mantel in `k1_flucht` 27–40, Veys Schleier in e5 27–40, Brandt an der Linse in `k2e_brandt` 27–40 und der helle Mantel in `k3_bahnsteig` 32–40 sind auf Distanz unterscheidbar. Die leuchtende Gestalt in `k2_a3` gehört zur Lucent-Spur. Kein belegter okkulter K1-Starling. Bei Händen, Rückenansichten und Silhouetten wie der Kahnsequenz ist Gesichtsidentität nur eingeschränkt prüfbar.

### 13 · UI-Konsistenz

Siehe C2/C3. Notizbuch, Dialog, HUD, Kampf, Titel, Kapitelkarte und Untertitel im Code verglichen, Untertitel zusätzlich im Build. Tastenkürzel und Touch-Varianten stichprobenartig geprüft (`src/ui/TitleMenu.js:75–77,218`, `src/ui/UiKampf.js:230–243,308–309`, `src/style.css:2168–2194`). Für alle abgerufenen deutschen Standard- und Teiluntertitel gab es exakte EN-Schlüssel. Kein vollständiger visueller Geräte-, Sprach- oder Koop-Test.

## Werkzeugläufe

- `npm ci && npm test` — 27 Pakete installiert. 2.792 Tests, 2.789 bestanden, 0 fehlgeschlagen, 1 übersprungen, 2 TODO. Die TODO-Diagnosen betreffen Engelsstufe und Holt.
- `node tools/verweise.mjs` — Kaputte Verweise 0, übersprungene Datenvorräte 26.
- `node tools/sackgassen.mjs` — Orte 163/174, Aufträge 305/326, hängende Schritte 0. Optimistische Reichweite, kein Durchspielnachweis.
- `npm run build` — 623 Module, erfolgreich in 44,14 s. Hinweise zu großen Chunks und erst zur Laufzeit aufgelösten Sprite-URLs.
- `KS_IDS=k2_a2,k3z_3,k3z_4,k4_auftakt,k3_thron_s,k3_thron_n node tools/trailer/kernszenen_video.mjs /tmp/phvideo` — sechs MP4s außerhalb des Repos. Lokales Chromium und Loopback-Angabe für Vite wegen eingeschränkter Netzwerkschnittstellen der Cloud.
- `rg -n 'k3a_34_d|k3a_42_d|dk2_schueler|k4s_fallbuch|d9_falle' src/data src/core src/i18n/en` — 24 Trefferzeilen in 9 Dateien. Weitere gezielte Suchen nach Statusflags und Textvarianten, Gegenprobe über `loadContent()`.

Reproduzierbare isolierte Zustände für A1 und A4, aus dem Repo-Stamm ausführen.

```sh
node --input-type=module <<'JS'
import {loadContent} from './tests/helpers.js'
import {GameState} from './src/core/GameState.js'
import {kernszeneFuer} from './src/data/kernszenen.js'
const c = loadContent(), a = new GameState(c), b = new GameState(c)
a.flags.add('briefed_08')
a.startQuest('case_07')
a.startQuest('case_08')
for (const id of ['pfaendung_letter','clara_protest','tea_tin','molly_tea']) a.addClue(id)
console.log(a.combine('foreclosure','sleep_tea').result, a.factStatus('canal_water'))
b.startQuest('case_09')
for (const id of ['letters9','blotter9']) b.addClue(id)
console.log(b.combine('frame','harvest').result, kernszeneFuer(b,{schluss:'d9_falle'})?.id)
JS
```

Ergebnis `new unknown` und `new e10`.
