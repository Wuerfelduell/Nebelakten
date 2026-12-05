"""Native-resolution, hard-edged raster construction for Nebelakten EL.
Each pose is composed independently from articulated anatomy and path materials.
No reference pixels, antialiasing, resampling, or game-code modifications.
"""
from __future__ import annotations
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
import math, json, hashlib, sys

ROOT=Path(__file__).resolve().parents[3]
PAL=['#1a1c2c','#242532','#353742','#4d515b', '#483d35','#71563b','#a38250','#c1a775', '#756d63','#bbae95','#ebcd8d', '#3b4c59','#617781','#94a6aa', '#303946','#4e5e6b','#89949b', '#2d3d36','#49604a','#7a8460', '#55363a','#885442','#b47953', '#9b6035','#ce8f46','#e8b861', '#3a6563','#4faaa1','#6fe0d0', '#473d59','#76617e','#a18b9c']
RGB=[tuple(bytes.fromhex(c[1:]))+(255,) for c in PAL]
MAT={'soot':(1,2,3),'brass':(4,5,6),'gold':(5,6,7),'bone':(8,9,10),'fog':(11,12,13),'iron':(14,15,16),'moss':(17,18,19),'rust':(20,21,22),'amber':(23,24,25),'occult':(26,27,28),'violet':(29,30,31)}
PATHS=['laterne','faden','maske','echo','kessel','eisen','schluessel','sq_waage','sq_moor','sq_uhr']
TITLES=['Das unbequeme Licht','Der offene Zusammenhang','Das unvermietete Gesicht','Die letzte Zuhörstelle','Der unverlorene Rest','Die bleibende Stütze','Die unverwehrte Tür','Die quittierte Last','Das erinnerte Fehlende','Die gewährte Minute']
DESIGN={
'laterne':'Very tall, calm living flame; two quiet eyes; long soot mantle; brass ribs grow from the upper back into still cones of holy light; exactly six small crown flames. No hand-held lantern, no antlers, no wings.',
'faden':'A tall living woman-like being with an unveiled calm face, exactly four relaxed arms, released bandages becoming a mantle of long loose threads. Upright needles grow from the scalp; a single open thread arcs among them. No suspension, no loom, no spools.',
'maske':'A tall living being with its own quiet face and open eyes. Closed miniature masks rest on the shoulders. A close coronet of closed masks grows from the head, not a floating frame. Sculpted dark cloth.',
'echo':'A tall calm bronze living being, mouth closed, hands before the breast; a still bell-shaped skirt grows from the hips. A shallow spiral grows behind the head; an open bell crown. No sound-wave wings.',
'kessel':'A tall water-clear living being with two eyes, a small amber heart, angular glass skin and copper veins. Fused glass stoppers form a small crown and two clear drops grow from the head. Human anatomy, not a retort with legs.',
'eisen':'A tall iron-skinned living titan with quiet glowing joints, shoulder plates and open hands. Iron plates grow from shoulders over the head; a keystone crown is organically joined to the skull. Not a gate or suit of empty armour.',
'schluessel':'A very tall living being with a calm face and relaxed key-shaped fingers. An open door is embedded inside its ribcage and emits warm holy light. A small arch of light grows from the head; no freestanding doorway.',
'sq_waage':'An upright living judge with open eyes and the removed blindfold around the neck. Two hands hold equally sized weights at the same height. A balance beam grows from the temples as a diadem. Long dark robes, no wings.',
'sq_moor':'A tall living peat being with a quiet face, pale horizontal strokes with no letters and a round pale moon inside its chest. Root antlers grow from its skull, bearing cotton grass and pale tips. Long rooted limbs; no deer skull.',
'sq_uhr':'A tall living being of brass and soot-dark cloth. A smooth clock-dial face has two quiet eyes and no numerals. Slow gears are inside the ribcage. Gears grown from the skull form a close halo; two hands point just before twelve.'}
STYLE='Top-down 3/4 pixel art for a dark 2D mystery game. Original foggy Victorian industrial world with occult undertones. Crisp hard pixels, no anti-aliasing, no gradients, 2-3 shades per material, light from top-left, 1px outline #1a1c2c. Max 32 muted colors: slate blue, fog grey, soot brown, moss green, rust, brass, bone white (#ebcd8d/#bbae95, never pure white); amber only for holy light; turquoise #6fe0d0 or violet only for occult effects. Melancholic, dignified, unsettling, never gory, never cute. Transparent background, no text. Avoid: flat shapes, vector or 3D look, chibi, anime eyes, existing games or franchises.'

class Raster:
    def __init__(self, path:str, kind:str='battle', row:int=0, frame:int=0, direction:str='right'):
        self.path,self.kind,self.row,self.f,self.direction=path,kind,row,(2 if row==1 and frame==3 else frame),direction
        self.w,self.h=(96,96) if kind=='battle' else (32,48)
        self.im=Image.new('RGBA',(self.w,self.h))
        self.d=ImageDraw.Draw(self.im)
        self.sx=1 if kind=='battle' else .335
        self.sy=1 if kind=='battle' else 46/94
        self.lean=0; self.rise=0; self.sink=0
        self.back=direction=='up'
        self.side=direction in ('left','right')
        self.mirror=direction=='left'
        if kind=='battle':
            if row==0: self.rise=[0,0,1,1,0,0][frame]
            elif row==1: self.lean=[0,-4,-10,-10,8,2][frame]; self.rise=[0,0,1,1,0,0][frame]
            elif row==2: self.lean=[0,-3,-5,-5,-2,0][frame]
            elif row==3: self.rise=[0,-1,0,0,0,0][frame]
            elif row==4: self.lean=[0,-7,-13,-10,-5,0][frame]; self.sink=[0,1,3,2,1,0][frame]
            elif row==5: self.lean=[0,-2,-3,-5,-4,0][frame]; self.sink=[0,3,7,13,16,0][frame]
        else: self.rise=[0,0,1,0][frame]
    def p(self,x,y,body=True):
        if body:
            x+=self.lean*max(0,(94-y)/80)
            y-=self.rise*max(0,(94-y)/60)
            y+=self.sink*max(0,(94-y)/80)
        if self.mirror:x=96-x
        if self.kind!='battle':x=16+(x-48)*self.sx
        return (int(round(x)),int(round(y*self.sy)))
    def poly(self,pts,mat='soot',shade=True,outline=True,body=True):
        pts=[self.p(x,y,body) for x,y in pts]
        if isinstance(mat,int): self.d.polygon(pts,fill=RGB[mat]); return
        a,b,c=MAT[mat]
        mask=Image.new('L',self.im.size); md=ImageDraw.Draw(mask);md.polygon(pts,fill=255)
        box=mask.getbbox()
        if not box:return
        x0,y0,x1,y1=box; w=x1-x0;h=y1-y0
        lay=Image.new('RGBA',self.im.size,RGB[b]);ld=ImageDraw.Draw(lay)
        if shade:
            ld.polygon([(x0+int(w*.65),y0),(x1,y0),(x1,y1),(x0+int(w*.47),y1)],fill=RGB[a])
            if w>3 and h>3:
                ld.polygon([(x0,y0),(x0+max(2,int(w*.39)),y0),(x0+max(1,int(w*.23)),y1-1),(x0,y1-1)],fill=RGB[c])
        self.im.paste(lay,(0,0),mask);self.d=ImageDraw.Draw(self.im)
        if outline:self.d.line(pts+[pts[0]],fill=RGB[0],width=1,joint='curve')
    def line(self,pts,c=0,width=1,body=True):
        pp=[self.p(x,y,body) for x,y in pts]
        self.d.line(pp,fill=RGB[c],width=max(1,round(width*self.sx)),joint='curve')
    def disc(self,x,y,rx,ry,mat='brass',body=True):
        pts=[(x+math.cos(i*math.tau/24)*rx,y+math.sin(i*math.tau/24)*ry) for i in range(24)]
        self.poly(pts,mat,body=body)
    def tube(self,pts,width,mat='brass',body=True):
        self.line(pts,0,width+2,body);self.line(pts,MAT[mat][1],width,body)
        self.line([(x-1,y-1) for x,y in pts],MAT[mat][2],max(1,width//3),body)
    def gear(self,x,y,r,mat='brass',phase=0,body=True):
        pts=[]
        for i in range(48):
            a=i*math.tau/48+phase; rr=r if i%4 in (0,1) else r-2
            pts.append((x+math.cos(a)*rr,y+math.sin(a)*rr))
        self.poly(pts,mat,body=body);self.disc(x,y,r*.54,r*.54,'soot',body)
        for i in range(6):
            a=i*math.tau/6+phase
            self.line([(x,y),(x+math.cos(a)*r*.69,y+math.sin(a)*r*.69)],6,1,body)
        self.disc(x,y,max(1.4,r*.20),max(1.4,r*.20),'gold',body)
    def flame(self,x,y,w,h,body=True):
        self.poly([(x,y),(x-w*.4,y+h*.32),(x-w*.5,y+h*.78),(x-w*.2,y+h),(x+w*.25,y+h),(x+w*.5,y+h*.75),(x+w*.25,y+h*.38)],'amber',body=body)
        self.poly([(x-1,y+h*.35),(x-w*.15,y+h*.82),(x,y+h-1),(x+w*.18,y+h*.77)],'bone',outline=False,body=body)
    def hand(self,x,y,angle=0,mat='bone',openhand=True):
        self.poly([(x-3,y-3),(x+2,y-3),(x+3,y+1),(x+1,y+4),(x-3,y+3)],mat)
        if self.kind=='battle' and openhand:
            for k in range(3):self.line([(x+k-2,y+2),(x+k-2+angle,y+6-k%2)],9,1)
    def finish(self):
        # Inner one-pixel silhouette contour, with a transparent frame border.
        alpha=self.im.getchannel('A');d=ImageDraw.Draw(alpha)
        d.rectangle((0,0,self.w-1,0),fill=0);d.rectangle((0,self.h-1,self.w-1,self.h-1),fill=0)
        d.rectangle((0,0,0,self.h-1),fill=0);d.rectangle((self.w-1,0,self.w-1,self.h-1),fill=0)
        inner=alpha.filter(ImageFilter.MinFilter(3))
        import PIL.ImageChops as Ch
        boundary=Ch.subtract(alpha,inner)
        self.im.paste(RGB[0],(0,0,self.w,self.h),boundary)
        self.im.putalpha(alpha)
        # Canonical transparent RGB for reproducible hashes and comparisons.
        raw=bytearray(self.im.tobytes())
        for k in range(0,len(raw),4):
            if raw[k+3]==0:raw[k:k+3]=b'\0\0\0'
        return Image.frombytes('RGBA',self.im.size,bytes(raw))


def crown(r:Raster):
    p,f,row=r.path,r.f,r.row
    fallen=row==5 and f>=2
    if fallen:
        # Detached crown fragments descend, rather than a fixed overlay.
        for j in range(5):
            x=14+j*16; y=min(89,24+f*10+(j%2)*4)
            r.poly([(x,y),(x+4,y-2),(x+6,y+3),(x+1,y+5)],'brass')
        return
    if p=='laterne':
        for x,y in [(9,22),(17,11),(30,6),(65,6),(78,11),(87,22)]:
            b=39 if x<48 else 57
            r.poly([(b,34),(x-4,y+6),(x,y),(x+5,y+6),(b+4,35)],'brass')
            r.poly([(b+1,31),(x-1,y+4),(x+2,y+8)],'amber')
            r.line([(b,33),(x,y+3)],7)
        for x,y in [(32,11),(39,6),(46,3),(53,3),(60,6),(67,11)]:r.flame(x,y,5,10)
        r.tube([(35,28),(39,15),(58,15),(64,28)],3,'gold')
    elif p=='faden':
        r.tube([(33,33),(22,24),(24,17),(39,12),(62,12),(78,18),(72,28),(63,33)],2,'bone')
        for j,x in enumerate([20,28,37,47,57,67,76]):
            y=4+abs(47-x)*.30
            r.poly([(x-1,y),(x+2,y),(x+2,y+15),(x,y+20),(x-1,y+15)],'iron')
            r.line([(x,y+2),(x,y+5)],10)
        r.line([(23,20),(29,10),(43,7),(60,11),(76,24),(81,31)],9,2)
        r.line([(23,21),(29,11),(42,8),(60,12),(75,25)],21)
    elif p=='maske':
        r.tube([(27,33),(23,19),(33,9),(48,6),(64,10),(76,22),(67,34)],3,'violet')
        for x,y in [(24,22),(30,12),(41,7),(54,7),(66,12),(74,23)]:
            r.poly([(x-4,y-3),(x+3,y-3),(x+4,y+2),(x+1,y+7),(x-2,y+6),(x-4,y+2)],'bone')
            r.line([(x-2,y+1),(x+1,y+1)],8)
            r.line([(x-1,y+4),(x+1,y+4)],8)
    elif p=='echo':
        r.poly([(28,29),(25,18),(31,8),(45,5),(62,8),(71,18),(65,30)],'brass')
        pts=[]
        for k in range(65):
            a=k*.16;rr=17*(1-k/84)
            pts.append((48+math.cos(a)*rr,18+math.sin(a)*rr*.63))
        r.line(pts,0,3);r.line([(x-1,y-1) for x,y in pts],7)
        for x,y in [(31,12),(39,6),(49,3),(59,6),(67,12)]:
            r.poly([(x-2,y),(x+2,y),(x+3,y+5),(x+5,y+8),(x-4,y+8),(x-2,y+5)],'gold')
            r.line([(x-3,y+7),(x+3,y+7)],0)
    elif p=='kessel':
        for s in (-1,1):
            r.tube([(48+s*13,35),(48+s*28,24),(48+s*20,13),(48+s*12,12)],4,'fog')
            x=48+s*29
            r.poly([(x,4),(x-6,16),(x-5,21),(x,24),(x+5,20),(x+5,15)],'fog')
            r.line([(x-1,9),(x-3,17),(x-2,20)],10)
        for x,y in [(35,11),(45,5),(55,5),(65,11)]:
            r.poly([(x-3,y),(x+3,y),(x+4,y+5),(x+2,y+9),(x-2,y+9),(x-4,y+5)],'rust')
            r.line([(x-2,y+1),(x+2,y+1)],7)
        r.tube([(33,27),(34,21),(62,21),(65,28)],2,'rust')
    elif p=='eisen':
        for s in (-1,1):
            r.tube([(48+s*20,40),(48+s*30,29),(48+s*25,16),(48+s*12,9),(48+s*3,8)],6,'iron')
            for j in range(3):
                x=48+s*(28-5*j);y=28-8*j
                r.poly([(x-6,y-5),(x+5,y-6),(x+7,y+3),(x-4,y+6)],'iron')
                r.line([(x-4,y-3),(x+3,y-3)],16)
                r.line([(x+3,y+3),(x-1,y+4)],24)
        r.poly([(42,3),(54,3),(57,11),(49,18),(39,10)],'gold')
        r.line([(47,5),(50,10),(46,13)],10)
    elif p=='schluessel':
        r.tube([(32,35),(30,24),(34,12),(45,6),(56,7),(64,14),(65,26),(62,35)],5,'gold')
        r.tube([(35,30),(36,17),(45,12),(54,13),(59,18),(60,30)],2,'amber')
        for x,y,s in [(23,23,-1),(73,23,1),(29,13,-1),(66,13,1)]:
            r.tube([(x,y),(x+s*4,y-7)],2,'brass')
            r.line([(x+s*4,y-7),(x+s*7,y-7)],7,2)
        r.poly([(43,5),(48,2),(53,5),(52,10),(44,10)],'bone')
    elif p=='sq_waage':
        r.tube([(33,31),(35,18),(48,13),(60,18),(63,31)],3,'brass')
        r.poly([(15,9),(47,5),(80,9),(80,14),(51,11),(47,15),(43,11),(15,14)],'gold')
        r.poly([(45,3),(51,3),(53,9),(48,16),(43,9)],'bone')
        for x in (20,75):
            r.line([(x,13),(x,22)],5,2)
            r.poly([(x-5,21),(x+5,21),(x+3,26),(x-3,26)],'gold')
    elif p=='sq_moor':
        for s in (-1,1):
            r.tube([(48+s*10,32),(48+s*19,23),(48+s*22,13),(48+s*34,8)],5,'rust')
            r.tube([(48+s*21,19),(48+s*36,20),(48+s*41,13)],3,'moss')
            r.tube([(48+s*28,10),(48+s*26,3)],3,'rust')
            r.tube([(48+s*34,20),(48+s*38,28)],2,'rust')
            for x,y in [(48+s*34,7),(48+s*25,3),(48+s*40,13),(48+s*38,27)]:
                r.disc(x,y,3,4,'bone');r.line([(x-1,y-2),(x,y-3)],10)
        r.poly([(42,12),(46,6),(50,7),(55,13),(56,21),(40,21)],'moss')
    elif p=='sq_uhr':
        r.tube([(30,36),(26,26),(32,13),(48,10),(65,14),(72,25),(65,36)],4,'brass')
        for x,y,rad in [(26,23,11),(38,12,11),(55,11,12),(70,23,11)]:r.gear(x,y,rad,'brass',.11)
        r.gear(48,8,7,'gold')
        r.line([(48,9),(46,3)],10,2);r.line([(48,9),(43,4)],9,2)


def mantle(r):
    p=r.path;back=r.back
    mat='moss' if p=='sq_moor' else 'fog' if p=='kessel' else 'iron' if p=='eisen' else 'soot'
    # Articulated long mantle with open cut-outs, not a rectangular body.
    pts={
    'laterne':[(33,34),(43,31),(58,32),(67,38),(66,52),(68,67),(74,78),(82,91),(69,87),(68,94),(57,90),(48,94),(40,90),(27,94),(14,91),(25,76),(22,83),(26,61),(27,47)],
    'faden':[(37,34),(43,31),(54,31),(61,35),(64,50),(61,62),(65,77),(72,91),(63,88),(61,94),(54,89),(48,94),(41,90),(34,94),(23,91),(30,73),(31,59),(31,45)],
    'maske':[(29,32),(42,30),(57,31),(70,34),(75,47),(67,58),(70,72),(82,92),(69,90),(64,94),(55,92),(48,94),(40,91),(31,94),(14,92),(25,76),(26,59),(22,47)],
    'echo':[(35,35),(43,32),(54,32),(63,35),(65,50),(60,62),(66,76),(77,89),(66,92),(55,92),(48,94),(40,92),(30,92),(20,89),(31,75),(35,61),(30,50)],
    'kessel':[(36,35),(42,32),(55,32),(63,36),(65,48),(61,58),(64,70),(70,87),(65,93),(58,88),(54,92),(48,88),(42,93),(36,89),(27,92),(23,87),(31,72),(34,59),(30,49)],
    'eisen':[(29,33),(42,30),(57,31),(69,34),(72,46),(66,59),(67,72),(73,88),(70,94),(59,93),(54,91),(48,94),(43,91),(36,94),(23,93),(25,85),(29,70),(28,56),(24,45)],
    'schluessel':[(33,34),(43,31),(58,32),(68,36),(70,49),(67,62),(72,78),(80,91),(67,89),(63,94),(55,92),(48,94),(40,92),(29,94),(17,91),(26,77),(25,61),(27,47)],
    'sq_waage':[(30,34),(43,30),(56,31),(68,35),(70,46),(66,58),(71,76),(78,92),(65,90),(61,94),(54,92),(48,94),(41,93),(30,94),(17,92),(25,77),(27,58),(25,46)],
    'sq_moor':[(35,34),(43,31),(57,32),(66,37),(68,49),(64,60),(70,74),(80,88),(75,93),(63,90),(60,94),(52,90),(48,94),(40,90),(33,94),(21,92),(16,89),(28,73),(27,59),(28,47)],
    'sq_uhr':[(32,33),(42,30),(56,31),(68,34),(71,46),(66,58),(69,73),(80,91),(66,89),(63,94),(55,92),(48,94),(41,91),(30,94),(15,91),(26,75),(28,58),(25,46)]
    }[p]
    r.poly(pts,mat)
    if p=='kessel':
        r.poly([(32,43),(30,65),(20,88),(32,83),(39,68),(41,47)],'fog')
        r.poly([(61,43),(63,62),(73,87),(62,84),(55,65),(54,48)],'fog')
    else:
        for pts in [ [(30,43),(35,40),(35,62),(25,82),(20,89),(29,78)],[(42,46),(46,47),(43,72),(34,89),(28,91),(38,70)],[(58,46),(63,44),(61,65),(72,88),(64,85),(54,65)]]:
            r.poly(pts,mat)
    # Fold valleys remain dark; their highlights obey fixed top-left lighting.
    for pts in [[(32,49),(31,67),(22,87)],[(39,56),(37,73),(31,90)],[(58,55),(61,75),(69,89)],[(66,50),(64,62),(76,87)]]:
        r.line(pts,0,1)
    if p in ('laterne','faden','maske','sq_waage','sq_uhr','schluessel'):
        for x,y in [(27,75),(33,62),(67,74),(57,84)]:
            r.line([(x,y),(x+2,y+5),(x+1,y+8)],6)
            r.line([(x-1,y),(x+1,y+4)],5)
    if p=='faden':
        for j in range(10):
            x=25+j*5; end=91-(j%3)
            r.tube([(37+(x-48)*.3,36),(x,57),(x-3+(j%2)*6,77),(x-5+(j%3)*3,end)],2,'bone' if j%3!=1 else 'rust')
    if p=='maske':
        r.poly([(31,36),(41,31),(46,44),(37,59),(26,75),(27,52)],'violet')
        r.poly([(60,33),(69,38),(70,57),(61,72),(55,57),(56,44)],'violet')
    if p=='sq_moor':
        for j in range(7):
            x=26+j*7;r.tube([(x,58),(x-3,75),(x+3,86),(x-1,93)],3,'rust' if j%2 else 'moss')
        for x,y in [(30,48),(64,56),(28,72),(62,79)]:
            r.poly([(x,y),(x+8,y-2),(x+6,y+4),(x+2,y+5)],'moss')
    if p=='echo':
        r.poly([(39,59),(57,59),(61,69),(68,79),(76,86),(73,90),(26,90),(22,87),(32,78),(36,67)],'brass')
        for x in (31,40,49,58,66):r.line([(46+(x-48)*.22,61),(x,86)],7,1)
        r.line([(26,87),(35,89),(62,89),(72,87)],0,2)
        r.line([(28,85),(36,87),(61,87),(71,85)],7)
    # Two distinct planted feet, visible beneath the living mantle.
    for x in (38,57):r.poly([(x-4,85),(x+3,85),(x+4,90),(x+7,92),(x+7,94),(x-6,94),(x-6,91)],'iron' if p=='eisen' else 'rust' if p=='sq_moor' else 'soot')


def torso_head(r):
    p,back=r.path,r.back
    mat={'laterne':'brass','kessel':'fog','eisen':'iron','sq_moor':'moss','sq_uhr':'brass','echo':'brass','schluessel':'rust'}.get(p,'bone')
    # Hips, high narrow ribcage, shoulders and neck explicitly establish a creature.
    r.poly([(41,54),(54,54),(58,65),(54,74),(48,79),(41,74),(37,65)],'soot' if p not in ('kessel','eisen','sq_moor') else mat)
    if p not in ('kessel','eisen','sq_moor'):
        for pts in [[(42,57),(46,60),(42,76),(36,88),(39,71)],[(53,58),(57,62),(55,73),(61,88),(52,79),(49,65)]]:
            r.poly(pts,'soot')
        r.line([(39,60),(47,64),(56,60)],5,2)
        r.line([(40,59),(47,62),(55,59)],7)
    else:
        for x in (41,54):
            r.poly([(x-4,63),(x+3,64),(x+5,77),(x+3,90),(x-4,90),(x-5,76)],mat)
            r.line([(x-3,67),(x-2,76),(x-3,86)],MAT[mat][2])
    if p=='eisen':
        for y in (63,70,78,86):
            for x in (38,55):
                r.poly([(x-3,y),(x+4,y-1),(x+6,y+5),(x-4,y+6)],'iron')
                r.line([(x-1,y),(x+2,y)],24)
    elif p=='faden':
        for x in (40,54):
            r.poly([(x-3,64),(x+3,65),(x+2,76),(x+4,89),(x-1,93),(x-5,87),(x-5,75)],'bone')
            for y in (69,75,82,88):r.line([(x-3,y),(x+2,y+2)],8)
    elif p=='laterne':
        for x in (41,54):
            r.poly([(x-2,62),(x+3,65),(x+1,79),(x+4,91),(x,93),(x-4,84)],'brass')
            r.line([(x,66),(x-1,75),(x+1,85)],24)
    elif p=='sq_uhr':
        for x in (40,55):
            r.poly([(x-3,63),(x+3,65),(x+4,74),(x+1,79),(x-3,76)],'brass')
            r.line([(x-1,64),(x+1,72)],7)
        r.line([(47,64),(46,74),(48,82)],5,2)
        r.disc(48,83,3,5,'gold')
    r.poly([(34,37),(43,32),(53,32),(64,38),(60,53),(54,61),(43,61),(36,52)],'soot' if p=='sq_waage' else mat)
    if p=='sq_waage':
        r.poly([(35,36),(42,34),(46,46),(42,58),(35,51)],'soot')
        r.poly([(57,34),(63,38),(59,52),(53,58),(50,47)],'soot')
        r.line([(38,37),(43,46),(42,52)],7)
        r.line([(58,37),(53,46),(54,52)],5)
    elif p in ('laterne','faden','echo','eisen','sq_uhr','schluessel'):
        for y in (40,45,50,55):
            r.line([(38,y),(42,y+2),(44,y+2)],MAT[mat][0],2)
            r.line([(53,y+2),(57,y+1),(59,y-1)],MAT[mat][0],2)
            r.line([(38,y-1),(42,y+1)],MAT[mat][2])
    # Slate-blue inner collar and copper contacts: functional, shaded details.
    r.poly([(34,36),(40,32),(43,35),(39,41),(34,40)],'fog')
    r.poly([(56,33),(62,36),(63,41),(58,40),(54,36)],'rust')
    for x,y in [(38,36),(58,36)]:
        r.disc(x,y,2,2,'brass')
    r.poly([(42,28),(54,28),(57,35),(51,40),(42,36)],mat)
    if p=='eisen':
        for x in (29,63):r.poly([(x-6,36),(x+5,32),(x+10,35),(x+8,45),(x+1,46),(x-8,43)],'iron')
        r.line([(37,45),(42,48),(43,56)],24);r.line([(56,40),(57,47),(54,52)],25)
    elif p=='faden':
        for y in (39,44,49,55):r.line([(38,y),(48,y+3),(58,y+1)],8,2)
    elif p=='kessel':
        for pts in [[(38,36),(42,45),(38,54),(44,59)],[(57,36),(54,45),(59,52),(54,60)],[(45,60),(42,72)],[(52,60),(55,72)]]:r.tube(pts,1,'rust')
        r.line([(38,39),(40,43),(39,48)],10)
    elif p=='sq_moor':
        for x,y in [(37,40),(35,49),(39,58),(44,66),(54,63),(57,53)]:r.line([(x,y),(x+5,y)],9)
    elif p=='maske':
        for x in (31,65):
            r.poly([(x-4,35),(x+4,35),(x+5,40),(x+1,46),(x-3,44),(x-5,39)],'bone')
            r.line([(x-3,39),(x-1,40),(x+2,39)],8)
    if back:
        r.poly([(45,33),(51,33),(56,61),(50,70),(44,62)],'soot' if p not in ('eisen','kessel','sq_moor') else mat)
        r.line([(48,35),(49,47),(48,60),(50,67)],7 if p!='sq_moor' else 19,1)
        for y in (39,45,51,57):r.line([(42,y),(48,y+2),(55,y)],0)
    else:
        # The path core is integrated inside the ribcage, not a pasted emblem.
        r.poly([(42,39),(51,37),(57,42),(57,53),(50,59),(42,55),(39,47)],'soot')
        if p=='laterne':
            r.flame(49,39,12,17)
            for x in (42,49,56):r.tube([(x,39),(x-1,47),(x+1,56)],1,'brass')
            r.line([(43,43),(54,44)],7);r.line([(43,51),(54,52)],6)
        elif p=='schluessel':
            r.poly([(43,41),(53,39),(53,54),(43,57)],'amber')
            r.poly([(40,39),(44,41),(44,57),(40,54)],'brass')
            r.line([(46,42),(50,41),(50,52),(46,54)],10)
        elif p=='sq_uhr':
            r.gear(48,46,8,'gold',r.f*.04)
            r.gear(53,53,4,'brass',r.f*.08)
            r.line([(47,48),(46,55)],24,2)
        elif p=='sq_moor':
            r.disc(48,47,8,8,'bone');r.disc(50,45,3,3,'fog')
            r.line([(43,43),(45,40),(49,40)],10)
        else:
            r.poly([(48,40),(53,45),(51,52),(47,55),(43,50),(43,44)],'amber')
            r.poly([(47,43),(49,45),(49,51),(46,50)],'bone',outline=False)
        r.line([(39,39),(37,46),(40,53),(44,59)],MAT[mat][2])
        r.line([(58,40),(60,46),(57,54),(52,60)],MAT[mat][0])
    # A quiet, anatomically legible face, with restrained eyes.
    cx=50 if r.side else 48
    if p=='laterne':
        r.poly([(cx-7,18),(cx-4,13),(cx-2,17),(cx+2,12),(cx+5,18),(cx+8,22),(cx+6,30),(cx+1,34),(cx-5,31),(cx-8,24)],'amber')
        r.poly([(cx-3,20),(cx+4,18),(cx+6,25),(cx+2,31),(cx-3,29),(cx-5,24)],'bone')
    elif p=='sq_uhr':
        r.disc(cx,24,9,10,'brass');r.disc(cx+1,23,7,8,'bone')
        if not back:r.line([(cx,20),(cx,16)],5);r.line([(cx,20),(cx-3,17)],5)
    else:
        r.poly([(cx-7,17),(cx+4,15),(cx+8,19),(cx+8,27),(cx+4,33),(cx-2,33),(cx-7,28),(cx-9,22)],'fog' if p=='kessel' else 'iron' if p=='eisen' else 'moss' if p=='sq_moor' else 'bone')
        if p in ('faden','maske','sq_waage'):
            r.poly([(cx-9,20),(cx-5,14),(cx+4,14),(cx+9,18),(cx+7,21),(cx+3,18),(cx-3,18),(cx-6,24),(cx-8,31),(cx-12,32)],'soot')
    if back:
        r.poly([(cx-7,17),(cx+5,16),(cx+8,22),(cx+5,31),(cx-3,34),(cx-8,29),(cx-10,23)],'soot' if p in ('faden','maske','sq_waage','sq_uhr','schluessel','echo') else mat)
        r.line([(cx-4,19),(cx-5,27),(cx-2,31)],MAT[mat][2])
    else:
        eye=10 if p in ('laterne','eisen') else 0
        if r.side:
            r.line([(cx,23),(cx+1,23)],eye);r.line([(cx+5,22),(cx+6,22)],eye)
            r.line([(cx+5,25),(cx+7,26),(cx+4,27)],MAT[mat][0])
        else:
            r.line([(cx-4,23),(cx-2,23)],eye);r.line([(cx+3,23),(cx+5,23)],eye)
            r.line([(cx+1,24),(cx+1,27)],8)
        r.line([(cx+1,29),(cx+4,29)],8 if p!='eisen' else 14)
    if p=='sq_waage':
        r.poly([(39,32),(45,35),(56,32),(59,35),(48,40),(39,36)],'fog')
        r.poly([(42,37),(46,39),(43,52),(40,49)],'fog')
    if p=='echo':r.line([(cx-1,28),(cx+4,28)],5)
    if not back:
        r.line([(cx-5,20),(cx-4,18)],10)
        r.line([(cx-6,25),(cx-5,28)],9 if p not in ('kessel','eisen','sq_moor') else MAT[mat][2])
        # Distinct shoulder textile folds, brass edge and copper seam.
        for pts,c in [([(33,37),(36,34)],13), ([(33,39),(36,37)],12), ([(35,41),(37,39)],11),
                      ([(60,35),(62,37)],22), ([(59,37),(61,39)],21), ([(58,39),(60,41)],20)]:
            r.line(pts,c)
        if p=='sq_uhr':
            r.line([(41,24),(41,27)],13)
            r.line([(43,29),(45,30)],8)
        if p=='sq_moor':
            r.line([(42,22),(45,22)],9)
            r.line([(53,29),(56,29)],9)


def arms(r):
    p,row,f=r.path,r.row,r.f
    mat={'kessel':'fog','eisen':'iron','sq_moor':'rust','laterne':'brass','sq_uhr':'brass','echo':'brass','schluessel':'brass'}.get(p,'bone')
    lh=(27,66);rh=(68,65); le=(26,53);re=(69,53)
    if p=='echo':lh=(45,50);rh=(53,49);le=(29,51);re=(67,50)
    if p=='sq_waage':lh=(24,61);rh=(72,61);le=(26,49);re=(70,49)
    if row==1:
        rh=[(68,65),(59,45),(43,31),(43,31),(87,47),(75,58)][f]
        re=[(69,53),(68,39),(55,34),(55,34),(77,41),(71,47)][f]
        if f==4:lh=(41,56);le=(29,51)
    elif row==2:
        rh=[(68,65),(68,47),(76,39),(76,39),(79,45),(70,58)][f]
        re=[(69,53),(66,45),(68,41),(68,41),(71,43),(69,49)][f]
    elif row==3 and f<2:lh=(40,53);rh=(56,53);le=(28,53);re=(68,53)
    elif row==4:lh=(23,61);rh=(64,61);le=(22,51);re=(65,50)
    elif row==5:lh=(31,69);rh=(63,70);le=(29,56);re=(65,56)
    for shoulder,el,hand in [((34,39),le,lh),((62,39),re,rh)]:
        r.tube([shoulder,el,hand],6 if p=='eisen' else 4,mat)
        r.disc(el[0],el[1],3,3,mat)
        r.hand(*hand,angle=1 if hand[0]>48 else -1,mat=mat)
        if p=='schluessel':
            for j in range(3):
                x=hand[0]+j-1;y=hand[1]+4+j%2
                r.line([(x,y),(x,y+3),(x+2,y+3)],7)
    if p=='faden':
        for sh,el,ha in [((36,47),(24,62),(31,77)),((61,47),(74,60),(65,77))]:
            r.tube([sh,el,ha],3,'bone');r.hand(*ha,mat='bone')
            r.line([ha,(ha[0]-5,87),(ha[0]-3,91)],9)
    if p=='sq_waage':
        for x,y in (lh,rh):
            r.tube([(x,y+3),(x,y+7)],1,'gold')
            r.poly([(x-4,y+6),(x+4,y+6),(x+6,y+13),(x-6,y+13)],'gold')
            r.line([(x-3,y+7),(x-4,y+11)],10)
    if p=='kessel':
        for el,ha in [(le,lh),(re,rh)]:r.line([el,ha],22)


def effect(r):
    p,row,f=r.path,r.row,r.f
    if row==1 and f==4:
        r.line([(76,29),(85,33),(91,42),(91,50),(86,57)],0,4,False)
        r.line([(76,28),(85,32),(90,41),(90,49),(85,56)],7,2,False)
        r.line([(78,29),(86,36),(89,43)],10,1,False)
    if row==2 and f in (2,3,4):
        if p=='laterne':
            r.poly([(53,45),(91,27),(93,29),(93,66),(89,67)],'brass',body=False)
            r.poly([(56,45),(91,32),(92,58),(88,57)],'amber',body=False)
            r.poly([(60,45),(91,39),(91,48)],'bone',body=False)
            for x,y in [(78,35),(87,55)]:r.line([(58,46),(x,y)],7,1,False)
        elif p=='faden':
            for j in range(4):
                r.line([(60,43+j*4),(76,31+j*6),(93,35+j*6)],0,3,False)
                r.line([(60,42+j*4),(76,30+j*6),(93,34+j*6)],9 if j%2 else 22,1,False)
        elif p=='maske':
            for j in range(3):
                x=77+j*6;y=30+j*10
                r.poly([(x-5,y-4),(x+4,y-4),(x+5,y+2),(x,y+8),(x-4,y+3)],'bone',body=False)
                r.line([(x-3,y),(x+2,y)],8,1,False)
                r.line([(x,y+4),(x+1,y+4)],0,1,False)
        elif p=='echo':
            for x,rad in [(75,10),(83,15),(91,21)]:
                pts=[(x+math.cos(a)*rad*.3,45+math.sin(a)*rad) for a in [(-1.5+i*.1) for i in range(31)]]
                r.line(pts,0,4,False);r.line([(x-1,y-1) for x,y in pts],7,2,False)
        elif p=='kessel':
            for x,y,w in [(72,39,6),(85,45,7),(91,58,4)]:
                r.poly([(x,y-w),(x+w,y),(x+w-1,y+6),(x,y+9),(x-w,y+5),(x-w,y)],'fog',body=False)
                r.line([(x-2,y),(x-3,y+4)],10,1,False)
        elif p=='eisen':
            r.poly([(68,44),(92,30),(94,34),(80,58),(71,58)],'iron',body=False)
            r.line([(71,45),(91,33)],16,2,False);r.line([(76,47),(86,39)],24,1,False)
        elif p=='schluessel':
            r.tube([(61,45),(89,44)],5,'gold',False)
            r.disc(87,44,6,7,'brass',False);r.disc(88,44,2,3,'amber',False)
            r.poly([(71,46),(77,46),(77,54),(74,54),(74,51),(71,51)],'gold',body=False)
        elif p=='sq_waage':
            for x,y in [(76,38),(87,50)]:
                r.line([(66,43),(x,y)],5,2,False)
                r.poly([(x-4,y),(x+3,y),(x+6,y+10),(x-6,y+10)],'gold',body=False)
        elif p=='sq_moor':
            for j in range(3):r.tube([(58,52),(75,42+j*6),(91,29+j*16)],4,'rust',False)
            for x,y in [(90,29),(91,46),(91,61)]:r.disc(x,y,3,3,'bone',False)
        elif p=='sq_uhr':
            r.gear(79,43,9,'gold',f*.2,False);r.gear(89,56,5,'brass',f*.2,False)
            r.line([(76,46),(90,32)],0,4,False);r.line([(76,45),(90,31)],7,2,False)
    if row==3 and f in (0,1):
        # Closing light grows from the crown and folds along the anatomy.
        for s in (-1,1):
            pts=[(48+s*13,15),(48+s*(23-4*f),32),(48+s*(26-6*f),57),(48+s*12,78)]
            r.line(pts,0,4,False);r.line([(x-1,y-1) for x,y in pts],7,2,False)
            r.line([(x-2,y-1) for x,y in pts],10,1,False)
    if row==3 and f in (4,5):
        pts=[(48+math.cos(k*math.tau/80)*44,48+math.sin(k*math.tau/80)*43) for k in range(81)]
        r.line(pts,0,5,False);r.line([(x-1,y-1) for x,y in pts],24,3,False)
        r.line([(x-2,y-2) for x,y in pts],10,1,False)
        # Ring is an animation effect; it is absent from the idle anatomy.
    if row==0 and f in (2,3):
        for x,y in [(39,17),(57,15),(49,47)]:r.line([(x,y),(x+1,y)],10)


def human(r,kneeling=False):
    # Independently drawn quiet human, never a shrunken mythical creature.
    head_y=61 if kneeling else 45
    if kneeling:
        r.poly([(37,75),(47,73),(61,77),(66,84),(62,91),(49,94),(32,93),(28,88),(32,82)],'soot',body=False)
        r.poly([(34,88),(42,84),(50,88),(49,94),(30,94)],'soot',body=False)
        r.poly([(53,87),(61,83),(70,90),(68,94),(53,94)],'soot',body=False)
    else:
        r.poly([(38,57),(47,54),(56,57),(61,77),(65,90),(57,93),(48,88),(38,94),(30,91),(35,76)],'soot',body=False)
        for x in (40,54):r.poly([(x-3,82),(x+3,82),(x+4,91),(x+7,93),(x-4,94)],'soot',body=False)
    r.poly([(42,head_y),(50,head_y-2),(56,head_y+3),(54,head_y+11),(49,head_y+15),(43,head_y+12),(39,head_y+6)],'bone',body=False)
    r.poly([(39,head_y+5),(41,head_y-1),(49,head_y-3),(56,head_y+1),(57,head_y+5),(53,head_y+4),(50,head_y+1),(45,head_y+2),(43,head_y+8)],'soot',body=False)
    r.line([(49,head_y+6),(51,head_y+6)],0,1,False)
    r.line([(51,head_y+10),(53,head_y+10)],8,1,False)
    for pts in [[(39,head_y+15),(36,head_y+26),(44,head_y+29)],[(57,head_y+15),(61,head_y+25),(52,head_y+29)]]:r.tube(pts,4,'soot',False)
    r.disc(45,head_y+29,3,2,'bone',False);r.disc(51,head_y+29,3,2,'bone',False)
    r.flame(48,head_y+21,5,7,False)
    if not kneeling:
        r.poly([(44,64),(48,61),(52,65),(50,72),(46,72)],'amber',body=False)
        r.line([(39,64),(37,76),(34,87)],3,1,False)
        r.line([(55,62),(57,75),(61,87)],5,1,False)


def draw_frame(p,kind='battle',row=0,frame=0,direction='right'):
    r=Raster(p,kind,row,frame,direction)
    if kind=='battle' and ((row==3 and frame in (2,3)) or (row==5 and frame==5)):
        human(r,kneeling=row==5)
    else:
        crown(r);mantle(r);torso_head(r);arms(r)
        if kind=='battle':effect(r)
        if not r.back and p=='echo':
            r.line([(49,33),(52,33)],24)
        if not r.back and p=='sq_moor':
            # Holy inner sap along living peat ribs, and cool reflected moonlight.
            r.line([(44,49),(45,51),(47,53)],23,2)
            r.line([(45,49),(46,51)],24,2)
            r.line([(46,48),(46,49)],25,1)
            r.line([(51,43),(54,45)],12,2)
            r.line([(51,42),(53,44)],13,1)
    return r.finish()


def render_path(p):
    sheet=Image.new('RGBA',(576,576))
    for row in range(6):
        for f in range(6):sheet.paste(draw_frame(p,'battle',row,f),(f*96,row*96))
    char=Image.new('RGBA',(128,192))
    for row,direction in enumerate(['down','left','right','up']):
        for f in range(4):char.paste(draw_frame(p,'map',0,f,direction),(f*32,row*48))
    # Icon is independently projected at its native resolution, then cropped.
    head=draw_frame(p,'map',0,0,'down')
    icon=Image.new('RGBA',(32,32));icon.paste(head.crop((0,0,32,31)),(0,0))
    idraw=ImageDraw.Draw(icon)
    # Closed lower contour around the chest, not a background panel.
    for x in range(1,31):
        if icon.getpixel((x,29))[3]:idraw.point((x,30),fill=RGB[0])
    for k in range(32):
        icon.putpixel((k,0),(0,0,0,0));icon.putpixel((k,31),(0,0,0,0));icon.putpixel((0,k),(0,0,0,0));icon.putpixel((31,k),(0,0,0,0))
    files=[(f'public/sprites/battle/hg_battle_{p}_s1.png',sheet),(f'public/sprites/characters/hg_form_{p}_s1.png',char),(f'public/sprites/ui/hg_zug_{p}_s1.png',icon)]
    for file,im in files:
        dest=ROOT/file;dest.parent.mkdir(parents=True,exist_ok=True)
        import zlib,struct,binascii
        w,h=im.size;data=im.tobytes()
        raw=b''.join(b'\0'+data[y*w*4:(y+1)*w*4] for y in range(h))
        def chunk(name,data):return struct.pack('>I',len(data))+name+data+struct.pack('>I',binascii.crc32(name+data)&0xffffffff)
        png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
        im.save(dest,optimize=True,compress_level=9)
        if len(png)<dest.stat().st_size:dest.write_bytes(png)
    return files

if __name__=='__main__':
    for p in (sys.argv[1:] or [Path(__file__).resolve().parent.name.removeprefix('el-gestalt1-')]):
        files=render_path(p)
        print(p,[(name,im.size,len({x for x in im.getdata() if x[3]})) for name,im in files])
