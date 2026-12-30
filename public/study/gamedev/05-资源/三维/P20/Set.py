# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Set.py -- Lite.blend Quay13.json NEW
import sys,math,bpy,json
from pathlib import Path
from mathutils import Vector
sys.dont_write_bytecode=True;sys.path.insert(0,str(Path(__file__).resolve().parent))
from Plan import read,land
src,file,out=[Path(t).resolve() for t in sys.argv[sys.argv.index('--')+1:]]
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('In a fresh background process only')
rows,doors,cost,steps=read(file)
out.mkdir(exist_ok=True,parents=True)
if any(out.iterdir()):raise FileExistsError(out)
bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
sc=bpy.context.scene
sc.render.resolution_x=1040;sc.render.resolution_y=830;sc.render.resolution_percentage=100
sc.cycles.samples=14
root=bpy.data.objects['SM_Quay_Kiosk_A']
protos=[o for o in sc.objects if o.type=='MESH' and o.get('module')!='90']
assert len(protos)==10
for o in list(sc.objects):
    if (o.type=='MESH' and o.get('module')=='90') or o.type=='LIGHT':bpy.data.objects.remove(o,do_unlink=True)
def place(name,xyz=(0,0,0),rot=0):
    obj=bpy.data.objects.new(name,None);sc.collection.objects.link(obj);obj.location=xyz;obj.rotation_euler.z=rot
    return obj
mats={}
for key,hexcol in {'sand':'F2CD96','gold':'D29143','cedar':'AF5133','sea':'4DAEB6','pine':'1E6866','leaf':'93B94F','peach':'FF9344','cream':'FFE7B7','mark':'348679','blue':'29689A'}.items():
    m=bpy.data.materials.new('Pier_'+key);m.diffuse_color=tuple((int(hexcol[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
    m.roughness=.66
    if not m.node_tree:m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Roughness'].default_value=.66
    if key=='peach':
        bs.inputs['Emission Color'].default_value=(1,.44,.08,1)
        bs.inputs['Emission Strength'].default_value=1.45
    mats[key]=m
def box(parent,label,where,dims,col,bevel=.012):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o=bpy.context.object;o.name=label;o.parent=parent;o.location=where
    for v in o.data.vertices:
        for k in range(3):v.co[k]*=dims[k]
    o.data.update();o.data.materials.append(mats[col])
    if bevel:
        mod=o.modifiers.new('Rounded edge','BEVEL');mod.width=bevel;mod.segments=2
    return o
dock=place('Pier');box(dock,'Sea',(3.6,-2.7,-.39),(150,150,.1),'sea',0)
for j in range(9):
    for i in range(12):
        if not land(i,j):continue
        key='mark' if (i,j)==(0,4) else 'blue' if (i,j)==(11,4) else 'sand'
        box(dock,'Tile_%d_%d'%(i,j),((i+.5)*.6,-(j+.5)*.6,-.21),(.596,.596,.42),key)
for kind,n,x,y,r in rows:
    p=place(kind+'_'+str(n),(x,y,0),r)
    if kind=='kiosk':
        for o in protos:
            world=o.matrix_world.copy();new=o.copy();new.parent=p;new.matrix_parent_inverse.identity();new.matrix_basis=world
            sc.collection.objects.link(new)
    elif kind=='bench':
        for j in (-1,1):box(p,'Leg',(j*.38,0,.17),(.09,.34,.34),'pine')
        for j in (-1,0,1):box(p,'Seat',(0,j*.14,.37),(1.12,.12,.09),'gold')
    elif kind=='shade':
        for h in (-1,1):
            for j in (-1,1):box(p,'Support',(h*.77,j*.48,.98),(.07,.07,1.96),'cedar')
        for i in range(7):
            box(p,'Awning',((i-3)*.25,0,2.04),(.249,1.2,.16),'cedar' if i%2==0 else 'cream',.03)
    elif kind=='lamp':
        box(p,'Foot',(0,0,.12),(.28,.28,.24),'pine')
        box(p,'Pole',(0,0,1.01),(.09,.09,2.02),'pine')
        box(p,'Glass',(0,0,2.17),(.38,.38,.43),'peach',.035)
        box(p,'Lid',(0,0,2.42),(.47,.47,.1),'pine')
    elif kind=='pot':
        box(p,'Vase',(0,0,.19),(.43,.43,.38),'cedar',.05)
        for j in range(3):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.18 if j else .23)
            o=bpy.context.object;o.parent=p;o.location=(.1*(j-1),(-1)**j*.105,.5+j*.08)
            o.data.materials.append(mats['leaf' if j%2 else 'pine'])
for o in protos+[root]:bpy.data.objects.remove(o,do_unlink=True)
target=Vector((3.6,-2.7,.56))
def aim(o):o.rotation_euler=(target-o.location).to_track_quat('-Z','Y').to_euler()
cam=sc.camera;cam.location=target+Vector((8,-9,9));aim(cam);cam.data.ortho_scale=10.8
for x,y,z,s,e in [(-3,-5,8,5,1270),(5,2,6,3,820)]:
    m=bpy.data.lights.new('Harbour','AREA');m.energy=e;m.shape='DISK';m.size=s
    ob=bpy.data.objects.new('Softbox',m);sc.collection.objects.link(ob)
    ob.location=target+Vector((x,y,z));aim(ob)
sc.render.filepath='//Plan.png'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Set.blend'),compress=True)
(out/'Receipt.json').write_text(json.dumps(dict(transforms=rows,doors=doors,budget=cost,steps=steps),indent=2))
bpy.ops.render.render(write_still=True)
