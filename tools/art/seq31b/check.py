"""Validate only DC2 / seq31b assets with Pillow; exits nonzero on any failure."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageStat

PATHS = ("laterne", "faden", "maske", "echo", "kessel", "eisen",
         "schluessel", "sq_waage", "sq_moor", "sq_uhr")
EXPECTED = {
    "tilesets/vm_register.png": (256, 256),
    "props/vm_register_props.png": (256, 128),
    "sequences/abspann_verzicht.png": (240, 135),
}
for path in PATHS:
    EXPECTED[f"battle/bg_vm_register_{path}.png"] = (480, 270)
    for seq in (3, 1):
        EXPECTED[f"ui/hg_seq{seq}_{path}.png"] = (240, 135)
    EXPECTED[f"sequences/abspann_{path}.png"] = (240, 135)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def pixel_values(image):
    return image.get_flattened_data() if hasattr(image, "get_flattened_data") else image.getdata()


def validate(root):
    errors, results, all_colors = [], [], set()
    sprites, art = root / "public/sprites", root / "docs/art"
    manifest = read(sprites / "manifest-seq31b.json")
    generation = read(art / "batch-seq31b-generation.json")
    palette = {tuple(bytes.fromhex(c[1:])) for c in manifest["palette"]}
    def require(condition, message):
        if not condition:
            errors.append(message)
    require(manifest.get("batch") == "seq31b", "Wrong batch")
    require(manifest.get("assetCount") == 43, "Manifest assetCount must be 43")
    require(len(palette) == 32, "Expected 32 distinct reference colors")
    reference = read(sprites / "manifest-fasserin.json")["palette"]
    require(manifest["palette"] == reference, "Palette differs from fasserin")
    assets = manifest["assets"]
    by_file = {a["file"]: a for a in assets}
    require(len(assets) == len(by_file) == 43, "Asset count or duplicate files")
    require(set(by_file) == set(EXPECTED), "Missing or unexpected manifest assets")
    require(len({a["id"] for a in assets}) == 43, "Duplicate asset IDs")
    records = {a["file"]: a for a in generation["assets"]}
    require(set(records) == set(EXPECTED), "Prompt coverage differs from assets")
    images, hashes = {}, {}
    for filename, size in EXPECTED.items():
        local_errors = len(errors)
        p = sprites / filename
        if not p.is_file():
            errors.append(f"Missing file: {filename}")
            continue
        im = Image.open(p)
        rgba = im.convert("RGBA")
        images[filename] = rgba
        a = by_file.get(filename, {})
        require(im.format == "PNG", f"{filename}: not PNG")
        require(im.mode == "P", f"{filename}: must be palette indexed")
        require(im.size == size, f"{filename}: size {im.size}, expected {size}")
        require((a.get("width"), a.get("height")) == size, f"{filename}: manifest dimensions")
        alpha_values = set(rgba.getchannel("A").tobytes())
        require(alpha_values <= {0, 255}, f"{filename}: non-binary alpha")
        colors = {tuple(v[:3]) for v in pixel_values(rgba) if v[3] != 0}
        all_colors.update(colors)
        require(0 < len(colors) <= 32, f"{filename}: visible palette size {len(colors)}")
        require(colors <= palette, f"{filename}: color outside common palette")
        is_sheet = filename.startswith(("tilesets/", "props/"))
        require(a.get("transparent") == is_sheet, f"{filename}: transparency declaration")
        require(alpha_values == ({0, 255} if is_sheet else {255}), f"{filename}: alpha coverage")
        fw, fh = (16, 16) if is_sheet else size
        require((a.get("frameWidth"), a.get("frameHeight")) == (fw, fh), f"{filename}: frame size")
        require((a.get("columns"), a.get("rows")) == (size[0] // fw, size[1] // fh), f"{filename}: grid dimensions")
        for anim, info in a.get("animations", {}).items():
            frames = info.get("frames", [])
            require(frames and all(type(f) is int and 0 <= f < a["columns"] * a["rows"] for f in frames),
                    f"{filename}/{anim}: invalid frame indices")
            require(info.get("frameRate", -1) >= 0, f"{filename}/{anim}: invalid speed")
        if not is_sheet:
            require(a.get("animations") == {"still": {"frames": [0], "frameRate": 0, "repeat": 0}},
                    f"{filename}: static frame declaration")
        digest = hashlib.sha256(p.read_bytes()).hexdigest()
        require(digest not in hashes, f"{filename}: duplicate image of {hashes.get(digest)}")
        hashes[digest] = filename
        require(records.get(filename, {}).get("outputSha256") == digest, f"{filename}: generation hash mismatch")
        require(records.get(filename, {}).get("prompt", "").startswith(generation["styleBlock"]),
                f"{filename}: missing complete style prefix")
        results.append({"file": filename, "size": list(im.size), "mode": im.mode,
                        "visibleColors": len(colors), "alpha": sorted(alpha_values),
                        "sha256": digest, "bytes": p.stat().st_size,
                        "status": "pass" if len(errors) == local_errors else "fail"})

    # All tile cells, including the transparent reserve, are accounted for.
    tile_file = "tilesets/vm_register.png"
    tile = images.get(tile_file)
    tile_meta = by_file.get(tile_file, {})
    cells = tile_meta.get("cells", [])
    require(len(cells) == 32, "Tileset must list exactly 32 occupied cells")
    require(len({c.get("id") for c in cells}) == 32, "Duplicate tile IDs")
    require([c.get("frame") for c in cells] == list(range(32)), "Tile frame ordering")
    require(tile_meta.get("emptyFrames") == list(range(32, 256)), "Tileset empty cell list")
    if tile:
        require(tile.crop((0, 32, 256, 256)).getchannel("A").getbbox() is None, "Unused tile cells not empty")
        for i, c in enumerate(cells):
            x, y = i % 16 * 16, i // 16 * 16
            require((c.get("x"), c.get("y"), c.get("width"), c.get("height")) == (x, y, 16, 16),
                    f"Tile {i}: region off grid")
            require(tile.crop((x, y, x + 16, y + 16)).getchannel("A").getextrema() == (255, 255),
                    f"Tile {i}: incomplete opaque tile")
        expected_anims = {
            "waterline": {"frames": [20, 21], "frameRate": 2, "repeat": -1},
            "light": {"frames": [28, 29], "frameRate": 1, "repeat": -1},
        }
        require(tile_meta.get("animations") == expected_anims, "Tile animation definitions")
        for name, info in expected_anims.items():
            first, second = [tile.crop((i % 16 * 16, i // 16 * 16, i % 16 * 16 + 16, i // 16 * 16 + 16)).tobytes()
                             for i in info["frames"]]
            require(first != second, f"{name}: both frames identical")

    prop_file = "props/vm_register_props.png"
    props = images.get(prop_file)
    prop_meta = by_file.get(prop_file, {})
    regions = prop_meta.get("regions", {})
    region_ids = {f"vmr_{p}_{n}" for p in PATHS for n in range(1, 5)}
    require(set(regions) == region_ids, "Expected exactly 40 named prop regions")
    require(prop_meta.get("emptyFrames") == list(range(80, 128)), "Props empty cell list")
    occupied = set()
    if props:
        require(props.crop((0, 80, 256, 128)).getchannel("A").getbbox() is None, "Unused prop rows not empty")
        for pi, path in enumerate(PATHS):
            for n in range(4):
                rid = f"vmr_{path}_{n + 1}"
                region = regions.get(rid, {})
                x, y = (pi % 2 * 4 + n) * 32, pi // 2 * 16
                require((region.get("x"), region.get("y"), region.get("width"), region.get("height")) == (x, y, 32, 16),
                        f"{rid}: wrong two-path row layout")
                expected_frames = [y // 16 * 16 + x // 16, y // 16 * 16 + x // 16 + 1]
                require(region.get("frames") == expected_frames, f"{rid}: cell list mismatch")
                require(not occupied.intersection(expected_frames), f"{rid}: overlaps another prop")
                occupied.update(expected_frames)
                a = props.crop((x, y, x + 32, y + 16)).getchannel("A")
                bounds = a.getbbox()
                require(bounds is not None, f"{rid}: empty region")
                if bounds:
                    require(bounds[0] >= 1 and bounds[1] >= 1 and bounds[2] <= 31 and bounds[3] <= 15,
                            f"{rid}: missing transparent border / cell clipping")

    require(set(manifest.get("paths", {})) == set(PATHS), "Path mapping incomplete")
    seq_names = {}
    for filename in ["seq_4_bis_1.json", "neue_pfade.json"]:
        data = read(root / "src/data/packs/sequenzen" / filename)
        seq_names.update({k: v["seqs"] for k, v in data.items() if isinstance(v, dict) and "seqs" in v})
    luminance = []
    for path in PATHS:
        mapping = manifest.get("paths", {}).get(path, {})
        require(mapping.get("mapId") == f"vm_register_{path}" and mapping.get("mapTiles") == [24, 16],
                f"{path}: wrong room map metadata")
        require(mapping.get("props") == [f"vmr_{path}_{n}" for n in range(1, 5)], f"{path}: prop mapping")
        for key, expected in {
            "background": f"battle/bg_vm_register_{path}.png",
            "sequence3": f"ui/hg_seq3_{path}.png",
            "sequence1": f"ui/hg_seq1_{path}.png",
            "credits": f"sequences/abspann_{path}.png",
        }.items():
            require(mapping.get(key) == expected, f"{path}/{key}: wrong mapping")
        for seq in (3, 1):
            require(mapping.get(f"sequence{seq}Name") == seq_names[path][str(seq)]["name"],
                    f"{path}: sequence {seq} name differs from canonical data")
        f3, f1 = f"ui/hg_seq3_{path}.png", f"ui/hg_seq1_{path}.png"
        if f3 in images and f1 in images:
            l3, l1 = [ImageStat.Stat(images[f].convert("L")).mean[0] for f in (f3, f1)]
            require(l1 > l3, f"{path}: sequence 1 must be brighter than sequence 3")
            luminance.append({"path": path, "sequence3": round(l3, 2), "sequence1": round(l1, 2)})
    require(manifest.get("refusalCredits") == "sequences/abspann_verzicht.png", "Missing refusal credits mapping")
    require(len(all_colors) <= 32, "Batch union exceeds 32 visible colors")
    require((art / "batch-seq31b-preview.png").is_file(), "Missing preview")
    require("seq31b" in (art / "README.md").read_text(encoding="utf-8"), "Missing README entry")
    require(generation.get("visualReview", {}).get("status") == "pass", "Final manual visual review pending")
    return {
        "batch": "seq31b", "status": "pass" if not errors else "fail",
        "expectedPngAssets": 43, "validatedPngAssets": len(results),
        "paletteUnionVisibleColors": len(all_colors),
        "occupiedTileCells": len(cells), "propRegions": len(regions),
        "totalAssetBytes": sum(a["bytes"] for a in results),
        "checks": ["exact filenames and dimensions", "indexed common palette <=32 visible colors",
                   "binary alpha and opaque scenes", "16px tile/region coordinates",
                   "empty cells and transparent prop margins", "non-overlapping 40 regions",
                   "animation frames and speeds", "complete path mappings and canonical names",
                   "unique images and provenance hashes", "sequence1 brighter than sequence3",
                   "complete style-prefixed prompt coverage", "preview and README"],
        "limits": "Palette, alpha and geometry checks are automatic. Silhouette, motifs, no text and visual pixel quality were reviewed manually at native size; the script does not infer narrative content.",
        "visualReview": generation.get("visualReview"), "sequenceLuminance": luminance,
        "assets": results, "errors": errors,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[3])
    args = parser.parse_args()
    report = validate(args.root.resolve())
    dst = args.root / "docs/art/batch-seq31b-validation.json"
    dst.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{report['status'].upper()}: {report['validatedPngAssets']}/43 PNGs; "
          f"{report['paletteUnionVisibleColors']} colors; {report['propRegions']} props; "
          f"{report['totalAssetBytes']} bytes")
    for error in report["errors"]:
        print("ERROR:", error)
    raise SystemExit(1 if report["errors"] else 0)


if __name__ == "__main__":
    main()
