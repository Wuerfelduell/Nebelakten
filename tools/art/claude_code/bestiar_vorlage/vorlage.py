import glob, numpy as np
from PIL import Image
from collections import Counter
fs=sorted(glob.glob('gr_*.png'))
A=np.stack([np.array(Image.open(f).convert('RGBA')) for f in fs])  # N,128,96,4
N,H,W,_=A.shape
key=(A[...,0].astype(np.int64)<<24)|(A[...,1].astype(np.int64)<<16)|(A[...,2].astype(np.int64)<<8)|A[...,3]
# global color frequency at border region (definitely parchment/frame)
mask=np.zeros((H,W),bool); mask[:,:14]=1; mask[:,-14:]=1; mask[:10]=1; mask[88:]=1
cnt=Counter(key[:,mask].ravel().tolist())
P=set(c for c,n in cnt.items() if n>50)
out=np.zeros((H,W,4),np.uint8); frac=np.zeros((H,W))
for y in range(H):
  for x in range(W):
    inner = 12<=x<84 and 6<=y<90
    col=[c for c in key[:,y,x].tolist() if c in P and not (inner and (0.3*((c>>24)&255)+0.6*((c>>16)&255)+0.1*((c>>8)&255))<110)]
    if not col: continue
    c,n=Counter(col).most_common(1)[0]; frac[y,x]=n/N
    out[y,x]=[(c>>24)&255,(c>>16)&255,(c>>8)&255,c&255]
Image.fromarray(out).save('/tmp/kq/vorlage_raw.png')
Image.fromarray((frac*255).astype(np.uint8)).save('/tmp/kq/vorlage_frac.png')
print(len(P))
# Körnung: je Innenpixel Wert einer zufälligen Karte (nur Pergamentfarben)
rng=np.random.default_rng(7)
grain=out.copy()
for y in range(6,90):
  for x in range(12,84):
    col=[c for c in key[:,y,x].tolist() if c in P and (0.3*((c>>24)&255)+0.6*((c>>16)&255)+0.1*((c>>8)&255))>=110]
    if len(col)<N*0.3 or rng.random()<0.55: continue
    c=col[rng.integers(len(col))]
    grain[y,x]=[(c>>24)&255,(c>>16)&255,(c>>8)&255,c&255]
Image.fromarray(grain).save('/tmp/kq/vorlage.png')
