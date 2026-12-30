import bpy,json,sys,math
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
src,poses,out=(Path(p).resolve() for p in sys.argv[sys.argv.index('--')+1:])
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('New background process only')
out.mkdir(exist_ok=False,parents=True)
bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
data=json.loads(poses.read_text(encoding='utf-8-sig'))['poses']
sc=bpy.context.scene;sc.render.resolution_percentage=80
sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94
sc.cycles.samples=7
def eval_obj(name):return bpy.data.objects[name].evaluated_get(bpy.context.evaluated_depsgraph_get())
def pt(obj,p):
    u=world_to_camera_view(sc,sc.camera,obj.matrix_world@p)
    return (u.x,1-u.y)
def coords(obj):return [obj.matrix_world@v.co for v in obj.data.vertices]
def extent(pts):
    lo=Vector(tuple(min(v[j] for v in pts) for j in range(3)))
    hi=Vector(tuple(max(v[j] for v in pts) for j in range(3)))
    return lo,hi
images=[];vertex=grasp=toe=between=0.;badframe=0
for sub in range(48*4+1):
    f=sub//4;sc.frame_set(f,subframe=(sub%4)/4)
    rig=eval_obj('Scale07');b=rig.pose.bones
    held=0
    if f>=8:
        for s,k in [(-1,'.R'),(1,'.L')]:
            e=(b['Grip'+k].head-(b['Cargo'].head+Vector((0,s*.255,0)))).length
            held=max(held,e)
        if held>between:badframe=sub/4
        between=max(between,held)
    if sub%4:continue
    grasp=max(grasp,held)
    a,z=extent(coords(eval_obj('Crate')))
    x,h=data[f]['box'];err=((a+z)*.5-Vector((x,0,h))).length;vertex=max(vertex,err)
    for s in ('.R','.L'):
        v,w=extent(coords(eval_obj('Tread'+s)))
        toe=max(toe,abs(v.z),abs(v.x+.21),abs(w.x-.238))
    images.append({'frame':f,'markers':{m.name:[pt(rig,m.head),pt(rig,m.tail)] for m in b},'grasp':held,'crate':err})
print('Reopened',vertex,grasp,toe,between,badframe,flush=True)
if max(vertex,grasp,toe)>.00003:raise ValueError('mesh offset after reload')
(out/'Markers.json').write_text(json.dumps(dict(worst=dict(grasp=grasp,sole=toe,crate=vertex,subframe=between,at=badframe),frames=images)),encoding='utf8')
for i in range(49):
    sc.frame_set(i)
    sc.render.filepath=str(out/('%02d.jpg'%i))
    bpy.ops.render.render(write_still=True)
