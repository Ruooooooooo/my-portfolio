# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Forest.py -- Models/Stand.json New
import bpy,json,math,sys
from pathlib import Path
from mathutils import Vector
file,dest=[Path(p).resolve() for p in sys.argv[sys.argv.index('--')+1:]]
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('New background process only')
dest.mkdir(parents=True,exist_ok=True)
if any(dest.iterdir()):raise FileExistsError('Use a new output')
data=json.loads(file.read_text(encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(name,rgb):
    m=bpy.data.materials.new(name)
    if not m.node_tree:m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Roughness'].default_value=.78
    m.diffuse_color=tuple((c/255)**2.2 for c in rgb)+(1,);b.inputs['Base Color'].default_value=m.diffuse_color
    return m
def obj(name,mesh):
    o=bpy.data.objects.new(name,mesh);sc.collection.objects.link(o);return o
def mesh(name,v,f):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();return m
n=129
v=[(i%129*2-128,128-i//129*2,h) for i,h in enumerate(data['h'])]
f=[]
for z in range(128):
    for x in range(128):
        i=z*129+x;f.extend([(i,i+129,i+1),(i+1,i+129,i+130)])
geo=mesh('Surface',v,f)
col=geo.color_attributes.new(name='Tints',type='FLOAT_COLOR',domain='POINT')
for i,c in enumerate(data['colors']):
    col.data[i].color=tuple((min(255,max(0,x))/255)**2.2 for x in c)+(1,)
m=mat('Soil',[175,124,66]);g=m.node_tree;b=g.nodes.get('Principled BSDF')
a=g.nodes.new('ShaderNodeVertexColor');a.layer_name='Tints'
g.links.new(a.outputs['Color'],b.inputs['Base Color'])
geo.materials.append(m)
obj('Valley',geo)
for face in geo.polygons:face.use_smooth=True
sea=mesh('Bay',[(-3500,-3500,9),(3500,-3500,9),(3500,3500,9),(-3500,3500,9)],[(0,1,2,3)])
sea.materials.append(mat('Sea',[54,145,160]));obj('Sea',sea)
order=list(range(0,n))+[n*j+n-1 for j in range(1,n)]+[n*n-1-j for j in range(1,n)]+[j*n for j in range(n-2,0,-1)]
side=[v[i] for i in order]+[(v[i][0],v[i][1],0) for i in order]
N=len(order);wall=mesh('Slice',side,[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)])
wall.materials.append(mat('Earth',[125,96,69]));obj('Cut',wall)
materials={'pine':[[84,54,38],[29,80,54],[81,123,66]],'willow':[[92,55,34],[77,113,48],[194,169,78]]}
models={}
for k,t in data['models'].items():
    geom=mesh(k,[(x,-z,y) for x,y,z in t['verts']],t['faces'])
    for j,c in enumerate(materials[k]):geom.materials.append(mat(k+'_'+str(j),c))
    for face,id in zip(geom.polygons,t['groups']):face.material_index=id
    models[k]=geom
for r in data['trees']:
    o=obj('Tree_'+str(r['id']),models[r['kind']])
    o.location=(r['x']-128,128-r['z'],r['y']-.07);o.rotation_euler.z=r['id']*2.4;o.scale=(r['size'],)*3
world=bpy.data.worlds.new('Sky');world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.63,.75,.81,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.68;sc.world=world
m=bpy.data.lights.new('Sun','SUN');m.energy=2.3;m.angle=.09;m.color=(1,.86,.65)
sun=obj('Sun',m);sun.rotation_euler=Vector((.6,-.3,-1)).to_track_quat('-Z','Y').to_euler()
cam=obj('Camera',bpy.data.cameras.new('Valley'));cam.data.type='ORTHO';cam.data.clip_end=3000
sc.camera=cam;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True
sc.render.resolution_x=1160;sc.render.resolution_y=880;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
def frame(target,span):
    cam.location=Vector(target)+Vector((150,-260,189));cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=span
frame((0,0,18),383)
sc.render.filepath='//Full.png'
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Forest.blend'),compress=True)
bpy.ops.render.render(write_still=True)
frame((-19,-10,22),86)
sc.render.filepath=str(dest/'Trees.png');bpy.ops.render.render(write_still=True)
