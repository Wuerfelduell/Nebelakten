#!/usr/bin/env python3
"""Abnahme-Prüfung für Codex-Grafikaufträge.

Aufruf:  python3 tools/codex/pruefen.py <ID> [--basis origin/main]

Misst alle PNGs, die gegenüber der Basis neu oder geändert sind:
Größe, Farbanzahl, Alpha nur 0/255, Figurenhöhe je Zelle (Raster aus
src/data/codex/<ID>.js, sonst ganzes Bild) und bei überschriebenen Dateien
den Anteil geänderter Pixel. Schreibt docs/art/vergleich_<ID>/pruefung.txt
und tafel.png (links ALT, rechts NEU, 2x vergrößert).
"""
import io, os, re, subprocess, sys, warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
from PIL import Image

ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip() or '.'


def git(*a, binary=False):
    r = subprocess.run(['git', *a], cwd=ROOT, capture_output=True)
    return r.stdout if binary else r.stdout.decode('utf-8', 'replace')


def zellen_aus_eingang(auftrag):
    pfad = os.path.join(ROOT, 'src/data/codex', f'{auftrag}.js')
    zellen = {}
    if not os.path.exists(pfad):
        return zellen
    txt = open(pfad, encoding='utf-8').read()
    for m in re.finditer(r"datei:\s*'([^']+)'[^}]*?zelle:\s*(\d+)", txt, re.S):
        zellen[os.path.basename(m.group(1))] = int(m.group(2))
    return zellen


def figur_hoehen(img, zelle):
    a = img.getchannel('A')
    w, h = img.size
    hoehen = []
    for y0 in range(0, h - zelle + 1, zelle):
        box = a.crop((0, y0, min(zelle, w), y0 + zelle)).getbbox()
        if box:
            hoehen.append(box[3] - box[1])
    return hoehen


def kennzahlen(img):
    rgba = img.convert('RGBA')
    px = list(rgba.getdata())
    deck = [p for p in px if p[3] > 0]
    halb = sum(1 for p in px if 0 < p[3] < 255)
    farben = len({p[:3] for p in deck})
    return rgba, farben, halb


def aenderung(alt, neu):
    if alt.size != neu.size:
        return None
    a, n = list(alt.getdata()), list(neu.getdata())
    sichtbar = [(x, y) for x, y in zip(a, n) if x[3] or y[3]]
    if not sichtbar:
        return 0.0
    return 100.0 * sum(1 for x, y in sichtbar if x != y) / len(sichtbar)


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    auftrag = sys.argv[1]
    basis = sys.argv[sys.argv.index('--basis') + 1] if '--basis' in sys.argv else 'origin/main'
    merge_basis = git('merge-base', basis, 'HEAD').strip() or basis
    zeilen = git('diff', '--name-status', merge_basis, '--', '*.png').splitlines()
    zeilen += [f'A\t{p}' for p in git('ls-files', '--others', '--exclude-standard', '--', '*.png').splitlines()]
    zellen = zellen_aus_eingang(auftrag)
    aus = os.path.join(ROOT, 'docs/art', f'vergleich_{auftrag}')
    os.makedirs(aus, exist_ok=True)
    bericht, paare, fehler = [f'Prüfung {auftrag} gegen {basis}', ''], [], 0
    for z in zeilen:
        teile = z.split('\t')
        status, pfad = teile[0][0], teile[-1]
        if status == 'D' or pfad.startswith('docs/art/vergleich_'):
            continue
        voll = os.path.join(ROOT, pfad)
        if not os.path.exists(voll):
            continue
        neu, farben, halb = kennzahlen(Image.open(voll))
        alt = None
        if status == 'M':
            daten = git('show', f'{merge_basis}:{pfad}', binary=True)
            if daten:
                alt = Image.open(io.BytesIO(daten)).convert('RGBA')
        hin = []
        if halb:
            hin.append(f'HALBTRANSPARENT {halb} px'); fehler += 1
        zelle = zellen.get(os.path.basename(pfad))
        if zelle:
            hs = figur_hoehen(neu, zelle)
            if hs:
                hin.append(f'Figur {min(hs)}–{max(hs)} px in {zelle}er-Zelle')
        if alt is not None:
            p = aenderung(alt, neu)
            if p is None:
                hin.append(f'GRÖSSE GEÄNDERT {alt.size[0]}x{alt.size[1]} → {neu.size[0]}x{neu.size[1]}'); fehler += 1
            else:
                hin.append(f'{p:.0f} % Pixel geändert')
                if p < 40:
                    hin.append('UNTER 40 %'); fehler += 1
        art = {'A': 'neu', 'M': 'überschrieben'}.get(status, status)
        bericht.append(f'{pfad}  [{art}]  {neu.size[0]}x{neu.size[1]}, {farben} Farben' + ('; ' + '; '.join(hin) if hin else ''))
        paare.append((alt, neu))
    if not paare:
        bericht.append('Keine geänderten PNGs gefunden.')
    bericht += ['', f'Auffälligkeiten: {fehler}', 'ERGEBNIS: ' + ('OK' if fehler == 0 else 'NACHBESSERN')]
    open(os.path.join(aus, 'pruefung.txt'), 'w', encoding='utf-8').write('\n'.join(bericht) + '\n')
    if paare:
        s = 2
        breite = max(n.size[0] for _, n in paare) * s
        hoehe = sum(n.size[1] * s + 8 for _, n in paare)
        tafel = Image.new('RGBA', (breite * 2 + 16, hoehe), (37, 43, 56, 255))
        y = 0
        for alt, neu in paare:
            if alt is not None:
                a2 = alt.resize((alt.size[0] * s, alt.size[1] * s), Image.NEAREST)
                tafel.alpha_composite(a2, (0, y))
            n2 = neu.resize((neu.size[0] * s, neu.size[1] * s), Image.NEAREST)
            tafel.alpha_composite(n2, (breite + 16, y))
            y += neu.size[1] * s + 8
        if tafel.size[1] > 8000:
            tafel = tafel.crop((0, 0, tafel.size[0], 8000))
        tafel.save(os.path.join(aus, 'tafel.png'))
    print('\n'.join(bericht))
    sys.exit(0)


if __name__ == '__main__':
    main()
