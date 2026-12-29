import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from geo import *
OX,OY=78,302;rng=np.random.default_rng(3)
src=Image.open('../../assets/images/building.webp').convert('RGB');sw,sh=src.size
A=lambda i:np.asarray(i).astype('f')
# --- תיקון הקרקע בתמונה המקורית: במקום הרמפה הישנה - גדר ישרה וריצוף
g=src.copy();P=src.crop((502,603,662,697))
def panel(x0,w,srcw,dy):
    q=P.crop((0,0,srcw,94)).resize((w,94),3);g.paste(q,(x0,603+dy))
panel(340,166,160,-1);panel(261,79,79,-2)
pw,ph=175,82;n=lambda s:A(Image.fromarray((rng.random((max(2,ph//s[1]),max(2,pw//s[0])))*255).astype('uint8')).resize((pw,ph),3))/255-.5
base=A(src.crop((192,664,250,682))).reshape(-1,3);base=np.median(base,0)
pv=np.ones((ph,pw,3),'f')*base+((n((5,2))*11+n((2,1))*10+n((40,12))*9)[...,None])
pv*=np.linspace(1.10,1.0,ph)[:,None,None];pv[:4]*=np.linspace(.8,1,4)[:,None,None]
pi=Image.fromarray(np.clip(pv,0,255).astype('uint8'));d=ImageDraw.Draw(pi,'RGBA')
for r in range(4):
    for k in range(-1,7):
        cx=k*34+(r%2)*17;cy=22+r*20
        for e in (0,5,10): d.arc((cx-16+e,cy-8+e//2,cx+16-e,cy+8-e//2),180,360,fill=(95,82,66,34))
m=Image.new('L',src.size,0);ImageDraw.Draw(m).polygon([(85,604),(258,604),(256,683),(85,682)],fill=255)
l=Image.new('RGB',src.size);l.paste(pi,(84,603));m=m.filter(ImageFilter.GaussianBlur(.5));g.paste(l,(0,0),m)
# פיר השער
fs=A(P.crop((0,0,60,46)));dark=np.clip((150-fs.mean(2))/85,0,1)
leaf=Image.fromarray((dark*255).astype('uint8')).resize((30,97),3);g.paste(Image.new('RGB',leaf.size,(46,46,48)),(228,585),leaf) if False else None
# --- בד: שמיים + צילום
C=Image.new('RGB',(W,H))
C.paste(g.crop((0,0,OX,sh)).transpose(Image.FLIP_LEFT_RIGHT),(0,OY));C.paste(g,(OX,OY))
s2=src.crop((6,0,540,168)).resize((W,405),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
gr=Image.new('L',(1,405));[gr.putpixel((0,y),255 if y<304 else int(255*(404-y)/100)) for y in range(405)]
C.paste(s2,(0,0),gr.resize((W,405)))
keep=C.copy()
# --- החזית: התאמת צבע לאבן המקורית
f=Image.open('facade.png');fa=A(f.convert('RGB'));al=f.split()[3]
ref_s=A(src.crop((440,295,474,300+200))).reshape(-1,3).mean(0);ref_s=A(src.crop((960,330,1000,520))).reshape(-1,3).mean(0);ref_r=A(src.crop((570,430,845,590))).reshape(-1,3).mean(0)
cs=fa[320:560,372:395].reshape(-1,3).mean(0);cr=fa[700:890,650:910].reshape(-1,3).mean(0);print(ref_s,cs,ref_r,cr)
gn=np.ones_like(fa)*(ref_s/cs);gn[:,CX0:CX1]=ref_r/cr
fa=np.clip(fa*gn,0,255)
# השתקפות עדינה בזכוכית וצל מגע בבסיס
yy,xx=np.mgrid[0:H,0:W];lum=fa.mean(2);gl=np.clip((62-lum)/25,0,1)*(yy>262)
refl=(np.sin((xx+yy*.55)/46)*.5+.5)*14+np.clip((640-yy)/400,0,1)*20
fa+=(gl*refl)[...,None]*np.array([1.05,1.0,.92])
gy=fa.mean(2,keepdims=True);fa+=(gy*np.array([.97,1.0,1.08])-fa)*(gl*.6)[...,None]
fa*=(1-.16*np.clip((yy-(BASE-26))/26,0,1))[...,None]
C.paste(Image.fromarray(np.clip(fa,0,255).astype('uint8')),(0,0),al)
# --- כיתוב ומנורה מהמקור
def lift(box,to,hi,lo,colr):
    v=A(src.crop(box)).mean(2);a=np.clip((hi-v)/(hi-lo),0,1);im=Image.new('RGB',(box[2]-box[0],box[3]-box[1]),colr);return im,Image.fromarray((a*255).astype('uint8'))
im,a=lift((622,352,774,404),0,140,95,(64,63,62));C.paste(im,(622+82,352+OY),a)
im,a=lift((632,80,764,152),0,205,85,(66,68,72));C.paste(im,(632+82,80+131-152),a)
# --- גדר קדמית משמאל, שער ואנשים
k=A(keep);kd=np.clip((105-k.mean(2))/40,0,1);kd[~(((yy>=OY+598)&(yy<=OY+612)&(xx<=OX+80))|((yy>=OY+603)&(yy<=OY+616)&(xx>=OX+261)&(xx<=OX+1160)))]=0
C.paste(keep,(0,0),Image.fromarray((kd*255).astype('uint8')))
gx=OX+228
C.paste(Image.new('RGB',leaf.size,(44,44,46)),(gx,OY+586),leaf)
dr=ImageDraw.Draw(C)
for x in(OX+86,OX+257):dr.rectangle((x,OY+580,x+3,OY+684),fill=(44,44,46));dr.ellipse((x-1,OY+576,x+4,OY+581),fill=(44,44,46))
def mask(size4,parts,polys,off,b):
    m=Image.new('L',size4,0)
    for fn,p in parts:
        r=Image.open(fn).split()[3].point(lambda v:0 if v<90 else min(255,int((v-90)*1.6)));q=Image.new('L',size4,0);q.paste(r,p);m=Image.fromarray(np.maximum(np.asarray(m),np.asarray(q)))
    d=ImageDraw.Draw(m)
    for p in polys:d.polygon(p,fill=255)
    m=m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.6));w,h=size4;m=m.resize((w//4,h//4),Image.BOX)
    F=Image.new('L',(W,H),0);F.paste(m,(off[0]+OX,off[1]+OY));return F
org=Image.new('RGB',(W,H));org.paste(src,(OX,OY))
boy=[(622,298),(665,298),(695,320),(712,398),(720,484),(702,484),(690,440),(596,440),(597,410),(545,440),(522,440),(522,422),(560,402),(605,330)]
M=mask((1400,840),[('cut_a.png',(240,20)),('c_isn_boy.png',(448,200))],[boy,[(700,482),(724,482),(716,548),(703,542)]],(0,530),0);C.paste(org,(0,0),M)
sub=lambda p:[(x,y-850) for x,y in p]
m2=[(420,1003),(455,990),(485,1008),(494,1080),(489,1150),(476,1172),(478,1212),(396,1212),(402,1120),(370,1118),(330,1118),(328,1098),(350,1094),(370,1106),(398,1100),(402,1040)]
m1=[(238,1012),(262,1012),(283,1040),(300,1085),(300,1212),(218,1212),(225,1190),(280,1150)]
M=mask((880,640),[('c_u2n_m1.png',(160,40)),('c_isn_m1.png',(160,40)),('c_isn_m2.png',(304,32))],[sub(m2),sub(m1)],(860,520),0)
mm=np.asarray(M).copy();mm[OY+607:]=0;C.paste(org,(0,0),Image.fromarray(mm))
st=C.crop((70,240,85,588));C.paste(st.filter(ImageFilter.GaussianBlur(4)).crop((3,0,15,348)),(73,240));C.save('mock2.png');C.save('../../assets/images/building-plan.webp',quality=90,method=6)
z=Image.new('RGB',(1500,1240));z.paste(C.crop((40,730,540,1010)).resize((1500,840),3),(0,0));z.paste(C.crop((850,810,1303,930)).resize((1500,397),3),(0,843));z.save('z.png')
