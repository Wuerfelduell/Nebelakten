# Konzept: Die Story auch für Text-Skipper

Stand 16.12.2026 · Auftrag Seb: „ein Konzept, wie wir Text-Skippern auch die Story übermitteln können, kurze Cutscenes, evtl. inkl. Codex-Prompts“.
Gilt zuerst für den Early-Access-Umfang (K1–K3 plus Einstieg K4). K4–K7 folgen nach demselben Muster, sobald die Nachprüfungen OD/OE durch sind.

**Kurzfassung.** Wer Texte wegklickt, sieht heute an jedem Fallende ein Schlussbild mit Titel und Stempel, bei Bossen eine Bildszene und beim Stadtwechsel eine Reiseszene. Was er nicht mitbekommt, ist das **Warum**: worum es im neuen Fall geht, wer hinter wem steckt und warum er am Ende von Kapitel 3 vor einem Thron verbrennt. Das steckt fast nur in Dialogen (60 von 6.933 Gesprächsknoten haben ein Bild). Vorschlag in fünf Bausteinen, ohne einen Satz Story zu streichen:

1. **Kernszenen**: 6–12 s kurze Cutscenes mit einem großen Untertitel an 22 Stellen (Fallauftakt, Aktwechsel, die großen Enthüllungen). **Jede Szene ist eine Bildfolge, kein Standbild** (Seb 16.12.): Schlüsselbild → vier echte Zwischenbilder → Schlüsselbild, dazu je nach Szene ein Eröffnungsbild. Technik: Zwischenszene.js plus Bildfolge wie in BossSzene.js. 23 Bildfolgen à 6 Bilder (138 Bilder) kommen über **Paket OS (K1)** und **Paket OT (K2–K4)** von Astra.
2. **Kernsatz am Fallende**: Ein fetter Satz über dem langen Schlusstext sagt, was die Entscheidung bewirkt hat.
3. **„Bisher in den Nebelakten“**: Ein Rückblick aus Bildern beim Weiterspielen und im Pausenmenü, nur aus dem, was dieser Spielstand schon gesehen hat. Dafür braucht es keine neuen Bilder.
4. **Aktenvermerke**: Die etwa 30 Enthüllungssätze in Gesprächen werden als goldener Vermerk hervorgehoben und landen im Notizbuch als Kapitelfaden.
5. **Schlagzeile groß** (optional): Wichtige Zeitungsausgaben erscheinen 2 s als Titelseite statt nur als Meldung am Rand.

Reihenfolge und Aufwand: siehe Abschnitt 6. Was das Spiel unrund machen könnte, steht ehrlich in Abschnitt 5.

---

## 1. Ist-Stand im Code

| Baustein | Wo | Was ein Skipper davon mitbekommt |
| --- | --- | --- |
| Schlussbild je Fallende | `Ui.showEnding` (`src/ui/Ui.js`), Bilder `public/sprites/ui/endings/` | **Gut.** Bild für alle 9 Fälle (33 Enden), die 4 Enden von K2, 4 von K3 sowie K6/K7. Titel („Der Stern sieht sich selbst“) und Stempel GELÖST/UNGELÖST sind sichtbar. Der eigentliche Inhalt steht im Fließtext (bis zu 900 Zeichen), den der Skipper wegklickt. |
| Kapitelkarte | `Ui.close` → `pendingChapter` | Bild der nächsten Kapitelkarte, Titel und Text. Bild und Titel kommen an, der Text nicht. |
| Zwischenszenen beim Stadtwechsel | `src/data/zwischenszenen.js`, `src/ui/Zwischenszene.js` | **Gut.** Bild, Kamerafahrt, Partikel, je Bild eine kurze Zeile mit automatischer Lesedauer. Läuft bei k1k2, k2k3, Sturz, k4k5, Thron, k6k7. Esc überspringt alles auf einmal. |
| Boss-Szenen | `src/data/bossSzenen.js`, `src/ui/BossSzene.js` | **Gut, aber ohne Inhalt.** Auftritt, Verwandlung und Niederlage sind reine Bilder ohne Text. Man sieht, dass ein Boss kommt, aber nicht, warum er kämpft. |
| Übergang K1→K2 und K2→K3 | `src/data/uebergaenge.js` | Dialogfolge mit Szenenbildern (Brief, Marlowe, Nebel, Lichter, Nachtzug). Die Bilder kommen an, die Abschiedsworte nicht. |
| Gesprächsbilder | `node.scene` in Dialogen | Nur 60 Knoten mit Bild, 43 verschiedene Bilder. In K1 vor allem in Fall 4–8, in K2 Brandt, in K3 fast keine. |
| Notizbuch, Fallakte | `src/ui/UiNotizbuch.js` | Jeder Hauptauftrag hat eine Zusammenfassung (`quest.summary`), die gut als Story-Kurzform taugt. Man muss sie aber selbst öffnen. |
| Lösen belohnend | `src/ui/LoesenFx.js` | Stempel „Spur bestätigt“ und eine Marlowe-Karte. Das belohnt, erzählt aber keine Story. |
| Fallend-Szenen (Paket KR) | – | **Nicht im Spiel.** PR #242 am 14.12. geschlossen (die drei Bilder je Fall unterschieden sich kaum, eine fremde blonde Figur saß im Bild). |
| Kapitelrückblick | `src/ui/StatistikUi.js` (`rueckblickHtml`) | Zeigt Zahlen (Zeit, Fälle, Siege) und die Liste der Entscheidungen als Titel. Kein Bild, keine Story. |
| Chronik „Die Nebelakte“ | `src/core/Chronik.js`, `src/ui/ChronikUi.js` | Zeitleiste aus Wendepunkten, Begleitern und Aufstiegen im Pausenmenü. Sie ist gut gemacht, aber nur, wer sie sucht, findet sie. Ein Rückblick auf die Story ist sie nicht. |
| Zeitung | `src/core/Newspapers.js` | Nur eine Meldung am Rand („Notizbuch → Zeitung“). Ein Skipper bekommt davon nichts mit. |
| Marlowe-Telegramm | `src/data/marloweTelegramm.js` | Rat auf Nachfrage, kein Story-Träger. |

**Technik zum Wiederverwenden.** `Zwischenszene.js` kann schon alles, was eine Kernszene braucht: Bild (`laden_N` oder `sceneUrl`), Kamerafahrt, Partikel (`regen`, `nebel`, `glut`, `licht` …), Zeilen mit Lesedauer (`zeilenDauer`, Barrierefreiheit beachtet), Weiter/Überspringen per Tastatur, Gamepad und Tippen, Flagge „gesehen“ und Testmodus. Es fehlen nur Auslöser außerhalb des Stadtwechsels.

---

## 2. Kernbeats je Kapitel und wo sie heute stecken

Legende Bild: ✓ es gibt ein Bild, das den Beat zeigt · ~ es gibt ein Bild, aber es erzählt den Beat nicht · ✗ nur Text.

### Kapitel 1 · Kettlegate

| # | Beat (muss man wissen) | Heute | Bild |
| --- | --- | --- | --- |
| 1.1 | Du bist neu im Revier, Inspektorin Marlowe gibt dir deinen ersten Fall. | Intro-Text, Marlowe-Dialog | ~ Kapitelkarte |
| 1.2 | Jeder Fall beginnt mit einem Rätsel (Laterne, Kindergrab, Chor, Stimmen, Glocke, Schatten, trockene Ertrunkene, Schlafwandler, neuer Stern). | Marlowe-Dialog, Auftrags-Zusammenfassung | ~ teils Gesprächsbilder (F4–F8), F1/F2/F7/F9 ✗ |
| 1.3 | Fall 1–5 hängen an Miriam Vey und ihrem Chor-Ritual, im Revier sitzt ein Maulwurf. | Dialoge, Schlusstexte | ✗ |
| 1.4 | Fall 9: Alles Geraubte (Lichter, Stimmen, Schatten, Kinder) floss in Starlings Stern. | Schlusstext c9 | ✓ Schlussbild + Boss-Szenen Starling |
| 1.5 | Anonyme Briefe machen dich zum Verdächtigen, Price will dich verhaften, du fliehst mit Marlowes Fahrkarte. | Schlusstext c9, Übergangsdialog | ~ Brief/Marlowe-Bild im Übergang |

### Kapitel 2 · Wexmoor

| # | Beat | Heute | Bild |
| --- | --- | --- | --- |
| 2.1 | Du kommst als Gesuchter an, dein Steckbrief hängt schon. Zunder von der Rußgesellschaft versteckt dich. | Zwischenszene, Akt 1 | ~ Ankunftsbild, Steckbrief ✗ |
| 2.2 | Jemand wusste, dass du kommst. Briefe mit „L.“, und alles führt zu Starling, der hier studiert hat. | Akt 1–2 | ✗ |
| 2.3 | Mr. Lucent, halb Licht, braucht Öl. Er hat nur gezählt, Starling ist längst weg. | Akt 3–4 | ✓ R_szene_lucent |
| 2.4 | Gebrannt hat jemand im Lichtamt, und dem Lichtamt gehört die Wache. | Akt 4 | ✗ |
| 2.5 | L. ist Ilse Brandt. Der Leuchtturm brennt mit den Namen von Fremden, und du bist der Nächste. | Akt 5 | ~ R_szene_brandt (Linse), Täfelchen ✗ |
| 2.6 | Finale am Leuchtfeuer, vier Enden. | Boss-Szene, Schlussbilder | ✓ |

### Kapitel 3 · Dunscar

| # | Beat | Heute | Bild |
| --- | --- | --- | --- |
| 3.1 | Starling ist dir entkommen. So wie du bist, kommst du nicht an ihn heran: Werde Halbgott (Sequenz 4). | Auftrags-Zusammenfassung `k3_rache` | ~ Kapitelkarte |
| 3.2 | In der Nacht deines Aufstiegs springen alle Signale auf Grün, ein Zug ohne Lok ruft deinen echten Namen. | Auftrags-Zusammenfassung `k3_starling` | ✗ (starkes Bild, das es noch nicht gibt) |
| 3.3 | Drei Spuren zeigen den versteckten Bahnsteig. | Meldung | ✗ |
| 3.4 | Kampf gegen Starling, Menschenform und Gestalt. | Boss-Szenen | ✓ |
| 3.5 | **Die große Wende:** Starling „durfte dich nicht töten“, jemand will dich als Halbgott sehen. Oben vor dem leeren Thron wiegt dich das Licht, du bist zu leicht und verbrennst. | Schlusstext Kampf (`starlingBogen.js`) | ~ Thronbild nur in der Galerie, Sturzbild ✓ |
| 3.6 | Du schlägst in Calderwick auf, EA-Karte. | Zwischenszene Sturz, EA-Karte | ✓ |

### Einstieg Kapitel 4 · Calderwick

| # | Beat | Heute | Bild |
| --- | --- | --- | --- |
| 4.1 | Stadt der Gefallenen. Zwölf sind verschwunden, gestrichen mit derselben Tinte. Die Spur führt zu Starling. | Auftrags-Zusammenfassung `k4_aufstieg`, Telegramm | ~ Kapitelkarte, Fallbuch ✗ |

**Befund:** Die *Enden* sind bebildert, die *Anfänge* und die *Wenden* nicht. Ein Skipper weiß, dass er gewonnen hat, aber nicht, wofür. Am härtesten trifft es 2.2/2.4/2.5 (wer ist L.?), 3.2 und 3.5 (warum verbrennt man, wer ist „er“?).

---

## 3. Vorschläge

### 3.1 Kernszenen (Hauptbaustein)

**Was:** Kurze Bildszenen im Stil der Reiseszenen: 1–3 Einstellungen, je Einstellung **ein Bild und eine Zeile von höchstens 14 Wörtern**, groß als Untertitel. Die Zeilen laufen nach Lesedauer selbst weiter, so dass niemand lesen *muss*. Wer hinsieht, bekommt die Story trotzdem mit.

**Wann:** an drei Arten von Stellen, jeweils nur beim ersten Mal und nur in der Hauptgeschichte:
- **Fallauftakt** (Hauptauftrag startet): Worum geht es? Text = gekürzte Auftrags-Zusammenfassung, die es schon gibt.
- **Akt- und Kapitelwechsel**: Was hat sich gedreht?
- **Enthüllung** nach einem Kampf oder Ende: Was bedeutet das?

**Technik (Claude, kein Astra-Code):**
- Neue Datei `src/data/kernszenen.js` im Format von `ZWISCHENSZENEN` (`id`, `shots(lage)`, Flagge `ks_<id>`), dazu ein Feld `ausloeser`: `{ quest: 'case_01' }` (Auftrag startet), `{ ende: ['c9_perfect', …] }` (nach `showEnding`, vor dem Epilog) oder `{ flag: 'k3_aufgestiegen' }`.
- Abspielen mit `zeigeZwischenszene` (gleiche Oberfläche, Klang, Gamepad und Online-Gast wie heute). Das Bild-Feld nimmt auch `os_*`-Szenen (in `sceneUrl` anmelden).
- **Gegen Durchklicken:** E/A geht eine *Einstellung* weiter, nicht aus der Szene. Esc/B ist in der ersten Sekunde gesperrt (der Knopf erscheint nach 1 s). Damit klickt ein Dauer-Drücker die Szene nicht ungesehen weg. Wer sie wirklich nicht will, kommt nach 1 s raus.
- **Option** in den Einstellungen → Barrierefreiheit/Spiel: „Story-Szenen: alle · nur Kapitelwechsel · aus“. Voreinstellung: alle.
- Galerie: Jede gesehene Kernszene ist unter Extras → Galerie → Zwischenszenen wieder abspielbar (`galerieMerke`).
- Koop: Splitscreen läuft wie die Reiseszenen über die volle Fläche, der Online-Gast sieht dieselbe HTML-Szene.
- Fehlt ein Bild noch (OS nicht geliefert), nimmt die Einstellung das Kapitelkarten-Bild. So kann das Gerüst vor Astra live gehen.
- EN: `src/i18n/en/kernszenen.json`, der Test prüft wie bei den Zwischenszenen jede Zeile.

**Die 22 Kernszenen** (✓ vorhandenes Bild, **OS** = neues Bild). Zeilen jeweils DE / EN. *Nachtrag Seb 16.12.: Die Bildspalte ist durch die Bildfolgen in Abschnitt 3.1b und 7 ersetzt; Auslöser und Zeilen gelten weiter.*

| id | Auslöser | Einstellungen (Bild → Zeile) |
| --- | --- | --- |
| `f1` | Auftrag case_01 | **OS os_f1_laterne** → „Der Lampenanzünder Elias Thorne ist verschwunden. Seine Laterne an der Brücke ist erloschen.“ / “Lamplighter Elias Thorne has vanished. His lantern by the bridge has gone out.” |
| `f2` | case_02 | **OS os_f2_kindergrab** → „Hester Marsh, vierzehn, ist verschwunden. Auf dem Friedhof von St. Ebba liegt ein offenes Kindergrab.“ / “Hester Marsh, fourteen, is missing. In St. Ebba's churchyard a child's grave lies open.” |
| `f3` | case_03 | ✓ E_szene_chor → „Die Spur aus der Krypta führt ins Revier. Jemand dort arbeitet für Miriam Vey.“ / “The trail from the crypt leads into the station. Someone there works for Miriam Vey.” |
| `f4` | case_04 | ✓ E_szene_turmuhr → „Die Diva des Lumen-Theaters ist verstummt. Seitdem schlägt die Turmuhr um 3:33 falsch.“ / “The Lumen Theatre's diva has lost her voice. Since then the tower clock strikes wrong at 3:33.” |
| `f5` | case_05 | ✓ J_szene_giessgrube → „Sieben Frauen aus Veys altem Chor sind fort. Nachts läutet eine Glocke, die es nicht gibt.“ / “Seven women from Vey's old choir are gone. At night a bell rings that does not exist.” |
| `f6` | case_06 | ✓ K_szene_abzuege → „Auf jeder Fotoplatte vom Ball steht ein Fremder. Die Abgelichteten werfen keinen Schatten mehr.“ / “A stranger stands on every plate from the ball. The people in them cast no shadow anymore.” |
| `f7` | case_07 | **OS os_f7_kontor** → „Ein Bankier ist in seinem verschlossenen Kontor ertrunken. Seine Kleidung ist trocken.“ / “A banker drowned in his locked counting house. His clothes are dry.” |
| `f8` | case_08 | ✓ M_szene_schlafsaal → „Die Waisenkinder von St. Brigid wandeln nachts. Ein Junge namens Benji ist verschwunden.“ / “The orphans of St. Brigid walk in their sleep. A boy called Benji is missing.” |
| `f9` | case_09 | **OS os_f9_neuer_stern** → „Über Kettlegate steht ein neuer Stern. Professor Starling ist verschwunden.“ · ✓ lese_brief → „Und im Revier gehen anonyme Briefe über dich ein.“ / “A new star hangs over Kettlegate. Professor Starling has vanished.” · “And anonymous letters about you keep arriving at the station.” |
| `k1_flucht` | nach jedem c9-Ende, vor `k1_abreise` | ✓ lese_brief → „Die Briefe haben gewirkt. Kettlegate sucht jetzt dich.“ · ✓ E_szene_marlowe → „Marlowe deckt dich ein letztes Mal. Der Nachtzug nach Wexmoor ist dein Ausweg.“ / “The letters worked. Kettlegate is hunting you now.” · “Marlowe covers for you one last time. The night train to Wexmoor is your way out.” |
| `k2_a1` | k2_akt1 | **OS os_k2_steckbrief** → „Wexmoor. Dein Steckbrief war schneller als du.“ · ✓ R_szene_ueberfahrt → „Zunder von der Rußgesellschaft versteckt dich auf ihrem Torfkahn.“ / “Wexmoor. Your wanted poster got here before you.” · “Zunder of the Soot Society hides you on her peat barge.” |
| `k2_a2` | k2_akt2 | ✓ lese_sternkarte → „Die Briefe, der Stern, der Leuchtturm: Alles führt zu Starling.“ · ✓ R_szene_lichter → „Starling hat einmal hier in Wexmoor studiert.“ / “The letters, the star, the lighthouse: everything leads to Starling.” · “Starling once studied here in Wexmoor.” |
| `k2_a3` | k2_akt3 | ✓ R_szene_lucent → „Mr. Lucent lebt in der Oberstadt. Halb Licht, halb Mensch, und er braucht Öl.“ / “Mr. Lucent lives in the upper town. Half light, half man, and he needs oil.” |
| `k2_a4` | k2_akt4 | **OS os_k2_lichtamt** → „Lucent hat nur gezählt. Gebrannt hat jemand im Lichtamt, und dem Lichtamt gehört die Wache.“ / “Lucent only counted. Someone in the Light Office did the burning, and the Light Office owns the watch.” |
| `k2_a5` | k2_akt5 | ✓ R_szene_brandt → „L. ist Ilse Brandt, die Lichtmeisterin.“ · **OS os_k2_taefelchen** → „Ihr Leuchtturm brennt mit den Namen von Fremden. Deiner ist der nächste.“ / “L. is Ilse Brandt, the Light Mistress.” · “Her lighthouse burns on the names of strangers. Yours is next.” |
| `k3_auftakt` | k3_rache | **OS os_k3_prellbock** → „Dunscar, Endstation. Starling ist dir entkommen.“ · ✓ kapitel3_karte → „So wie du bist, kommst du nicht an ihn heran. Werde ein Halbgott.“ / “Dunscar, end of the line. Starling got away.” · “As you are, you cannot reach him. Become a demigod.” |
| `k3_nacht` | k3_starling (nach Seq 4) | **OS os_k3_signale** → „In der Nacht deines Aufstiegs springen alle Signale auf Grün.“ · **OS os_k3_geisterzug** → „Ein Zug ohne Lok fährt vorbei und ruft zum ersten Mal deinen echten Namen. Starling weiß es.“ / “On the night of your ascent every signal turns green.” · “A train with no engine passes and calls your true name for the first time. Starling knows.” |
| `k3_bahnsteig` | Meldung „drei Spuren“ (Bahnsteig sichtbar) | **OS os_k3_bahnsteig** → „Drei Spuren, ein Bahnsteig, den es gestern noch nicht gab. Dort wartet Starling.“ / “Three trails, one platform that wasn't there yesterday. Starling is waiting there.” |
| `k3_thron_n` | Niederlage gegen die Gestalt | **OS os_k3_zug_himmel** → „Starling trägt dich in den Zug. Er durfte dich nicht töten, du solltest wachsen.“ · ✓ hs_szene_thron_knarrt → „Oben steht ein Thron, auf dem niemand sitzt. Jemand wollte dich als Halbgott sehen.“ · **OS os_k3_licht_wiegt** → „Das Licht wiegt dich. Du bist zu leicht, und du brennst.“ / “Starling carries you onto the train. He was not allowed to kill you; you were meant to grow.” · “Up there stands a throne no one sits on. Someone wanted to see you as a demigod.” · “The light weighs you. You are too light, and you burn.” |
| `k3_thron_s` | Sieg über die Gestalt | **OS os_k3_zug_himmel** → „Du fährst Starling nach, hinauf, durch Rauch und Wolken.“ · ✓ hs_szene_thron_knarrt → „Ein Thron, auf dem niemand sitzt. Hier wiegt man, was man geerntet hat.“ · **OS os_k3_licht_wiegt** → „Du hast nur gewonnen, nicht geerntet. Du bist zu leicht, und du brennst.“ / “You follow Starling up, through smoke and cloud.” · “A throne no one sits on. Here you weigh what you have harvested.” · “You only won; you never harvested. You are too light, and you burn.” |
| `k4_auftakt` | k4_aufstieg (nach EA-Karte) | ✓ kapitel4_karte → „Calderwick, die Stadt der Gefallenen.“ · **OS os_k4_fallbuch** → „Zwölf sind dieses Jahr verschwunden, gestrichen mit derselben Tinte. Die Spur führt zu Starling.“ / “Calderwick, the city of the fallen.” · “Twelve vanished this year, struck out in the same ink. The trail leads to Starling.” |

Danach läuft wie bisher die Zwischenszene „Sturz“. `k3_thron_*` muss **vor** ihr laufen und ihre erste Zeile darf nichts doppeln. Die Sturz-Zeile („Zu leicht für diesen Ort …“) passt als Anschluss, ich würde sie behalten.

Bilanz: 22 Szenen im EA-Umfang auf rund 20 Spielstunden, grob eine Unterbrechung pro Stunde. Die Zeilen oben bleiben. Die Bilder werden nach 3.1b zu Bildfolgen.

### 3.1b Bildfolgen statt Standbilder (Seb 16.12.: „nicht ein Bild einer Szene“)

**Aufbau jeder Kernszene:**
1. **Eröffnung** (optional, 1 Bild): ein Ortsbild, das sagt, wo wir sind. Wo es ein passendes Szenenbild schon gibt (E_szene_chor, R_szene_lucent, hs_szene_thron_knarrt, Kapitelkarten …), nehmen wir das. Kamerafahrt, 2–3 s.
2. **Bildfolge** (6 Bilder, Pflicht): das, was passiert. Bild 1 = Schlüsselbild A (Ausgangslage), Bild 2–5 = echte Zwischenstellungen in gleichmäßigen Schritten, Bild 6 = Schlüsselbild B (Ergebnis). Beispiel F1: Die Flamme flackert, wird klein, erlischt, Reif kriecht übers Glas.
3. **Halten**: Bild 6 bleibt stehen, bis die Zeile gelesen ist (Lesedauer wie heute).

**Warum 6 Bilder:** Das reicht für eine flüssige Bewegung bei 140–220 ms je Zwischenbild (die Bewegung selbst dauert 0,6–0,9 s), und Astra kann es sauber liefern. Mehr Bilder lohnen sich nur bei großen Bewegungen (Zug fährt durchs Bild): Dort gibt es 8 Bilder (`ot_k3_geisterzug`, `ot_k3_zug_himmel`). Weniger als 6 wirkt ruckelig, genau das war Sebs Kritik an den alten Boss-Szenen („abgehackt, Frame by Frame“).

**Animation:**
- Harte Bildwechsel, keine Überblendung, keine Halbtransparenz. Ablauf: Bild 1 hält 1,0–1,4 s, Bild 2–5 je 140–220 ms (Licht und Flammen langsamer, Mechanik schneller), Bild 6 hält bis zum Ende.
- **Keine Hin-und-her-Schleife**, kein A-B-A-B, kein Bild doppelt. Die Folge läuft einmal vorwärts und bleibt am Ende stehen.
- Die langsame Kamerafahrt (`zw-kamera`) läuft über die ganze Folge weiter. Alle 6 Bilder haben deshalb denselben Bildausschnitt: Hintergrund pixelgleich, nur das bewegte Element ändert sich.
- Partikel (Regen, Nebel, Glut) aus Zwischenszene.js kommen obendrauf, wie heute.
- Technik (Claude): Einstellung bekommt `folge: { bilder: ['os_f1_laterne_1', …], takt: [1200, 180, 180, 180, 180] }`. Der Abspieler tauscht das `src` des Bildes im laufenden Kamera-Element (so springt die Kamerafahrt nicht). Alle Bilder einer Folge werden vor dem Start geladen, damit beim ersten Wechsel nichts aufblitzt.

**Lehren aus KR und GJ, darum im Prompt Pflicht:**
- Jedes Zwischenbild muss sichtbar anders sein als das vorige. KR scheiterte an „unterscheiden sich kaum“. Prüfgrenze: Zwischen aufeinanderfolgenden Bildern ändern sich mindestens 1,5 % der Pixel, zwischen Bild 1 und Bild 6 mindestens 6 %. Außerhalb des bewegten Bereichs ändert sich nichts.
- Keine Ermittlerfigur, keine bekannten Gesichter. Bewegt werden Licht, Feuer, Wasser, Papier, Tinte, Signale, Züge, Staub. Das sind Dinge, die Astra zuverlässig konsistent zeichnet.
- Neue Bilder 480×270 im 1-px-Raster. Die alten K1-Szenen (240×135) erscheinen nur als Eröffnung, nie in einer Folge.

**Umfang:** 23 Bildfolgen (138 Bilder, davon 2 Folgen mit 8 Bildern = 142) plus 3 neue Eröffnungsbilder, also **145 Bilder**. Aufgeteilt in zwei parallele Pakete:
- **OS – K1** (10 Folgen, 60 Bilder): F1–F9 und die Flucht.
- **OT – K2 bis K4-Einstieg** (13 Folgen, 82 Bilder + 3 Eröffnungen = 85 Bilder).
Die genaue Liste steht in Abschnitt 7.

### 3.2 Kernsatz am Fallende

**Was:** Jedes Ende bekommt ein Feld `kurz`: ein Satz, der fett zwischen Titel und Fließtext steht und sagt, was die Entscheidung bewirkt hat. Beispiele:
- c1_half „Halb richtig“ → „Du warst zu langsam. Elias Thorne ist tot.“ / “You were too slow. Elias Thorne is dead.”
- c2_good „Hester gerettet“ → „Hester lebt, aber Vey hat ihre Spieldose.“ / “Hester lives, but Vey has her music box.”
- c9_vey „Die falsche Frau“ → „Du hast Vey beschuldigt. Der wahre Täter bleibt unbehelligt.“ / “You accused Vey. The real culprit goes untouched.”

Umfang EA: 33 Enden in K1 + 4 in K2 + 4 in K3 = 41 Sätze, DE und EN. Für `c9_vey` und alle Enden vor der Enthüllung gilt: Den Namen Starling nennen sie nicht.
Technik: `showEnding` zeigt `end.kurz` als `<p class="kurz">`, EN über das vorhandene Endungs-Wörterbuch, und ein Test prüft, dass jedes Hauptende einen Satz hat.

### 3.3 „Bisher in den Nebelakten“

**Was:** Eine Bildfolge von 3–5 Tafeln im Stil der Chronik:
1. die Kapitelkarte des laufenden Kapitels,
2. die letzten zwei bis drei erreichten Enden (Schlussbild, Titel, Kernsatz aus 3.2),
3. „Jetzt:“ mit der Zusammenfassung des aktiven Hauptauftrags (`quest.summary`).

**Wann:**
- beim Laden eines Spielstands, wenn er länger als 12 Stunden nicht gespielt wurde (Zeitstempel des Speicherplatzes), nach dem Ladebild, ein Druck auf E schließt,
- auf Wunsch im Pausenmenü → Fortschritt → „Bisher in den Nebelakten“,
- abschaltbar mit derselben Option wie 3.1.

**Spoilerschutz:** Gebaut wird nur aus Enden, die dieser Spielstand erreicht hat, und aus Aufträgen, die er schon kennt. Ein Test lädt Stände vor Fall 9 und prüft, dass „Starling“ nicht als Täter auftaucht.
**Kosten:** keine neuen Bilder, alles liegt schon vor (Schlussbilder, Kapitelkarten, Zusammenfassungen).

### 3.4 Aktenvermerke in Gesprächen

**Was:** Etwa 30 Gesprächsknoten in K1–K3, in denen eine Enthüllung fällt, bekommen `kern: 'Satz'`. Beispiele: Rooks Geständnis, „Mr. Lucent ist Starling nicht“, Brandts Brief, Starlings „Er will dich sehen. Als Halbgott, nicht vorher.“ Das Gespräch zeigt diesen Satz zusätzlich als goldenen Vermerk oben („Aktenvermerk: …“) mit dem Klang des Spurstempels. Im Notizbuch sammelt der Hauptauftrag die Vermerke unter „Was du weißt“, in Spielreihenfolge. So entsteht ein Kapitelfaden zum Nachlesen.
**Gegen Durchklicken:** Nur auf diesen Knoten werden Eingaben 350 ms lang ignoriert, damit der Vermerk nicht vom Dauerdrücken verschluckt wird.
**Auswahl der Knoten:** nach der Prüfregel unabhängig gegenprüfen lassen (frischer Thread oder Codex), damit kein falscher oder spoilernder Vermerk hineinrutscht.

### 3.5 Schlagzeile groß (optional)

Die Zeitungsausgaben zu Fallenden und Kapitelenden (Pakete AD, zeitungEcho) erscheinen 2 s als Titelseite (Rahmen `AE_zeitung.png`, Schlagzeile groß), bevor sie ins Archiv wandern. Jede Taste schließt. Kleine Ausgaben bleiben eine Meldung am Rand. Das kostet keine neuen Bilder.

---

## 4. Bewusst nicht vorgeschlagen

- **Story kürzen:** Seb-Regel, außerdem unnötig. Alles oben kommt *zum* Text hinzu.
- **Unüberspringbare Szenen:** Sie ärgern Wiederholungsspieler und Leser. Die 1-s-Sperre und „E = eine Einstellung weiter“ reichen.
- **Animierte Figuren in Kernszenen:** Die Boss-Szenen und Paket KR sind an genau diesem Punkt gescheitert (Figuren sahen nicht aus wie im Spiel). Die Bildfolgen bewegen deshalb Dinge (Licht, Feuer, Papier, Züge), keine Menschen. Bekannte Figuren erscheinen nur in vorhandenen Eröffnungsbildern (Lucent, Brandt) oder als reglose ferne Silhouette.
- **Sprachausgabe:** zu teuer, und für DE und EN doppelt.

## 5. Was das Spiel unrund machen könnte (Prüfregel)

0. **Bildfolgen sind teurer und fehleranfälliger als Standbilder.** 145 statt 14 Bilder, und eine einzige verrutschte Hintergrundzeile flackert bei jedem Wechsel. Darum prüft Claude jede Folge maschinell (Hintergrund pixelgleich, Mindestdifferenz je Bildpaar) und zeigt Seb je Szene ein Video, bevor etwas eingebaut wird. Fällt eine Folge durch, läuft die Szene mit dem Schlüsselbild B als Standbild weiter, bis die Nachlieferung da ist.

1. **Zu viele Unterbrechungen.** Redleng fand ständige Bildschirmeffekte nervig. Deshalb: jede Szene nur beim ersten Mal, 5–10 s, etwa eine pro Spielstunde, und eine Option zum Abschalten. Wenn Playtester trotzdem stöhnen, als Erstes die Fallauftakte F3–F8 auf „nur Kapitelwechsel“ stellen.
2. **Doppelt für Leser.** Der Fallauftakt erzählt in einem Satz, was Marlowe danach ausführlich sagt. Er läuft deshalb **vor** Marlowes Dialog als Aufmacher, nicht danach als Wiederholung.
3. **Skipper skippen auch Szenen.** Das lässt sich nicht ganz verhindern. Deshalb steht die Zeile groß im Bild, und auch Bild 1 allein erzählt schon etwas (Laterne aus, offenes Grab). Messen statt raten: Die Statistik zählt „Szene gesehen bis zum Ende“ und „übersprungen nach Sekunde x“, das Playtest-Paket gibt beides aus.
4. **Spoiler.** Vor der Enthüllung in Fall 9 nennt keine Szene, kein Kernsatz und kein Rückblick Starling als Täter. `f9` sagt nur „verschwunden“, so wie die vorhandene Zusammenfassung. Die Szenen in K3 zeigen keine Starling-Figur.
5. **Falsche Lösungen.** Die Fallauftakte nehmen die vorhandenen Zusammenfassungen, die auch nach einem falsch gelösten Vorgängerfall gelten (F3 nennt Vey auch nach c2_anselm, das tut der Auftrag heute schon). `k1_flucht` ist so formuliert, dass er für alle vier c9-Enden stimmt.
6. **K3-Varianten.** Sieg und Niederlage haben je eine eigene Szene. Koop-Zeilen („trägt euch beide“) kommen als Variante wie in `zwischenszenen.js` dazu (`l.koop`).
7. **Alte K1-Bilder.** E_szene_chor, -turmuhr, J_/K_/M_szene_* sind 240×135 und erscheinen doppelt vergrößert gröber als die neuen 480er-Bilder. Für den Anfang reicht das. Stört es Seb im Video, kommt ein eigenes Remaster-Paket mit Pflichtvorlage dazu, aber nicht in OS.
8. **Laufender Playtest K1–K3.** AGENTS.md sperrt Story-Änderungen in K1–K3, solange der Playtest läuft. Die Bausteine ändern keine Story und keine Werte, sie verändern aber, was Tester sehen. Darum würde ich Schritte 2–4 an der Playtest-Grenze einspielen (neue Playtest-Runde = neuer Stand), nicht mitten in eine laufende Runde.
9. **Steam-Bildregel:** Kernszenen in K3 zeigen keine Starling-Figur, darum taugen sie auch als Steam-Material. Trotzdem gilt: keine deutschen UI-Bilder auf Steam.

## 6. Reihenfolge und Aufwand

| Schritt | Was | Wer | Aufwand | Abhängig von |
| --- | --- | --- | --- | --- |
| 1 | Pakete OS (K1, 60 Bilder) und OT (K2–K4, 85 Bilder) verschicken, parallel | Seb → Astra | 2 Läufe | Seb-OK zu diesem Konzept |
| 2 | Kernszenen-Gerüst mit Bildfolgen-Abspieler (`folge`, Vorladen, harte Wechsel) + 22 Szenen mit vorhandenen Bildern und Platzhaltern, Option, Galerie, EN, Test | Claude | ca. 1 Tag | – |
| 3 | Kernsatz am Fallende (41 Sätze DE/EN) | Claude | ca. ½ Tag | – |
| 4 | „Bisher in den Nebelakten“ (Laden + Pausenmenü, Spoilertest) | Claude | ca. ½ Tag | 3 (nutzt die Kernsätze) |
| 5 | OS/OT prüfen (Pixeldifferenz je Bildpaar, Tafel + Video jeder Szene, Story also Seb zeigen), einbauen | Claude, Seb | ca. ½ Tag | 1 |
| 6 | Aktenvermerke (Auswahl ~30 Knoten, unabhängige Prüfung, Notizbuch „Was du weißt“) | Claude + Prüf-Thread | ca. 1 Tag | 2 |
| 7 | Schlagzeile groß (optional) | Claude | 1–2 h | – |
| 8 | Playtest-Messung: Skip-Zähler auswerten, Fallauftakte ggf. ausdünnen | Claude | 1 h | Playtest |
| 9 | K4–K7 nach demselben Muster (eigenes Astra-Paket) | später | – | OD/OE, nach EA |

Schritte 2–4 brauchen keine neuen Bilder und können vor Astra live gehen. Die Platzhalter (Kapitelkarte) tauschen sich beim Einbau von OS aus.

## 7. Pakete OS und OT (Astra)

Prompts im Projektordner: `codex-grok-prompts/jetzt-schicken/03_OS_kernszenen_k1.md` und `04_OT_kernszenen_k2_k4.md`. Beide warten auf Sebs OK und können dann gleichzeitig raus. Ablage `public/sprites/ui/scenes/kernszenen/<folge>_<n>.png`, kein Code. Je Folge ein GIF in die Tafel (`docs/art/os_kernszenen/<folge>.gif`, Takt wie oben), damit Seb die Bewegung ohne Spiel sieht.

**OS – Kapitel 1 (10 Folgen à 6 Bilder):**

| Folge | Eröffnung | Bild 1 → Bild 6 |
| --- | --- | --- |
| os_f1_laterne | – (Bild 1 zeigt Brücke + Gasse) | Brückenlaterne brennt flackernd → Flamme wird klein → erlischt, Reif kriecht übers Glas, die anderen Laternen brennen weiter |
| os_f2_kindergrab | – | Totengräberlaterne am Boden, Lichtkegel auf Grabsteinen → Kegel wandert über die aufgeworfene Erde → bleibt am offenen Kindergrab und dem Haarband im Gras stehen |
| os_f3_spind | ✓ E_szene_chor | Revierflur bei Nacht, Spindtür geschlossen → Tür schwingt von selbst auf → Notenblätter rutschen heraus und fächern sich auf dem Boden auf |
| os_f4_turmuhr | ✓ E_szene_turmuhr | Uhrwerk von innen, Zeiger kurz vor der Stelle → Zeiger springt, Hammer hebt sich → Hammer schlägt, drei Klangringe laufen über das Zifferblatt (ohne Ziffern) |
| os_f5_glocke | ✓ J_szene_giessgrube | leere Glockenstube, Seil hängt still → Seil spannt sich ohne Hand, Staub rieselt → Glocke schwingt aus, sieben kleine Lichtpunkte zittern im Bronzeguss |
| os_f6_fotoplatte | ✓ K_szene_abzuege | Entwicklerschale, leere Platte → Ballgäste erscheinen langsam als Abbild → zwischen ihnen taucht eine fremde dunkle Silhouette auf, die Gäste haben keinen Schatten |
| os_f7_kontor | – | verriegeltes Kontor, trockene Dielen → Wasser quillt aus den Fugen → Lache unter dem gekippten Stuhl, Gehrock trocken, Riegel innen gut sichtbar |
| os_f8_schlafsaal | ✓ M_szene_schlafsaal | leeres Bett, Decke glatt → Decke wird zurückgezogen, ein heller Faden spannt sich → Faden läuft über den Boden zur offenen Tür |
| os_f9_stern | – | Dächer von Kettlegate, Himmel leer → ein Stern flammt auf → aus Schornsteinen steigen kleine Lichter zu ihm, Sternwartenkuppel am Kraterrand |
| os_k1_flucht | ✓ lese_brief | Schreibtisch im Revier mit einem Brief → weitere anonyme Briefe rutschen unter der Tür durch und stapeln sich → zuletzt rutscht eine Fahrkarte auf den Stapel |

**OT – Kapitel 2 bis Einstieg Kapitel 4 (13 Folgen + 3 neue Eröffnungen):**

| Folge | Eröffnung | Bild 1 → Bild 6 (bzw. 8) |
| --- | --- | --- |
| ot_k2_steckbrief | ✓ R_szene_ankunft | nasse Bretterwand, alter Zettel → Wind reißt ihn weg → darunter der frische Steckbrief (Hut-und-Mantel-Silhouette, keine Schrift), Regen läuft darüber |
| ot_k2_kahn | ✓ R_szene_ueberfahrt | Torfkahn im Nebel, Luke zu → Luke hebt sich, Lampenlicht → Licht fällt auf eine Koje mit Decke: dein Versteck |
| ot_k2_sternkarte | ✓ lese_sternkarte | Karte dunkel → eine Linie glimmt auf: Stern → Leuchtturm → Wexmoor → alle drei Punkte leuchten, die Lupe fängt das Licht |
| ot_k2_oel | ✓ R_szene_lucent | Glaskugel mit schwachem Licht, Ölkanne daneben → Öl fließt in die Kugel → Kugel strahlt hell, Schatten an der Wand wird groß |
| ot_k2_lichtamt | **neu** ot_k2_lichtamt_eroeffnung (Fassade, Tor, Siegel) | Siegel über dem Tor dunkel → glimmt auf → die Laternen der beiden grauen Wachen-Silhouetten gehen nacheinander an |
| ot_k2_taefelchen | ✓ R_szene_brandt | Reihe Holztäfelchen vor der Linse → eins nach dem anderen glimmt und zerfällt zu Funken, die in die Linse ziehen → nur noch ein leeres Täfelchen ganz rechts, im Lichtkegel |
| ot_k3_prellbock | ✓ kapitel3_karte | Prellbock, unberührter Kalkstaub → Fußspuren erscheinen Schritt für Schritt (unsichtbar Gehender) → Spuren enden im Dunkel unter dem Bahnsteigdach |
| ot_k3_signale | **neu** ot_k3_signalhang_eroeffnung (Hang bei Nacht, alles dunkel) | ganzer Hang Formsignale auf Halt → Flügel springen von unten nach oben auf Fahrt → alle Lichter grün |
| ot_k3_geisterzug (8) | – | tote Gleise leer → Zug ohne Lok gleitet von rechts ins Bild → durch → hinaus nach links, Nebel wirbelt nach |
| ot_k3_bahnsteig | – | Kalkschlucht leer → Staub und Licht formen Bahnsteigkante und Laterne → Bahnsteig steht, Gleis führt steil nach oben |
| ot_k3_zug_himmel (8) | – | Zug unten im Rauch → steigt schräg durch Wolkenschichten → verschwindet im weißgoldenen Licht |
| ot_k3_mantel | ✓ hs_szene_thron_knarrt | Lichtstrahl vor den Thronstufen, darin ein leerer Mantel → Mantel glimmt an den Rändern → zerfällt zu Funken und Asche, die aufsteigen |
| ot_k4_fallbuch | ✓ kapitel4_karte | aufgeschlagenes Fallbuch, zwölf Zeilen → ein Tintenstrich zieht sich Zeile für Zeile durch → alle zwölf gestrichen, im Fenster die Lichtnarbe über Calderwick |

Die dritte neue Eröffnung ist **ot_k2_moor_eroeffnung** (Leuchtturmstrahl über dem Moor, für die zweite Zeile von `k2_a2`). R_szene_lichter läuft schon in der Reiseszene K1→K2 und käme sonst doppelt.

Szenen mit zwei Folgen: `k3_nacht` = ot_k3_signale + ot_k3_geisterzug, `k3_thron_n`/`k3_thron_s` = ot_k3_zug_himmel + Eröffnung Thron + ot_k3_mantel (Sieg und Niederlage teilen die Bilder, nur die Zeilen unterscheiden sich).
