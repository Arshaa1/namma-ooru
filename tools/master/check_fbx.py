# python check_fbx.py <file.fbx|glb> <work folder> <captured folder> : opens the file in an empty Blender, puts her in every approved pose, measures against the approved poses (<work folder>/target:
# the game's body with the flat feet of the owner's OK, soles on 0). Then once more against the raw game, moved up as she was set down, leaving out what was changed on purpose: the feet (standing) and the hips (half way down)
import bpy,sys,json,numpy as np,mathutils
f,out,cap=sys.argv[-3:];bpy.ops.wm.read_factory_settings(use_empty=True)
(bpy.ops.import_scene.fbx if f.endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=f);arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];B=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('Body')][0];w=np.load(out+'/work.npz');wj=json.load(open(out+'/work.json'));names=[b[0] for b in wj['bones']];keys=B.data.shape_keys.key_blocks
print('opened: bones',len(arm.data.bones),'missing',[n for n in names if n not in arm.data.bones],'shapes',len(keys)-1,'missing',[s for s in w['sh'] if s not in keys],'materials',[m.name for m in B.data.materials],'pictures',[(i.name,tuple(i.size)) for i in bpy.data.images if i.size[0]],'triangles',{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.data.objects if o.type=='MESH' and o.find_armature()})
if arm.animation_data:arm.animation_data.action=None
for o in bpy.data.objects:
    if o.type=='MESH' and o.data.shape_keys and o.data.shape_keys.animation_data:o.data.shape_keys.animation_data_clear()
C=mathutils.Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)));Ci=C.inverted();aw=arm.matrix_world;rest={b.name:(aw@b.matrix_local) for b in arm.data.bones};NI=np.linalg.inv(w['N'])
for i,s in enumerate(w['st']):
    for k in keys:k.value=0
    for k,v in wj['weights'][s].items():
        if k in keys:
            if v>1:keys[k].slider_max=2
            keys[k].value=v
    D={n:C@mathutils.Matrix((w['L'][i][j]@NI[j]).tolist())@Ci for j,n in enumerate(names)}
    for b in arm.pose.bones:
        L=arm.data.bones[b.name];M=D[b.name]@rest[b.name];local=(aw.inverted()@M);p=b.parent
        rl=(arm.data.bones[p.name].matrix_local.inverted()@L.matrix_local) if p else L.matrix_local;pm=(aw.inverted()@D[p.name]@rest[p.name]) if p else mathutils.Matrix.Identity(4);b.matrix_basis=rl.inverted()@pm.inverted()@local
    bpy.context.view_layer.update();e=B.evaluated_get(bpy.context.evaluated_depsgraph_get());m=e.data;v=np.empty(len(m.vertices)*3,'f4');m.vertices.foreach_get('co',v);v=v.reshape(-1,3);W=np.array(e.matrix_world);v=v@W[:3,:3].T+W[:3,3];v=np.c_[v[:,0],v[:,2],-v[:,1]];g=np.concatenate([np.fromfile(f'{out}/target/{s}.{k}.p.raw','f8').reshape(-1,3) for k in('body','ear','toe','nail')])
    if len(v)<len(np.unique(w['IX'])):                                # a lighter version: its points are some of hers
        from scipy.spatial import cKDTree
        d=np.sort(cKDTree(g).query(v)[0])*1000;print(s,'points of hers within 0.01 mm: %d of %d'%((d<.01).sum(),len(d)));continue
    u=np.unique(w['IX']);n=(u<len(g)).sum();d=np.linalg.norm(v[:n]-g[u[:n]],axis=1);raw=np.concatenate([np.fromfile(f'{cap}/{s}.{k}.p.raw','f8').reshape(-1,3) for k in('body','ear','toe','nail')])[u[:n]]
    r=w['R0'][u[:n]];wr=np.abs(r[:,0])>.6715;print(s,'last 3 cm before the hand, laid again in the hand round: worst mm %.2f'%(d[wr].max(initial=0)*1000));d=np.where(wr,0,d);up=np.median((v[:n]-raw)[:,1]);keep=r[:,1]>.16 if s.startswith('stand') else (r[:,1]>1.10)|(r[:,1]<.55) if s.startswith('half') else r[:,1]>-9;e=np.linalg.norm(v[:n]-raw-[0,up,0],axis=1)[keep&~wr]
    print(s,'against the approved pose: worst mm %.4f'%(d.max()*1000),'| against the raw game, %.2f mm higher, %s: worst mm %.4f'%(up*1000,'without the feet' if s.startswith('stand') else 'without the hips' if s.startswith('half') else 'all of her',e.max()*1000))
