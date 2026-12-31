import flow;from flow import *
D=flow.D;H,C=hers(),cc();J=dict(zip(D['names'],D['bind'][:,:3,3]));s=C[4];z=np.load('GEO-body_female_realistic.eye.L.npz')['P'];print('cc0 eye',(P_:=np.c_[z[:,0],z[:,2],-z[:,1]]).mean(0)*s, 'her eye',J['eye_l'])
off=(-np.load('GEO-body_female_realistic.npz')['P'][:,2].min())*0
ce=P_.mean(0)*s+[0,0,0]
def rings(P,L,c,ax,r0,r1):                                       # closed rows going once round an opening, by size
    n=0;ax=u(np.array(ax,float));a=u(np.cross(ax,[0,1,.1]));b=np.cross(ax,a)
    for cl,p in L:
        if not cl or len(p)<9:continue
        d=P[p]-c;r=np.hypot(d@a,d@b)
        if r.max()<r1 and r.min()>r0 and np.abs(d@ax).max()<.05:
            w=np.unwrap(np.arctan2(d@a,d@b));n+=abs(w[-1]-w[0])>4.5
    return n
out={}
for nm,(P,Q,R,T,_) in (('her',H),('cc0',C)):
    L,E,nb=loops(P,Q,R);val=np.array([len(x) for x in nb]);her=nm=='her';x=np.abs(P[:,0]);y=P[:,1];zz=P[:,2];n_=np.linalg.norm
    ey=np.array([J['eye_l'][0],J['eye_l'][1],J['eye_l'][2]+.01]) if her else ce+[0,0,.01];pp=np.c_[x,y,zz]
    fr=zz>(-.02 if her else .06);mo=np.array([0,1.548,.02]) if her else None
    if not her:                                                    # mouth of the CC0 head: the lips come out most between chin and nose
        k=(x<.006)&(y>1.44*s)&(y<1.5*s)&(zz>.1);q=P[k];mo=np.array([0,np.median(q[:,1]),q[:,2].max()-.01]);print('mouth cc0',mo)
    hip=J['thigh_l'] if her else np.array([.09,.87,0])*s;kn=(J['calf_l'] if her else np.array([.112,.46,-.015])*s)[1]
    A={'eyelids':(n_((pp-ey)*[1,1,.6],axis=1)<.026)&fr,'mouth':(n_((P-mo)*[1,1.2,.6],axis=1)<.035),'hands':(x>.71) if her else ((x>.33*s)&(y<.85*s)&(y>.66*s)),
     'hips and inner thigh':(y>hip[1]-.18)&(y<hip[1]+.08)&(x<.22)&(zz>hip[2]),'buttocks':(y>hip[1]-.12)&(y<hip[1]+.12)&(x<.22)&(zz<=hip[2]),'toes':(y<.06)&(zz>(.075 if her else .10*s))&(x<.25)}
    rim=np.zeros(len(P),bool)
    for a,b in E:
        if len(E[(a,b)])<2:rim[[a,b]]=True
    for k,m in A.items():S,_=stats(P,Q,R,T,m);S['poles']=round(100*float((val[m&~rim]!=4).mean()),1);out[k,nm]=S
    out['eyelids',nm]['rings']=rings(P,L,ey,[0,0,1],.006,.034);out['mouth',nm]['rings']=rings(P,L,mo,[0,0,1],.004,.05)
    # rows round the top of the leg, and round one finger
    c=hip-[0,.13,0];out['hips and inner thigh',nm]['rings']=sum(1 for cl,p in L if cl and len(p)>9 and np.ptp(P[p][:,1])<.12 and hip[1]-.26<P[p][:,1].mean()<hip[1]+.0 and (P[p][:,0]>-.005).all() and np.ptp(P[p][:,0])>.1)
    f=[p for cl,p in L if cl and 6<len(p)<60 and A['hands'][p].all() and (P[p][:,0]>0).all() and n_(P[p]-P[p].mean(0),axis=1).max()<.016];out['hands',nm]['rings']=len(f)
    t=[p for cl,p in L if cl and 6<len(p)<60 and A['toes'][p].all() and (P[p][:,0]>0).all() and n_(P[p]-P[p].mean(0),axis=1).max()<.02];out['toes',nm]['rings']=len(t)
for k in dict.fromkeys(a for a,_ in out):print(k);[print('   ',n,out[k,n]) for n in('her','cc0')]
# overlaps and holes of the CC0 body
import bpy;from mathutils.bvhtree import BVHTree
P,Q,R,T,_=C;v=BVHTree.FromPolygons(P.tolist(),T.tolist());pr=[(a,b) for a,b in v.overlap(v) if a<b and not set(T[a])&set(T[b])];e,c,_=edges(T);print('cc0 body: pieces',comps(len(P),e)[0],'open edges',(c==1).sum(),'3+ faces',(c>2).sum(),'self crossings',len(pr),np.unique(np.round(P[T[[a for a,_ in pr]]].mean(1),1),axis=0,return_counts=True) if pr else '')
