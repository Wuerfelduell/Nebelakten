from PIL import Image, ImageFilter
bg=Image.open('docs/steam/capsule/quelle_ohne_schrift.png').convert('RGBA')
logo=Image.open('public/sprites/ui/titel/logo.png').convert('RGBA')
logo=logo.crop(logo.getbbox())
W,H=bg.size
def make(name,size,crop,scale,pos):
    b=bg.crop(crop).resize(size,Image.LANCZOS)
    lw,lh=round(logo.width*scale),round(logo.height*scale)
    L=logo.resize((lw,lh),Image.NEAREST)
    x,y=pos
    if x=='c': x=(size[0]-lw)//2
    # soft dark halo for readability
    a=L.split()[3]
    pad=int(lh*0.8)
    halo=Image.new('L',(lw+2*pad,lh+2*pad),0); halo.paste(a,(pad,pad))
    halo=halo.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(pad/2.2))
    halo=halo.point(lambda v:int(v*0.8))
    dark=Image.new('RGBA',halo.size,(5,8,18,255)); dark.putalpha(halo)
    b.alpha_composite(dark,(x-pad,y-pad))
    b.alpha_composite(L,(x,y))
    b.convert('RGB').save(f'docs/steam/capsule/{name}.png')
make('header_920x430',(920,430),(0,0,W,H),2,(40,40))
# main 1232x706 (ratio 1.745) -> crop width 1495
cw=round(H*1232/706); make('main_1232x706',(1232,706),(40,0,40+cw,H),3,(50,50))
# small 462x174 -> crop height
make('small_462x174',(462,174),(0,110,1500,110+round(1500*174/462)),1.5,(14,16))
# vertical 748x896 -> crop width
cw=round(H*748/896); cx=1150; make('vertical_748x896',(748,896),(cx-cw//2,0,cx-cw//2+cw,H),3,('c',60))
