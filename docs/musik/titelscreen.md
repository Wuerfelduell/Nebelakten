# Musik für den Titelbildschirm

„Foggy Midnight“ (von Seb selbst gemacht, 2:47) ist die Titelmusik von Nebelakten. Sie läuft im Hauptmenü statt des Notenstücks `titel`; die Notenstücke `titel` und `titel_k6` bleiben in der Galerie.

- Datei: `public/audio/musik/foggy_midnight.mp3`, aus Codex-PR #444 (183 kbit/s, 3,8 MB, mit Coverbild) neu kodiert: LAME VBR q5, 44,1 kHz, ohne Cover und Metadaten, 2,4 MB. Das Original liegt im Branch `codex/titelscreen-musik`.
- Manifest: `manifest-musik-basis.json`, Eintrag `foggy_midnight` mit `datei: true`. `volume` 0,15 gleicht die Aufnahme an die Notenmusik an (Mitschnitt im Browser: Anfang −29,9 LUFS, Notenstücke −30 bis −32 LUFS).
- Abspielen: `MusicSynth._startDatei` streamt die Datei über ein `<audio>`-Element und leitet es über den Musikbus. Dadurch wirken Lautstärkeregler, „Musik aus“, Blenden und Pause wie bei den Notenstücken, auch auf iOS, wo `element.volume` nicht geht.
- Autoplay: `MusicDirector.start()` ruft in der ersten Eingabe `synth.entsperren()` auf. Das spielt kurz Stille auf dem Element, danach darf es auch Safari ohne Geste starten.
- Schleife: Das Stück klingt am Ende aus (letzter Schlag bei 2:42, danach Hall bis −50 dB). Nach 2 s Stille (`pause` im Manifest) beginnt es von vorn.
