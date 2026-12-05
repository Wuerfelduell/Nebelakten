# Eigene Laufblätter, Runde 2: Calderwicker Zirkel und Dunscar

- Erzeugt mit `python3 tools/art/figuren/figuren2.py`. Das Skript nutzt Schablonen, Palette (`manifest-figuren_nachzuegler.json`) und Prüfung von `figuren.py` (Runde 1).
- Raster: 64×128, Reihen unten/links/rechts/oben, je 4 Schritte, Fußlinie y=30.
- Einbau: `FIGUREN_EIGEN2` am Ende von `src/world/assets.js`. Manifest: `manifest-figuren-eigen2.json`. Test: `tests/figuren_eigen2.test.js`.
- Bilder: `python3 tools/art/figuren/vergleich2.py <ref>`.

## Suche

Gesucht habe ich auf zwei Wegen:
- doppelt benutzte Schlüssel in `CHARACTER_SHEETS`, für alle 359 Figuren auf Karten;
- gleiche Umrisse (Alpha-Maske) bei allen 64×128-Blättern. So fallen auch Umfärbungen auf, die unter eigenem Namen liegen.

- **Vier Calderwicker Zirkelfiguren** teilten den Schlüssel mit Einwohnerinnen:
  - Sammlerin Margit Asch und Türsteherin Lene Riegel trugen beide das Blatt der Wäscherin Dora Nell.
  - Waffenwartin Hedda Kling trug das Blatt von Hanna Krell.
  - Letternfrau Ilse Zeile trug das Blatt von Berta Voss.
- **Begleiter der Rivalen**: Sie haben keine Laufblätter. Rivalen und ihr Gefolge erscheinen nur im Begegnungsfenster und im Kampf, nicht als Figur auf einer Karte. Ihr Kampfbild (`enemy_ke_gefolge`) ist seit der Runde „kampf-eigen“ eigen. Die Plätze gingen daher an Dunscar.
- **Dunscar**: sechs Figuren mit umgefärbten Blättern aus anderen Städten:

| NPC | Name | bisher |
|---|---|---|
| ds_waffenhaendlerin | Greta Hask | umgefärbte Griffmacherin (Calderwick) |
| ds_kleiderhaendlerin | Wilma Rook | umgefärbte Wäscherin (Calderwick) |
| ds_kraeuterfrau | Hester Wynn | umgefärbte Marktfrau (Calderwick) |
| dsa_apothekerin | Edda Kalb | umgefärbte Archivdienerin (Calderwick) |
| dsg_naeherin | Lene Faden | umgefärbte Näherin (Briarholt), gleicher Umriss wie Ottilie Fenns altes Blatt |
| dsg_heizer | Bodo Ruß | umgefärbter Aufseher (k3e) |

Jede Figur hat ein Berufsmerkmal:
- Sammelsack
- Melone und Schlüsselbund
- Lederschürze und Degen
- Amulettkette und Setzkasten
- Bündel aus Stockdegen
- Federhut und Hutschachtel
- Kapuzentuch und Kräuterkorb
- heller Kittel, Brille und Arzneiflasche
- Reisetasche und Schal
- kahler Kopf, nackte Unterarme, Ruß und Kohlenschaufel

Neue Spieltexte: keine.

## Sichtprüfung

- Lene Riegel trug zuerst Nachtblau. Die Melone verschwand darauf, und die Figur lag zu nah am Aschehändler aus Runde 1. Jetzt violettgrau.
- Hester Wynn trug zuerst Violett wie Lene Riegel, jetzt Braun.
- Ehrlich: Neben den Codex-Figuren (Bote, Griffmacherin) sind die Blätter größer, frontaler und schlichter. Sie entsprechen dem Stil von Runde 1, nicht ganz dem Codex.

## Noch geteilt, aber gewollt

- Constable Price hat in Kettlegate und Wexmoor dasselbe Blatt (dieselbe Person).
- Das stille Wesen hat auf den drei Spiegelkarten dasselbe Blatt.

## Noch offen (Dunscar intern)

Die Zirkelfiguren des Kalten Ofens, des Stummen Stellwerks und der Salzbünde (`dsz_*`) sind Umfärbungen der Dunscarer Vorratsfiguren `ds_einwohner_1–6` und `k3e_*`. Sie teilen also Umrisse untereinander und mit den Ortskundigen, aber nicht mit Figuren anderer Städte.
