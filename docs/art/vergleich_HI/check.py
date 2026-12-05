"""Prüft die HI-Standanimationen und ihre Vergleichsbilder. Aufruf: python check.py (Pillow)."""

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
PREVIEWS = ROOT / "docs/art/vergleich_HI"
DIRECTIONS = ("unten", "links", "rechts", "oben")
BACKDROP = (70, 67, 71)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def enlarged(image):
    backdrop = Image.new("RGB", image.size, BACKDROP)
    backdrop.paste(image, mask=image.getchannel("A"))
    return backdrop.resize((image.width * 4, image.height * 4), Image.Resampling.NEAREST)


def check_gif(path, frames):
    with Image.open(path) as gif:
        require(gif.n_frames == 4 and gif.info.get("loop") == 0, f"{path}: GIF-Schleife")
        for index, frame in enumerate(frames):
            gif.seek(index)
            expected = enlarged(frame)
            require(gif.info.get("duration") == 250, f"{path}: Bilddauer bei F{index + 1}")
            require(gif.size == expected.size and gif.convert("RGB").tobytes() == expected.tobytes(),
                    f"{path}: Vorschau weicht bei F{index + 1} ab")


def colors(image):
    return {color for _, color in image.getcolors(image.width * image.height)}


def frame_at(sheet, row, column):
    x, y = 16 * column, 32 * row
    return sheet.crop((x, y, x + 16, y + 32))


def check_sheet(number, entry):
    name = entry["file"]
    with Image.open(ROOT / name) as image, Image.open(ROOT / entry["source"]) as source:
        require(image.format == source.format == "PNG", f"{name}: Dateiformat")
        idle, walk = image.convert("RGBA"), source.convert("RGBA")
    require(idle.size == walk.size == (64, 128), f"{name}: Blattgröße")
    require((entry["width"], entry["height"], entry["frameWidth"], entry["frameHeight"],
             entry["columns"], entry["rows"], entry["frames"]) == (64, 128, 16, 32, 4, 4, 16),
            f"{name}: Raster im Manifest")
    palette = colors(idle)
    require(all(rgba[3] in (0, 255) for rgba in palette), f"{name}: Teiltransparenz")
    require(palette <= colors(walk), f"{name}: zusätzliche Farben")

    for row, direction in enumerate(DIRECTIONS):
        frames = [frame_at(idle, row, col) for col in range(4)]
        rest = frame_at(walk, row, 0)
        label = f"{name} ({direction})"
        require(frames[0].tobytes() == rest.tobytes(), f"{label}: F1 weicht vom Laufblatt ab")
        require(len({frame.tobytes() for frame in frames}) == 4, f"{label}: doppelte Frames")
        for index, frame in enumerate(frames):
            left, top, right, bottom = frame.getchannel("A").getbbox()
            require(left >= 1 and top >= 1 and right <= 15 and bottom == 31,
                    f"{label} F{index + 1}: Rand oder Fußlinie")
            feet = (0, 27, 16, 32)
            require(frame.crop(feet).tobytes() == rest.crop(feet).tobytes(),
                    f"{label} F{index + 1}: Füße verschoben")
        check_gif(PREVIEWS / f"{number}_{direction}.gif", frames)

    comparison = Image.new("RGBA", (128, 128))
    comparison.paste(walk)
    comparison.paste(idle, (64, 0))
    with Image.open(PREVIEWS / f"{number}.png") as board:
        require(board.size == (512, 512) and board.convert("RGB").tobytes() == enlarged(comparison).tobytes(),
                f"{name}: Vergleichstafel")
    check_gif(PREVIEWS / f"{number}.gif", [idle.crop((16*i, 0, 16*i+16, 128)) for i in range(4)])


def main():
    manifest = json.loads((PREVIEWS / "manifest-HI.json").read_text(encoding="utf-8"))
    require(tuple(manifest["directions"]) == DIRECTIONS and manifest["fps"] == 4, "Reihenfolge oder Tempo")
    sheets = manifest["sheets"]
    require(len(sheets) == len({s["file"] for s in sheets}) == len({s["source"] for s in sheets}) == 12,
            "Erwartet werden zwölf verschiedene Ziel- und Vorlagendateien")
    for number, entry in enumerate(sheets, 1):
        check_sheet(number, entry)
    print("OK: 12 Idle-Blätter, 192 Frames, 48 pixelgleiche Standbilder, 12 Tafeln und 60 GIFs.")


if __name__ == "__main__":
    main()
