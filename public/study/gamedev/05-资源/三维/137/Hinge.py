# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Hinge.py -- empty-output
import bpy,math,sys,json
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[-1]).resolve()
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('clean background process only')
out.mkdir(exist_ok=True,parents=True)
if any(out.iterdir()):raise FileExistsError(out)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=24;scene.frame_start=1;scene.frame_end=13
arm=bpy.data.armatures.new('Post')
ob=bpy.data.objects.new('Lever',arm);scene.collection.objects.link(ob)
ob.select_set(True);bpy.context.view_layer.objects.active=ob
bpy.ops.object.mode_set(mode='EDIT')
a=arm.edit_bones.new('Base');a.head=(0,0,0);a.tail=(0,0,1)
b=arm.edit_bones.new('Gate');b.head=(0,0,1);b.tail=(0,0,2)
b.parent=a;b.use_connect=True
bpy.ops.object.mode_set(mode='OBJECT')
me=bpy.data.meshes.new('Ribbon')
me.from_pydata([(x,0,z) for z in (0,1,2) for x in (-.1,.1)],[],[(0,1,3,2),(2,3,5,4)])
me.update()
skin=bpy.data.objects.new('Barrier',me);scene.collection.objects.link(skin)
skin.parent=ob
skin.vertex_groups.new(name='Base').add([0,1,2,3],1,'REPLACE')
skin.vertex_groups.new(name='Gate').add([4,5],1,'REPLACE')
skin.modifiers.new('Skin','ARMATURE').object=ob
pose=ob.pose.bones['Gate'];pose.rotation_mode='XYZ'
for frame,angle in [(1,0),(13,-math.pi/2)]:
    pose.rotation_euler[2]=angle
    pose.keyframe_insert(data_path='rotation_euler',frame=frame)
def read():
    sc=bpy.context.scene;data={}
    child=next(o for o in sc.objects if o.type=='MESH')
    parent=next(o for o in sc.objects if o.type=='ARMATURE')
    for frame in (1,7,13):
        sc.frame_set(frame);dg=bpy.context.evaluated_depsgraph_get()
        evalobj=child.evaluated_get(dg)
        pts=[evalobj.matrix_world@v.co for v in evalobj.data.vertices]
        data[str(frame)]=[list(v) for v in pts]
    return {'fps':sc.render.fps,'bones':[b.name for b in parent.data.bones],'world':data}
src=read();scene.frame_set(1)
p=str(out/'Gate.glb')
assert 'FINISHED' in bpy.ops.export_scene.gltf(filepath=p,export_format='GLB',export_animations=True,export_force_sampling=True,export_frame_range=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps=24
assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=p)
check=read();delta={}
for t,values in src['world'].items():
    other=check['world'][t]
    def diff(P,Q):return max(min((Vector(p)-Vector(q)).length for q in Q) for p in P)
    delta[t]=max(diff(values,other),diff(other,values))
(out/'Test.json').write_text(json.dumps({'before':src,'after':check,'worldGap':delta},indent=2),encoding='utf8')
print('GATE',src,delta,flush=True)
assert max(delta.values())<.0001
