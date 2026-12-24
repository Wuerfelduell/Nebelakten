# Online-Koop

Zwei Rechner, ein Spielstand: Der **Host** spielt Spieler 1 auf seinem Spielstand, der **Gast** steuert Spieler 2 übers Internet.
Im Spiel selbst gilt alles vom lokalen Koop (eigene Figur, eigenes Inventar, eigener Pfad, Kampf zu zweit, Splitscreen in Calderwick).

## So geht's

1. Host: im Spiel `Esc` → **Online zu zweit** → **Raum öffnen**. Ein Code aus fünf Zeichen erscheint (z. B. `K7QMR`).
2. Gast: Hauptmenü → **Zu zweit spielen** → **Online beitreten** → Code eintippen → **Beitreten**.
3. Sobald die Verbindung steht, wird Spieler 2 beim Host automatisch hinzugefügt. Der Gast sieht das Bild des Hosts.

Steuerung des Gastes (wie Spieler 1): `WASD`/Pfeile laufen · `E` handeln · `Q` Geistsicht · `I` Inventar · `J` Notizbuch ·
`P` Pfad · `1`–`9` Welt-Fähigkeiten · `0` Gestalt · `R` Ausrüstungs-Set · Kampf: `E` Takt, `Leertaste` ausweichen, `F` parieren,
`1`–`4` Menü · Fenster: Maus oder Tasten · Gamepad wie im lokalen Koop.

## Technik

- `src/net/Signal.js`: Treffpunkt über **Supabase Realtime Broadcast** im Projekt *Diceduel* (Würfelduell). Kanal
  `nebelakten-koop-<CODE>`, **keine Tabellen, keine Migrationen**, nur der öffentliche *publishable key* (`src/net/config.js`).
  Über den Treffpunkt laufen nur die paar Nachrichten zum Verbindungsaufbau (join, offer, answer, ice). Netzwege (ICE) werden
  alle 200 ms gebündelt, damit Supabase sie nicht drosselt.
- `src/net/Online.js`: danach eine **direkte WebRTC-Verbindung**. Der Host kopiert das 480×270 große Spielbild vor der Videocodierung normalerweise auf 960×540. Bei anhaltend niedriger Host-Bildrate wechselt das nächste veränderte Bild auf 480×270. Auf direktem Weg darf der Sender bis zu 4 Mbit/s nutzen.
  Die erste Änderung der Oberfläche nach einer Pause geht sofort an den Gast. Weitere Änderungen werden im Abstand von mindestens 33 ms zusammengefasst. Neue Gäste können eine einzelne geänderte Ebene empfangen, ältere erhalten vollständige HTML-Stände. Der Gast gleicht die Knoten über `src/net/morph.js` an und überträgt Tasten, Gamepad und Klicks.
- `src/net/keys.js`: übersetzt die Tasten des Gastes beim Host in die Tasten von Spieler 2 (Pfeile, Enter, Ziffernblock), je
  nachdem, ob gerade Welt, Kampf oder ein Fenster offen ist. Der Host entscheidet alles (host-authoritative), es gibt keinen
  zweiten Spielstand.
- Während der Gast verbunden ist, steuern die Pfeile/Enter/Ziffernblock des Hosts Spieler 2 nicht mehr, und im Kampf zu zweit
  kann der Host nicht für Spieler 2 wählen (und umgekehrt).
- Test ohne Internet: `?netlocal=1` an die Adresse hängen, dann läuft der Treffpunkt über einen BroadcastChannel (zwei Tabs im
  selben Browser).

## Grenzen dieser Fassung

- **Ton kommt vom Host.** Effekte und Notenmusik des Hosts laufen als zwei Audiospuren mit (Lautstärke des Hosts). Die eigene
  Musik des Gastes ist aus. Hat der Host den Tab im Hintergrund, pausiert seine Musik (und das Bild), also auch beim Gast.
- **Host im Vordergrund lassen.** Im Hintergrund-Tab hält der Browser das Spiel an; der Gast sieht dann ein stehendes Bild.
- **Direkte Verbindung oder Umleitung.** Über öffentliche STUN-Server klappt die direkte Verbindung in den meisten Heimnetzen.
  Hinter strengen Firmen-, Schul- oder Mobilfunk-Netzen (symmetrisches NAT) braucht es eine Umleitung (TURN), siehe unten.
  Ohne eingerichtete Umleitung erscheint nach spätestens 25 s ein Hinweis, was los ist und was hilft (anderes Netz, Hotspot).
- **Abriss und Neuverbinden.** Beide Seiten schicken alle 2 s ein Lebenszeichen. Kommt 7 s lang nichts (WLAN-Wackler,
  Handy gesperrt, Netzwechsel), lässt der Host die gehaltenen Tasten von Spieler 2 los, und der Gast zeigt „Verbindung
  unterbrochen“ mit Frist („Ich versuche es noch 45 s“). Er klopft bis zu 60 s lang automatisch neu im Raum an; der Host hält den
  Raum offen und baut die Verbindung neu auf. Ist der Gast-Tab versteckt (Handy gesperrt), läuft die Frist nicht ab; kommt er zurück,
  prüft er die Leitung sofort und verbindet bei Bedarf neu.
- **Host beendet.** Schließt der Host den Raum (oder sein Spiel), sieht der Gast den Grund und landet nach 10 s von selbst wieder in
  seinem eigenen Hauptmenü (oder sofort per Knopf). Stürzt der Host-Tab ohne Abschied ab, versucht es der Gast eine Minute lang und
  sagt dann „Der Host ist nicht mehr erreichbar“.
- **Hintergrund.** Wechselt der Host den Tab, sieht der Gast oben „Der Host hat das Spiel im Hintergrund“. Wechselt der Gast den Tab,
  steht im Online-Menü des Hosts „Spieler 2 hat das Spiel im Hintergrund“ (und kurz als Hinweis im Spiel).
- **Verbindungsanzeige.** Beim Gast unten rechts (am Handy oben in der Mitte): Ping, Weg (*direkt* oder *Umleitung*) und Bildverlust, grün/gelb/rot. Beim Host im
  Online-Menü (Esc → Online zu zweit). Ist die Leitung länger schlecht, bekommt der Host einen Hinweis.
- **Bild des Hosts.** Der Gast sieht genau den Bildschirm des Hosts (wie bei „Remote Play Together“), auch Fenster, die der Host
  öffnet. Die Sprache der Oberfläche ist die des Hosts.
- **Verzögerung.** Tasten des Gastes kommen mit Netz-Laufzeit an (meist 30–120 ms); bei Takt-Treffern im Kampf spürbar.
- **Klicks ins Spielbild** (hintippen zum Laufen) und Textfelder (Suche im Notizbuch/Bestiarium) gehen beim Gast nicht. Tooltips
  beim Überfahren mit der Maus zeigt nur der Host.
- **Splitscreen-Fenster:** Im geteilten Bild gehen beim Gast Zahlen, Enter und Esc an seine Hälfte; andere Buchstaben in Fenstern
  (z. B. `G`) landen in der Hälfte von Spieler 1.
- **Beitritt bestätigen.** Ein neuer Gast wartet, bis der Host im Pausemenü (Esc → Online zu zweit) annimmt oder ablehnt; nach
  einem Nein gilt ein neuer Code. Die Frage verfällt nach 90 s, die Frist läuft aber nur, solange der Host das Pausemenü öffnen
  kann: Im Kampf, in Gesprächen und Szenen wartet sie, danach kommt ein Erinnerungshinweis. Der Gast wartet so lange mit.
- **Klicks des Gastes** auf Knöpfe, die beim Host gerade außerhalb des sichtbaren Bereichs liegen (der Gast scrollt seine Kopie
  selbst), scrollen beim Host erst dorthin. Verdeckte Knöpfe nimmt der Host weiterhin nicht an.
- Ein Raum nimmt genau einen Gast. Trennt sich der Gast, bleibt Spieler 2 im Spiel und der Raum offen.
- Supabase Free: Realtime-Kontingent wird nur beim Verbindungsaufbau genutzt (ein paar Dutzend Nachrichten je Sitzung).

## Umleitung (TURN) einrichten

Eine Umleitung braucht es nur, wenn zwei Netze keinen direkten Weg finden (Mobilfunk, Firmen-/Schulnetz, manche Router). Das
Spiel versucht immer zuerst den direkten Weg; die Umleitung ist nur der Rückfall. Empfohlen und kostenlos: **Metered Open Relay**
(20 GB im Monat, Anmeldung nötig). **Eingerichtet: App `wuerfelduell` (Seb).**

Seit 22.12. holt das Spiel die Zugänge über die eigene Edge Function `nebelakten-turn` (Code in
`supabase/functions/nebelakten-turn/index.ts`, Adresse in `src/net/config.js`). Sie hält den Metered-**Secret Key** als
Supabase-Secret `METERED_SECRET_KEY`, legt Zugänge mit 24 Stunden Laufzeit an, erneuert sie rechtzeitig und lässt je Anschluss
höchstens 20 Abrufe pro Stunde zu. Ein Anbieter-Schlüssel gehört nie in den Spielcode: Das Repo ist öffentlich.

Einrichten (einmalig, Dashboard):
1. Supabase → Edge Functions → neue Funktion `nebelakten-turn` mit dem Code aus dem Repo, **Verify JWT aus**.
2. Supabase → Edge Functions → Secrets: `METERED_SECRET_KEY` = Secret Key aus dem Metered-Dashboard (Developers).
3. Die SQL-Funktionen `nebelakten_turn_*` müssen angelegt sein (Datenbank-Härtung 2).
4. Bei Metered alte, dauerhafte Zugänge löschen, deren Schlüssel früher im Code stand.

Ist der Abruf kaputt oder das Kontingent leer, geht es ohne Umleitung weiter (direkte Verbindungen klappen dann trotzdem).

Zum Ausprobieren ohne Code-Änderung (in der Browser-Konsole, bei beiden Spielern):
`localStorage.nebelakten_turn_url = 'https://…/api/v1/turn/credentials?apiKey=…'` oder ein fester Eintrag
`localStorage.nebelakten_turn = '{"urls":"turn:…","username":"…","credential":"…"}'`. Mit `localStorage.nebelakten_relay = '1'`
geht alles nur über die Umleitung (zum Prüfen, ob sie funktioniert).

Das Videobudget über TURN beträgt einschließlich erneut gesendeter Videodaten im Mittel höchstens 1,2 Mbit/s (0,54 GB/h). Der Encoder erhält zunächst 0,4 Mbit/s. Der Host zählt die tatsächlich gesendeten Video-RTP-Bytes einschließlich Wiederholungen und passt den Bildtakt an. Bei ausgeschöpftem Kontingent pausiert nur der Video-Sender, bis wieder genügend Bytes zur Verfügung stehen. Eingaben und Ton laufen weiter. Zum Verbrauch des Anbieters können Ton, Datenkanäle und Paketköpfe hinzukommen. Direkte Verbindungen verbrauchen kein TURN-Kontingent. Die gemessenen Stundenwerte stehen in [der Koop-Messung](online-koop-messung.md).

## Netztest (Verlust und Verzögerung)

`tools/net/koop_netztest.mjs` spielt Host und Gast in zwei Tabs, erzwingt den Weg über einen lokalen TURN-Server und schickt alles
durch `tools/net/verlust_proxy.mjs` (UDP mit Verzögerung, Schwankung, Verlust, Abriss). Geprüft wird: Aufbau über die Umleitung,
Ping- und Weg-Anzeige, Bild, 20 Tastendrücke unter 3 % Verlust, schlechte Leitung (12 % Verlust, 90 ms), 15 s Abriss mit
selbstständigem Neuverbinden, Tab-Wechsel/Handy-Sperre beim Gast, Host im Hintergrund, Host schließt den Raum (Gast zurück ins
Hauptmenü), Host-Tab stürzt ab (Gast gibt nach einer Minute mit Grund auf).

```
apt-get install coturn
turnserver -n --listening-ip=127.0.0.1 --relay-ip=127.0.0.1 --listening-port=3478 --lt-cred-mech --user=nebel:akten \
  --realm=nebel --no-tls --no-dtls --allow-loopback-peers --no-cli --min-port=50000 --max-port=50100 &
npx vite --port 5199 --strictPort &
node tools/net/koop_netztest.mjs            # --shots <ordner> speichert Bildschirmfotos des Gastes
```

## Raum gehört dem ersten Gast (01.12.2026)

Sobald ein Gast verbunden ist, gehört der Raum ihm. Der Host schickt ihm über den verschlüsselten Datenkanal einen
Wiederverbindungsnachweis (`{ t: 'rj', s }`, bei jedem Verbinden neu). Nach einem Abriss klopft der Gast mit diesem
Nachweis (`proof` in `join`) wieder an; jeder andere hört „voll“, auch mit dem richtigen Code.
- Gast geht regulär: Der Raum bekommt sofort einen **neuen Code**, der alte Treffpunkt meldet „geschlossen“.
- Gast kommt nach einem Abriss nicht zurück: nach Wiederverbindungsfrist + 15 s ebenfalls neuer Code.
- Ältere Gäste ohne Nachweis treten normal bei, kommen nach einem Abriss aber nicht mehr in denselben Raum.

### Video-Diagnose beim Gast

Mit `localStorage.nebelakten_netdiag = '1'` in der Entwicklerkonsole ergänzt die Qualitätsanzeige Auflösung, decodierte Bilder pro Sekunde, den mittleren Jitterpuffer in Millisekunden, ankommende Video-Mbit/s und Codec. Die Werte beziehen sich auf das letzte Messintervall. Mit `localStorage.removeItem('nebelakten_netdiag')` verschwindet der Zusatz beim nächsten Update.

Neue Gäste bestätigen den Empfang von UI-Teilständen. Ändert sich nur eine oberste Ebene, überträgt der Host die neuen Textstücke sowie Verweise auf die vorherige Revision. Der Gast prüft die Grenzen, filtert das HTML und passt diese Ebene an. Ein anderer Eingabekontext, mehrere geänderte Ebenen oder eine fehlende Basis lösen einen Vollstand aus. Ältere Gäste erhalten das bisherige Protokoll.
