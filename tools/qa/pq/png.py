"""Ab Repo-Wurzel: python tools/qa/pq/png.py <Basiscommit> (Pillow)."""
import csv
import hashlib
import io
from pathlib import Path
import subprocess
import sys

from PIL import Image


def pfade(*argumente):
    ausgabe = subprocess.check_output(['git', *argumente, '--', 'public/sprites'])
    return set(ausgabe.decode('utf-8').splitlines())


def bild(daten):
    with Image.open(io.BytesIO(daten)) as im:
        return im.size, im.convert('RGBA').tobytes()


def pruefen(basis):
    seit = pfade('log', '--since=2026-12-15 00:00:00 +0100', '--name-only', '--format=', basis)
    diff = pfade('diff', '--name-only', basis)
    erlaubt = {p for p in seit if p.endswith('.png') and Path(p).is_file()}
    if not diff or diff - erlaubt:
        raise ValueError(f'Leerer Diff oder Pfade außerhalb des Auftrags: {sorted(diff - erlaubt)}')
    zeilen = []
    # Ein Git-Prozess für alle Bilder. Auch die RGB-Kanäle transparenter Pixel zählen.
    with subprocess.Popen(['git', 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE) as git:
        for pfad in sorted(diff):
            git.stdin.write(f'{basis}:{pfad}\n'.encode())
            git.stdin.flush()
            n = int(git.stdout.readline().split()[-1])
            alt = git.stdout.read(n)
            if git.stdout.read(1) != b'\n':
                raise ValueError(pfad)
            neu = Path(pfad).read_bytes()
            groesse, rgba = bild(neu)
            if len(neu) >= n or bild(alt) != (groesse, rgba):
                raise ValueError(f'Nicht kleiner oder abweichende Pixel: {pfad}')
            zeilen.append([pfad, n, len(neu), *groesse, hashlib.sha256(rgba).hexdigest()])
    if git.returncode:
        raise RuntimeError('git cat-file fehlgeschlagen')
    with open('docs/qa/codex_PQ/png.csv', 'w', encoding='utf-8', newline='') as f:
        csv_out = csv.writer(f, lineterminator='\n')
        csv_out.writerow(['Pfad', 'Bytes_alt', 'Bytes_neu', 'Breite', 'Hoehe', 'RGBA_SHA256'])
        csv_out.writerows(zeilen)
    print(f'{len(zeilen)} von {len(erlaubt)} PNGs kleiner und pixelgleich, '
          f'{sum(z[1] - z[2] for z in zeilen)} Bytes gespart.')


if __name__ == '__main__':
    pruefen(sys.argv[1])
