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
categories=[col('%02d_%s'%(i,n)) for i,n in enumerate(['Loft','Window','Cover','Works','Boxes','Fixtures','Spare','Spare2','Views','Lights'])]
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
    bs.inputs['Roughness'].default_value=.12 if tag in [5,6] else .73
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
world=bpy.data.worlds.new('Sky');world.use_nodes=True
sc.world=world
sky=world.node_tree.nodes['Background'].inputs
sun=obj('Light_West',bpy.data.lights.new('Sun','SUN'),9)
sun.data.angle=.025
fill=obj('Sky_Window',bpy.data.lights.new('Sky_Window','AREA'),9)
fill.location=(-4.49,2.11,3.27)
fill.data.shape='RECTANGLE'
fill.data.size=4.1;fill.data.size_y=2.6
fill.rotation_euler=Vector((5.4,3.4,-1.95)).to_track_quat('-Z','Y').to_euler()
fill.data.color=(.42,.61,1.)
def point(n,pos,soft=.17):
    l=obj(n,bpy.data.lights.new(n,'POINT'),9)
    l.location=pos;l.data.shadow_soft_size=soft;l.data.color=(1.,.41,.11)
    return l
roof=[point('Roof_%d'%i,p,.26) for i,p in enumerate([(.12,3.9,3.29),(-2.82,6.31,3.15),(3.,6.12,3.14)])]
x,y,z=data['state']['oil']
oil=point('Oil',(x,z,y),.08)
for name in ['Oil_Light']:
    o=bpy.data.objects[name]
    o.visible_shadow=False
    bpy.context.view_layer.update()
    mat=oil.matrix_world.copy();oil.parent=o;oil.matrix_world=mat
def aim(o,q):
    x,y,z,a,b=q
    a,b=math.radians(a),math.radians(b)
    o.location=(x,z,y)
    t=Vector((math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b)))
    o.rotation_euler=t.to_track_quat('-Z','Y').to_euler()
def cam(name):
    o=obj(name,bpy.data.cameras.new(name),8)
    o.data.sensor_fit='VERTICAL';o.data.sensor_height=24
    o.data.lens=12/math.tan(math.radians(28));o.data.clip_start=.06;o.data.clip_end=174
    return o
cams=[]
for i,s in enumerate(data['shots']):
    c=cam('%02d_'%i+s[0]);aim(c,s[1:]);cams.append(c)
sc.camera=cams[0];sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=True
sc.render.resolution_x=1024;sc.render.resolution_y=576;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.frame_start=1;sc.frame_end=191;sc.render.fps=24
sc['note']='Independent Cycles setup. Five cue sheets. Light bulb glass does not cast shadows in this study.'
def key(k,v,p):
    setattr(k,p,v)
    k.keyframe_insert(data_path=p,frame=f)
for f,label,day,r,g,a,rim,power,torch,ev in [
 (1,'Work',7.5,(.94,-.025,-.465),(1,.69,.42),.78,(.47,.65,.96,1),3,0,.22),
 (53,'Evening',1.7,(.89,-.41,-.23),(1,.31,.127),.36,(.24,.4,.81,1),86,0,.85),
 (99,'Night',1.2,(.82,-.43,-.69),(.24,.45,1.),.27,(.16,.4,.89,1),115,0,1.27),
 (100,'PowerCut',1.2,(.82,-.43,-.69),(.24,.45,1.),.27,(.16,.4,.89,1),0,0,1.27),
 (129,'Dark',1.2,(.82,-.43,-.69),(.24,.45,1.),.27,(.16,.4,.89,1),0,0,1.27),
 (158,'Backup',1.2,(.82,-.43,-.69),(.24,.45,1.),.27,(.16,.4,.89,1),0,42,1.27),
 (191,'End',1.2,(.82,-.43,-.69),(.24,.45,1.),.27,(.16,.4,.89,1),0,42,1.27)]:
    sc.timeline_markers.new(label,frame=f)
    key(sun,Vector(r).to_track_quat('-Z','Y').to_euler(),'rotation_euler')
    key(fill.data,(938 if f==1 else 324 if f==53 else 106),'energy')
    key(fill.data,((.46,.685,1.) if f==1 else (.164,.396,1.)),'color')
    key(sun.data,day,'energy');key(sun.data,g,'color')
    key(sky['Color'],rim,'default_value');key(sky['Strength'],a,'default_value')
    for o in roof:key(o.data,power,'energy')
    key(oil.data,torch,'energy')
    for name,mat in materials.items():
        tag=int(name.split('_')[-1])
        if tag in [2,4]:
            port=mat.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength']
            key(port,(torch*.118 if tag==2 else power*.042),'default_value')
    key(sc.view_settings,ev,'exposure')
sc.frame_set(1)
sc.render.filepath='//Hoist.png'
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Hoist.blend'),compress=True)
(dest/'Parts.json').write_text(json.dumps(proof,indent=2),encoding='utf-8')
if '--skip' not in args:
    for i in [1,99,100,158]:
        sc.frame_set(i)
        sc.render.filepath=str(dest/('F'+str(i)+'.png'))
        bpy.ops.render.render(write_still=True)
