# Varrowmouth: zehn neue Einwohner mit eigenen Laufblättern

- Laufblätter: `python3 tools/art/figuren/vm_figuren.py` (Manifest `manifest-vm-einwohner.json`).
- Einbau: `src/data/varrowmouthEinwohner.js`, registriert am Ende von `assets.js`.
- Englisch: `src/i18n/en/varrowmouth_einwohner.json`, erzeugt aus dem Modul. Der Test prüft, dass Modul und Wörterbuch übereinstimmen.
- Test: `tests/vm_einwohner.test.js`. Bilder: `python3 tools/art/figuren/vergleich_vm.py`.

## Befund

- Die Prämisse traf nicht zu: Alle 23 Varrowmouth-Figuren (`vmn_*`) haben eigene Laufblätter.
  - Geprüft habe ich gleiche Schlüssel und gleiche Umrisse (Alpha-Maske) gegen alle 64×128-Blätter. Keine Figur trägt ein Bild aus einer anderen Stadt.
- Wrackfeld und Grenzzaun waren aber menschenleer, und typische Hafenberufe fehlten. Deshalb gibt es jetzt zehn neue Einwohner mit eigener Figur und je einem Satz.

| Figur | Rolle | Ort | Merkmal |
|---|---|---|---|
| Joss Brack | Fischer | Stegviertel | Südwester, Ölzeug, Fischkorb |
| Ama Sorr | Netzflickerin | Stegviertel | Kopftuch, Netzbündel |
| Hesk Marr | Zöllnerin | Zollhafen | Dienstmütze mit Abzeichen, Messingknöpfe, Zollbuch |
| Kolt Ebber | Schauermann | Zollhafen | Fass auf der Schulter |
| Aldo Fenn | Pegelwärter | Leuchtbank | Mütze, lange Pegelstange |
| Pell Udo | Wrackgänger | Wrackfeld | zerlumpter Mantel, Enterhaken |
| Wren Tally | Muschelsammlerin | Wrackfeld | Eimer mit Muscheln |
| Tobin Lacke | Registerschreiber | Registerkeller | Brille, Tintenflecken, Register |
| Brem Ostley | Zaunwächter | Grenzzaun | Helm, Waffenrock, Spieß |
| Nim Corrow | Schlickläuferin | Schlickgassen | Botentasche, schlammige Beine |

- Neue Spieltexte: zehn Rollen und zehn Sätze. Alle stehen auf Deutsch und Englisch im Wörterbuch; „Gehen.“ ist dort wie bisher „Leave.“
- Sichtbar sind die Einwohner wie alle Varrowmouth-Figuren erst nach der Ankunft (`k6_arrived`).
- Standplatz: freier Boden ringsum, möglichst ein freies 5×5-Feld, Abstand zu Figuren und Objekten. Jede Figur muss vom Eingang erreichbar sein und darf keinen Weg versperren.

## Sichtprüfung

- Die erste Fassung hatte Kopf, Farben und Flächen aus Runde 1. Neben den dunklen, körnigen Codex-Figuren von Varrowmouth wirkte sie fremd.
  - Jetzt: Codex-Palette wie `vmn_*`, schmalerer Kopf (6 statt 8 Pixel), dunklere Rampen, mehr Korn in den Stoffen.
- Der Zaunwächter stand zuerst genau im Tor des Grenzzauns und hätte es versperrt. Jetzt prüft die Platzwahl die Erreichbarkeit, und er steht seitlich davor.
- Ehrlich: Die Codex-Figuren haben lebendigere Posen (Gewicht auf einem Bein, Arme vom Körper weg). Meine stehen frontaler und steifer, und sie sind ein bis zwei Pixel größer.
