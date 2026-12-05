#!/usr/bin/env python3
"""Validate one EP guild leader. Requires Pillow; never touches game code.
Run from any directory: python tools/art/ep-oberhaupt-<path>/check.py
Reference files are read only at the exact paths listed in the EP brief.
A missing reference is an explicit incomplete check, never a successful check.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw
import json, hashlib, sys
ROOT = Path(__file__).resolve().parents[3]
PART = Path(__file__).resolve().parent.name
PATH = PART.removeprefix('ep-oberhaupt-')
OUT = ROOT / 'docs' / 'art'
ANIMS = ('idle', 'attack1', 'attack2', 'special', 'hurt', 'defeated')
BG = '#2a2a33'

def rgba(path):
    with Image.open(path) as source:
        mode = source.mode
        im = source.convert('RGBA')
    return im, mode

def inspect_file(rel, size, cell):
    im, mode = rgba(ROOT / rel)
    pixels = list(im.getdata())
    colors = sorted({px[:3] for px in pixels if px[3]})
    alpha = sorted({px[3] for px in pixels})
    frames, border, occupied = [], [], []
    for y in range(0, im.height, cell):
        for x in range(0, im.width, cell):
            fr = im.crop((x,y,x+cell,y+cell))
            a = fr.getchannel('A')
            edge = (a.crop((0,0,cell,1)).getbbox() or
                    a.crop((0,cell-1,cell,cell)).getbbox() or
                    a.crop((0,0,1,cell)).getbbox() or
                    a.crop((cell-1,0,cell,cell)).getbbox())
            border.append(edge is None)
            occupied.append(a.getbbox() is not None)
            frames.append(fr)
    checks = {'dimensions': im.size == size, 'rgba': mode == 'RGBA',
              'binary_alpha': set(alpha) <= {0,255},
              'visible_colors_16_to_32': 16 <= len(colors) <= 32,
              'one_pixel_clear_cell_border': all(border),
              'all_required_cells_occupied': all(occupied),
              'no_pure_white': (255,255,255) not in colors}
    return im, frames, {'file':rel,'width':im.width,'height':im.height,
        'mode':mode,'visible_colors':len(colors),'alpha_values':alpha,
        'sha256':hashlib.sha256((ROOT/rel).read_bytes()).hexdigest(),
        'checks':checks,'passed':all(checks.values())}

def changed(a,b):
    return sum(x != y for x,y in zip(a.getdata(),b.getdata()))

def reference_comparison(frames, reference, cell):
    im,_=rgba(reference)
    other=[im.crop((x,y,x+cell,y+cell)).resize((96,96),Image.Resampling.NEAREST)
           for y in range(0,im.height,cell) for x in range(0,im.width,cell)]
    ratios=[]
    for a,b in zip(frames,other):
        pairs=[(x,y) for x,y in zip(a.getdata(),b.getdata()) if x[3] or y[3]]
        ratios.append(sum(x==y for x,y in pairs)/len(pairs) if pairs else 0)
    return {'available':True,'compared_frames':len(ratios),
            'metric':'identical RGBA at the same cell position / union of visible pixels; transparent-transparent excluded',
            'max_identical_fraction':max(ratios,default=0),
            'passed':bool(ratios) and max(ratios)<=.25}

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    battle=f'public/sprites/battle/enemy_o3_oberhaupt_{PATH}.png'
    icon=f'public/sprites/ui/zug_o3_oberhaupt_{PATH}.png'
    sheet,frames,br=inspect_file(battle,(576,576),96)
    _,_,ir=inspect_file(icon,(32,32),32)
    movement={}
    for row in (1,2,3,5):
        values=[changed(frames[0],x) for x in frames[row*6:row*6+6]]
        movement[ANIMS[row]]={'changed_pixels':values,'maximum':max(values),
                             'minimum_required':800,'passed':max(values)>=800}
    hold=frames[8].tobytes()==frames[9].tobytes()
    refs={}
    expected=[(f'public/sprites/battle/hg_battle_{PATH}.png',96),
              ('public/sprites/battle/enemy_ez_torfmutter.png',48)]
    for rel,cell in expected:
        refs[rel]=(reference_comparison(frames,ROOT/rel,cell) if (ROOT/rel).is_file()
                   else {'available':False,'passed':None,'reason':'Reference bytes unavailable in this execution environment; rerun inside the repository.'})
    preview=Image.new('RGBA',(192,96),BG)
    preview.alpha_composite(frames[0],(0,0))
    ref=ROOT/expected[0][0]
    if ref.is_file():
        reference,_=rgba(ref);preview.alpha_composite(reference.crop((0,0,96,96)),(96,0));preview_state='complete'
    else:
        # An empty crossed placeholder is not passed off as the repository reference.
        d=ImageDraw.Draw(preview);d.rectangle((105,9,182,86),outline='#586c78')
        d.line((105,9,182,86),fill='#586c78');d.line((105,86,182,9),fill='#586c78')
        preview_state='incomplete_reference_panel'
    preview.resize((576,288),Image.Resampling.NEAREST).convert('RGB').save(OUT/f'batch-{PART}-preview.png',optimize=True)
    local=br['passed'] and ir['passed'] and all(x['passed'] for x in movement.values()) and hold
    allrefs=all(x['passed'] is True for x in refs.values())
    report={'batch':PART,'assets':[br,ir],'movement':movement,
      'attack1_frames_3_and_4_identical':hold,'reference_comparison':refs,
      'preview':{'file':f'docs/art/batch-{PART}-preview.png','scale':3,'background':BG,'state':preview_state},
      'local_technical_checks_passed':local,'all_checks_passed':local and allrefs,
      'visual_review':{'human_not_monster':True,'faces_left':True,'last_frame_kneeling_not_dead':True,
        'no_text_in_game_assets':True,'review_method':'manual visual inspection; not an automated semantic guarantee'},
      'notes':['No src/ changes. No runtime integration.','All final animation frames were constructed on a native 96x96 pixel grid. No interpolation or resampling of game frames.',
       'Reference availability and preview completeness are recorded explicitly above.']}
    target=OUT/f'batch-{PART}-validation.json'
    target.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'batch':PART,'local_pass':local,'all_pass':local and allrefs,
                      'report':str(target.relative_to(ROOT))},ensure_ascii=False))
    return 0 if local and allrefs else 1
if __name__=='__main__':
    raise SystemExit(main())
