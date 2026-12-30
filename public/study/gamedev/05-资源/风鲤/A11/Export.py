"""blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Export.py -- EmptyDirectory"""
import bpy,sys,math,json
from pathlib import Path
from mathutils import Vector
if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Run in a fresh Blender background session")
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base))
sys.dont_write_bytecode=True
from Profile import NX,NV,L,point,mesh,web
dst=Path(sys.argv[sys.argv.index('--')+1]).resolve()
dst.mkdir(parents=True,exist_ok=True)
if any(dst.iterdir()):
    raise ValueError("Choose an empty output directory")
web(dst/'Shape.js')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=1.0
p,f,tex=mesh()
m=bpy.data.meshes.new('Sleeve')
m.from_pydata(p,[],f)
m.update()
uv=m.uv_layers.new(name='Cloth')
for poly,coord in zip(m.polygons,tex):
    poly.use_smooth=True
    for j,v in zip(poly.loop_indices,coord):
        uv.data[j].uv=v
assert not m.validate()
ob=bpy.data.objects.new('Carp',m)
ob['mouth_u']=0.0
ob['tail_u']=1.0
ob['span_metres']=L
sc.collection.objects.link(ob)
ob.select_set(True)
bpy.context.view_layer.objects.active=ob
bpy.context.view_layer.update()
# Export geometry only. No texture paths or engine-specific materials in FBX.
assert bpy.ops.export_scene.fbx(filepath=str(dst/'Carp.fbx'),use_selection=True,use_triangles=True,
   object_types={'MESH'},apply_unit_scale=True,apply_scale_options='FBX_SCALE_UNITS',
   axis_forward='-Z',axis_up='Y',use_custom_props=True,add_leaf_bones=False,bake_anim=False,
   mesh_smooth_type='FACE',path_mode='STRIP')=={'FINISHED'}
mat=bpy.data.materials.new('Fin Blue')
if bpy.app.version < (5,0,0):
    mat.use_nodes=True
nt=mat.node_tree
im=bpy.data.images.load(str(base/'Blue.png'))
im.pack()
im.filepath_raw='//Blue.png'
tx=nt.nodes.new("ShaderNodeTexImage")
tx.image=im
tx.location=(-390,290)
bs=next(node for node in nt.nodes if node.type=="BSDF_PRINCIPLED")
nt.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
bs.inputs['Roughness'].default_value=.78
m.materials.append(mat)
for s in bpy.data.screens:
    for area in s.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.region_3d.view_distance=3.6
            v.region_3d.view_location=(1.2,0,0)
            v.region_3d.view_rotation=Vector((.42,1,-.12)).to_track_quat('-Z','Y')
            v.shading.color_type='TEXTURE'
            v.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(dst/'Carp.blend'),relative_remap=False,compress=True)
assert bpy.ops.export_scene.gltf(filepath=str(dst/'Carp.glb'),export_format='GLB',export_yup=True,
    use_selection=True,export_extras=True,export_apply=True)=={'FINISHED'}
def report(obj):
    bpy.context.view_layer.update()
    surf=obj.data
    surf.calc_loop_triangles()
    uv=surf.uv_layers.active
    err=0.;points=set();outer=0
    in_pose=[obj.matrix_world@q.co for q in surf.vertices]
    for i,q in enumerate(surf.loops):
        u,v=uv.data[i].uv
        s,t=round(NX*u),round(NV*(1-v))
        assert abs(NX*u-s)<1e-4 and abs(NV*(1-v)-t)<1e-4 and 0<=s<=NX and 0<=t<=NV
        points.add((s,t))
        err=max(err,(in_pose[q.vertex_index]-Vector(point(s,t))).length)
    for tri in surf.loop_triangles:
        a,b,c=(in_pose[k] for k in tri.vertices)
        k=sum(uv.data[i].uv[0] for i in tri.loops)/3
        d=(a+b+c)/3-Vector((0,0,-.068*k*k))
        d.x=0
        if (b-a).cross(c-a).dot(d)>0:outer+=1
    info=dict(vertices=len(surf.vertices),corners=len(surf.loops),triangles=len(surf.loop_triangles),
              outward=outer,pairs=len(points),max_m=err,
              dimensions_m=[max(a[i] for a in in_pose)-min(a[i] for a in in_pose) for i in range(3)])
    print(info,flush=True)
    assert len(points)==(NX+1)*(NV+1) and outer==len(surf.loop_triangles)==NX*NV*2 and err<1.e-5
    return info
results={'version':bpy.app.version_string,'source':report(ob)}
for ext in ['fbx','glb']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if ext=='glb':
        status=bpy.ops.import_scene.gltf(filepath=str(dst/'Carp.glb'))
    else:
        status=bpy.ops.wm.fbx_import(filepath=str(dst/'Carp.fbx'),use_anim=False)
    assert status=={'FINISHED'}
    item,=[o for o in bpy.context.scene.objects if o.type=='MESH']
    results[ext]=report(item)
    if ext=='glb':
        assert any(im.size[0]==2048 and im.size[1]==1536 for im in bpy.data.images)
bpy.ops.wm.open_mainfile(filepath=str(dst/'Carp.blend'),load_ui=False,use_scripts=False)
assert any(x.packed_file and x.size[0]==2048 and x.size[1]==1536 for x in bpy.data.images)
results['blend']=report(bpy.data.objects['Carp'])
(dst/'Roundtrip.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
