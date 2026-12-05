"""Ermittler-Posen für den Fotomodus (Seb 2026-12-02).

Quelle: drei hochskalierte Pixelbilder auf Schwarz (quelle/*.jpg). Schwarz von den Rändern her freistellen,
flächig auf Spielmaßstab verkleinern (Figur ~34 px hoch wie der 16x32-Ermittler), Laternen-/Hautlicht als
eigenes Licht erhalten, Palette auf 24 Farben, Einzelpixel-Rauschen glätten, 1 px dunkle Kontur.
Ausgabe: public/sprites/characters/posen/pose_ermittler_<id>.png
Aufruf: python3 tools/art/posen/posen.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

HIER = Path(__file__).parent
ZIEL = HIER.parents[2] / 'public/sprites/characters/posen'
FAKTOR = 46  # Quellpixel je Spielpixel
KONTUR = (10, 10, 18, 255)


def pose(name):
    im = Image.open(HIER / 'quelle' / f'{name}.jpg').convert('RGB')
    a = np.asarray(im).astype(float)
    lab, _ = ndimage.label(a.max(2) < 24)
    rand = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    fg = ndimage.binary_opening(~np.isin(lab, list(rand)), iterations=2)
    W, H = round(im.width / FAKTOR), round(im.height / FAKTOR)
    klein = lambda arr: np.asarray(Image.fromarray(arr.astype(np.uint8)).resize((W, H), Image.BOX)).astype(float)
    al = klein(fg * 255) / 255
    col = klein(a * fg[..., None]) / np.maximum(al[..., None], 1e-3)
    # warmes Licht (Laterne, Hände, Gesicht) nicht im dunklen Mantel verschmieren
    warm = (a[..., 0] > a[..., 2] + 40) & (a.max(2) > 150) & fg
    wm = klein(warm * 255) / 255
    wc = klein(a * warm[..., None]) / np.maximum(wm[..., None], 1e-3)
    col[wm > 0.3] = wc[wm > 0.3]
    col = np.clip((col - 14) * 1.18 + 10, 0, 255)
    maske = al > 0.45
    q = Image.fromarray(col.astype(np.uint8)).quantize(colors=24, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE)
    idx = np.asarray(q).copy()
    pal = np.array(q.getpalette()[:72]).reshape(-1, 3)
    # Einzelpixel, deren Farbe kein Nachbar teilt, nehmen die häufigste Nachbarfarbe (nicht bei hellem Licht)
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if not maske[y, x] or pal[idx[y, x]].max() > 150:
                continue
            nb = [idx[y + dy, x + dx] for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)) if maske[y + dy, x + dx]]
            if len(nb) >= 3 and idx[y, x] not in nb:
                idx[y, x] = max(set(nb), key=nb.count)
    out = np.zeros((H + 2, W + 2, 4), np.uint8)
    out[1:-1, 1:-1, :3] = pal[idx]
    out[1:-1, 1:-1, 3] = maske * 255
    m = out[..., 3] > 0
    out[ndimage.binary_dilation(m) & ~m] = KONTUR
    o = Image.fromarray(out)
    return o.crop(o.getbbox())


if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    for n in ('hoch', 'sitzen', 'hinten'):
        o = pose(n)
        o.save(ZIEL / f'pose_ermittler_{n}.png', optimize=True)
        print(n, o.size)
