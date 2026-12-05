<!-- EL package summary: generated from current delivery and recorded reviews. -->

# EL · Echo — Die letzte Zuhörstelle

**Status: Draft. 2 von 3 neuen Spielgrafiken vorhanden.**

EL ersetzt EG. Dieses Dokument beschreibt ausschließlich die hier neu gelieferten Grafiken und die belegten Prüfungen. Die Einbindung in den Spielcode erfolgt separat.

## Tatsächlicher Lieferumfang

| Tatsächlich neu gelieferte Datei | Raster |
|---|---|
| `battle/hg_battle_echo_s1.png` | 576×576; 6×6 Zellen à 96×96 |
| `ui/hg_zug_echo_s1.png` | 32×32; 1×1 Zellen à 32×32 |

Das neue `public/sprites/manifest-gestalt1-echo.json` enthält ausschließlich diese 2 Assets. Die Frame-Indizes sind nullbasiert.

### Fehlende Neulieferung

- `public/sprites/characters/hg_form_echo_s1.png`

Diese Liste sagt nicht, dass der Pfad auf dem bestehenden PR physisch fehlt. Ein dort bereits vorhandenes älteres Kartenblatt bleibt erhalten; es zählt nicht zu dieser geprüften Imagegen-Neulieferung und ist nicht im neuen Manifest registriert.

## Offene Punkte

- Silhouetten-IoU 0.659055: Ziel < 0.45 nicht erreicht (Abstand zur Zielgrenze 0.209055).
- Fehlende Neulieferung: public/sprites/characters/hg_form_echo_s1.png. Ein älteres Branch-Asset ist damit nicht als geprüft oder ersetzt bezeichnet.

## Bestehender Branch und frühere Dateien

- Der bestehende Branch enthält eine frühere Pillow-Variante und deren Zusatzdateien. Diese fremden Begleitdateien bleiben erhalten.
- Das ältere public/sprites/manifest-el-gestalt1-echo.json und ältere Reports beziehen sich auf den vorherigen Branch-Stand. Für die neu gelieferten Grafiken sind docs/art/EL/echo/verification.json und public/sprites/manifest-gestalt1-echo.json maßgeblich.
- Ein auf dem bestehenden Branch bereits vorhandenes Karten-PNG bleibt unverändert erhalten. Es ist keine geprüfte Imagegen-Neulieferung dieses Pakets, wird hier nicht als geliefert gezählt und steht nicht in der neuen Assetliste.

## Technische Prüfung und Silhouette

Die 2 vorhandenen neuen Assets sind technisch geprüft; ihre aktuellen SHA-256-Werte stimmen mit `verification.json` überein. Vollständiges technisches Paket: **nein; Neulieferung unvollständig**.

Idle-Fläche: **4903 px**, Seq 3: **4615 px**, Seq 4: **2949 px**. Verhältnis: 1.0624× Seq 3 und 1.6626× Seq 4.

Registrierte IoU: **0.659055**. Ziel `< 0.45`: **nicht erreicht**. IoU der unveränderten Zellen: 0.649281.

Vergleich: binäre Alpha-Masken im unverzerrten 96×96-Raster, unten auf y=94 und horizontal mittig registriert; keine Skalierung, Drehung oder Aufweitung für die Messung.

![Vergleich und Bewegungsphasen](preview.png)

![Silhouettenvergleich](silhouetten.png)

## Belegte Sichtprüfung

Die Root-Sichtprüfung umfasst das vollständige neue Kampfblatt und das neue Zugbild. Für ein fehlendes neues Kartenblatt wird keine Richtungs- oder Rückenprüfung behauptet.

`visual-review.json` trennt diese Root-Prüfung von den unverändert übernommenen, jeweils mit Quelle benannten Produzentenbewertungen. Offene Qualitäts- und Zielabweichungen bleiben oben ausgewiesen.

## Reproduzierbare technische Prüfung

```sh
python docs/art/EL/echo/verify.py echo --root . --reference-root . --write --allow-missing
```

Bei einer erneuten Prüfung auf dem bestehenden Branch zunächst nur die im neuen Manifest aufgeführten PNGs in eine saubere Prüfkopie übernehmen. Ein erhaltenes älteres Kartenblatt darf nicht automatisch als neue Lieferung geprüft oder gezählt werden.

## Produktionsunterlagen und Fortsetzung

[qa.json](qa.json) · [continuation.md](continuation.md) · [failed-generation-requests.json](failed-generation-requests.json) · [prompts.txt](prompts.txt) · [cell-replacements.json](cell-replacements.json)

Referenz-Commit: `3deb2a5e09a67980e0ebcc4230a2e91a928605cd`.
