import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'Stage.blend'),load_ui=False,use_scripts=False)
sc=bpy.context.scene
assert sc.frame_start==1 and sc.frame_end==1440 and len(sc.timeline_markers)==13
err=0;n=0
for q in json.loads((root/'Samples.json').read_text('utf-8-sig')):
    sc.frame_set(q['frame']+1)
    for id,p,x,y,z in q['items']:
        w=bpy.data.objects[id].matrix_world@Vector(p)
        u,v,d=world_to_camera_view(sc,sc.camera,w)
        if d<.05 or z<.05:continue
        n+=1;err=max(err,abs(u-x)*960,abs(1-v-y)*540)
print('samples',n,'max pixel deviation at 960',err,flush=True)
assert err<.15
if '--pictures' in sys.argv:
    sc.render.resolution_percentage=75
    sc.render.image_settings.file_format='PNG'
    for j in (375,866,1152,1404):
        sc.frame_set(j+1)
        sc.render.filepath=str(root/('Layout%d.png'%(j+1)))
        bpy.ops.render.render(write_still=True)
