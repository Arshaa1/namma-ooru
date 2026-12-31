import bpy,numpy as np,glob
f=glob.glob('../hbm/*/*.blend')[0]
with bpy.data.libraries.load(f) as (a,b):print([o for o in a.objects if 'female' in o.lower() or 'realistic' in o.lower()]);b.objects=[o for o in a.objects if 'body_female_realistic' in o]
for o in b.objects:
    if o.type!='MESH':continue
    m=o.data;print(o.name,len(m.vertices),len(m.polygons),'quads',sum(len(p.vertices)==4 for p in m.polygons),'tris',sum(len(p.vertices)==3 for p in m.polygons),'n',sum(len(p.vertices)>4 for p in m.polygons),[ (x.type,getattr(x,'levels',None),getattr(x,'total_levels',None)) for x in o.modifiers],[g.name for g in o.vertex_groups][:5],o.dimensions[:],[l.name for l in m.uv_layers])
    P=np.array([v.co for v in m.vertices]);n=np.array([len(p.vertices) for p in m.polygons]);L=np.concatenate([list(p.vertices) for p in m.polygons]);np.savez(o.name+'.npz',P=P,n=n,L=L)
