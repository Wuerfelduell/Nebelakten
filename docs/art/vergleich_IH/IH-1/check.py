#!/usr/bin/env python3
"""IH validation. Run from repository root: python docs/art/vergleich_IH/IH-1/check.py."""
from pathlib import Path
from PIL import Image, ImageSequence
import json, hashlib
ROOT = Path(__file__).resolve().parents[4]
manifest = json.loads((ROOT / 'public/sprites/manifest-IH-1.json').read_text())
for entry in manifest['figuren']:
    source = Image.open(ROOT / entry['vorlage']).convert('RGBA')
    base = source.crop((0,0,16,32))
    sheet = Image.open(ROOT / entry['datei']).convert('RGBA')
    assert source.size == (64,128), entry['id']
    assert sheet.size == (64,32), entry['id']
    frames = [sheet.crop((16*i,0,16*(i+1),32)) for i in range(4)]
    assert frames[0].tobytes() == base.tobytes(), (entry['id'], 'frame 1 differs')
    assert hashlib.sha256(base.tobytes()).hexdigest() == entry['vorlage_frame1_sha256'], entry['id']
    assert set(sheet.getchannel('A').getdata()) <= {0,255}, entry['id']
    assert all(f.crop((0,27,16,32)).tobytes() == base.crop((0,27,16,32)).tobytes() for f in frames), (entry['id'],'feet')
    assert len(set(sheet.getdata()) - set(source.getdata())) <= 3, (entry['id'],'palette')
    assert len({f.tobytes() for f in frames}) == 4, (entry['id'],'distinct frames')
    assert base.getbbox()[3] == 31, (entry['id'], 'baseline')
    gif = Image.open(ROOT / 'docs/art/vergleich_IH' / (entry['id']+'.gif'))
    assert gif.n_frames == 4, entry['id']
    for i, frame in enumerate(ImageSequence.Iterator(gif)):
        assert frame.info['duration'] == 200, entry['id']
        assert frame.convert('RGBA').tobytes() == frames[i].resize((64,128),Image.Resampling.NEAREST).tobytes(), (entry['id'],'GIF mismatch')
    print('OK',entry['id'])
print('PASS',len(manifest['figuren']))
