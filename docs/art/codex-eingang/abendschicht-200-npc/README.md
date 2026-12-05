# Nebelakten · Abendschicht

20 neue Stadtbewohner aus fünf Städten. Die ZIP enthält 200 transparente PNG-Dateien. Für die Vorschau öffne `Vorschau.html` in einem Browser. Wähle eine Stadt, eine Animation und beim Gehen die Richtung. Die Vorschau wiederholt auch einmalige Gesten zur Ansicht. Über „Einzelbild weiter“ lässt sich die genaue Abspielfolge durchgehen.

## Inhalt

| Asset je Figur | PNGs | Framegröße | Inhalt |
| --- | ---: | --- | --- |
| Laufblatt | 20 | 16 × 32 | Vier Spalten, vier Richtungen. Reihen von oben nach unten: unten, links, rechts, oben. |
| Ruhe und Umsehen | 40 | 16 × 32 | Vier Ruheframes und acht Blickposen. |
| Sprechen, Grüßen, Erschrecken, Briefübergabe | 80 | 32 × 32 | Vier Posen pro Geste. |
| Berufsgeste | 20 | 32 × 32 | Vier Arbeitsphasen mit individuellen Requisiten. |
| Dialogporträt | 20 | 64 × 64 | Eine Büste pro Figur. |
| Kopf | 20 | 24 × 24 | Ein kompakter Kopf für die Oberfläche. |

## Figuren

| Ort | Name | Beruf | Berufsgeste |
| --- | --- | --- | --- |
| Kettlegate | Ada Flint | Straßenfotografin | Löst den Verschluss einer Balgenkamera aus. |
| Kettlegate | Nils Wick | Rohrpostbote | Verschließt eine Messingkapsel. |
| Kettlegate | Ruth Noll | Schriftsetzerin | Setzt eine Letter in den Winkelhaken. |
| Kettlegate | Oren Pike | Kaminprüfer | Prüft den Zug mit einer Rauchkerze. |
| Wexmoor | Edda Fenn | Schilfflechterin | Zieht eine lange Binse durch einen Korbrand. |
| Wexmoor | Mara Voss | Moorvermesserin | Peilt mit einem Messingkompass. |
| Wexmoor | Silas Dorn | Egelhüter | Prüft ein verschlossenes Probenglas. |
| Wexmoor | Jona Rusk | Blasebalgflicker | Testet den Hub eines Lederblasebalgs. |
| Dunscar | Tessa Vale | Signalwärterin | Gibt mit der roten Flagge ein Rangiersignal. |
| Dunscar | Ivo Kern | Grubengeologe | Untersucht ein Bruchstück mit der Lupe. |
| Dunscar | Bruna Falk | Kesselnieterin | Schlägt eine Niete auf einem kleinen Setzstock. |
| Dunscar | Len Gable | Grubenvogelwart | Füttert den Kanarienvogel auf seiner Hand. |
| Briarholt | Inez Thorn | Veredlungsgärtnerin | Bindet eine Pfropfstelle mit Bast. |
| Briarholt | Fenna Grey | Nachtschwester | Rollt eine Leinenbinde auf. |
| Briarholt | Arvo Mott | Insektenarchivar | Breitet einen Nachtfalter auf einem Spannbrett aus. |
| Briarholt | Vera Pell | Orgelstimmerin | Schlägt eine Stimmgabel an und lauscht. |
| Varrowmouth | Yara Holt | Pegelleserin | Lässt ihr Messlot an der Schnur hinab. |
| Varrowmouth | Bram Lye | Netzflicker | Schließt eine gerissene Netzmasche. |
| Varrowmouth | Esme Bell | Bergungstaucherin | Verriegelt das Sichtfenster ihres Taucherhelms. |
| Varrowmouth | Gaspar Rinn | Nebelhornwart | Gibt einen Ruf mit dem Handnebelhorn. |

## Späterer Einbau

Die Struktur unter `public/sprites/` entspricht dem Dnd-Repo. Die PNGs liegen in eigenen Unterordnern namens `npc_abendschicht`. Die Manifestdatei `public/sprites/manifest-npc_abendschicht.json` enthält relative Bildpfade, IDs, Zellgrößen, Animationsreihenfolgen, Bildraten und Wiederholungen. Unter `characters` ordnet sie jeder Figur ihre zehn Assets und ihren Ort zu.

Die Frame-Indizes beginnen bei null und laufen zeilenweise. `repeat: -1` bezeichnet eine Schleife, `repeat: 0` einen einmaligen Durchlauf. Einzelne Posen stehen mehrfach in der Abspielreihenfolge, damit eine Handbewegung, ein Blick oder ein Werkzeugschlag lesbar bleibt. Alle Kartenanimationen haben dieselbe Fußlinie bei y = 30. Der horizontale Anker liegt bei x = 8 für schmale und x = 16 für breite Zellen. Beim Wechsel vom Laufblatt zur Geste bleiben die Füße so auf derselben Kartenposition.

Auf dem Pixelraster mit Nearest Neighbor darstellen. Alle PNGs verwenden binäre Transparenz und Farben aus der 32-Farben-Palette des vorhandenen Fasserin-Pakets. Die Figuren sind als Vorrat für spätere Szenen exportiert. Für einen Auftritt im Spiel die gewünschten IDs im jeweiligen NPC oder Szenenablauf eintragen.
