import bpy,sys
from mathutils import Vector
from pathlib import Path
src,out=map(lambda p:Path(p).resolve(),sys.argv[sys.argv.index('--')+1:])
if not bpy.app.background or bpy.data.filepath or out.exists():raise RuntimeError('clean session, new output required')
bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
sc=bpy.context.scene
cam=sc.camera
a,b=[bpy.data.objects['Tree_'+k].location for k in ['799','830']]
target=(a+b)*.5+Vector((0,0,2.3))
cam.location=target+Vector((26,-31,16))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=15.5
sc.render.resolution_y=670;sc.cycles.samples=20
sc.render.filepath=str(out)
bpy.ops.render.render(write_still=True)
