# Codex-Runde 14: was noch offen ist (Stand 30.11.2026 mittags)

Codex arbeitet **ohne Repo**: Prompt-Datei einfügen, **genau die oben im Prompt genannte Zip** hochladen (alle in `codex-grok-prompts/pixel-art/vorlagen/`). Codex liefert nur Bilder, den Einbau macht Claude. Erst Probe, dann der Rest.

| # | Prompt | Hochladen | Codex | Probe zuerst | Bilder |
|---|---|---|---|---|---|
| 1 | `codex_EI_varrowmouth_kampf.md` – 6 VM-Gegner + 6 Elite größer, 4 Bosse mit Phase-2-Blatt | `vm-kampf-vorlagen.zip` | groß, mittel | Salzkruste normal + Elite | 20 |
| 2 | `codex_EF_kapitelenden.md` – Endbilder Dunscar (4) und Varrowmouth (4) | `enden-vorlagen.zip` | groß, mittel | k3_feierabend | 8 |
| 3 | `codex_EE_kopfgeld.md` – 4 Kopfgeldziele Calderwick | `kopfgeld-vorlagen.zip` | klein, niedrig | Aschmann | 4 |

## Schon geliefert oder entfallen
- **EB** Rivalen: geliefert (PR #783 und #785, Einbau offen).
- **EC** Koop-Rivalen: geliefert als PR #786, von Seb geschlossen.
- **EH** Maud/Oda: geliefert (PR #782, Einbau offen).
- **ED** Logo: eingebaut (PR #778).
- **EG** Seq-1-Gestalt: **entfällt**, ersetzt durch EL aus Runde 15.
- **DZ/EA**: erledigt (Ordner `erledigt/`); DZ-Laterne neu als PR #781.

## Einbau (für Claude, nicht an Codex geben)
- **EI:** normale Gegner: `_neu`-Blätter mit Zelle 96 in `src/world/assets.js` registrieren (`VM_GEGNER_ZELLE`, `VM_GEGNER_IDS`), `sheet` in `src/data/varrowmouth.js` (`vmGegner`) auf `_neu` bzw. `<id>_elite` auf `enemy_<id>_elite`. Bosse: `_neu` statt alter Blätter (Register 160er), `VM_PHASE_SHEETS` (PR #747) von `__p2` auf die neuen `_p2` umstellen, die `phase2`-Reihe beim Phasenwechsel abspielen. Manifest selbst schreiben. Keine Werte ändern.
- **EF:** acht PNGs nach `public/sprites/ui/endings/`, `ENDING_IMAGES` in `assets.js` ergänzen. Vorher prüfen, ob der Thread „Kapitelenden befriedigend machen“ die Dunscar-Enden geändert hat.
- **EE:** Blätter nach `public/sprites/battle/`, in `assets.js` registrieren (96er, Blick links), `sheet` in `src/data/calderwickStory.js` (`kopfgeldKampf`) auf `enemy_k4s_kg_<name>`. Hinweis: `src/data/gegnerBeyonder.js` gibt Aschmann Eisen- und Hollin Waage-Fertigkeiten, die Geschichte sagt Kessel und Eisen; beim Einbau angleichen.
