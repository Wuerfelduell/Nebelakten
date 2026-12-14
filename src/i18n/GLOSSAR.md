# Glossar Deutsch → Englisch

Damit alle Übersetzungen (src/i18n/en/*.json) dieselben Begriffe nutzen.

| Deutsch | Englisch |
|---|---|
| Revier / Polizeirevier | precinct / police station |
| Inspektorin Marlowe | Inspector Marlowe |
| Ansehen | reputation |
| Nerven | nerves |
| Leben | health |
| Unruhe | unrest |
| Konzentration | focus |
| Geistsicht | Spirit Sight |
| Pfad | path |
| Sequenz | sequence |
| Verdauung / verdaut | digestion / digested |
| Welt-Fähigkeit | world ability |
| Pfadgänger (früher „Beyonder“) | Pathwalker |
| Halbgott / Engel / Erzengel | demigod / angel / Archangel |
| Zirkel / geheimes Treffen | circle / secret meeting |
| Schilling | shilling(s), kurz sh. |
| Pfund (Gewicht) | lb |
| Auftrag / Fall | task / case |
| Kopfgeld | bounty |
| Schlussfolgerung / Information / Quelle | conclusion / information / source |
| Vermutung / sehr wahrscheinlich | assumption / very likely |
| Altmarkt | Old Market |
| Nachtmarkt | Night Market |
| Kanalhafen | Canal Harbour |
| Nordtor | North Gate |
| Ertrunkener Mond | Drowned Moon |
| Sternwarte | observatory |
| Gießerei Brannock | Brannock foundry |
| Krähenbrücke | Crow Bridge |
| Rostkapelle | Rust Chapel |
| Stille Waage / Kreidezirkel / Rußgesellschaft | Silent Scale / Chalk Circle / Soot Society |
| Lichtlose / Salzbrüder | the Lightless / Salt Brothers |
| Wexmoor, Kettlegate, Dunscar, Ashgrove … | bleiben |

Eigennamen von Personen bleiben unverändert; Titel werden übersetzt (Pater → Father, Meisterin → Master, Küster → Sexton).

## Pfade und Kampf (ergänzt)

| Deutsch | Englisch |
|---|---|
| Pfad der Laterne / des Fadens / der Maske / des Echos / des Kessels / des Eisens / des Schlüssels | Path of the Lantern / Thread / Mask / Echo / Cauldron / Iron / Key |
| Laterne, Faden, Maske, Echo, Kessel, Eisen, Schlüssel | Lantern, Thread, Mask, Echo, Cauldron, Iron, Key |
| Pfadgänger (früher „Beyonder“) | Pathwalker |
| Grauspäher | Grey Scouts |
| Fahndung | manhunt (Anzeige: Wanted) |
| Verdauung / verdauen | digestion / digest |
| Schwachstelle | weak spot |
| Ausweichfenster | dodge window |
| Höchstkonzentration | max focus |
| Tragkraft | carrying capacity |
| Durchbruch | breakthrough |
| Geisteressenz | spirit essence |
| Sternglas | star glass |

## Kapitel 2 Wexmoor

| Deutsch | Englisch |
|---|---|
| Zunder (Juna Fenn) | Tinder |
| Lichtamt / Lichtmeisterin | Lamp Office / Lightmistress |
| Grauspäher | Grey Scouts |
| Vergessmoor | Forgetting Moor |
| Torfstich / Torfkahn / Torfwand | peat cutting / peat barge / peat wall |
| Salzmarkt / Bojenhafen / Oberstadt / Pfahldorf | Salt Market / Buoy Harbour / Upper Town / stilt village (Old Stilt Village) |
| Güterbahnhof / Schleusenviertel | freight yard / Lock Quarter |
| Versunkene Altstadt / Salzwatt | Sunken Old Town / salt flats |
| Zur Ertrunkenen Glocke | The Drowned Bell |
| Akademie der Sternkunde | Academy of Astronomy |
| Glockenmutter / Namenlose | Bell Mother / Nameless One |
| Einzelgänger | Loner |
| Sammelfahrt / Nachtrecht | collection trip / night law |

## Kapitel 3 Dunscar
- Pfiff (Ansel „Pfiff“ Cedrow) → Whistle (Ansel “Whistle” Cedrow); Pfiffs Kessel → Whistle's Kettle
- Kalkbahn → Lime Railway; Bruchstrecke → quarry line; Klopfbruch → Knock Quarry; Arbeiterbogen → Workers' Arch; Schwellenring → Sleeper Ring
- Fahrmeister → Trainmaster; Schichtwalze/Walze → shift cylinder/cylinder; Schallschleuse → sound lock; Rundruf → broadcast call
- Schwellenhund → Sleeper Hound; Vorhauer → Fore-Hewer; Vielrufer → Many-Caller
- Hunger (unter den Städten) → the Hunger; Der Alte unter dem Fels → The Old One Under the Rock
- Kalkblatt → Lime Sheet; Namenstäfelchen → name tablet; Riedwacht → Reedwatch

## Einheitliche Schreibweisen (Prüfung 29.11.)

Mit `node tools/i18n-glaetten.mjs` werden die Wörterbücher danach vereinheitlicht (mehrfach ausführbar). Wörterbücher, die ein Skript aus den Daten erzeugt (erfolge, nebenaufgaben, rivale, heimkehr, pfadviertel_leben …), meldet das Werkzeug nur: dort im Daten-Quelltext korrigieren und neu erzeugen.

| Deutsch | Englisch | Hinweis |
|---|---|---|
| Geistsicht | Spirit Sight | immer groß, nie „Spirit Vision“ |
| Pfadgestalt (früher „mythische Gestalt“) | Path Form | groß geschrieben, nie „mythic form“ oder „true form“ |
| Artefakt | artefact | britisch wie harbour, colour, favourite |
| Nerven (Vorrat) | nerves | „+40 nerves“, „costs nerves“; nur zusammengesetzt „nerve recovery“, „nerve cost“ |
| Pfadhandlung | Path action | |
| Pfad (Spielbegriff) | path | nie „pathway“ (Seb 06.12.2026) |
| Unruhe | unrest | nie „restlessness“ |
| Schilling, Sch. | shillings, sh. | |
| Konzentration, K | focus, F | |
| Rest (eines Pfadgängers) | remnant | |
| Kernzutat | core ingredient | |
| Schwellen-/Grenzwächter | Threshold Warden / Boundary Warden | |
| Mutter / Schwester / Meister / Küster / Pförtnerin | Mother / Sister / Master / Sexton / Gatekeeper | Titel vor Namen werden übersetzt |
| Gestalt-Namen | Luminous Form, Seam Weave, Hundred Faces, Hollow Toll, Seething Body, Rivet Colossus, Doorkeeper, Weight Bearer, Peat Body, Pendulum Form | Laterne … Uhr |

Typografie macht `src/core/typografieEn.js` beim Anzeigen für jeden englischen Text: „15 %“ → „15%“, gerade "…" → “…”, ’ als Apostroph → '. Deutsche Texte bleiben unberührt.

## Sekten, eigenes Haus, Nebelseite, Fasserin-Aufträge
- Aschenbund / Flutkinder / Stummer Chor → the Ash League / the Flood Children / the Mute Choir; Kultplatz → cult site; Spur (Sektenauftrag) → lead
- Maklerin → estate agent; Mitbringsel → small gift; Hauslager → house storage
- Nebelseite → Fog Side; Übergang → crossing; diesseits → on this side; stilles Wesen → silent being
- Fasserin → the setter; Fassung → setting; Fasserlohn → setting fee; Beutestück → trophy; Gastgeber → host; Auftrag → commission
- Spitznamen „Klammer“, „Frost“ bleiben deutsch (Glossar oben: Pfiff → Whistle, Zunder → Tinder)

## Kontext (seit 12.12.)

Ein schlichter deutscher Schlüssel hat über alle Wörterbuch-Dateien genau EINE Übersetzung (tests/i18n_kontext.test.js). Heißt ein Wort je nach Szene anders, steht es als „@<szene> Text“ (src/i18n/kontext.js). Szene = data-tr eines Vorfahren: Ui.open setzt die Fensterart (abspann, chiffre, notebook, combat …), dazu galerie, prompt (Hinweiszeile „E …“), rivale. Phaser-Texte: `.trKontext`.

| Deutsch | schlicht | in Szene |
|---|---|---|
| Ansehen | reputation | prompt: Look · galerie: View |
| Zu zweit | Two of them (Gegnerangriff) | abspann: Together |
| Geheim | Secret (Erfolge) | chiffre: Coded |
| Ziel | Goal | rivale: Agenda |
| Kontrollverlust / Ein Traum | Loss of control / A dream | galerie: Loss of Control / A Dream |
| Fallbuch | Book of the Fallen | |
| Kalkberge | Lime Hills | |
