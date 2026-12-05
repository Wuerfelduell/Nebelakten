#!/usr/bin/env python3
"""Gestalt-Zusätze im Kampf mit dem Körper bewegen (Seq 3 _s3 und Seq 2 _s2, Codex DZ2/EA2).

Problem der gelieferten Kampfblätter (96x96, 6x6): Brustschilde, Kästen, Rahmen, Flügel und Ringe
liegen in allen 36 Bildern Pixel für Pixel an derselben Stelle, während sich der Körper darunter
duckt, ausholt, zuckt und zusammenbricht. Sie wirken wie aufgeklebt.

Das Skript findet diese Ebene selbst (Pixel, die in mindestens 70 % der Bilder 0–29 unverändert
dieselbe Farbe haben, zu Teilen gruppiert) und setzt sie in jedem Bild neu:
- Teile ganz auf dem Körper ("Brust", ≥ 85 % der Pixel ringsum von Körper umgeben) folgen der örtlichen Körperbewegung (Verschiebung, die das Umfeld
  des Teils am besten mit Bild 0 deckt), werden auf die Körpersilhouette beschnitten, bekommen einen
  1-px-Kontaktschatten auf dem Körper und nehmen 12 % der Körperfarbe an.
- Freie Teile (Flügel, Ringe, Lichtbahnen) folgen der Körperbewegung mit einem Bild Verzögerung
  (Nachziehen) und schweben in der Ruhe-Reihe um ±1 px.
- Beim Zusammenbrechen (Reihe 6) sinken sie mit dem Körper und zerfallen im selben Maß wie er
  (geordnetes Raster statt Ausblenden, passend zum Pixelstil).
Freigewordene Stellen werden aus den Nachbarpixeln des Körpers geschlossen.

Außerdem schreibt das Skript src/data/gestaltAnker.js: je Blatt und Bild die Mitte des größten
Brust-Teils (für das pulsierende Glühen in CombatScene.formGlow) oder null, wenn er fehlt.

Aufruf:  python3 tools/art/claude_code/gestalt_zusaetze.py [--quelle <commit>]
Liest die Originale aus Git (Standard: Commit vor dem Umbau), damit erneutes Laufen dasselbe ergibt.
Danach: python3 tools/png_verlustfrei.py public/sprites/battle
"""
import argparse, io, json, os, subprocess
import numpy as np
from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PFADE = ['laterne', 'schluessel', 'echo', 'maske', 'faden', 'eisen', 'kessel', 'sq_moor', 'sq_uhr', 'sq_waage']
STUFEN = ['s2']  # Seq 3 seit Codex EJ (30.11.) ohne aufgeklebte Teile, nicht mehr bearbeiten
F = 96
QUELLE = '031d858'  # main vor PR „Gestalt-Zusätze bewegt“
MIN_ANTEIL = 0.70
SUCHE = 6
VERSATZ = 4  # so weit darf das Original einen Teil selbst verschoben haben

BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16


def lade(rel, quelle):
    if quelle:
        raw = subprocess.run(['git', '-C', REPO, 'show', f'{quelle}:public/sprites/{rel}'], check=True, capture_output=True).stdout
        im = Image.open(io.BytesIO(raw))
    else:
        im = Image.open(os.path.join(REPO, 'public', 'sprites', rel))
    a = np.array(im.convert('RGBA'))
    return np.stack([a[r * F:(r + 1) * F, c * F:(c + 1) * F] for r in range(6) for c in range(6)])


def speichere(frames, rel):
    out = np.zeros((F * 6, F * 6, 4), np.uint8)
    for i, f in enumerate(frames):
        r, c = divmod(i, 6)
        out[r * F:(r + 1) * F, c * F:(c + 1) * F] = f
    Image.fromarray(out, 'RGBA').save(os.path.join(REPO, 'public', 'sprites', rel))


def packe(f):
    return (f[..., 0].astype(np.uint32) << 24) | (f[..., 1].astype(np.uint32) << 16) | (f[..., 2].astype(np.uint32) << 8) | f[..., 3]


def teile(mask):
    """8er-Nachbarschaft mit 1 px Lücke (Schild mit Aussparungen bleibt ein Teil)."""
    lab = np.zeros(mask.shape, np.int32)
    n = 0
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if lab[y0, x0]:
            continue
        n += 1
        stack = [(y0, x0)]
        lab[y0, x0] = n
        while stack:
            y, x = stack.pop()
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < F and 0 <= xx < F and mask[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n
                        stack.append((yy, xx))
    return [lab == i for i in range(1, n + 1)]


def verschiebe(m, dx, dy, fill=0):
    out = np.full_like(m, fill)
    ys = slice(max(0, dy), F + min(0, dy))
    yt = slice(max(0, -dy), F + min(0, -dy))
    xs = slice(max(0, dx), F + min(0, dx))
    xt = slice(max(0, -dx), F + min(0, -dx))
    out[ys, xs] = m[yt, xt]
    return out


def bewegung(body0, bodyk, col0, colk, win):
    """Verschiebung (dx, dy), die den Körper im Fenster win von Bild 0 am besten auf Bild k legt."""
    best, bd = None, (0, 0)
    for dy in range(-SUCHE, SUCHE + 1):
        for dx in range(-SUCHE, SUCHE + 1):
            b = verschiebe(body0, dx, dy)
            c = verschiebe(col0, dx, dy)
            diff = (b ^ bodyk) & win
            both = b & bodyk & win
            cd = np.abs(c.astype(int) - colk.astype(int)).sum(-1)
            score = diff.sum() + 0.004 * (cd * both).sum() + 0.3 * (abs(dx) + abs(dy))
            if best is None or score < best:
                best, bd = score, (dx, dy)
    return bd


def schliesse(frame, holes, keep):
    """Löcher aus Nachbarpixeln des Körpers füllen; Ränder ohne Körper werden durchsichtig."""
    f = frame.copy()
    hole = holes.copy()
    for _ in range(14):
        if not hole.any():
            break
        new = []
        for y, x in zip(*np.nonzero(hole)):
            cols, leer = [], 0
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if (dy or dx) and 0 <= yy < F and 0 <= xx < F and not hole[yy, xx] and not keep[yy, xx]:
                        if f[yy, xx, 3]:
                            cols.append(tuple(f[yy, xx]))
                        else:
                            leer += 1
            if leer >= 5:
                new.append((y, x, (0, 0, 0, 0)))
            elif len(cols) >= 2:
                new.append((y, x, max(set(cols), key=cols.count)))
        for y, x, c in new:
            f[y, x] = c
            hole[y, x] = False
    f[hole] = 0
    return f


def bearbeite(p, st, quelle):
    rel = f'battle/hg_battle_{p}_{st}.png'
    fr = lade(rel, quelle)
    pk = packe(fr[:30])
    srt = np.sort(pk, axis=0)
    # Modus je Pixel über die Bilder 0–29
    best_val = srt[0].copy()
    best_n = np.ones((F, F), int)
    run = np.ones((F, F), int)
    for i in range(1, 30):
        same = srt[i] == srt[i - 1]
        run = np.where(same, run + 1, 1)
        upd = run > best_n
        best_n = np.where(upd, run, best_n)
        best_val = np.where(upd, srt[i], best_val)
    mode = np.stack([(best_val >> 24) & 255, (best_val >> 16) & 255, (best_val >> 8) & 255, best_val & 255], -1).astype(np.uint8)
    over = (best_n >= MIN_ANTEIL * 30) & (mode[..., 3] > 0)
    over[88:] = False  # Bodenschatten unter den Füßen bleibt, wo er ist
    comps = [c for c in teile(over) if c.sum() >= 4]
    over = np.zeros((F, F), bool)
    for c in comps:
        over |= c
    present = [np.all(fr[k] == mode, -1) & over for k in range(36)]
    body = [(fr[k][..., 3] > 0) & ~present[k] for k in range(36)]
    # Brust-Teil oder frei? (Anteil der Ränder, die in Bild 0 an Körper grenzen)
    info = []
    for c in comps:
        # Brust-Teil: fast jedes Pixel hat ringsum Körper oder Teil (Rahmen und Flügel ragen ins Leere)
        voll = body[0] | c
        innen = c & verschiebe(voll, 1, 0) & verschiebe(voll, -1, 0) & verschiebe(voll, 0, 1) & verschiebe(voll, 0, -1)
        auf = innen.sum() / max(1, c.sum())
        ys, xs = np.nonzero(c)
        win = np.zeros((F, F), bool)
        win[max(0, ys.min() - 10):ys.max() + 11, max(0, xs.min() - 10):xs.max() + 11] = True
        info.append({'m': c, 'brust': auf >= 0.85, 'win': win, 'n': int(c.sum())})
    allwin = np.ones((F, F), bool)
    out, anker, versetzt = [], [], []
    gshift = [(0, 0)] + [bewegung(body[0], body[k], fr[0][..., :3], fr[k][..., :3], allwin) for k in range(1, 36)]
    groesster = max((i for i in info if i['brust']), key=lambda i: i['n'], default=None)
    for k in range(36):
        row, col = divmod(k, 6)
        f = fr[k].copy()
        holes = np.zeros((F, F), bool)
        draws = []
        gd = gshift[k]
        a = None
        lagen = [((ox, oy), verschiebe(np.all(fr[k] == verschiebe(mode, ox, oy), -1) & (fr[k][..., 3] > 0), -ox, -oy))
                 for oy in range(-VERSATZ, VERSATZ + 1) for ox in range(-VERSATZ, VERSATZ + 1) if (ox or oy) and k]
        for it in info:
            pres = present[k] & it['m']
            if k:
                # Hat das Original den Teil (oder ein Stück davon) in diesem Bild schon selbst verschoben, z. B. beim
                # Zurückzucken im Treffer? Dann deckt er sich an Ort und Stelle nur zufällig (waagerechte Linien), und
                # Neusetzen ließe die verschobene Kopie als Rahmenrest daneben stehen. Solche Teile bleiben wie geliefert.
                mv, b = 0, (0, 0)
                for o, po in lagen:
                    c = int((po & it['m'] & ~pres).sum())
                    if c > mv:
                        mv, b = c, o
                if mv >= max(12, 0.1 * it['n']):
                    versetzt.append((k, b, mv))
                    if it is groesster:
                        ys, xs = np.nonzero(it['m'])
                        a = [round(float(xs.mean()) + b[0], 1), round(float(ys.mean()) + b[1], 1)]
                    continue
            if pres.sum() < 0.3 * it['n']:
                if it is groesster:
                    a = None
                continue
            if it['brust'] and (body[0] & it['win']).sum() >= 40:
                d = bewegung(body[0], body[k], fr[0][..., :3], fr[k][..., :3], it['win']) if k else (0, 0)
            else:
                d = gd
            if not it['brust']:
                prev = k - 1 if col else k  # Nachziehen: Bewegung des Vorbilds in derselben Reihe
                pd = gshift[prev]
                d = ((d[0] + pd[0]) // 2, (d[1] + pd[1]) // 2)
                if row == 0:
                    d = (d[0], d[1] + (0, -1, -1, 0, 1, 1)[col])
            r = 1.0
            if row == 5:  # Zusammenbrechen: Körperanteil im Umfeld bestimmt, wie viel bleibt
                r = min(1.0, (body[k] & it['win']).sum() / max(1, (body[0] & it['win']).sum()))
                if not it['brust']:
                    d = (d[0], d[1] + round((1 - r) * 6))
            holes |= pres
            draws.append((it, pres, d, r))
            if it is groesster:
                ys, xs = np.nonzero(pres)
                a = [round(float(xs.mean()) + d[0], 1), round(float(ys.mean()) + d[1], 1)] if len(xs) else None
        anker.append(a)
        f = schliesse(f, holes, np.zeros((F, F), bool))
        sil = f[..., 3] > 0
        for it, pres, d, r in draws:
            m = verschiebe(pres, *d)
            src = verschiebe(mode, *d)
            if it['brust']:
                m &= sil | verschiebe(sil, 1, 0) & verschiebe(sil, -1, 0)  # nur auf dem Körper
            if r < 1:
                m &= np.tile(BAYER, (F // 4, F // 4)) < r
            if not m.any():
                continue
            c = src[m].astype(float)
            if it['brust']:
                around = f[(verschiebe(m, 0, 2) | verschiebe(m, 2, 0) | verschiebe(m, -2, 0)) & ~m & sil]
                if len(around):
                    c[:, :3] = c[:, :3] * 0.88 + around[:, :3].mean(0) * 0.12
                # Kontaktschatten: Körperpixel direkt unter und rechts unter dem Teil abdunkeln
                sh = (verschiebe(m, 0, 1) | verschiebe(m, 1, 1)) & ~m & sil
                f[sh, :3] = (f[sh, :3] * 0.72).astype(np.uint8)
            f[m] = np.clip(c, 0, 255).astype(np.uint8)
        out.append(f)
    speichere(out, rel)
    return anker, len(comps), sum(i['brust'] for i in info), versetzt


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--quelle', default=QUELLE, help='Git-Commit mit den Original-Blättern ("" = aktuelle Dateien)')
    args = ap.parse_args()
    anker = {}
    for p in PFADE:
        for st in STUFEN:
            a, n, b, v = bearbeite(p, st, args.quelle)
            anker[f'hg_battle_{p}_{st}'] = a
            print(f'{p}_{st}: {n} Teile ({b} auf der Brust), {len(v)}x vom Original selbst bewegt, bleibt wie geliefert: {[x[0] for x in v]}')
    js = ['/**', ' * Erzeugt von tools/art/claude_code/gestalt_zusaetze.py: je Gestalt-Kampfblatt (Seq 3/2) und Bild (0–35)',
          ' * die Mitte des größten Brust-Teils im 96er-Bild, null wenn er fehlt. CombatScene.formGlow setzt dort das Glühen.', ' */',
          'export const GESTALT_ANKER = {']
    for k, v in anker.items():
        js.append(f'  {k}: {json.dumps(v, separators=(",", ":"))},')
    js.append('};')
    with open(os.path.join(REPO, 'src', 'data', 'gestaltAnker.js'), 'w', encoding='utf8') as fh:
        fh.write('\n'.join(js) + '\n')


if __name__ == '__main__':
    main()
