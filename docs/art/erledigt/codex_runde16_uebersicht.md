# Codex-Runde 16 (30.11.2026): Reihenfolge

Codex arbeitet **ohne Repo**: Prompt-Datei einfügen, **genau die oben im Prompt genannte Zip** hochladen (alle in `codex-grok-prompts/pixel-art/vorlagen/`). Codex liefert nur Bilder, den Einbau macht Claude. Erst Probe, dann der Rest.

| # | Prompt | Hochladen | Codex | Probe zuerst | Bilder |
|---|---|---|---|---|---|
| 1 | `codex_EP_gilden_oberhaeupter.md` – die zehn Gilden-Oberhäupter der Seq-3-Pfadorte als Menschen-Bosse | `oberhaeupter-vorlagen.zip` | groß, mittel | Großlampenmeister + Zeitmeister | 20 |
| 2 | `codex_EQ_waechter_je_pfad.md` – Schwellen- und Grenzwächter je Pfad (Pfadsiegel, eigener Schattenumriss) | `waechter-vorlagen.zip` | klein, mittel | beide Laternen-Wächter | 20 |
| 3 | `codex_ER_wexmoor_akten_enden.md` – 12 Abschlussbilder der Wexmoor-Nebenakten + Starlings Fahrschein | `wexmoor-enden-vorlagen.zip` | klein, mittel | Tinte, offenes Ende | 14 |

Summe: 54 Bilder. **Warum diese drei:** Sie machen die hohen Sequenzen bedeutsamer (Woche-1-Punkt „High-Seq fühlt sich nach Pflicht an“): Heute kämpft das Gilden-Oberhaupt als umgefärbtes Monster aus einem anderen Gebiet, und die Ritualwächter sind für alle Pfade dieselbe Figur in anderer Farbe mit leerem Brustrahmen. Die Wexmoor-Nebenakten sind die letzten Enden ohne Bild. Der Fahrschein ist Sebs geheime Belohnung aus dem neuen Dunscar-Kampf.

## Abgleich (nichts doppelt)
- Offen aus Runde 15: EJ, EK, EL (Gestalt), EM (Starling, Lieferung wird geprüft), EN (Steam: zweite Runde abgenommen).
- Offen aus Runde 14: EI, EF, EE. EO (Koop-Rivalen neu) läuft im Einbau-Thread mit eigener Nachbesserung, darum hier nicht.
- **Nicht in dieser Runde:** Narbe aus Licht (Code-Effekt reicht), Seq 0 (erst nach Launch), Pfadviertel-Grundgegner (`__o3_`) und die letzten Leihgruppen aus `skriptSheets.js` (viele, wenig sichtbar). Nächster freier Buchstabe: **ES**.

## Einbau (für Claude, nicht an Codex geben)
- **EP:** `BATTLE_SHEETS.enemy_o3_oberhaupt_<p>` (96er, 6×6, Blick links), Manifest selbst schreiben. In `src/data/seqHoch.js` für `o3_<p>_tiefe` statt `o3Sheet(b, pid, true)` den Blattnamen setzen; Zugbilder in `TURN_PORTRAITS`. Die alten `__o3t_`-Blätter bleiben als Rückfall.
- **EQ:** in `src/data/sequenzen.js` (`schwelleEncounter`) `sheet` von `${w.sheet}__w_${pid}` auf `${w.sheet}_${pid}` umstellen, wenn die Datei existiert; Animationen wie `hg_schwellenwaechter`/`hg_grenzwaechter` in `manifest-halbgott.json` (idle_p1–p3). `__wt_`-Varianten prüfen, wofür sie genutzt werden.
- **ER:** Szenen nach `public/sprites/ui/scenes/`, in `ENDING_SCENE_IMAGES` (`assets.js`) die zwölf `k2a_*`-Ids eintragen. Fahrschein-Icon nach `public/sprites/items/`, das Item selbst baut der Thread „Kapitelenden befriedigend machen“.
