# Codex KB – Prüfbericht Kapitel 5 (Briarholt)

**Status: Teilprüfung, NICHT abgenommen.** Kapitel 5 ist Vorratsinhalt nach dem Early Access. Dieser Bericht ist ausschließlich eine Arbeitsliste für später; keine Spiel-, Story- oder Balanceänderungen.

Prüfstand: `main`, Commit `67e3f2451871f186a8d8335d20025f3bae7c154c`. Gelesen: AGENTS.md, docs/codex/CODE.md, docs/codex/ABNAHME.md, das ausdrücklich genannte Browser-Durchspielskript und gezielt dessen gemeinsamen Bot (für Zielmarke und tatsächlich abgedeckte Prüfschritte). Keine Änderungen an Spielcode, Tests oder CI.

## 1. Ausführung und Beleglage

| Prüfung | Ergebnis | Beleg / Einschränkung |
|---|---|---|
| `npm run build` | **CI erfolgreich**, lokal nicht ausgeführt | [GitHub-Actions-Job 147675544732](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48121946281/job/147675544732), Schritt `Run npm run build`: success; Workflow zum oben genannten Commit. |
| `npm run durchspiel:node` | Nicht ausgeführt / kein Ergebnis | Kein lokaler Checkout. Keine Aussage zu Abbrüchen, Runden oder hängenden Aufträgen. |
| `node tools/durchspiel/browser.mjs --bis kapitel5_done` | Nicht ausgeführt | Zielmarke bestätigt in `tools/durchspiel/bot.mjs:19–28`. Der bestehende [CI-Durchspieljob](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48121946281) war bei der Abfrage noch in_progress; Schritt Durchspielen ebenfalls in_progress. Das ist kein bestandener Lauf bis K5. |
| `npx vite --port 5179` + eigener Playwright-Rundgang | Nicht ausgeführt | Weder laufendes Spiel noch eine Instanz von `window.__nebel` zugänglich. |
| Englisch im Browser | Nicht ausgeführt | Keine geprüften Übersetzungs- oder Layoutbefunde. |

GitHub-Dateien und CI-Schrittstatus waren lesbar. Ein lokaler Git-Zugriff scheiterte mit Exit-Code 128: `fatal: unable to access 'https://github.com/Wuerfelduell/Nebelakten.git/': Could not resolve host: github.com`. Nachstellung: `GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/Wuerfelduell/Nebelakten.git refs/heads/main`. Kein vorhandener Checkout an den überprüften lokalen Ablageorten. Node v22.16.0 und npm 10.9.2 allein reichen nicht für die Ausführung.

Keine Bildschirmfotos erzeugt: Es wurde keine echte Spielszene besucht. Daher ist `docs/qa/codex_KB/` in diesem PR nicht enthalten. Keine künstlichen Belege.

**Befundzahlen:** keine bestätigten Spiel-Blocker, keine bestätigten spielerseitigen Verwirrungen, keine bestätigten Kleinfehler – mangels Spielzugriff, nicht als Entwarnung. Nachstehend belegte Grenzen der Testabdeckung, getrennt von offenen Spielprüfungen.

## 2. Blocker

### KB-B01 – Manuelle K5-Abnahme blockiert (Prüfungsblocker, kein nachgewiesener Spielfehler)

Der lokale Zugriff scheitert vor dem Build beziehungsweise Start. Ein CI-Build belegt die Kompilierbarkeit, aber nicht das Durchspielen, die Wegfindung, die Erzähllogik oder das englische Layout. Ohne Node-Ergebnis und echten Playwright-Rundgang bleiben Softlocks, fehlende Personen, Hinweise und Storywidersprüche offen.

Nachstellung: Git-Abfrage wie in Abschnitt 1. Für die spätere Abnahme die drei beauftragten Befehle in einem vollständigen Checkout des Prüfstands ausführen. Anschließend den tatsächlichen K4→K5→K6-Ablauf im Browser über die Spieloberfläche nachgehen.

## 3. Starke Verwirrung – statisch belegte Prüflücken, keine bestätigten Spielbefunde

### KB-V01 – Erreichbare Karten im Bot sind nicht zwingend zu Fuß erreichbar

**Beleg:** `tools/durchspiel/bot.mjs:336–369,450–488,515–525`; `tools/durchspiel/browser.mjs:103–125,174–195`.

Der Bot betrachtet Calderwick, Briarholt und Himmelsstadt als ein Gebiet, baut aus offenen Reiseverbindungen eine erreichbare Kartenmenge und setzt die aktuelle Karte direkt (Bot Z. 465). Die Browser-Sonde baut Karten über `N.state.map` und Szenenneustart auf, die Weltszene wird anschließend angehalten. Gespräche werden über die UI geöffnet, nicht zwingend durch das tatsächliche Anlaufen der Figur. Somit können die logische Erreichbarkeit und ein erfolgreicher Kartenaufbau belegt werden, aber nicht der physisch begehbare Weg zur Tür, Person oder Lesestelle.

**Nachprüfung:** In Briarholt von der Ankunftsstelle ohne direktes Setzen von Kartenposition, Flags oder Auftragszuständen bis zur Kurstadt, zu allen erforderlichen Figuren und zum Übergang laufen. Jede gesperrte Tür oder fehlende Person mit aktuellem Auftrag, Karte, sichtbarem Hinweis und Rückweg dokumentieren. Besonders nach einem Dialog, der eine Figur entfernt, den nächsten erforderlichen Interaktionspunkt tatsächlich anlaufen.

### KB-V02 – Ventilprüfung umgeht Bedienung und Rätselhinweise

**Beleg:** `tools/durchspiel/bot.mjs:209–215,527,541–558`.

Briarholts Leitungsrätsel ist ein konkreter Sonderfall: Der Bot überspringt normale Ventildialoge (`bha_ventil_*`), probiert bei Stillstand die vorhandenen Stellungen `warm`, `behaelter`, `klinik`, `kalt` durch, wendet deren Knoteneffekte mit `s.applyEffects` direkt an und setzt bei vorhandener Karte die Position auf `bh_buegelraum`. Die Schleife endet unter anderem bei `k5s_leitung_kalt`. Die Auswahl wird dabei nicht über das echte Tafelfenster überprüft.

**Nachprüfung:** Nach Ankunft in Briarholt die Leitungstafeln normal finden und bedienen. Eine falsche Stellung absichtlich wählen, Änderungen an den anderen Ventilen nachvollziehen und prüfen, ob der Kalt-Zustand ohne externes Wissen und ohne Zustandsmanipulation erreichbar bleibt. Nach Verlassen und erneutem Betreten der Karte prüfen, ob Tafeln, Rückmeldung und nächster Auftrag konsistent sind. Kein Vorschlag, das Rätsel leichter zu machen.

### KB-V03 – Zielmarke ist nicht der Nachweis eines begehbaren Übergangs nach K6

**Beleg:** `tools/durchspiel/bot.mjs:19–28,165,450–471,495–498,574–578`.

`kapitel5_done` ist die richtige Zielmarke nach Briarholt. Sobald sie gesetzt ist, stoppt die Bot-Logik; `bericht.fertig` hängt ebenfalls an diesem Flag. Das allein zeigt nicht, ob die Weiterreise tatsächlich sichtbar, anwählbar und begehbar ist. `ctx.stand()` bezeichnet das letzte abgeschlossene Kapitel, nicht unbedingt den momentan gespielten Abschnitt.

**Nachprüfung:** Nach dem Abschluss des Sammlers der Linie die Zielmarke erfassen, den Abschlussdialog vollständig schließen, den Folgeauftrag lesen und den Übergang in Kapitel 6 (Thron) tatsächlich auslösen. Dort Ankunft und ersten handlungsfähigen Zustand prüfen; zusätzlich Speichern/Laden an der Grenze testen. Kein `kapitel6_done` als Ersatz für den eigentlichen K5-Abnahmepunkt.

### KB-V04 – Storykampf-Oberfläche der zehn Einzelgänger-Engel und des Sammlers nicht vollständig durch Automatik abgedeckt

**Beleg:** `tools/durchspiel/bot.mjs:190–204,248–251,474–478`; `tools/durchspiel/browser.mjs:220–246`.

Storykämpfe werden im gemeinsamen Bot mit der Kampflogik abgewickelt. Die zusätzliche echte Kampfszene im Browser nimmt einmal pro beobachtetem Stand einen gewöhnlichen Streifgegner (notfalls aus derselben Stadt oder `archive_rats`), gerade nicht gezielt alle K5-Gegner. Ein grüner Lauf wäre deshalb kein Beleg dafür, dass sämtliche zehn Einzelgänger-Engel und der Sammler in der echten Kampfszene funktionieren oder ihre Anschlussdialoge sichtbar sind.

**Nachprüfung:** Für jeden der zehn Engel separat Eintritt, Identität, Kampfstart, Ergebnis, Nachdialog, Flag/Auftragsfortschritt und Rückweg kontrollieren. Danach Sammler der Linie auf dieselbe Weise prüfen. Härte, Niederlagen und längere Kämpfe allein sind keine Fehler; nur technische Blockaden, unerreichbare Auslöser, widersprüchliche Zustände oder verlorener Fortschritt bei regulärem Abschluss aufnehmen.

### KB-V05 – Englische Vollständigkeit und abgeschnittene Texte nicht vollständig automatisch geprüft

**Beleg:** `tools/durchspiel/browser.mjs:30–31,140,148,191,255–265,297,303–309`; `tools/durchspiel/bot.mjs:230–246`.

`--en` ist eine separate Option. Der englische Wörterbuchtest iteriert über besuchte Dialogknoten und deren `node.text`; Varianten, Antworttexte, HUD-/Auftragstexte und unbesuchte Zweige sind dadurch nicht vollständig geprüft. Ein fehlender Wörterbucheintrag ist ein Hinweis, kein eigener Fehlschlag des Browserlaufs. Die Textabfrage über `textContent` beweist nicht, dass derselbe Text sichtbar und ohne Überlauf gerendert wird. Die Sonde nutzt einen festen Viewport 1280×720.

**Nachprüfung:** Englisch aktivieren, vom K4→K5-Übergang bis zum Beginn von K6 spielen. Dialogkörper, Varianten, Antwortknöpfe, Auftragsjournal, Karten-/Reisetexte und Ergebnis-/Folgedialoge auf nicht übersetztes Deutsch, Platzhalter und abgeschnittene Inhalte prüfen. Sichtbare englische Problemstellen mit Dialog-ID oder exaktem Spielschritt und Bildschirmfoto festhalten. Lange Texte bei kleinerem spielbaren Fenster ebenfalls prüfen.

## 4. Kleinigkeiten

### KB-K01 – Automatische Kapitelfotos sind nicht zwingend Belege für die fragliche UI

**Beleg:** `tools/durchspiel/browser.mjs:203–219,244,271`.

Das Skript schließt Meldungen am Ende eines Bot-Abschnitts und nimmt Kapitelfotos beim Standwechsel vor der nächsten Kartensonde auf. Ein solches Bild kann die gerade relevante Meldung oder Interaktion nicht mehr zeigen. Kein nachgewiesener Spielgrafikfehler. Für konkrete Befunde Fotos unmittelbar vor/nach der problematischen Interaktion sichern; nicht die automatisch erzeugten Kapitelfotos als Ersatz für die Nachstellung verwenden.

## 5. Offene spielerseitige Abnahme – noch keine Befunde

| Abschnitt | Konkret zu prüfen | Status |
|---|---|---|
| Ankunft Briarholt | Ankunftsdialog, Ortsname, nächster Auftrag, Ausstieg und Zugang zur Kurstadt ohne Debug-Sprung | Offen |
| Kurstadt / Leitung | Hinweise, Türen, Personen, Ventile, falsche Reihenfolge, Wiederbetreten | Offen |
| Zehn Einzelgänger-Engel | Jeweils Name, Sequenz, Auffindbarkeit, Kampf, Resultat, Fortschritt, nächste Spur. Anzahl tatsächlich prüfen, nicht annehmen. | Offen |
| Sammler der Linie | Verständliche Freischaltung, Identität, Motiv, Kampf-/Dialogende, kein verlorener Pflichtfortschritt | Offen |
| Übergang nach Kapitel 6 | Abschlussflag, Folgeauftrag, sichtbare Reise, tatsächliche Ankunft und Handlungsfähigkeit | Offen |
| Kontinuität K1–K4 ↔ K5 | Namen, Titel, Sequenzen, frühere Todes-/Überlebensentscheidungen, Rückkehr bereits verschwundener Figuren; relevante Varianten mit unterschiedlichen Spielständen prüfen | Offen |
| Feste Storyregel | Lebende Seq-1-Wesen ausschließlich Starling, Ismay und der Spieler. Jeden K5-Engel und den Sammler nach expliziter Bezeichnung, Lebensstatus und Sequenz kontrollieren; Erinnerungen, Tote und Erscheinungen nicht ohne Beleg als lebend zählen. Kein viertes lebendes Seq-1-Wesen. | Offen |
| Englisch | Dialoge, Optionen, Journal, Hinweise, Reise, Kampfende und Layout bis K6 | Offen |

Die Storyregel ist eine Anforderung aus dem Auftrag und **keine verifizierte Eigenschaft der gegenwärtigen Spieldaten**. Ohne tatsächlichen Lauf wurden weder Namen noch Sequenzen noch Todeszustände der K5-Figuren als richtig oder fehlerhaft bewertet.

## 6. Reproduzierbare Restprüfung und Belegformat

Auf einem vollständigen Checkout mit den bestehenden Abhängigkeiten:

```sh
npm run build
npm run durchspiel:node
node tools/durchspiel/browser.mjs --bis kapitel5_done
node tools/durchspiel/browser.mjs --bis kapitel5_done --en
npx vite --port 5179
```

Die beiden Browserläufe schreiben jeweils nach `durchspiel-ergebnis/` und räumen dieses Verzeichnis beim Start auf (`tools/durchspiel/browser.mjs:25,34–35`). Bericht des ersten Laufs vor dem zweiten separat sichern. Im Vite-Spiel die Oberfläche tatsächlich bedienen; `window.__nebel.state/ui/content` für Diagnose, nicht zur erzwungenen Erfüllung von Fortschrittsbedingungen verwenden.

Für jeden echten Fehler: Schweregrad (Blocker / starke Verwirrung / Kleinigkeit), Karte, aktueller Auftrag, Spielstand/Entscheidung, Sprache, genaue Schritte, erwartet/tatsächlich, Datei:Zeile sofern ermittelbar, Screenshot unter `docs/qa/codex_KB/`. Fehler erst nach reproduzierbarem Nachweis in die Spielfundliste aufnehmen.

**Abnahmestatus:** offen. Keine Balancevorschläge, keine Reparaturen, keine behaupteten Spielergebnisse. Die automatisierten und manuellen Restprüfungen sind nicht erledigt.
