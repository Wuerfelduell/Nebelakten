# Codex: offene Prompts (Stand 30.11.2026 nachmittags)

Codex arbeitet im **ChatGPT-Projekt mit Repo-Link**, **ohne Projekt-Instructions** (Codex merkt sie sich nicht; Seb 30.11.). Jede Prompt-Datei besteht aus kleinen Blöcken; **ein Block = ein vollständiger Codex-Auftrag mit allen Regeln = ein PR**. Block kopieren, in einen neuen Chat einfügen, beliebig viele gleichzeitig starten. Großes Modell, hoher Aufwand.

| # | Datei | Aufträge |
|---|---|---|
| 1 | `codex_EK_gestalt_seq2_neu.md` – Gestalt Seq 2 | 10 (je Pfad) |
| 2 | `codex_EL_gestalt_seq1_neu.md` – Gestalt Seq 1 | 10 (je Pfad) |
| 3 | `codex_EP_gilden_oberhaeupter.md` – Gilden-Oberhäupter | 10 |
| 4 | `codex_EI_varrowmouth_kampf.md` – VM-Gegner und -Bosse | 10 |
| 6 | `codex_EQ_waechter_je_pfad.md` – Wächter je Pfad | 10 |
| 7 | `codex_ER_wexmoor_akten_enden.md` – Wexmoor-Enden + Fahrschein | 5 |

Prüfung (Maße, Alpha, Farben, Bewegung, Silhouette) und Manifest macht Claude beim Einbau.

**Erledigt** (nach `erledigt/`): EF Kapitelenden (Dunscar eingebaut; Varrowmouth-Bilder lagen schon aus Paket CW vor, eingebunden 01.12.), EJ Gestalt Seq 3 (eingebaut, PR #793), EE und EM (PR #790), EN, EG (ersetzt durch EL), EB, EC, ED, EH. EO läuft im Einbau-Thread. Nächster freier Buchstabe: **ES**.

## Stand 01.12. nachmittags
- EK Seq 2 gemergt: eisen, laterne, kessel, sq_moor, sq_waage (Glüh-Anker entfernt, Schein bleibt). faden, echo aus Sebs Zips eingebaut. Offen: schluessel (Zip-Entwurf ohne Kartenblatt, Fledermausflügel, laut Codex nicht mergefähig), sq_uhr (#874 nur Zugbild); #872/#873 Teilstände; maske #880 (Seb wählte #880, gemergt).
- EL Seq 1: kessel, sq_uhr (PRs), sq_moor, sq_waage, maske, echo, eisen, laterne, schluessel, faden (Zips), alle 10 fertig (`GESTALT_S1` in assets.js ergänzen, sobald weitere kommen).
- EI gemergt: alle sechs normalen Gegner + Elite, Bosse wrackmutter und pegelherrin (`src/data/vmBlaetter.js` + `tools/art/claude_code/ei_manifest.py`). Register (160er, Zip) und Wrackmutter aus Sebs Zips. Offen: leuchtfeuerwaechter.
- ER: Fahrschein und alle 12 Szenen (#899–#902) eingebaut. EI Leuchtfeuerwächter #905, EK Uhr #906 + Schlüssel #904 (Karte/Zug aus #872/#874) eingebaut.

## Einbau (für Claude, nicht an Codex geben)
- **EK/EL:** `_s2`/`_s1` in `public/sprites/{characters,battle,ui}/` überschreiben bzw. anlegen; Stufenwahl über `formStageKeys` in `src/core/Pathways.js`. Für `_s1` prüfen, dass `_still` weiter die Menschenform bleibt.
- **EP:** `BATTLE_SHEETS.enemy_o3_oberhaupt_<p>` (96er, 6×6, Blick links), Manifest selbst schreiben. In `src/data/seqHoch.js` für `o3_<p>_tiefe` statt `o3Sheet(b, pid, true)` den Blattnamen setzen; Zugbilder in `TURN_PORTRAITS`. Die alten `__o3t_`-Blätter bleiben als Rückfall.
- **EQ:** in `src/data/sequenzen.js` (`schwelleEncounter`) `sheet` von `${w.sheet}__w_${pid}` auf `${w.sheet}_${pid}` umstellen, wenn die Datei existiert; Animationen wie `hg_schwellenwaechter`/`hg_grenzwaechter` in `manifest-halbgott.json` (idle_p1–p3). `__wt_`-Varianten prüfen.
- **EI:** normale Gegner: `_neu`-Blätter mit Zelle 96 registrieren (`VM_GEGNER_ZELLE`, `VM_GEGNER_IDS` in `src/world/assets.js`), `sheet` in `src/data/varrowmouth.js` (`vmGegner`) auf `_neu` bzw. `enemy_<id>_elite`. Bosse: `_neu` statt alter Blätter (Register 160er), `VM_PHASE_SHEETS` (PR #747) von `__p2` auf `_p2`, die `phase2`-Reihe beim Phasenwechsel abspielen. Keine Werte ändern.
- **ER:** Szenen nach `public/sprites/ui/scenes/`, die zwölf `k2a_*`-Ids in `ENDING_SCENE_IMAGES` (`assets.js`). Fahrschein-Icon nach `public/sprites/items/`, das Item baut der Thread „Kapitelenden befriedigend machen“.
