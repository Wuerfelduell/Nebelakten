import json, sys, numpy as np, os, shutil
from PIL import Image
info=json.load(open('/tmp/kq/info.json'))
rng=np.random.default_rng(3)
V=Image.open('/tmp/kq/vorlage.png').convert('RGBA')
mode_=sys.argv[1]  # 'int' oder 'fit'
outdir=sys.argv[2]; os.makedirs(outdir,exist_ok=True)
BX0,BX1,BY0,BY1=12,84,8,86
for id_,v in info.items():
  if id_=='holt_training':
    shutil.copy('public/sprites/ui/bestiary/F_sparring.png',f'{outdir}/F_{id_}.png'); continue
  p,fw=v['sheet'][0],v['sheet'][1]; fh=v['sheet'][2] if len(v['sheet'])>2 else fw
  sh=Image.open('public/sprites/'+p).convert('RGBA')
  fr=sh.crop((0,0,fw,fh)); bb=fr.getbbox(); fr=fr.crop(bb)
  w,h=fr.size; bw,bh=BX1-BX0,BY1-BY0
  if mode_=='int':
    s=max(1,min(3,int(min(bw/w,bh/h))))
    if w>bw or h>bh: s=min(bw/w,bh/h)
  else:
    s=min(bw/w,bh/h,3)
  nw,nh=max(1,round(w*s)),max(1,round(h*s))
  fr=fr.resize((nw,nh),Image.NEAREST)
  card=V.copy()
  x=(BX0+BX1)//2-nw//2; y=(BY0+BY1)//2-nh//2
  card.alpha_composite(fr,(x,y))
  card.save(f'{outdir}/F_{id_}.png')
  print(id_,(w,h),round(s,2))
