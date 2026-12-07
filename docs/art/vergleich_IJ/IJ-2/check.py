from pathlib import Path
from PIL import Image
import json

ROOT = Path(__file__).resolve().parents[4]
M = json.loads((ROOT / 'public/sprites/manifest-IJ-2.json').read_text())

def verify(root=ROOT):
    x,y,w,h = M['crop']
    orig = Image.open(root / M['source']).convert('RGBA').crop((x,y,x+w,y+h))
    mx,my,mw,mh = M['mutableMask']
    for entry in M['images']:
        sheet = Image.open(root / entry['path']).convert('RGBA')
        assert sheet.size == (64,48)
        frames = [sheet.crop((16*i,0,16*i+16,48)) for i in range(4)]
        assert frames[0].tobytes() == orig.tobytes()
        assert len({f.tobytes() for f in frames}) == 4
        for f in frames:
            assert set(f.getdata()) <= set(orig.getdata())
            for y in range(48):
                for x in range(16):
                    a,b = f.getpixel((x,y)),orig.getpixel((x,y))
                    assert a[3] == b[3] and a[3] in (0,255)
                    if not (mx <= x < mx+mw and my <= y < my+mh): assert a == b
        print(entry['id'], 'PASS: exact source, immutable shell, alpha, palette, 4 distinct frames')
    gif = Image.open(root / M['gif'])
    assert gif.n_frames == 4 and gif.info['loop'] == 0
    for i in range(4):
        gif.seek(i); assert gif.info['duration'] in (160,170)

if __name__ == '__main__':
    verify()
