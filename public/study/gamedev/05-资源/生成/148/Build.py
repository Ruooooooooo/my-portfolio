# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Build.py -- Models/Buildings.json New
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
assert data['schema']=='quay-facade/1'
tbl={'sand':'#dcc197','lane':'#a78b75','paver':'#c4ac90','walk':'#a4a493','sea':'#428993','bank':'#aa956c','barrier':'#b44529'}
tbl.update(data['palette'])
palette={k:mat(k,list(bytes.fromhex(v[1:]))) for k,v in tbl.items()}
def make(name,parts,origin):
    verts=[];faces=[];ids=[];mats=[];groups=[]
    ox,oz=origin
    for group,c,g,x,y,z,w,h,d,a in parts:
        index=len(verts)
        if c not in mats:mats.append(c)
        if g:
            vi=[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,.5],[1,1,.5]]
            fi=[[0,1,2,3],[0,3,4],[1,5,2],[0,4,5,1],[2,5,4,3]]
        else:
            vi=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]
            fi=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]
        for i,j,k in vi:verts.append((x+w*(i-.5)-ox,oz-z-d*(k-.5),y+h*(j-.5)+a*d*(k-.5)))
        for f in fi:
            ids.append(mats.index(c));faces.append(tuple(index+i for i in f))
            groups.append(['base','frame','wall','gate','grille','roof','finish','site'].index(group))
    m=mesh(name,verts,faces)
    assert not m.validate(verbose=False)
    for c in mats:m.materials.append(palette[c])
    grp=m.attributes.new('build_part','INT','FACE')
    for i,f in enumerate(m.polygons):
        f.material_index=ids[i];grp.data[i].value=groups[i]
    o=obj(name,m);o.location=(ox-98,64-oz,0)
    return o
site=[]
def put(c,x,top,z,w,h,d):site.append(['site',c,0,x,top-h*.5,z,w,h,d,0])
for x in [41,155]:
    put('sand',x,0,64,92,4,138)
    put('walk',x+44.93*(1 if x==41 else -1),.002,64,2.1,3.5,137.8)
put('sea',98,-1.55,64,22,2.25,138)
# road surfaces share two straight ribbons on each bank, one ribbon at a time
for x in [0,42,84,112,154,196]:put('paver',x,.008,64,4,.07,132)
for z in [0,32,64,96,128]:
    for x in [21,63,133,175]:put('paver',x,.006,z,38,.072,6 if z==64 else 4)
for block in data['town']['blocks']:
    if block['zone']=='square':put('paver',block['x']+18,.016,block['z']+block['h']/2,36,.13,block['h'])
for edge in data['town']['edges']:
    if not edge['bridge']:continue
    z=data['town']['nodes'][edge['a']]['z']
    put('timber',98,.043,z,24,.84,edge['w'])
    for s in [-1,1]:
        side=z+s*(edge['w']/2-.19)
        put('trim',98,.99,side,23.9,.14,.18)
        for j in range(11):put('base',87+j*2.2,1.12,side,.26,1.1,.26)
    if not edge['open']:put('barrier',98,1,z,.22,1,edge['w'])
for p in data['plans']:
    a=make(p['id'],p['parts'],[p['x0'],p['z0']])
    a['bays']=p['n'];a['zone']=p['zone']
    a['street_edge']=p['lot']['road'];a['height_ridge']=p['peak']
    # footpath from the street to threshold
    put('base',p['x0'],.032,p['z0']+p['s']*.39,p['door']+.25,.095,1.39)
make('Site',site,[98,64])
world=bpy.data.worlds.new('Sky');world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.63,.75,.81,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.68;sc.world=world
m=bpy.data.lights.new('Sun','SUN');m.energy=2.3;m.angle=.09;m.color=(1,.86,.65)
sun=obj('Sun',m);sun.rotation_euler=Vector((.54,-.64,-1)).to_track_quat('-Z','Y').to_euler()
cam=obj('Camera',bpy.data.cameras.new('Delta'));cam.data.type='ORTHO';cam.data.clip_end=3000
sc.camera=cam;sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=True
sc.render.resolution_x=1344;sc.render.resolution_y=884;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
def frame(v,to,span):
    cam.location=Vector(to)+Vector(v);cam.rotation_euler=(Vector(to)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=span
frame((130,-260,226),(0,0,1.4),264)
sc.render.filepath='//City.png'
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Delta.blend'),compress=True)
bpy.ops.render.render(write_still=True)
frame((56,115,82),(-16,1,2),71)
sc.render.filepath=str(dest/'Bridge.png');bpy.ops.render.render(write_still=True)
p=next((p for p in data['plans'] if p['id']=='B1_2N1'),data['plans'][0])
sc.cycles.samples=16
s=p['s'];x=p['x0']-98;front=64-p['z0']
cam.data.type='PERSP';cam.data.lens=29
cam.location=Vector((x-2*s,front-9*s,2.08));target=Vector((x,front+2*s,2.48))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.resolution_y=895
sc.render.filepath=str(dest/'Door.png');bpy.ops.render.render(write_still=True)
