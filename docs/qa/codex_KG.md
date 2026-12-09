# KG – Figuren ohne eigenes Porträt oder Laufblatt (alle Kapitel)

**Status: Bestandslauf ausstehend – kein verifizierter Befund.**

## Überblick

| Kennzahl | Anzahl |
|---|---:|
| Eindeutige Figuren-IDs / NPC-Platzierungen | nicht erhoben |
| Wichtige Figuren mit Dialog/Auftrag | nicht erhoben |
| Laufblatt eigen / geliehen / fehlend | nicht erhoben |
| Porträt eigen / geliehen / fehlend | nicht erhoben |
| Handlungs-Streifen vorhanden / fehlend | nicht erhoben |
| Kopf vorhanden / fehlend | nicht erhoben |
| Wichtige Figuren mit Grafiklücke | nicht erhoben |

## Blocker der Bestandsaufnahme

Der GitHub-Zugriff erlaubte das Lesen der Regeldateien und von `tests/helpers.js` sowie das Anlegen der beiden KG-Dateien. Die lokale Ausführungsumgebung hatte jedoch keinen Repository-Checkout; der Versuch, die Git-Referenz von GitHub abzurufen, scheiterte an der Namensauflösung. Daher konnten weder `loadContent()` noch die Registries aus `src/world/assets.js` tatsächlich importiert und ausgeführt oder die PNG-Dateien auf dem Datenträger geprüft werden. Der Quelltext von `assets.js` wurde entsprechend der Auftragsvorgabe nicht gelesen.

Es gibt deshalb keine belastbaren Stadtzahlen oder konkreten NPC-Funde. Der Blocker betrifft die Durchführung dieser Inventur, nicht den Spielablauf.

## Reproduzierbare Bestandsaufnahme

Im Repository-Wurzelordner ausführen:

```sh
node tools/codex/figuren_luecken.mjs --self-test
node tools/codex/figuren_luecken.mjs --write
npm test
```

Der zweite Befehl ersetzt ausschließlich diesen Bericht durch die tatsächliche, nach Stadt gruppierte Inventur einschließlich Gesamtzahlen. Ohne `--write` wird der Bericht auf die Standardausgabe geschrieben. Bei nicht auflösbarer Laufblatt-Registry bricht das Skript mit einer Fehlermeldung ab, statt eine falsche Vollständigkeit zu melden.

## Auswertungsregeln

- Alle NPC-Platzierungen aus `loadContent().maps[*].npcs`, über sämtliche geladenen Kapitel; globale Zählung pro Figuren-ID, je Stadt eine Zeile pro ID mit allen Karten.
- Vergleich der aufgelösten PNG-Pfade über unterschiedliche NPC-IDs; gemeinsame Dateien als **GELIEHEN/GETEILT** markieren, auch für einen möglichen ursprünglichen Besitzer.
- Fehlende Registry-Zuweisung und nicht vorhandene PNG-Datei getrennt kennzeichnen; `PORTRAITS` explizit importieren.
- Handlungs-Streifen: `public/sprites/characters/<id>_extra.png`; Kopf: namensgleiche Dateien in `public/sprites/portraits/heads/` (auch Suffix/Präfix `head`).
- **WICHTIG – LÜCKE** bei belegter Dialog-/Auftragsreferenz und fehlender bzw. geteilter Laufblatt- oder Porträt-Zuweisung; Belege und geteilte IDs in der Städtetabelle.
- Stadtmetadaten bevorzugen, andernfalls bekannte Präfixe und Basiskarten; unzuordenbare Karten gesondert ausweisen. Statische Zuordnung ist kein Ersatz für die Sichtprüfung im Spiel.
- Keine Grafiken, Spielregeln, Registries oder vorhandenen Tests verändert.

## Stadtinventur

Noch nicht erhoben. Die Tabellen werden vom Skript erzeugt; es wurden bewusst keine Figuren oder Zahlen geschätzt.

## Prüfstatus

- Sechs synthetische Logikprüfungen im JavaScript-Ausführungswerkzeug bestanden (Mehrfachplatzierung, geteilte Dateien, fehlende PNG, Extra/Kopf, Auftragsbezug, Markdown-Markierung).
- Node-Selbsttest im tatsächlichen Checkout, Bestandslauf und `npm test`: nicht ausgeführt.
- Registry- und Kartenformat gegen den tatsächlichen geladenen Spielinhalt noch zu verifizieren.
