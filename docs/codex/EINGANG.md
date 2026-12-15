# Codex-Eingang: neue Grafik ins Spiel bringen ohne zentrale Dateien

Lege genau EINE Datei `src/data/codex/<AUFTRAG-ID>.js` an. Das Spiel liest alle Dateien dort automatisch ein. `src/world/assets.js` NICHT ändern.
Nur nötig für NEUE Dateien oder NEUE Zuordnungen. Wer nur vorhandene PNGs überschreibt (gleicher Name, gleiches Raster), braucht keinen Eintrag.

```js
// src/data/codex/JD.js
export default {
  id: 'JD',                                   // = Dateiname
  auftrag: 'Kurzbeschreibung',
  // Schlüssel, die schon existieren, nur mit Absicht überschreiben und hier nennen:
  ersetzt: ['enemy_wx_brandt', 'enc:wx_brandt_rein'],
  sheets: { wx_lok: 'props/wx_lok.png' },                       // Textur-Schlüssel → Datei unter public/sprites/
  figuren: { neue_npc_id: 'neue_npc_id' },                      // NPC-Id → Laufblatt-Schlüssel (in sheets eintragen)
  kampf: {                                                       // Kampfblätter
    enemy_wx_brandt: { datei: 'battle/enemy_wx_brandt.png', zelle: 64, raster: 'standard' },
    // raster: 'standard' | 'boss' (siehe STIL.md). Andere Raster nur mit eigenem aliase-Objekt nach Absprache.
  },
  // raster: 'boss12' (Seb 15.12., feine Bosse): 12x6, Reihe 0 = Ruhe Phase 1/2/3 je 4 Bilder (idle_p1/_p2/_p3), dann attack1 12, attack2 12, special 12, hurt 6, defeated 12.
  kampfEffekte: {                                                // Effekt-Ebene, die über die Figurenzelle hinausragt (nur Bosse)
    enemy_wx_brandt: { datei: 'battle/enemy_wx_brandt_fx.png', zelle: 256 },
    // raster 'fx12' (Standard): 12x3 = attack1, attack2, special, Bild für Bild synchron zur Körperreihe gleichen Namens.
    // Die Figurenzelle (z. B. 128) liegt in der Effektzelle bei versatz (Standard: x = (256-128)/2 = 64, y = (256-128)*3/4 = 96),
    // also 64 px Platz links/rechts, 96 oben, 32 unten. Effekt-Pixel nur außerhalb/über der Figur, die Figur selbst NICHT mitzeichnen.
    // GROSSE Effekte (Seb 15.12., nichts darf an der Zellkante abreißen): zelle 384, raster 'fx6', versatz [192, 224]
    // = 6 Spalten x 6 Zeilen (2304x2304, je Animation zwei Bildzeilen: attack1 0–1, attack2 2–3, special 4–5),
    // Körperzelle 128 bei x 192–319 / y 224–351 → 192 px Platz nach VORN (links, Richtung Ermittler), 64 hinten, 224 oben, 32 unten.
  },
  begegnungen: { wx_brandt_rein: 'enemy_wx_brandt' },          // Begegnungs-Id → Kampfblatt
  kartenfiguren: { neue_begegnung: 'characters/x.png' },        // Kartengegner 16x32
  portraets: { neue_npc_id: 'neue_npc_id_emotions.png' },       // Datei unter public/sprites/portraits/
  hintergruende: { neue_begegnung: 'bg_neu' },                  // Begegnung → battle/bg_neu.png
  orte: { karten_id: 'bg_neu' },                                // Karte → Kampfhintergrund
  nachts: { karten_id: 'bg_neu_nacht' },                       // Karte → Kampfhintergrund nachts (battle/bg_neu_nacht.png)
  extras: ['npc_id'],                                            // Handlungs-Streifen characters/<npc_id>_extra.png (64x32 = 4 Bilder 16x32)
};
```

Prüfung: `node --test tests/codex_eingang.test.js` (Bilder vorhanden, Rastergröße passt, nichts still überschrieben).
