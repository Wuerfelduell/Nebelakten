<!-- EL package summary: generated from current delivery and recorded reviews. -->

# EL · Maske — Das unvermietete Gesicht

**Status: Draft. 3 von 3 neuen Spielgrafiken vorhanden.**

EL ersetzt EG. Dieses Dokument beschreibt ausschließlich die hier neu gelieferten Grafiken und die belegten Prüfungen. Die Einbindung in den Spielcode erfolgt separat.

## Tatsächlicher Lieferumfang

| Tatsächlich neu gelieferte Datei | Raster |
|---|---|
| `battle/hg_battle_maske_s1.png` | 576×576; 6×6 Zellen à 96×96 |
| `characters/hg_form_maske_s1.png` | 128×192; 4×4 Zellen à 32×48 |
| `ui/hg_zug_maske_s1.png` | 32×32; 1×1 Zellen à 32×32 |

Das neue `public/sprites/manifest-gestalt1-maske.json` enthält ausschließlich diese 3 Assets. Die Frame-Indizes sind nullbasiert.

## Offene Punkte

- Silhouetten-IoU 0.522242: Ziel < 0.45 nicht erreicht (Abstand zur Zielgrenze 0.072242).
- qa.json (knownAnimationDeviation): The mask crown remains around/above the head in special frames1–2, with a modest lowering/narrowing and closing of the mantle; it does not fully wrap the body. Human frames20/21 and the final light-ring unfolding are present.

## Bestehender Branch und frühere Dateien

- Der bestehende Branch enthält eine frühere Pillow-Variante und deren Zusatzdateien. Diese fremden Begleitdateien bleiben erhalten.
- Das ältere public/sprites/manifest-el-gestalt1-maske.json und ältere Reports beziehen sich auf den vorherigen Branch-Stand. Für die neu gelieferten Grafiken sind docs/art/EL/maske/verification.json und public/sprites/manifest-gestalt1-maske.json maßgeblich.

## Technische Prüfung und Silhouette

Die 3 vorhandenen neuen Assets sind technisch geprüft; ihre aktuellen SHA-256-Werte stimmen mit `verification.json` überein. Vollständiges technisches Paket: **ja**.

Idle-Fläche: **3432 px**, Seq 3: **3275 px**, Seq 4: **2989 px**. Verhältnis: 1.0479× Seq 3 und 1.1482× Seq 4.

Registrierte IoU: **0.522242**. Ziel `< 0.45`: **nicht erreicht**. IoU der unveränderten Zellen: 0.522242.

Vergleich: binäre Alpha-Masken im unverzerrten 96×96-Raster, unten auf y=94 und horizontal mittig registriert; keine Skalierung, Drehung oder Aufweitung für die Messung.

![Vergleich und Bewegungsphasen](preview.png)

![Silhouettenvergleich](silhouetten.png)

## Belegte Sichtprüfung

Die Root-Sichtprüfung umfasst das vollständige neue Kampfblatt und das neue Zugbild. Auch das vorhandene neue Kartenblatt wurde in allen vier Richtungen geprüft.

`visual-review.json` trennt diese Root-Prüfung von den unverändert übernommenen, jeweils mit Quelle benannten Produzentenbewertungen. Offene Qualitäts- und Zielabweichungen bleiben oben ausgewiesen.

## Reproduzierbare technische Prüfung

```sh
python docs/art/EL/maske/verify.py maske --root . --reference-root . --write
```

## Produktionsunterlagen und Fortsetzung

[qa.json](qa.json) · [continuation.md](continuation.md) · [prompts.txt](prompts.txt)

Referenz-Commit: `3deb2a5e09a67980e0ebcc4230a2e91a928605cd`.
