from base import *; from collections import defaultdict; import struct as st, sys
d,P,PL,B,ID,F,I=load();q0=P[F].copy();q=q0.copy();T=ID[I];M=len(F)
W=np.array(d['sw']).reshape(-1,4)[F];SI=np.array(d['si']).reshape(-1,4)[F];bn=d['bn'];head=np.array([sum(w for w,s in zip(W[k],SI[k]) if bn[s] in('Head',)) for k in range(M)]);neck=np.array([sum(w for w,s in zip(W[k],SI[k]) if bn[s]=='neck_01') for k in range(M)])
adj=defaultdict(set)
for t in T:
    for x,y in((0,1),(1,2),(2,0)): adj[t[x]].add(t[y]);adj[t[y]].add(t[x])
mm=1e-3
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def gs(d,w): return np.exp(-d*d/(2*w*w))
# mirror partner
kl={};
Bk=B[F]
from math import inf
mir=np.zeros(M,int);
for c in range(0,M,500): 
    A=Bk[c:c+500]*[-1,1,1];mir[c:c+500]=((A[:,None]-Bk[None])**2).sum(2).argmin(1)
ear=(np.abs(q[:,0])>.0685)&(q[:,1]>1.608)&(q[:,1]<1.692)&(q[:,2]>-.052)&(q[:,2]<.0)
on=(head+neck>.2)
def add(dx=0,dy=0,dz=0):
    global q
    q=q+np.stack([np.broadcast_to(v,(M,)) for v in(dx,dy,dz)],1)*on[:,None]
def V(): X=np.abs(q[:,0]);return q[:,0],X,np.sign(q[:,0]),q[:,1]-1.6,q[:,2]
# --- nose
x,X,s,u,z=V(); fr=sm(.076,.088,z)
add(dz=(1.9*mm*gs(u-.046,.009)+1.2*mm*gs(u-.034,.006))*gs(x,.0065)*fr)                        # bridge a little higher, straight profile

x,X,s,u,z=V(); tip=gs(x,.008)*gs(u-.0175,.0062)*sm(.094,.101,z)
add(dy=-0.9*mm*tip,dz=-0.5*mm*tip)
al=gs(X-.0145,.0035)*gs(u-.0135,.005)*sm(.08,.086,z); add(dx=-s*0.3*mm*al,dz=0.9*mm*al); x,X,s,u,z=V(); k=gs(X-.0165,.0035)*gs(u-.0095,.0032)*sm(.078,.084,z); add(dx=-s*1.5*mm*k,dy=1.5*mm*k)   # rounder wings
cr=gs(X-.0165,.0022)*gs(u-.0165,.0035)*sm(.078,.083,z); add(dz=-1.0*mm*cr)                              # the fold behind the wing
# --- cheeks, jaw, chin
x,X,s,u,z=V()
k=gs(X-.047,.012)*gs(u-.030,.010)*sm(.02,.05,z); add(dx=s*.8*mm*k,dz=1.3*mm*k)                 # cheekbone
k=gs(X-.046,.011)*gs(u-.000,.012)*sm(.01,.045,z); add(dx=-s*.7*mm*k,dz=-.7*mm*k)               # below it
k=gs(X-.054,.012)*gs(u+.020,.013)*sm(-.03,.0,z)*(1-sm(.04,.065,z)); add(dx=s*1.5*mm*k); k=gs(X-.036,.008)*gs(u+.037,.011)*sm(.0,.03,z)*(1-sm(.07,.085,z)); add(dx=s*2.4*mm*k,dy=-.8*mm*k)   # corner of the jaw
k=gs(X-.027,.012)*gs(u+.046,.010)*sm(.035,.06,z); add(dx=s*1.5*mm*k,dy=-.3*mm*k)               # chin not pointed
k=gs(x,.018)*gs(u+.047,.009)*sm(.05,.07,z); add(dz=.8*mm*k)
# --- under the chin and the throat
x,X,s,u,z=V()
k=gs(x,.024)*gs(u+.066,.010)*gs(z-.024,.014); add(dy=-2.2*mm*k,dz=2.6*mm*k)
# --- neck: slimmer, waisted
x,X,s,u,z=V()
nk=sm(1.482-1.6,1.512-1.6,u)*(1-sm(1.553-1.6,1.585-1.6,u))*(1-sm(.018,.034,z)); add(dx=-x*.06*nk,dz=-(z+.028)*.045*nk)
k=gs(X-.030,.007)*gs(u+.075,.03)*sm(-.02,.005,z)*nk; add(dz=.9*mm*k)                         # the long neck muscle
# --- ears: a little smaller, nearer to the head
x,X,s,u,z=V(); 
def grow(S,n):
    for _ in range(n): S=S|{b for a in S for b in adj[a]}
    return S
E=np.where(ear,1.,0.); wE=E.copy()
for _ in range(3): wE=np.array([max(E[k],np.mean([wE[a] for a in adj[k]])) if adj[k] else 0 for k in range(M)])
base=.0685; add(dx=-s*np.maximum(0,X-base)*.10*wE, dy=-(u-.052)*.10*wE, dz=-(z+.012)*.09*wE)
# --- mouth
x,X,s,u,z=V()
k=gs(x,.0055)*gs(u+.0065,.0035)*sm(.085,.09,z); add(dz=.9*mm*k)                               # middle of the upper lip
k=gs(X-.005,.0025)*gs(u+.0015,.0022)*sm(.084,.09,z); add(dy=.7*mm*k,dz=.3*mm*k)               # the two peaks
k=gs(x,.0018)*gs(u-.0005,.002)*sm(.084,.09,z); add(dy=-.5*mm*k)
k=gs(X-.0225,.004)*gs(u+.010,.004)*sm(.06,.075,z); add(dz=-.6*mm*k)                           # corners sit in the cheek
k=gs(x,.0032)*gs(u-.004,.004)*sm(.085,.091,z); add(dz=-.5*mm*k)
k=gs(X-.0045,.002)*gs(u-.004,.004)*sm(.082,.09,z); add(dz=.35*mm*k)                          # ridges under the nose
k=gs(X-.0225,.0065)*gs(u+.009,.007)*sm(.05,.07,z); add(dy=1.3*mm*k)
k=gs(X-.041,.011)*gs(u-.014,.011)*sm(.03,.05,z); add(dy=.8*mm*k,dz=.7*mm*k)
# --- eyelids: exact places for the rings of points
C=np.array([.03462,1.65613,.05893]);R=.01753
def ball(x,y): 
    r=R*R-(x-C[0])**2-(y-C[1])**2; return C[2]+np.sqrt(np.maximum(r,1e-7))
star=max((k for k in range(M) if q0[k,0]>.02 and 1.64<q0[k,1]<1.67),key=lambda k:len(adj[k]))
rings=[];done={star};cur={star}
for r in range(6):
    nx=set().union(*[adj[k] for k in cur])-done;done|=nx;cur=nx;rings.append(sorted(nx,key=lambda k:-np.arctan2(q0[k,1]-1.6555,q0[k,0]-.0345)))
def order(L,start):   # from the inner corner over the top to the outer corner and back below
    return L
rim={3842:(19.4,56.2),4060:(22.8,58.6),3847:(27.0,60.5),4053:(33.0,61.5),3849:(39.8,61.0),3850:(45.6,59.3),3852:(49.2,57.7),4099:(51.4,56.0),3861:(50.0,53.4),3998:(46.2,50.4),4001:(41.7,48.8),3858:(37.4,48.2),3856:(30.4,48.3),3941:(24.6,49.4),3854:(20.0,50.7),3845:(16.8,52.5)}
cre={4146:(17.6,59.2,74.2),4160:(21.8,62.4,75.3),4154:(26.6,64.5,75.3),4159:(33.3,65.5,74.9),4147:(40.4,65.0,73.8),4155:(46.6,63.1,71.0),4148:(50.6,60.6,67.4),4161:(54.3,56.6,61.6)}
orb={4003:(0,.4,0),4062:(0,.9,.2),4005:(0,1.2,.5),4055:(0,1.3,.7),4006:(0,1.2,.8),4007:(0,.9,.6),4008:(0,.5,.3)}
low={4157:(29.8,44.0,75.1),4149:(38.3,43.8,75.2),4152:(43.0,44.6,74.2),4151:(48.0,47.0,71.0),4150:(23.0,45.2,73.3)}
H={}
for k,(a,b) in rim.items():
    a,b=a*mm,1.6+b*mm;zo=q0[k,2];r=np.hypot(a-C[0],b-C[1])
    zn=ball(a,b)+.0008 if r<.0145 else float(ball(a,b))+.0012 if a>C[0] else zo+(np.array(ball(a,b))-ball(q0[k,0],q0[k,1]))*.35
    H[k]=np.array([a,b,zn])
prs=list(zip(rings[1],rings[0]))
for a in rings[0]:                       # the inside edge follows its neighbour on the rim
    b=min(rings[1],key=lambda k:((q0[k]-q0[a])**2)[:2].sum()); H[a]=q0[a]+(H[b]-q0[b])
for k,v in cre.items(): H[k]=np.array([v[0]*mm,1.6+v[1]*mm,v[2]*mm])
for k,v in low.items(): H[k]=np.array([v[0]*mm,1.6+v[1]*mm,v[2]*mm])
for k,v in orb.items(): H[k]=q[k]+np.array(v)*mm
H[star]=q0[star]
reg=set().union(set(H),*map(set,rings)); reg=sorted(reg); ix={k:i for i,k in enumerate(reg)}; n=len(reg)
outer=set(rings[5]); L=np.zeros((n,n))
for k in reg:
    i=ix[k]
    if k in outer: L[i,i]=0;continue
    a=[b for b in adj[k] if b in ix];L[i,i]=1
    for b in a:L[i,ix[b]]-=1/len(a)
A=L.T@L+1e-9*np.eye(n);rhs=np.zeros((n,3))
for k in reg:
    if k in H: A[ix[k],ix[k]]+=1e4;rhs[ix[k]]=1e4*(H[k]-q[k])
    elif k in outer: A[ix[k],ix[k]]+=1e4
D=np.linalg.solve(A,rhs)
for k in reg:
    q[k]+=D[ix[k]]
    m=mir[k]
    if m!=k and k not in outer or k in H: q[m]=q[k]*[-1,1,1]
# subtle natural asymmetry (under half a millimetre)
u=q[:,1]-1.6;x=q[:,0];z=q[:,2]
q[:,1]+=.35*mm*gs(x-.022,.008)*gs(u+.009,.006)*sm(.06,.075,z)*on
q[:,0]+=.35*mm*gs(x,.012)*gs(u-.016,.008)*sm(.09,.1,z)*on
D=q-q0;D[~on]=0;mv=np.abs(D).max(1)>5e-6
print('moved',mv.sum(),'max mm',np.abs(D).max()*1e3,'lowest y moved',q0[mv,1].min())
np.save('q1.npy',q0+D)
ids=np.where(mv)[0];rl=[k for k in rim];rr=[mir[k] for k in rim]
out=st.pack('<HH',len(ids),len(rl))+np.array(rl+rr,'<u2').tobytes()+ids.astype('<u2').tobytes()+np.round(D[ids]*1e5).astype('<i2').T.tobytes()
open('/home/user/namma-ooru/models/characters/face_w.bin','wb').write(out);print('bytes',len(out))
