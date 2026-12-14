#!/usr/bin/env python3
"""Zusätzliche JW-Abnahme; aus einem echten Repo-Checkout mit Pillow ausführen."""
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
IDS = ["pvl_vb_echo","pvl_vb_kessel","pvl_vb_eisen","pvl_vb_schluessel","pvl_vb_sq_waage","pvl_vb_sq_moor","pvl_vb_sq_uhr","cwz_bleisetzer","cwz_waffenwart","cwz_schneiderin","cwz_kesselflicker","cwz_letternfrau","cwz_pfandmeister","cwz_schaetzerin","cwz_kassenwart","cwz_sammlerin","cwz_aschehaendler"]
OUT = ROOT / "docs/art/batch-jw-handlung-validation.json"

def pixels(image):
    return list(image.convert("RGBA").getdata())

def visible_colors(image):
    return {p[:3] for p in pixels(image) if p[3] == 255}

def edge_positions(image):
    return {i for i, p in enumerate(pixels(image))
            if p[3] and (i % 16 in (0, 15) or i // 16 in (0, 31))}

def bottom(image):
    return max((i // 16 for i, p in enumerate(pixels(image)) if p[3]), default=-1)

def main():
    report = {"auftrag": "JW", "methode": "Pillow", "dateien": []}
    for ident in IDS:
        directory = ROOT / "public/sprites/characters"
        prefix = "fig_" if ident.startswith("cwz_") else ""
        source_path = directory / (prefix + ident + "_walk.png")
        target_path = directory / (ident + "_extra.png")
        source = Image.open(source_path).convert("RGBA")
        target_raw = Image.open(target_path)
        target = target_raw.convert("RGBA")
        ref = source.crop((0, 0, 16, 32))
        frames = [target.crop((i * 16, 0, (i + 1) * 16, 32)) for i in range(4)]
        ref_pixels = pixels(ref)
        diffs = [sum(a != b for a, b in zip(ref_pixels, pixels(f))) for f in frames]
        alphas = sorted({p[3] for p in pixels(target)})
        feet = all(pixels(f)[27 * 16:] == ref_pixels[27 * 16:] for f in frames)
        bottoms = [bottom(f) for f in frames]
        new_colors = len(visible_colors(target) - visible_colors(source))
        ref_edges = edge_positions(ref)
        extra_edges = [len(edge_positions(f) - ref_edges) for f in frames]
        frame23_distinct = pixels(frames[1]) != pixels(frames[2])
        good = (source.size == (64, 128) and target.size == (64, 32)
                and target_raw.mode == "RGBA" and diffs[0] == 0
                and diffs[1] > 0 and diffs[2] > 0 and frame23_distinct
                and diffs[3] <= 8 and feet and bottoms == [30] * 4
                and set(alphas) <= {0, 255} and new_colors <= 3
                and not any(extra_edges))
        report["dateien"].append({
            "id": ident, "datei": str(target_path.relative_to(ROOT)),
            "quelle": str(source_path.relative_to(ROOT)),
            "width": target.width, "height": target.height,
            "frameWidth": 16, "frameHeight": 32,
            "farben": len(visible_colors(target)),
            "vorlage_farben": len(visible_colors(ref)),
            "neue_farben": new_colors, "alpha": alphas,
            "pixel_diff_zu_frame1": diffs, "fusslinie": bottoms,
            "fusszeilen_27_bis_31_identisch": feet,
            "rand_vorlage": bool(ref_edges),
            "zusatz_randpixel": extra_edges,
            "stil_farbgrenze_bestanden": 16 <= len(visible_colors(target)) <= 32,
            "bestanden": good})
        print(f"{ident}: {'OK' if good else 'FEHLER'}; Farben {len(visible_colors(target))}; Diff {diffs}; Rand geerbt {bool(ref_edges)}")
    report["alle_auftragsspezifischen_pruefungen_bestanden"] = all(d["bestanden"] for d in report["dateien"])
    report["hinweis"] = "Die unveränderte Startpose kann die allgemeine Farbgrenze und den Randabstand verletzen. Dies ist hier eine explizite Vorgabe des Auftrags. Dieses Skript ersetzt nicht npm test oder tools/codex/pruefen.py."
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0 if report["alle_auftragsspezifischen_pruefungen_bestanden"] else 1

if __name__ == "__main__":
    raise SystemExit(main())
