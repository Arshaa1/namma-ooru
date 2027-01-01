# skin through the leggings near the ankle, and how level the hem is against the lower leg; poke.py port part parts
import sys,json,urllib.request,base64,numpy as np
from scipy.spatial import cKDTree
def ev(p,js):return json.loads(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{p}/eval',data=js.encode()),timeout=110).read().decode())
p,i0,n0=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]);pass
JS="R.resize(0);R.go('%s');for(let i=0;i<12;i++)R.step(.3,1e9);R.scene.updateMatrixWorld(true);const v=new R.THREE.Vector3(),o={};for(const m of R.meshes){if(!m.isSkinnedMesh||m.userData.fine||!m.visible)continue;const k=m.userData.kind,g=m.geometry.attributes.position,c=/skin/.test(k)?'s':/egg|pants/i.test(m.name+k)?'c':0;if(!c)continue;const a=[];for(let i=0;i<g.count;i++){const y=g.getY(i);if(y>.19||y<.06||Math.abs(g.getX(i))>.3)  {if(c=='c')a.push(9,9,9,9,9,9);continue}m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);a.push(g.getX(i),y,g.getZ(i),v.x,v.y,v.z)}const b=new Uint8Array(new Float32Array(a).buffer);let s='';for(let i=0;i<b.length;i+=30000)s+=String.fromCharCode(...b.subarray(i,i+30000));(o[c]??=[]).push(btoa(s));if(c=='c')o.ix=[...m.geometry.index.array]}const B={};for(const s of 'lr'){const a=R.bone['calf_'+s].getWorldPosition(v).toArray(),f=R.bone['foot_'+s].getWorldPosition(v).toArray();B[s]=[a,f]}return [o,B]"
D=lambda L:np.vstack([np.frombuffer(base64.b64decode(x),'f4').reshape(-1,6) for x in L]).astype(float)
for k in ev(p,"return Object.keys(R.POSES)")[i0::n0]:
    o,B=ev(p,JS%k);s=D(o['s']);c=D(o['c'][-1:]);t=np.array(o['ix']).reshape(-1,3);t=t[(c[t][:,:,1]<1).all(1)];out=[]
    X=c[:,3:];kk=np.unique(np.round(c[:,:3],5),axis=0,return_inverse=True)[1].ravel();n=np.zeros((kk.max()+1,3));x=X[t];cr=np.cross(x[:,1]-x[:,0],x[:,2]-x[:,0])
    for a in range(3):np.add.at(n,kk[t[:,a]],cr)
    n/=np.linalg.norm(n,axis=1)[:,None]+1e-20
    e=np.sort(kk[np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]])],1);u,q=np.unique(e,axis=0,return_counts=True);b=np.unique(u[q==1]);at=np.zeros(kk.max()+1,int);at[kk]=np.arange(len(c));hem=at[b];hem=hem[c[hem,1]<.12]
    for side,g in(('l',1),('r',-1)):
        a,f=map(np.array,B[side]);ax=(a-f)/np.linalg.norm(a-f);h=hem[c[hem,0]*g>0];H=(X[h]-f)@ax;u1=np.cross(ax,[1,0,0]);u1/=np.linalg.norm(u1);u2=np.cross(ax,u1)
        tr=X[t[(c[t][:,:,0]*g>0).all(1)]];S=s[s[:,0]*g>0][:,3:];hh=(tr-f)@ax;n=0;mx=0;hs=(S-f)@ax
        for y in np.arange(H.min()+.004,.105,.004):
            K=(hh.min(1)<y)&(hh.max(1)>y);q=tr[K]-f;z=hh[K]-y;P=[]
            for l,r in((0,1),(1,2),(2,0)):
                o_=z[:,l]*z[:,r]<0;e_=np.full((len(q),3),np.nan);w=z[o_,l]/(z[o_,l]-z[o_,r]);e_[o_]=q[o_,l]*(1-w)[:,None]+q[o_,r]*w[:,None];P.append(e_)
            P=np.stack(P,1);nn=np.isnan(P[:,:,0]);A_=np.where(nn[:,:1],P[:,1],P[:,0]);C_=np.where(nn[:,2:],P[:,1],P[:,2]);to=lambda v:np.c_[v@u1,v@u2];A2,C2=to(A_),to(C_);ce=(np.nanmin(A2,0)+np.nanmax(A2,0))/2;A2-=ce;C2-=ce
            L=S[np.abs(hs-y)<.002]-f;L=to(L)-ce
            for v in L:
                rr=np.hypot(*v);d=v/rr;kk2=C2-A2;den=d[0]*kk2[:,1]-d[1]*kk2[:,0];w=(A2[:,0]*kk2[:,1]-A2[:,1]*kk2[:,0])/den;gg=(A2[:,0]*d[1]-A2[:,1]*d[0])/den;ok=(gg>-1e-3)&(gg<1.001)&(w>0)
                if ok.any() and rr-w[ok].max()>.0002:n+=1;mx=max(mx,rr-w[ok].max())
        out.append('%s hem %.1f..%.1f mm, skin out %d, most %.2f mm'%(side,H.min()*1000,H.max()*1000,n,mx*1000))
    print(k.ljust(12),' | '.join(out),flush=True)
