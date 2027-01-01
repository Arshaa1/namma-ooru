# OUT=<work folder>/out python guns_solve.py trigger|support|fore|post|save : finds the grips of Hands Part 2, in the same way as grips.py. The finger that presses moves alone.
import sys;ARG=sys.argv[1:];sys.argv=sys.argv[:1]
import fist as _F;_on=_F.on;_F.on=lambda k:_on(k) if k in _F.KEYS else (lambda B:0.)     # shapes of the rolled fist only: never in these grips
from grips import *
import guns as GU
MK=HERE+'/make/grip_%s.json'
F3=[(n,a) for n in FN[1:] for a in(1,2)]
def rep(name,x,M,parts,want):
    P=pose(x);d=dist(parts,(P-M[:3,3])@M[:3,:3])*1000;gap={(q if isinstance(q,str) else q[0]+str(q[1]+1)):round(float(d[first[SUB_ALL[q]]].min()),2) for q in want};k=int(np.argmin(d));q_=((P[k]-M[:3,3])@M[:3,:3]*1000).round(0).tolist()
    print(name,'inside %.2f'%-d.min(),q_,'at',[n for n,i in BI.items() if i==bone[k]] or 'hand','gaps',gap,'in itself',{k:round(float(v),1) for k,v in through(P).items() if v<-.3});print('  bends',x.round(0).tolist());return P,round(float(-d.min()),2),gap
def save(name,typ,x,M,ins,gap,parts,extra=()):
    json.dump({'type':typ,'x':x.round(3).tolist(),'m':M.round(6).tolist(),'inside':ins,'gap':gap},open(MK%name,'w'));os.makedirs(OUT+'/look',exist_ok=True);v,t=mesh(parts);dump(OUT+f'/look/{name}.json',pose(x),(v@M[:3,:3].T+M[:3,3],t))
SIDE=lambda names:[((a,j),(b,j)) for a,b in zip(names,names[1:]) for j in(1,2)]            # neighbours lie against each other, middle and end part (the search keeps .1 mm between them)
EASY=lambda x_,w=.2:np.r_[(x_[[7,11,15]]-np.array([-2,-8,-16]))*w,(x_[[5,9]]-x_[[9,13]])*.04,(x_[[6,10]]-x_[[10,14]])*.06]   # and bend about alike
WALL=lambda dz=0:{'box':[4.5,14,14],'round':2.5,'at':[0,43,50.1+dz],'turn':[-9,0,0]}   # for the search the trigger is thick to the back: a finger may not slip through it
LO[15]=-21   # the little finger may lean more to the ring finger
def trigger():                                                   # from the first grip (make/grip_trigger_start.json) the fingers are closed
    q=json.load(open(MK%'trigger_start'));x=np.array(q['x']);M0=np.array(q['m']);pt=GU.HANDLE+GU.FRAME;tr=[WALL()];wl=pt+tr
    for n,pr in((14,.03),(14,.02),(16,.02)):
        c=M0[:3,3].copy();obj=lambda p:dist(wl,(p-M0[:3,3])@M0[:3,:3])
        fun=lambda x_,o_,p_:np.r_[np.sort(dist(tr,back(p_[SEG[('index',2)]],o_,c)@M0[:3,:3]-M0[:3,3]@M0[:3,:3]))[:4].mean()*2500,((back(p_[SEG[('index',2)]],o_,c).mean(0)-M0[:3,3])@M0[:3,1]*1000-45)*.4,EASY(x_)]
        x,o,cost=solve(x0=x,obj=obj,mob=c,grip=F3+['palm','palm',('thumb',2)],touch=SIDE(FN[1:]),n=n,prior=pr,strong=('palm','palm',('thumb',2),('middle',1),('ring',1),('pinky',1)),free_mob=(1,1,1,.4,.4,.4),clear=.0004,hard=2.5,fun=fun,same=.02);M0=moved(M0,o,c)
    P,ins,gap=rep(f'trigger cost {cost:.1f}',x,M0,pt,F3+['palm',('thumb',2),('index',2)]);save('trigger','trigger',x,M0,ins,gap,pt)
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
def line(M,p):v=(p[SEG[('thumb',2)]].mean(0)-p[SEG[('thumb',1)]].mean(0))@M[:3,:3];return v/np.linalg.norm(v)   # which way the end of the thumb points, as the pistol sees it: +z = forward
def trigger_two():                                               # the right hand of the two-hand hold: the trigger grip, only its thumb is straight and lies forward on the slide, so the left thumb has room below it
    q=json.load(open(MK%'trigger'));x=np.array(q['x']);M=np.array(q['m']);SL=[GU.HANDGUN[len(GU.HANDLE)+1]];pt=GU.HANDLE+GU.FRAME+SL;loc=lambda p:(p-M[:3,3])@M[:3,:3];lo,hi=LO[19:].copy(),HI[19:].copy();LO[19:],HI[19:]=(-6,-6),(22,22)
    hi_=lambda p:loc(p[SEG[('thumb',2)]]).mean(0)[1]*1000-78
    def co(p,nn):q=p[th_];return (np.minimum(np.sort(dist(pt,loc(q)))[:20]-.0004,0)**2).sum()*4e6+(1-line(M,p)[2])*60+np.sort(dist(SL,loc(p[SEG[('thumb',2)]])))[:5].mean()*1500+abs(hi_(p))*.3
    th_=np.isin(np.arange(len(SUB)),SS['thumb'])|(bone[SUB]>12);x,_=thumb(x,co,n=260,keep=3,center=[0,0,10,8,5])
    x,_,c=solve(x0=x,obj=lambda p:dist(pt,loc(p)),lock=list(range(16)),n=30,prior=.02,clear=.0004,hard=2.5,fun=lambda x_,o_,p:np.r_[line(M,p)[:2]*10,np.sort(dist(SL,loc(p[SEG[('thumb',2)]])))[:5].mean()*2000,hi_(p)*.05]);LO[19:],HI[19:]=lo,hi
    P,i,g=rep(f'trigger_two {c:.1f}',x,M,pt,[('thumb',2),('thumb',1)]);print('thumb points',line(M,state(x)[0]).round(2),'height',round(float(hi_(state(x)[0])+78)));save('trigger_two','trigger',x,M,i,g,pt)
def other():                                                     # the hand that is already on the trigger, as the second hand sees it (mirror image), in the space of the gun
    q=json.load(open(MK%'trigger_two'));M=np.array(q['m']);P=pose(np.array(q['x']));n=normals(P);K=np.array([-1,1,1.]);return ((P-M[:3,3])@M[:3,:3])[first]*K,(n@M[:3,:3])[first]*K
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
def tighten(name,typ,parts,grip,strong,free=(1,)*6,ob=None,more=None,x=None,M=None,touch=SIDE(FN),spread=(5,2,-3,-11),steps=((12,.03),(12,.02),(14,.02)),tag='',extra=()):   # from the first grip the four fingers are closed
    q=json.load(open(MK%(name+'_start')));x=np.array(q['x']) if x is None else x;M=np.array(q['m']) if M is None else M;ob=ob or (lambda M:lambda p:dist(TH.solid(parts),(p-M[:3,3])@M[:3,:3]))
    for n,pr in steps:
        c=M[:3,3].copy();M_=M;fun=lambda x_,o_,p_:np.r_[(x_[[3,7,11,15]]-np.array(spread))*.2,np.diff(x_[[1,5,9,13]])*.05,np.diff(x_[[2,6,10,14]])*.08,more(M_,c,x_,o_,p_) if more else []]
        x,o,cost=solve(x0=x,obj=ob(M),mob=c,grip=grip,touch=touch,n=n,prior=pr,strong=strong,free_mob=free,clear=.0004,hard=2.5,fun=fun,same=.02);M=moved(M,o,c)
    P=pose(x);d=ob(M)(P)*1000;gap={(q if isinstance(q,str) else q[0]+str(q[1]+1)):round(float(d[first[SUB_ALL[q]]].min()),2) for q in grip};print(name,'cost %.1f inside %.2f'%(cost,-d.min()),'gaps',gap,{k:round(float(v),1) for k,v in through(P).items() if v<-.3},'\n ',x.round(0).tolist(),flush=True);save(name+tag,typ,x,M,round(float(-d.min()),2),gap,parts);return x,M,cost
def fore(phi=43.,tip=112.):                                       # the left hand under the front part of the rifle: the gun lies on the palm and the base of the fingers, the four fingers go up her right side, close together and with about the same bend, and stop there under the upper edge, the thumb lies along her left side and points forward. phi = how far the barrel is turned in the palm from straight across; tip = how far round the barrel the fingertips come (0 under it, 90 her right side, 180 top). The turn of the hand round the barrel comes from guns.py. The magazine is in the way, so it is part of the search
    rho=float(GU.WEAPONS['rifle']['roll'][1]);zl=GU.WEAPONS['rifle']['left'][2];RR=max(r for r,_ in GU.FORE[0]['lathe']);mag=dict(next(p for p in GU.RIFLE if p.get('at')==[0,28,101]));mag['at']=(Ro.from_euler('z',rho,degrees=True).apply([0,-52,101-zl+225.])+[0,80,0]).tolist();mag['turn']=[-10,0,rho];parts=GU.FORE+[mag]
    q=json.load(open(MK%'fore_start'));x=np.array(q['x']);M=np.array(q['m']);c=(M@np.r_[0,.08-RR/1000,.225,1])[:3];M=moved(M,np.r_[0,0,0,0,-(phi-np.degrees(np.arctan2(-M[0,2],M[2,2]))),0],c);keep=LO.copy(),HI.copy()
    LO[16:19]=(-25,-35,-40);HI[19:]=(30,32);LO[19:]=(2,2);LO[[3,7,11,15]]=(-4,-5,-12,-21);HI[[3,7,11,15]]=(14,9,4,1);goal=np.array([tip,tip+4,tip,tip-10]);up=Ro.from_euler('z',rho,degrees=True).as_matrix().T;ax=np.array([0,.08,0])
    loc=lambda p,M:(p-M[:3,3])@M[:3,:3];ang=lambda g:np.degrees(np.arctan2(g[:,0],-(g[:,1]-.08)))+rho;low=lambda v,n:np.sort(v)[:n].mean()
    def want(M0,c):
        def f(x_,o_,p_):
            g=loc(back(p_,o_,c),M0);d=dist(parts,g)*1000;r=[];t=np.array([ang(g[SEG[(n,2)]]).mean() for n in FN]);r+=[np.maximum(t-goal,0)*.9+np.minimum(t-goal+[14,12,12,22],0)*.2]
            Y=(g-ax)@up;r+=[[max(float(np.sort(Y[SS[n]][:,1])[-3:].mean())*1000-RR+3,0)*4 for n in FN]]                                   # 3 mm under the upper edge
            r+=[np.diff(x_[[0,4,8,12]])*.16,np.diff(x_[[1,5,9,13]])*.25,np.diff(x_[[2,6,10,14]])*.25,(x_[[2,6,10,14]]-.7*x_[[1,5,9,13]])*.2,(x_[[3,7,11,15]]-[3,0,-3,-8])*.04]   # the same bend
            r+=[[low(cKDTree(p_[SS[b]]).query(p_[SEG[(a,j)]])[0],12)*1600 for a,b in zip(FN,FN[1:]) for j in(0,1,2)]]                         # side by side
            r+=[[abs(np.sort(d[PALM])[40])*.5],[low(d[SEG[(n,0)]],5)*w*3 for n,w in(('middle',.5),('ring',.45),('pinky',.3))],[low(d[PALM],30)*1.6,low(d[PALM],8)*2]]
            k=np.abs(Y[:,0])<.008;r+=[[max(min((-Y[:,1][k&(np.abs(g[:,2]*1000-z)<7)&(Y[:,1]<0)]*1000).min(initial=60)-RR,25),0)*.8 for z in(185,200,215,230)]]                # no empty space under the gun
            t=g[SEG[('thumb',2)]];u=line(M0,back(p_,o_,c));r+=[[(1-u[2])*26,(u[1]-.12)*8,(ang(t).mean()+72)*.1,low(d[SEG[('thumb',2)]],6)*2.5,low(d[SEG[('thumb',1)]],5)*.8],(x_[19:]-12)*.12]
            r+=[[low(d[SEG[(n,a)]],5)*w for n in FN for a,w in((1,1.2),(2,2.2))]];return np.concatenate([np.ravel(v) for v in r])
        return f
    def co(p,nn):g=loc(p,M);d=dist(parts,g[SS['thumb']]);t=g[SEG[('thumb',2)]];return (np.minimum(np.sort(d)[:20]-.0004,0)**2).sum()*4e6+(1-line(M,p)[2])*90+low(dist(parts,t),5)*1500+abs(ang(t).mean()+72)*.05
    for i,(n,pr) in enumerate(((10,.03),(12,.015),(14,.01))):
        if i==1:x=thumb(x,co,n=220,keep=3,center=[10,5,5,12,12])[0]
        c=(M@np.r_[0,.08,.225,1])[:3];x,o,_=solve(x,obj=lambda p,M=M:dist(parts,loc(p,M)),mob=c,grip=['palm',('index',0),('middle',0)],touch=[((a,j),(b,j)) for a,b in zip(FN,FN[1:]) for j in(1,2)],n=n,prior=pr,strong=('palm',),free_mob=(1,1,.02,.2,.06,.05),clear=.0007,hard=2.5,fun=want(M,c),same=0.);M=moved(M,o,c)
    LO[:],HI[:]=keep;P=pose(x);g=loc(P,M);d=dist(parts,g)*1000;print('fore %.2f mm in'%-d.min(),'fingertips under the upper edge',[round(RR-float(((g-ax)@up)[np.nonzero(free[n])[0],1].max())*1000,1) for n in FN],x.round().astype(int).tolist())
    gap={(k if isinstance(k,str) else k[0]+str(k[1]+1)):round(float(d[first[SUB_ALL[k]]].min()),2) for k in FA+['palm',('thumb',2),('index',0),('middle',0),('ring',0)]};save('fore','two-hand',x,M,round(float(-d.min()),2),gap,parts)
def post():tighten('post','two-hand',GU.POST,FA+['palm',('thumb',2)],('palm',('middle',1),('ring',1)),(1,.1,1,.3,.05,.3),spread=(5,2,-3,-19))
def sdd(p,q,n):                                                  # as sd, but sees also points that lie deep (2 cm) in the other hand
    d,i=cKDTree(q).query(p);s=((p-q[i])*n[i]).sum(1);return np.where((d<.02)&(s<0),-np.minimum(-s,d),d)
def support():                                                   # over the hand on the trigger. Start: make/grip_support_start.json (found from many random starts). The fingers lie over the fingers of the right hand, the thumb is straight and points forward along the side
    sk=other();FILL=[{'box':[2.2,17,32],'round':2,'at':[0,37,59]}];SL=[GU.HANDGUN[len(GU.HANDLE)+1]];parts=GU.HANDLE+GU.FRAME+SL;q=json.load(open(MK%'support_start'));x=np.array(q['x']);M=np.array(q['m']);k_=int(os.environ.get('K',0));rng=np.random.default_rng(k_);th=np.isin(np.arange(len(SUB)),SS['thumb'])|(bone[SUB]>12)
    def ob(M):return lambda q_:np.minimum(dist(TH.solid(parts+FILL),(q_-M[:3,3])@M[:3,:3]),sdd((q_-M[:3,3])@M[:3,:3],*sk)+.0004)   # skin on skin may press 0.4 mm more
    want=[(n,2) for n in FN]+[(n,1) for n in FN]+['palm'];M[:3,3]+=rng.normal(size=3)*.003*(k_>0);x[:16]+=rng.normal(size=16)*4*(k_>0)
    ob0=lambda M:(lambda o1:lambda p:np.where(th,.05,o1(p)) if len(p)==len(th) else o1(p))(ob(M))
    x[16:]=0;x,M,_=tighten('support','two-hand',parts,want,('palm',('middle',1),('ring',1),('pinky',1)),(1,1,1,.4,.4,.4),ob0,None,x,M,touch=SIDE(FN),steps=((10,.06),(12,.03)),tag='_f%d'%k_)
    o1=ob(M);fr=lambda p:dist(GU.FRAME+SL,(p-M[:3,3])@M[:3,:3])
    def co(p,nn):v=line(M,p);d=o1(p[th]);return (np.minimum(np.sort(d)[:20]-.0004,0)**2).sum()*4e6+(1-v[2])*120+np.sort(fr(p[SEG[('thumb',2)]]))[:5].mean()*1500
    LO[19:],HI[19:]=(-6,-6),(14,14);x,_=thumb(x,co,n=260,keep=3,center=[0,0,10,4,3],seed=k_)
    more=lambda M_,c,x_,o_,p_:np.r_[(lambda v:[v[0]*15,v[1]*15])(line(M_,back(p_,o_,c))),(x_[19:]-[4,3])*.2,np.sort(dist(GU.FRAME+SL,(back(p_[SEG[('thumb',2)]],o_,c)-M_[:3,3])@M_[:3,:3]))[:5].mean()*1200]
    x,M,c=tighten('support','two-hand',parts,want,('palm',('middle',1),('ring',1),('pinky',1)),(1,1,1,.4,.4,.4),ob,more,x,M,steps=((12,.03),(12,.02)),tag=str(k_))   # K=3 won: make/grip_support.json
    p=state(x)[0];G=(pose(x)-M[:3,3])@M[:3,:3];print('thumb points',line(M,p).round(2),'pistol %.2f skin %.2f in'%(-dist(parts,G).min()*1000,-sdd(G,*sk).min()*1000))
    f=OUT+f'/look/support{k_}.json';q=json.load(open(f));k=len(q['p'])//3;p=(sk[0]@M[:3,:3].T+M[:3,3]);t_=wk[T];q['p']+=p.round(6).ravel().tolist();q['i']+=(t_[:,[0,2,1]]+k).ravel().tolist();q['c']+=[.5,.42,.36]*len(p);json.dump(q,open(f,'w'))
def pack():                                                      # all results in one file for weapons.py
    o={}
    for n in('trigger','trigger_two','trigger_straight','trigger_press','support','fore','post'):q=json.load(open(MK%n));o[n]={**{k:q[k] for k in('type','m','inside','gap')},'turn':mats(np.array(q['x']))}
    json.dump(o,open(HERE+'/weapons.json','w'));print('saved',list(o))
if __name__=='__main__':
    for a in ARG:globals()[a]()
