# OUT=<work folder>/out python fist.py : the closed hand. Finds the poses fist and point, and the shapes that press the flesh together (fist.npz: fist = middle, ring, pinky and palm; fist_index; point = the skin at the base of a straight index finger beside bent ones).
from griplib import *
import sys
from PIL import Image
REST=[-20,-25,-30,0,0];CURL=[]
for s,b in zip((9,3,-3,-9),(100,109,110,110)):CURL+=[88,b,58 if s==9 else 70,s]
ramp=lambda a,b:(lambda x:float(np.clip((x-a)/(b-a),0,1)))
KEYS={'fist_thumb':{'thumb_03':[25,50],'middle_01':[60,88]},'fist':{'middle_02':[82,100],'middle_01':[60,88]},'fist_index':{'index_02':[82,98],'index_01':[60,88]},'point':{'middle_01':[35,90],'index_01':[50,10]},
    # the muscle between thumb and index finger (web.py): on when the thumb presses on the closed hand; web_grip: a thumb that lies stretched beside bent fingers (knife, pan, cup). Both 0 when the thumb is away from the hand or the fingers are open
    'web':{'thumb_03':[30,45],'middle_01':[57,75]},'web_grip':{'thumb_01':[30,20],'index_01':[45,60],'thumb_03':[45,30]}}
on=lambda k:(lambda B:float(np.prod([ramp(*v)(B[BI[n]]) for n,v in KEYS[k].items()])))
def lie(a,b,z,x_,w=(300,250)):                                # the thumb lies on the fingers a (its middle) and b (its tip)
    def f(p,n):
        q=lambda k,m:np.sort(np.abs(sd(p[SEG['thumb',k]],p[SEG[m,1]],n[SEG[m,1]])))[:6].mean()*1000
        t=p[SEG['thumb',2]].mean(0)-p[SEG[b,1]].mean(0);g=0 if not a else np.sort(np.abs(sd(p[SEG['thumb',1]],p[SEG[a,2]],n[SEG[a,2]])))[:6].mean()*1000;return 2*q(2,b)**2+(2*q(1,a)**2+1.5*g**2 if a else 0)+((t[2]-z)*w[0])**2+((t[0]-x_)*w[1])**2
    return f
def calmfolds(P,where,lim=45,rounds=6):                          # skin with a fold sharper than lim degrees is smoothed, softly led into the skin around it
    for _ in range(rounds):
        f,pr=folds(P);v=np.unique(T[np.unique(pr[f>lim])]);m=np.zeros(nh);m[v]=1;m*=where>.05;m=m[first][wk]
        if not m.any():break
        m=np.clip(smooth(m[:,None],None,8)[:,0]*4,0,1)*np.clip(where,0,1);Q=smooth(P,m,20,.5);P=P+smooth(Q-P,None,2)
    return P
if __name__=='__main__':
    g=np.array(Image.open(HERE+'/../../../master/textures/hands_orm.png'))[...,1];uv=np.load(OUT+'/hands.npz')['UV'][:nh];uv=(uv-[2.0695,.0745])/.895;H_,W_=g.shape;v=g[(uv[:,1]*H_).astype(int).clip(0,H_-1),(uv[:,0]*W_).astype(int).clip(0,W_-1)]
    nail=np.clip(smooth((v<120).astype(float)[first][wk][:,None],None,40)[:,0]*6,0,1);print('points of nails',(v<120).sum())       # nails stay stiff
    old=json.load(open(HERE+'/fist.json')) if 'solve' not in sys.argv else None      # the poses are found once; "solve" looks for them again
    if old:x=np.array(old['fist'])
    else:x,_,_=solve(np.array(CURL+REST,float),touch=[('index','middle'),('middle','ring'),('ring','pinky')]+[(a,'palm') for a in FN],lock=range(16,21),prior=.06,hard=2.5,n=30,same=.05)
    # the knuckles stay as the bend of the joint makes them, round with a soft dip between two: skin nearer than 14 mm to their row, on the back, is not pressed
    kn=np.array([CJ[BI[n+'_01']] for n in FN]);along=np.min([np.linalg.norm(P0-c-np.outer(np.clip((P0-c)@(e-c)/((e-c)@(e-c)),0,1),e-c),axis=1) for c,e in zip(kn[:-1],kn[1:])],0)
    P,A=pose(x,mats=True);top=sm(-.006,.004,P0[:,1]-np.interp(P0[:,2],np.sort(kn[:,2]),kn[np.argsort(kn[:,2]),1]))*(1-sm(.008,.015,P0[:,2]-kn[0,2]));far=1-top*(1-sm(.012,.023,along));far=smooth(far[:,None],None,8)[:,0]
    part=(1-sm(.02,.3,Wd['thumb']))*(1-sm(-.735,-.715,P0[:,0]))*far;part=smooth(part[:,None],None,10)[:,0]*(1-nail);Q=swell(P,part,.006);d=toshape(Q,x);d=smooth(d,None,4)*(1-nail)[:,None]+d*nail[:,None];d[np.abs(d).max(1)<3e-5]=0;wi=smooth(Wd['index'][:,None],None,4)
    EXTRA['fist']=[d*(1-wi),on('fist')];EXTRA['fist_index']=[d*wi,on('fist_index')];print('strengths in the fist',{k:EXTRA[k][1](np.array([0]+[bend(i,rots(x)[i]) for i in range(1,16)])) for k in EXTRA})
    if not old:x,c=thumb(x,lie('index','middle',.004,.001),seed=3,n=500);print('thumb',x[16:].round(0),c)
    R={'fist':x}
    # the thumb pressed on the fingers, and the skin at its base laid soft: a shape of its own, on only where the thumb is really bent over them (never in thumbs up)
    P,A=pose(x,mats=True);th=np.linalg.norm(P0-CJ[13],axis=1);part=far*(1-sm(-.745,-.725,P0[:,0]))*np.where(Wd['thumb']>.985,.3,1);part=smooth(part[:,None],None,8)[:,0]*(1-nail);webc=(CJ[14]+CJ[1])/2;most=.0045+.0045*(1-sm(.016,.030,np.linalg.norm(P0-webc,axis=1)));Q=swell(P,part,most,it=16,far=.02,other=2);Q=P+smooth(Q-P,None,3)
    Q=calmfolds(Q,(Wd['thumb']>.02)*(1-sm(.024,.036,np.minimum(np.linalg.norm(P0-CJ[14],axis=1),th))),60)
    d=toshape(Q,x)*(1-nail)[:,None];d[np.abs(d).max(1)<3e-5]=0;wx=wi[:,0]*sm(.018,.030,(P0-CJ[1])@unit(JR['index'][1]-JR['index'][0]));EXTRA['fist_index'][0]=EXTRA['fist_index'][0]+d*wx[:,None];EXTRA['fist_thumb']=[d*(1-wx[:,None]),on('fist_thumb')]
    if old:y=np.array(old['point'])
    else:y=x.copy();y[:4]=[2,8,5,-2];y[16:]+=[0,0,0,2,-6];y,_,c=solve(y,touch=[(('thumb',2),('middle',1)),(('thumb',1),('middle',1))],lock=range(16),prior=.25,hard=2.5,n=25);print('point, thumb',y[16:].round(0),c)
    P,A=pose(y,mats=True)
    f,pr=folds(P);c0=CJ[BI['index_01']];bad=(f>60);tri=np.unique(pr[bad]);v=np.unique(T[tri]);v=v[np.linalg.norm(P0[v]-c0,axis=1)<.03];print('pointing: folds over 60 near the base of the index',len(v),'worst',f[bad].max())
    # the skin there is laid as smooth as the skin around it allows
    m=np.zeros(nh);m[v]=1;m=m[first][wk];m=np.clip(smooth(m[:,None],None,10)[:,0]*4,0,1);m[Wd['thumb']>.6]=0;m*=(1-sm(.022,.034,np.linalg.norm(P0-c0,axis=1)));Q=smooth(P,m,60,.5);Q=P+smooth(Q-P,None,3);d=toshape(Q,y);d[np.abs(d).max(1)<3e-5]=0;EXTRA['point']=[d,on('point')];R['point']=y;print('point shape most mm',np.linalg.norm(d,axis=1).max()*1000)
    J=json.load(open(HERE+'/poses.json'))
    for k,v in R.items():J[k]={'turn':mats(v)}
    J['thumbs_up']['turn'][:12]=mats(R['fist'])[:12];json.dump(J,open(HERE+'/poses.json','w'))
    np.savez_compressed(HERE+'/fist.npz',**{k:v[0].astype('f4') for k,v in EXTRA.items()});json.dump({k:v.round(3).tolist() for k,v in R.items()},open(HERE+'/fist.json','w'))
    for k,v in R.items():
        P=pose(v);f,_=folds(P);h=holes(P,tilt=(-30,-15,0,15,30));print(k,'see through, square mm',round(max(h.values()),2),max(h,key=h.get),'folds over 90:',(f>90).sum(),'inside, mm',{a:round(float(b),1) for a,b in through(P).items() if b<-.3})
        if os.path.isdir('hd/x'):dump(f'hd/x/{k}.json',P)
