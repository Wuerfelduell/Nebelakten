"""Vergleicht die vier Dunscar-Endbilder pixelweise mit einem Git-Stand."""

import argparse
import subprocess
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ENDINGS = Path("public/sprites/ui/endings")
NAMES = ("feierabend", "stilllegung", "gegenstimme", "vollzaehlig")
SIZE = (480, 270)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="origin/main", help="Git-Referenz für ALT")
    args = parser.parse_args()
    base = subprocess.check_output(
        ["git", "rev-parse", "--verify", f"{args.base}^{{commit}}"], cwd=ROOT, text=True
    ).strip()
    report = [
        f"ALT: {args.base} ({base})",
        "NEU: vier PNGs im Arbeitsbaum",
        "Ein Pixel zählt einmal, wenn mindestens ein RGB-Kanal abweicht.",
        "",
    ]
    passed = True
    for name in NAMES:
        path = ENDINGS / f"k3_{name}.png"
        blob = subprocess.check_output(
            ["git", "show", f"{base}:{path.as_posix()}"], cwd=ROOT
        )
        with Image.open(BytesIO(blob)) as old, Image.open(ROOT / path) as new:
            if old.size != SIZE or new.size != SIZE or new.mode != "RGB":
                raise ValueError(f"{path}: Erwartet 480×270, NEU in RGB")
            red, green, blue = ImageChops.difference(old.convert("RGB"), new).split()
            histogram = ImageChops.lighter(ImageChops.lighter(red, green), blue).histogram()
            total = sum(histogram)
            changed = total - histogram[0]
            accepted = changed * 100 >= 40 * total
            passed = passed and accepted
            report.append(
                f"{path.name:<21} {changed:6d} / {total}  "
                f"{100 * changed / total:.4f} %  {'OK' if accepted else 'unter 40 %'}"
            )
    result = "\n".join(report) + "\n"
    (HERE / "diff.txt").write_text(result, encoding="utf-8")
    print(result, end="")
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
