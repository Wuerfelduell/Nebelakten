# Aufnahmen (MP3) statt Notenmusik

Sebs eigene Stücke laufen als MP3 über `MusicSynth._startDatei` (Manifest-Eintrag mit `datei: true`). Regler, „Musik aus“, Blenden und Pause wirken wie bei der Notenmusik. Zwei `<audio>`-Elemente erlauben das Überblenden von einer Aufnahme in die nächste. Ortsmusik merkt sich ihre Stelle und läuft nach einem Kampf dort weiter. Die adaptiven Schichten (Stadtschicht, Herzschlag) liegen nicht über Aufnahmen, weil diese kein Taktraster haben.

Jede Datei: LAME VBR q5, 44,1 kHz, ohne Cover, höchstens 3 MB (`tools/audio/musik/pruefen.mjs`). `volume` gleicht den Pegel an die Notenmusik an: 0,15 bei −15 LUFS der Datei, sonst entsprechend umgerechnet.

| Stück | Datei | Ort |
| --- | --- | --- |
| Foggy Midnight | `foggy_midnight.mp3` | Hauptmenü |
| Wet Cobblestone Streets | `wet_cobblestone_streets.mp3` | Kettlegate bei Tag: Altmarkt, Ashgrove Lane, Kanalhafen, Ankerhof, Nordtor (nachts weiter `kettlegate_nacht`) |
| The Typewriter’s Rhythm | `the_typewriters_rhythm.mp3` | Polizeirevier |
| Candlelit Harbor Tales | `candlelit_harbor_tales.mp3` | Taverne „Zum Ertrunkenen Mond“ |
| Secrets Under the Bridge | `secrets_under_the_bridge.mp3` | Nachtmarkt unter der Krähenbrücke |

Die ersetzten Notenstücke (`kettlegate_tag`, `revier`, `taverne`, `nachtmarkt`) bleiben in der Galerie und als Rückfall erhalten. Originale der Aufnahmen liegen in den Codex-Branches der PRs #449 bis #452.
