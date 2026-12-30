#!/usr/bin/env python3
"""PS ruhig: entfernt die schrägen, halbdurchsichtigen Bänder aus den PS-Zwischenbildern.

Codex hat bei Paket PS die Hintergründe der neuen Zwischenbilder mit diagonalen
Lichtbändern überzogen. Diese Fassung rechnet das Band heraus:

1. Echter Hintergrund B je Einstellung = häufigster Wert je Pixel über die ALTEN
   Bilder der Einstellung (main), dort ist der Hintergrund pixelgleich.
2. Band D = neu - B auf sicheren Hintergrundpixeln, als Fläche geglättet
   (Median) und unter Figur/Buch per nächstem Nachbarn fortgesetzt.
3. Korrigiert = neu - D. Wo das wieder (fast) B ist, wird exakt B gesetzt;
   der Rest (Figur, Seite, Steckbrief) behält die neue Pose ohne Bandtönung.
4. Ergebnis in die Palette des alten Bildes zurück (nächste Farbe).

Aufruf: python3 tools/art/ps/ruhig.py <alt_dir> <neu_dir> <out_dir>
Die Verzeichnisse enthalten <szene>_<NN>.png.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HIER = Path(__file__).resolve().parent
SZENEN = {
    "ov_f3_spur_revier": range(30, 40),
    "ow_f7_kontor": range(8, 12),
    "ox_e5_schleier": range(20, 26),
    "oy_e9_ernte": range(2, 12),
    "pa_k2_ankunft": range(19, 26),
    "pa_k2e_turm": range(31, 40),
    "pc_k4_auftakt": range(18, 27),
}
# Kontor: die Tür selbst bewegt sich, dort die Bandschätzung großflächig glätten
GLATT = {"ow_f7_kontor": 41}
GUELTIG = 60      # |neu - B| darunter: Pixel taugt zum Schätzen des Bandes
FEIN = 10         # im Bewegungsbereich: so nah an einem alten Wert = einrasten
NACHBAR = 45      # freigelegter Hintergrund: so nah am Nachbar-Schlüsselbild = übernehmen
SNAP = 30         # |korrigiert - B| darunter: exakt alten Hintergrund setzen


def lade(p):
    im = Image.open(p)
    return im, np.array(im.convert("RGB")).astype(np.int16)


def einstellung(szene, nr, starts):
    s = [a for a in starts if a <= nr][-1]
    folgende = [a for a in starts if a > nr]
    e = (folgende[0] - 1) if folgende else 40
    return range(s, e + 1)


def modus(stapel):
    # häufigster RGB-Wert je Pixel
    k = (stapel[..., 0].astype(np.int64) << 16) | (stapel[..., 1].astype(np.int64) << 8) | stapel[..., 2]
    n = k.shape[0]
    srt = np.sort(k, axis=0)
    best = srt[0].copy()
    bestc = np.zeros(k.shape[1:], np.int32)
    lauf = np.ones(k.shape[1:], np.int32)
    for i in range(1, n):
        gleich = srt[i] == srt[i - 1]
        lauf = np.where(gleich, lauf + 1, 1)
        neu = lauf > bestc
        best = np.where(neu, srt[i], best)
        bestc = np.where(neu, lauf, bestc)
    rgb = np.stack([(best >> 16) & 255, (best >> 8) & 255, best & 255], -1).astype(np.int16)
    return rgb, bestc / n


def _fuellen(werte, ok):
    """Je Spalte den letzten gültigen Wert von oben nach unten weitertragen (+ Abstand)."""
    h = ok.shape[0]
    idx = np.where(ok, np.arange(h)[:, None], -1)
    idx = np.maximum.accumulate(idx, axis=0)
    hat = idx >= 0
    idx_c = np.clip(idx, 0, None)
    cols = np.arange(ok.shape[1])[None, :]
    v = werte[idx_c, cols]
    abst = np.where(hat, np.arange(h)[:, None] - idx, 10 ** 6)
    return v, abst


def band_karte(n, B, gueltig, glatt=7):
    """Bandtönung je Pixel.

    Auf gültigen Hintergrundpixeln: 5x5-Mittel der gemessenen Tönung.
    Unter Figur/Buch: entlang der Richtung fortgesetzt, in der beide Enden der
    Linie dieselbe Tönung haben (die Bänder sind gerade Flächen).
    """
    d = (n - B).astype(np.float32)
    w = gueltig.astype(np.float32)
    nen = ndimage.uniform_filter(w, 5)
    lokal = np.stack([ndimage.uniform_filter(d[..., c] * w, 5) for c in range(3)], -1) / np.maximum(nen, 1e-3)[..., None]
    h, wd = gueltig.shape
    best_fehler = np.full((h, wd), np.inf, np.float32)
    D_fort = np.zeros_like(d)
    for winkel in range(0, 180, 5):
        def dreh(x, wk, order=0):
            return ndimage.rotate(x, wk, reshape=True, order=order, mode="constant", cval=0)
        okr = dreh(w, winkel) > 0.5
        lr = np.stack([dreh(lokal[..., c], winkel) for c in range(3)], -1)
        v1, a1 = _fuellen(lr, okr)
        v2, a2 = _fuellen(lr[::-1], okr[::-1])
        v2, a2 = v2[::-1], a2[::-1]
        fehler = np.abs(v1 - v2).max(-1) + 0.02 * np.minimum(a1 + a2, 10 ** 4)
        fehler[(a1 >= 10 ** 6) | (a2 >= 10 ** 6)] = np.inf
        mitte = (v1 + v2) / 2
        # zurückdrehen und auf Bildgröße schneiden
        def zurueck(x, order=0):
            r = ndimage.rotate(x, -winkel, reshape=True, order=order, mode="constant", cval=np.inf if x.dtype.kind == "f" and x.ndim == 2 else 0)
            hh, ww = r.shape[:2]
            y0, x0 = (hh - h) // 2, (ww - wd) // 2
            return r[y0:y0 + h, x0:x0 + wd]
        f = zurueck(np.where(np.isfinite(fehler), fehler, 1e9).astype(np.float32))
        f[f == 0] = 1e9  # Rand der Drehung
        m = np.stack([zurueck(mitte[..., c]) for c in range(3)], -1)
        besser = f < best_fehler
        best_fehler = np.where(besser, f, best_fehler)
        D_fort[besser] = m[besser]
    # Richtungswahl je Pixel streut: Fortsetzung glätten, damit keine Sprenkel entstehen
    D_fort = np.stack([ndimage.median_filter(D_fort[..., c], size=glatt) for c in range(3)], -1)
    sicher = nen > 0.3
    D = np.where(sicher[..., None], lokal, D_fort)
    rest = ~sicher & (best_fehler >= 1e8)
    if rest.any():
        idx = ndimage.distance_transform_edt(rest, return_distances=False, return_indices=True)
        D = D[idx[0], idx[1]]
    return D


def zusammen(maske, mindest=60):
    """Nur zusammenhängende Flächen einrasten: einzelne Pixel würden sprenkeln."""
    m = ndimage.binary_opening(maske, iterations=2)
    lab, k = ndimage.label(m)
    if not k:
        return m
    groesse = ndimage.sum(m, lab, range(1, k + 1))
    return np.isin(lab, 1 + np.flatnonzero(groesse >= mindest))


def palette_quant(rgb, vorlage):
    pal = np.unique(np.array(vorlage.convert("RGB")).reshape(-1, 3), axis=0).astype(np.int32)
    flat = rgb.reshape(-1, 3).astype(np.int32)
    out = np.empty_like(flat)
    for i in range(0, len(flat), 20000):
        blk = flat[i:i + 20000]
        dist = ((blk[:, None, :] - pal[None, :, :]) ** 2).sum(2)
        out[i:i + 20000] = pal[dist.argmin(1)]
    return out.reshape(rgb.shape).astype(np.uint8)


def main(alt_dir, neu_dir, out_dir):
    alt_dir, neu_dir, out_dir = Path(alt_dir), Path(neu_dir), Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    starts_all = json.loads((HIER / "einstellungen.json").read_text())
    for szene, nrs in SZENEN.items():
        starts = [e[0] for e in starts_all[szene]]
        for nr in nrs:
            shot = einstellung(szene, nr, starts)
            stapel = np.stack([lade(alt_dir / f"{szene}_{i:02d}.png")[1] for i in shot])
            B0, anteil = modus(stapel)
            vorlage, _ = lade(alt_dir / f"{szene}_{nr:02d}.png")
            _, n = lade(neu_dir / f"{szene}_{nr:02d}.png")
            # 1) Band grob schätzen: dort, wo die alte Einstellung ruhig war und neu nah dran ist
            ruhig_alt = (stapel == B0[None]).all(-1).all(0)
            g0 = ruhig_alt & (np.abs(n - B0).max(2) < 45)
            D = band_karte(n, B0, g0, GLATT.get(szene, 7))
            korr = np.clip(n - np.rint(D).astype(np.int16), 0, 255)
            # 2) Bewegungsbereich: wo sich die alte Einstellung bewegt oder neu klar abweicht
            bewegt_alt = ~ruhig_alt
            abw = np.abs(korr - B0).max(2) >= SNAP
            vg = ndimage.binary_opening(abw, iterations=1)
            lab, k = ndimage.label(vg)
            if k:
                groesse = ndimage.sum(vg, lab, range(1, k + 1))
                vg = np.isin(lab, 1 + np.flatnonzero(groesse >= 40))
            vg = vg | bewegt_alt
            vg = ndimage.binary_closing(vg, iterations=2)
            vg = ndimage.binary_fill_holes(vg)
            vg = ndimage.binary_dilation(vg, iterations=1)
            # neue Pose als feste Fläche: weicht von beiden Nachbar-Schlüsselbildern ab;
            # dort wird nichts eingerastet (sonst Flecken aus Brettern/alten Posen)
            keys = [lade(alt_dir / f"{szene}_{nb:02d}.png")[1] for nb in (nrs.start - 1, nrs.stop) if nb in shot]
            if keys:
                fern = np.min([np.abs(kb - korr).max(2) for kb in keys], axis=0) >= NACHBAR
                fest = ndimage.binary_fill_holes(ndimage.binary_closing(vg & fern, iterations=3))
            else:
                fest = np.zeros_like(vg)
            # Restrauschen: im Bewegungsbereich auf einen alten Wert einrasten, wenn fast gleich
            dist = np.abs(stapel - korr[None]).max(-1)
            k = dist.argmin(0)
            h, w = k.shape
            kand = stapel[k, np.arange(h)[:, None], np.arange(w)[None, :]]
            rast = zusammen(vg & ~fest & (dist.min(0) <= FEIN))
            korr = np.where(rast[..., None], kand, korr)
            # freigelegter Hintergrund: an das Nachbar-Schlüsselbild davor/danach anlehnen
            for nb in (nrs.start - 1, nrs.stop):
                if nb in shot:
                    _, kb = lade(alt_dir / f"{szene}_{nb:02d}.png")
                    nah = zusammen(vg & ~fest & ~rast & (np.abs(kb - korr).max(2) < NACHBAR))
                    korr = np.where(nah[..., None], kb, korr)
            out = np.where(vg[..., None], korr, B0)
            q = palette_quant(out, vorlage)
            Image.fromarray(q).save(out_dir / f"{szene}_{nr:02d}.png")
            print(szene, nr, f"Hintergrund exakt alt {(~vg).mean():.1%}")


if __name__ == "__main__":
    main(*sys.argv[1:4])
