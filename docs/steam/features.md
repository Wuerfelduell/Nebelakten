# Nebelakten – Feature-Bestand für die Steam-Redaktion

## Umfang zum Start

| Kapitel | Schauplatz | Inhalt |
| --- | --- | --- |
| 1 | Kettlegate | Der Fall des verschwundenen Lampenanzünders führt zu Ermittlungen rund um das Polizeirevier. |
| 2 | Wexmoor | In der Moorstadt liegen neue Akten. |
| 3 | Dunscar | Die Bahnlinie endet in der Bergbaustadt. Am Endbahnhof stellt sich der Pfadgänger Professor Starling. |

Zusammen umfassen die drei Kapitel rund 20 Spielstunden. Nach dem Starling-Kampf erscheint ein sichtbarer Abschlusshinweis. Für den Shop gilt die Formulierung „Early-Access-Inhalt endet hier“ / “Early Access content ends here”.

**Abgleich mit dem Spiel:** `K3_ENDE_FOOTER` in `src/data/aufstieg.js` beginnt derzeit mit „Hier endet der Early-Access-Inhalt.“ und verweist noch auf Calderwick. Der Shop bewirbt keine spielbare Vorschau auf Kapitel 4.

## Ermittlungen, Pfade und Kämpfe

- Hinweise stammen aus Gesprächen, Akten und der Umgebung. Eine Quelle begründet eine Vermutung, zwei unabhängige Quellen erhärten sie. Im Notizbuch lassen sich Hinweise zu Schlussfolgerungen verknüpfen.
- Polizeiansehen öffnet Akten und Gesprächsmöglichkeiten. Gespräche, Aufträge und Geschenke verändern Beziehungen. Zu den Nebeninhalten gehören Kopfgelder, Geheimschriften und Zirkeltreffen.
- Als Pfadgänger (EN: Pathwalker) wählst du einen von zehn okkulten Pfaden. Du sammelst Formeln und Zutaten, braust Tränke und verdaust sie durch Handlungen, die deinem Pfad entsprechen. Der Aufstieg in den ersten drei Kapiteln reicht von Sequenz 9 bis 5.
- Im rundenbasierten Kampf wählst du Angriffe, Fertigkeiten und Gegenstände. Beim Zuschlagen, Ausweichen und Parieren zählt der Zeitpunkt. Es gibt vier Schwierigkeitsgrade. Auf Albtraum kostet eine Niederlage den Spielstand.
- Tageszeit, Wetter und Jahreszeiten prägen die Stadt. Einwohner folgen ihrem Tagesablauf, Zeitungen greifen deine Taten auf. Du kannst auf dem Nachtmarkt handeln und bei Auktionen mitbieten.

## Koop, Sprache und Bedienung

| Bereich | Redaktioneller Stand |
| --- | --- |
| Lokal | Zwei Figuren an einem Gerät. Für den Start ist Splitscreen vorgesehen. Im geprüften Code aktiviert `splitSoll()` in `src/core/Split.js` die geteilte Ansicht nur in Calderwicks Pfadvierteln (Kapitel 4). Splitscreen in Kapitel 1–3 ist am Startbuild zu prüfen. |
| Online | Eigener Online-Koop per Raumcode. Der Gast spielt die zweite Figur mit eigenem Pfad und Inventar. Geld, Ansehen und Fälle bleiben bei Spieler 1. |
| Steam Remote Play Together | Zusätzliche Empfehlung zum Teilen einer lokalen Partie. Für den eigenen Online-Koop gibt es den Raumcode. |
| Sprachen | Deutsch und Englisch. Im Deutschen duzen. Begriffe für die Spielfigur sind „Pfadgänger“ und „Pathwalker“. |
| Bedienung | Tastatur und Gamepad mit frei belegbaren Eingaben. Optionen für Textgröße, Kontrast, Farbhilfen, Lesezeit, Klang-Hinweise und gedämpfte Bewegung oder Blitze. |

## Roadmap und Plattformangaben

Zuerst sind Kapitel 4 und 5 in Calderwick und Briarholt geplant, danach Kapitel 6 und 7 bis Varrowmouth. Die hohen Sequenzen 4 bis 1 und Sequenz 0 gehören ebenfalls zur Roadmap. Die früheren Gesamtzahlen zu Karten, Fällen, Enden und Erfolgen bezogen sich auf das gesamte Repository. Für Kapitel 1–3 liegt hier keine eigene Zählung vor.

Steam-Errungenschaften, Steam Cloud und Steam-Deck-Kompatibilität haben keine bestätigte Freigabe für diese Shoptexte. Den technischen Projektstand dokumentiert die [Feature-Übersicht](../FEATURES.md).

Die Shopfassungen stehen in [Deutsch](shop_de.md) und [Englisch](shop_en.md). Die [Early-Access-Fragen](early_access.md) enthalten die Roadmap für beide Sprachen.
