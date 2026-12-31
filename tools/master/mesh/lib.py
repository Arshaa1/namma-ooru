import json,struct,numpy as np,scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
M='/home/user/namma-ooru/master/'
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:];CT={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1),5122:('i2',2),5120:('i1',1)};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def acc(i):
        a=g['accessors'][i];t,s=CT[a['componentType']];k=K[a['type']];n=a['count'];o=np.zeros((n,k))
        def rd(v,off,t,s,k,n):bv=g['bufferViews'][v];st=bv.get('byteStride',0) or s*k;p=bv.get('byteOffset',0)+off;return np.stack([np.frombuffer(B,t,k,p+i*st) for i in range(n)]) if st!=s*k else np.frombuffer(B,t,n*k,p).reshape(n,k)
        if 'bufferView' in a:o=rd(a['bufferView'],a.get('byteOffset',0),t,s,k,n)
        if 'sparse' in a:q=a['sparse'];it,isz=CT[q['indices']['componentType']];ix=rd(q['indices']['bufferView'],q['indices'].get('byteOffset',0),it,isz,1,q['count']).ravel();o=np.array(o,float);o[ix]=rd(q['values']['bufferView'],q['values'].get('byteOffset',0),t,s,k,q['count'])
        o=np.array(o);
        if a.get('normalized'):o=o/np.iinfo(o.dtype).max
        return o
    return g,acc
def load(f=M+'woman_master.glb',shapes=False):
    g,acc=glb(f);nd=g['nodes'];s=g['skins'][0];names=[nd[j]['name'] for j in s['joints']];ib=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float);out={'names':names,'bind':np.linalg.inv(ib),'ib':ib,'g':g,'acc':acc}
    for m in g['meshes']:
        p=m['primitives'][0];a=p['attributes'];o={'P':acc(a['POSITION']).astype(float),'N':acc(a['NORMAL']).astype(float),'UV':acc(a['TEXCOORD_0']).astype(float),'J':acc(a['JOINTS_0']).astype(int),'W':acc(a['WEIGHTS_0']).astype(float),'T':acc(p['indices']).reshape(-1,3).astype(int),'sn':m.get('extras',{}).get('targetNames',[]),'x':m.get('extras',{})}
        if shapes:o['S']={n:acc(t['POSITION']) for n,t in zip(o['sn'],p.get('targets',[]))}
        out[m['name']]=o
    return out
def weld(P,T,d=5):
    _,f,i=np.unique(np.round(P,d),axis=0,return_index=True,return_inverse=True);i=i.ravel();t=i[T];ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]);return f,i,t[ok],ok
def edges(T):
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);s=np.sort(e,1);u,i,c=np.unique(s,axis=0,return_inverse=True,return_counts=True);return u,c,i.ravel()
def comps(n,e):return connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False)
