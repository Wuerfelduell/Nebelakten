from PIL import Image
import numpy as np
from pathlib import Path
import json, sys, hashlib

ROOT=Path('/workspace/scratch/d1b193f85112')
path=sys.argv[1]
work=ROOT/'ek_work'/path
sources=json.loads((work/'final_sources.json').read_text())
ops=[]

def binary(im):
    a=np.array(im.convert('RGBA'))
    a[:,:,3]=np.where(a[:,:,3]>=128,255,0)
    a[a[:,:,3]==0]=0
    return Image.fromarray(a)

def margin(im):
    a=np.array(im)
    a[0]=0;a[-1]=0;a[:,0]=0;a[:,-1]=0
    return Image.fromarray(a)

def palette(im):
    a=np.array(im);visible=a[:,:,3]>0
    rgb=Image.fromarray(a[:,:,:3])
    q=np.array(rgb.quantize(colors=32,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB'))
    colors=np.unique(q[visible],axis=0)
    darkest=colors[np.argmin(colors.sum(axis=1))]
    q[(q==darkest).all(axis=2)]=[26,28,44]
    a[:,:,:3]=q;a[~visible]=0
    return Image.fromarray(a)

def save(im,kind,stem):
    im=palette(im)
    d=work/'public/sprites'/kind;d.mkdir(parents=True,exist_ok=True)
    im.save(d/f'{stem}_{path}_s2.png',optimize=True)
    return im

battle=Image.new('RGBA',(576,576))
row_names=['idle','attack1','attack2','special','hurt','defeated']
for row,name in enumerate(row_names):
    im=Image.open(sources[name]['file']).convert('RGBA')
    if im.size!=(1536,1024):raise ValueError((name,im.size))
    frames=[]
    for col in range(6):
        x=col%3*512;y=col//3*512
        # Fixed native crop before integer5 sampling. No resampling/warp/rotation.
        f=im.crop((x+16,y+8,x+496,y+488))
        f=margin(binary(f.resize((96,96),Image.Resampling.NEAREST)))
        if name=='attack1' and col==3:f=frames[2].copy()
        frames.append(f)
        battle.paste(f,(col*96,row*96))
    ops.append({'source':name,'sourceCanvas':[1536,1024],'sourceGrid':[3,2],
                'perCellCrop':[16,8,496,488],'integerNearestNeighborFactor':5,
                'destinationRow':row,'heldLocalFrames':[3,4] if name=='attack1' else []})
battle=save(battle,'battle','hg_battle')

im=Image.open(sources['map']['file']).convert('RGBA')
if im.size!=(1024,1536):raise ValueError(('map',im.size))
sheet=Image.new('RGBA',(128,192)); mapframes=[]
for row in range(4):
    for col in range(4):
        f=im.crop((col*256,row*384,(col+1)*256,(row+1)*384))
        f=margin(binary(f.resize((32,48),Image.Resampling.NEAREST)))
        mapframes.append(f)
# All sixteen grounded shadows use exactly the generated first-frame shadow pixels.
# This is registration, not drawing a new shape or copying creature art.
shadow=np.array(mapframes[0])[44:47,:,:].copy()
for i,f in enumerate(mapframes):
    a=np.array(f);a[44:47,:,:]=shadow
    f=Image.fromarray(a);sheet.paste(f,(i%4*32,i//4*48))
sheet=save(sheet,'characters','hg_form')
ops.append({'source':'map','sourceCanvas':[1024,1536],'sourceGrid':[4,4],
            'integerNearestNeighborFactor':8,'directionRows':['down','left','right','up'],
            'shadowRegistration':'Exact generated frame0 pixels y44..46 copied to same coordinates in each cell; body pixels not altered.'})

im=Image.open(sources['icon']['file']).convert('RGBA')
factor=min(im.size)//32;size=32*factor
x=(im.width-size)//2;y=(im.height-size)//2
icon=margin(binary(im.crop((x,y,x+size,y+size)).resize((32,32),Image.Resampling.NEAREST)))
icon=save(icon,'ui','hg_zug')
ops.append({'source':'icon','sourceCanvas':list(im.size),'centerCrop':[x,y,x+size,y+size],
            'integerNearestNeighborFactor':factor})

# Review images only, not additional runtime assets.
for name,img in [('battle',battle),('map',sheet),('icon',icon)]:
    bg=Image.new('RGBA',img.size,'#2a2a33');bg.alpha_composite(img)
    scale=2 if name=='battle' else 6 if name=='map' else 10
    bg.resize((bg.width*scale,bg.height*scale),Image.Resampling.NEAREST).convert('RGB').save(work/f'{name}_preview.png')

gen={'version':1,'batch':f'ek-gestalt2-{path}','generator':'Built-in image_gen.imagegen',
     'referenceRevision':'3deb2a5e09a67980e0ebcc4230a2e91a928605cd',
     'sourceArtwork':'Individually specified poses drawn by imagegen in row storyboards; frame extraction and integer nearest-neighbor assembly only.',
     'postprocessing':ops+[{'palette':'32-color median-cut, no dithering; darkest visible cluster mapped to #1a1c2c',
                           'alpha':'threshold128; fully transparent RGB canonicalized to zero',
                           'cellMargin':'1 pixel clear per requested grid'}],
     'prompts':[]}
for name,data in sources.items():
    gen['prompts'].append({'assetPart':name,'prompt':data['prompt'],
        'originalFilename':Path(data['file']).name,'originalSha256':hashlib.sha256(Path(data['file']).read_bytes()).hexdigest()})
d=work/'docs/art';d.mkdir(parents=True,exist_ok=True)
(d/f'batch-ek-gestalt2-{path}-generation.json').write_text(json.dumps(gen,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'path':path,'assets':[{'kind':k,'size':list(i.size),'colors':len(set(i.convert('RGBA').get_flattened_data()))-1} for k,i in [('battle',battle),('map',sheet),('icon',icon)]]},indent=2))
