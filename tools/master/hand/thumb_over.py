# OUT=<work folder>/out python thumb_over.py : the closed fist with the thumb lying OVER the fingers (owner's guide, the whole fist). Run last, after full.py. It replaces the old palm cushion.
# 1. The pose: all fingers rolled tight, the thumb turned from its base across the outside, its end joint bent, its pad on the middle bones of index and middle finger.
# 2. The skin of this one pose, kept in the shape fill_fist (only the fist uses it): fingers pressed side by side, the index finger rolled in without a hollow, the muscle between thumb and index finger soft and full.
# index_roll = what the fingers do alone (on while the thumb is still away), fill_fist = what the thumb adds. They take the place of fill_65 (the old way to the fist).
# The pose half (half closed) keeps the turns it had before (half of the old fist), so it does not change with the fist. Old fist: fist.json.
import sys;from griplib import *
import full as FU;from PIL import Image
sys.path.insert(0,HERE+'/motion');from rule import KEYS as RK;RK={**RK,'fist_index':{'index_02':[[82,0],[98,1]],'index_01':[[60,0],[88,1]]}}
FIST=[85.0, 118.0, 89.0, 5.0, 91.0, 116.0, 70.0, 3.5, 92.0, 116.0, 70.0, -1.0, 93.0, 113.6, 69.6, -13.0, 16.8, -6.9, 8.3, 0.5, 61.8]
def strength(k,B):return float(np.prod([np.interp(B[BI[b]],*zip(*v)) for b,v in RK[k].items()]))
g=np.array(Image.open(HERE+'/../../../master/textures/hands_orm.png'))[...,1];uv=(np.load(OUT+'/hands.npz')['UV'][:nh]-[2.0695,.0745])/.895;v=g[(uv[:,1]*g.shape[0]).astype(int).clip(0,g.shape[0]-1),(uv[:,0]*g.shape[1]).astype(int).clip(0,g.shape[1]-1)]
nail=np.clip(smooth((v<120).astype(float)[first][wk][:,None],None,40)[:,0]*6,0,1)                                # nails stay stiff
kn=np.array([CJ[BI[n+'_01']] for n in FN]);along=np.min([np.linalg.norm(P0-c-np.outer(np.clip((P0-c)@(e-c)/((e-c)@(e-c)),0,1),e-c),axis=1) for c,e in zip(kn[:-1],kn[1:])],0)
top=sm(-.006,.004,P0[:,1]-np.interp(P0[:,2],np.sort(kn[:,2]),kn[np.argsort(kn[:,2]),1]))*(1-sm(.008,.015,P0[:,2]-kn[0,2]));far=smooth((1-top*(1-sm(.012,.023,along)))[:,None],None,8)[:,0]   # the knuckles stay as the joints make them
tipd=(P0-JR['index'][3])@unit(JR['index'][3]-JR['index'][2])                                                     # 0 at the end of the bone of the index finger
so=lambda m,k:smooth(m[:,None],None,k)[:,0]
def dpress(P,part,u,most,far=.026,it=16,calm=10,keep=.0002,miss=0.):   # skin goes one way (u) until it lies on other skin; miss: how far it goes where nothing is met
    N_=np.tile(unit(np.array(u,float)),(nh,1));t=np.arange(.0006,far,.0006);w=np.zeros(nh);I=first[part[first]>.02]
    for k in range(it):
        Q=P+N_*w[:,None];n=normals(Q);tr=cKDTree(Q[first]);gap=np.full(len(I),9.);fc=(n[I]*N_[I]).sum(1)
        for s in t[::-1]:q=Q[I]+N_[I]*s;i=first[tr.query(q)[1]];h=((q-Q[i])*n[i]).sum(1);hit=(h<0)&((N_[I]*n[i]).sum(1)<-.1);gap[hit]=s+h[hit]
        s_=sd2(Q,I,n);v=np.where(gap<8,np.maximum(gap-keep,0),np.where(w[I]<miss,.0012,0))*sm(-.3,.3,fc);v=np.where(s_<0,s_*.6,v);v=np.minimum(v,0) if k>=it-3 else v;z=np.zeros(nh);z[I]=v;z=so(z[first][wk]*part,calm)*.75;w=np.clip(w+z,-.004,most*part)
    return P+N_*so(w,4)[:,None]
def relax(Q,m,rounds,it=4):                                      # smooth the skin of m, then bring out again what went into other skin
    for k in range(rounds):Q=smooth(Q,m,it,.5);n=normals(Q);I=first[m[first]>.05];z=np.zeros(nh);z[I]=sd2(Q,I,n);z=so(z[first][wk],3);Q=Q+unit(smooth(n,None,8))*(z*.75*np.clip(m,0,1))[:,None]
    return Q
def fingers(x,miss=.0025):                                       # all that the fingers do by themselves, wherever the thumb is
    P=pose(x);wi=so(Wd['index'],4);side=(1-sm(.02,.3,Wd['thumb']))*(1-sm(-.735,-.715,P0[:,0]))*far
    Q=swell(P,so(side*(1-wi),10)*(1-nail),.006,calm=10)                                                         # middle, ring and little finger side by side
    ip=so(sm(.3,.8,Wd['index'])*(1-nail)*(1-.6*sm(-.006,0,tipd))*far,10);Q=FU.press(Q,ip,.004,share=.5,far=.02,calm=14,soft=24,it=18);Q=relax(Q,np.clip(so(ip*sm(-.2,.3,-N0[:,1]),4),0,1)*.8,6)
    t=so(np.exp(-((tipd+.003)/.007)**2)*sm(.5,.9,W[:,3])*(1-nail),8);Q=Q+unit(Q-Q[W[:,3]>.9].mean(0))*(t*.0025)[:,None]
    p=so(sm(.35,.75,W[:,1:13].sum(1))*(1-sm(.3,.8,W[:,2]+W[:,3]))*sm(.5,.9,Wd['index']+W[:,0]*.6)*(1-sm(.1,.5,Wd['middle']))*sm(-.1,.35,-N0[:,1]),6);Q=dpress(Q,p,(1,-.4,.3),.010,calm=18,miss=miss);Q=relax(Q,np.clip(p*1.3,0,1)*.7,4,3)   # the inside of its first bone comes down on the rolled tip
    return FU.back_(Q,rots(x),1.)
def thumb_on(Q,web=.018):                                        # the thumb lies on the fingers
    w=so((1-sm(.35,.75,W[:,1:13].sum(1)))*(1-sm(.6,.97,W[:,14]))*(1-sm(.05,.35,W[:,15]))*sm(-.738,-.752,P0[:,0])*sm(-.122,-.105,P0[:,2]),6);Q=dpress(Q,w,(-1,0,.6),web);Q=relax(Q,np.clip(w*1.3,0,1)*.6,3,2)   # the muscle between thumb and index finger
    m=(sm(.3,.8,Wd['thumb'])*(1-nail)+sm(.3,.8,Wd['index']+Wd['middle'])*(1-nail))*(1-sm(.5,.9,W[:,3]+W[:,6]));m=np.clip(m,0,1);T_=Wd['thumb']>.5
    for k in range(44):                                          # both give way until no skin is inside other skin; where less than 3 mm are between them they swell until they touch
        n=normals(Q);z=np.zeros(nh)
        for A_,B_ in((T_,(Wd['index']+Wd['middle'])>.6),((Wd['index']+Wd['middle'])>.6,T_)):
            I=first[A_[first]&(m[first]>.05)];F_=first[B_[first]];d,i=cKDTree(Q[F_]).query(Q[I]);i=F_[i];h=((Q[I]-Q[i])*n[i]).sum(1);near=(h>.0002)&(d<.003)&((n[I]*n[i]).sum(1)<-.3);z[I]=np.where((d<.006)&(h<.0001),np.maximum(h-.0002,-d-.0002),np.where(near&(k<16),(d+.0002)*.5*(1-sm(.002,.003,d)),0))
        z=so(z[first][wk],14 if k<16 else 2);Q=Q+unit(smooth(n,None,4))*(z*(.9 if k<16 else .55)*m)[:,None]
    return Q
def round_tip(Q,R=.012,it=70):                                   # the visible end of the index finger is round, not a sharp point: the fold between its first bone and the palm opens softly round it, the tip gives way
    c=Q[np.argmin(np.linalg.norm(P0-[-.8736,1.3682,-.0781],axis=1))];m=so((1-sm(R*.5,R,np.linalg.norm(Q-c,axis=1)))*((W[:,1]>.3)|(W[:,0]>.5))*(1-sm(.1,.4,W[:,2]+W[:,3]))*(1-nail),2);Q=smooth(Q,m,it,.6)
    for k in range(30):
        n=normals(Q);I=first[W[first,3]>.3];F_=first[(W[first,2]+W[first,3])<.1];d,i=cKDTree(Q[F_]).query(Q[I]);i=F_[i];h=((Q[I]-Q[i])*n[i]).sum(1);z=np.zeros(nh);z[I]=np.where((h<.0003)&(d<.007),h-.0003,0);z=so(z[first][wk],3);Q=Q+unit(smooth(n,None,4))*(z*.7)[:,None]
    return Q
def skin(x):return round_tip(thumb_on(fingers(x)))
if __name__=='__main__':
    F=dict(np.load(HERE+'/fist.npz'));
    if 'fill_65' in F:                                           # its last trace in the pose half (strength .0038 beside .9959) goes into fill_50, so half stays exactly as it was
        for a in('','n_'):F[a+'fill_50']=(F[a+'fill_50']+F.pop(a+'fill_65')*(.0038246/.9959289)).astype('f4')
    J=json.load(open(HERE+'/poses.json'));GR=json.load(open(HERE+'/grips.json'));h=np.load(OUT+'/hands.npz');sn={str(s)[4:-2]:h['SN'][i][:nh].astype('f8') for i,s in enumerate(h['sh']) if str(s).endswith('_r')};f=sm(.702,.715,-P0[:,0])[:,None]
    x=np.array(FIST,float);r=rots(x);away={**r,**{i:np.array(GR['glass']['turn'][i-1]) for i in(13,14,15)}}          # the thumb still away: as in the pose clear of hand_motion
    def put(name,r,Q):
        P,A=pose(r,mats=True);B=FU.bends(r);iA=np.linalg.inv(A[:,:3,:3]);n=N0.copy();d=np.einsum('nij,nj->ni',iA,Q-P)*f
        for i in SH:n=n+sn[next(k for k,v in BI.items() if v==i)]*np.interp(B[i]/(KEYT if i>12 else KEY)[(i-1)%3],SI['x'],SI['y'])
        on={k:strength(k,B) for k in RK if k!=name and k in F};v=strength(name,B)
        for k,q in on.items():d=d-F[k]*q*f;n=n+(F['n_'+k] if 'n_'+k in F else sn[k])*q
        d/=v;d[np.abs(d).max(1)<3e-5]=0;nn=unit(np.einsum('nij,nj->ni',iA,normals(Q)));z=so((np.abs(d).max(1)>0).astype(float),2);F[name]=d.astype('f4');F['n_'+name]=((nn-n)/v*f*np.clip(z*2,0,1)[:,None]).astype('f4')
        print(name,'strength',round(v,3),'most mm %.1f'%(np.linalg.norm(d,axis=1).max()*1000),'points',(np.abs(d).max(1)>0).sum(),'others on',{k:round(q,3) for k,q in on.items() if q>0},'skin in skin, mm',{a:round(float(b),1) for a,b in through(Q).items() if b<-.3})
    for k in('index_roll','fill_fist'):F.pop(k,None);F.pop('n_'+k,None)
    Q=fingers(x);own=np.einsum('nij,nj->ni',np.linalg.inv(pose(x,mats=True)[1][:,:3,:3]),Q-pose(x))*(1-so(Wd['thumb'],4))[:,None];P,A=pose(away,mats=True);put('index_roll',away,P+np.einsum('nij,nj->ni',A[:,:3,:3],own));put('fill_fist',r,round_tip(thumb_on(Q)))
    o=np.array(json.load(open(HERE+'/fist.json'))['fist']);o[:3]=FU.FIST;J['half']={'turn':mats(FU.mix(FU.REST_,rots(o),.5))};J['fist']={'turn':mats(x)};json.dump(J,open(HERE+'/poses.json','w'));np.savez_compressed(HERE+'/fist.npz',**F)
