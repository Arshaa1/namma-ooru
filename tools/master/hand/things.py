# The things for the hands, own simple designs, as short lists of numbers (mm; y is up, the middle of the thing at the bottom is 0). Four kinds of parts:
#  lathe: closed outline [radius, height] turned round the y axis | box: half sizes, round edge, place, turn (degrees about x, y, z) | tube: a line of points with a thickness | plate: outline [z, y] with half its thickness along x | ball: three radii
# dist(parts,p) = how far a point lies outside (metres; under 0 = inside). mesh(parts) = triangles for looking. The test room builds the same parts by itself.
import numpy as np
from scipy.spatial.transform import Rotation as Ro
arc=lambda c,r,a,b,n:[[c[0]+r*np.cos(np.radians(t)),c[1]+r*np.sin(np.radians(t))] for t in np.linspace(a,b,n)]
def loop():                                                      # the handle of the cup: x out of the cup, y up
    q=[[36,90]]+arc((53,76),14,90,0,5)+arc((53,31),14,0,-90,5)+[[36,17]];return [[round(float(a),2),round(float(b),2),0] for a,b in q]
def strap(x):                                                    # one strap of the bag, x = its side; the top runs flat over the fingers
    q=[[-75,300]]+[[a,b] for a,b in arc((-49,518),12,180,90,6)]+[[a,b] for a,b in arc((49,518),12,90,0,6)]+[[75,300]];return [[round(x*(1+4.2*np.clip((500-b)/200,0,1)),2),round(float(b),2),round(float(a),2)] for a,b in q]
THINGS={
 'glass':{'parts':[{'lathe':[[0,0],[28,0],[29.5,1.5],[32,105],[31.4,106.5],[30,105],[27.5,7],[0,6]],'look':'glass'},{'lathe':[[0,6.5],[27.3,7.5],[29,72],[0,72]],'look':'water'}]},
 'cup':{'parts':[{'lathe':[[0,0],[33,0],[37,3],[39,10],[39,103],[38,105],[36,104],[35,10],[0,7]],'look':'red'},{'tube':loop(),'r':4.3,'look':'red'}]},
 'spoon':{'parts':[{'box':[4.2,1.3,56],'round':1.2,'at':[0,0,-50],'look':'steel'},{'box':[2.6,1.3,13],'round':1.2,'at':[0,0,16],'look':'steel'},{'ball':[17,3.4,24],'at':[0,-1,47],'look':'steel'}]},
 'food':{'parts':[{'ball':[11,10.5,11],'at':[0,0,0],'look':'food'}]},
 'knife':{'parts':[{'box':[10.8,11.8,56],'round':9.5,'at':[0,0,0],'look':'wood'},{'box':[8,11.5,6],'round':4,'at':[0,0,59],'look':'steel'},{'plate':[[62,10],[190,9],[206,3],[196,-8],[178,-17],[70,-21],[64,-18]],'half':1.1,'look':'steel'}]},
 'pan':{'parts':[{'box':[11.3,11.8,72],'round':10,'at':[0,0,0],'look':'dark'},{'box':[6,5,20],'round':3,'at':[0,-4,86],'look':'steel'},{'lathe':[[0,-34],[92,-34],[108,8],[111,8],[96,-37],[0,-37]],'at':[0,0,212],'look':'dark'}]},
 'phone':{'parts':[{'box':[35.5,73.5,3.8],'round':3.4,'at':[0,0,0],'look':'dark'},{'box':[33.2,71,.5],'round':.4,'at':[0,0,3.5],'look':'screen'}]},
 'bag':{'parts':[{'box':[52,145,135],'round':14,'at':[0,160,0],'look':'cloth'},{'tube':strap(-5.2),'r':4.6,'look':'strap'},{'tube':strap(5.2),'r':4.6,'look':'strap'}]},
 'box':{'parts':[{'box':[150,80,100],'round':5,'at':[0,80,0],'look':'card'},{'box':[151,1,24],'round':.9,'at':[0,160,0],'look':'tape'}]}}
# The holding points: where the hand takes the thing (mm), and in which plane the thing is its own mirror image (x or z), so that the left hand can take it in the same way. both = held with two hands. shoulder: for Part 2.
POINTS={'glass':([0,62,0],'x'),'cup':([67,53,0],'z'),'spoon':([0,0,-14],'x'),'food':([0,0,0],'x'),'knife':([0,0,0],'x'),'pan':([0,0,0],'x'),'phone':([0,-22,0],'x'),'bag':([0,530,0],'x'),'box':([-150,125,0],'x','both')}
TYPES={'round':'the whole hand round a glass, bottle or ball','fingertip':'small things between thumb, index and middle finger','flat':'a flat thing on the fingers, held at its edges, thumb free','tool':'a handle in the fist, thumb along the top','hook':'a handle or strap over the bent fingers','two-hand':'one thing between two hands','trigger':'for Part 2'}
def frame(q):m=np.eye(4);m[:3,3]=np.array(q.get('at',[0,0,0]))/1000;m[:3,:3]=Ro.from_euler('xyz',q.get('turn',[0,0,0]),degrees=True).as_matrix();return m
def seg2(p,a,b):d=b-a;t=np.clip(((p-a)@d)/max(d@d,1e-18),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)
def poly(p,q):                                                   # signed distance to a closed flat outline
    q=np.asarray(q,float)/1000;d=np.full(len(p),9.);ins=np.zeros(len(p),bool)
    for i in range(len(q)):
        a,b=q[i],q[(i+1)%len(q)];d=np.minimum(d,seg2(p,a,b));c=(a[1]>p[:,1])!=(b[1]>p[:,1]);h=np.divide((b[0]-a[0])*(p[:,1]-a[1]),b[1]-a[1] if b[1]!=a[1] else 1)+a[0];ins^=c&(p[:,0]<h)
    return np.where(ins,-d,d)
def one(q,p):
    m=frame(q);p=(p-m[:3,3])@m[:3,:3]
    if 'lathe' in q:return poly(np.c_[np.hypot(p[:,0],p[:,2]),p[:,1]],q['lathe'])
    if 'box' in q:r=q['round']/1000;e=np.abs(p)-np.array(q['box'])/1000+r;return np.linalg.norm(np.maximum(e,0),axis=1)+np.minimum(e.max(1),0)-r
    if 'tube' in q:L=np.array(q['tube'])/1000;return np.min([seg2(p,a,b) for a,b in zip(L[:-1],L[1:])],0)-q['r']/1000
    if 'plate' in q:d=poly(p[:,[2,1]],q['plate']);e=np.abs(p[:,0])-q['half']/1000;return np.minimum(np.maximum(d,e),0)+np.hypot(np.maximum(d,0),np.maximum(e,0))
    r=np.array(q['ball'])/1000;k=np.linalg.norm(p/r,axis=1);return k*(k-1)/np.maximum(np.linalg.norm(p/r**2,axis=1),1e-9)
def solid(parts):                                               # no hollow: a finger may not slip into a glass
    o=[]
    for q in parts:
        if 'lathe' in q:L=q['lathe'];t=max(b for a,b in L);k=max(i for i,(a,b) in enumerate(L) if b==t);q={**q,'lathe':L[:k+1]+[[0,t]]}
        o.append(q)
    return o
def dist(parts,p):return np.min([one(q,p) for q in parts],0)
def mesh(parts):
    V,I=[],[];n=0
    def add(v,t):
        nonlocal n;V.append(np.asarray(v,float));I.append(np.asarray(t,int)+n);n+=len(v)
    grid=lambda a,b,wrap:[t for i in range(a-1) for j in range(b if wrap else b-1) for t in((i*b+j,i*b+(j+1)%b,(i+1)*b+j),(i*b+(j+1)%b,(i+1)*b+(j+1)%b,(i+1)*b+j))]
    for q in parts:
        m=frame(q)
        if 'lathe' in q:
            L=np.array(q['lathe'],float);L=np.vstack([L,L[:1]]);a=np.linspace(0,2*np.pi,40,endpoint=False);v=[[r*np.cos(t),y,r*np.sin(t)] for r,y in L for t in a];t=grid(len(L),40,True)
        elif 'tube' in q:
            L=np.array(q['tube'],float);v=[];a=np.linspace(0,2*np.pi,12,endpoint=False)
            for i,c in enumerate(L):
                d=L[min(i+1,len(L)-1)]-L[max(i-1,0)];d/=np.linalg.norm(d);u=np.cross(d,[0.3,.2,1]);u/=np.linalg.norm(u);w=np.cross(d,u);v+=[c+q['r']*(np.cos(s)*u+np.sin(s)*w) for s in a]
            t=grid(len(L),12,True)
        elif 'plate' in q:
            L=np.array(q['plate'],float);k=len(L);v=[[s*q['half'],y,z] for s in(-1,1) for z,y in L];t=[(0,i,i+1) for i in range(1,k-1)]+[(k,k+i+1,k+i) for i in range(1,k-1)]+[x for i in range(k) for x in((i,(i+1)%k,k+i),((i+1)%k,k+(i+1)%k,k+i))]
        else:
            a=np.linspace(-90,90,17);b=np.linspace(0,360,32,endpoint=False);s=np.array([[np.cos(np.radians(i))*np.cos(np.radians(j)),np.sin(np.radians(i)),np.cos(np.radians(i))*np.sin(np.radians(j))] for i in a for j in b]);t=grid(17,32,True)
            if 'ball' in q:v=s*q['ball']
            else:v=np.sign(np.round(s,6))*(np.array(q['box'])-q['round'])+s*q['round']
        add(np.asarray(v,float)/1000@m[:3,:3].T+m[:3,3],t)
    return np.vstack(V),np.vstack(I)
