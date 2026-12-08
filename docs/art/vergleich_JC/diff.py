"""Vergleicht die beiden Sammler-PNGs mit einem Git-Stand. Aufruf: python diff.py [Git-Ref]"""
import io
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
FILES = (
    "public/sprites/battle/enemy_k5s_sammler.png",
    "public/sprites/ui/FD_boss_k5s_sammler.png",
)


def main(ref):
    revision = subprocess.check_output(["git", "rev-parse", ref], cwd=ROOT, text=True).strip()
    print(f"Vergleich mit {ref} ({revision})")
    print("Gezählt werden unterschiedliche RGBA-Werte an derselben Koordinate.")
    print("Vollständig transparente Pixel auf beiden Seiten bleiben unberücksichtigt.")
    passed = True
    for path in FILES:
        blob = subprocess.check_output(["git", "show", f"{revision}:{path}"], cwd=ROOT)
        old = Image.open(io.BytesIO(blob)).convert("RGBA")
        new = Image.open(ROOT / path).convert("RGBA")
        if old.size != new.size:
            raise ValueError(f"{path} hat abweichende Abmessungen.")
        counts = [[0, 0] for _ in range(3)]
        for a, b in zip(old.get_flattened_data() if hasattr(old, "get_flattened_data") else old.getdata(),
                        new.get_flattened_data() if hasattr(new, "get_flattened_data") else new.getdata()):
            for pair, include in zip(counts, (a[3] == 255 or b[3] == 255,
                                              a[3] == 255, a[3] == b[3] == 255)):
                if include:
                    pair[0] += a != b
                    pair[1] += 1
        print(f"\n{path}")
        for label, (changed, total) in zip(("Alt oder neu deckend", "Im Original deckend",
                                            "In beiden Fassungen deckend"), counts):
            percentage = 100 * changed / total if total else 0
            print(f"  {label}: {changed}/{total} = {percentage:.2f} %")
            passed &= percentage >= 40
    print("\n40-%-Schwelle je PNG in allen drei Zählweisen " + ("erreicht." if passed else "verfehlt."))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "origin/main"))
