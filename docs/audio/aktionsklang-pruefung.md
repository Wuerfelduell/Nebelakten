# Prüfung der Aktionstöne

Stand: Ausgangscommit `adcfdb6d`, 30.11.2026. Nur Effekte und ihre Auslösung; keine Änderungen an Musiknoten oder Spielwerten.

## Ergebnis

- Öffnen/Schließen allgemeiner Fenster, Gegenstände aufnehmen, Aufstieg, Pfadfähigkeiten, Treffer und Ausweichen waren bereits angebunden. Die vorhandenen Zuordnungen bleiben bestehen.
- Im Inventar klang vorher nur der Verband – sogar vor einer abgelehnten Benutzung. Erfolgreicher Verbrauch meldet jetzt `item_used`; Tränke, Verbände und andere Verbrauchsgüter bekommen passende vorhandene Klänge. Ablehnungen melden `ui_fehler`, ohne einen Verbrauch vorzutäuschen.
- Im Kampf erhalten getrunkene Tränke/angelegte Verbände zusätzlich zur Wirkungsanzeige ihren Verbrauchston. Kessel-Ritual und Ritual-Moorwasser behalten ihre eigenen Klänge. Das Kampfmenü meldet Öffnen, Zurück, Bestätigen und Ablehnungen auch bei Tastatur/Gamepad. Schutz und Nervenregeneration ohne eigenen Pfadklang verwenden `buff` bzw. `nerven`.
- Ein tatsächlicher Zielwechsel spielt den neu synthetisierten `ui_ziel`. Wiederholtes Anklicken desselben Ziels bleibt still.
- Die Speichermarke spielt `ui_speichern` nach Erfolg und `ui_fehler` nach Fehlschlag. Gleichartige Meldungen innerhalb von 1,5 Sekunden erzeugen keinen zweiten Ton.
- Enter im Hauptmenü spielte `ui_klick` direkt und erneut durch den ausgelösten Klick. Jetzt spielt nur der Klick-Lauscher. Beim Wechsel zwischen Kindelementen desselben Knopfes wird der Hover-Ton ebenfalls nicht wiederholt.
- `state.sfx(..., { volume: 0 })` verlor vorher die Null und spielte mit Standardlautstärke. Die Null wird jetzt weitergereicht.

## Pegel

Untersucht wurden alle sieben SFX-Manifeste (vorher 487 Einträge einschließlich der doppelten Hammer-ID), die erste OGG-Variante je ID und die Aufrufstellen. Die unten geänderten Effekte wurden zusätzlich in OGG und MP3 decodiert: endliche Samples, hörbares Signal, Spitzen unter 0 dBFS. Keine bytegleichen Dateien unter `public/audio/sfx/` gefunden; das ist kein Nachweis psychoakustischer Verschiedenheit.

RMS über die decodierte Datei, einschließlich ihrer Ausklangzeit, multipliziert mit Manifest-Lautstärke. Master-/Effekte-Regler sind hier nicht eingerechnet. Das ist eine technische Pegelmessung, kein Hörtest. Bewusst leise Hover-/Dialogticks und hervorgehobene Kampf-Warnsignale wurden nicht pauschal normalisiert.

| Effekt | Manifest-Lautstärke | OGG RMS vorher → nachher (dBFS) |
| --- | --- | --- |
| `ui_ziel` | neu → 0,28 | neu → -32.29 |
| `beziehung_hoch` | 0,45 → 0,22 | -19.69 → -25.9 |
| `beziehung_runter` | 0,45 → 0,24 | -20.97 → -26.43 |
| `koop_beitritt` | 0,45 → 0,25 | -20.95 → -26.06 |
| `koop_rufen_zu_zweit` | 0,45 → 0,25 | -19.87 → -24.98 |
| `ui_ende_hell` | 0,45 → 0,22 | -19.43 → -25.64 |
| `ui_fest_banner` | 0,45 → 0,2 | -18.78 → -25.82 |

Generatorwerte und Manifeste stimmen überein. Vorhandene Audiodateien wurden nicht neu codiert; nur `ui_ziel.ogg` und `ui_ziel.mp3` wurden mit `python tools/audio/sfx/generate.py ui_ziel` erzeugt.

## Doppelte und nicht nachweisbar verwendete Einträge

`auktion_hammer` steht in `manifest-sfx.json` (ein Klang, 0,42) und `manifest-sfx2.json` (zwei Varianten, 0,45). Laut bestehendem Test soll sfx2 gewinnen. Bisher entschied die Netzwerk-Reihenfolge. Jetzt entscheidet die deklarierte Reihenfolge in `Audio.kinds`, auch beim erneuten Laden aus dem Cache. Die unnummerierte ältere Datei bleibt aus Kompatibilitätsgründen erhalten.

Die folgenden 57 IDs aus `manifest-sfx3.json` haben keine wörtliche Referenz unter `src/`. Sie bleiben als Prüfkandidaten erhalten: ein Textscan beweist keine vollständige Laufzeit-Erreichbarkeit. Die `pf_<pfad>_schlag`-/`pf_<pfad>_wirken`-Klänge aus sfx7 werden dynamisch zusammengesetzt und sind ausdrücklich keine unbenutzten Effekte. `main.js` lädt aus sfx3 derzeit nur `hg_`, `vm_` und `ui_erfolg`; insbesondere die `vme_`, `fa_` und übrigen `ui_`-Kandidaten sind damit auch nicht geladen.

- **Varrowmouth:** `vm_boot_anlegen`, `vm_zollstempel`, `vm_zollschranke`, `vm_pegeluhr_schlag`, `vm_namenslinie`, `vm_nell_wischt`.
- **Gegner:** `vme_zollgeist_stempel`, `vme_zollgeist_hit`, `vme_zollgeist_fall`, `vme_gezeitenlaeufer_schwall`, `vme_gezeitenlaeufer_hit`, `vme_gezeitenlaeufer_fall`, `vme_salzkruste_schlag`, `vme_salzkruste_bruch`, `vme_salzkruste_fall`, `vme_tauwerk_peitsche`, `vme_tauwerk_fessel`, `vme_tauwerk_fall`, `vme_hafenkraehe_schwarm`, `vme_hafenkraehe_stehlen`, `vme_hafenkraehe_flucht`, `vme_pegelknecht_haken`, `vme_pegelknecht_hit`, `vme_pegelknecht_verstaerkt`.
- **Halbgott:** `hg_trank_4`, `hg_trank_2`, `hg_aufstieg_4`, `hg_form_an`, `hg_form_aus`, `hg_form_schritt`, `hg_furcht_ohnmacht`, `hg_furcht_zoegern`, `hg_grenzwaechter_nebel`, `hg_grenzwaechter_umriss`, `hg_grenzwaechter_schlag`, `hg_grenzwaechter_ende`, `hg_verdauung_50`.
- **Fasserin:** `fa_auftrag_bestellt`, `fa_auftrag_fertig`, `fa_auftrag_misslungen`, `fa_wuerfel`, `fa_hammer`, `fa_uebergabe`, `fa_lohn_zurueck`.
- **Oberfläche:** `ui_brief_an`, `ui_brief_oeffnen`, `ui_haus_tuer`, `ui_tier_ruf`, `ui_auktion_hammer`, `ui_nebelseite_an`, `ui_nebelseite_aus`, `ui_kapitel6`.
- **Bosse:** `wrackmutter_oeffnen`, `leuchtfeuer_kegel`, `leuchtfeuer_zerspringt`, `pegelherrin_eintragen`, `pegelherrin_ende`.

## Regressionen

`tests/audio_actions.test.js` prüft erfolgreichen/abgelehnten Verbrauch, genau einen Titelmenü-Klick, Hover-Grenzen, Lautstärke 0, Kampfmenü-Rückmeldungen, Speicher-Rückmeldungen und die Dateien/Generatorwerte. `tests/audio.test.js` nimmt die bisher separate Audio-Fassaden-Suite in `npm test` auf. Deren veraltete Erwartung ist um den bestehenden Regler `schichten` ergänzt; neue Tests sichern die Manifest-Reihenfolge und gespeicherte Schichtenlautstärken ab.

## Stand der Gesamtprüfung

- 36 gezielte Audio-Tests bestanden; die separate Fassaden-Suite besteht mit 14/14 Tests. Die sfx2-Dateiprüfung besteht mit 120 IDs / 318 Dateien.
- Vollständiger Lauf `NODE_OPTIONS=--max-old-space-size=384 npm test -- --test-concurrency=2`: 1.617 Prüfungen bestanden, vier Testdateien abgebrochen (`alte_spielstaende`, `durchspiel_gesamt`, `k456_durchspiel`, `seq4_rituale`). Kein vollständig grüner Gesamtlauf.
- Der Abbruch von `alte_spielstaende.test.js` ist auch im unveränderten Ausgangscheckout `adcfdb6d` reproduziert. Ein separat gestarteter Test mit 128 MB liefert ausdrücklich einen JavaScript-Heap-Überlauf; andere Versuche enden mit SIGKILL.
- `seq4_rituale.test.js` besteht separat mit 128 MB vollständig (20/20). Die übrigen Abbrüche wurden damit nicht als behoben nachgewiesen.
- Wiederholungen mit serieller Ausführung und anderen Speichergrenzen sowie Node 22.23.5 (wie die CI-Hauptversion) lieferten keinen grünen Gesamtlauf. Der letzte Node-22-Lauf wurde nach mehreren Minuten ohne Fortschritt über die ersten drei Testdateien hinaus abgebrochen.
- `npm run build` wurde in dieser Umgebung ebenfalls vom System beendet. Keine Aussage über einen erfolgreich gebauten Browserstand.

Die Änderungen sind im Branch gesichert. Wegen der Vorgabe „Vor dem PR … alles muss grün sein“ wurde noch kein Pull Request eröffnet. Tests und Spielwerte wurden nicht abgeschwächt, um die Prüfung zu umgehen.
