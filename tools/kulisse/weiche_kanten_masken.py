"""Erzeugt src/world/weicheKantenMasken.js: je Nachbarmuster (46 Stück) eine 16x16-Maske für weiche Bodenkanten.

Ein Fleck-Feld (z. B. Wasser, Schlamm, Asche) wird von Nachbarn eines stärkeren Bodens umgeben (Bits N,O,S,W,NO,SO,SW,NW).
Die Fläche des Flecks wird geöffnet (Ecken rund, r=5) und geschlossen (r=3), dann um 1–2 px mit periodischem Rauschen
(gleich an jeder Zellgrenze) zurückgenommen. Für jedes Pixel, das zum Nachbarboden wird, steht in der Maske:
Richtung des Nachbarn, dessen Bild dort erscheint (1–8), und Abstand t (1–15) zur neuen Uferlinie.
Byte = Richtung * 16 + t, 0 = Pixel bleibt Fleck.
"""
import numpy as np, base64, json, sys
B=[(0,-1),(1,0),(0,1),(-1,0),(1,-1),(1,1),(-1,1),(-1,-1)]
PAAR=[(0,1),(1,2),(2,3),(3,0)]
def norm(m):
    s=[m>>i&1 for i in range(4)]; out=m&15
    for i,(a,b) in enumerate(PAAR):
        if (m>>(4+i))&1 and not s[a] and not s[b]: out|=16<<i
    return out
def disk(r): return [(dx,dy) for dx in range(-r,r+1) for dy in range(-r,r+1) if dx*dx+dy*dy<=r*r+r*0.6]
def erode(W,r):
    o=W.copy(); P=np.pad(W,r,constant_values=True)
    for dx,dy in disk(r): o&=P[r+dy:r+dy+W.shape[0],r+dx:r+dx+W.shape[1]]
    return o
def dilate(W,r):
    o=W.copy(); P=np.pad(W,r,constant_values=False)
    for dx,dy in disk(r): o|=P[r+dy:r+dy+W.shape[0],r+dx:r+dx+W.shape[1]]
    return o
rng=np.random.default_rng(7); base=rng.random((4,4))
def per(x,y):
    gx=(x%16)/4.0; gy=(y%16)/4.0; x0=int(gx)%4; y0=int(gy)%4; fx=gx-int(gx); fy=gy-int(gy)
    x1=(x0+1)%4; y1=(y0+1)%4; s=lambda t:t*t*(3-2*t); fx=s(fx); fy=s(fy)
    return (base[y0,x0]*(1-fx)+base[y0,x1]*fx)*(1-fy)+(base[y1,x0]*(1-fx)+base[y1,x1]*fx)*fy
N=np.array([[per(x,y) for x in range(48)] for y in range(48)])
def maske(m, hub, ro=5, rc=3):
    s=[m>>i&1 for i in range(4)]
    land=np.zeros((3,3),bool)
    for i,(dx,dy) in enumerate(B):
        if i<4: land[1+dy,1+dx]=bool(s[i])
        else:
            a,b=PAAR[i-4]
            land[1+dy,1+dx]=bool(s[a] or s[b] or (m>>i)&1)
    W=np.ones((48,48),bool)
    for cy in range(3):
        for cx in range(3):
            if land[cy,cx]: W[cy*16:cy*16+16,cx*16:cx*16+16]=False
    Wc=erode(dilate(dilate(erode(W,ro),ro),rc),rc)&W
    shrink=1+np.round(N*hub).astype(int)
    # Abstand zur Landfläche für die Rücknahme
    landf=~Wc; dl=np.full((48,48),99); cur=landf.copy()
    for r in range(1,8):
        nxt=dilate(cur,1); dl[nxt&~cur&(dl==99)]=r; cur=nxt
    final=Wc&(dl>shrink)
    # Abstand jedes Landpixels zur endgültigen Fleckfläche
    dist=np.full((48,48),99); cur=final.copy()
    for r in range(1,16):
        nxt=dilate(cur,1); dist[nxt&~cur&(dist==99)]=r; cur=nxt
    out=np.zeros((16,16),np.uint8)
    for y in range(16):
        for x in range(16):
            X,Y=x+16,y+16
            if final[Y,X]: continue
            # nächster echter Landnachbar (nur Richtungen, die in der Maske Land sind)
            best=None
            for i,(dx,dy) in enumerate(B):
                if i<4 and not s[i]: continue
                if i>=4 and not ((m>>i)&1): continue
                x0,y0=16+dx*16,16+dy*16
                ddx=max(x0-X,0,X-(x0+15)); ddy=max(y0-Y,0,Y-(y0+15))
                d=ddx*ddx+ddy*ddy+(0.5 if i>=4 else 0)
                if best is None or d<best[0]: best=(d,i)
            if best is None: continue
            out[y,x]=(best[1]+1)*16+min(int(dist[Y,X]),15)
    return out
masks=sorted({norm(m) for m in range(1,256)})
lut=[masks.index(norm(m)) if norm(m) else -1 for m in range(256)]
# Wasser: Rücknahme 1–2 px, Ecken r=5 (schmale Priele bleiben breit genug); Boden: 1–4 px, Ecken r=7 (Treppen werden Wellen)
wasser=np.stack([maske(m,1) for m in masks]).astype(np.uint8)
boden=np.stack([maske(m,3,7,4) for m in masks]).astype(np.uint8)
b64=base64.b64encode(wasser.tobytes()).decode()
b64b=base64.b64encode(boden.tobytes()).decode()
data=wasser
open(sys.argv[1],'w').write(f"""// Erzeugt mit tools/kulisse/weiche_kanten_masken.py, nicht von Hand ändern.
// {len(masks)} Masken à 16x16 Byte: Richtung*16 + Abstand zur Uferlinie (0 = Pixel bleibt Fleck).
export const WEICH_LUT = {json.dumps(lut)};
export const WEICH_MASKEN_B64 = '{b64}';
export const WEICH_MASKEN_BODEN_B64 = '{b64b}';
""")
print(len(masks), data.shape)
