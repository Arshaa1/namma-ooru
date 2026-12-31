# OUT=<work folder>/out python fist.py : the closed hand. Finds the poses fist and point, and the shapes that press the flesh together (fist.npz: fist = middle, ring, pinky and palm; fist_index; point = the skin at the base of a straight index finger beside bent ones).
from griplib import *
from PIL import Image
REST=[-20,-25,-30,0,0];CURL=[]
for s,b in zip((9,3,-3,-9),(100,109,110,110)):CURL+=[88,b,58 if s==9 else 70,s]
ramp=lambda a,b:(lambda x:float(np.clip((x-a)/(b-a),0,1)))
KEYS={'fist':{'middle_02':[82,100],'middle_01':[60,88]},'fist_index':{'index_02':[82,98],'index_01':[60,88]},'point':{'middle_01':[35,90],'index_01':[50,10]}}
on=lambda k:(lambda B:float(np.prod([ramp(*v)(B[BI[n]]) for n,v in KEYS[k].items()])))
def lie(a,b,z,x_,w=(300,250)):                                # the thumb lies on the fingers a (its middle) and b (its tip)
    def f(p,n):
        q=lambda k,m:np.sort(np.abs(sd(p[SEG['thumb',k]],p[SEG[m,1]],n[SEG[m,1]])))[:6].mean()*1000
        t=p[SEG['thumb',2]].mean(0)-p[SEG[b,1]].mean(0);g=0 if not a else np.sort(np.abs(sd(p[SEG['thumb',1]],p[SEG[a,2]],n[SEG[a,2]])))[:6].mean()*1000;return 2*q(2,b)**2+(2*q(1,a)**2+1.5*g**2 if a else 0)+((t[2]-z)*w[0])**2+((t[0]-x_)*w[1])**2
    return f
if __name__=='__main__':
    g=np.array(Image.open(HERE+'/../../../master/textures/hands_orm.png'))[...,1];uv=np.load(OUT+'/hands.npz')['UV'][:nh];uv=(uv-[2.0695,.0745])/.895;H_,W_=g.shape;v=g[(uv[:,1]*H_).astype(int).clip(0,H_-1),(uv[:,0]*W_).astype(int).clip(0,W_-1)]
    nail=np.clip(smooth((v<120).astype(float)[first][wk][:,None],None,40)[:,0]*6,0,1);print('points of nails',(v<120).sum())       # nails stay stiff
    sh={}
    x,_,_=solve(np.array(CURL+REST,float),touch=[('index','middle'),('middle','ring'),('ring','pinky')]+[(a,'palm') for a in FN],lock=range(16,21),prior=.06,hard=2.5,n=30,same=.05);print('fingers',x[:16].round(0))
    P,A=pose(x,mats=True);part=(1-sm(.02,.3,Wd['thumb']))*(1-sm(-.735,-.715,P0[:,0]));part=smooth(part[:,None],None,10)[:,0]*(1-nail);Q=swell(P,part,.006);d=toshape(Q,x);d[np.abs(d).max(1)<3e-5]=0;wi=smooth(Wd['index'][:,None],None,4)
    EXTRA['fist']=[d*(1-wi),on('fist')];EXTRA['fist_index']=[d*wi,on('fist_index')];print('strengths in the fist',{k:EXTRA[k][1](np.array([0]+[bend(i,rots(x)[i]) for i in range(1,16)])) for k in EXTRA})
    x,c=thumb(x,lie('index','middle',.004,.001),seed=3,n=500);print('thumb',x[16:].round(0),c);R={'fist':x}
    P,A=pose(x,mats=True);part=1-sm(-.745,-.725,P0[:,0]);part=smooth(part[:,None],None,10)[:,0];part*=np.where(Wd['thumb']>.985,.3,1);part=smooth(part[:,None],None,6)[:,0]*(1-nail);d=toshape(swell(P,part,.0045,other=2),x);d[np.abs(d).max(1)<3e-5]=0;EXTRA['fist'][0]=EXTRA['fist'][0]+d*(1-wi);EXTRA['fist_index'][0]=EXTRA['fist_index'][0]+d*wi   # once more with the thumb in its place
    y=x.copy();y[:4]=[2,8,5,-2];y[16:]+=[0,0,0,2,-6];y,_,c=solve(y,touch=[(('thumb',2),('middle',1)),(('thumb',1),('middle',1))],lock=range(16),prior=.25,hard=2.5,n=25);print('point, thumb',y[16:].round(0),c)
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
