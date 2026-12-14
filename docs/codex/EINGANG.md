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
