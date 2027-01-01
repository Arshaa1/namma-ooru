# python strands.py <work>/out : draws the strand picture of the hair (own work, every strand is computed). hair_fine.png 2048x1024, hair_light.png 1024x512
# across = across a card, down = along the strand (top: root, bottom: tip). Columns (as parts of the width) are in STRIPS; shape.py uses the same list.
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter
W,H,SS=2048,1024,4
STRIPS={'full':(0,.25),'a':(.25,.375),'b':(.375,.5),'c':(.5,.625),'thin':(.625,.6875),'thin2':(.6875,.75),'baby':(.75,.8125),'baby2':(.8125,.875),'few':(.875,.90625),'few2':(.90625,.9375),'tip':(.9375,1.)}
def draw(out):
    R=np.random.default_rng(7);w=W*SS;col=np.zeros((H,w,3),'f4');al=np.zeros((H,w),'f4');v=(np.arange(H)+.5)/H
    def strand(a,b,x0,wid,tone,warm,start,end,wave=(0,0,0),fan=0,root=.05,tip=.25,wrap=False,op=1.):
        lo,hi=a*w,b*w;n=hi-lo;q=np.clip((v-start)/max(end-start,1e-3),0,1);x=x0+wave[0]*np.sin(wave[1]*v*6.283+wave[2])+fan*(q**1.6)
        k=np.clip((v-start)/root,0,1)*np.clip((end-v)/tip,0,1)**.7;r=wid*SS*(.35+.65*k);cov=k**.8*op
        c=x*n;m=int(np.ceil(wid*SS))+2;i0=np.floor(c).astype(int)
        for d in range(-m,m+1):
            i=i0+d;dist=np.abs(i+.5-c);g=np.clip(r/2+.5-dist,0,1)*np.minimum(1,r)*cov
            if wrap:i=i%int(n)
            ok=(g>0)&(i>=0)&(i<n);y=np.nonzero(ok)[0];xx=(lo+i[ok]).astype(int);g=g[ok][:,None]
            sh=1-.28*(dist[ok]/(r[ok]/2+.5))**2                    # round: darker towards its two sides
            ct=(tone*sh*(.72+.28*np.clip(v[y]*6,0,1)))[:,None]*np.array([1+.07*warm,1,1-.07*warm])
            col[y,xx]=col[y,xx]*(1-g)+ct*g;al[y,xx]=al[y,xx]*(1-g[:,0])+g[:,0]
    def many(name,n,wid,cover=None,**o):
        a,b=STRIPS[name];edge=o.pop('edge',.1);sk=o.pop('skew',1);st,en,wv,fan=o.pop('start',(0,0)),o.pop('end',(1,1)),o.pop('wave',.02),o.pop('fan',0)
        for k in range(n):
            f=k/n;tone=(.16+.5*f)*(.6+.8*R.random())               # the later ones lie on top and are lighter: depth
            if R.random()<.04:tone*=1.35
            x=R.random() if o.get('wrap') else edge+(1-2*edge)*np.clip(.5+(R.random()-.5)*(.55+.45*R.random()) *1.,0,1)
            strand(a,b,x,wid*(.7+.7*R.random()),tone,R.normal(),st[0]+(st[1]-st[0])*R.random()**sk,R.uniform(*en),(wv*R.random(),R.uniform(.3,1.3),R.random()*6.3),fan*(R.normal()),**o)
    many('full',1700,3.0,wrap=True,start=(0,.15),skew=.5,end=(1.3,1.5),wave=.012,root=.13)
    for s,n in(('a',210),('b',160),('c',115)):many(s,n,2.6,start=(-.02,.16),end=(.8,1.02),wave=.05,edge=.05,root=.2,tip=.35)
    for s,n in(('thin',26),('thin2',17)):many(s,n,2.2,start=(0,.25),end=(.6,1.),wave=.1,edge=.08,root=.12,tip=.5)
    for s,n in(('baby',17),('baby2',11)):many(s,n,1.35,start=(0,.35),end=(.5,1.),wave=.14,edge=.15,root=.2,tip=.9,fan=.04,op=.6)
    for s,n in(('few',4),('few2',2)):many(s,n,1.3,start=(0,.1),end=(.7,1.),wave=.16,edge=.25,root=.15,tip=.85,op=.65)
    a,b=STRIPS['tip']                                              # a lock that runs out in a point
    for k in range(120):
        f=k/120;x=.5+(R.random()-.5)*.8;strand(a,b,x,2.4*(.7+.6*R.random()),(.16+.5*f)*(.6+.8*R.random()),R.normal(),R.uniform(-.02,.1),R.uniform(.5,1),(.05*R.random(),R.uniform(.3,1.2),R.random()*6.3),(.5-x)*.75+R.normal()*.03,root=.08,tip=.5)
    al2=al.reshape(H,W,SS).mean(2);c=(col*al[...,None]).reshape(H,W,SS,3).mean(2)/np.maximum(al2,1e-4)[...,None]
    g=np.dstack([gaussian_filter(c[...,i]*al2,(3,3)) for i in range(3)])/np.maximum(gaussian_filter(al2,(3,3)),1e-3)[...,None];far=np.array([.3,.3,.3]);m=np.clip(al2*6,0,1)[...,None];bg=np.where(gaussian_filter(al2,(3,3))[...,None]>.01,g,far);c=c*m+bg*(1-m)   # no light edge where nothing is drawn
    im=Image.fromarray((np.dstack([np.clip(c,0,1),np.clip(al2,0,1)])*255+.5).astype('u1'),'RGBA');im.save(out+'/hair_fine.png')
    l=np.asarray(im).astype('f4')/255;l=l.reshape(H//2,2,W//2,2,4).mean((1,3));l[...,3]=np.clip(l[...,3]*1.15,0,1);Image.fromarray((l*255+.5).astype('u1'),'RGBA').save(out+'/hair_light.png');return al2
if __name__=='__main__':
    a=draw(sys.argv[1]);print({k:round(float(a[:,int(x*W):int(y*W)].mean()),2) for k,(x,y) in STRIPS.items()})
