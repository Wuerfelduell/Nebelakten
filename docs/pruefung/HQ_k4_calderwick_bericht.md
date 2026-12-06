# HQ_k4_calderwick · Kapitel 4

**6/10 auf main.** Die Spur von Veras Fallbuch bis zur Frachtbahn ist spielbar. Die schwerste Sackgasse entsteht durch eine plausible Reihenfolge: Wer zuerst Idas Nebenakte löst und erst danach Bürgen sucht, kann den zweiten Aufstieg verlieren. Alle vier Koop-Botläufe erreichen K7. Ihr Erfolg sagt wenig über diese Reihenfolge oder das tatsächliche Brauen der Tränke aus.

Geprüfter Stand `c6432d99` vom 05.12.2026. Der Verlauf seit dem 03.12. enthält insbesondere die neuen Passanten und Viertelgrafiken (`012d7df`), Porträts (`e744359`) und Bossphasen (`3dda0e0`). Bei den Grafiken zählt die letzte wirksame Zuordnung im Ladecode. Der Abgleich bis `8470ab10` (lokaler Fehlerbericht) ergab keine Änderung an den untersuchten K4-Regeln. Die ältere private Historie war nicht Teil der Prüfung.

## BLOCKER

### Die Nebenakte kann den zweiten Zug dauerhaft sperren

**Fundstelle.** `src/data/nebenakteCw.js:69`, `src/data/nebenakteCw.js:94`, `src/data/zweiterAufstieg.js:148`, `src/data/zweiterAufstieg.js:275`.

**Beleg.** Alle vier Enden von „Die Stadt ohne Unterschrift“ setzen `cwa_akte_fertig`. Die Umstellung des Nebenquest-Pakets schreibt dieselbe Marke in die Ausblendebedingungen der neun Bürgen. Beim späteren Aufbau entfernte der Code nur `kapitel4_done`. Vor dem Fix hatten sämtliche 17 Platzierungen der neun Bürgen die neue Sperre, einschließlich der Nachtstandorte. Wer die Akte mit null bis vier Unterschriften abschließt, findet danach niemanden mehr für die fehlenden Unterschriften. Der Schaffner verlangt fünf. Auch ein bereits angenommener Seilbahnauftrag verliert so seinen Ansprechpartner Silas.

**Vorschlag und Umsetzung.** Bei diesen neun Personen beide Abschlussmarken aus der Ausblendebedingung entfernen. Die Schichten und die individuellen Voraussetzungen fürs Unterschreiben bleiben wirksam. Der Regressionstest schließt die Nebenakte ab, setzt das Kapitelende und sucht für jede Person mindestens einen tatsächlich sichtbaren Standort. `tests/zweiter_aufstieg.test.js:34`.

**Im PR behoben: ja.**

### Zwei Aufträge vom Gleisfuß bleiben mit allen Häkchen offen

**Fundstelle.** `src/data/heimkehr.js:423`, `:428`, `:433`, `:440`, `src/core/Heimkehr.js:31`, `src/core/GameState.js:523`, `:661`, `:686`.

**Beleg.** Der Fahrplan am Gleisfuß startet „Heimkehr“ und „Alte Feinde“. Zum Nachstellen den Fahrplaneffekt anwenden, für jede Stadt sämtliche Nachhallmarken beziehungsweise den Sieg über den Racheboss eintragen und `questSteps` sowie `quests[id]` lesen. Beide Aufträge haben drei von drei erfüllten Schritten, beide stehen auf `active`. Die Nachhallorte und die Siege liefern die Marken. Kein Abschlusseffekt im gebauten Inhalt nennt eine der beiden Quest-IDs. Auch die globale Suche nach den IDs und `HK_QUEST` ergibt keinen programmgesteuerten Abschluss. Das Journal berechnet die Häkchen unabhängig vom Queststatus. Der Kapitelweg läuft weiter.

**Vorschlag.** Nach dem letzten Nachhall beziehungsweise dem dritten Racheboss den betreffenden aktiven Auftrag abschließen. Beim Lesen des Fahrplans sowie beim Laden bereits erfüllte Altstände berücksichtigen und den Lohn nur einmal auslösen.

**Im PR behoben: nein.**

## STARK

### Die Abfahrt quittiert vier offene Kopfgelder

**Fundstelle.** `src/data/calderwickStory.js:195`, `src/data/calderwickStory.js:311`, `src/data/calderwickStory.js:327`, `src/core/GameState.js:661`.

**Beleg.** Die vier Auszahlungen setzen je eine Marke `*_bezahlt`. Selbst nach der vierten meldet Pritch keinen Questabschluss. Dafür führt die Linie nach Briarholt immer `complete_quests: ['k4_aufstieg', 'k4s_kasse']` aus. Auch wer Pritch nie gesprochen hat, erhält den Status „erledigt“, die Ehre und den allgemeinen Nebenauftragslohn. Im selben Stand können alle vier Journalschritte offen sein.

**Vorschlag.** Die Kasse beim Einlösen des letzten offenen Zettels abschließen, unabhängig von dessen ID. Den Auftrag beim Stadtwechsel weiterführen. Für ältere Stände mit bereits vergebenem Abschlusslohn eine doppelte Auszahlung ausschließen.

**Im PR behoben: nein.**

### Im geteilten Bild überschreibt der zweite Eintritt den Rückweg des ersten Spielers

**Fundstelle.** `src/world/WorldSceneAktion.js:109`, `src/world/WorldSceneAktion.js:266`, `src/world/WorldSceneAktion.js:281`, `src/core/Split.js:101`, `src/core/Party.js:23`.

**Beleg.** Spieler 1 reist vom Gleisfuß ins Eisenviertel. Spieler 2 bleibt draußen, geht zum Quittungsmarkt und reist von dort in sein Viertel. Jeder Eintritt von außerhalb löscht alle Marken mit Präfix `o3_rueck:` und schreibt die aktuelle Karte. Beide Ausgänge lesen dieselbe gemeinsame Marke. Spieler 1 landet dadurch am Quittungsmarkt. Kartenposition und Gepäck sind persönlich, das Set `flags` ist gemeinsam.

**Vorschlag.** Die Herkunftskarte je Spieler merken, mit dem Split-Spielstand speichern und für bestehende Stände die bisherige Marke als Rückfallwert verwenden. Mit unterschiedlichen Ausgangskarten und beiden Austrittsreihenfolgen prüfen.

**Im PR behoben: nein.**

### Klammer bindet Idas Aussage, bevor Ida sie gemacht hat

**Fundstelle.** `src/data/calderwickStory.js:177`, `src/data/calderwickStory.js:180`, `src/data/calderwickStory.js:219`, `src/data/calderwickStory.js:291`.

**Beleg.** Fallbuch und Ruths Seite beschaffen, Idas Kiste öffnen, direkt zu Klammer gehen. Die Wahl ist verfügbar und Klammer bindet ausdrücklich „Idas Aussage über die Kisten und das Gleis“. Die Aussage in der Küche hat einen eigenen Gesprächsknoten mit `k4s_ida_aussage`. Der Bau der Akte verlangt nur `k4s_ida` vom Öffnen der Kiste. Für die Aussagemarke fand sich im Spielcode kein Leser.

**Vorschlag.** Entscheiden, ob das Gespräch zum Beweisschritt gehört. Dann den Wegweiser ergänzen und sicherstellen, dass auch eine inzwischen hinter Glas stehende Ida aussagen kann. Andernfalls den gebundenen Beleg als Fund an der Kiste bezeichnen.

**Im PR behoben: nein.**

### Calderwick meldet Idas Rückkehr während ihrer zweiten Gefangenschaft

**Fundstelle.** `src/data/calderwickAkte.js:88`, `src/data/calderwickAkte.js:105`, `src/data/einwohnerGeplauder.js:146`, `src/data/einwohnerGeplauder.js:242`, `src/data/calderwickStory.js:326`, `src/data/zwischenszenen.js:146`.

**Beleg.** Nach der Befreiung aus der Kiste Noel auf „Wo ist Ida?“ ansprechen. Nun gelten gleichzeitig `k4s_ida` und `cwa_ida_fort`. Ida fehlt in der Küche, doch Passanten konnten „Ida ist wieder in der Küche“ und „Ida ist zurück“ sagen. Bei der Abreise behauptet der Lesetext außerdem „Ida und Noel winken nicht, sie kochen“. In der unmittelbar folgenden Zwischenszene bittet Noel ausdrücklich um die Suche nach ihr.

**Vorschlag.** Das Gerede nur zulassen, wenn Ida tatsächlich zurück ist. Für den Lesetext eine vom Aufenthaltsort unabhängige Formulierung oder eine Textvariante vorsehen.

**Im PR behoben: ja** für die beiden Gerüchte (bestehende Ausblendemarke, keine Textänderung). **Im PR behoben: nein** für die Erzählpassage im Zug.

### Zwei Steckbriefe und die tatsächlichen Kampfpfade stimmen nicht überein

**Fundstelle.** `src/data/calderwickStory.js:81`, `src/data/calderwickStory.js:87`, `src/data/calderwickStory.js:93`, `src/data/gegnerBeyonder.js:51`, `src/data/gegnerBeyonder.js:54`, `src/data/gegnerBeyonder.js:132`.

**Beleg.** Aschmann ist als Kessel definiert und taucht seine Opfer in Sud. Im fertigen Kampf erhält er Eisen-Fertigkeiten und den Eisen-Formeldrop. Hollin ist bei Pritch Eisen und wird im Kampf zur Waage. Vell und Dorn behalten dagegen Echo und Maske.

**Vorschlag.** Je Person den kanonischen Pfad festlegen und daraus Fähigkeiten und Formelbeute ableiten. Die Wahl verändert Kampf und Beute.

**Im PR behoben: nein.**

## KLEIN

### Wiederverwendete und prozedurale Grafik

| Bereich | Schlüssel und wirksame Fundstelle | Beleg / Vorschlag |
|---|---|---|
| Getönte Gläubige | Zweite Figur je Pool in `src/data/pfadviertelLeben.js:85`, `:117`, `:149`, `:181`, `:213`, `:245`, `:277`, `:309`, `:341`, `:373` | Laterne `npc_kgl_e_laternenanzuender`, Faden `npc_ez_spinnerin`, Maske `npc_ez_maskenwirt`, Echo `npc_ez_glockenfischer`, Kessel `npc_k3e_wagenputzer_schicht`, Eisen `npc_rost_schlaeger`, Schlüssel `npc_k3e_aufseher_a`, Waage `npc_fa2_bieter_witwe`, Moor `npc_wxn_torfgraeber`, Uhr `npc_uhrmacherin`. Neben dem neuen pfadeigenen Blatt kann das ältere Blatt mit `pfadStich()` erscheinen. `src/world/DunscarPassanten.js:259`. |
| Landstraße | `reise_landstrasse` / `g_katakomben` in `src/data/packs/k4_orte/maps.json:5945`, `tests/calderwick_grafik.test.js:46` und `src/world/assets.js:109` | Die zusammengesetzte Karte nutzt das Katakombenblatt. Die eigentlichen Stadtterrassen verwenden Calderwick-Themen. |
| Frühere Tilesets in vier Pfadvierteln | `o3_echo → ds_schlucht`, `o3_schluessel → g_katakomben`, `o3_sq_waage → ds_bahn`, `o3_sq_uhr → ds_bruch`. `src/data/seqHoch.js:255`, `:258`, `:259`, `:262`, `:366` | Im fertigen Kartenobjekt bleiben diese Boden- und Wandblätter erhalten. Darüber liegen die Calderwicker Dekoration und pfadfarbige Lichter. Die Kampfkulissen lösen auf eigene `bg_o3_<pfad>` auf. `src/data/calderwickKulisse.js:86`, `src/world/assets.js:3878`. |
| Sechs Innenraum-Kampfkulissen aus dem Atlas | `cw_gepaeckhalle → bg_ka_lampenlager_am_viadukt`, `cw_buchbinderei → bg_ka_zentraler_setzersaal`, `cw_pfandhaus → bg_ka_uhrenhof_der_pfandleihe`, `cw_sortierhalle → bg_ka_gewoelbe_der_flusspost`, `cw_kueche → bg_ka_schleusenwaerterkueche`, `cw_archivsaal → bg_ka_kartensaal_unter_glas`. `src/world/assets.js:3866`. | Auflösung über den Atlasnamen, ohne Farbstich. |
| Elitefarbe in den zehn Vierteln | `o3_<pfad>_herd1` bis `herd6`, zugeordnet über `herdSheet` in `src/data/pfadviertel.js:80`. | Der Renderer legt `0xff9080` über alle 60 Monster200-Blätter. Im Abgleich von 242 lokalen Begegnungen hatte jede ein Blatt. Bei keinem dieser 60 Herde war das Blatt im fertigen Inhalt zugleich das Kampfblatt eines K1–K3-Gegners. `src/world/CombatSceneBuehne.js:240`, `:260`. |
| Passanten bei fehlender Textur | `dsp_passant_${i}`, `src/world/DunscarPassanten.js:270`, `src/world/textures.js:450` | Der Zeichner erzeugt aus der Palette ein Laufblatt, wenn die Rollenblätter nicht geladen sind. Für sämtliche auf Calderwick-Karten platzierten benannten NPCs existiert eine Zuordnung in `CHARACTER_SHEETS`. |

**Vorschlag.** Für weitere eigene Laufblätter zuerst die regelmäßig auftauchenden Gläubigen berücksichtigen. **Im PR behoben: nein.**

## Sequenz 4 auf allen zehn Pfaden

**Regulärer Einstieg.** Vor der neuen Starling-Suche prüft `requires_alle_seq: 4` beide aktiven Spieler. Erst dann kommen die Hinweise und der Bahnsteig. Der Sonderfall für Stände, die Starling bereits gesehen haben, steht direkt daneben. Ein regulärer neuer Durchlauf kann K4 mit Sequenz 4 beenden und Sequenz 3 erst in Briarholt erreichen. K4 zu beenden, bevor man Sequenz 4 überhaupt erreichen konnte, ergibt sich aus dem regulären K3-Weg nicht. Der K4-Zug selbst prüft nur Wetherbys Niederlage. `src/core/GameState.js:595`, `src/data/aufstieg.js:134`, `src/data/calderwickStory.js:324`.

**Formel und Trankzutaten.** Für jede vorhandene Spielerpfad-ID auf Sequenz 5 würfelt die Elitebeute die nächste eigene Formel, außerhalb der besonderen Dunscar-Tabelle mit 0,5 %. Der Code berücksichtigt auch Spieler 2. Dunscars geheimer Kalkofen führt zusätzlich alle zehn Formeln. Die beiden Calderwicker Zirkel verteilen die Kernzutaten. Der gemeinsame Fundtopf entsteht aus den Rezepten aller zehn Pfade und enthält auch die fremde Kernzutat des Nachbarpfads. Die fertigen Rezepte wurden einzeln gegen Händler, Treffen und Beute geprüft. `src/core/PfadHandel.js:181`, `src/data/pfadHandel.js:18`, `src/data/dunscarZirkel.js:405`, `src/data/calderwickZirkel.js:238`, `src/data/calderwickBeute.js:21`.

| Pfad | Nachweis für das Ritual, besonders für einen zu schwachen Altstand |
|---|---|
| Laterne | Lampenöl, sechs Laternen und Sonnenaufgang im Monstergebiet. Die Weltprüfung verarbeitet die Eingaben des ausführenden Spielers. `src/core/Seq4.js:447`, `src/world/HalbgottRitual.js:70`, `:100`. |
| Faden | Fünf unterschiedliche Gegner auf fünf unterschiedlichen Karten. Schon vor Zutritt zum eigenen Viertel kommen außer Gefahrengebieten auch die bewachten Verstecke auf verschiedenen Terrassen infrage. Schlaf löst das Traumgeflecht aus. `src/core/Seq4.js:472`, `:494`, `src/data/calderwickErkunden.js:51`. |
| Maske | Zivilistengestalt, Beyonder verschonen, Wächter. Die Zielprüfung akzeptiert im fertigen Inhalt alle vier Pritch-Ziele sowie Pell, Kade, Edding und Saar. `src/core/Seq4.js:329`, `:536`, `src/data/calderwickStory.js:80`. |
| Echo | Drei Siege ohne Tonsignale, danach der Wächter. Die Calderwicker Gebietsgegner sind wiederholt bekämpfbar. `src/core/Seq4.js:330`, `:388`, `:566`. |
| Kessel | Fünf Essenzen, Gefäße und Flaschenschaden. Für den Knallsud wird Sternglas gebraucht. Ein lokaler Kaufweg für leere Gefäße ließ sich in Calderwick nicht belegen. Dunscars Händler und Schichtbund decken den Bedarf auf dem erreichbaren Ausweichweg. `src/core/Seq4.js:582`, `:623`, `src/data/packs/seq4_dr/kessel_rezepte.json:26`, `src/data/ritual4Vorrat.js:36`. |
| Eisen | Fünf Artefakte, doppelte Traglast, drei Slots leer. Artefakte liegen im Calderwicker Fundtopf und in der Pfandrunde. Der Wächter erscheint am Standort. `src/core/Seq4.js:435`, `:628`, `src/data/calderwickBeute.js:35`, `src/data/calderwickZirkel.js:61`. |
| Schlüssel | Im Monstergebiet Schatten lösen, zwei Siege, dann Wächter. Das persönliche Kampfregelobjekt schließt Heilung, Gegenstände und Parade aus. `src/core/Seq4.js:333`, `:410`, `:637`. |
| Waage | Besitz verwahren, Kapital wählen, beim Zirkel jedes Los der Runde kaufen. Beim Schließen der abgeschlossenen Auktion kommt der Wächter. Beide Calderwicker Treffen haben Mitglieder und Angebote. `src/core/Seq4.js:724`, `:741`, `src/data/calderwickZirkel.js:227`. |
| Moor | Fünf verschiedene geeignete Gegenstände, Relikt und Moorwasser pro Runde. In den fertigen Händlerlisten, festen Beutetabellen und Zirkelangeboten gibt es keine Calderwicker Moorwasserquelle. Dunscars Nachhall und seine Elite führen es. `src/core/Seq4.js:820`, `src/data/ritual4Vorrat.js:13`, `:51`. |
| Uhr | Drei angreifende Monster perfekt ausweichen, danach der Wächter mit eigener Fehlertoleranz. Wiederholbare Gegner stehen schon in der Setzerei. `src/core/Seq4.js:336`, `:427`, `:830`. |

**Einordnung.** Die zehn Wege sind einschließlich Dunscar vorhanden. Eine vollständig ortsinterne Versorgung aus leerem Inventar ist für Kessel und Moor nicht belegt. Für einen Altstand unter Sequenz 4 steht ausdrücklich der Lastenzug am Gleisfuß bereit. Dieser führt zum Endbahnhof, nicht in eine beliebige frühere Stadt. Ein Vorschlag für die Spielhilfe wäre, diesen bestehenden Weg auch beim Ritualbedarf zu nennen. Für neun Pfade setzen die Regeln den Wächterkampf solo, und die Gruppenerstellung schließt den zweiten Kämpfer dann aus. Die Laterne beendet den Wächter in der Weltprüfung. `src/data/aufstieg.js:326`, `src/core/Seq4.js:325`, `src/core/Combat.js:67`, `:81`, `src/core/Seq4.js:431`.

## Balance im Kapitelverlauf

Solo-Stichprobe mit Eisen und Kessel, je vier Seeds (1–4), Bleihammer, 60 % Verdauung und Verteidigungsprofil `SKILLED`. Die beiden Zahlen je Zelle sind Siege für Eisen / Kessel, jeweils aus vier Kämpfen. LP aus dem fertigen Kampf auf normalem Grad. Der Konstruktor berücksichtigt Untergrenze, Rang und Multiplikatoren. Phasen mit eigener Begegnungs-ID sind hier einzeln betrachtet. `tools/sim/zugwaechter.mjs:15`, `src/core/CombatGruppe.js:32`, `src/data/briarholtStory.js:107`.

| Gegner | LP | Seq 4 | Seq 3 |
|---|---:|---:|---:|
| Letternläufer, Setzerei | 4.000 | 4 / 4 | 4 / 4 |
| Erntehelfer, Idas Kiste | 5.880 | 4 / 4 | 4 / 4 |
| Aschmann, optionales Kopfgeld | 10.000 | 0 / 0 | 4 / 4 |
| Erster Eisenherd | 5.600 | 4 / 4 | 4 / 4 |
| Herz des Eisenviertels | 16.800 | 0 / 0 | 1 / 2 |
| Wetherby | 9.800 | 1 / 1 | 2 / 2 |
| Glasmotte / Blütenkopf, frühes Palmhaus | je 6.000 | je 4 / 4 | je 4 / 4 |
| Glasgärtner, erste Phase | 14.000 | 0 / 0 | 4 / 4 |

Wer Wetherby früh mit Sequenz 4 schlägt, kann sich im Palmhaus zunächst behaupten und stößt beim Glasgärtner auf eine deutlich härtere Prüfung. Für einen Spieltest lohnt der Weg **Wetherby → Palmhaus → Glasgärtner** mit derselben Ausrüstung. Die kleine Stichprobe begründet keine Änderung an Gegnerwerten.

**Vollständige Testsuite.** Der [Ubuntu-Prüflauf des PR](https://github.com/Wuerfelduell/Nebelakten/actions/runs/47576388481/job/145850544270) hat `npm ci` und `npm test` für beide Codekorrekturen erfolgreich ausgeführt.

## Geprüft, kein Fehler

- **Quests und Verweise.** Im aufgebauten Inhalt sind das Kapitelziel, Wartungsweg, fünf Akten, zwölf `cwn_*`-Aufträge, vier `nba_*`-Aufträge, Kasse, zwei Erkundungsaufträge und je zehn Herz-, Viertelgeschichten- und Vorbeteraufträge positiv erreichbar. Bei den zwölf Aktennebenaufträgen die Angebotsfenster beachten, insbesondere den Warnbrief vor Akt II. Alle startbaren Schritte passieren die optimistische Analyse. Negative Bedingungen und Spielreihenfolgen prüft sie nicht. Die Abweichungen beim Ansprechen der Bürgen sowie beim tatsächlichen Abschluss der Kasse und der beiden Fahrplanaufträge stehen oben. Die sechs Heimkehr-Gebete starten im Tick und enden durch die Hilfe in der jeweiligen Herkunftsstadt. Die Referenzprüfung meldet null falsche IDs. `tools/sackgassen.mjs:41`, `tools/verweise.mjs:36`, `src/core/Heimkehr.js:55`, `src/data/heimkehr.js:404`, `src/data/pfadviertel.js:162`, `src/data/pfadviertelGeschichte.js:251`, `src/data/pfadviertelLeben.js:497`.
- **Flags.** Die ausgewerteten Lese- und Schreibfelder des fertigen Inhalts ergaben für die wörtlichen Präfixe `k4_`, `cw_` und `pv_` keine verwaiste Anforderung. Die tatsächlich verwendeten Viertelmarken entstehen überwiegend unter `o3_`, `pvg_` und `pvl_`. Bei `k4s_*` bleiben zwei einseitige Schreibmarken: `k4s_ida_aussage` (Befund oben) und `k4s_kasse_gesehen` (nur Besuchsmarke, am selben Knoten startet die Quest). `src/data/calderwickStory.js:196`, `:220`, `src/data/pfadviertelGeschichte.js:203`, `src/data/pfadviertelLeben.js:404`.
- **K3-Ausgänge und Enthüllung.** Sieg setzt `starling_k3_sieg`, vergibt Beute und öffnet den Zug. Die Niederlage setzt `starling_k3_niederlage` und löst den Sturz direkt aus. Der Sieger folgt Starling mit dem Fahrschein. Das Gespräch im Waggon und die Thronszene führen ebenfalls zum Sturz. Die Kapitelkarte wählt ausdrücklich den Rückblick mit Fahrschein. Beide Sturzvarianten führen zur Aufschlagstelle. Ruth nennt den Fall vor 41 Jahren auf Seq 4 und trennt ihn von dem anderen Fallbucheintrag „Sequenz 1, vor vierzig Jahren, nicht angekommen“. Starling datiert in K3 den Beginn der Abgaben auf 41 Jahre und seine eigene Beteiligung am Ertrag auf Kettlegate. Ruth beschreibt die ersten zwölf Gefallenen als Preis für die Passage, Wetherby als Bürgen. Die Texte liefern keinen zwingenden Widerspruch bei Jahr, Identität oder Stufe. `src/data/starlingBogen.js:75`, `:99`, `:141`, `:174`, `src/data/aufstieg.js:37`, `:57`, `:322`, `src/data/calderwickStory.js:105`, `:171`, `src/data/zweiterAufstieg.js:286`.
- **Wetherby und K5.** Wetherby verrät die Adresse und den Empfänger der Zahlung. Was die Kur mit den Gefallenen macht, weiß er laut Dialog selbst nicht. Sein Frachtbrief passt zu den beschrifteten Kisten. Die Abfahrt setzt die Kapitelmarke, startet `k5_kur` und führt zum Kutschenhof. `src/data/calderwickStory.js:58`, `:188`, `:326`, `src/data/zwischenszenen.js:142`.
- **Koop.** Eine Vierteltür prüft den Pfad und Seq 4. Der Split beginnt, wenn mindestens einer im Viertel steht, und endet beim Verlassen oder wenn beide Seq 3 erreichen. Persönliches Inventar und Ritualfortschritt werden getrennt geführt. Ein Stadtwechsel nimmt beide mit. Abweichung beim Rückkehrort siehe oben. Alle vier Läufe von `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --koop` erreichten K7 mit 507/488 Kämpfen bei Eisen und 572/583 bei Kessel. Der Bot setzt Sequenzen direkt und belegt damit keine zehn regulär gebrauten Tränke und keine Phaser-Kameraführung. `src/data/aufstieg.js:452`, `src/core/Split.js:28`, `:51`, `:75`, `tools/durchspiel/bot.mjs:397`.
- **EN und Anrede.** 4.715 unterschiedliche nichtleere sichtbare Feldtexte aus dem generierten K4-Umfeld (Karten, erreichbare Dialogknoten, Aktionen, Gegner, Questbuch, Händler und Gegenstände) ergaben mit allen EN-Dateien einen Treffer in der Laufzeitfunktion `lookup`. Zusätzlich wurden Hinweise, Fakten, Aktenenden, Reiseeinträge, Zirkel, Epiloge und Ritualtexte einschließlich Zeitung und Bestiarium aufgelöst. Platzhalter wurden mit Anzeigewerten geprüft. Literalabgleich über 29 einschlägige JS-Dateien einschließlich Ritual-UI, gesonderter Abruf der zehn Seq-4-Ritualansichten. Einzeltitel wie „Was der Junge sah“ werden zu einem längeren übersetzten Anzeigetext zusammengesetzt. In den geprüften Spieleransprachen fand sich kein belegtes Siezen. Seltene dynamische Meldungen und sämtliche Kombinationen aus Spielständen und DOM-Zuständen wurden nicht vollständig ausgespielt. `src/core/I18n.js:45`, `:100`, `src/i18n/woerterbuch.js:5`, `src/data/pfadviertelGeschichte.js:206`, `src/ui/UiRitual.js:109`.
- **Aktuelle Grafiken.** Der Resolver liefert für die auf den Calderwick-Karten platzierten Figuren kein Einzelporträt aus Future200, nb2 oder na200. Insbesondere löst `cwz_waffenwart` auf das eigene Porträt auf. Die alte Glasbläserin steht noch im Quelldatensatz, ihre Zuordnung wird beim Laden entfernt. Auch alle zehn Vorbeter lösen auf eigene Laufblätter und Porträts unter `pvl_vb_<pfad>` auf. Die alten Vorlagen werden bei der Registrierung überschrieben (`src/world/assets.js:3718`, `:3720`). Die zehn neuen Calderwick-Passanten und die eigenen Fundstück-Icons sind eingebunden. `src/data/calderwickFunde.js:50`, `src/world/assets.js:1123`, `:3635`, `:3927`, `:3930`, `src/data/calderwickLeben.js:144`.
