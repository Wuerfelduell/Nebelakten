<!-- EL package summary: generated from current delivery and recorded reviews. -->

# EL · Eisen — Die bleibende Stütze

**Status: Draft. 3 von 3 neuen Spielgrafiken vorhanden.**

EL ersetzt EG. Dieses Dokument beschreibt ausschließlich die hier neu gelieferten Grafiken und die belegten Prüfungen. Die Einbindung in den Spielcode erfolgt separat.

## Tatsächlicher Lieferumfang

| Tatsächlich neu gelieferte Datei | Raster |
|---|---|
| `battle/hg_battle_eisen_s1.png` | 576×576; 6×6 Zellen à 96×96 |
| `characters/hg_form_eisen_s1.png` | 128×192; 4×4 Zellen à 32×48 |
| `ui/hg_zug_eisen_s1.png` | 32×32; 1×1 Zellen à 32×32 |

Das neue `public/sprites/manifest-gestalt1-eisen.json` enthält ausschließlich diese 3 Assets. Die Frame-Indizes sind nullbasiert.

## Offene Punkte

- Silhouetten-IoU 0.616188: Ziel < 0.45 nicht erreicht (Abstand zur Zielgrenze 0.166188).
- generation.json (knownLimitations): Special frames22/23 unfold and brighten the grown iron arch; an additional full-body light ring is not present. The targeted image_gen correction was blocked by usage_limit_reached (HTTP429).
- generation.json (knownLimitations): Special closing is partial: frame18 remains close to idle; frame19 visibly wraps the shoulder plates around the upper torso, while the upper crown arch remains open.

## Bestehender Branch und frühere Dateien

- Der bestehende Branch enthält eine frühere Pillow-Variante und deren Zusatzdateien. Diese fremden Begleitdateien bleiben erhalten.
- Das ältere public/sprites/manifest-el-gestalt1-eisen.json und ältere Reports beziehen sich auf den vorherigen Branch-Stand. Für die neu gelieferten Grafiken sind docs/art/EL/eisen/verification.json und public/sprites/manifest-gestalt1-eisen.json maßgeblich.

## Technische Prüfung und Silhouette

Die 3 vorhandenen neuen Assets sind technisch geprüft; ihre aktuellen SHA-256-Werte stimmen mit `verification.json` überein. Vollständiges technisches Paket: **ja**.

Idle-Fläche: **5548 px**, Seq 3: **5434 px**, Seq 4: **4416 px**. Verhältnis: 1.0210× Seq 3 und 1.2563× Seq 4.

Registrierte IoU: **0.616188**. Ziel `< 0.45`: **nicht erreicht**. IoU der unveränderten Zellen: 0.616188.

Vergleich: binäre Alpha-Masken im unverzerrten 96×96-Raster, unten auf y=94 und horizontal mittig registriert; keine Skalierung, Drehung oder Aufweitung für die Messung.

![Vergleich und Bewegungsphasen](preview.png)

![Silhouettenvergleich](silhouetten.png)

## Belegte Sichtprüfung

Die Root-Sichtprüfung umfasst das vollständige neue Kampfblatt und das neue Zugbild. Auch das vorhandene neue Kartenblatt wurde in allen vier Richtungen geprüft.

`visual-review.json` trennt diese Root-Prüfung von den unverändert übernommenen, jeweils mit Quelle benannten Produzentenbewertungen. Offene Qualitäts- und Zielabweichungen bleiben oben ausgewiesen.

## Reproduzierbare technische Prüfung

```sh
python docs/art/EL/eisen/verify.py eisen --root . --reference-root . --write
```

## Produktionsunterlagen und Fortsetzung

[generation.json](generation.json) · [continuation.md](continuation.md) · [prompts.txt](prompts.txt)

Referenz-Commit: `3deb2a5e09a67980e0ebcc4230a2e91a928605cd`.
