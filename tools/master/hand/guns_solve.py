# OUT=<work folder>/out python guns_solve.py trigger|support|fore|post|save : finds the grips of Hands Part 2, in the same way as grips.py. The finger that presses moves alone.
import sys;ARG=sys.argv[1:];sys.argv=sys.argv[:1]
from grips import *
import guns as GU
MK=HERE+'/make/grip_%s.json'
F3=[(n,a) for n in FN[1:] for a in(1,2)]
def rep(name,x,M,parts,want):
    P=pose(x);d=dist(parts,(P-M[:3,3])@M[:3,:3])*1000;gap={(q if isinstance(q,str) else q[0]+str(q[1]+1)):round(float(d[first[SUB_ALL[q]]].min()),2) for q in want};k=int(np.argmin(d));q_=((P[k]-M[:3,3])@M[:3,:3]*1000).round(0).tolist()
    print(name,'inside %.2f'%-d.min(),q_,'at',[n for n,i in BI.items() if i==bone[k]] or 'hand','gaps',gap,'in itself',{k:round(float(v),1) for k,v in through(P).items() if v<-.3});print('  bends',x.round(0).tolist());return P,round(float(-d.min()),2),gap
def save(name,typ,x,M,ins,gap,parts,extra=()):
    json.dump({'type':typ,'x':x.round(3).tolist(),'m':M.round(6).tolist(),'inside':ins,'gap':gap},open(MK%name,'w'));os.makedirs(OUT+'/look',exist_ok=True);v,t=mesh(parts);dump(OUT+f'/look/{name}.json',pose(x),(v@M[:3,:3].T+M[:3,3],t))
WALL=lambda dz=0:{'box':[4.5,14,14],'round':2.5,'at':[0,43,50.1+dz],'turn':[-9,0,0]}   # for the search the trigger is thick to the back: a finger may not slip through it
def trigger():
    pt=GU.HANDLE+GU.FRAME;tr=[WALL()];wl=pt+tr;tilt=Ro.from_euler('x',0,degrees=True)
    M=place([-.7774,1.3378,-.1149],[0,-1,0],[-.05,0,1],[-1,0,-.05],(0,0,0));best=None
    for sp in((2,12,6),):
        M0=M.copy();x=np.array([20,34,22,1]+[55,88,44,0]+[62,86,43,0]+[52,67,34,-4]+[20,sp[0],sp[1],-10,-20],float)
        fun=lambda x_,o_,p_:np.r_[np.sort(dist(tr,back(p_[SEG[('index',2)]],o_,c)@M0[:3,:3]-M0[:3,3]@M0[:3,:3]))[:4].mean()*2500,(x_[[3,7,11,15]]-np.array([3,1,0,-3]))*.15,((back(p_[SEG[('index',2)]],o_,c).mean(0)-M0[:3,3])@M0[:3,1]*1000-45)*.4]
        for n,pr in((14,.05),(14,.03),(16,.02)):
            c=M0[:3,3].copy();obj=lambda p:dist(wl,(p-M0[:3,3])@M0[:3,:3])
            x,o,cost=solve(x0=x,obj=obj,mob=c,grip=F3+['palm','palm',('thumb',2)],n=n,prior=pr,strong=('palm','palm',('thumb',2),('middle',1),('ring',1),('pinky',1)),free_mob=(1,1,1,.4,.4,.4),clear=.0004,hard=2.5,fun=fun,same=.02);M0=moved(M0,o,c)
        P,ins,gap=rep(f'start {sp} cost {cost:.1f}',x,M0,pt,F3+['palm',('thumb',2),('index',2)])
        if best is None or cost<best[0]:best=(cost,x,M0,ins,gap)
    _,x,M0,ins,gap=best;print('barrel against the forearm, degrees',np.degrees(np.arccos(M0[:3,2]@[-1,0,0])).round(1),'place',M0.round(4).tolist());save('trigger','trigger',x,M0,ins,gap,pt)
def finger():                                                    # only the index finger: straight along the frame, and pressing
    q=json.load(open(MK%'trigger'));x0=np.array(q['x']);M=np.array(q['m']);lock=[i for i in range(21) if i>3];pt=GU.HANDLE+GU.FRAME;c=M[:3,3]
    pr=[{**p,'at':[p['at'][0],p['at'][1],p['at'][2]+p['move'][2]]} if 'move' in p else p for p in pt]
    side=[(2,-1)];fr=GU.FRAME
    f=lambda x_,o_,p_:np.r_[np.sort(dist(fr,(p_[SEG[('index',2)]]-c)@M[:3,:3]))[:5].mean()*1500,(((p_[SEG[('index',2)]].mean(0)-c)@M[:3,:3]*1000)[1]-54)*.6,np.minimum(x_[0]-2,0),np.maximum(((p_[SS['index'][bone[SUB[SS['index']]]>2]].mean(0)-c)@M[:3,0]*1000)+16,0)*1.5,(x_[2]-.5*x_[1])*.1]
    res=None
    for s in([3,4,2,-13],[3,14,2,-12]):
        x=x0.copy();x[:4]=s;x,_,co=solve(x0=x,obj=lambda p:dist(pt,(p-c)@M[:3,:3]),lock=lock,n=40,prior=.03,clear=.0004,hard=2.5,fun=f)
        if res is None or co<res[1]:res=(x,co)
    x=res[0];_,i,g=rep('straight',x,M,pt,[('index',2)]);save('trigger_straight','trigger',x,M,i,g,pt)
    tr=[WALL(-5)];x,_,co=solve(x0=x0+np.r_[[2,6,4,0],np.zeros(17)],obj=lambda p:dist(pr+tr,(p-c)@M[:3,:3]),lock=lock,n=40,prior=.03,clear=.0004,hard=2.5,fun=lambda x_,o_,p_:np.sort(dist(tr,(p_[SEG[('index',2)]]-c)@M[:3,:3]))[:4].mean()*2500);_,i,g=rep('press',x,M,pr,[('index',2)]);save('trigger_press','trigger',x,M,i,g,pr)
FA=[(n,a) for n in FN for a in(1,2)]
def other():                                                     # the hand that is already on the trigger, as the second hand sees it (mirror image), in the space of the gun
    q=json.load(open(MK%'trigger'));M=np.array(q['m']);P=pose(np.array(q['x']));n=normals(P);K=np.array([-1,1,1.]);return ((P-M[:3,3])@M[:3,:3])[first]*K,(n@M[:3,:3])[first]*K
def second(name,typ,parts,x0,thumbs,M,grip,strong,free=(1,)*6,skin=None,fun=None,steps=((12,.05),(12,.03),(14,.02))):
    best=None
    for t in thumbs:
        x=np.array(x0+t,float);M0=M.copy()
        for n,pr in steps:
            c=M0[:3,3].copy();
            def obj(p,M0=M0):
                q=(p-M0[:3,3])@M0[:3,:3];d=dist(TH.solid(parts),q);return d if skin is None else np.minimum(d,sd(q,*skin))
            x,o,cost=solve(x0=x,obj=obj,mob=c,grip=grip,n=n,prior=pr,strong=strong,free_mob=free,clear=.0004,hard=2.5,fun=fun and fun(M0,c));M0=moved(M0,o,c)
        P=pose(x);d=obj(P,M0)*1000;gap={(q if isinstance(q,str) else q[0]+str(q[1]+1)):round(float(d[first[SUB_ALL[q]]].min()),2) for q in grip};print(name,t,'cost %.1f inside %.2f'%(cost,-d.min()),'gaps',gap,{k:round(float(v),1) for k,v in through(P).items() if v<-.3},'\n ',x.round(0).tolist(),flush=True)
        if best is None or cost<best[0]:best=(cost,x,M0,round(float(-d.min()),2),gap)
    _,x,M0,i,g=best;save(name,typ,x,M0,i,g,parts)
    if skin is not None:                                         # both hands in one picture
        f=OUT+f'/look/{name}.json';q=json.load(open(f));k=len(q['p'])//3;p=(skin[0]@M0[:3,:3].T+M0[:3,3]);t_=wk[T];q['p']+=p.round(6).ravel().tolist();q['i']+=(t_[:,[0,2,1]]+k).ravel().tolist();q['c']+=[.5,.42,.36]*len(p);json.dump(q,open(f,'w'))
calm=lambda M0,c:lambda x_,o_,p_:(x_[[3,7,11,15]]-np.array([3,1,-1,-4]))*.35   # the fingers lie side by side
def fore():second('fore','two-hand',GU.FORE,F(42,44,26,4)+F(46,46,28,0)+F(48,46,28,-2)+F(50,44,26,-5),[[27,20,27,6,22],[23,13,18,10,23]],place([-.793,1.3295,-.105],0,[0,-1,0],[-.3,0,.95],(0,80,240)),FA+['palm',('thumb',2),('index',0),('middle',0),('ring',0)],('palm',('index',0)),(1,1,.05,.1,.2,.05),fun=calm)
def post():                                                       # the fingers of the approved pan grip (the front handle has the same thickness), only the thumb goes round it
    q=json.load(open(MK%'pan'));x=np.array(q['x']);M=np.array(q['m']);R=np.eye(4);R[:3,:3]=np.c_[[-1,0,0],[0,0,1],[0,1,0]];R[:3,3]=[0,0,0];O=np.eye(4);O[:3,3]=[0,-.008,-.205];M=M@R@O   # up of the handle = along the handle to the thumb
    best=None;c=M[:3,3];f=lambda p:dist(GU.POST,(p-c)@M[:3,:3])
    for t in([30,5,20,25,30],[25,15,25,20,30],[35,20,10,30,40],[15,-5,20,30,30]):
        x_=x.copy();x_[16:]=t;x_,_,co=solve(x0=x_,obj=f,lock=list(range(16)),n=30,prior=.02,clear=.0004,hard=2.5,grip=[('thumb',2),('thumb',1)],strong=(('thumb',2),),fun=lambda a,b,p:np.maximum(((p[SEG[('thumb',2)]].mean(0)-c)@M[:3,1])*1000-28,0)*.2)
        if best is None or co<best[0]:best=(co,x_)
    x=best[1];_,i,g=rep('post %.1f'%best[0],x,M,GU.POST,FA+['palm',('thumb',2)]);save('post','two-hand',x,M,i,g,GU.POST)
def sdd(p,q,n):                                                  # as sd, but sees also points that lie deep (2 cm) in the other hand
    d,i=cKDTree(q).query(p);s=((p-q[i])*n[i]).sum(1);return np.where((d<.02)&(s<0),-np.minimum(-s,d),d)
def support():                                                   # over the hand on the trigger: palm and fingers from many starts (K=2 won: make/grip_support.json), then the thumb, then all together
    import time;t0=time.time();K=int(os.environ.get('K',0));N=int(os.environ.get('N',4));rng=np.random.default_rng(K);sk=other();FILL=[{'box':[2.2,17,32],'round':2,'at':[0,37,59]}];parts=GU.HANDLE+GU.FRAME+[GU.HANDGUN[len(GU.HANDLE)+1]];th=np.isin(np.arange(len(SUB)),SS['thumb'])|(bone[SUB]>12)
    def ob(M):return lambda q_:np.minimum(dist(TH.solid(parts+FILL),(q_-M[:3,3])@M[:3,:3]),sdd((q_-M[:3,3])@M[:3,:3],*sk)+.0004)   # skin on skin may press 0.4 mm more
    want=[(n,2) for n in FN]+[(n,1) for n in FN]+['palm'];res=[]
    while time.time()-t0<float(os.environ.get('SEC',60)):
        u=rng.uniform(-1,1,8);g=16+12*u[0];a=np.radians(g);e=np.radians(12*u[7]);f=(50+8*u[4],56+10*u[5],30+6*u[6])
        z=np.array([-np.sin(a),np.sin(e),np.cos(a)]);M=place([-.754+.010*u[1],1.317+.004*u[2],-.092+.009*u[3]],[0,-1,0],z,[-np.cos(a),0,-np.sin(a)],(0,0,0));x=np.array(F(*f,3)+F(*f,1)+F(*f,-1)+F(*f,-4)+[0,0,0,0,0],float)
        for n,pr in((7,.15),(9,.06)):
            c=M[:3,3].copy();o1=ob(M);x,o,cost=solve(x0=x,obj=lambda p:np.where(th,.05,o1(p)),mob=c,grip=want,n=n,prior=pr,lock=list(range(16,21)),free_mob=(1,1,1,.4,.4,.4),clear=.0004,hard=2.5,fun=calm(M,c));M=moved(M,o,c)
        res.append((cost,x,M))
    res.sort(key=lambda r:r[0]);print(K,len(res),'starts',[round(r[0]) for r in res[:6]],flush=True);cost,x,M=res[0]
    def tell(tag):
        P=pose(x);d=ob(M)(P)*1000;G=(P-M[:3,3])@M[:3,:3];gap={(q if isinstance(q,str) else q[0]+str(q[1]+1)):round(float(d[first[SUB_ALL[q]]].min()),2) for q in want+[('thumb',2)]};print(K,tag,'cost %.1f inside %.2f gun %.2f skin %.2f'%(cost,-d.min(),-dist(parts,G).min()*1000,-sdd(G,*sk).min()*1000),gap,{k:round(float(v),1) for k,v in through(P).items() if v<-.3},'\n  ',x.round(0).tolist(),flush=True);return round(float(-d.min()),2),gap
    o1=ob(M);fr=lambda p:dist(parts,(p-M[:3,3])@M[:3,:3])
    def co(p,nn):q=p[th];d=o1(q);return (np.minimum(np.sort(d)[:20]-.0004,0)**2).sum()*4e6+np.sort(o1(p[SEG[('thumb',2)]]))[:5].mean()*1500+max(0,np.sort(fr(p[SEG[('thumb',2)]]))[:5].mean()-.001)*400
    x,_=thumb(x,co,n=160,keep=2,center=[0,0,10,10,10])
    c=M[:3,3].copy();x,o,cost=solve(x0=x,obj=ob(M),mob=c,grip=want+[('thumb',2)],n=14,prior=.03,free_mob=(1,1,1,.4,.4,.4),clear=.0004,hard=2.5,fun=calm(M,c));M=moved(M,o,c)
    i,g=tell('all');save(f'support{K}','two-hand',x,M,i,g,parts);f=OUT+f'/look/support{K}.json';q=json.load(open(f));k=len(q['p'])//3;p=(sk[0]@M[:3,:3].T+M[:3,3]);t_=wk[T];q['p']+=p.round(6).ravel().tolist();q['i']+=(t_[:,[0,2,1]]+k).ravel().tolist();q['c']+=[.5,.42,.36]*len(p);json.dump(q,open(f,'w'))
def pack():                                                      # all results in one file for weapons.py
    o={}
    for n in('trigger','trigger_straight','trigger_press','support','fore','post'):q=json.load(open(MK%n));o[n]={**{k:q[k] for k in('type','m','inside','gap')},'turn':mats(np.array(q['x']))}
    json.dump(o,open(HERE+'/weapons.json','w'));print('saved',list(o))
if __name__=='__main__':
    for a in ARG:globals()[a]()
