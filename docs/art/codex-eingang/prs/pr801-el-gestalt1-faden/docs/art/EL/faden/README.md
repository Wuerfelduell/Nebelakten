<!-- EL package summary: generated from current delivery and recorded reviews. -->

# EL · Faden — Der offene Zusammenhang

**Status: Draft. 3 von 3 neuen Spielgrafiken vorhanden.**

EL ersetzt EG. Dieses Dokument beschreibt ausschließlich die hier neu gelieferten Grafiken und die belegten Prüfungen. Die Einbindung in den Spielcode erfolgt separat.

## Tatsächlicher Lieferumfang

| Tatsächlich neu gelieferte Datei | Raster |
|---|---|
| `battle/hg_battle_faden_s1.png` | 576×576; 6×6 Zellen à 96×96 |
| `characters/hg_form_faden_s1.png` | 128×192; 4×4 Zellen à 32×48 |
| `ui/hg_zug_faden_s1.png` | 32×32; 1×1 Zellen à 32×32 |

Das neue `public/sprites/manifest-gestalt1-faden.json` enthält ausschließlich diese 3 Assets. Die Frame-Indizes sind nullbasiert.

## Offene Punkte

- Silhouetten-IoU 0.465556: Ziel < 0.45 nicht erreicht (Abstand zur Zielgrenze 0.015556).
- qa.json (knownAnimationDeviation): Defeated sequence lowers the figure and removes the crown during the human transition. Separately falling needle fragments are not strongly visible.
- source-EK.json: EL-Idle-Fläche 3927 px ist kleiner als die neue EK-Seq-2-Fläche 4642 px (Defizit 715 px). Die Größenanforderung der letzten Stufe ist gegenüber dieser nachträglich verfügbaren Referenz noch nicht erfüllt.

### Weitere Produktionshinweise

- Neue EK-Referenz: Branch art/ek-gestalt2-faden, Commit ddd0ee6be7892aaddad0bb87f46bae006635aa7c. Exact EK branch did not exist during initial EL reference lookup. This comparison was added after the EL assets had been generated, without changing EL runtime artwork.

## Bestehender Branch und frühere Dateien

- Der bestehende Branch enthält eine frühere Pillow-Variante und deren Zusatzdateien. Diese fremden Begleitdateien bleiben erhalten.
- Das ältere public/sprites/manifest-el-gestalt1-faden.json und ältere Reports beziehen sich auf den vorherigen Branch-Stand. Für die neu gelieferten Grafiken sind docs/art/EL/faden/verification.json und public/sprites/manifest-gestalt1-faden.json maßgeblich.

## Technische Prüfung und Silhouette

Die 3 vorhandenen neuen Assets sind technisch geprüft; ihre aktuellen SHA-256-Werte stimmen mit `verification.json` überein. Vollständiges technisches Paket: **ja**.

Idle-Fläche: **3927 px**, Seq 3: **3902 px**, Seq 4: **3175 px**. Verhältnis: 1.0064× Seq 3 und 1.2369× Seq 4.

Registrierte IoU: **0.465556**. Ziel `< 0.45`: **nicht erreicht**. IoU der unveränderten Zellen: 0.460634.

Vergleich: binäre Alpha-Masken im unverzerrten 96×96-Raster, unten auf y=94 und horizontal mittig registriert; keine Skalierung, Drehung oder Aufweitung für die Messung.

![Vergleich und Bewegungsphasen](preview.png)

![Silhouettenvergleich](silhouetten.png)

![Vergleich mit verfügbarer neuer EK-Gestalt](preview-ek.png)

Die verwendete neue EK-Quelle ist in [source-EK.json](source-EK.json) dokumentiert. Die Referenz war erst nach der EL-Erzeugung verfügbar; die EL-Grafiken wurden für diesen Vergleich nicht verändert.

Neue Seq-2-Fläche: **4642 px**, EL-Seq-1-Fläche: **3927 px**. Anforderung EL mindestens so groß wie neue EK-Seq-2: **nicht erreicht**.

## Belegte Sichtprüfung

Die Root-Sichtprüfung umfasst das vollständige neue Kampfblatt und das neue Zugbild. Auch das vorhandene neue Kartenblatt wurde in allen vier Richtungen geprüft.

`visual-review.json` trennt diese Root-Prüfung von den unverändert übernommenen, jeweils mit Quelle benannten Produzentenbewertungen. Offene Qualitäts- und Zielabweichungen bleiben oben ausgewiesen.

## Reproduzierbare technische Prüfung

```sh
python docs/art/EL/faden/verify.py faden --root . --reference-root . --write
```

## Produktionsunterlagen und Fortsetzung

[production-notes.md](production-notes.md) · [qa.json](qa.json) · [continuation.md](continuation.md) · [prompts.txt](prompts.txt) · [cell-replacements.json](cell-replacements.json)

Referenz-Commit: `3deb2a5e09a67980e0ebcc4230a2e91a928605cd`.
