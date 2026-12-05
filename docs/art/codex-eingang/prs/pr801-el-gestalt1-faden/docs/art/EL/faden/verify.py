#!/usr/bin/env python3
"""Verify EL sprite exports and render analytical silhouette/animation contact sheets.

No sprite artwork is generated or modified by this program. Comparisons use
binary alpha, unscaled 96 px cells, and common bottom-centre registration.
"""
from pathlib import Path
import argparse
import hashlib
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROWS = ['idle', 'attack1', 'attack2', 'special', 'hurt', 'defeated']
TITLES = {
    'laterne': 'Das unbequeme Licht', 'faden': 'Der offene Zusammenhang',
    'maske': 'Das unvermietete Gesicht', 'echo': 'Die letzte Zuhoerstelle',
    'kessel': 'Der unverlorene Rest', 'eisen': 'Die bleibende Stuetze',
    'schluessel': 'Die unverwehrte Tuer', 'sq_waage': 'Die quittierte Last',
    'sq_moor': 'Das erinnerte Fehlende', 'sq_uhr': 'Die gewaehrte Minute',
}

def frame(im, i, w, h, cols):
    return im.crop(((i % cols)*w, (i // cols)*h, (i % cols+1)*w, (i // cols+1)*h))

def mask(im):
    return np.asarray(im.convert('RGBA'))[:, :, 3] > 0

def registered(m):
    ys, xs = np.where(m)
    out = np.zeros((96, 96), dtype=bool)
    if not len(xs):
        return out
    crop = m[ys.min():ys.max()+1, xs.min():xs.max()+1]
    h, w = crop.shape
    x, y = (96-w)//2, 95-h
    if h > 95:
        y = 0
    out[y:y+h, x:x+w] = crop
    return out

def iou(a, b):
    return round(float(np.logical_and(a, b).sum()/np.logical_or(a, b).sum()), 6)

def font(size):
    try:
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size)
    except OSError:
        return ImageFont.load_default()

def annotate(draw, xy, text, size=18, color='#e1dacb'):
    draw.text(xy, text, font=font(size), fill=color)

def enlarged_on(canvas, sprite, xy, scale):
    canvas.alpha_composite(sprite.resize((sprite.width*scale, sprite.height*scale), Image.Resampling.NEAREST), xy)

def check_asset(path, size, cell, grid):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    opaque = a[:, :, 3] > 0
    colors = np.unique(a[:, :, :3][opaque], axis=0)
    issues = []
    if im.size != size:
        issues.append(f'dimensions {im.size} != {size}')
    if not set(np.unique(a[:, :, 3])).issubset({0, 255}):
        issues.append('non-binary alpha')
    if len(colors) > 32:
        issues.append(f'{len(colors)} visible colors > 32')
    if cell == (96, 96) and len(colors) < 16:
        issues.append('battle has fewer than 16 visible colors')
    if np.any(np.all(colors > 240, axis=1)):
        issues.append('pure-white pixels')
    cells = []
    for i in range(grid[0]*grid[1]):
        c = frame(im, i, *cell, grid[0])
        m = mask(c)
        ys, xs = np.where(m)
        if not len(xs):
            issues.append(f'empty cell {i}')
            cells.append({'index': i, 'area': 0})
            continue
        border = int(m[0,:].sum()+m[-1,:].sum()+m[:,0].sum()+m[:,-1].sum())
        if border:
            issues.append(f'cell {i}: {border} border pixels')
        if cell == (32, 48) and int(ys.max()) != 46:
            issues.append(f'cell {i}: character foot line {int(ys.max())} != 46')
        cells.append({'index':i, 'area':int(m.sum()), 'bbox':[int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)], 'borderPixels':border, 'sha256':hashlib.sha256(c.tobytes()).hexdigest()})
    return im, {'file':path.name, 'size':list(im.size), 'visibleColors':len(colors), 'alphaValues':[int(x) for x in np.unique(a[:,:,3])], 'sha256':hashlib.sha256(path.read_bytes()).hexdigest(), 'cells':cells, 'issues':issues}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pathway', choices=list(TITLES))
    ap.add_argument('--root', type=Path, default=Path.cwd())
    ap.add_argument('--reference-root', type=Path)
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--allow-missing', action='store_true', help='Report a partial delivery without substituting old artwork.')
    args = ap.parse_args()
    p, root = args.pathway, args.root
    ref = args.reference_root or root
    sprite_root = root/'public/sprites'
    specs = [('battle', f'hg_battle_{p}_s1.png', (576,576),(96,96),(6,6)), ('characters',f'hg_form_{p}_s1.png',(128,192),(32,48),(4,4)), ('ui',f'hg_zug_{p}_s1.png',(32,32),(32,32),(1,1))]
    images, reports = {}, []
    for kind, name, size, cell, grid in specs:
        if not (sprite_root/kind/name).exists():
            if not args.allow_missing:
                raise FileNotFoundError(sprite_root/kind/name)
            reports.append({'file':name,'missing':True,'issues':[f'missing file: {kind}/{name}']})
            continue
        images[kind], report = check_asset(sprite_root/kind/name,size,cell,grid)
        reports.append(report)
    old3 = Image.open(ref/f'public/sprites/battle/hg_battle_{p}_s3.png').convert('RGBA')
    old4 = Image.open(ref/f'public/sprites/battle/hg_battle_{p}.png').convert('RGBA')
    old3_idle = frame(old3,0,96,96,6)
    old4_idle = frame(old4,0,96,96,6)
    new_idle = frame(images['battle'],0,96,96,6)
    m3, m4, m1 = mask(old3_idle), mask(old4_idle), mask(new_idle)
    r3, r1 = registered(m3), registered(m1)
    geometry = {'referenceS3Area':int(m3.sum()),'referenceS4Area':int(m4.sum()),'newS1Area':int(m1.sum()),'areaRatioS3':round(float(m1.sum()/m3.sum()),4),'areaRatioS4':round(float(m1.sum()/m4.sum()),4),'iouRawCells':iou(m3,m1),'iouBottomCentreRegistered':iou(r3,r1),'iouTarget':0.45,'registration':'Unscaled alpha-mask bounding boxes, horizontally centred in a 96x96 cell, lowest opaque pixel y=94. No dilation, erosion or rotation.'}
    issues = [x for report in reports for x in report['issues']]
    if m1.sum() < m3.sum():
        issues.append('idle area smaller than Sequence 3')
    if m1.sum() <= m4.sum():
        issues.append('idle area not larger than Sequence 4')
    variation = {}
    for row, name in enumerate(ROWS):
        fs = [frame(images['battle'],row*6+i,96,96,6) for i in range(6)]
        variation[name] = {'uniqueFrames':len({hashlib.sha256(f.tobytes()).hexdigest() for f in fs}), 'maxAlphaDifferenceFromIdle':max(int(np.logical_xor(mask(f),m1).sum()) for f in fs)}
        if name != 'idle' and variation[name]['uniqueFrames'] < 2:
            issues.append(f'{name}: no animation variation')
    human = [reports[0]['cells'][20]['area'], reports[0]['cells'][21]['area']]
    if max(human) >= int(m1.sum()*.75):
        issues.append('special human phase not substantially smaller than full form')
    available_issues=[issue for issue in issues if not issue.startswith('missing file:')]
    report = {'pathway':p,'title':TITLES[p],'technicalPass':not issues,'availableAssetsTechnicalPass':not available_issues,'missingAssets':[x['file'] for x in reports if x.get('missing')],'silhouetteTargetPass':geometry['iouBottomCentreRegistered']<0.45,'geometry':geometry,'battleRowOrder':ROWS,'animation':variation,'specialHumanAreas':human,'assets':reports,'issues':issues,'manualChecksRequired':['living body with path-grown crown','right-facing battle anatomy','special frames 20/21 simple human','defeated frame 35 kneeling human holding light','character rows down,left,right,true rear','standing feet, no hovering','palette/material identity against Sequence 3 and Sequence 4']}
    if args.write:
        out = root/'docs/art/EL'/p
        out.mkdir(parents=True,exist_ok=True)
        (out/'verification.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
        # Analytical silhouettes; colored overlap is measurement, not sprite art.
        canvas=Image.new('RGBA',(1260,470),'#232630'); draw=ImageDraw.Draw(canvas)
        annotate(draw,(24,18),f'EL / {p} — Silhouettenvergleich',25)
        for j,(name,m) in enumerate([('Seq 3',r3),('Seq 1 neu',r1)]):
            arr=np.zeros((96,96,4),dtype=np.uint8);arr[m]=[232,223,201,255]
            enlarged_on(canvas,Image.fromarray(arr),(24+j*420,83),4)
            annotate(draw,(24+j*420,55),f'{name} / {int(m.sum())} px')
        arr=np.zeros((96,96,4),dtype=np.uint8);arr[r3 & ~r1]=[102,147,194,255];arr[r1 & ~r3]=[224,166,77,255];arr[r1&r3]=[235,222,194,255]
        enlarged_on(canvas,Image.fromarray(arr),(864,83),4)
        annotate(draw,(864,55),f'IoU {geometry["iouBottomCentreRegistered"]:.3f} / Ziel < 0.45')
        annotate(draw,(30,447),'Blau: nur Seq 3   |   Amber: nur Seq 1   |   Hell: Schnittmenge — gleiches Raster, keine Skalierung',13)
        canvas.convert('RGB').save(out/'silhouetten.png')
        preview=Image.new('RGBA',(1110,870),'#2a2a33'); draw=ImageDraw.Draw(preview)
        annotate(draw,(22,16),f'EL / {p} — {TITLES[p]}',24)
        for j,(name,im) in enumerate([('Seq 3 — Materialvorlage',old3_idle),('Seq 1 — Vollendung',new_idle)]):
            annotate(draw,(22+j*354,58),name,18);enlarged_on(preview,im,(22+j*354,91),3)
        annotate(draw,(748,58),'Karte / vier Richtungen',18)
        if 'characters' in images:
            for j in range(4):enlarged_on(preview,frame(images['characters'],4*j,32,48,4),(750+j*82,99),2)
        else:
            annotate(draw,(748,108),'KARTENBLATT FEHLT',21,'#efb967')
            annotate(draw,(748,144),'Bildgenerierung: Tageslimit',16,'#efb967')
            annotate(draw,(748,172),'Keine alte Grafik eingesetzt.',15)
        annotate(draw,(748,217),'Zugbild',18);enlarged_on(preview,images['ui'],(750,250),3)
        annotate(draw,(22,411),'Schliessen: Kranz → Mensch → Entfaltung',19)
        for i in range(6):enlarged_on(preview,frame(images['battle'],18+i,96,96,6),(22+i*180,448),1)
        annotate(draw,(22,570),'Niederlage: Zerfall → kniender Mensch mit Licht',19)
        for i in range(6):enlarged_on(preview,frame(images['battle'],30+i,96,96,6),(22+i*180,606),1)
        annotate(draw,(22,738),f'Idle-Flaeche: {int(m1.sum())} px / Seq 3: {int(m3.sum())} px / Seq 4: {int(m4.sum())} px',18)
        annotate(draw,(22,773),f'IoU gegen Seq 3: {geometry["iouBottomCentreRegistered"]:.3f} (unten und mittig registriert)',18)
        annotate(draw,(22,817),'Kampf: 6×6 / 96 px  •  Karte: 4×4 / 32×48 px  •  Zugbild: 32 px  •  binäres Alpha',16)
        preview.convert('RGB').save(out/'preview.png')
    print(json.dumps({k:v for k,v in report.items() if k!='assets'},ensure_ascii=False,indent=2))
    return 0 if (not available_issues if args.allow_missing else not issues) else 1

if __name__ == '__main__':
    raise SystemExit(main())
