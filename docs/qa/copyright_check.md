# Copyright- und Marken-Check gegen „Lord of the Mysteries“

Stand: 01.12.2026, Repo-Stand `main` @ 07e80227.

**Umgesetzt am 06.12.2026 (Seb):** #2 Beyonder → Pfadgänger / Pathwalker, #4 Engelskönig und König/Königin der Engel → Erzengel / Archangel, #5 mythische Gestalt → Pfadgestalt / Path Form, #9 Pathway → Path. Nur sichtbare Texte; Code-Bezeichner, IDs und Speicherfelder (`beyonder`, `pathway` …) bleiben. Noch offen (Seb entscheidet): #3 Charakteristik, #6 Gesichtsloser Vorsitz, #7 Marionette, #8 Thread Seer, #12 digest.

> Keine Rechtsberatung. Das ist eine handwerkliche Einschätzung, wie nah sichtbare Texte an LotM liegen.
> Für den Steam-Start wäre bei Unsicherheit eine kurze Prüfung durch eine Fachperson sinnvoll.

## Kurzfazit

- **Gute Nachricht:** Keine Figuren, Orte, Organisationen, Götter, Artefakte oder Zitate aus LotM gefunden.
  Gesucht wurde nach rund 300 Begriffen (EN + DE), u. a. Klein Moretti, Gehrman Sparrow, Audrey, Amon, Adam,
  Arrodes, Tingen, Backlund, Loen, Intis, Nighthawks, Tarot Club, Aurora Order, Evernight, Eternal Blazing Sun,
  Lord of Storms, Gray Fog, Sefirah Castle, 0-08, Creeping Hunger, alle 22 Pfadnamen und ihre Sequenznamen
  (Seer, Clown, Faceless, Marionettist, Spectator, Gravedigger …), Spirit Vision, Acting Method, Paper Figurine,
  Flaming Jump, Honorific Name usw. Treffer gab es nur bei Allerweltswörtern (Seherin, Totengräber, Fährmann,
  Albtraum, Apotheker …), die nicht als LotM-Begriff benutzt werden.
- **Alle 10 Pfade und alle Sequenz-, Fähigkeits- und Gestaltnamen (Seq 9–1) sind eigene Namen**
  (Laternenträger, Fadenseher, Hundertgesicht, Dochtgezeichneter, Gesichtsvermieter, Fristlauscher …).
- **Was LotM-nah bleibt, ist das Vokabular des Aufstiegssystems**, vor allem im Englischen: *Beyonder, Pathway,
  Sequence 9→0, digest, Characteristic, mythic form, King of Angels, loss of control*. Einzelne Wörter sind
  urheberrechtlich kaum schützbar, und Spielmechaniken als Idee gar nicht. Die **Kombination** ist für
  LotM-Leser aber sofort wiedererkennbar. Das Hauptrisiko ist weniger eine Klage als eine Beschwerde bei Steam
  oder ein Shitstorm („LotM-Abklatsch“), und das hängt fast nur an den englischen Begriffen und der Shop-Seite.
- **Echtes Markenrisiko:** Der Name „Lord of the Mysteries“ selbst steht im README (öffentlich auf GitHub).
  Im Shop-Text steht er nicht. Er sollte auch nie in Shop, Tags, Trailer oder Werbung auftauchen.

## Tabelle der Funde

Risiko: **hoch** = vor Steam ändern, **mittel** = empfehlenswert, **niedrig** = kann bleiben.
„Seb behält“ = laut Seb ausdrücklich gewünscht (Sequenz, Halbgott, Engel).

| # | Fundstelle | Begriff | LotM-Bezug | Risiko | Vorschlag |
|---|---|---|---|---|---|
| 1 | `README.md:6`, `docs/FEATURES.md:137` | „inspiriert von *Lord of the Mysteries*“ | Werktitel / Marke von China Literature (Qidian/Webnovel) | **hoch** (nur als Werbung/öffentlich) | Satz aus README streichen; Name nie in Shop, Tags, Trailer, Pressetext. Intern (Docs) unkritisch. |
| 2 | EN-Wörterbuch (~690 Einträge), DE-Texte in 66 Dateien unter `src/`, `docs/steam/features.md`, `GLOSSAR.md:19/49/102` | **Beyonder** (auch „Pfad-Beyonder“, „Gegner-Beyonder“, „Beyonder-Rest“) | Kernbegriff der offiziellen LotM-Übersetzung für 非凡者; für Fans das Erkennungswort Nr. 1. (Nebenbei: auch ein Marvel-Figurenname.) | **mittel–hoch** | DE: *Pfadgänger* oder *Erwachte(r)*; EN: *Pathbound* / *Awakened*. Mit Skript ersetzbar (Wörterbuch + Daten), Code-Bezeichner (`seq1Beyonder.js` usw.) können intern bleiben. |
| 3 | `src/data/seq1Beyonder.js:96`, `src/i18n/en/seq1_beyonder.json` (7×), `src/world/assets.js:1257`, `docs/steam/features.md:75` | **Charakteristik / Characteristic** (Seq-1-Beute für Seq 0) | „Beyonder Characteristic“, das nach dem Tod zurückbleibt, ist ein sehr spezifischer LotM-Begriff samt gleicher Funktion | **mittel** | Ihr habt schon das eigene Wort *Rest / remnant* (Beyonder-Rest). Also *Rest Seq 1* bzw. *Pfadkern / path core*. |
| 4 | `src/data/erfolge.js:24`, `src/data/zeitungEcho.js:293–310`, `src/i18n/en/ui.json:584` | **Engelskönig / King of Angels** (Seq 1) | In LotM fester Titel für bestimmte Seq-1-Engel | **mittel** | *Erzengel / Archangel* (behält „Engel“, ist allgemeiner Sprachgebrauch). |
| 5 | Glossar, ~120 EN-Stellen, `docs/steam/shop_de.md:31/56`, `shop_en.md:31/56` | **mythische Gestalt / mythic form** (ab Seq 4) | LotM: „Mythical Creature Form“, ebenfalls ab Seq 4 | **mittel** (vor allem im Shop-Text) | *Pfadgestalt / path form* oder *wahre Gestalt / true form*. Die Einzelnamen (Luminous Form, Hundred Faces …) sind eigen. Shop-EN schreibt noch „mythical form“ statt Glossar-„mythic form“. |
| 6 | `src/data/seqHoch.js:254`, `src/i18n/en/sequenzen_hoch.json:146–147`, `pfadviertel.json`, `feinschliff_en.json:22`, `kapitel45_ausbau.json:34`, `src/core/I18n.js:138` | **Gesichtsloser (Vorsitz) / Faceless (One/Chair)** | „Faceless“ ist Seq 6 im Seer-/Fool-Pfad; zusammen mit dem Masken-Pfad (Hundertgesicht) erinnert das an LotM | **mittel** | DE: *Der Maskenlose Vorsitz*; EN: *the Unmasked Chair* / *Blank-Faced Chair*. Adjektiv „gesichtslos“ im Fluch-Namen kann bleiben. |
| 7 | `src/data/packs/sequenzen/faehigkeiten2.json:401/410`, `src/i18n/en/welt_gimmicks.json:2` | Welt-Fähigkeit **Marionette** (Faden-Pfad Seq 3: Gegner auffädeln und auf Nachbarn loslassen) | Fool-Pfad Seq 5 „Marionettist“ steuert Gegner über Fäden; der Faden-Pfad ist insgesamt fool-nah | **niedrig–mittel** | *Fadenspiel / Puppet Thread* oder *Aufgefädelt / Strung Up*. |
| 8 | `src/i18n/en/pfade.json:280`, `beyonder_rest.json:49/51` | **Fadenseher → EN „Thread Seer“** (Seq 8) | „Seer“ ist Seq 9 des Fool-Pfads; mit Fäden + Vorahnung naheliegende Assoziation | **niedrig** | EN *Thread Reader* oder *Threadsighted*. DE kann bleiben. |
| 9 | EN-Wörterbuch (~440×), `docs/steam/*`, GLOSSAR | **Pathway** (EN) | LotM-Übersetzung nutzt genau „Pathway“ in Verbindung mit „Sequence“ | **niedrig–mittel** | EN überall *Path* (Shop-Text macht das schon: „occult paths“). DE „Pfad“ ist unproblematisch. |
| 10 | überall, inkl. Shop-Text | **Sequenz 9 → 0 / Sequence** | LotM-Kernsystem | **mittel**, *Seb behält* | Bleibt laut Seb. Absichern, indem man die anderen LotM-Wörter drumherum (2–5, 9) austauscht, dann wirkt es weniger wie eine Kopie. |
| 11 | `src/data/erfolge.js:24`, `aufstieg.js:117`, Shop-Text | **Halbgott (Seq 4) / Heiliger (Seq 3) / Engel (Seq 2) / Gott (Seq 0)** | Gleiche Zuordnung wie in LotM | **niedrig**, *Seb behält* | Allgemeine Wörter, bleiben. Nur Engelskönig (#4) tauschen. |
| 12 | Shop-Texte, Lexikon, Ladetexte | **verdauen / digest** durch pfadgerechtes Handeln | LotM „digesting the potion“ via „acting method“ | **niedrig–mittel** | Mechanik darf bleiben. Wort „verdauen“ ist im DE unauffällig; im EN wäre *attune* / *settle the potion* neutraler. Das LotM-Wort „acting method“ selbst kommt nicht vor. |
| 13 | ~70 Stellen DE, ~20 EN | **Kontrollverlust / loss of control** | LotM „losing control“ | **niedrig** | Allgemeines Wort, kann bleiben. |
| 14 | `src/data/packs/sequenzen/*`, Shop | **Formel, Zutaten, Trank brauen** | „Potion formula“ | **niedrig** | Allgemein, bleibt. |
| 15 | GLOSSAR.md:93 | **Geistsicht / Spirit Sight** | LotM „Spirit Vision“ | **niedrig** | Wurde schon bewusst anders gewählt (Glossar verbietet „Spirit Vision“). Bleibt. |
| 16 | `nachbarpfade.js`, Pfadwechsel ab Seq 4 | **Nachbarpfade** | LotM „neighboring pathways“ | **niedrig** | Idee, kein geschützter Ausdruck; eigener Name reicht. |
| 17 | Zirkel/geheime Treffen mit Auktion, Rituale beim Aufstieg, Sequenz 0 mit Thron | Systemideen | Beyonder-Versammlungen, Aufstiegsrituale, „True God“ | **niedrig** | Eigene Umsetzung und eigene Namen; nichts zu tun. |
| 18 | `public/sprites/ui/endings/c6_seer.png`, `manifest-pfadbeyonder.json`, Dateinamen `*beyonder*` | Dateinamen | nur intern | **niedrig** | Spieler sehen sie nicht; nur bei Lust mit umbenennen. |

## Empfohlene Reihenfolge (falls Seb umbenennen will)

1. **Vor Steam, klein:** README-Satz (#1) raus, Engelskönig → Erzengel (#4), Charakteristik → Rest/Pfadkern (#3), Gesichtsloser Vorsitz (#6).
2. **Größter Hebel:** *Beyonder* ersetzen (#2), am besten per Skript über Daten + EN-Wörterbuch, danach `npm test` (Übersetzungsprüfung).
3. **Shop-Seite glätten:** „mythic form“ → eigener Begriff (#5), „Pathway“ → „Path“ (#9), evtl. „digest“ (#12). Die Shop-Seite ist die Stelle, an der LotM-Fans am ehesten hinschauen.
4. Sequenz, Halbgott, Engel, Heiliger, Gott, Formel, Kontrollverlust bleiben wie gewünscht.

## Wie gesucht wurde

- Bereiche: `src/` (Code, `data/`, `data/packs/`, `i18n/` DE+EN), `README.md`, `index.html`, `docs/` (inkl. Steam-Texte, Art-Prompts, Story), `public/` (Dateinamen + JSON), `tools/`, `tests/`.
- Begriffsliste: LotM-Titel, Autor/Verlag, ~60 Figuren, ~30 Orte, ~20 Organisationen/Kirchen, Götter und Titel, alle Pfade mit Sequenz 9–0 (EN), gängige deutsche Fan-Übersetzungen, bekannte Fähigkeiten, versiegelte Artefakte, System-Begriffe.
- Jeder Treffer wurde im Kontext angeschaut; reine Zufallstreffer (z. B. „Klein“ als deutsches Wort, „Saint“ in „St. Ebba“, Hash-Teile wie „0-08“) sind nicht aufgeführt.
