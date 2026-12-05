# EK Moor – unvollständiger Arbeitsstand

Erzeugt und gesichert:

- `raw/idle.png`: sechs eigenständig gezeichnete Schwebe-Frames.
- `raw/special.png`: sechs Entfaltungs-Frames.
- `raw/map.png`: sechzehn Karten-Frames, vier Richtungen einschließlich echter Rückseite.
- `docs/art/batch-ek-gestalt2-sq_moor-generation.json`: alle acht tatsächlich verwendeten Prompts; Erfolg oder Sperre je Auftrag.

**Nicht fertig:** Kampf-Reihen attack1, attack2, hurt, defeated und Zugbild. Es wurde bewusst kein vollständiges Kampfblatt aus Ersatz- oder Leihbildern zusammengestellt.

Der integrierte Bildgenerator lehnte diese fünf Aufträge mit HTTP 429, `usage_limit_reached`, Plan `pro`, Fenster 1440 Minuten ab. Gemeldeter Reset: Unix-Zeit 1796123153 = **1. Dezember 2026, 12:05:53 Europe/Vienna** (11:05:53 UTC). Kein erneuter Versuch nach dieser Sperre; kein CLI/API-Ausweichpfad.

Die Referenzen stehen in `/workspace/scratch/d1b193f85112/baseline/public/sprites`; angehefteter Repo-Stand `3deb2a5e09a67980e0ebcc4230a2e91a928605cd`.

Fortsetzung: Fehlende Aufträge anhand ihrer bereits gespeicherten Prompts und `raw/idle.png` als Identitätsreferenz erzeugen. Anschließend frameweise ganzzahlig verkleinern und montieren, das Prüfsystem `ek_pipeline.py` ausführen und visuell kontrollieren. `sq_uhr` ist wegen derselben Sperre noch nicht begonnen.
