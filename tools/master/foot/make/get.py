import bpy,numpy as np,glob,sys
f=glob.glob('../hbm/*/*.blend')[0]
with bpy.data.libraries.load(f) as (a,b):b.objects=['GEO-body_female_realistic'];print([o for o in a.objects if 'foot' in o.lower()][:20])

o=b.objects[0];bpy.context.collection.objects.link(o);m=o.modifiers[0]
for lv in range(4):
    m.levels=lv;m.render_levels=lv;bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    P=np.zeros(len(e.vertices)*3,'f4');e.vertices.foreach_get('co',P);P=P.reshape(-1,3);n=np.zeros(len(e.polygons),int);e.polygons.foreach_get('loop_total',n);L=np.zeros(len(e.loops),int);e.loops.foreach_get('vertex_index',L);U=np.zeros(len(e.loops)*2,'f4');e.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2)
    P=np.c_[P[:,0],P[:,2],-P[:,1]];st=np.r_[0,np.cumsum(n)[:-1]];z=np.minimum.reduceat(P[L][:,0],st);y=np.maximum.reduceat(P[L][:,1],st);ok=(z>0)&(y<.30)
    F=[L[a:a+k] for a,k in zip(st[ok],n[ok])];print(lv,len(P),'left foot faces',len(F),{len(x) for x in F});Q=np.array([x for x in F if len(x)==4]);UQ=np.array([U[a:a+4] for a,k in zip(st[ok],n[ok]) if k==4]);R=[x for x in F if len(x)==3]
    u,i=np.unique(Q,return_inverse=True);np.savez(f'cc{lv}.npz',P=P[u],Q=i.reshape(-1,4),U=UQ,tri=len(R),src=u)
