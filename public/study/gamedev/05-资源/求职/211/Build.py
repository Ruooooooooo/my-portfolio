"""Build the teaching diorama from Make.cjs output. Run in an isolated Blender process."""
import bpy,json,sys,math
from mathutils import Vector
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
src=Path(args[0]).resolve()
dest=Path(args[1]).resolve()
dest.mkdir(parents=True,exist_ok=True)
data=json.loads(src.read_text(encoding='utf-8-sig'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=1
def col(name):
    c=bpy.data.collections.new(name)
    sc.collection.children.link(c)
    return c
categories=[col('%02d_%s'%(i,n)) for i,n in enumerate(['Base','Buildings','Pier','Beacon','Props','Story','Landscape','Plants','Views','Lights'])]
def obj(name,mesh,k):
    o=bpy.data.objects.new(name,mesh)
    categories[k].objects.link(o)
    return o
materials={}
def material(s,tag):
    key=s+'_'+str(tag)
    if key in materials:return materials[key]
    m=bpy.data.materials.new('Swatch_'+key)
    materials[key]=m
    rgb=tuple((int(s[i:i+2],16)/255)**2.2 for i in (1,3,5))+(1,)
    m.diffuse_color=rgb
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=rgb
    bs.inputs['Roughness'].default_value=.12 if tag==3 else .73
    if tag in [1,2,4]:
        bs.inputs['Emission Color'].default_value=rgb
        bs.inputs['Emission Strength'].default_value={1:4.6,2:1.8,4:.44}[tag]
    return m
def convert(v):return (v[0],v[2],v[1])
proof={}
for item in data['items']:
    name=item['name'];coords={};faces=[];ids=[];paints={}
    def vertex(v):
        p=convert(v)
        return coords.setdefault(p,len(coords))
    for f in item['faces']:
        triangle=[vertex(f[0:3]),vertex(f[6:9]),vertex(f[3:6])]
        if len(set(triangle))!=3:raise ValueError(name)
        faces.append(triangle)
        m=material(f[9],f[10])
        ids.append(paints.setdefault(m,len(paints)))
    piv=[]
    for k in range(3):
        dims=[p[k] for p in coords]
        piv.append(min(dims) if k==2 else .5*(min(dims)+max(dims)))
    if name.startswith('Deck_'):piv=[4,15+2*(int(name[-2:])-1),0]
    if name.startswith('Dye_'):piv=[data['state']['rack']['x'],data['state']['rack']['z'],0]
    if name=='Gate':piv=[.4 if data['state']['fix'] else 0.,6.,0.]
    if name=='Cargo_Cart':piv=[3.32,13.38,0] if data['state']['block'] else [-3.84,10.12,0]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([Vector(p)-Vector(piv) for p in coords],[],faces)
    for m in paints:mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',ids)
    mesh.update()
    o=obj(name,mesh,item['layer'])
    o.location=piv;o['source_layer']=item['layer']
    proof[name]={'triangles':len(mesh.polygons),'vertices':len(mesh.vertices),'anchor':piv}
assert sum(p['triangles'] for p in proof.values())==data['count']
if data['state']['rack']:
    ctrl=obj("Rack_Root",None,4)
    ctrl.location=piv0=Vector([data['state']['rack']['x'],data['state']['rack']['z'],0])
    for n in ['Dye_Rack','Dye_Panels','Dye_Bath']:
        c=bpy.data.objects[n];c.parent=ctrl;c.location=(0,0,0)
world=bpy.data.worlds.new('Evening');world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.31,.493,.69,1.)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.62
sc.world=world
sun=obj('West',bpy.data.lights.new('Sun','SUN'),9)
sun.data.energy=3.1;sun.data.angle=.085;sun.data.color=(1.,.673,.41)
sun.rotation_euler=Vector((.78,-.66,-.31)).to_track_quat('-Z','Y').to_euler()
for j,(x,y,z,e) in enumerate([(4,23.64,7.25,290.),(-5.21,8,2.62,28.),(-5.21,12.81,2.52,25.)]):
    l=obj('Warm_%02d'%j,bpy.data.lights.new('WarmLamp','POINT'),9)
    l.location=(x,y,z);l.data.energy=e;l.data.shadow_soft_size=.42;l.data.color=(1.,.406,.091)
def aim(o,q):
    x,y,z,a,b=q
    a,b=math.radians(a),math.radians(b)
    o.location=(x,z,y)
    t=Vector((math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b)))
    o.rotation_euler=t.to_track_quat('-Z','Y').to_euler()
def cam(name):
    o=obj(name,bpy.data.cameras.new(name),8)
    o.data.sensor_fit='VERTICAL';o.data.sensor_height=24
    o.data.lens=12/math.tan(math.radians(29));o.data.clip_start=.06;o.data.clip_end=174
    return o
cams=[]
for i,s in enumerate(data['shots']):
    c=cam('%02d_'%i+s[0]);aim(c,s[1:]);cams.append(c)
route=cam('Path')
for i,p in enumerate(data['route']):
    aim(route,p)
    route.keyframe_insert(data_path='location',frame=i*5+1)
    route.keyframe_insert(data_path='rotation_euler',frame=i*5+1)
sc.frame_start=1;sc.frame_end=301;sc.render.fps=25;sc.frame_set(1)
sc.camera=cams[0];sc.render.engine='CYCLES';sc.cycles.samples=14;sc.cycles.use_denoising=True
sc.render.resolution_x=1152;sc.render.resolution_y=648;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc['surface_note']='X east, Y north, Z up. DCC lighting is a separate study. Path camera frames 1-301.'
sc.render.filepath='//Blender-Court.png'
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Dye.blend'),compress=True)
(dest/'Parts.json').write_text(json.dumps(proof,indent=2),encoding='utf-8')
if '--skip' not in args:
    for i,s in [(0,'Court'),(5,'Overview'),(3,'Paper')]:
        sc.camera=cams[i]
        sc.render.filepath=str(dest/('Blender-'+s+'.png'))
        bpy.ops.render.render(write_still=True)
