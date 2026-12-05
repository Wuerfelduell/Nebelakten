"""Export imagegen artwork to the DC2 pixel grid. Requires Pillow.

Usage: python tools/art/seq31b/export.py /path/to/seq31b-work
The work directory contains jobs.json and sources.json (id -> original PNG).
Original generator images are deliberately not included in the small delivery.
"""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
SPRITES = ROOT / "public/sprites"
ART = ROOT / "docs/art"
NN = Image.Resampling.NEAREST
TILES = [
    "wet_stone", "flagstone", "pale_stone", "water_edge",
    "wall", "wall_top", "plinth", "plinth_end",
    "outer_nw", "outer_ne", "outer_sw", "outer_se",
    "inner_nw", "inner_ne", "inner_sw", "inner_se",
    "shelf_empty", "shelf_full", "shelf_end_left", "shelf_end_right",
    "waterline_a", "waterline_b", "door", "window_slit",
    "stair_top", "stair_middle", "stair_bottom", "stair_landing",
    "light_a", "light_b", "threshold", "drain",
]
PROPS = [
    ["Hakenlampe", "Standlampe", "Leerer Lampenhaken", "Ölkanne"],
    ["Netzpflock", "Seilrolle", "Offenes Netzstück", "Klampe"],
    ["Maske am Bügel", "Kleiderbügel", "Leeres Maskenpaar", "Maskenständer"],
    ["Glocke ohne Klöppel", "Kleine Glocke ohne Klöppel", "Glockenjoch", "Leerer Glockenhaken"],
    ["Klarer Glaskessel", "Glasflasche", "Kesselständer", "Messinghahn"],
    ["Brückenlager", "Diagonalstrebe", "Stahlträger", "Nietplatte"],
    ["Offenes Holztürblatt", "Offenes Eisentürblatt", "Türscharnier", "Türgriff"],
    ["Zollwaage", "Zylindergewicht", "Gewichtssatz", "Leere Waagschale"],
    ["Torfballen", "Torfblock", "Heller Linienstein", "Torfkorb"],
    ["Pegelzeiger", "Pendel", "Zahnrad", "Pegelschwimmer"],
]


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def box(image, cols, rows, col, row):
    return image.crop((
        round(col * image.width / cols), round(row * image.height / rows),
        round((col + 1) * image.width / cols), round((row + 1) * image.height / rows)))


def index_image(image, palette, transparent):
    rgb = [tuple(bytes.fromhex(c[1:])) for c in palette]
    pal = Image.new("P", (1, 1))
    pal.putpalette([v for c in rgb for v in c] + list(rgb[0]) * (256 - len(rgb)))
    indexed = image.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE)
    # Keep neutral stone/fog in the slate ramp; RGB distance alone can turn
    # grey source noise into the violet reserved for occult materials.
    neutral = [rgb[i] for i in [0, 1, 2, 16, 18, 19, 20, 21, 22]]
    neutral_pal = Image.new("P", (1, 1))
    neutral_pal.putpalette([v for c in neutral for v in c] + list(neutral[0]) * (256 - len(neutral)))
    neutral_rgb = image.convert("RGB").quantize(palette=neutral_pal, dither=Image.Dither.NONE).convert("RGB")
    neutral_mask = image.convert("RGB").convert("HSV").getchannel("S").point(lambda s: 255 if s < 50 else 0)
    colors = indexed.convert("RGB")
    colors.paste(neutral_rgb, (0, 0), neutral_mask)
    # Normalize duplicate palette entries to their canonical 0..31 indices.
    lookup = {color: i for i, color in enumerate(rgb)}
    pixels = bytearray(lookup[c] for c in list(colors.get_flattened_data() if hasattr(colors, "get_flattened_data") else colors.getdata()))
    if transparent:
        alpha = image.convert("RGBA").getchannel("A")
        for i, a in enumerate(alpha.tobytes()):
            if a < 160:
                pixels[i] = 32
    result = Image.frombytes("P", image.size, bytes(pixels))
    result.putpalette([v for c in rgb for v in c] + [0, 0, 0] + list(rgb[0]) * 223)
    if transparent:
        result.info["transparency"] = 32
    return result


def export_image(job, source):
    src = Image.open(source).convert("RGBA")
    if job["id"] == "vm_register":
        out = Image.new("RGBA", (256, 256))
        for i in range(32):
            tile = box(src, 8, 4, i % 8, i // 8).resize((16, 16), NN)
            # All occupied tiles are opaque complete modules, including light-on-stone.
            base = Image.new("RGBA", tile.size, "#1a1c2c")
            base.alpha_composite(tile)
            out.paste(base, (i % 16 * 16, i // 16 * 16))
        return out
    if job["id"] == "vm_register_props":
        out = Image.new("RGBA", (256, 128))
        # Source rows have unequal pitch; cuts follow inspected alpha gutters.
        row_edges = [0, 133, 267, 403, 547, 695]
        for i in range(40):
            row, col = divmod(i, 8)
            cell = src.crop((round(col * src.width / 8), row_edges[row], round((col + 1) * src.width / 8), row_edges[row + 1]))
            mask = cell.getchannel("A").point(lambda a: 255 if a >= 160 else 0)
            bounds = mask.getbbox()
            if bounds is None:
                raise ValueError(f"Empty source prop {i}")
            cell.putalpha(mask)
            cell = cell.crop(bounds)
            scale = min(30 / cell.width, 14 / cell.height)
            cell = cell.resize((max(1, round(cell.width * scale)), max(1, round(cell.height * scale))), NN)
            out.alpha_composite(cell, (i % 8 * 32 + (32 - cell.width) // 2, i // 8 * 16 + 15 - cell.height))
        return out
    # Generator output is within a pixel of 16:9. Use the complete composition.
    return src.convert("RGB").resize((job["width"], job["height"]), NN)


def preview(manifest):
    canvas = Image.new("RGB", (1024, 2160), "#1a1c2c")
    draw = ImageDraw.Draw(canvas)
    draw.text((16, 10), "DC2 / seq31b - 43 Assets - Palette 32 - Einbau separat", fill="#eee2c5")
    draw.text((16, 32), "Tileset (2x, belegte 32 Zellen) | Props (2x, 40 Regionen, 2 Pfade pro Zeile)", fill="#a8b4c0")
    for filename, xy, crop in [
        ("tilesets/vm_register.png", (16, 56), (0, 0, 256, 32)),
        ("props/vm_register_props.png", (16, 140), (0, 0, 256, 80)),
    ]:
        im = Image.open(SPRITES / filename).convert("RGBA").crop(crop)
        im = im.resize((im.width * 2, im.height * 2), NN)
        canvas.paste(im, xy, im)
    draw.text((560, 56), "Tiles: 16x16 / 16 Spalten", fill="#eee2c5")
    draw.text((560, 76), "Wasserlinie: 20,21 @ 2 fps", fill="#a8b4c0")
    draw.text((560, 96), "Lichtfleck: 28,29 @ 1 fps", fill="#a8b4c0")
    draw.text((560, 140), "Props: je 32x16 / vier pro Pfad", fill="#eee2c5")
    for i, pair in enumerate(zip(list(manifest["paths"])[::2], list(manifest["paths"])[1::2])):
        draw.text((560, 164 + i * 22), " / ".join(pair), fill="#a8b4c0")
    labels = ["Register (480x270 auf 50%)", "Sequenz 3 (240x135)", "Sequenz 1 (240x135)", "Abspann (240x135)"]
    for c, label in enumerate(labels):
        draw.text((16 + c * 252, 320), label, fill="#eee2c5")
    for r, (path, info) in enumerate(manifest["paths"].items()):
        y = 344 + r * 162
        draw.text((16, y), path + " - " + info["room"], fill="#eee2c5")
        for c, key in enumerate(["background", "sequence3", "sequence1", "credits"]):
            im = Image.open(SPRITES / info[key]).convert("RGB").resize((240, 135), NN)
            canvas.paste(im, (16 + c * 252, y + 18))
    y = 344 + 10 * 162
    draw.text((16, y), "Verzicht - Mensch, Steg bei Ebbe, Flasche im Wasser", fill="#eee2c5")
    canvas.paste(Image.open(SPRITES / "sequences/abspann_verzicht.png").convert("RGB"), (16, y + 18))
    preview_palette = Image.new("P", (1, 1))
    flat = [v for color in manifest["palette"] for v in bytes.fromhex(color[1:])]
    preview_palette.putpalette(flat + flat[:3] * 224)
    canvas.quantize(palette=preview_palette, dither=Image.Dither.NONE).save(ART / "batch-seq31b-preview.png", optimize=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work", type=Path)
    args = parser.parse_args()
    spec, sources = read(args.work / "jobs.json"), read(args.work / "sources.json")
    palette = read(SPRITES / "manifest-fasserin.json")["palette"]
    manifest = {
        "version": 1, "batch": "seq31b", "codex": "DC2",
        "status": "exported; runtime integration pending",
        "assetCount": 43,
        "countNote": "1 tileset + 1 props + 10 backgrounds + 20 sequence cards + 11 credits = 43, not the 42 stated in the brief.",
        "paletteMaxVisibleColors": 32, "palette": palette,
        "paletteSource": "manifest-fasserin.json",
        "gridNote": "Tiles and prop region origins use 16px grid. Scene cards use native 1px raster; 135/270px heights are intentionally not multiples of 16.",
        "paths": {}, "assets": [],
    }
    names = {}
    for filename in ["seq_4_bis_1.json", "neue_pfade.json"]:
        data = read(ROOT / "src/data/packs/sequenzen" / filename)
        for key, value in data.items():
            if isinstance(value, dict) and "seqs" in value:
                names[key] = value["seqs"]
    assets = []
    for job in spec["jobs"]:
        source = Path(sources[job["id"]])
        image = export_image(job, source)
        dst = SPRITES / job["file"]
        dst.parent.mkdir(parents=True, exist_ok=True)
        index_image(image, palette, job["transparent"]).save(dst, optimize=True)
        is_sheet = job["id"] in {"vm_register", "vm_register_props"}
        asset = {
            "id": job["id"], "file": job["file"],
            "width": job["width"], "height": job["height"],
            "kind": "tileset" if job["id"] == "vm_register" else "props" if is_sheet else "background" if job["id"].startswith("bg_") else "scene",
            "transparent": job["transparent"],
            "frameWidth": 16 if is_sheet else job["width"],
            "frameHeight": 16 if is_sheet else job["height"],
            "columns": 16 if is_sheet else 1,
            "rows": job["height"] // 16 if is_sheet else 1,
        }
        if not is_sheet:
            asset["animations"] = {"still": {"frames": [0], "frameRate": 0, "repeat": 0}}
        if job["id"] == "vm_register":
            asset["cells"] = [
                {"id": "vmr_tile_" + name, "frame": i, "column": i % 16, "row": i // 16,
                 "x": i % 16 * 16, "y": i // 16 * 16, "width": 16, "height": 16}
                for i, name in enumerate(TILES)]
            asset["emptyFrames"] = list(range(32, 256))
            asset["animations"] = {
                "waterline": {"frames": [20, 21], "frameRate": 2, "repeat": -1},
                "light": {"frames": [28, 29], "frameRate": 1, "repeat": -1},
            }
            asset["lightPatchMode"] = "opaque light on matching stone; both frames are complete 16px tiles"
        if job["id"] == "vm_register_props":
            asset["regions"] = {}
            for p, path_info in enumerate(spec["paths"]):
                path = path_info[0]
                for n, label in enumerate(PROPS[p]):
                    x, y = (p % 2 * 4 + n) * 32, p // 2 * 16
                    asset["regions"][f"vmr_{path}_{n + 1}"] = {
                        "path": path, "description": label, "x": x, "y": y,
                        "width": 32, "height": 16, "cellsWide": 2, "cellsHigh": 1,
                        "frames": [y // 16 * 16 + x // 16, y // 16 * 16 + x // 16 + 1],
                    }
            asset["emptyFrames"] = list(range(80, 128))
        manifest["assets"].append(asset)
        record = dict(job)
        record["sourceFile"] = source.name
        record["sourceSha256"] = sha(source)
        record["sourceSize"] = list(Image.open(source).size)
        record["outputSha256"] = sha(dst)
        if "references" in record:
            record["references"] = [
                f"public/sprites/characters/hg_form_{job['id'].split('_', 2)[2]}.png",
                f"public/sprites/battle/hg_form_{job['id'].split('_', 2)[2]}_still.png",
            ]
            record["referencePreparation"] = "Viewed CO first-frame board and DC1 still first-frame board; nearest-neighbor enlargement only."
        assets.append(record)
    for path, room, *_ in spec["paths"]:
        manifest["paths"][path] = {
            "mapId": "vm_register_" + path, "mapTiles": [24, 16], "room": room,
            "sequence3Name": names[path]["3"]["name"], "sequence1Name": names[path]["1"]["name"],
            "tileset": "tilesets/vm_register.png",
            "props": [f"vmr_{path}_{i}" for i in range(1, 5)],
            "background": f"battle/bg_vm_register_{path}.png",
            "sequence3": f"ui/hg_seq3_{path}.png", "sequence1": f"ui/hg_seq1_{path}.png",
            "credits": f"sequences/abspann_{path}.png",
            "formReference": f"characters/hg_form_{path}.png",
        }
    manifest["refusalCredits"] = "sequences/abspann_verzicht.png"
    write(SPRITES / "manifest-seq31b.json", manifest)
    edits = []
    for e in spec.get("edits", []):
        edits.append({"id": e["id"], "prompt": e["prompt"], "inputFiles": [Path(p).name for p in e["refs"]],
                      "reason": "Correct creature identity" if e["id"].endswith("kessel") else "Remove bell clapper"})
    generation = {
        "batch": "seq31b", "tool": "built-in image_gen.imagegen",
        "baseCommit": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip(),
        "assetCount": 43, "styleBlock": spec["style"],
        "paletteSource": "public/sprites/manifest-fasserin.json", "palette": palette,
        "postprocess": [
            "Pillow nearest-neighbor to native target raster; no smoothing.",
            "32 tiles sliced from 8x4 generator atlas; packed row-major into first two 16-cell rows.",
            "40 props sliced from 8x5 atlas, alpha threshold 160, cropped and fitted inside 32x16 regions with 1px transparent margin.",
            "Fixed reference palette; nearest color without diffusion dithering. Visible palette indices 0..31; transparent index 32.",
            "Neutral source pixels (HSV saturation below 50/255) map only to the same palette's slate/fog ramp, avoiding accidental violet stone.",
            "All unused sheet cells completely transparent. Scene backgrounds completely opaque.",
        ],
        "references": ["public/sprites/manifest-halbgott.json", "public/sprites/manifest-seq31a.json",
                       "public/sprites/characters/A_player_drink.png", "public/sprites/ui/hg_seq2_laterne.png"],
        "assets": assets, "targetedCorrections": edits,
        "visualReview": {"status": "pending", "note": "Set after inspecting final-size preview; machine checks cannot verify story semantics."},
    }
    write(ART / "batch-seq31b-generation.json", generation)
    preview(manifest)
    print(f"Exported {len(assets)} PNG assets, manifest, prompts and preview.")


if __name__ == "__main__":
    main()
