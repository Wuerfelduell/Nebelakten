"""Vergleicht die Arbeitskopie mit ihrem PR-Ausgangsstand. Optionaler Parameter: Git-Revision."""
import argparse
import io
from pathlib import Path
import subprocess

from PIL import Image


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BASE = "a1528364960d5ef7e847c2e4f5eb8357691aadad"


def frames(image, size):
    for y in range(0, image.height, size):
        for x in range(0, image.width, size):
            yield image.crop((x, y, x + size, y + size))


def compare(name, old_size, new_size, revision):
    path = f"public/sprites/battle/{name}.png"
    data = subprocess.check_output(["git", "show", f"{revision}:{path}"], cwd=ROOT)
    old = Image.open(io.BytesIO(data)).convert("RGBA")
    new = Image.open(ROOT / path).convert("RGBA")
    if any(n % size for image, size in [(old, old_size), (new, new_size)] for n in image.size):
        raise ValueError(f"{name}: unvollständiges Raster")
    old_grid = (old.width // old_size, old.height // old_size)
    assert old_grid == (new.width // new_size, new.height // new_size)
    changed = visible = old_changed = old_visible = 0
    for before, after in zip(frames(old, old_size), frames(new, new_size), strict=True):
        aligned = Image.new("RGBA", after.size)
        aligned.paste(before, ((new_size - old_size) // 2, new_size - old_size))
        for a, b in zip(aligned.getdata(), after.getdata()):
            assert a[3] in (0, 255) and b[3] in (0, 255)
            if a[3] or b[3]:
                visible += 1
                changed += a != b
                if a[3]:
                    old_visible += 1
                    old_changed += a != b
    share = changed / visible
    old_share = old_changed / old_visible
    return (f"{name}.png ({old_size} -> {new_size} px/Zelle)\n"
            f"  Alt oder neu deckend: {changed}/{visible} geändert ({share:.2%})\n"
            f"  Zuvor deckend: {old_changed}/{old_visible} geändert ({old_share:.2%})",
            min(share, old_share) >= 0.4)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("revision", nargs="?", default=BASE)
    args = parser.parse_args()
    sha = subprocess.check_output(["git", "rev-parse", args.revision], cwd=ROOT, text=True).strip()
    results = [compare(name, old, new, sha) for name, old, new in
               [("enemy_wx_brandt", 48, 64), ("starling_s3", 128, 128)]]
    report = [f"Ausgangsstand: {sha}", "Frames einzeln, unten mittig, ohne Skalierung. Verglichen wird RGBA."]
    report.extend(result for result, passed in results)
    text = "\n\n".join(report) + "\n"
    (HERE / "diff.txt").write_bytes(text.encode("utf-8"))
    print(text)
    raise SystemExit(0 if all(passed for _, passed in results) else 1)
