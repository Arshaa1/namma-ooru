# python hip/seat.py <work folder> : last step on the skin, after chest/shape.py. The buttocks smaller (owner, guide picture 21): about 101 cm round the hips, mostly from the back.
# A line is drawn from the small of the back to the back of the thigh; what stands out behind that line is made smaller by one factor, so the form stays round and flows into back and thigh. A little comes off the sides. Waist, belly, front of the thighs, knees: not one point moves.
# The poses get the change with the skin, turned with the bones. Every pose is then looked at: what the turned change does not do as in standing is set right in the shape of that pose (the strength of the other shapes stays). Sitting keeps its flat part on the seat.
import sys,os;PRE,POSES='sea_','poses2.json';exec(open(os.path.dirname(os.path.abspath(__file__))+'/common.py').read())
F=dict(back=.66,side=.0032);F.update(json.loads(os.environ.get('FORM') or '{}'));GOAL={'1':101.0,'0':99.5,'3':104.3}
n_=len(R0);SEAT=.4625;no=~HP.arm[G] if len(HP.arm)!=nB else ~HP.arm
from scipy.spatial import ConvexHull
def tape(P,y):
    d=P[:,1]-y;t=T[(d[T].min(1)<0)&(d[T].max(1)>0)];t=t[(arm[t]<.01).all(1)];o=[]
    for a,b in((0,1),(1,2),(2,0)):i,j=t[:,a],t[:,b];m=d[i]*d[j]<0;i,j=i[m],j[m];o.append(P[i]+(P[j]-P[i])*(d[i]/(d[i]-d[j]))[:,None])
    q=np.vstack(o)[:,[0,2]];h=q[ConvexHull(q).vertices];return np.linalg.norm(h-np.roll(h,1,0),axis=1).sum()*100
def less(P,k,side):                                               # the change at rest
    x,y,z=P.T;ax=abs(x);free=(arm<.01)
    Y0,Y1=.735,1.075                                              # back of the thigh, small of the back
    zb=lambda yy:np.interp(yy,[Y0,Y1],[zt,zs]);sel=(ax>.03)&(ax<.11)&free;zt=np.quantile(z[sel&(abs(y-Y0)<.012)],.1);zs=np.quantile(z[sel&(abs(y-Y1)<.012)],.1)
    f=sm(Y0,Y0+.07,y)*sm(Y1,Y1-.07,y);ex=np.clip(zb(y)-z+.035,0,None);soft=ex*ex/(ex+.03)                # behind the line, with a soft start 3.5 cm in front of it, so the sides flow
    dz=(1-k)*soft*f*free;dx=-np.sign(x)*side*sm(.09,.15,ax)*sm(.72,.82,y)*sm(1.01,.92,y)*sm(.035,-.02,z)*free
    return np.c_[dx,0*y,dz]
def fit(P,g):
    k=F['back'];top=lambda d:max(tape(P+d,y) for y in np.arange(.83,.93,.01));a=.010*sm(.70,.74,HP.down(P)[:,1])*sm(1.10,1.06,HP.down(P)[:,1])
    for _ in range(9):
        d=less(P,k,F['side']);d=HP.soft(HP.down(d),a)[G]*(np.linalg.norm(d,axis=1)>1e-6)[:,None];t=top(d);k=np.clip(k+(GOAL[g]-t)/100*2.2,.3,1)
    return d,k,t
base,X={},{}
for g in'103':P,_=rest(g);base[g],k,t=fit(P,g);print({'1':'normal','0':'slim','3':'big'}[g],'round the hips %.1f -> %.1f cm, what stands out is kept to %.2f, back point %.1f -> %.1f cm'%(max(tape(P,y) for y in np.arange(.83,.93,.01)),t,k,P[(arm<.01)&(P[:,1]>.75)&(P[:,1]<1.02),2].min()*100,(P+base[g])[(arm<.01)&(P[:,1]>.75)&(P[:,1]<1.02),2].min()*100))
# ---- the poses
JOB={'sit':['fix_seat_l','fix_seat_r'],'squat':['fix_hip_open_l','fix_hip_open_r'],'runstep':['fix_hip_run_l'],'crouch':['fix_hip_low_l'],'kick':['fix_hip_one_l'],'side':['fix_hip_side_l'],'back':['fix_hip_rear_l']}
def see(pose,g):
    M,A,p,nn,st,q=posed(pose,g);d=turnv(A,base[g]);q1=q+d;out_=np.einsum('ij,ij->i',d,HP.normals(HP.down(q))[G]);return M,A,q,d,q1,out_,st
if __name__=='__main__':
    for pose in JOB:
        for g in'103':
            M,A,q,d,q1,o,st=see(pose,g);t=(P0[:,1]>.5)&(arm<.01);i=t&(np.linalg.norm(base[g],axis=1)>.004);v=[HP.down(x) for x in(q,q1)];print('%-8s%s wide %.1f -> %.1f  deep %.1f -> %.1f  in by mm: middle %.1f, most %.1f, outwards %.1f ; volume cm3 %.0f (standing %.0f); lowest %.1f -> %.1f'%(pose,g,np.ptp(q[t,0])*100,np.ptp(q1[t,0])*100,np.ptp(q[t&(P0[:,1]>.8),2])*100,np.ptp(q1[t&(P0[:,1]>.8),2])*100,-o[i].mean()*1000,-o.min()*1000,o.max()*1000,V(*v)*1e6,V(HP.down(rest(g)[0]),HP.down(rest(g)[0]+base[g]))*1e6,q[t,1].min()*100,q1[t,1].min()*100),{k:round(x,2) for k,x in st.items() if k.startswith(('fix_hip','fix_seat'))} if g=='1' else '')
    if os.environ.get('LOOK'):sys.exit()
    # ---- writing it down: rest, sizes, and for each pose its light direction (and for sitting the flat part on the seat)
    SP,SN=w['SP'].astype('f8'),w['SN'].astype('f8');gn=lambda P:HP.normals(HP.down(P))[G];nr={g:gn(rest(g)[0]+base[g])-gn(rest(g)[0]) for g in'103'};half=sm(-.012,.012,P0[:,0]);X={}
    for pose,names in JOB.items():
        two=len(names)==2
        for s_ in('l',) if two else 'lr':
            for g in'103':
                M,A,q,d,q1,o,st=see(pose+('' if s_=='l' else '_r'),g);u,_,v=np.linalg.svd(A[:,:3,:3]);rn=u@v;dp=np.zeros((nB,3))
                if pose=='sit':touch=sm(SEAT+.030,SEAT+.004,q[:,1])*(P0[:,1]>.58)*(arm<.01);e=np.zeros((nB,3));e[:,1]=-np.maximum(d[:,1],0)*touch;q1=q1+e;dp=np.einsum('nij,nj->ni',np.linalg.inv(A[:,:3,:3]),e);print('sit: skin flat on the seat, cm2 in points',int((q[:,1][P0[:,1]>.58]<SEAT+.002).sum()),'->',int((q1[:,1][P0[:,1]>.58]<SEAT+.002).sum()))
                dn=np.einsum('nji,nj->ni',rn,gn(q1)-gn(q))-nr[g];near=np.linalg.norm(base[g],axis=1)>2e-4;dn=HP.soft(HP.down(dn*near[:,None]),np.full(len(HP.down(dn)),.008))[G];dn[np.linalg.norm(dn,axis=1)<.012]=0
                X[g]=(dp,dn) if g=='1' else (dp-X['1'][0],dn-X['1'][1])
                for h in('lr' if two else s_):
                    nm=names[0][:-1]+h;m=(half if h=='l' else 1-half)[:,None] if two else 1;k=si[nm+EXT[g]];z=max(st.get(nm,1.),.5);SP[k][:nB]+=X[g][0]*m/z;SN[k][:nB]+=X[g][1]*m/z
    nn={g:unit(rest(g)[1]+nr[g]*1.) for g in'103'};keep=np.linalg.norm(nr['1'],axis=1)+np.linalg.norm(nr['0'],axis=1)+np.linalg.norm(nr['3'],axis=1)<1e-4
    for g in'103':nn[g]=np.where(keep[:,None],rest(g)[1],nn[g])
    R1,n1=R0.copy(),n0.copy();R1[:nB]+=base['1'];n1[:nB]=nn['1']
    for g in'03':k=si['size'+EXT[g]];SP[k][:nB]+=base[g]-base['1'];SN[k][:nB]=np.where(keep[:,None],SN[k][:nB],nn[g]-nn['1'])
    w.update(R0=R1.astype(w['R0'].dtype),n0=n1.astype(w['n0'].dtype),SP=SP.astype('f4'),SN=SN.astype('f4'));np.savez(out+'/work.npz',**w)
