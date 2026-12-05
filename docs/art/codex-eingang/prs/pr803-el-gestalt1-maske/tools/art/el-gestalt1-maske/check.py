#!/usr/bin/env python3
"""Validate one EL path. Requires Pillow; reads no game source code.
Run from anywhere: python tools/art/el-gestalt1-<path>/check.py
A missing local reference is reported as NOT_CHECKED, never as a pass.
"""
from __future__ import annotations
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops, ImageFilter
import argparse, hashlib, json

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
PATH=HERE.name.removeprefix('el-gestalt1-')
BATCH=f'el-gestalt1-{PATH}'
OUT=ROOT/'docs/art'
OUTLINE=(26,28,44,255)
BG='#2a2a33'


def pixels(im):
    return list(im.getdata())

def cell(im, index, fw, fh):
    cols=im.width//fw;x=(index%cols)*fw;y=(index//cols)*fh
    return im.crop((x,y,x+fw,y+fh)).convert('RGBA')

def area(im):
    return sum(a>0 for *_,a in pixels(im))

def diff(a,b):
    if a.size!=b.size:raise ValueError('Different cell sizes')
    return sum(x!=y for x,y in zip(pixels(a),pixels(b)))

def normalized(im,canvas=(192,192)):
    mask=im.getchannel('A').point(lambda v:255 if v else 0)
    box=mask.getbbox();out=Image.new('L',canvas)
    if box:
        m=mask.crop(box);out.paste(m,((canvas[0]-m.width)//2,canvas[1]-m.height))
    return out

def iou(a,b):
    a,b=normalized(a),normalized(b)
    aa=[v>0 for v in a.getdata()];bb=[v>0 for v in b.getdata()]
    union=sum(x or y for x,y in zip(aa,bb))
    return sum(x and y for x,y in zip(aa,bb))/union if union else None

def similarity(a,b):
    """Same position and RGBA, excluding the common empty background.
    Denominator: union of visible pixels, so transparent padding cannot
    make unrelated sprites appear to be copies.
    """
    if a.size!=b.size:return None
    union=same=0
    for x,y in zip(pixels(a),pixels(b)):
        if x[3] or y[3]:
            union+=1;same+=x==y
    return same/union if union else 0

def asset_check(file,expected,fw,fh):
    dest=ROOT/file
    src=Image.open(dest);im=src.convert('RGBA')
    frames=[cell(im,i,fw,fh) for i in range((im.width//fw)*(im.height//fh))]
    colors={v[:3] for v in pixels(im) if v[3]}
    alpha=sorted({v[3] for v in pixels(im)})
    edge=[];empty=[];foot=[];outline_mismatches=0
    for i,fr in enumerate(frames):
        data=pixels(fr)
        n=sum(fr.getpixel((x,y))[3]>0 for x,y in
              ([(x,0) for x in range(fw)]+[(x,fh-1) for x in range(fw)]+
               [(0,y) for y in range(1,fh-1)]+[(fw-1,y) for y in range(1,fh-1)]))
        if n:edge.append({'frame':i,'pixels':n})
        bb=fr.getbbox()
        if not bb:empty.append(i)
        foot.append(bb[3]-1 if bb else None)
        mask=fr.getchannel('A');boundary=ImageChops.subtract(mask,mask.filter(ImageFilter.MinFilter(3)))
        outline_mismatches+=sum(bool(a) and rgb!=OUTLINE for a,rgb in zip(boundary.getdata(),data))
    checks={'dimensions':im.size==expected,'rgba_png':src.mode=='RGBA' and src.format=='PNG',
            'binary_alpha':set(alpha)<= {0,255},'palette_16_to_32':16<=len(colors)<=32,
            'no_pure_white':(255,255,255) not in colors,'clear_cell_border':not edge,
            'all_cells_nonempty':not empty,'one_pixel_outer_outline':outline_mismatches==0}
    result={'file':file,'width':im.width,'height':im.height,'frameWidth':fw,'frameHeight':fh,
            'columns':im.width//fw,'rows':im.height//fh,'visibleColorCount':len(colors),
            'alphaValues':alpha,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),
            'emptyCells':empty,'borderViolations':edge,'outlineMismatchedPixels':outline_mismatches,
            'checks':checks,'technicalPassed':all(checks.values())}
    if fw==96:
        result['movementVsIdle0']={}
        for row,name in [(1,'attack1'),(2,'attack2'),(3,'special'),(5,'defeated')]:
            values=[diff(frames[0],frames[row*6+i]) for i in range(6)]
            result['movementVsIdle0'][name]={'changedPixels':values,'minimumRequired':800,'passed':max(values)>=800}
        result['attack1Frames3And4Identical']=diff(frames[8],frames[9])==0
        result['idleFootlines']=foot[:6]
        result['idleFootlineStable']=len(set(foot[:6]))==1
        result['idleOpaqueArea']=area(frames[0])
        result['idleBoundingBox']=frames[0].getbbox()
        result['technicalPassed'] &= all(v['passed'] for v in result['movementVsIdle0'].values()) and result['attack1Frames3And4Identical'] and result['idleFootlineStable']
    elif fw==32 and fh==48:
        result['footlines']=foot
        result['feetAtY46']=all(y==46 for y in foot)
        result['frontDifferentFromBack']=diff(frames[0],frames[12])>0
        result['technicalPassed'] &= result['feetAtY46'] and result['frontDifferentFromBack']
    return result,im


def reference_check(new,ref_file,kind):
    loc=ROOT/ref_file
    entry={'file':ref_file,'kind':kind}
    if not loc.exists():
        entry.update(status='NOT_CHECKED',reason='Reference image not present in this local validation runtime.')
        return entry,None
    im=Image.open(loc).convert('RGBA')
    # The named battle references use 6 columns by 6 rows. Still forms can differ.
    if im.width%6 or im.height%6:
        entry.update(status='NOT_CHECKED',reason='Reference grid cannot be inferred safely; inspect the named image.')
        return entry,None
    fw,fh=im.width//6,im.height//6
    ref=cell(im,0,fw,fh)
    new0=cell(new,0,96,96)
    entry.update(status='CHECKED',referenceFrameSize=[fw,fh],referenceIdleArea=area(ref),newIdleArea=area(new0))
    if kind in ('seq3','seq4'):
        score=iou(new0,ref);entry['bottomCenteredSilhouetteIoU']=score
        entry['newAreaAtLeastReference']=area(new0)>=area(ref)
        entry['newAreaRatio']=area(new0)/max(1,area(ref))
        if kind=='seq3':entry['silhouetteIoUBelow045']=score is not None and score<.45
        if kind=='seq4':entry['newAreaAtLeast115Percent']=area(new0)>=1.15*area(ref)
    if (fw,fh)==(96,96):
        values=[similarity(cell(new,i,96,96),cell(im,i,96,96)) for i in range(36)]
        entry['samePositionColorSimilarityPerFrame']=values
        entry['maxSamePositionColorSimilarity']=max(values)
        entry['atMost25PercentSamePixels']=max(values)<=.25
    else:
        entry['copyCheck']='NOT_CHECKED: source and new cells have different sizes; no arbitrary scaling performed.'
    return entry,ref


def make_previews(new,ref,reference_results):
    # Pixel-art panels are enlarged by exactly 3 with nearest-neighbour.
    old0=ref;new0=cell(new,0,96,96)
    base=Image.new('RGB',(192,128),BG);d=ImageDraw.Draw(base)
    d.text((3,3),'Seq 3' if old0 else 'Seq 3: nicht geladen',fill='#bbae95')
    d.text((99,3),'Seq 1: neu',fill='#bbae95')
    if old0:
        if old0.size==(96,96):base.paste(old0,(0,20),old0)
        else:d.text((3,52),'Raster abweichend',fill='#bbae95')
    else:
        d.line((10,32,85,105),fill='#4d515b');d.line((85,32,10,105),fill='#4d515b')
    base.paste(new0,(96,20),new0)
    d.text((3,117),'Vorlagenvergleich offen' if not old0 else '3x Nearest Neighbor',fill='#bbae95')
    base.resize((576,384),Image.Resampling.NEAREST).save(OUT/f'batch-{BATCH}-preview.png',optimize=True)
    sil=Image.new('RGB',(192,128),BG);d=ImageDraw.Draw(sil)
    d.text((3,3),'Seq 3' if old0 else 'Seq 3: offen',fill='#bbae95');d.text((99,3),'Seq 1',fill='#bbae95')
    for x,fr in [(0,old0),(96,new0)]:
        d.rectangle((x+1,19,x+94,115),fill='#bbae95')
        if fr:
            mask=normalized(fr,(96,96));sil.paste((0,0,0),(x,20,x+96,116),mask)
        else:
            d.line((x+12,32,x+82,103),fill='#756d63');d.line((x+82,32,x+12,103),fill='#756d63')
    text='IoU: NICHT GEPRUEFT' if old0 is None else f'IoU: {iou(new0,old0):.3f} / Ziel <0.45'
    d.text((3,117),text,fill='#bbae95')
    sil.resize((576,384),Image.Resampling.NEAREST).save(OUT/f'batch-{BATCH}-silhouetten.png',optimize=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--strict',action='store_true',help='Exit nonzero on any failed or unverified requirement.')
    args=parser.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    definitions=[(f'public/sprites/battle/hg_battle_{PATH}_s1.png',(576,576),96,96),
                 (f'public/sprites/characters/hg_form_{PATH}_s1.png',(128,192),32,48),
                 (f'public/sprites/ui/hg_zug_{PATH}_s1.png',(32,32),32,32)]
    results=[];battle=None
    for definition in definitions:
        result,im=asset_check(*definition);results.append(result)
        if definition[2]==96:battle=im
    reference_results=[];seq3=None
    for suffix,kind in [('_s3','seq3'),('','seq4')]:
        result,ref=reference_check(battle,f'public/sprites/battle/hg_battle_{PATH}{suffix}.png',kind)
        reference_results.append(result)
        if kind=='seq3':seq3=ref
    still_file=f'public/sprites/battle/hg_form_{PATH}_still.png'
    reference_results.append({'file':still_file,'kind':'human_still','status':'REQUIRES_VISUAL_REVIEW' if (ROOT/still_file).exists() else 'NOT_CHECKED',
                              'reason':'Human poses are independently drawn. Matching the supplied human still form is not asserted.'})
    comparative_passed=all(e['status']=='CHECKED' and all(v for k,v in e.items() if isinstance(v,bool)) for e in reference_results[:2])
    report={'batch':BATCH,'pathway':PATH,'scope':'Exported pixels and only the named repository image references at commit 3deb2a5e09a67980e0ebcc4230a2e91a928605cd.',
            'technicalPassed':all(r['technicalPassed'] for r in results),'comparativeChecksPassed':comparative_passed,
            'overallPassed':False,'assets':results,'references':reference_results,
            'manualReviewRequired':['Material/style match to named repository templates','Crown and halo read as grown anatomy, not a separate frame','Calm perfected creature identity and four map directions','Special frames 3/4 human; defeated final frame kneeling human','Human still-form resemblance'],
            'deviations':['Final assets were constructed frame by frame at native pixel resolution with Pillow, not rendered frame by frame by the image model.',
                          'The image-model attempts were not used as final sprites because their grids/designs did not meet the EL brief.',
                          'Reference geometry and pixel similarity are measured when the named files are present. Visual/material matching and human still-form resemblance are not approved.',
                          'Map IoU is not asserted: the EL brief names battle references, not a preceding map sheet.'],
            'notes':['No game source, integration, or docs/art/README.md changed.','No automatic merging.','32-color global palette; transparent pixels canonical RGBA (0,0,0,0).','Seq-4 clearly-larger area threshold is explicitly interpreted as 1.15x.']}
    make_previews(battle,seq3,reference_results)
    output=OUT/f'batch-{BATCH}-validation.json';output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'batch':BATCH,'technicalPassed':report['technicalPassed'],'comparativeChecksPassed':comparative_passed,'overallPassed':report['overallPassed'],'colors':[a['visibleColorCount'] for a in results]},ensure_ascii=False))
    if args.strict and not report['overallPassed']:raise SystemExit(1)

if __name__=='__main__':main()
