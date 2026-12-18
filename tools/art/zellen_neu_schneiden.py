"""Kampfblatt in größere Zellen umpacken, ohne ein Pixel zu ändern (Seb 17.12., Boss-Video-Kritik).

Viele Codex-Bossblätter sind über das 96er-Raster hinaus gezeichnet: die Pfütze der Namenlosen liegt oben in der
nächsten Zeile, Karten und Blütenblätter fliegen in den Nachbarframe. Im Spiel reißt das an der Zellkante ab.
Das Skript sucht zusammenhängende Pixelgruppen über das ganze Blatt, gibt jede Gruppe dem Frame, in dem der
größte Teil liegt, und setzt jeden Frame mit Rand in eine größere Zelle (Standard 96 -> 128, 16 px Rand ringsum).
Die Mitte jedes Frames bleibt, wo sie war; Phaser misst die Fußlinie selbst neu (Fusslinie.js).

Was danach noch an der alten Kante gerade endet (Lichtstrahl, geworfener Stein), wird über 6 Spalten ausgedünnt:
das sind die einzigen Pixel, die wegfallen; sonst wird kein Pixel verändert. Links (Richtung Spieler, wo Effekte
hinfliegen) immer, rechts und oben nur bei kleinen Teilen (Blätter, Splitter), nie am Körper der Figur.
Gruppen, die zwei Frames wirklich verbinden (je Teil mindestens 15 % und 150 Pixel), werden am Raster geteilt.
Kleine abgetrennte Stücke nah an einer Zellkante (Pfützenrand, Karten, Blätter) gehen in den Nachbarframe, wenn
dessen Pixel näher liegen als die übrigen Pixel des eigenen Frames.

Aufruf: python3 tools/art/zellen_neu_schneiden.py <ein.png> <aus.png> [alt=96] [neu=128] [--nach-links]
--schatten-weg: flache Schattenstriche, die im Frame darunter lagen, fallen weg statt unter die Füße zu wandern.
--ohne-ausduennen: gerade Kanten bleiben (wenn danach z. B. ein Strahl verlängert wird).
--nach-links: abgetrennte Stücke am rechten Zellrand gehören zum rechten Nachbarn (Effekt flog über dessen linke Kante).
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree


def umpacken(ein, aus, alt=96, neu=128, alpha_min=1, nach_links=False, schatten_weg=False, ausduennen=True):
    im = np.array(Image.open(ein).convert('RGBA'))
    H, W = im.shape[:2]
    rows, cols = H // alt, W // alt
    rand = (neu - alt) // 2
    deck = im[:, :, 3] >= alpha_min
    lab, n = ndimage.label(deck, structure=np.ones((3, 3), int))
    zelle = (np.arange(H)[:, None] // alt).clip(0, rows - 1) * cols + (np.arange(W)[None, :] // alt).clip(0, cols - 1)
    ziel = np.full((H, W), -1, int)
    geteilt = verschoben = 0
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        m = lab[sl] == i
        z = zelle[sl][m]
        anz = np.bincount(z, minlength=rows * cols)
        teile = np.nonzero(anz)[0]
        haupt = anz.argmax()
        gross = [t for t in teile if anz[t] >= 150 and anz[t] >= 0.15 * m.sum()]
        sub = ziel[sl]
        if len(gross) > 1:
            sub[m] = z  # echte Verbindung zweier Frames: am Raster lassen
            geteilt += 1
        else:
            sub[m] = haupt
            verschoben += int(m.sum() - anz[haupt])
    # Zweiter Schritt: kleine Randstücke dem näheren Frame geben. Alle Entscheidungen fallen gegen den Stand nach
    # Schritt 1 und gegen die festen Pixel (ohne andere Randstücke), damit sich nichts kettenweise verschiebt.
    band = 14
    kand = []
    pro_frame = np.bincount(ziel[ziel >= 0], minlength=rows * cols)
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        m = lab[sl] == i
        f = int(ziel[sl][m][0])
        r, c = divmod(f, cols)
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        if m.sum() > 0.3 * pro_frame[f]: continue
        nach = []
        if y1 - r * alt <= band and r > 0: nach.append(f - cols)
        if (r + 1) * alt - y0 <= band and r < rows - 1: nach.append(f + cols)
        if x1 - c * alt <= band and c > 0: nach.append(f - 1)
        if (c + 1) * alt - x0 <= band and c < cols - 1: nach.append(f + 1)
        # Flacher breiter Streifen oben in der Zelle (Pfützen-/Bodenrand): gehört zu den Füßen des Frames darüber
        flach = (y1 - y0) <= 12 and (x1 - x0) >= 16 and y1 - r * alt <= band and r > 0
        if schatten_weg and (y1 - y0) <= 6 and (x1 - x0) >= 6 and (r + 1) * alt - y0 <= band:
            ziel[sl][m] = -1  # Schattenstrich unten in der eigenen Zelle, mit Lücke unter den Füßen
            continue
        if nach: kand.append((i, sl, m, f, nach, flach))
    # a) flache Streifen zuerst, b) dann Abstände gegen alle Pixel der Frames (nur das Stück selbst ausgenommen)
    rest = []
    for i, sl, m, f, nach, flach in kand:
        oben = f - cols
        ro, co = divmod(oben, cols) if oben >= 0 else (0, 0)
        if flach and (ziel[ro * alt + alt - band:ro * alt + alt, co * alt:co * alt + alt] == oben).any():
            # schatten_weg: der Schattenstrich lag 8 px unter den Füßen und ließe die Figur schweben (Fusslinie misst ihn mit);
            # die Bühne zeichnet ohnehin einen eigenen Schatten
            ziel[sl][m] = -1 if schatten_weg else oben
            verschoben += int(m.sum())
        else:
            rest.append((i, sl, m, f, nach))
    stand = ziel.copy()
    for i, sl, m, f, nach in rest:
        pts = np.argwhere(m) + [sl[0].start, sl[1].start]
        def abstand(g):
            mm = stand == g
            mm[sl] &= ~m
            q = np.argwhere(mm)
            return cKDTree(q).query(pts)[0].min() if len(q) else 1e9
        best, d_best = None, abstand(f)
        r, c = divmod(f, cols)
        if nach_links and f + 1 in nach and sl[1].start >= (c + 1) * alt - band and d_best > 2 and (stand == f + 1).any():
            # Effekte fliegen nach links (zum Spieler): abgetrennte Stücke am rechten Rand sind über die linke Kante
            # des rechten Nachbarn hinausgeflogen (Karten im Schuldnetz)
            ziel[sl][m] = f + 1
            verschoben += int(m.sum())
            continue
        for g in nach:
            d = abstand(g)
            if d < d_best - 1: best, d_best = g, d
        if best is not None:
            ziel[sl][m] = best
            verschoben += int(m.sum())
    dx = np.zeros((H, W), int)
    if nach_links:
        # Rinne: rechts von der letzten ganz leeren Spalte im rechten Randstreifen liegt, was über die linke Kante
        # des rechten Nachbarn hinausgeflogen ist (pixelgenau, auch wenn es an eigenen Fäden hängt)
        for f in range(rows * cols):
            r, c = divmod(f, cols)
            if c == cols - 1 or not (ziel == f + 1).any(): continue
            y0, x0 = r * alt, c * alt
            blk = ziel[y0:y0 + alt, x0:x0 + alt] == f
            leer = [x for x in range(alt - band - 6, alt - 1) if not blk[:, x].any()]
            if not leer: continue
            xe = leer[-1]
            teil = blk[:, xe + 1:]
            if teil.any():
                ziel[y0:y0 + alt, x0 + xe + 1:x0 + alt][teil] = f + 1
                verschoben += int(teil.sum())
                # Rinne schließen: das Stück rückt an den Inhalt des Nachbarn heran (höchstens 3 px), damit keine
                # senkrechte Lücke an der alten Kante bleibt
                zeilen = teil.any(1)
                g1 = alt - 1 - (xe + 1 + np.nonzero(teil.any(0))[0].max())
                nb = ziel[y0:y0 + alt, x0 + alt:x0 + 2 * alt] == f + 1
                spalten = np.nonzero(nb[zeilen].any(0))[0]
                if len(spalten):
                    schub = min(3, g1 + int(spalten.min()))
                    dx[y0:y0 + alt, x0 + xe + 1:x0 + alt][teil] = schub
    out = np.zeros((rows * neu, cols * neu, 4), np.uint8)
    abgeschnitten = 0
    weg = int((deck & (ziel < 0)).sum())
    ys, xs = np.nonzero(ziel >= 0)
    for y, x in zip(ys, xs):
        f = ziel[y, x]
        r, c = divmod(f, cols)
        ny, nx = y - r * alt + rand, x - c * alt + rand + dx[y, x]
        if 0 <= ny < neu and 0 <= nx < neu:
            out[r * neu + ny, c * neu + nx] = im[y, x]
        else:
            abgeschnitten += 1
    # Dritter Schritt: was an der alten Zellkante wirklich gerade endet (Lichtstrahl, Stein), läuft über 6 Spalten
    # per Bayer-Muster aus, statt senkrecht abzureißen (wie tools/art/rand_ausduennen.py). Nur gerade Läufe ab 6 px.
    ausgeduennt = 0
    bay = [[0, 2], [3, 1]]
    lauf_min, tiefe = 6, (6 if ausduennen else 0)
    for r in range(rows):
        for c in range(cols):
            z = out[r * neu:(r + 1) * neu, c * neu:(c + 1) * neu]
            a = z[:, :, 3] > 0
            zl, _ = ndimage.label(a, structure=np.ones((3, 3), int))
            groesse = np.bincount(zl.ravel()); groesse[0] = 0
            koerper = groesse >= 0.15 * a.sum()  # Teile der Figur selbst: rechts/oben nie ausdünnen
            for seite in ('links', 'rechts', 'oben'):
                for o in range(7):  # Kante liegt oft 1–6 px innerhalb der alten Zelle
                    if seite == 'oben':
                        e = rand + o; kante, aussen = a[e, :], a[e - 1, :]
                    elif seite == 'links':
                        e = rand + o; kante, aussen = a[:, e], a[:, e - 1]
                    else:
                        e = rand + alt - 1 - o; kante, aussen = a[:, e], a[:, e + 1]
                    if kante.any(): break
                frei = kante & ~aussen
                i = 0
                while i < neu:
                    if not frei[i]:
                        i += 1; continue
                    j = i
                    while j < neu and frei[j]: j += 1
                    if j - i >= lauf_min:
                        for k in range(i, j):
                            if seite != 'links':
                                yy, xx = (e, k) if seite == 'oben' else (k, e)
                                if koerper[zl[yy, xx]]: continue
                            for d in range(tiefe):
                                if seite == 'oben': yy, xx = e + d, k
                                elif seite == 'links': yy, xx = k, e + d
                                else: yy, xx = k, e - d
                                if z[yy, xx, 3] and (bay[k % 2][d % 2] + 0.5) / 4 > d / tiefe:
                                    z[yy, xx] = 0; ausgeduennt += 1
                    i = j
    Image.fromarray(out).save(aus, optimize=True)
    return {'gruppen': n, 'verschobene_pixel': verschoben, 'geteilt': geteilt, 'abgeschnitten': abgeschnitten, 'ausgeduennt': ausgeduennt, 'schatten_weg': weg,
            'groesse': f'{cols * neu}x{rows * neu}'}


if __name__ == '__main__':
    a = [v for v in sys.argv[1:] if not v.startswith('--')]
    print(umpacken(a[0], a[1], *(int(v) for v in a[2:4]), nach_links='--nach-links' in sys.argv,
                   schatten_weg='--schatten-weg' in sys.argv, ausduennen='--ohne-ausduennen' not in sys.argv))
