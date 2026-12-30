import math, bpy, sys, json
from pathlib import Path
from mathutils import Vector
if bpy.data.filepath or not bpy.app.background:raise RuntimeError('New background session required')
src,out=[Path(a).resolve() for a in sys.argv[sys.argv.index('--')+1:]]
out.mkdir(parents=True,exist_ok=False)
data=json.loads(src.read_text('utf-8'))
mesh=data['mesh'];shots=data['shots']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=30;sc.frame_start=0;sc.frame_end=68
def obj(name,d,loc=(0,0,0)):
    ob=bpy.data.objects.new(name,d);sc.collection.objects.link(ob);ob.location=loc;return ob
def paint(k,h):
    m=bpy.data.materials.new(k)
    if not m.node_tree:m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    c=tuple((n/255)**2.2 for n in bytes.fromhex(h))+(1.,)
    b.inputs['Base Color'].default_value=c;m.diffuse_color=c
    b.inputs['Roughness'].default_value=.32 if k in ('hair','glaze','gold','brass') else .61
    b.inputs['Metallic'].default_value=.5 if k in ('gold','brass') else .025
    return m
me=bpy.data.meshes.new('FerryInlay');me.from_pydata(mesh['pts'],[],mesh['faces']);me.update()
head=obj('Porcelain03',me)
colors=list(mesh['pal'])
for k in colors:me.materials.append(paint(k,mesh['pal'][k]))
for p,k in zip(me.polygons,mesh['colors']):
    p.material_index=colors.index(k)
    p.use_smooth=True
ctl=obj('FaceControls',None,(.124,0,.012))
ctl.empty_display_size=.02
for k in list(shots[0]['values'])+['Correct']:
    ctl[k]=0.
    ctl.id_properties_ui(k).update(min=0,max=1,soft_min=0,soft_max=1)
for t in shots:
    v={**t['values'],'Correct':t['correct']}
    for k,x in v.items():
        ctl[k]=float(x);ctl.keyframe_insert(data_path='["'+k+'"]',frame=t['f'])
head.shape_key_add(name='Basis',from_mix=False)
def drive(key,names):
    driver=key.driver_add('value').driver
    driver.type='SCRIPTED'
    symbols=[]
    for s,n in zip('xyz',names):
        v=driver.variables.new();v.name=s;v.type='SINGLE_PROP'
        v.targets[0].id=ctl;v.targets[0].data_path='["'+n+'"]'
        symbols.append(s)
    driver.expression='*'.join(symbols)
for k,ds in mesh['delta'].items():
    shape=head.shape_key_add(name=k,from_mix=False)
    for v,p,d in zip(shape.data,mesh['pts'],ds):v.co=[x+y for x,y in zip(p,d)]
    side=k[-1]
    if k.startswith('Fix'):srcs=['Jaw','Smile'+side,'Correct']
    elif k.startswith('LidFix'):srcs=['Blink'+side,'Smile'+side,'Correct']
    elif k.startswith('TrailFix'):srcs=['Blink'+side,'Bounce','Correct']
    else:srcs=[k]
    drive(shape,srcs)
for k,i in mesh['marks'].items():
    head.vertex_groups.new(name=k).add([i],1.,'REPLACE')
for f,desc in [(0,'Capture test'),(13,'Wink L'),(31,'Signal lost'),(61,'Neutral'),(62,'Smile L'),(63,'Blink L'),(64,'Jaw'),(65,'Raw combination'),(66,'Jaw corrected'),(67,'Eyelid overlap'),(68,'Lids corrected')]:
    sc.timeline_markers.new(desc,frame=f)
def point_at(o,p=(0,0,0)):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,p,w,r,c):
    d=bpy.data.lights.new(name,'AREA');d.energy=w;d.shape='DISK';d.size=r;d.color=c
    ob=obj(name,d,p);point_at(ob)
light('Window',(-.22,-.3,.32),2.36,.29,(1,.81,.63))
light('River',(.26,-.22,.06),.94,.29,(.62,.83,1))
light('Rim',(.09,.22,.23),2.8,.225,(1,.74,.42))
world=bpy.data.worlds.new('Quay');world.use_nodes=True
bg=world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.076,.163,.207,1);bg.inputs['Strength'].default_value=.57;sc.world=world
cam=obj('Portrait',bpy.data.cameras.new('Portrait'),(.058,-.5,.021))
point_at(cam);cam.data.type='ORTHO';cam.data.ortho_scale=.269;cam.data.clip_start=.005;sc.camera=cam
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=True
sc.render.resolution_x=592;sc.render.resolution_y=592;sc.render.resolution_percentage=100
sc.render.filepath='//Shots/Face_'
sc.frame_set(13);bpy.context.view_layer.objects.active=head;head.select_set(True)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active;v.clip_start=.001;v.shading.color_type='MATERIAL';v.region_3d.view_perspective='CAMERA';v.overlay.show_overlays=False
target=out/'Porcelain03.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(target),load_ui=False,use_scripts=False)
sc=bpy.context.scene;worst=0.;logs=[]
for t in shots:
    f=t['f'];sc.frame_set(f)
    ob=bpy.data.objects['Porcelain03'].evaluated_get(bpy.context.evaluated_depsgraph_get())
    verts=ob.data.vertices
    e=max((verts[mesh['marks'][k]].co-Vector(p)).length for k,p in t['points'].items())
    logs.append(dict(f=f,max_error_m=e));worst=max(worst,e)
print('REOPEN',worst,flush=True)
if worst>.000003:raise RuntimeError('driver or unit mismatch')
(out/'Checks.json').write_text(json.dumps(logs,indent=1),'utf8')
for f in [13,66,61,67,68,65,30,62]:
    sc.frame_set(f);sc.render.filepath=str(out/('%02d.png'%f));bpy.ops.render.render(write_still=True)
print('COMPLETE',worst,flush=True)
