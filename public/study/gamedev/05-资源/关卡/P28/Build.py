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
categories=[col('%02d_%s'%(i,n)) for i,n in enumerate(['Base','Buildings','Paths','Signs','Details','Shopkeeper','Landscape','Plants','Views','Lights'])]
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
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([Vector(p)-Vector(piv) for p in coords],[],faces)
    for m in paints:mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',ids)
    mesh.update()
    o=obj(name,mesh,item['layer'])
    o.location=piv;o['source_layer']=item['layer']
    proof[name]={'triangles':len(mesh.polygons),'vertices':len(mesh.vertices),'anchor':piv}
assert sum(p['triangles'] for p in proof.values())==data['count']
world=bpy.data.worlds.new('Evening');world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.31,.493,.69,1.)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.62
sc.world=world
sun=obj('West',bpy.data.lights.new('Sun','SUN'),9)
sun.data.energy=3.1;sun.data.angle=.085;sun.data.color=(1.,.673,.41)
sun.rotation_euler=Vector((.78,-.66,-.31)).to_track_quat('-Z','Y').to_euler()

def aim(o,q):
    x,y,z,a,b=q
    a,b=math.radians(a),math.radians(b)
    o.location=(x,z,y)
    o.rotation_euler=Vector((math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b))).to_track_quat('-Z','Y').to_euler()
def cam(name):
    o=obj(name,bpy.data.cameras.new(name),8)
    o.data.sensor_fit='VERTICAL'
    o.data.sensor_height=24
    o.data.lens=12/math.tan(math.radians(32))
    o.data.clip_start=.06
    o.data.clip_end=174
    return o
cams={}
for i,s in enumerate(data['shots']):
    c=cam('View_'+s[0]);aim(c,s[1:]);cams[s[0]]=c
for id,x,y in data['layout']:
    o=obj('Anchor_'+id,None,8)
    o.location=(x,y,.05)
    o.empty_display_type='CIRCLE'
    o.empty_display_size=.46
    o['station']=id
    for p in data['state']['notes']:
        if p['at']==id:
            o['letter_facing']=p['dir']
            o['letter_water']=p['water']
            o['letter_hint']=p['hint']
    o['seal']=id in data['board']['get']
    o['tide_wheel']=id in data['board']['crank']
    o['exit']=id==data['board']['exit']
overview=cam('All')
aim(overview,[0,47,13,0,-90])
sc.camera=cams[data['board']['start']]
sc.render.engine='CYCLES'
sc.cycles.samples=10
sc.cycles.use_denoising=True
sc.render.resolution_x=1200;sc.render.resolution_y=720;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc['axes']='X east, Y north, Z up. Meters. Not the WebGL shader.'
sc['district']=json.dumps(data['board'],ensure_ascii=False)
sc['phase']=data['state']['tide']
sc['stage']=data['state']['stage']
sc.render.filepath='//'+data['id']+'.png'
filename=dest/(data['id']+'.blend')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(filename),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(filename),load_ui=False)
sc=bpy.context.scene
assert sc['phase']==data['state']['tide']
assert sum(len(o.data.polygons) for o in sc.objects if o.type=='MESH')==data['count']
assert len([o for o in sc.objects if o.type=='CAMERA'])==len(data['layout'])+1
assert len([o for o in sc.objects if o.type=='EMPTY'])==len(data['layout'])
print('REOPENED',filename.name,len(proof),len(data['layout']),data['count'])
(dest/(data['id']+'-Parts.json')).write_text(json.dumps(proof,indent=1),encoding='utf-8')
if '--render' in args:
    sc.render.filepath=str(dest/(data['id']+'.png'))
    bpy.ops.render.render(write_still=True)
