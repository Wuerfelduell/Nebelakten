"""Nachbesserung nach Sebs Video-Abnahme (18.12.) für Blätter aus zellen_neu_schneiden.py, nur mit Pixeln des Blatts selbst.

verbreitern:  setzt jeden Frame mittig in eine größere Zelle (B x H), die Mitte bleibt, die Skala bleibt.
strahl:       Leuchtfeuer-Lichtstrahl (Angriff A) endete gerade an der alten Zellkante. Der Kegel wird mit seinen
              eigenen Randspalten bis kurz vor den Ermittler fortgesetzt (Ober-/Unterkante linear weitergeführt,
              Muster der letzten Spalten wiederholt) und läuft am Ende per Bayer-Muster aus. Keine neue Farbe.
stein:        Vorhauer-Wurf: der halbe Stein am Rand des letzten Bildes wird durch den ganzen Stein aus dem Bild
              davor ersetzt, ein Stück weiter auf der Flugbahn (sonst wirkte der Rest wie ein Nachlaufbild).

Aufruf:
  python3 tools/art/boss_nachbesserung.py strahl <blatt.png> <aus.png>        (128er-Blatt -> 320x128)
  python3 tools/art/boss_nachbesserung.py stein <blatt.png> <aus.png>         (128er-Blatt -> 192x192)
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def verbreitern(im, alt, bw, bh, cols):
    rows = im.shape[0] // alt
    out = np.zeros((rows * bh, cols * bw, 4), np.uint8)
    px, py = (bw - alt) // 2, (bh - alt) // 2
    for r in range(rows):
        for c in range(cols):
            out[r * bh + py:r * bh + py + alt, c * bw + px:c * bw + px + alt] = im[r * alt:(r + 1) * alt, c * alt:(c + 1) * alt]
    return out, px, py


def strahl(ein, aus, alt=128, bw=320, bh=128, reihe=1, rand=16, ziel_x=10, fade=34):
    im = np.array(Image.open(ein).convert('RGBA'))
    cols = im.shape[1] // alt
    out, px, py = verbreitern(im, alt, bw, bh, cols)
    kante = px + rand  # alte 96er-Kante in der neuen Zelle
    neu = 0
    for c in range(cols):
        z = out[reihe * bh:(reihe + 1) * bh, c * bw:(c + 1) * bw]
        a = z[:, :, 3] > 0
        spalten = np.nonzero(a.any(0))[0]
        if not len(spalten): continue
        kand = [x for x in range(kante - 2, kante + 9) if a[:, x].sum() >= 8]
        if not kand: continue  # kein Strahl an der alten Kante
        e = kand[0]
        erstes = neu == 0  # erstes Strahlbild der Reihe: Strahl wächst erst halb so weit
        ende = e - 45 if erstes else ziel_x
        lab, _ = ndimage.label(a, structure=np.ones((3, 3), int))
        ids = [i for i in np.unique(lab[:, e]) if i]
        strahl_m = np.isin(lab, ids)
        boden = np.nonzero(a.any(1))[0].max()
        # Die beiden Randspalten tragen bei den Skript-Varianten eine dunkle Schnittkontur: weg damit, der Kegel wächst
        # aus den Spalten dahinter nach
        for x in (e, e + 1):
            z[strahl_m[:, x], x] = 0
        strahl_m[:, e:e + 2] = False
        e += 2
        K, N = 10, (8 if erstes else 22)
        fl = min(fade, (e - ende) // 2)
        tops, bots, xs = [], [], []
        for x in range(e, e + N):
            ys = np.nonzero(strahl_m[:, x])[0]
            if len(ys): tops.append(ys.min()); bots.append(ys.max()); xs.append(x)
        mt, bt = np.polyfit(xs, tops, 1)
        mb, bb = np.polyfit(xs, bots, 1)
        for x in range(e - 1, ende - 1, -1):
            t = int(round(mt * x + bt)); b = int(round(mb * x + bb))
            t, b = max(0, t), min(boden, b)
            if b <= t: break
            sx = e + ((e - 1 - x) % K)
            ys = np.nonzero(strahl_m[:, sx])[0]
            if not len(ys): continue
            st, sb = ys.min(), ys.max()
            weit = x - ende  # Abstand zum Ende
            for y in range(t, b + 1):
                sy = int(round(st + (y - t) * (sb - st) / max(1, b - t)))
                if not z[sy, sx, 3]: continue
                if weit < fl and BAY[y % 4, x % 4] >= weit / fl: continue
                if not z[y, x, 3]:
                    z[y, x] = z[sy, sx]; neu += 1
                    strahl_m[y, x] = False
    Image.fromarray(out).save(aus, optimize=True)
    return {'neue_pixel': neu, 'groesse': f'{out.shape[1]}x{out.shape[0]}', 'zelle': [bw, bh]}


def stein(ein, aus, alt=128, b=192, frame_von=22, frame_nach=23, dx=-46, dy=10):
    im = np.array(Image.open(ein).convert('RGBA'))
    cols = im.shape[1] // alt
    out, px, py = verbreitern(im, alt, b, b, cols)

    def zelle(f):
        r, c = divmod(f, cols)
        return out[r * b:(r + 1) * b, c * b:(c + 1) * b]

    def teile(z):
        a = z[:, :, 3] > 0
        lab, n = ndimage.label(a, structure=np.ones((3, 3), int))
        groesse = np.bincount(lab.ravel()); groesse[0] = 0
        return lab, groesse

    v = zelle(frame_von)
    lab, g = teile(v)
    # der Stein: das größte Teil, das nicht der Körper ist und links oben vor der Figur fliegt
    koerper = g.argmax()
    kand = [i for i in range(1, len(g)) if i != koerper and g[i] >= 20]
    stein_id = min(kand, key=lambda i: np.argwhere(lab == i)[:, 1].mean())
    m = lab == stein_id
    n = zelle(frame_nach)
    lab2, g2 = teile(n)
    koerper2 = g2.argmax()
    links = np.nonzero((n[:, :, 3] > 0).any(0))[0][0]
    weg = 0
    for i in range(1, len(g2)):
        if i == koerper2: continue
        pts = np.argwhere(lab2 == i)
        if pts[:, 1].min() <= links + 2 and g2[i] < g[stein_id]:  # Rest des Steins an der alten Kante
            n[lab2 == i] = 0; weg += len(pts)
    ys, xs = np.nonzero(m)
    gesetzt = 0
    for y, x in zip(ys, xs):
        ny, nx = y + dy, x + dx
        if 0 <= ny < b and 0 <= nx < b and not n[ny, nx, 3]:
            n[ny, nx] = v[y, x]; gesetzt += 1
    Image.fromarray(out).save(aus, optimize=True)
    return {'stein_pixel': int(m.sum()), 'rest_weg': weg, 'gesetzt': gesetzt, 'groesse': f'{out.shape[1]}x{out.shape[0]}'}


if __name__ == '__main__':
    art, ein, aus = sys.argv[1:4]
    print({'strahl': strahl, 'stein': stein}[art](ein, aus))
