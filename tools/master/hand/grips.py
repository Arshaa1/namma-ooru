# OUT=<work folder>/out python grips.py [names] : looks for the grips. For each thing the bends of the fingers and the place of the thing in the hand, so that the skin lies on it: no gap, not more than 1 mm inside. Result: grips.json
from griplib import *
import griplib as G,things as TH,fist as FI,sys
from things import THINGS,dist,mesh
_f=np.load(HERE+'/fist.npz')
import full as FU
for k in _f.files:
    if k[:2]!='n_':EXTRA[k]=[_f[k].astype('f8'),(FU if k[:4]=='fill' else FI).on(k)]
G.HI[[1,5,9,13]]=88
def place(o,X,Y,Z,at=(0,0,0)):                                   # point at (mm) of the thing lies at o, its axes point along X, Y, Z (space of the resting hand: fingers -x, palm -y, thumb +z)
    m=np.eye(4);Z=unit(np.array(Z,float));Y=np.array(Y,float);Y=unit(Y-Y@Z*Z);m[:3,:3]=np.c_[np.cross(Y,Z),Y,Z];m[:3,3]=np.array(o)-m[:3,:3]@np.array(at)/1000;return m
F=lambda m,p,k,s=0:[m,p,k,s]
TILT=np.array([-.36,0,1.])                                       # a handle lies slanted over the palm: index end further out
G_={ # type, start of the fingers, thumb starts, place of the thing, skin that must touch, how far the thing may move
 'glass':dict(little=1,type='round',x=F(36,41,21,-1)+F(39,42,23,0)+F(38,40,20,1)+F(42,40,24,-2),thumb=[[27,20,27,6,22],[23,13,18,10,23]],m=place([-.7905,1.3185,-.111],[1,0,0],[0,0,1],[0,-1,0],(0,62,0)),free=(1,1,.15,.15,.15,.15),grip=[(n,a) for n in FN for a in(1,2)]+[('index',0),('thumb',2)]),
 'cup':dict(type='hook',x=F(42,84,45,2)+F(44,84,45,0)+F(46,84,45,-1)+F(60,80,45,-6),thumb=[[10,-15,10,10,20],[0,-5,10,20,30]],m=place([-.808,1.334,-.101],[1,0,0],[0,0,1],[0,-1,0],(67,53,0)),push=[-1,0,0],grip=[('index',1),('middle',1),('ring',1),('thumb',2)],free=(1,1,1,.5,.5,.5)),
 'spoon':dict(type='fingertip',x=[43, 44, 25, -4]+[49, 46, 27, 4]+F(62,54,30,0)+F(66,58,30,-3),thumb=[[15, 0, 5, 14, 15],[19, 2, 5, 14, 15]],m=place([-0.809, 1.3099, -0.0923],0,[.35,-.85,.45],[-.80,-.40,-.34],(0,0,-14)),free=(1,1,1,.7,.7,.7),grip=[('index',2),('thumb',2),('middle',2)]),
 'food':dict(type='fingertip',x=F(48,42,22,-2)+F(50,42,20,4)+F(58,52,28,0)+F(62,56,30,-3),thumb=[[25,10,15,20,25],[35,5,5,20,20],[20,15,25,15,25]],m=place([-.838,1.312,-.082],[1,0,0],[0,1,0],[0,0,1]),grip=[('index',2),('thumb',2),('middle',2)]),
 'knife':dict(little=1,type='tool',x=F(57,74,66,9)+F(72,84,56,6)+F(82,81,54,1)+F(84,68,44,-11),thumb=[[-13,-8,15,19,21],[0,-15,12,15,15]],m=place([-.790,1.337,-.105],0,[1,0,.36],TILT),grip=[(n,a) for n in FN for a in(0,1,2)]+[('thumb',2),'palm']),
 'pan':dict(little=1,type='tool',x=F(57,73,60,9)+F(72,84,56,6)+F(82,81,54,1)+F(84,68,44,-11),thumb=[[-13,-8,15,19,21],[0,-15,12,15,15]],m=place([-.790,1.338,-.105],0,[1,0,.36],TILT),grip=[(n,a) for n in FN for a in(0,1,2)]+[('thumb',2),'palm']),
 'phone':dict(type='flat',x=F(38,48,30,3)+F(42,50,32,0)+F(46,52,34,-1)+F(50,54,36,-5),thumb=[[22,14,15,10,20],[32,8,8,8,18],[15,20,20,5,15]],m=place([-.7857,1.3336,-.0935],0,[-.345,-.14,.93],[.16,-.98,-.09],(0,-22,0)),grip=[(n,2) for n in FN]+['palm'],strong=('palm',('index',2),('middle',2),('ring',2),('pinky',2)),free=(1,1,1,.8,.8,.8)),
 'bag':dict(type='hook',x=F(60,80,50,11)+F(66,84,50,6)+F(66,80,50,0)+F(56,64,50,-11),thumb=[[14,2,14,16,24],[12,4,14,14,20]],m=place([-.800,1.331,-.117],0,[1,0,0],[0,.05,1],(0,530,0)),push=[-1,-.1,0],grip=[(n,1) for n in FN],strong=tuple((n,1) for n in FN),free=(1,1,.1,.3,.3,.3)),
 'box':dict(type='two-hand',x=F(8,14,8,3)+F(7,14,8,1)+F(7,14,8,0)+F(10,12,8,-5),thumb=[[4.5,14.4,12.5,23,28.5]],m=place([-.80,1.343,-.105],[0,1,0],[.33,0,1],[-1,0,.33],(-150,125,0)),push=[0,1,0],grip=[(n,2) for n in FN]+[('thumb',2),'palm'],free=(1,1,1,1,1,.4))}
PADS={'spoon','food'}
def check(name,x,M,P=None):                                      # on every point of the skin: deepest place inside and the gap of each part that must touch, mm
    P=pose(x) if P is None else P;d=dist(THINGS[name]['parts'],(P-M[:3,3])@M[:3,:3])*1000;g={}
    for q in G_[name]['grip']:
        I=first[SUB_ALL[q]];g[q if isinstance(q,str) else f'{q[0]}{q[1]+1}']=round(float(d[I].min()),2)
    return round(float(-d.min()),2),g,d
def pads(I,q):                                                   # only the inner side of the finger may count as touching
    n=q[0];ax=THUMB if n=='thumb' else FLEX;d=unit(JR[n][q[1]+1]-JR[n][q[1]]) if q[1]<2 else unit(JR[n][2]-JR[n][1]);return (N0[I]@unit(np.cross(ax,d)))>.25
for q in list(SEG):
    if q!='palm':SEG[q]=SEG[q][pads(SUB[SEG[q]],q)]
fb=bone[first];SUB_ALL={(n,a):np.nonzero(free[n][first]&(fb==BI[f'{n}_0{a+1}']))[0] for n in ALL for a in range(3)};SUB_ALL={q:I[pads(first[I],q)] for q,I in SUB_ALL.items()};SUB_ALL['palm']=np.nonzero(hand[first]&(N0[first][:,1]<-.3)&(P0[first][:,0]<-.735))[0]
def run(name):
    g=G_[name];pt=THINGS[name]['parts'];ps=TH.solid(pt);m0=g['m'].copy();ho=np.array({'glass':[0,62,0],'cup':[67,53,0],'bag':[0,530,0],'phone':[0,-22,0],'box':[-150,125,0]}.get(name,[0,0,0]))/1000;best=None
    st=np.array([1,1,1,1]*(3 if g.get('little') else 4)+([.25,.25,.25,2.] if g.get('little') else [])+([1.2]*5 if g.get('little') else [.5,.5,.5,.6,.6]))*(1 if name!='bag' else np.r_[np.ones(16),np.full(5,6.)]);fr=g.get('free',(1,)*6)
    for t in g['thumb']:
        x=np.array(g['x']+t,float);M=m0.copy()
        if 'push' in g:                                          # from free space towards the hand until the first touch
            u=unit(np.array(g['push'],float));p=state(x)[0];M[:3,3]-=u*.03
            for h in(.004,.001,.00025):
                for _ in range(40):
                    M[:3,3]+=u*h
                    if dist(ps,(p-M[:3,3])@M[:3,:3]).min()<.0003:M[:3,3]-=u*h;break
        for n,pr in((10,.06),(10,.04),(12,.03),(12,.02)):
            c=M[:3,3]+M[:3,:3]@ho;obj=lambda p,M=M:dist(ps,(p-M[:3,3])@M[:3,:3]);
            line=np.array([[0,0,z] for z in range(-104,30,3)])/1000
            def thin_(x_,o_,p_,M=M,c=c):                         # a thin handle could slip through a finger unseen: its middle line must stay outside the skin
                P_,n_=state(x_);m=moved(M,o_,c);return np.minimum(sd(line@m[:3,:3].T+m[:3,3],P_,n_)-.0016,0)*2500
            def lid(x_,o_,p_,M=M,c=c):                           # the thumb lies on the lid of the box, not on its edge
                m=moved(M,o_,c);q=(p_[SEG[('thumb',2)]]-m[:3,3])@m[:3,:3]*1000;k=np.argsort(np.abs(q[:,1]-160.5))[:6];return np.r_[(q[k,1].mean()-160.5)*3,min(0,q[k,0].mean()+138)*1.5]
            def even(x_,o_,p_):                                  # the bag: four fingers bent alike, the same small gap between each two
                P_,n_=state(x_);b=x_[:16].reshape(4,4)[:,:3];g_=[np.sort(sd(P_[SEG[a,1]],P_[SEG[c_,1]],n_[SEG[c_,1]]))[:5].mean()*1000 for a,c_ in zip(FN[:-1],FN[1:])];return np.r_[((b-b.mean(0))*.08).ravel(),(np.array(g_)-.7)*2.5,x_[[3,7,11,15]]*.1-np.array([11,6,0,-11])*.1]
            keep=lambda x_,o_,p_:(x_[[3,7,11,15]]-np.array([1,0,-1,-1]))*1.
            def free_(x_,o_,p_,M=M,c=c):                         # the phone: the ball of the thumb 9 mm over the middle of the screen, ready to touch
                m=moved(M,o_,c);q=(p_[SEG[('thumb',2)]]-m[:3,3])@m[:3,:3]*1000;r=np.r_[(q[:,2].min()-13)*2,(q[:,0].mean()-10)*.3,(q[:,1].mean()-22)*.15]
                P_,n_=state(x_)                                  # the four fingers lie side by side: the same small gap (1.5 mm) between each two, at the middle and at the end joint
                return np.r_[r,[(np.sort(sd(P_[SEG[a,i]],P_[SEG[c_,j]],n_[SEG[c_,j]]))[:5].mean()*1000-1.5)*1.2 for a,c_ in zip(FN[:-1],FN[1:]) for i,j in((1,1),(2,2))]]
            x,o,cost=solve(fun={'spoon':thin_,'box':lid,'bag':even,'phone':free_,'glass':keep}.get(name),x0=x,obj=obj,mob=c,grip=g['grip'],n=n,prior=pr,strong=g['strong'] if 'strong' in g else (('palm',('index',2),('middle',2)) if name=='glass' else ('palm',('index',0)))+((('pinky',1),('pinky',2),('pinky',0)) if g.get('little') else ()),stiff=st,free_mob=fr,clear=.0002,hard=2.5);M=moved(M,o,c)
        ins,gap,_=check(name,x,M);bad=cost+20*max(0,ins-1)**2+2*sum(max(0,v-.3)**2 for v in gap.values())
        if best is None or bad<best[0]:best=(bad,x,M,ins,gap)
    b,x,M,ins,gap=best;P=pose(x);k=np.argmin(dist(pt,(P-M[:3,3])@M[:3,:3]));print(name,'deepest at',[n for n,i in BI.items() if i==bone[k]] or 'hand',P0[k].round(3).tolist(),'cost %.1f inside mm %.2f'%(b,ins),'gaps',{k:v for k,v in gap.items() if v>.2},'in itself',{k:round(float(v),1) for k,v in through(P).items() if v<-.3});print('  bends',x.round(0).tolist())
    json.dump({'type':g['type'],'x':x.round(3).tolist(),'m':M.round(6).tolist(),'inside':ins,'gap':gap},open(HERE+f'/make/grip_{name}.json','w'))
    if os.path.isdir('hd/x'):v,t=mesh(pt);dump(f'hd/x/{name}.json',P,(v@M[:3,:3].T+M[:3,3],t))
if __name__=='__main__':
    for n in [a for a in sys.argv[1:] if a!='save'] or ([] if 'save' in sys.argv else G_):run(n)
    if 'save' in sys.argv:                                       # all results in one file for hands.py
        o={}
        for n in G_:q=json.load(open(HERE+f'/make/grip_{n}.json'));o[n]={'type':G_[n]['type'],'turn':mats(np.array(q['x'])),'m':q['m'],'inside':q['inside'],'gap':q['gap']}
        json.dump(o,open(HERE+'/grips.json','w'));print('saved',list(o))
