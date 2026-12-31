# python fbx.py <in.glb> <out.fbx> : the FBX copy, made with Blender (pip install bpy)
import bpy,sys
src,dst=sys.argv[-2:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src,bone_heuristic='BLENDER',import_pack_images=True)
for o in list(bpy.data.objects):
    if o.type=='MESH' and not o.find_armature(): bpy.data.objects.remove(o)      # the importer's own little helper shape for bones
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];print('bones',len(arm.data.bones),'meshes',[(o.name,len(o.data.vertices),len(o.data.shape_keys.key_blocks)-1 if o.data.shape_keys else 0) for o in bpy.data.objects if o.type=='MESH'],'actions',len(bpy.data.actions))
for o in bpy.data.objects:
    if o.name.endswith('.001'): o.name=o.name[:-4]
if arm.animation_data: arm.animation_data.action=None
for b in arm.pose.bones: b.matrix_basis.identity()
import tempfile,os
tmp=tempfile.mkdtemp()                                           # the pictures get real file names, or other programs do not know what they are
for i in list(bpy.data.images):
    if not i.size[0]: continue
    j=i.file_format=='JPEG';n=i.name.split('.')[0]+('.jpg' if j else '.png');f=os.path.join(tmp,n);open(f,'wb').write(bytes(i.packed_file.data));k=bpy.data.images.load(f);k.colorspace_settings.name=i.colorspace_settings.name;i.user_remap(k);bpy.data.images.remove(i);k.name=n
rough={}
for i in bpy.data.images:                                        # FBX knows no packed picture: the roughness (its green) goes in as a grey picture of its own
    if not('orm' in i.name): continue
    from PIL import Image as P
    m_='Hands' if 'hands' in i.name else 'Skin';f=os.path.join(tmp,m_.lower()+'_roughness.jpg');P.open(os.path.join(tmp,i.name)).convert('RGB').split()[1].save(f,quality=94);rough[m_]=bpy.data.images.load(f);rough[m_].colorspace_settings.name='Non-Color'
for m in bpy.data.materials:                                     # the plain numbers say 'matt', for programs that do not read the picture
    if not m.node_tree: continue
    for n in list(m.node_tree.nodes):
        if n.type!='BSDF_PRINCIPLED': continue
        for k,x in(('Roughness',.62 if m.name in('Skin','Hands') else None),('Metallic',0),('Specular IOR Level',.15)):
            i=n.inputs[k]
            for l in list(i.links): m.node_tree.links.remove(l)
            if x is not None and not(m.name=='Eyes' and k!='Metallic'): i.default_value=x
        if m.name in rough: t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=rough[m.name];m.node_tree.links.new(t.outputs['Color'],n.inputs['Roughness'])
print('objects',[(o.name,o.type) for o in bpy.data.objects])
bpy.ops.export_scene.fbx(filepath=dst,object_types={'ARMATURE','MESH'},add_leaf_bones=False,bake_anim=False,mesh_smooth_type='OFF',path_mode='COPY',embed_textures=True,use_armature_deform_only=False,apply_scale_options='FBX_SCALE_UNITS',armature_nodetype='NULL')
