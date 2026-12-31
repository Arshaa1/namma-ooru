from solve import *
from multiprocessing import Pool
OUT=[-20,-25,-30,0,0];st=[1]*16+[9]*5;FT=('middle','ring','pinky')
def rbox(c,half,r,M):                                            # rounded box: middle, half sides, rounding, turned by M (columns = its axes)
    c,h=np.array(c,float),np.array(half)-r
    def f(p):q=np.abs((p-c)@M)-h;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
    return f
ball=lambda c,r:(lambda p:np.linalg.norm(p-np.array(c),axis=1)-r)
fist0=json.load(open('p_fist_2.json'))
def polish(x,spec,obj=None,**k):return solve(x,spec,obj,**k)[0]
PB=dict(palm=FN,touch=[('index','middle'),('middle','ring'),('ring','pinky'),('thumb','index'),('thumb','middle')])
def aim_thumb(d):                                                # turn of the whole thumb so that its first bone points along d
    a=unit(JR['thumb'][1]-JR['thumb'][0]);b=unit(np.array(d,float));c=np.cross(a,b);s=np.linalg.norm(c);return np.degrees(c/s*np.arctan2(s,a@b)).tolist()
def objs():
    ry=lambda a:rv([0,1,0],a);B=([-.7905,1.3205,-.1035],.0335)
    ph=dict(c=[-.7940,1.3400,-.097],h=[.0355,.0040,.0735],r=.0035,M=ry(-26))
    g=ry(-14);gr=dict(c=[-.7740,1.3375,-.113],h=[.0240,.0125,.043],r=.0125,M=g);sl=dict(c=[-.846,1.3375,-.0470],h=[.088,.0115,.0155],r=.004,M=np.eye(3))
    return B,ph,gr,sl
def job(k):
    B,ph,gr,sl=objs()
    if k[:4]=='fist':
        y=np.array(fist0);a=(84,108,66);ix={'fist1':(82,100,63),'fist2':(78,98,60),'fist3':(82,94,66)}.get(k,(80,102,70));y[:16]=[*ix,8,a[0],a[1],a[2],5,a[0]+2,a[1],a[2],1,a[0]+6,a[1]-2,a[2]-4,-9]
        x,_=solve(np.r_[y[:16],OUT],{'palm':FN,'hard':5,'touch':PB['touch'][:3],'stiff':[4,4,2,1]*4+[9]*5},n=30,lock=range(16,21),prior=.12)
        o=[(('thumb',2),('middle',1),[.001,-.0155,.004]),(('thumb',1),('index',1),[.006,-.0150,.012])]
        x,_=thumbsearch(x,{'near':o},seed=3);x=polish(x,{**PB,'hard':5,'near':o,'stiff':[4,4,2,1]*4+[1]*5},n=25);return k,x,report(x),None
    if k=='point':
        x=np.array(fist0);x[:4]=[4,8,5,2];x,_=solve(np.r_[x[:16],OUT],{'palm':FT,'touch':[('middle','ring'),('ring','pinky')],'stiff':[9]*4+[1]*12+[9]*5},n=30,lock=range(16,21));o=[(('thumb',2),('middle',1),[.001,-.0155,.004]),(('thumb',1),('middle',1),[.016,-.013,.026])]
        x,_=thumbsearch(x,{'near':o},seed=3);x=polish(x,{'near':o,'palm':FT,'touch':[('middle','ring'),('ring','pinky'),('thumb','middle')]},n=25,lock=range(4));return k,x,report(x),None
    if k=='thumbs_up':
        x=np.r_[np.array(fist0)[:16],aim_thumb([-.50,-.12,.86]),-10,-15];x=polish(x,{'palm':FN,'touch':PB['touch'][:3],'stiff':[1]*16+[6]*5},n=30);return k,x,report(x),None
    if k=='relaxed':
        x=np.array([20,27,14,3, 25,34,17,1, 29,38,19,-2, 31,36,18,-6]+[12,4,14,14,20.]);x=polish(x,{'stiff':[3]*21},n=15);return k,x,report(x),None
    if k=='ball':
        o=ball(*B);x0=np.array([30,38,22,-7, 32,40,22,-2, 32,40,22,4, 32,40,22,10]+[30,5,12,15,25.]);x,_=solve(x0,{'grip':[(a,j) for a in FN for j in(1,2)]+[('thumb',2)],'palmgrip':1,'stiff':[.5]*21},o,n=45,prior=.1);return k,x,report(x,o),('ball',B)
    if k=='phone':
        o=rbox(ph['c'],ph['h'],ph['r'],ph['M']);x0=np.array([22,60,35,0, 25,66,35,0, 28,66,35,0, 30,62,35,0]+[10,-5,15,15,25.]);x,_=solve(x0,{'grip':[(a,2) for a in FN]+[('thumb',2)],'stiff':[1.5]*16+[.5]*5},o,n=45,prior=.1,mob=(c0:=np.array(ph['c'])));ph=moved(ph,_,c0);o=rbox(ph['c'],ph['h'],ph['r'],np.array(ph['M']));return k,x,report(x,o),('phone',ph)
    if k=='pistol':
        a,b=rbox(gr['c'],gr['h'],gr['r'],gr['M']),rbox(sl['c'],sl['h'],sl['r'],sl['M']);o=lambda p:np.minimum(a(p),b(p));x0=np.array([16,12,8,-4, 48,88,45,2, 50,88,45,0, 52,84,45,-4]+[20,5,12,10,15.]);x,_=solve(x0,{'grip':[(a_,j) for a_ in FT for j in(1,2)]+[('thumb',2)],'touch':[('middle','ring'),('ring','pinky')],'palmgrip':1,'stiff':[2]*4+[.5]*17},o,n=45,prior=.1,mob=(c0:=np.array(gr['c'])));gr,sl=moved(gr,_,c0),moved(sl,_,c0);a,b=[rbox(q['c'],q['h'],q['r'],np.array(q['M'])) for q in(gr,sl)];o=lambda p:np.minimum(a(p),b(p));return k,x,report(x,o),('pistol',(gr,sl))
ALLK=['fist','point','thumbs_up','relaxed','ball','phone','pistol']
def mat(x):r=unpack(np.array(x));return [r.get(i,np.eye(3)) for i in range(1,16)]
def objmesh(o):                                                  # for the pictures only
    import itertools
    def bx(d):
        n=14;h,r=np.array(d['h']),d['r'];P=[];T_=[]
        for ax in range(3):
            for s in(-1,1):
                g=np.linspace(-1,1,n);u,v=np.meshgrid(g,g,indexing='ij');q=np.zeros((n*n,3));q[:,ax]=s;q[:,(ax+1)%3]=u.ravel();q[:,(ax+2)%3]=v.ravel();q=np.sign(q)*np.abs(q)**.7*h;c=np.clip(q,-(h-r),h-r);q=c+unit(q-c)*r;b=sum(len(x) for x in P);P.append(q)
                for i in range(n-1):
                    for j in range(n-1):a=b+i*n+j;t=[(a,a+n,a+1),(a+1,a+n,a+n+1)];T_+=t if s>0 else [x[::-1] for x in t]
        return np.vstack(P)@np.array(d['M']).T+np.array(d['c']),np.array(T_)
    if o is None:return np.zeros((0,3)),np.zeros((0,3),int)
    if o[0]=='ball':
        n=40;a,b=np.meshgrid(np.linspace(0,np.pi,n),np.linspace(0,2*np.pi,n),indexing='ij');p=np.stack([np.sin(a)*np.cos(b),np.cos(a),-np.sin(a)*np.sin(b)],-1).reshape(-1,3)*o[1][1]+o[1][0];t=[(i*n+j,i*n+j+1,(i+1)*n+j) for i in range(n-1) for j in range(n-1)]+[(i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(n-1) for j in range(n-1)];return p,np.array(t)[:,::-1]
    if o[0]=='phone':return bx(o[1])
    a,b=bx(o[1][0]),bx(o[1][1]);return np.vstack([a[0],b[0]]),np.vstack([a[1],b[1]+len(a[0])])
if __name__=='__main__':
    ks=sys.argv[1:] or ALLK;OUTP=json.load(open('poses.json')) if __import__('os').path.exists('poses.json') else {}
    with Pool(4) as p:R=p.map(job,ks,chunksize=1)
    for k,x,(r,P),o in R:
        print(k,x.round(0).astype(int).tolist(),{a:float(v) for a,v in r.items() if v<.0 or a=='object'});OUTP[k]={'r':min(r.values()),'x':x.tolist(),'m':[m.tolist() for m in mat(x)],'obj':o}
        q,t=objmesh(o);n=normals(P);json.dump({'p':np.vstack([P,q]).round(6).ravel().tolist(),'i':np.vstack([TR,t+len(P)]).ravel().tolist(),'c':np.vstack([np.full((len(P),3),.42),np.full((len(q),3),.16)]).ravel().tolist()},open(f'x/{k}.json','w'))
    # the open hand: the way the sculptor held it
    X=D['X'];M=[np.linalg.inv(x)[:3,:3] for x in X];OUTP['open']={'m':[(M[PAR[i]].T@M[i]).tolist() for i in range(1,16)]}
    P=pose({i:np.array(OUTP['open']['m'][i-1]) for i in range(1,16)});dump('open',P);json.dump(OUTP,open('poses.json','w'))
