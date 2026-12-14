# Prüfbericht JG · Dunscar bis zum Early-Access-Ende

**Der Weg nach Calderwick ist spielbar. Die größte Orientierungslücke liegt direkt beim Aussteigen.** Man kann den Endbahnhof auf einem ausgeschilderten Fußweg verlassen, bevor die Begrüßung und der erste Hauptauftrag ausgelöst wurden. Das EA-Ende selbst wirkte bewusst inszeniert. Eine aufgeschlagene Buchseite erklärt den Abschluss, nennt die Aufschlagstelle in Calderwick und wartet auf „Weiter“.

Geprüft am 8. Dezember 2026 auf `main` bei `b3bf9048`, solo auf Normal, Pfad des Eisens, Chromium mit 1280 × 720 Pixeln. Die folgenden Schritte nennen die Beschriftungen im Spiel.

## Blocker

Auf den geprüften Wegen blieb kein dauerhafter Fortschrittsblocker in Kapitel 3 zurück. Für den leicht zu verpassenden Kapitelstart und den scheinbar fehlenden Auftrag bei Ezra Pell ließ sich jeweils ein Rückweg bestätigen. Der Abbruch des Spielerbots betraf Kapitel 1.

## Starke Verwirrung

### 1. Vom Zug führt ein offener Ausgang am Kapitelstart vorbei

1. Nach dem Wexmoor-Ende „Vor Gericht“ in Zunders Kahn Marlowes Bahnhofstelegramm lesen. Über „Die Reise nach Dunscar“ einsteigen und am Endbahnhof aussteigen.
2. Vom Ausstieg im oberen linken Bereich dicht unterhalb der oberen Bahnsteigkante nach rechts gehen. Beim Durchgang in der Mitte nach Norden laufen und mit **E** „Nach Schwellenring“ benutzen.
3. Am Schwellenring **J → Aufträge** öffnen. Im Prüflauf fehlte der K3-Hauptfall, der Kapitelfilter endete bei Wexmoor. Im HUD stand kein nächstes Hauptziel. Der Fußweg blieb in beide Richtungen offen.
4. Zum Endbahnhof zurückgehen. Vom nördlichen Durchgang nach Süden in die Bahnsteighalle laufen, dann nach links in Richtung der Bänke. Erst in der Nähe des Ankunftspunkts erschien automatisch „Kapitel 3: Rache an Starling“. Pfiff nannte seinen Speisewagen, „Steige zum Halbgott auf“ wurde aktiv und der Wegweiser verwies auf das Notizbuch.

[Ausstieg ohne Wegweiser](codex_JG2/11-ankunft-ohne-wegweiser.png) · [Auftragsliste im Schwellenring](codex_JG2/12-schwellenring-ohne-hauptfall.png) · [Begrüßung nach der Rückkehr](codex_JG2/13-rueckweg-ankunft.png)

### 2. Die angekündigte Suche an den Opferstellen braucht zuerst ein Gespräch

1. Als frisch aufgestiegener Halbgott „Finde Starling“ öffnen. Der erste Schritt nennt drei Spuren aus Stimmen in Dunscar **oder** von den Opferstellen.
2. Vor dem ersten Gespräch über Starling direkt zu Anschlagschreiber Ezra Pell am Endbahnhof gehen. Er hat andere Anschläge, aber keinen Eintrag „Die Spur des Alten“. Wer zuerst die Fundorte untersuchen will, erfährt hier weder die Orte noch die Voraussetzung.
3. Am selben Bahnhof Gepäckträgerin Lotte Brack nach Starlings Ankunft fragen. Unmittelbar danach bietet Pell „Die Spur des Alten“ an. Nach Annahme nennt er Klopfbruch, Rufschlucht und Unterschicht. Im Gegenversuch reichten Lottes Aussage, die bleiche Handfläche im Klopfbruch und die eingeritzten Fahrpläne in der Rufschlucht gemeinsam aus, um den Hinweis auf den letzten Bahnsteig auszulösen.

[Wortlaut des Hauptauftrags](codex_JG2/05-spurenauftrag.png) · [Pell vor Lottes Aussage](codex_JG2/04-pell-ohne-spur.png) · [Pell nach Lottes Aussage](codex_JG2/06-pell-nach-lotte.png)

### 3. Das Notizbuch nennt Pfadgänger als Formelquelle und schließt sie im selben Satz aus

Mit dem Eisenpfad auf Sequenz 5 **J → Pfad → Was du für den Aufstieg brauchst → Sequenz 4 → Formel: Lastnieter** lesen. Der Hinweis nennt „Kopfgeld-Pfadgänger deines Pfades“ und endet mit „nie von Pfadgängern“. Im Englischen stehen ebenso „bounty Pathwalkers of your path“ und „never from Pathwalkers“ nebeneinander. An diesem Punkt muss man entscheiden, ob die Jagd auf einen solchen Gegner überhaupt zur Formel führen kann. Welche Beute tatsächlich fällt, war nicht Gegenstand dieses Befunds. [Deutsch in der Auftragsliste](codex_JG2/01-solo-auftragsliste.png) · [Englisch im Pfad-Reiter](codex_JG2/02-formel-quelle.png)

## Kleinigkeiten

| Stelle | Nachstellen und Beobachtung | Bild |
| --- | --- | --- |
| Wegweiser zum Notizbuch | Nach Pfiffs Begrüßung den Hauptfall „Steige zum Halbgott auf“ verfolgen. Bei 1280 × 720 endet der HUD-Text sichtbar bei „Was du für den Aufstie…“. Der vollständige Text enthält das Tastenkürzel **J**. Die gerenderte Textzeile hatte 352 px Platz für 447 px Inhalt. | [HUD links oben](codex_JG2/03-kutschenjournal.png) |
| Solo-Auftragszähler | Auf Sequenz 5 im Solospiel **J → Aufträge → Steige zum Halbgott auf** öffnen. Der Zähler zeigt „1/3“ und führt „Zu zweit: auch dein Mitspieler ist Halbgott“ als offenen Schritt. Der Aufstieg eines einzelnen Spielers auf Sequenz 4 genügte, um „Finde Starling“ zu starten. | [Offener Koop-Schritt im Solospiel](codex_JG2/01-solo-auftragsliste.png) |
| Kutschenjournal | Während „Steige zum Halbgott auf“ aktiv ist, am Schwellenring über die Stadtkarte zu einem offenen Treffen der Salzbrüder fahren und „Langsam und sicher“ wählen. Das Journal meldet „Steige zum Halbgott auf: Steige zum Halbgott auf: Sequenz 4“ und „nach Die Salzbrüder“. Die Fahrt gelingt. | [Journal während der Fahrt](codex_JG2/03-kutschenjournal.png) |
| Absender der Anreise | Nach „Vor Gericht“ auf Zunders Kahn die Reise nach Dunscar öffnen. Über Marlowes Telegramm steht im Sprecherfeld wörtlich `undefined`. Der Platzhalter blieb auf weiteren Seiten bis „Aussteigen“ sichtbar. | [Telegramm mit Platzhalter](codex_JG2/10-telegramm-absender.png) |

## Was auf dem Weg funktioniert hat

- **Stadt und Zirkel.** Nach der Begrüßung waren Schwellenring und Pfiffs Speisewagen erreichbar. Marlowes Telegramm benannte Sequenz 4, Formel, Zutaten, Kessel und Ritual und verwies auf **Notizbuch → Pfad**. Das HUD kündigte ein offenes Treffen der Salzbrüder an. Die Stadtkarte führte in den alten Streusalzspeicher, wo Bruder Kliff tatsächlich die erste Auktionsrunde eröffnete.
- **Drei Personen als Spurenquelle.** Nach dem Aufstieg ließen sich Pfiff im Speisewagen, Weichensteller Anton Riegel am Schwellenring und Waschfrau Grete Lind im Arbeiterbogen nacheinander befragen. Nach der dritten Aussage verwies der Bremser auf den letzten Bahnsteig. Der erste Auftragsschritt war abgehakt. Der Wegweiser zeigte den Endbahnhof.
- **Starling und EA-Ende.** Am Endbahnhof ließ sich „Ein Mann im hellen Mantel“ untersuchen und anschließend „Starling stellen“ auslösen. Im deutschen Browserlauf folgten auf den Sieg über die Menschenform die Sequenz-3-Gestalt, die Niederlage, die erzählte Zugfahrt und Calderwick. Die Abschlussseite erklärte, dass der EA-Inhalt hier endet und Kapitel 4 bereits spielbar, aber noch in Arbeit ist. „Weiter“ öffnete die Kapitelbilanz. An der Aufschlagstelle sprang das Ziel auf „Telegramm an Marlowe“. [Deutsche Abschlussseite nach der Niederlage](codex_JG2/07-ea-ende.png)
- **Englisch und Lesbarkeit.** Ankunft, Aufstiegscheckliste, die drei Gespräche, beide untersuchten Opferstellen sowie Abschlussseite und K4-Aufschlagstelle erschienen auf Englisch. Im ergänzenden Test des Siegpfads gab der Schaffner die Zugtür frei. Die englische Abschlussseite zeigte den passenden Text über Starlings gebrochene Gestalt. In beiden Sprachen waren der vollständige EA-Hinweis und die Weiter-Schaltfläche ohne Scrollen zu sehen. [Englische Abschlussseite auf dem Siegpfad](codex_JG2/09-ea-ende-en.png)

## Prüfläufe und Reichweite

| Lauf | Ergebnis und Aussage zu Kapitel 3 |
| --- | --- |
| `npm run build` | Exit 0. Vite transformierte 1.038 Module. Es meldete offene Schrift-/Sprite-URLs zur Laufzeitauflösung und große Chunks. Anschließend wurden 1.486 Bilder in acht Sammelpakete geschrieben. |
| `npm run spielerbot` | Exit 1. Standardprofil `fall1`, Normal, Seed 1. Nach Schritt 13 „Übungskampf beginnen“ bei Holt endete der Lauf mit `locator.waitFor: Timeout 180000ms exceeded` beim Warten auf das Verschwinden des Kampfladebildes. Der Bot meldete keinen beobachteten Kampf und erreichte Dunscar nicht. [Ladebild beim Abbruch](codex_JG2/08-spielerbot-ladebild.png) |
| `npm run durchspiel:node` | Exit 0. Seed 1, Eisenpfad. „K2 Wexmoor > K3 Dunscar > K4 Calderwick“ und weiter bis K7 Varrowmouth. Der Lauf meldete Sequenz 4 am Endbahnhof und das Nachtzugende `k3_stilllegung`. Insgesamt 145 Runden, 3.399 Gesprächsknoten, 141 Karten, 467 Kämpfe in 944 s. Kein Abbruch in K3. |
| `node tools/durchspiel/browser.mjs --bis kapitel2_done <URL>` | Der unveränderte Ablauf scheiterte zunächst an den Zeitgrenzen für Seitennavigation (30 s), Titel (90 s) bzw. „Bis zum Training“ (30 s). Eine temporäre Kopie mit längeren Wartefristen erreichte auf der Build-Vorschau `kapitel2_done` in 34 Runden mit 1.096 Gesprächsknoten und 55 aufgebauten Karten, Exit 0. Sie erzeugte die Kapitelbilder für K1-Anfang, Kettlegate und Wexmoor. |

**Methode.** Vite wich beim Aufruf `npx vite --port 5179` auf 5180 aus. Dort lief die interaktive Prüfung. Für reproduzierbare Varianten wurden lokale, vom Durchspiel-Bot erzeugte Zwischenstände verwendet, das ausgelassene K1-Training als abgeschlossen markiert und einzelne Laufwege zu Figuren und Funden abgekürzt. Der Abzweig am Endbahnhof und der Rückweg zum Ankunftspunkt wurden mit Richtungstasten und **E** nachgelaufen. Aufstieg und Materialbeschaffung wurden vom Bot vorbereitet. Die beiden Starling-Phasen liefen in der echten Kampfszene mit dem Kampfbot. Für die zusätzliche englische Siegvariante wurden Starlings Siegstatus vorbereitet und die Lebenspunkte des Schaffners im Testkampf verkürzt. Dieser Durchlauf prüft Zugtür, Texte und Anschlussauftrag. Die Sprach- und Layoutprüfung umfasst die genannten Bildschirme in der geprüften Auflösung.
