"""Asset QA for the II animation pack. Requires Pillow. Run from any directory."""
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
BLOCK = Path(__file__).parent.name
DOC = ROOT / "docs/art/vergleich_II"
manifest = json.loads((ROOT / "public/sprites" / f"manifest-{BLOCK}.json").read_text())
assert len(manifest) == {"II-1": 10, "II-2": 9}[BLOCK]
assert len({item["id"] for item in manifest}) == len(manifest)
board = Image.open(DOC / f"{BLOCK}.png").convert("RGBA")
assert board.size == (456, 22 + 136 * len(manifest))
for i, item in enumerate(manifest):
    original = Image.open(ROOT / item["vorlage"]).convert("RGBA")
    assert original.size == (64, 128)
    base = original.crop((0, 0, 16, 32))
    strip = Image.open(ROOT / item["datei"]).convert("RGBA")
    assert strip.size == (64, 32) and item["bilderzahl"] == 4 and item["fps"] == 5
    assert set(strip.getchannel("A").getdata()) <= {0, 255}
    assert strip.crop((0, 0, 16, 32)).tobytes() == base.tobytes(), item["id"]
    palette = set(original.getdata())
    assert len(set(strip.getdata()) - palette) <= 3
    frames = [strip.crop((n*16, 0, (n+1)*16, 32)) for n in range(4)]
    assert frames[1].tobytes() != frames[2].tobytes()
    assert frames[1].tobytes() != base.tobytes()
    assert frames[2].tobytes() != base.tobytes()
    assert sum(a != b for a,b in zip(frames[3].getdata(), base.getdata())) <= 12
    # Keep every existing foot/lower-body pixel fixed. Props may occupy
    # originally transparent pixels alongside the feet (bucket, shovel, mug).
    assert any(base.getpixel((x,30))[3] for x in range(16))
    for frame in frames:
        for y in range(27,32):
            for x in range(16):
                px = base.getpixel((x,y))
                if px[3]:
                    assert frame.getpixel((x,y)) == px, (item["id"], x, y)
        assert not any(frame.getpixel((x,31))[3] for x in range(16))
    with Image.open(DOC / (item["id"] + ".gif")) as gif:
        assert gif.n_frames == 4 and gif.size == (16, 32)
        assert "loop" not in gif.info
        for n, frame in enumerate(frames):
            gif.seek(n)
            assert gif.info["duration"] == 200
            actual = gif.convert("RGBA")
            assert actual.getchannel("A").tobytes() == frame.getchannel("A").tobytes()
            assert all(a == b for a,b in zip(actual.getdata(), frame.getdata()) if b[3])
    for n, frame in enumerate([base] + frames):
        x = [115, 191, 255, 319, 383][n]
        y = 22 + 136*i
        scaled = frame.resize((64, 128), Image.Resampling.NEAREST)
        expected = Image.new("RGBA", (64, 128), (48, 52, 59, 255))
        expected.alpha_composite(scaled)
        assert board.crop((x, y, x+64, y+128)).tobytes() == expected.tobytes()
    print("OK", item["id"])
print(f"{len(manifest)} assets passed")
