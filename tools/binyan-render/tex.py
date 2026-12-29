import numpy as np
from PIL import Image,ImageFilter
from geo import *
K=3;w,h=W*K,H*K;rng=np.random.default_rng(7)
def noise(sx,sy):
    a=rng.random((max(2,int(h/sy/K)),max(2,int(w/sx/K))))
    return np.asarray(Image.fromarray((a*255).astype('uint8')).resize((w,h),Image.BICUBIC)).astype('f')/255-.5
def make(ch,lmin,lmax,base,var,rough):
    col=np.zeros((h,w,3),'f');hgt=np.ones((h,w),'f');y=BASE*K%round(ch*K)-round(ch*K);c=round(ch*K)
    n1,n2,n3=noise(60,40),noise(7,5),noise(2.2,1.6)
    relief=(noise(9,5)*1.3+noise(4,2.5)*.9+noise(1.6,1.2)*.5) if rough else (n3*.10)
    while y<h:
        x=-int(rng.integers(0,lmax*K))
        while x<w:
            l=int(rng.integers(lmin*K,lmax*K));a,b=max(x,0),min(x+l,w);t,u=max(y,0),min(y+c,h)
            if b>a and u>t:
                v=rng.normal(0,1);tint=rng.normal(0,1)
                col[t:u,a:b]=np.array(base)+v*var+tint*np.array([1.5,0,-3.])
                if rough: hgt[t:u,a:b]=.75+relief[t:u,a:b]*.75
                else: hgt[t:u,a:b]=.8+relief[t:u,a:b]+v*.03
                j=2 if rough else 1
                for s in ((slice(t,min(t+j,h)),slice(a,b)),(slice(t,u),slice(a,min(a+j,w)))):
                    hgt[s]=0;col[s]=np.array(base)*(.80 if rough else .84)
            x+=l
        y+=c
    col+=(n1*9+n2*(10 if rough else 5)+n3*(8 if rough else 4))[...,None]
    im=lambda a:Image.fromarray(np.clip(a,0,255).astype('uint8'))
    return im(col),im(hgt*220).filter(ImageFilter.GaussianBlur(.9))
for n,a in dict(smooth=(17,30,52,(226,219,203),3.2,0),rough=(15.5,34,66,(224,210,178),4.5,1)).items():
    c,g=make(*a);c.save(f't_{n}.png');g.save(f't_{n}_h.png')
