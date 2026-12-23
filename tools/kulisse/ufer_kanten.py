import numpy as np, json, sys
from PIL import Image
# Aufruf: ufer_kanten.py <Kachelblatt> <Bodenzelle> <Ausgabe.png> <lut.json>
# Ufer, Salzkruste und Dunkelkante kommen aus der Palette der Bodenzelle (dunkelste, zweite, hellste Farbe).
sheet=np.array(Image.open(sys.argv[1]).convert('RGBA'))
zr,zc=divmod(int(sys.argv[2]),sheet.shape[1]//16)
floor=sheet[zr*16:zr*16+16,zc*16:zc*16+16].copy()
pal=sorted({tuple(int(v) for v in c) for c in floor.reshape(-1,4) if c[3]>0},key=lambda c:sum(c[:3]))
DARK=np.array(pal[0]); SHORE=np.array(pal[min(1,len(pal)-1)]); SALT=np.array(pal[-1])
sys.argv=[sys.argv[0],sys.argv[1]]+sys.argv[3:]
B=[(0,-1),(1,0),(0,1),(-1,0),(1,-1),(1,1),(-1,1),(-1,-1)]  # N E S W NE SE SW NW
def norm(m):
    side=[bool(m>>i&1) for i in range(4)]
    out=m&15
    for i,(a,b) in enumerate([(0,1),(1,2),(2,3),(3,0)]):
        if (m>>(4+i))&1 and not side[a] and not side[b]: out|=16<<i
    return out
def disk(r):
    return [(dx,dy) for dx in range(-r,r+1) for dy in range(-r,r+1) if dx*dx+dy*dy<=r*r+r*0.6]
def erode(W,r):
    out=W.copy(); P=np.pad(W,r,constant_values=True)
    for dx,dy in disk(r): out&=P[r+dy:r+dy+W.shape[0], r+dx:r+dx+W.shape[1]]
    return out
def dilate(W,r):
    out=W.copy(); P=np.pad(W,r,constant_values=False)
    for dx,dy in disk(r): out|=P[r+dy:r+dy+W.shape[0], r+dx:r+dx+W.shape[1]]
    return out
rng=np.random.default_rng(7)
# periodische Rauschkarte 16x16 (gleich an jeder Zellgrenze)
base=rng.random((4,4))
def per(x,y):
    gx=(x%16)/4.0; gy=(y%16)/4.0; x0=int(gx)%4; y0=int(gy)%4; fx=gx-int(gx); fy=gy-int(gy)
    x1=(x0+1)%4; y1=(y0+1)%4
    s=lambda t:t*t*(3-2*t); fx=s(fx); fy=s(fy)
    return (base[y0,x0]*(1-fx)+base[y0,x1]*fx)*(1-fy)+(base[y1,x0]*(1-fx)+base[y1,x1]*fx)*fy
N=np.array([[per(x,y) for x in range(48)] for y in range(48)])
fine=rng.random((16,16)); F=np.tile(fine,(3,3))
def frame(m):
    W=np.zeros((48,48),bool)
    W[16:32,16:32]=True
    side=[m>>i&1 for i in range(4)]
    for i,(dx,dy) in enumerate(B):
        land = (m>>i)&1 if i<4 else (m>>i)&1
        if i>=4:
            a,b=[(0,1),(1,2),(2,3),(3,0)][i-4]
            if side[a] or side[b]: land=1  # unbekannt -> Land (Ecke wird von den Seiten bestimmt)
            else: land=(m>>i)&1
        if not land: W[16+dy*16:32+dy*16,16+dx*16:32+dx*16]=True
    Wo=dilate(erode(W,5),5)
    Wc=erode(dilate(Wo,3),3)&W
    # Abstand zum Land (bis 4)
    dist=np.full((48,48),9)
    land=~Wc
    for r in range(4,0,-1):
        dist[dilate(land,r)]=r
    dist[land]=0
    shrink=1+np.round(N).astype(int)   # 1..2
    final=Wc&(dist>shrink)
    out=np.zeros((16,16,4),np.uint8)
    for y in range(16):
        for x in range(16):
            X,Y=x+16,y+16
            if final[Y,X]: continue
            c=floor[y,x].copy()
            near=any(final[Y+dy,X+dx] for dx,dy in B[:4])
            near2=any(final[Y+dy,X+dx] for dx,dy in [(2,0),(-2,0),(0,2),(0,-2),(1,1),(-1,1),(1,-1),(-1,-1)])
            if near: c=DARK if F[Y,X]<0.55 else SHORE
            elif near2 and F[Y,X]>0.7: c=SALT
            out[y,x]=c
    return out
masks=sorted({norm(m) for m in range(1,256)}-{0})
lut=[ (masks.index(norm(m)) if norm(m) else -1) for m in range(256)]
img=np.zeros((16*((len(masks)+7)//8),128,4),np.uint8)
for i,m in enumerate(masks):
    r,c=divmod(i,8); img[r*16:r*16+16,c*16:c*16+16]=frame(m)
Image.fromarray(img).save(sys.argv[2])
json.dump(lut,open(sys.argv[3],'w'))
print(len(masks))
