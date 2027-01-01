# python check.py <ports of weapon_fit/probe.js, before and now> [sizes] : both knees in the REAL room, the thigh still and the knee bent in steps of 10 degrees, 0 to 140, in the leggings. Numbers only:
#  front: the sharpest corner (angle between two neighbouring triangles) from the kneecap to both sides; back: the same in the fold behind the knee; light: how far the light direction is off the surface, 99 of 100 points;
#  in: how deep thigh and calf go into each other (mm); round the leg: cm at the knee (in the line of the fold) and 7, 10, 14 cm above and below it
import sys,json,numpy as np,urllib.request
from concurrent.futures import ThreadPoolExecutor as TP
from scipy.spatial import ConvexHull,cKDTree
ask=lambda p,q:json.loads(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{p}/eval',data=q.encode()),timeout=115).read())
JS="""R.resize(%s);R.life(0);R.go('stand');for(let i=0;i<3;i++)R.step(5,1e9);const T=R.THREE,V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),o={f:[]},x=R.parts.find(x=>x.name==='Leggings'),m=x.meshes[0],n=x.p0.length/3;o.p0=Array.from(x.p0);o.i=Array.from(m.geometry.index.array);
const W=(b)=>R.bone[b].getWorldPosition(V()),st={};for(const s of ['l','r']){const c=R.bone['calf_'+s];st[s]=[c.quaternion.clone(),c.getWorldQuaternion(Q()),c.parent.getWorldQuaternion(Q())]}
const now=(s)=>{const a=W('calf_'+s).sub(W('thigh_'+s)),b=W('foot_'+s).sub(W('calf_'+s));return a.angleTo(b)*180/Math.PI};
for(const a of %s){for(const s of ['l','r']){const c=R.bone['calf_'+s];let d=a;for(let k=0;k<3;k++){c.quaternion.copy(st[s][2].clone().invert().multiply(Q().setFromAxisAngle(V().set(1,0,0),d*Math.PI/180)).multiply(st[s][1]));R.scene.updateMatrixWorld(true);if(k<2)d+=a-R.bend('calf_'+s)}}
R.shapes();for(const p of R.parts)R.wear(p,R.strengths,1);R.scene.updateMatrixWorld(true);const P=[],N=[],v=V(),G=m.geometry.attributes.normal,sk=m.skeleton;for(let i=0;i<n;i++){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);P.push(Math.round(v.x*1e6),Math.round(v.y*1e6),Math.round(v.z*1e6))}
o.f.push({a,P,N:R.lightOf?null:null,bend:[R.bend('calf_l'),R.bend('calf_r')],K:['l','r'].map(s=>[W('calf_'+s).toArray(),W('thigh_'+s).toArray(),W('foot_'+s).toArray()])})}R.resize(0);R.go('stand');return o"""
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def cut(P,t,c,n,keep):
    d=(P-c)@n;m=(d[t].min(1)<0)&(d[t].max(1)>=0);s=[]
    for tr in t[m]:
        for a,b in((0,1),(1,2),(2,0)):
            i,j=tr[a],tr[b]
            if (d[i]<0)!=(d[j]<0):s.append(P[i]+(P[j]-P[i])*(d[i]/(d[i]-d[j])))
    s=np.array(s).reshape(-1,3);s=s[keep(s-c)];u=unit(np.cross(n,[1.,0,0]));q=np.c_[s[:,0],s@u];return ConvexHull(q).area*100 if len(q)>3 else 0
def work(p,z,A):
    o=ask(p,JS%(z,json.dumps(A)));p0=np.array(o['p0']).reshape(-1,3);I=np.array(o['i']).reshape(-1,3);_,f,w=np.unique(p0.round(6),axis=0,return_index=True,return_inverse=True);w=w.ravel();T=w[I];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];B=p0[f];out=[]
    E={}
    for i,t in enumerate(T):
        for a in range(3):e=(min(t[a],t[(a+1)%3]),max(t[a],t[(a+1)%3]));E.setdefault(e,[]).append(i)
    ed=np.array([[*e,*v] for e,v in E.items() if len(v)==2])
    for fr in o['f']:
        P=np.array(fr['P']).reshape(-1,3)[f]/1e6
        for si,s in enumerate('lr'):
            g=1 if s=='l' else -1;K,H,F=(np.array(x) for x in fr['K'][si]);L=(B[:,0]*g>0)&(B[:,1]<.72)&(B[:,1]>.14);t=T[L[T].all(1)];c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);n=unit(c);e=ed[L[ed[:,:2]].all(1)];mid=B[e[:,:2]].mean(1);near=abs(mid[:,1]-.50)<.11;ang=np.degrees(np.arccos(np.clip((n[e[:,2]]*n[e[:,3]]).sum(1),-1,1)));front=mid[:,2]>-.075
            th,ca=unit(K-H),unit(F-K);hinge=unit(np.cross(th,ca)) if np.linalg.norm(np.cross(th,ca))>.02 else np.array([1.,0,0]);h=unit(ca-th) if fr['a']>12 else np.array([0,0,-1.]);back=unit(ca-th)        # the fold: the plane half-way between thigh and calf, h: to the back
            up=unit(th*1.+ca*1.);vol=(P[T[:,0]]*c).sum(1)
            vn=np.zeros_like(P);[np.add.at(vn,T[:,a],c) for a in range(3)];vn=unit(vn);a_=np.nonzero(L&(B[:,1]>.53))[0];b_=np.nonzero(L&(B[:,1]<.47))[0];deep=0
            for x,y in((a_,b_),(b_,a_)):
                d,i=cKDTree(P[y]).query(P[x],k=3);sd=((P[x][:,None]-P[y[i]])*vn[y[i]]).sum(2).max(1);k=d[:,0]<.02;deep=max(deep,-sd[k].min() if k.any() else 0)
            r=[cut(P,t,K,up,lambda q:(q@back<.09)&(q@back>-.12))]
            for u in(.07,.10,.14):r.append(cut(P,t,K-th*u,th,lambda q:np.linalg.norm(q,axis=1)<.13))
            for u in(.07,.10,.14):r.append(cut(P,t,K+ca*u,ca,lambda q:np.linalg.norm(q,axis=1)<.11))
            out.append((fr['a'],s,fr['bend'][si],ang[near&front].max(),ang[near&~front].max(),max(0,deep*1000),r))
    return out
if __name__=='__main__':
    PT=[int(x) for x in sys.argv[1].split(',')];A=[7.3]+list(range(10,150,10))
    for z in [int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '0,-1,1').split(',')]:
        with TP() as e:R=list(e.map(lambda p:work(p,z,A),PT))
        print('size',z,'| angle leg | '+' | '.join('%d: front back, in mm, knee  +7 +10 +14  -7 -10 -14'%p for p in PT))
        for k in zip(*R):
            if k[0][1]=='l' or max(abs(np.array(x[6])-np.array(y[6])).max() for x,y in zip(k,(R[i][j-1] for i,j in enumerate([R[0].index(k[0])]*len(R)))))>.15:print('%4d %s | '%(k[0][0],k[0][1])+' | '.join('%3.0f %3.0f %4.1f  '%(x[3],x[4],x[5])+' '.join('%.1f'%q for q in x[6]) for x in k),flush=True)
