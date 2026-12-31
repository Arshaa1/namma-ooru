# triangles -> quads where two triangles make a good one. The rows a modeller drew come back this way
import bpy,bmesh,sys;from lib import *
def quads(P,T,lim=50):
    m=bpy.data.meshes.new('x');m.from_pydata(P.tolist(),[],T.tolist());m.validate();b=bmesh.new();b.from_mesh(m);bmesh.ops.join_triangles(b,faces=b.faces[:],angle_face_threshold=np.radians(40),angle_shape_threshold=np.radians(lim),cmp_seam=False,cmp_sharp=False,cmp_uvs=False,cmp_vcols=False,cmp_materials=False);F=[[v.index for v in f.verts] for f in b.faces];b.free();return [f for f in F if len(f)==4],[f for f in F if len(f)==3]
if __name__=='__main__':
    R='/home/user/namma-ooru/'
    for nm,fn in(('source body woman.glb',R+'models/characters/woman.glb'),):
        g,acc=glb(fn)
        for m in g['meshes']:
            for p in m['primitives']:
                X=acc(p['attributes']['POSITION']).astype(float);T=acc(p['indices']).reshape(-1,3).astype(int);f,i,t,_=weld(X,T);q,r=quads(X[f],t);e,c,_=edges(t);print(nm,m['name'],len(f),'pts',len(t),'tris -> quads',len(q),'left triangles',len(r),'open edges',(c==1).sum(),'valence',np.bincount(np.bincount(e.ravel()))[:12])
    D=load()
    for k in('Body','Hands'):
        m=D[k];f,i,t,_=weld(m['P'],m['T']);q,r=quads(m['P'][f],t);np.savez(k+'_q.npz',P=m['P'][f],f=f,T=t,Q=np.array(q),R=np.array(r));print('master',k,len(f),len(t),'quads',len(q),'left',len(r),'share of triangles in quads %.0f %%'%(200*len(q)/len(t)))
