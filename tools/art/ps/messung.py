"""PS • Bewegungsprotokoll der 40er-Kernszenen (Pillow, NumPy, SciPy).

Vom Projektstamm aus: python3 tools/art/ps/messung.py [--basis COMMIT] [--csv PFAD]
Die Messbereiche in einstellungen.json sind im Originalraster definiert.
"""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import subprocess
import tarfile
import tempfile

import numpy as np
from PIL import Image
from scipy import fft

BILDER = Path("public/sprites/ui/scenes/kernszenen")
ORDNER = Path(__file__).resolve().parent
TAKT = Path("src/data/kernszenenTakt.js")
BREITE, HOEHE = 480, 270
FENSTER = np.outer(np.hanning(HOEHE), np.hanning(BREITE)).astype("f")
Y, X = np.indices((HOEHE, BREITE), dtype="f")


def lade_takt():
    cmd = "import {KS_TAKT} from './src/data/kernszenenTakt.js'; console.log(JSON.stringify(KS_TAKT))"
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", cmd]))


def anteil(a, b, schwelle=24):
    diff = np.abs(a - b)
    return 100 * np.mean((diff[..., 0] > schwelle) | (diff[..., 1] > schwelle) | (diff[..., 2] > schwelle))


def bild(pfad):
    daten = pfad.read_bytes()
    with Image.open(io.BytesIO(daten)) as im:
        if im.mode != "P" or im.size != (BREITE, HOEHE) or im.convert("RGBA").getchannel("A").getextrema() != (255, 255):
            raise ValueError(f"{pfad} – Format oder Deckkraft")
        rgb = np.asarray(im.convert("RGB"), dtype=np.int16)
    return rgb, hashlib.sha256(daten).digest()


def helligkeit(rgb):
    return rgb[..., 0] * np.float32(.2126) + rgb[..., 1] * np.float32(.7152) + rgb[..., 2] * np.float32(.0722)


def spektrum(grau):
    # Fenster schwächt neu einlaufende Bildränder ab. Gleichlicht herausrechnen.
    return fft.rfft2(FENSTER * (grau - grau.mean()))


def versatz(a, b):
    kreuz = b * a.conj()
    korrelation = fft.irfft2(kreuz / np.maximum(1e-6, np.abs(kreuz)))
    y, x = np.unravel_index(korrelation.argmax(), korrelation.shape)
    staerke = korrelation[y, x]
    if x > BREITE // 2:
        x -= BREITE
    if y > HOEHE // 2:
        y -= HOEHE
    return int(x), int(y), float(staerke)


def motiv(grau, box):
    x, y, w, h = box
    r = np.s_[y:y+h, x:x+w]
    g = grau[r]
    # Helle und dunkle Umrisse zählen. Sehr schwache Textur unterdrücken.
    kanten = np.maximum(0, np.abs(np.diff(g, axis=0, prepend=g[:1])) +
                        np.abs(np.diff(g, axis=1, prepend=g[:, :1])) - 8)
    masse = kanten.sum()
    if not masse:
        return x + w / 2, y + h / 2
    return float((X[r]*kanten).sum()/masse), float((Y[r]*kanten).sum()/masse)


def messen(pfad, szene, zeiten, boxen):
    reihe, sha = [], []
    vor = davor = alt_fft = None
    for nr, dauer in enumerate(zeiten, 1):
        rgb, digest = bild(pfad / f"{szene}_{nr:02}.png")
        sha.append(digest)
        grau = helligkeit(rgb)
        frequenzen = spektrum(grau)
        box = next(b[1:] for b in reversed(boxen) if nr >= b[0])
        x, y = motiv(grau, box)
        if vor is not None:
            dx, dy, peak = versatz(alt_fft, frequenzen)
            ab = anteil(vor, rgb)
            ac = anteil(davor, rgb) if davor is not None else None
            aba = ac is not None and min(ab, reihe[-1]["delta"]) > 0.1 and ac < .5*min(ab, reihe[-1]["delta"])
            sprung = float(np.hypot(x-alt_x, y-alt_y)) if box == alt_box else None
            reihe.append(dict(id=szene, von=nr-1, ms=zeiten[nr-2], delta=ab,
                              licht=float(grau.mean()-alt_licht), dx=dx, dy=dy, peak=peak,
                              x=x, y=y, motiv=sprung, gleich=int(np.array_equal(vor, rgb)),
                              delta2=ac, aba=int(aba)))
        davor, vor = vor, rgb
        alt_fft, alt_licht = frequenzen, grau.mean()
        alt_box, alt_x, alt_y = box, x, y
    return reihe, sha


def export(pfad, daten):
    with open(pfad, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=daten[0])
        writer.writeheader()
        for zeile in daten:
            writer.writerow({k:round(v, 5) if isinstance(v, (float, np.floating)) else v for k,v in zeile.items()})


def basisbilder(basis, ziel, ids):
    # Nur die Aufnahmen des Auftrags extrahieren, ohne Checkout oder Schreibzugriff auf Git.
    namen = {f"{szene}_{nr:02}.png" for szene in ids for nr in range(1, 41)}
    with subprocess.Popen(["git", "archive", basis, "--", str(BILDER)], stdout=subprocess.PIPE) as proc:
        with tarfile.open(fileobj=proc.stdout, mode="r|") as archiv:
            for eintrag in archiv:
                p = Path(eintrag.name)
                if p.parent == BILDER and p.name in namen and eintrag.isfile():
                    (ziel / p.name).write_bytes(archiv.extractfile(eintrag).read())
                    namen.remove(p.name)
        if proc.wait() or namen:
            raise RuntimeError(f"Unvollständige Git-Basis, {len(namen)} Bilder fehlen.")


def zahl(x):
    return f"{x:.2f}".replace(".", ",")


def zeilen(werte, schnitte):
    for z in werte:
        z["schnitt"] = int(z["von"] in schnitte)
        if z["schnitt"] or z["von"]-1 in schnitte:
            z["aba"] = 0
            z["delta2"] = None
        if z["schnitt"]:
            z["motiv"] = None
    return [z for z in werte if not z["schnitt"]]


def spitze(werte):
    z = max(werte, key=lambda a: a["delta"])
    return f'{zahl(z["delta"])} % ({z["von"]:02}→{z["von"]+1:02})'


def metriken(werte):
    kamera = max(werte, key=lambda z: np.hypot(z["dx"], z["dy"]))
    return [
        spitze(werte), zahl(np.median([z["delta"] for z in werte])),
        zahl(max(z["motiv"] for z in werte)), zahl(max(abs(z["licht"]) for z in werte)),
        f'{kamera["dx"]:+}/{kamera["dy"]:+} ({zahl(kamera["peak"])})',
        str(sum(z["gleich"] for z in werte)), str(sum(z["aba"] for z in werte))
    ]


def bildvergleich(basis, szene, nr):
    name = f"{szene}_{nr:02}.png"
    vorher = basis / name
    nachher = BILDER / name
    with Image.open(vorher) as a, Image.open(nachher) as b:
        if a.getpalette() != b.getpalette():
            raise ValueError(f"{name} – andere Palette")
    alt, _ = bild(vorher)
    neu, _ = bild(nachher)
    abstand = anteil(alt, neu, 0)
    if abstand < 40:
        raise ValueError(f"{name} – nur {zahl(abstand)} % abweichende Pixel")
    return abstand


def video(szene, zeiten, ausgabe):
    datei = ausgabe / f"{szene}.mp4"
    daten = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=time_base,width,height:packet=pts,duration", "-of", "json", str(datei)]))
    spur = daten["streams"][0]
    plan = [(int(sum(zeiten[:n])), t) for n, t in enumerate(zeiten)]
    ist = [(p["pts"], p["duration"]) for p in daten["packets"]]
    if spur["time_base"] != "1/1000" or ist != plan or datei.stat().st_size > 3_000_000:
        raise ValueError(f"{datei} – Zeitstempel, Dauer oder Dateigröße")
    return f'{sum(zeiten)} ms · {datei.stat().st_size:,} B'.replace(",", " ")


def protokoll(basis, quelle, takt, shots, csv_pfad, ausgabe):
    tabelle, details, neuigkeiten, alle = [], [], [], []
    anzahl = gleich = schnittzahl = automatisch = 0
    for szene, boxen in shots.items():
        zeiten = takt[szene]
        if len(zeiten) != 40 or boxen[0][0] != 1:
            raise ValueError(szene)
        schnitte = {e[0] - 1 for e in boxen[1:]}
        grenzen = {1, 40} | schnitte | {n+1 for n in schnitte}
        a, sha_a = messen(quelle, szene, zeiten, boxen)
        sha_b = [hashlib.sha256((BILDER / f"{szene}_{n:02}.png").read_bytes()).digest()
                 for n in range(1, 41)]
        geaendert = [n for n, (s, t) in enumerate(zip(sha_a, sha_b), 1) if s != t]
        if grenzen.intersection(geaendert) or (szene == "pc_k4_auftakt" and
                                              any(n < 17 or n > 26 for n in geaendert)):
            raise ValueError(f"{szene} – Einstellungsgrenze oder gesperrtes Bild geändert")
        b = messen(BILDER, szene, zeiten, boxen)[0] if geaendert else [z.copy() for z in a]
        vorher, nachher = zeilen(a, schnitte), zeilen(b, schnitte)
        for k, satz in [("alt", a), ("neu", b)]:
            alle.extend(dict(stand=k, **z) for z in satz)
        automatisch += sum(z["schnitt"] and z["delta"] > 45 and z["ms"] >= 300 for z in a)
        schnittzahl += len(schnitte)
        gleich += 40-len(geaendert)
        anzahl += len(geaendert)
        werte = [x if x == y else f"{x} → {y}" for x, y in zip(metriken(vorher), metriken(nachher))]
        schnitttext = ", ".join(f"{n:02}" for n in sorted(schnitte)) or "–"
        tabelle.append("| " + " | ".join([f"`{szene}`", schnitttext, *werte, str(40-len(geaendert))]) + " |")
        if geaendert:
            anteile = [bildvergleich(quelle, szene, n) for n in geaendert]
            nummern = ", ".join(f"{n:02}" for n in geaendert)
            zeit = video(szene, zeiten, ausgabe)
            neuigkeiten.append(f"| [{szene}]({szene}.png) | {nummern} | {spitze(vorher)} | "
                               f"{spitze(nachher)} | {zahl(min(anteile))} % | [Film]({szene}.mp4) · {zeit} |")
            details.append(f"- **{szene}** " + " · ".join(f"{n:02} {zahl(d)} %" for n,d in zip(geaendert, anteile)))
        print(szene, len(geaendert), flush=True)
    if csv_pfad:
        export(csv_pfad, alle)
    def anzahl_flag(stand, flag):
        return sum(z[flag] for z in alle if z["stand"] == stand and not z["schnitt"])
    titel = f"""# PS – Kernszenen flüssig K1 bis K4-Einstieg

Basis ist `main` bei `{basis}`. Die {len(shots)} Szenen enthalten je 40 Bilder.
Von {len(shots)*40} PNGs sind **{gleich} bytegleich** (SHA-256 über die vollständigen Dateien).
Alle {anzahl} Ersatzbilder sind deckend, 480 × 270 px, Modus P und haben die Farbtabelle ihres jeweiligen Originals.
Erstes und letztes Bild jeder Einstellung sind bytegleich. Das Messskript prüft diese Grenzen und die Farbtabelle jedes Ersatzbildes.

## Die bearbeiteten Einstellungen

Jeder Szenenname verlinkt auf die zugehörige Tafel. Oben steht jeweils die alte, unten die neue Folge.
Gold kennzeichnet Ersatzbilder. Die Filme zeigen den kompletten Ablauf links alt und rechts neu.
FFmpeg liest die PNGs direkt. Für jeden Film wurden alle 40 Zeitstempel und Dauern mit ffprobe gegen
`KS_TAKT` geprüft, einschließlich des letzten Bildes. Die Beschriftung liegt außerhalb der Spielfläche.

| Tafel | Ersatzbilder | Größter Sprung alt | Größter Sprung neu | Min. geänderte Pixel | Vergleich und Größe |
|---|---|---:|---:|---:|---|
"""
    text = titel + "\n".join(neuigkeiten) + f"""

### Sichtprüfung

- **Revier** · Der Kegel streift die Gitterstäbe früher und läuft am Auge langsamer aus. Der Schlosskörper steht fest.
- **Kontor** · Schulter, Griff und Tür folgen der Öffnung. Die Gegenbewegung in 07–09 entfällt.
- **Schleier** · Die vier geprägten Scheiben kippen auf getrennten Bahnen. Die Schatten rücken beim Aufsetzen an die Ränder.
- **Ernte und K4-Auftakt** · Die beiden Blätter lösen sich zeitversetzt. Die Falz bleibt fest, die freien Ecken laufen nach. Das Sternbild erscheint beim Freilegen. In K4 sind nur 18–26 ersetzt.
- **Ankunft** · Die Finger schließen früher am Aushang. Beim Abziehen verkürzt sich das Blatt perspektivisch und die Unterkante folgt der Hand.
- **Turm** · Licht wandert über die Ringe und durch das Fenster. Der Drehwinkel der Messingstreben bleibt erhalten.

## Messung aller Szenen

{len(shots)*39} benachbarte Paare ergeben nach Abzug der {schnittzahl} Schnitte {len(shots)*39-schnittzahl} Bewegungsintervalle je Stand.
Die Bereiche in `tools/art/ps/einstellungen.json` enthalten Startbild, x, y, Breite und Höhe je Einstellung.
Die Sichtprüfung der Kontaktbögen entscheidet bei unklaren Schnitten. {automatisch} Schnitte erfüllen beide Indizien
(über 45 % Änderung und mindestens 300 ms Standzeit davor). Bei sechs weiteren ist die Standzeit kürzer.
Die drei Übergänge unter 45 % sind der Wechsel der Laternenansicht nach 16 (430 ms),
die Bahnsteigtotale nach 14 (320 ms, 41,59 %) und der Wechsel vom Steinbruch zur Schalttafel nach 16 im Rundruf
(300 ms, 44,99537 %). Die beiden letzten Korrelationsspitzen liegen bei 0,022 und 0,018.

- **Sprung und Median** messen den Flächenanteil, bei dem mindestens ein RGB-Kanal um mehr als 24 Stufen wechselt. In Klammern steht das größte Paar.
- **Motiv** ist der maximale Schritt des nach Kantenstärke gewichteten Umrissschwerpunkts im Motivfenster, in Pixeln. Bei mehreren Figuren oder Reflexen bewegt sich auch der gemeinsame Schwerpunkt.
- **Licht** ist der größte Betrag der mittleren Helligkeitsänderung über die ganze Bildfläche, gewichtet mit 0,2126 R + 0,7152 G + 0,0722 B.
- **Versatz** ist der längste ganzzahlige Verschiebungsvektor dx/dy in Pixeln aus der normierten FFT-Kreuzkorrelation mit Hann-Fenster. In Klammern steht die Höhe des Peaks. Bewegte Objekte können das Maximum bestimmen. Eine kleine Spitze bedeutet geringe Sicherheit.
- **Doppel** zählt RGB-identische Nachbarn. **ABA** markiert Dreiergruppen innerhalb einer Einstellung, wenn A und C weniger als halb so stark abweichen wie der kleinere Nachbarschritt und beide Schritte über 0,1 % liegen.
- Ein Wert gilt für beide Stände, ein Pfeil trennt alt und neu. **Identisch** zählt bytegleiche Dateien. Die Schnittspalte nennt das letzte Bild vor jedem Wechsel.

| Szene | Schnitt nach | Sprung | Median % | Motiv px | Licht | Versatz dx/dy | Doppel | ABA | Identisch |
|---|---|---|---|---|---|---|---:|---:|---:|
""" + "\n".join(tabelle)
    text += f"""

### Auffällige unveränderte Folgen

- `pc_k3_nacht` · Die Fenster bewegen sich von 19 bis 29 jeweils um 38 px nach rechts. Mehr Wagenfläche im Bild erhöht die Differenz. Der Hintergrund bleibt verankert.
- `ox_e1_elias` · 34→35, 36→37 und 38→39 unterscheiden sich auf dieser Basis bereits in 220, 244 und 236 Pixeln über der Schwelle.
- Die Zählung ergibt {anzahl_flag('alt','gleich')} → {anzahl_flag('neu','gleich')} Doppelbilder und {anzahl_flag('alt','aba')} → {anzahl_flag('neu','aba')} ABA-Verdachtsfälle. Bei der Laterne (04–06) flackert das Gaslicht, beim Wiegenlied (32–34) dreht sich die Walze der Spieluhr. Die Bilder sind verschieden. Das Flackern und die Bewegung der Spieluhr bleiben erhalten.

## Abnahme je Bild

Hier zählt jede tatsächliche RGB-Änderung gegenüber demselben Bild auf main. Der Schwellwert 24 aus der Bewegungstabelle gilt hier nicht. Mindestanteil je Ersatzbild ist 40 %.

""" + "\n".join(details) + """

## Reproduktion

Vom Repository-Stamm mit Python 3, Pillow, NumPy, SciPy, Node, Git und ffprobe.
Die CSV-Option schreibt zusätzlich alle Einzelpaare beider Stände samt Zeit, Motivposition, Korrelation und Zweierschritt.

```sh
python3 tools/art/ps/messung.py --csv /tmp/ps-paare.csv
python3 tools/codex/pruefen.py PS
```
"""
    (ausgabe / "messung.md").write_text(text, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--basis", default="e0721f195ea9cce12fe1aee59807a52ec8a15061")
    parser.add_argument("--csv", type=Path)
    opt = parser.parse_args()
    basis = subprocess.check_output(["git", "rev-parse", "--verify", opt.basis+"^{commit}"], text=True).strip()
    takt = lade_takt()
    shots = json.loads((ORDNER / "einstellungen.json").read_text(encoding="utf-8"))
    if set(shots) != set(takt) or len(shots) != 45:
        raise ValueError("Szenenliste und Takt stimmen nicht überein.")
    if subprocess.check_output(["git", "show", f"{basis}:{TAKT}"]) != TAKT.read_bytes():
        raise ValueError("Taktdatei weicht von der Basis ab.")
    ausgabe = Path("docs/art/vergleich_PS")
    with tempfile.TemporaryDirectory() as tmp:
        basisbilder(basis, Path(tmp), shots)
        protokoll(basis, Path(tmp), takt, shots, opt.csv, ausgabe)


if __name__ == "__main__":
    main()
