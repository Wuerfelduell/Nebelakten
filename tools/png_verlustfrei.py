#!/usr/bin/env python3
"""PNGs unter public/ verlustfrei kleiner packen (oxipng), Pixel bleiben exakt gleich.

Aufruf:  pip install pyoxipng pillow
         python3 tools/png_verlustfrei.py            # alle PNGs unter public/
         python3 tools/png_verlustfrei.py pfad/a.png  # nur bestimmte Dateien/Ordner

Jede Datei wird nur ersetzt, wenn sie kleiner wird UND die entpackten RGBA-Pixel
(und die Bildgröße) Byte für Byte gleich bleiben. Ausgelassen werden Dateien, deren
SHA-256 irgendwo im Repo steht (Manifeste und Prüfprotokolle der Grafikpakete halten
den Hash der gelieferten Datei fest) und die Blätter aus manifest-heilige.json
(tests/heilige_bewegung.test.js liest sie roh als 8-bit-RGBA). Neue Grafikpakete nach dem Einbau
einfach noch einmal durchlaufen lassen: bereits gepackte Dateien bleiben, wie sie sind.
"""
import hashlib, json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO

import oxipng
from PIL import Image

REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ROOT = os.path.join(REPO, 'public')
RAW_MANIFESTS = ['manifest-heilige.json']  # Blätter, die Tests als rohes RGBA lesen


def recorded_hashes():
    """Alle SHA-256-Werte, die in Text-Dateien des Repos stehen."""
    out = set()
    for top in ('public', 'docs', 'tests', 'tools', 'src'):
        for d, _, names in os.walk(os.path.join(REPO, top)):
            for n in names:
                if n.endswith(('.json', '.js', '.mjs', '.py', '.md', '.txt')):
                    with open(os.path.join(d, n), encoding='utf8', errors='ignore') as f:
                        out.update(re.findall(r'\b[0-9a-f]{64}\b', f.read()))
    return out


def raw_files():
    out = set()

    def walk(x):
        if isinstance(x, dict):
            for k, v in x.items():
                if k == 'file' and isinstance(v, str):
                    out.add(os.path.normpath(os.path.join(ROOT, 'sprites', v)))
                else:
                    walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)
    for m in RAW_MANIFESTS:
        with open(os.path.join(ROOT, 'sprites', m), encoding='utf8') as f:
            walk(json.load(f))
    return out


def rgba(data):
    im = Image.open(BytesIO(data))
    im.load()
    return im.size, im.convert('RGBA').tobytes()


def pack(path):
    with open(path, 'rb') as f:
        old = f.read()
    try:
        new = oxipng.optimize_from_memory(old, level=4, strip=oxipng.StripChunks.safe())
    except Exception as e:  # kaputte oder exotische Datei: so lassen
        return path, len(old), len(old), f'übersprungen ({e})'
    if len(new) >= len(old):
        return path, len(old), len(old), None
    if rgba(old) != rgba(new):
        return path, len(old), len(old), 'Pixel weichen ab, nicht ersetzt'
    with open(path, 'wb') as f:
        f.write(new)
    return path, len(old), len(new), None


def files(args):
    roots = args or [ROOT]
    for r in roots:
        if os.path.isfile(r):
            yield r
            continue
        for d, _, names in os.walk(r):
            for n in names:
                if n.lower().endswith('.png'):
                    yield os.path.join(d, n)


if __name__ == '__main__':
    hashes = recorded_hashes()
    raw = raw_files()

    def free(path):
        if os.path.normpath(path) in raw:
            return False
        with open(path, 'rb') as f:
            return hashlib.sha256(f.read()).hexdigest() not in hashes
    todo = [p for p in sorted(files(sys.argv[1:])) if free(p)]
    before = after = 0
    with ProcessPoolExecutor() as ex:
        for path, a, b, note in ex.map(pack, todo, chunksize=16):
            before += a
            after += b
            if note:
                print(f'{path}: {note}')
    mb = 1024 * 1024
    print(f'{len(todo)} PNGs: {before / mb:.1f} MB -> {after / mb:.1f} MB ({(1 - after / max(before, 1)) * 100:.0f} % kleiner)')
