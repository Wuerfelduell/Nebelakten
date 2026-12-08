"""Vergleicht die drei neu gezeichneten IQ-Grafiken mit ihrem Git-Stand.

Vor dem Commit: python docs/art/vergleich_IQ/diff.py
Nach dem Commit: python docs/art/vergleich_IQ/diff.py --basis <Basis-Commit>
"""
import argparse
import io
import subprocess
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[3]
FILES = (
    "public/sprites/battle/enemy_nachhall.png",
    "public/sprites/battle/enemy_nachhall__nachhall_elite.png",
    "public/sprites/ui/bestiary/F_nachhall.png",
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--basis", default="HEAD")
    args = parser.parse_args()
    base = subprocess.check_output(
        ["git", "rev-parse", "--verify", f"{args.basis}^{{commit}}"], cwd=ROOT, text=True
    ).strip()
    lines = [
        f"Basis: {base}",
        "Nenner: Pixel mit Alpha > 0 in ALT oder NEU. Zähler: davon in RGBA verschieden.",
        "",
    ]
    passed = True
    for path in FILES:
        blob = subprocess.check_output(["git", "show", f"{base}:{path}"], cwd=ROOT)
        with Image.open(io.BytesIO(blob)) as before, Image.open(ROOT / path) as after:
            if before.size != after.size:
                raise ValueError(f"{path}: Größe geändert, {before.size} -> {after.size}")
            visible = changed = 0
            for old, new in zip(before.convert("RGBA").getdata(), after.convert("RGBA").getdata()):
                if old[3] or new[3]:
                    visible += 1
                    changed += old != new
        percent = 100 * changed / visible if visible else 0
        lines.append(f"{path}  {changed}/{visible}  {percent:.2f} %")
        passed &= percent >= 40
    report = "\n".join(lines) + "\n"
    Path(__file__).with_name("diff.txt").write_text(report, encoding="utf-8")
    print(report, end="")
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
