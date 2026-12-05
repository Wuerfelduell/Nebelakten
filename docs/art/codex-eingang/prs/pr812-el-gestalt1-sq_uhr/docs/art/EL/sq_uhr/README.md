<!-- EL package summary: generated from current delivery and recorded reviews. -->

# EL · Uhr — Die gewährte Minute

**Status: Draft. 2 von 3 neuen Spielgrafiken vorhanden.**

EL ersetzt EG. Dieses Dokument beschreibt ausschließlich die hier neu gelieferten Grafiken und die belegten Prüfungen. Die Einbindung in den Spielcode erfolgt separat.

## Tatsächlicher Lieferumfang

| Tatsächlich neu gelieferte Datei | Raster |
|---|---|
| `battle/hg_battle_sq_uhr_s1.png` | 576×576; 6×6 Zellen à 96×96 |
| `ui/hg_zug_sq_uhr_s1.png` | 32×32; 1×1 Zellen à 32×32 |

Das neue `public/sprites/manifest-gestalt1-sq_uhr.json` enthält ausschließlich diese 2 Assets. Die Frame-Indizes sind nullbasiert.

### Fehlende Neulieferung

- `public/sprites/characters/hg_form_sq_uhr_s1.png`

Diese Liste sagt nicht, dass der Pfad auf dem bestehenden PR physisch fehlt. Ein dort bereits vorhandenes älteres Kartenblatt bleibt erhalten; es zählt nicht zu dieser geprüften Imagegen-Neulieferung und ist nicht im neuen Manifest registriert.

## Offene Punkte

- Silhouetten-IoU 0.491532: Ziel < 0.45 nicht erreicht (Abstand zur Zielgrenze 0.041532).
- Fehlende Neulieferung: public/sprites/characters/hg_form_sq_uhr_s1.png. Ein älteres Branch-Asset ist damit nicht als geprüft oder ersetzt bezeichnet.
- qa.json (knownDeviations): Special frame22 has light ring around upper crown; frame23 has already returned to idle and lacks requested full large light ring. Early crown closure is only partly achieved.

## Bestehender Branch und frühere Dateien

- Der bestehende Branch enthält eine frühere Pillow-Variante und deren Zusatzdateien. Diese fremden Begleitdateien bleiben erhalten.
- Das ältere public/sprites/manifest-el-gestalt1-sq_uhr.json und ältere Reports beziehen sich auf den vorherigen Branch-Stand. Für die neu gelieferten Grafiken sind docs/art/EL/sq_uhr/verification.json und public/sprites/manifest-gestalt1-sq_uhr.json maßgeblich.
- Ein auf dem bestehenden Branch bereits vorhandenes Karten-PNG bleibt unverändert erhalten. Es ist keine geprüfte Imagegen-Neulieferung dieses Pakets, wird hier nicht als geliefert gezählt und steht nicht in der neuen Assetliste.

## Technische Prüfung und Silhouette

Die 2 vorhandenen neuen Assets sind technisch geprüft; ihre aktuellen SHA-256-Werte stimmen mit `verification.json` überein. Vollständiges technisches Paket: **nein; Neulieferung unvollständig**.

Idle-Fläche: **4071 px**, Seq 3: **3239 px**, Seq 4: **2132 px**. Verhältnis: 1.2569× Seq 3 und 1.9095× Seq 4.

Registrierte IoU: **0.491532**. Ziel `< 0.45`: **nicht erreicht**. IoU der unveränderten Zellen: 0.491532.

Vergleich: binäre Alpha-Masken im unverzerrten 96×96-Raster, unten auf y=94 und horizontal mittig registriert; keine Skalierung, Drehung oder Aufweitung für die Messung.

![Vergleich und Bewegungsphasen](preview.png)

![Silhouettenvergleich](silhouetten.png)

## Belegte Sichtprüfung

Die Root-Sichtprüfung umfasst das vollständige neue Kampfblatt und das neue Zugbild. Für ein fehlendes neues Kartenblatt wird keine Richtungs- oder Rückenprüfung behauptet.

`visual-review.json` trennt diese Root-Prüfung von den unverändert übernommenen, jeweils mit Quelle benannten Produzentenbewertungen. Offene Qualitäts- und Zielabweichungen bleiben oben ausgewiesen.

## Reproduzierbare technische Prüfung

```sh
python docs/art/EL/sq_uhr/verify.py sq_uhr --root . --reference-root . --write --allow-missing
```

Bei einer erneuten Prüfung auf dem bestehenden Branch zunächst nur die im neuen Manifest aufgeführten PNGs in eine saubere Prüfkopie übernehmen. Ein erhaltenes älteres Kartenblatt darf nicht automatisch als neue Lieferung geprüft oder gezählt werden.

## Produktionsunterlagen und Fortsetzung

[production-notes.md](production-notes.md) · [qa.json](qa.json) · [generation.json](generation.json) · [continuation.md](continuation.md) · [prompts.txt](prompts.txt)

Referenz-Commit: `3deb2a5e09a67980e0ebcc4230a2e91a928605cd`.
