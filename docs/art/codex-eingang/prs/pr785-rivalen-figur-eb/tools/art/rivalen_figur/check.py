"""Validate the rivalen_figur manifest and PNGs against the repository templates."""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image

BATCH = "rivalen_figur"
ROOT = Path(__file__).resolve().parents[3]
SPRITES = Path("public/sprites")
SCHEMA = {
    "walk": ((16, 32, 4, 4), "characters/fasserin_walk.png", ("down", "left", "right", "up")),
    "head": ((24, 24, 1, 1), "portraits/heads/vmn_fischerin.png", ("neutral",)),
    "portrait": ((64, 64, 4, 1), "portraits/fasserin_emotions.png",
                 ("neutral", "spöttisch", "wütend", "respektvoll")),
}
RIVALS = (
    "laterne", "faden", "maske", "echo", "kessel", "eisen", "schluessel",
    "sq_waage", "sq_moor", "sq_uhr",
)
OUTLINE = (26, 28, 44, 255)


def digest(image):
    return hashlib.sha256(image.tobytes()).hexdigest()


def frames(image, fw, fh, columns, rows):
    return [
        image.crop((x * fw, y * fh, (x + 1) * fw, (y + 1) * fh))
        for y in range(rows) for x in range(columns)
    ]


def validate(entry, path, reference, palette, raw_dir):
    kind = entry["kind"]
    (fw, fh, columns, rows), template, animations = SCHEMA[kind]
    errors = []

    def require(condition, message):
        if not condition:
            errors.append(message)

    with Image.open(path) as source:
        require(source.format == "PNG", "Expected PNG")
        require(source.mode == "RGBA" or (source.mode == "P" and "transparency" in source.info),
                "Expected RGBA or indexed transparency")
        image = source.convert("RGBA")

    expected_size = fw * columns, fh * rows
    size = entry["width"], entry["height"]
    require(image.size == size == expected_size, f"Expected size {expected_size}, found {image.size}")
    require((entry["frameWidth"], entry["frameHeight"], entry["columns"], entry["rows"])
            == (fw, fh, columns, rows), "Incorrect frame grid")
    require(entry["transparent"] is True, "Missing transparent manifest flag")

    colors = set(image.getdata())
    visible = {color for color in colors if color[3]}
    require(len(colors) <= 32, f"{len(colors)} colors including transparency")
    require({color[3] for color in colors} == {0, 255}, "Expected binary alpha and transparent pixels")
    require(all("#%02x%02x%02x" % color[:3] in palette for color in visible),
            "Color outside the manifest palette")
    require(image.tobytes() != reference.tobytes(), "Image matches the template")
    template_frames = {digest(frame) for frame in frames(reference, fw, fh, columns, rows)}
    require(tuple(entry["animations"]) == animations, "Incorrect animation order")
    if kind == "walk":
        require(entry["baseline"] == 30, "Expected footline y=30")

    all_frames = frames(image, fw, fh, columns, rows)
    for i, cell in enumerate(all_frames):
        alpha = cell.getchannel("A")
        bounds = alpha.getbbox()
        require(bounds is not None, f"Frame {i} is empty")
        if kind == "walk" and bounds:
            require(bounds[3] == 31, f"Frame {i} feet do not end on y=30")
        require(digest(cell) not in template_frames, f"Frame {i} matches a template frame")
        pixels = cell.load()
        edges = {
            pixels[x, y]
            for y in range(fh) for x in range(fw) if pixels[x, y][3]
            if any(
                not (0 <= xx < fw and 0 <= yy < fh) or pixels[xx, yy][3] == 0
                for xx, yy in ((x-1, y), (x+1, y), (x, y-1), (x, y+1))
            )
        }
        require(edges == {OUTLINE}, f"Frame {i} has a missing or off-color outline")
        if raw_dir:
            rival = entry["id"].removesuffix("_walk").removesuffix("_emotions")
            raw_name = {
                "walk": f"walk_{animations[i // columns]}_{i % columns + 1}.png",
                "head": "head.png",
                "portrait": f"portrait_{i + 1}.png",
            }[kind]
            with Image.open(raw_dir / rival / raw_name) as raw:
                require(raw.size == (fw * 8, fh * 8), f"Frame {i} raw size differs from 8× grid")
                reduced = raw.convert("RGBA").resize((fw, fh), Image.Resampling.NEAREST)
                require(reduced.tobytes() == cell.tobytes(), f"Frame {i} does not match reduced raw")
    for i, label in enumerate(animations):
        if label not in entry["animations"]:
            continue
        animation = entry["animations"][label]
        expected = list(range(i * columns, (i + 1) * columns)) if kind == "walk" else [i]
        require(animation["frames"] == expected and animation["frameRate"] > 0,
                f"Invalid animation {label}")
        require(len({digest(all_frames[n]) for n in expected}) == len(expected),
                f"Repeated frames in {label}")

    if kind == "portrait":
        require(len({digest(cell) for cell in all_frames}) == columns, "Repeated portrait expressions")
    return {"file": entry["file"], "template": template, "dimensions": list(image.size),
            "frames": len(all_frames), "colors": len(colors), "passed": not errors, "errors": errors}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--reference-root", type=Path, help="Use templates from a separate checkout")
    parser.add_argument("--raw-dir", type=Path, help="Also verify the delivered raw frames")
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()

    sprites = args.root / SPRITES
    references = (args.reference_root or args.root) / SPRITES
    manifest = json.loads((sprites / f"manifest-{BATCH}.json").read_text())
    expected = {
        file
        for path in RIVALS
        for file in (f"characters/rv_{path}_1_walk.png", f"portraits/heads/rv_{path}_1.png",
                     f"portraits/rv_{path}_1_emotions.png")
    }
    entries = manifest["assets"]
    actual = {entry["file"] for entry in entries}
    if actual != expected or len(entries) != len(expected) or manifest["batch"] != BATCH:
        parser.error("Manifest must list the 30 exact batch files once each")
    templates = {}
    for kind, (_, file, _) in SCHEMA.items():
        with Image.open(references / file) as template:
            templates[kind] = template.convert("RGBA")
    results = [
        validate(entry, sprites / entry["file"], templates[entry["kind"]], set(manifest["palette"]),
                 args.raw_dir)
        for entry in entries
    ]
    passed = sum(result["passed"] for result in results)
    report = {"batch": BATCH, "passed": passed == len(results), "checked": len(results),
              "rawFramesChecked": args.raw_dir is not None, "assets": results}
    output = args.report or args.root / "docs/art" / f"batch-{BATCH}-validation.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + "\n")
    for result in results:
        status = "OK" if result["passed"] else "FAIL"
        print(f"{status} {result['file']} ({result['frames']} frames, {result['colors']} colors)")
        for error in result["errors"]:
            print(f"  {error}")
    print(f"{BATCH}: {passed}/{len(results)} PNGs passed")
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
