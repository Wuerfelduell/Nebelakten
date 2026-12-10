#!/usr/bin/env python3
"""KQ: unabhängige Pillow-Prüfung der 20 Bestiar-Karten, kein Spielcode."""
from pathlib import Path
from PIL import Image
import hashlib
import json

ROOT = Path(__file__).resolve().parents[3]
DIR = ROOT / "public/sprites/ui/bestiary"
IDS = ["holt_training","kg_schlotgeist","kg_kanalrettung","kg_rattenschwarm","wx_grauspaeher_fight","k2a_tinte_kampf","k2a_bittere_mittel_kampf","k2a_hafenrecht_kampf","k2a_letztes_bild_kampf","k2a_letztes_bild_vane_kampf","laternenbestie","kokonspinne","ph_namenlose_echo","ph_buergermeister_echo","ph_ertrunkener_1","ph_ertrunkener_2","ph_ertrunkener_3","fs_boxer_1","dan_zahlmeister_boss","starling_stern"]
STYLE_NAMES = ["F_nachhall.png", "gr_za_brask.png", "gr_za_kalkfresser.png", "F_fs_boxer_2.png", "F_dan_zahlmeister.png"]

def blob_sha(path):
    data = path.read_bytes()
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def rgba(path):
    with Image.open(path) as im:
        return im.convert("RGBA")

styles = {name: rgba(DIR / name) for name in STYLE_NAMES if (DIR / name).is_file()}
cards = []
for id in IDS:
    path = DIR / ("F_" + id + ".png")
    im = rgba(path)
    pixels = list(im.getdata())
    colors = len({p[:3] for p in pixels if p[3]})
    alpha = sorted({p[3] for p in pixels})
    copy = id == "holt_training"
    similarity = {name: round(100 * sum(a == b for a, b in zip(pixels, other.getdata())) / len(pixels), 2)
                  for name, other in styles.items() if other.size == im.size}
    entry = {
        "id": id, "file": str(path.relative_to(ROOT)), "width": im.width, "height": im.height,
        "colors": colors, "alpha": alpha, "dimensions_pass": im.size == (96, 128),
        "alpha_pass": set(alpha) <= {0, 255},
        "palette_pass": None if copy else 16 <= colors <= 32,
        "exact_copy": blob_sha(path) == blob_sha(DIR / "F_sparring.png") if copy else None,
        "style_similarity_percent": similarity,
        "style_similarity_pass": None if copy else all(v <= 25 for v in similarity.values()),
        "card_sha": blob_sha(path)
    }
    entry["pass"] = all(entry[k] is not False for k in ("dimensions_pass", "alpha_pass", "palette_pass", "exact_copy", "style_similarity_pass"))
    cards.append(entry)
    print(f'{id}: {im.width}x{im.height}, {colors} Farben, Alpha {alpha}, {"PASS" if entry["pass"] else "FAIL"}')
result = {"batch": "kq-bestiar-karten", "measurement": "Pillow", "missing_style_references": [name for name in STYLE_NAMES if name not in styles], "cards": cards, "technical_pass": all(c["pass"] for c in cards), "visual_approval": "separate Sichtprüfung erforderlich"}
out = ROOT / "docs/art/batch-kq-bestiar-karten-validation.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
raise SystemExit(0 if result["technical_pass"] else 1)
