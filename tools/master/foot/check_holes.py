# python check_holes.py <work folder>/out : open edges of the skin around feet and ankles, for the full mesh and every light one (points in the same place count as one)
import sys,json,numpy as np
O=sys.argv[1];w=np.load(O+'/work.npz');R=w['R0'];k=np.unique(R.round(5),axis=0,return_inverse=True)[1].ravel();at=np.zeros(k.max()+1,int);at[k]=np.arange(len(R));L=json.load(open(O+'/lod.json'));L['master']={'body':w['IX']}
for n,l in L.items():
    t=k[np.array(l['body']).reshape(-1,3).astype(int)];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])];e=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);y=R[at[u],1].max(1);b=(c==1)&(y<.4);print(n,'open edges below 40 cm:',b.sum(),R[at[u[b][:4]]].round(3).tolist() if b.any() else '','edges with 3 or more:',((c>2)&(y<.4)).sum())
