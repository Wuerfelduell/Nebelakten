from pathlib import Path
from PIL import Image
import json

ROOT = Path(__file__).resolve().parents[4]
M = json.loads((ROOT / 'public/sprites/manifest-IJ-1.json').read_text())

def verify(root=ROOT):
    sheet = Image.open(root / M['image']).convert('RGBA')
    assert sheet.size == (64, 48)
    for r in M['rows']:
        x,y,w,h = r['crop']
        orig = Image.open(root / r['source']).convert('RGBA').crop((x,y,x+w,y+h))
        frames = [sheet.crop((16*f,16*r['row'],16*f+16,16*r['row']+16)) for f in range(4)]
        assert frames[0].tobytes() == orig.tobytes(), r['id']
        assert len({f.tobytes() for f in frames}) == 4
        palette = set(orig.getdata())
        for f in frames:
            assert all(p[3] == 255 for p in f.getdata())
            assert set(f.getdata()) <= palette | {(63,78,73,255)}
            assert all(f.getpixel((x,y)) == orig.getpixel((x,y)) for y in range(16) for x in range(16) if x in (0,15) or y in (0,15))
        print(r['id'], 'PASS: exact source, edges, palette, 4 distinct frames')
    gif = Image.open(root / M['gif'])
    assert gif.n_frames == 4 and gif.info['loop'] == 0
    for i in range(4):
        gif.seek(i)
        assert gif.info['duration'] == 260
        for row in range(3):
            for y in range(4):
                for x in range(6):
                    phase = (x+y+i)%4
                    expected = sheet.crop((phase*16,row*16,phase*16+16,row*16+16))
                    actual = gif.convert('RGBA').crop((x*16,row*66+y*16,x*16+16,row*66+y*16+16))
                    assert expected.tobytes() == actual.tobytes()
    print('BLOCKED: gaskanal original bottom edge visible; not seamless; do not integrate row 2.')

if __name__ == '__main__':
    verify()
