"""In a new background Blender process, supply a new folder after --.
Import and inspect all leaf corners. Export a skinned mesh FBX and reopen.
"""
import sys,json,math
from pathlib import Path
import bpy, numpy as np
from mathutils import Vector
base=Path(__file__).parent
sys.path.insert(0,str(base))
from Audit import read,slerp,pose,seam
dst=Path(sys.argv[sys.argv.index('--')+1]).resolve()
dst.mkdir(parents=True,exist_ok=True)
if any(dst.iterdir()):raise ValueError('Supply an empty output directory')
def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    scene.render.fps=60
    scene.render.fps_base=1.
    scene.frame_start=1
    scene.frame_end=121
    return scene
def goto(t):
    t=float(t)
    bpy.context.scene.frame_set(int(t),subframe=t-int(t))
    bpy.context.view_layer.update()
def xyz(ob):
    obj=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    v=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
    obj.data.vertices.foreach_get('co',v)
    M=np.array(obj.matrix_world)
    w=v.reshape(-1,3)@M[:3,:3].T+M[:3,3]
    # Blender (x,y,z) -> source glTF (x,z,-y)
    return w[:,[0,2,1]]*[1,1,-1]
parts,T,Q,im=read((base/'Autumn.glb').read_bytes())
def inspect(label):
    sc=bpy.context.scene
    print([(o.name,o.type,len(o.data.vertices) if o.type=="MESH" else "") for o in sc.objects])
    mesh,=[o for o in sc.objects if o.type=='MESH']
    arm,=[o for o in sc.objects if o.type=='ARMATURE']
    att=mesh.data
    att.calc_loop_triangles()
    assert len(att.loop_triangles)==3656 and len(arm.data.bones)==38
    assert arm.animation_data and arm.animation_data.action
    a,b=map(float,arm.animation_data.action.frame_range)
    print(label,mesh.name,len(att.vertices),len(arm.data.bones),a,b)
    assert abs((b-a)-120)<.001
    goto(b)
    pv=xyz(mesh)
    # Match the preserved corners by joint name and nearest rest position.
    weights={}
    for v in att.vertices:
        g=max(v.groups,key=lambda g:g.weight)
        assert g.weight>.9999
        weights.setdefault(mesh.vertex_groups[g.group].name,[]).append(v.index)
    order=[]
    names=['Hub']+['Leaf%02d'%i for i in range(24)]+['Bamboo%02d'%i for i in range(13)]
    for part in parts:
        for j,v in zip(part['JOINTS_0'][:,0],part['POSITION']):
            indices=weights[names[j]]
            pick=int(np.argmin(np.linalg.norm(pv[indices]-v,axis=1)))
            order.append(indices.pop(pick))
    source=np.concatenate([part['POSITION'] for part in parts])
    err=float(np.max(np.linalg.norm(pv[order]-source,axis=-1)))
    print('rest max',err)
    assert err<.00005 and len(set(order))==len(order)==len(att.vertices)
    k=next(i for i,m in enumerate(att.materials) if m.name=='Leaf')
    uv=att.uv_layers.active
    uvmax=0.;cnt=0
    for face in att.polygons:
        if face.material_index!=k:continue
        for j in face.loop_indices:
            i=order[:96].index(att.loops[j].vertex_index)
            u,v=uv.data[j].uv
            uvmax=max(uvmax,float(max(abs(np.array((u,1-v))-parts[0]['TEXCOORD_0'][i])*[2048,1024])))
            cnt+=1
    assert uvmax<.005 and cnt==144
    peak=key=seam_mm=0.
    for f in range(241):
        goto(a+f*.5)
        x=xyz(mesh)[order]
        rot=slerp(T,Q,f/120)
        y=np.concatenate([pose(p,rot) for p in parts])
        error=float(np.linalg.norm(y-x,axis=1).max())*1000
        if f%2==0:key=max(key,error)
        gap=float(np.max(seam(x[:96])))
        peak=max(peak,error)
        seam_mm=max(seam_mm,gap)
    print('max mm',key,peak,seam_mm)
    return dict(source=label,frames=[a,b],names=sorted(weights),vertices=len(att.vertices),
        corners=cnt,uv_max_px=uvmax,unique_indices=len(set(order)),rest_max_mm=err*1000,
        compared=241*len(order),max_key_mm=key,max_including_subsamples_mm=peak,max_seam_mm=seam_mm)
sc=start()
assert bpy.ops.import_scene.gltf(filepath=str(base/'Autumn.glb'),merge_vertices=False,disable_bone_shape=True,import_pack_images=True)=={'FINISHED'}
glb=inspect("Autumn.glb")
sc.frame_start=int(glb['frames'][0]);sc.frame_end=int(glb['frames'][1])
goto(sc.frame_end-12)
for ob in sc.objects:
    ob.select_set(False)
    if ob.type=='ARMATURE':ob.show_in_front=False
for i in bpy.data.images:
    if i.type=='IMAGE' and i.size[0]==2048:
        if not i.packed_file:i.pack()
        i.filepath_raw='//Autumn.png'
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            v=a.spaces.active
            v.region_3d.view_distance=.9
            v.region_3d.view_location=(0,0,.126)
            v.region_3d.view_rotation=Vector((.06,1,-.025)).to_track_quat('-Z','Y')
            v.shading.color_type='TEXTURE'
            v.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(dst/'Autumn.blend'),relative_remap=False,compress=True)
# Interchange demonstration. Do not infer final engine material bindings.
assert bpy.ops.export_scene.fbx(filepath=str(dst/'Autumn.fbx'),object_types={'ARMATURE','MESH'},
    apply_unit_scale=True,apply_scale_options='FBX_SCALE_UNITS',axis_forward='-Z',axis_up='Y',
    use_triangles=True,add_leaf_bones=False,use_armature_deform_only=False,
    bake_anim=True,bake_anim_use_all_actions=False,bake_anim_use_nla_strips=False,
    bake_anim_step=1.,bake_anim_simplify_factor=0.,mesh_smooth_type='FACE',
    path_mode='STRIP')=={'FINISHED'}
start()
assert bpy.ops.import_scene.fbx(filepath=str(dst/'Autumn.fbx'),use_image_search=False,anim_offset=0)=={'FINISHED'}
fbx=inspect("Autumn.fbx")
(dst/'DCC.json').write_text(json.dumps(dict(blender=bpy.app.version_string,glb=glb,fbx=fbx),indent=2),encoding='utf8')
assert all(q['max_seam_mm']<.1 and q['max_including_subsamples_mm']<.1 for q in (glb,fbx))
