# Nebelakten

Ein 2D-Pixel-Mystery im Browser, top-down und düster: Nebel, Gaslaternen, eine viktorianisch-okkulte Welt.
Du ermittelst, sammelst Quellen, verknüpfst Hinweise zu Schlussfolgerungen und folgst als Pfadgänger einem von zehn okkulten Pfaden. Welt, Figuren und Orte sind eigenständig.

**Online spielen:** https://wuerfelduell.github.io/Nebelakten/ · *English version below: [English](#english)*

Läuft am Rechner mit Tastatur oder Gamepad und am Handy per Touch. Deutsch und Englisch sind im Titel- und
Pausenmenü umschaltbar. Du kannst lokal zu zweit an einem Gerät oder im eigenen Online-Koop per Raumcode spielen. Für den lokalen Koop ist Splitscreen vorgesehen. Zum Teilen einer lokalen Partie über Steam empfehlen wir zusätzlich Remote Play Together.

## Early Access

Zum Start spielst du Kapitel 1 bis 3 in **Kettlegate**, **Wexmoor** und **Dunscar**, insgesamt rund 20 Spielstunden. Nach dem Kampf gegen Starling am Endbahnhof von Dunscar siehst du den Hinweis „Early-Access-Inhalt endet hier“.

Auf der [Roadmap](docs/steam/early_access.md#roadmap) stehen zuerst Kapitel 4 und 5, dann Kapitel 6 und 7 bis Varrowmouth. Auch die hohen Sequenzen 4 bis 1 und Sequenz 0 sind für die weitere Entwicklung vorgesehen.

Ehrlicher Stand je Bereich, mit allem, was noch fehlt: [docs/FEATURES.md](docs/FEATURES.md).
Entwürfe für Store-Texte und Early-Access-Fragen: [docs/steam/](docs/steam/).

## Die Kapitel zum Start

| Kapitel | Ort | Worum es geht |
|---|---|---|
| 1 | **Kettlegate** | Am Polizeirevier beginnt der Fall des verschwundenen Lampenanzünders. Weitere Akten führen zu gestohlenen Stimmen und Professor Starling. |
| 2 | **Wexmoor** | In der Moorstadt ermittelst du in neuen Fällen und stößt auf eine Gilde und das Nebelherz. |
| 3 | **Dunscar** | In der Bergbau- und Bahnstadt führen Spuren zu Starlings Bahnsteig. Unterwegs kannst du den Nachtzug untersuchen. |

## Spielprinzip

- **Ermitteln:** Hinweise in der Welt (funkelnde Stellen), in Gesprächen und Akten. Eine Information mit einer
  Quelle ist eine *Vermutung*, ab zwei unabhängigen Quellen *sehr wahrscheinlich*. Nicht alles stimmt, auch die
  Polizei irrt. Im Notizbuch werden zwei Informationen zu einer Schlussfolgerung verknüpft (`V`, ab Wexmoor auch
  Auto-Verknüpfen mit `A`). Für eine gute Auflösung braucht man gesicherte Schlussfolgerungen.
- **Ansehen** bei der Polizei öffnet Akten, Dialogoptionen und Abkürzungen. **Beziehungen** zu Figuren
  (feindselig, neutral, freundlich) ändern sich durch Gespräche, Aufträge und Geschenke.
- **Pfade und Sequenzen:** zehn Pfade (Laterne, Faden, Maske, Echo, Kessel, Eisen, Schlüssel, Waage, Moor, Uhr),
  im Startumfang von Sequenz 9 bis 5. Formel kaufen oder finden, Zutaten sammeln, am Braukessel brauen, trinken und den Trank
  durch pfadgerechtes Handeln **verdauen**. Ab Sequenz 6 wird das Verdauen je Stufe deutlich langsamer.
  Zu viel **Unruhe** führt zum Kontrollverlust und kann deine Ausrüstung korrumpieren.
- **Kampf:** rundenbasiert mit Timing. Im goldenen Bereich zuschlagen, beim gegnerischen Ring ausweichen oder
  parieren, Aufladeschläge, Flächenangriffe, Gruppen von bis zu drei Gegnern. Konzentration bezahlt
  Fertigkeiten, Nerven begrenzen sie. Auf Albtraum kostet eine Niederlage den Spielstand.
- **Welt:** Tag/Nacht mit Jahreszeiten, Wetter und Nebelnächten, dynamisches Licht, Einwohner mit Tagesabläufen
  und Geplauder, Händler, Pfandleiher, Zirkeltreffen mit Auktionen, eigenes Haus und Lager, Tragkraft,
  Begleiter-Gespräche am Feuer, Träume, Rivale auf dem eigenen Pfad, Nebenaufgaben, Geheimschrift,
  Bestiarium als Wegweiser, Zeitungen, die auf die eigenen Taten reagieren, und Post.
- **Einstieg:** Ein neues Spiel beginnt direkt mit dem ersten Fall. Holts Kampftraining kommt erst, wenn zum
  ersten Mal Gefahr droht (der alte Einstieg mit Training zuerst bleibt für Playtests über `?einstieg=training`).
- **Komfort:** vier Schwierigkeitsgrade, Lexikon der Spielsysteme, Auftragstagebuch mit Zielen auf der Karte,
  eigene Kartenmarkierungen, Fotomodus, Chronik und Galerie, Tasten und Gamepad frei belegbar,
  Barrierefreiheit (Textgröße, Farbhilfe, hoher Kontrast, Kampftempo, Lesezeit, Wackeln und Blitze dämpfen,
  Klang-Hinweise).
- **Spielstände:** drei Speicherplätze im Browser (localStorage), automatisch gespeichert, mit Sicherungen vor
  Bossen und Ritualen. Mit Konto zusätzlich in der Cloud (Supabase, siehe [docs/konto-cloud.md](docs/konto-cloud.md)).
  Den Datei-Export gibt es seit PR #869 nicht mehr.

## Steuerung

| Spieler 1 | Wirkung |
|---|---|
| `WASD` (allein auch Pfeiltasten) | laufen |
| `E` | untersuchen, sprechen, weiter |
| `Q` | Geistsicht (Aura um Pfadgänger, verborgene Spuren; kostet Nerven) |
| `J` / `Tab` | Notizbuch (`V` verknüpfen, `A` Auto-Verknüpfen) |
| `I` | Inventar |
| `P` | Pfad: Sequenz, Verdauung, Unruhe, Fähigkeiten, Formeln |
| `1`–`9` | Welt-Fähigkeiten aus der Schnellleiste; im Dialog Antwort wählen |
| `R` | Ausrüstungs-Set wechseln |
| `G` / `V` | in Fenstern Spieler wechseln / verknüpfen bzw. verkaufen |
| `M` | auf der Stadtkarte: eigene Markierung setzen |
| `K` | Fotomodus |
| `N` | Playtest-Notiz (mit `?playtest=1`) |
| `Esc` | Pausenmenü (Spieler 2, Online zu zweit, Optionen, Spielstände) |
| Kampf: `1`–`4` | Angriff, Fertigkeiten, Gegenstände, Flucht |
| Kampf: `E` | Takt beim eigenen Angriff |
| Kampf: `Leertaste` / `F` | ausweichen / parieren |

| Spieler 2 | Wirkung |
|---|---|
| Pfeiltasten / Gamepad-Stick | laufen |
| `Enter` / Gamepad `A` | untersuchen, sprechen, aufheben |
| `I`, dann `G` / Gamepad `Y` | eigenes Inventar |
| Ziffernblock `1`–`9` | Welt-Fähigkeiten |
| Ziffernblock `0` / Gamepad `B` | Geistsicht |
| Ziffernblock `+` | Ausrüstungs-Set |
| Kampf: `Enter` | Takt |
| Kampf: `←` / `→` (Gamepad `X` / `B`) | ausweichen / parieren |

Alle Tasten lassen sich unter Optionen → Tastenbelegung ändern, das Gamepad je Spieler ebenso. Allein spielt
das erste Gamepad Spieler 1.

Am Handy: Tippen zum Hinlaufen und Interagieren, Knöpfe für Menüs und Kampf, Vollbild über das Menü
(am iPhone „Zum Home-Bildschirm“).

### Zu zweit an einem Gerät

Spieler 2 kommt über das Pausenmenü (`Esc`) dazu, mit eigener Figur, eigenem Pfad, Leben, Nerven, Inventar und
Waffe. Geld, Ansehen und Fälle gehören dem Ermittler (Spieler 1). Im Kampf handeln beide nacheinander, und jeder
wehrt die Schläge gegen sich selbst ab. Für die Steam-Startfassung ist Splitscreen vorgesehen.

### Online zu zweit

Der Gastgeber öffnet im Pausenmenü „Online zu zweit“ einen Raum und nennt den Code (oder lädt einen Freund ein).
Der Gast tritt im Hauptmenü unter „Zu zweit spielen → Online beitreten“ bei und spielt Spieler 2. Technisch sieht
der Gast einen Videostrom des Gastgebers und schickt seine Eingaben zurück (Supabase Realtime zum Verbinden,
WebRTC für Bild, Ton und Eingaben). Einzelheiten und Grenzen: [docs/online-koop.md](docs/online-koop.md),
[docs/freunde.md](docs/freunde.md).

## Lokal starten

1. [Node.js](https://nodejs.org) 20 oder neuer installieren.
2. Im Projektordner einmalig `npm install`.
3. `npm run dev` und http://localhost:5173 öffnen. Änderungen erscheinen sofort.

| Befehl | Wirkung |
|---|---|
| `npm run dev` | Entwicklungsserver (Vite) |
| `npm test` | alle Tests (`node --test tests/*.test.js`): Datenprüfung, Kampf- und Balanceregeln, Fälle über die echten Dialoge durchgespielt, Übersetzungen |
| `npm run build` | fertiges Spiel nach `dist/` |
| `npm run preview` | den Build lokal ansehen |
| `npm run rauchtest` | kurzer Browser-Test: Titel, neues Spiel, Training, Kampf, Speichern/Laden, Koop (nach `npm run build`) |
| `npm run durchspiel` | Bot spielt die ganze Hauptgeschichte im Browser durch (K1 Kettlegate bis K7 Varrowmouth) und meldet Abstürze, Sackgassen und kaputte Texte; Bericht in `durchspiel-ergebnis/` (nach `npm run build`, Optionen `--seed 3 --pfad maske --koop`) |
| `npm run durchspiel:node` | derselbe Bot ohne Browser, schneller (`--seeds 1,2,3 --pfad eisen,laterne --koop`) |
| `npm run speichertest` | derselbe Bot, speichert alle 2 Runden, lädt frisch und spielt mit dem geladenen Stand weiter; meldet, was beim Laden verloren geht (`--seeds 1,2 --pfad eisen --koop --alle 2`) |

Zum Testen gibt es Startparameter für einzelne Kapitel, z. B. `?varrowmouth=1`, `?varrowmouth=hafen` oder
`?aufstieg=calderwick&pfad=eisen&koop=1` (siehe `src/core/Teststart.js`). Für Playtests: `?playtest=1`
(Notizen mit `N`, Paket-Export), Anleitung in [docs/playtest/](docs/playtest/README.md).

## Deployment

`.github/workflows/deploy.yml` testet und baut jeden Pull Request. Jeder Push auf `main` wird zusätzlich auf
GitHub Pages veröffentlicht (Einstellung: Repository → Settings → Pages → Source „GitHub Actions“).
`rauchtest.yml` prüft jeden Pull Request im Browser. `durchspiel.yml` lässt den Bot bei jedem Pull Request und jede
Nacht (mit wechselndem Startwert und Pfad, nachts auch zu zweit) die ganze Geschichte durchspielen, dabei speichern und laden.

Technischer Stand der Steam-Fassung und ihrer Plattformfunktionen: [docs/FEATURES.md](docs/FEATURES.md).

## Technik und Aufbau

- [Phaser 3](https://phaser.io) (WebGL) und [Vite](https://vitejs.dev). Spielauflösung 480×270, ganzzahlig
  hochskaliert, damit die Pixel scharf bleiben. Licht über eine Dunkelheitsebene, Nebel darunter.
- Die Oberfläche (HUD, Dialoge, Notizbuch, Menüs) ist HTML/CSS über dem Canvas.
- Musik ist kein Audiomaterial, sondern Notendaten (JSON), die zur Laufzeit synthetisiert werden.
- Übersetzung: Inhalte sind deutsch, `src/core/I18n.js` übersetzt den angezeigten Text über die Wörterbücher in
  `src/i18n/en/*.json` (Begriffe: `src/i18n/GLOSSAR.md`). Neue Texte brauchen immer auch einen englischen Eintrag.

```
src/
  main.js            Start, Skalierung, Spielstände, Test-Startparameter
  core/              Spielregeln ohne Phaser, in Node testbar (GameState, Combat, Pathways, Seq4/Seq5/SeqHoch,
                     Koop, Clock, Wetter, Rivale, Erfolge, I18n, MusicSynth …)
  world/             Szenen und Darstellung (WorldScene, CombatScene, Lighting, Stadtleben je Kapitel,
                     assets.js für die PNG-Zuordnung, textures.js für prozedurale Platzhalter)
  ui/                Ui.js mit Teil-Klassen (UiHud, UiDialog, UiNotizbuch, UiKampf …), Hauptmenü, Fotomodus,
                     Chronik, Galerie, Lexikon, Konto/Freunde, Playtest
  net/               Online-Koop (Signal, WebRTC, UI-Spiegel), Cloud-Speicher, Freunde
  data/              alle Inhalte: JSON (Fälle, Dialoge, Karten, Gegner, Gegenstände, Pfade) und JS-Pakete je
                     Kapitel; buildContent.js / index.js setzen sie zusammen
    packs/           Inhaltspakete (Kapitelakten k2_…–k6_…, Nebenaufträge, Sequenzen, Koop, Lore …)
  i18n/en/           englische Wörterbücher
public/sprites/      Pixel-Art (PNG + Manifeste)
tests/               Testsuite für `npm test`
docs/                Feature-Liste, Screenshots, Story-Texte, Grafik- und Audio-Vorgaben (art, audio, story),
                     Playtest-Paket (playtest), Balance-Berichte (balance), Supabase-SQL (supabase)
tools/               Hilfsskripte (siehe unten)
```

### Inhalte bearbeiten

Inhalte liegen in `src/data/`. Bedingungen und Effekte heißen überall gleich, etwa `requires_clues`,
`requires_likely`, `requires_flags`, `requires_honor`, `requires_items` bzw. `gives_clues`, `sets_flags`,
`start_quests`, `gives_items`, `combat`, `ending`, `nerves`, `unruhe`. `npm test` meldet kaputte Verweise und
prüft, dass die Fälle lösbar bleiben.

Neue Grafik: PNG nach `public/sprites/` legen und in `src/world/assets.js` dem Texture-Key zuordnen. Alles ohne
PNG zeichnet `textures.js` prozedural.

### Werkzeuge (`tools/`)

| Skript | Zweck |
|---|---|
| `verweise.mjs` | prüft alle ID-Verweise zwischen den Daten |
| `sackgassen.mjs` | sucht Sackgassen in Aufträgen und Fällen |
| `i18n-extract.mjs` | listet fehlende englische Texte (`--stats`, `--out datei.json`) |
| `i18n-sichtbar.mjs` | prüft per Playwright gegen den laufenden Dev-Server, ob Oberfläche, Orte und Dialoge vollständig übersetzt sind |
| `i18n-*.mjs` | Übersetzungshelfer für einzelne Kapitel und Pakete |
| `sim/` | Balance- und Pfad-Simulationen |
| `art/`, `vm/`, `ds_boden.py` | Grafik per Skript (Figuren, Icons, Karten, Kulissen) |
| `audio/` | Musik- und Klangdaten |
| `packs/` | Abgleich von Inhaltspaketen |

## Alter Stand

Vor dem Umbau war dieses Repository ein 3D-RPG in Godot („Baldur's Gate“-inspiriert). Es steckt vollständig
in der Git-Historie (letzter Commit davor: `673ace7`).

---

## English

**Nebelakten** (“Fog Files”) is a 2D pixel-art mystery game that runs in the browser: top-down, foggy, gaslit, a
Victorian-occult world of its own. You investigate cases, weigh sources, link clues into conclusions, and follow one
of ten occult paths as a Pathwalker.

**Play online:** https://wuerfelduell.github.io/Nebelakten/ (switch to English in the title or pause menu).
Keyboard, gamepad or touch. Play solo, with a partner on one device or via the game’s own online co-op using a room code. Split-screen is planned for local co-op. To share a local game through Steam, we also recommend Remote Play Together.

### Early Access

At launch you play Chapters 1 to 3 in **Kettlegate**, **Wexmoor** and **Dunscar**, around 20 hours in all. After the fight against Starling at the Dunscar terminus, you see the message “Early Access content ends here”.

Chapters 4 and 5 come first on the [roadmap](docs/steam/early_access.md#roadmap), followed by Chapters 6 and 7, taking the story to Varrowmouth. The higher Sequences from 4 to 1 and Sequence 0 are also planned for later development.

Honest per-feature status (German): [docs/FEATURES.md](docs/FEATURES.md). Store text drafts: [docs/steam/](docs/steam/).

### Chapters at launch

| # | Place | What it is about |
|---|---|---|
| 1 | **Kettlegate** | The case of the missing lamplighter begins at the police station. Further files lead you to stolen voices and Professor Starling. |
| 2 | **Wexmoor** | You investigate new cases in the marsh town and encounter a guild and the Fog Heart. |
| 3 | **Dunscar** | In the mining and railway town, leads take you to Starling’s platform. Along the way, you can investigate the night train. |

### How it plays

- **Investigate:** a fact with one source is a *guess*, two independent sources make it *very likely*. Sources can be
  wrong, the police too. Link two facts into a conclusion in the notebook (`V`, or auto-link with `A` from Wexmoor onwards). Well-supported conclusions help you solve a case.
- **Reputation and relationships:** police reputation opens files, dialogue options and shortcuts. Conversations, jobs and gifts change how people feel about you.
- **Paths and Sequences:** ten paths (Lantern, Thread, Mask, Echo, Cauldron, Iron, Key, Scale, Moor, Clock), from Sequence 9 to 5 at launch. Find or buy a formula, gather ingredients, brew the potion and digest it by acting in line with your path. Digestion slows from Sequence 6. Too much unrest leads to loss of control and can corrupt your equipment.
- **Combat:** turn-based attacks with timing, dodges, parries, charged strikes, area attacks and groups of up to three enemies. Skills use focus and depend on your nerves. On Nightmare, defeat costs you your save.
- **World:** day and night, seasons, weather, fog nights, dynamic lighting and townsfolk with daily routines. Visit traders, pawnbrokers and circle auctions. There are houses and storage, carrying limits, fireside conversations, dreams, a rival on your path, side quests, ciphers, a bestiary, newspapers that react to your deeds, and post.
- **Getting started:** a new game opens with the first case. Holt offers combat training when danger first arises. The training-first opening is available for playtests with `?einstieg=training`.
- **Comfort and accessibility:** four difficulty levels, a glossary, a quest journal with map objectives, custom map markers, photo mode, chronicle and gallery. Remap keys and gamepads, adjust text size, contrast, colour assistance, combat speed and reading time, reduce shake or flashes, or enable sound cues.
- **Saves:** three local slots in the browser, autosaves and backups before bosses and rituals. An account adds [cloud saves](docs/konto-cloud.md).

### Playing together

Player 2 joins from the pause menu and has their own character, path, health, nerves, inventory and weapon. Money, reputation and cases stay with Player 1. In combat you take turns and defend against attacks directed at your character.

For online co-op, open a room from the pause menu and share the code or invite a friend. The guest joins from the main menu, sees the host’s stream and controls Player 2. See the [online co-op guide](docs/online-koop.md) and [friends guide](docs/freunde.md) for details.

### Run locally

Node.js 20+, then `npm install` and `npm run dev` (http://localhost:5173). `npm test` runs the test suite,
`npm run build` builds to `dist/`. Commands and tools are listed in the German section above.

Tech: Phaser 3 + Vite, 480×270 integer-scaled, HTML/CSS UI on top of the canvas, music stored as note data and
synthesised at runtime. Content is written in German; `src/i18n/en/*.json` holds the English dictionaries.
