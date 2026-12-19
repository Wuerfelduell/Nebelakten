# Aufnahmen (MP3) statt Notenmusik

Sebs eigene Stücke laufen als MP3 über `MusicSynth._startDatei` (Manifest-Eintrag mit `datei: true`). Regler, „Musik aus“, Blenden und Pause wirken wie bei der Notenmusik. Zwei `<audio>`-Elemente erlauben das Überblenden von einer Aufnahme in die nächste. Ortsmusik merkt sich ihre Stelle und läuft nach einem Kampf dort weiter. Die adaptiven Schichten (Stadtschicht, Herzschlag) liegen nicht über Aufnahmen, weil diese kein Taktraster haben.

Jede Datei: LAME VBR q5 (lange Stücke q6), 44,1 kHz, ohne Cover, höchstens 3,3 MB (`tools/audio/musik/pruefen.mjs`). `volume` gleicht den Pegel an die Notenmusik an: 0,15 bei −15 LUFS der Datei, sonst entsprechend umgerechnet.

| Stück | Datei | Ort |
| --- | --- | --- |
| Foggy Midnight | `foggy_midnight.mp3` | Hauptmenü |
| Wet Cobblestone Streets | `wet_cobblestone_streets.mp3` | Kettlegate bei Tag: Altmarkt, Ankerhof, Nordtor (nachts weiter `kettlegate_nacht`) |
| The Typewriter’s Rhythm | `the_typewriters_rhythm.mp3` | Polizeirevier |
| Candlelit Harbor Tales | `candlelit_harbor_tales.mp3` | Taverne „Zum Ertrunkenen Mond“ |
| Secrets Under the Bridge | `secrets_under_the_bridge.mp3` | Nachtmarkt unter der Krähenbrücke |
| Ashgrove Lane (Suno 01) | `ort_ashgrove.mp3` | Ashgrove Lane, Tag und Nacht |
| Ruine von St. Ebba (Suno 02) | `ort_ebba.mp3` | Ruine von St. Ebba |
| Kanalhafen und Lagerhaus 7 (Suno 03) | `ort_kanalhafen.mp3` | Kanalhafen (Tag und Nacht), Lagerhaus 7 |
| Lumen-Theater (Suno 04) | `ort_theater.mp3` | Lumen-Theater |
| Glockengießerei Brannock (Suno 06) | `ort_giesserei.mp3` | Glockengießerei Brannock |
| Villa Ashcombe (Suno 07) | `ort_ashcombe.mp3` | Ballsaal der Villa Ashcombe |
| Kontor Thorne (Suno 08) | `ort_thorne.mp3` | Kontor Thorne am Altmarkt |
| Waisenhaus (Suno 09) | `ort_waisenhaus.mp3` | Waisenhaus St. Brigid |
| Sternwarte (Suno 10) | `ort_sternwarte.mp3` | Sternwarte am Krater |

Die neun Ortsstücke stammen aus Codex-PR #455 (`suno_song_01` bis `10`). Sie waren sehr laut ausgesteuert (−8 bis −10 LUFS) und sind beim Kodieren auf −15 LUFS gebracht worden. Am Ende liegt eine Ausblende von 0,8 s, weil mehrere Aufnahmen hart am Schnitt enden. Nummer 05 und 06 sind dasselbe Stück, eingebaut ist 06. Haus Vey (Nummer 12) folgt noch.

Die ersetzten Notenstücke (`kettlegate_tag`, `revier`, `taverne`, `nachtmarkt`) bleiben in der Galerie und als Rückfall erhalten. Originale der Aufnahmen liegen in den Codex-Branches der PRs #449 bis #452.
