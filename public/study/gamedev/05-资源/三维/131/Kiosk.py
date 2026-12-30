# Blender 5.0.1. Build an original modular harbor kiosk. No external assets.
# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Kiosk.py -- result
from pathlib import Path
import bpy, bmesh, math, sys, json
from mathutils import Vector, Matrix
from math import sin,cos,pi
if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Please run in a clean background Blender process, without a .blend file")
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
out=Path(args[0] if args else 'KioskOutput').resolve()
out.mkdir(exist_ok=True,parents=True)
for n in ['Kiosk.blend','Beauty.png','Study.png','Parts.json']:
    if (out/n).exists():raise FileExistsError(out/n)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1
parts={}
for k in ['01_Base','02_Frame','03_Walls','04_Counter','05_Canopy','06_Sign','07_Dress','90_Stage']:
    c=bpy.data.collections.new(k);scene.collection.children.link(c);parts[k[:2]]=c
mats={}
def mat(name,color,rough=.5,metal=0,shine=0):
    h=tuple(int(color[i:i+2],16)/255 for i in (0,2,4))
    rgb=tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in h)+(1,)
    m=bpy.data.materials.new(name);m.diffuse_color=rgb;m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=rgb;bs['Roughness'].default_value=rough;bs['Metallic'].default_value=metal
    if shine:
        bs['Emission Color'].default_value=rgb;bs['Emission Strength'].default_value=shine
    mats[name]=m
for p in [('Ink','152e36',.44),('Peacock','176163',.36,.18),('Jade','398785',.38,.22),('Cream','f6e0aa',.62),
          ('Cedar','994c32',.55),('Tea','56332a',.54),('Amber','eda544',.34,.43),('Brass','c98445',.27,.68),
          ('Ivory','fff1ce',.45),('Red','cb4c32',.43),('Water','469797',.38),('Shale','353c48',.73),
          ('Glow','ffbb57',.4,0,1.7),('Fog','d3d6c6',.77),('PosterBlue','327796',.49)]:
    mat(*p)
counter={}
def item(col,name,v,f,p,material,bevel=0,angles=None):
    counter[name]=counter.get(name,0)+1
    tag='K'+col+'_'+name+'_%02d'%counter[name]
    data=bpy.data.meshes.new(tag)
    data.from_pydata(v,[],f);data.update()
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(data);bm.free()
    obj=bpy.data.objects.new(tag,data);parts[col].objects.link(obj)
    obj.location=p
    if angles:obj.rotation_euler=angles
    obj.data.materials.append(mats[material])
    obj['part']=name;obj['module']=col
    if bevel:
        mod=obj.modifiers.new('Edge highlight','BEVEL')
        mod.width=bevel;mod.segments=2;mod.limit_method='ANGLE';mod.harden_normals=True
        obj.modifiers.new('Keep panels flat','WEIGHTED_NORMAL')
    return obj
def box(col,name,p,d,material,bevel=.005,rot=None):
    x,y,z=(t*.5 for t in d)
    v=[(i*x,j*y,k*z) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    return item(col,name,v,f,p,material,min(bevel,min(d)*.42),rot)
def drum(col,name,p,r,length,material,n=16,axis='Z',r2=None,bevel=.003):
    if r2 is None:r2=r
    rot={'Z':(0,0,0),'Y':(pi/2,0,0),'X':(0,pi/2,0)}[axis]
    v=[(rr*cos(2*pi*j/n),rr*sin(2*pi*j/n),z) for z,rr in ((-length/2,r),(length/2,r2)) for j in range(n)]
    f=[tuple(range(n)),tuple(range(n,2*n))]+[(j,(j+1)%n,(j+1)%n+n,n+j) for j in range(n)]
    return item(col,name,v,f,p,material,min(bevel,length*.4,r*.25),rot)
def rod(col,name,a,b,w,material,bevel=.003):
    delta=Vector(b)-Vector(a);obj=box(col,name,(Vector(a)+Vector(b))/2,(w,w,delta.length),material,bevel)
    obj.rotation_mode='QUATERNION';obj.rotation_quaternion=delta.to_track_quat('Z','Y')
    return obj
def band(col,name,points,width,material):
    for a,b in zip(points,points[1:]):rod(col,name,a,b,width,material,width*.16)
# The two contact planes are x=-1.2 and x=+1.2. Ground is z=0.
box('01','Plinth',(0,0,.06),(2.4,1.8,.12),'Shale',.014)
box('01','Skirt',(0,0,.151),(2.36,1.78,.064),'Tea',.008)
for i in range(10):box('01','Deck',(-1.08+i*.24,0,.195),(.235,1.76,.04),'Cedar',.003)
for x in (-1.08,1.08):
    for y in (-.76,.76):
        box('02','Post',(x,y,1.31),(.135,.135,2.21),'Cedar',.012)
        box('02','Boot',(x,y,.36),(.16,.16,.32),'Ink',.009)
        for z in (.51,2.13,2.29):box('02','Collar',(x,y,z),(.165,.165,.04),'Brass',.004)
        box('02','Capital',(x,y,2.36),(.21,.24,.125),'Tea',.012)
    box('02','SideRail',(x,0,2.31),(.103,1.64,.11),'Amber')
    for s in (-1,1):rod('02','Brace',(x,.70*s,1.99),(x,.4*s,2.30),.076,'Tea')
for y in (-.76,.76):box('02','Tie',(0,y,2.31),(2.2,.13,.18),'Tea',.009)
# Back wall and two side panels, detachable without touching the frame.
box('03','Back',(0,.76,1.26),(2.04,.075,2.12),'Cream',.004)
for s in (-1,1):
    x=s*1.075
    box('03','SidePanel',(x,0,1.26),(.067,1.39,2.11),'Cream')
    for j in range(9):box('03','Wainscot',(s*1.12,-.61+j*.152,.64),(.055,.145,.86),'Peacock',.006)
    for z in (.28,1.07,2.12):box('03','SideStripe',(1.139*s,0,z),(.065,1.38,.062),'Tea',.003)
    if s<0:continue
    box('03','MapBorder',(1.12,.06,1.58),(.056,.87,.73),'Ink',.014)
    box('03','Map',(1.153,.06,1.58),(.018,.795,.65),'Ivory',.002)
    way=[(1.171,y,z) for y,z in ((-.23,1.4),(-.075,1.56),(.05,1.56),(.24,1.76),(.34,1.76))]
    band('03','FerryRoute',way,.018,'Red')
    for i in [0,2,4]:drum('03','Station',way[i],.037,.033,'Red',12,'X')
    for i in range(3):box('03','Legend',(1.17,.26,1.39+i*.052),(.015,.25-.045*i,.018),'PosterBlue',.002)
    box('03','WaterPatch',(1.17,-.14,1.77),(.017,.27,.097),'Water')
# Sliding service counter.
box('04','CounterCore',(0,-.74,.606),(2.045,.14,.79),'Ink')
for i in range(13):box('04','Panel',(-.93+i*.155,-.821,.604),(.15,.045,.719),'Peacock' if i%3 else 'Jade')
box('04','Apron',(0,-.841,.288),(2.045,.06,.09),'Tea')
box('04','Ledger',(0,-.85,1.031),(2.06,.51,.061),'Cedar',.013)
box('04','LedgerEdge',(0,-1.103,1.022),(2.02,.026,.024),'Brass')
for x in (-.87,.87):rod('04','Support',(x,-.86,.72),(x,-1.037,1.006),.065,'Tea')
for x in (-.64,.66):
    box('04','ServicePost',(x,-.763,1.61),(.046,.052,1.106),'Tea')
    box('04','LowerFrame',(x*.99,-.77,1.12),(.65,.05,.034),'Amber')
box('04','TopFrame',(0,-.76,2.12),(2.03,.09,.081),'Amber')
for i in range(5):
    box('04','Valance',(-.8+i*.40,-.867,2.01),(.39,.041,.298 if i%2 else .34),'Red' if i in (0,4) else 'Peacock')
    drum('04','Emblem',(-.8+i*.40,-.893,2.01),.048,.014,'Cream',12,'Y')
box('04','Shelf',(0,.52,1.03),(1.72,.33,.065),'Cedar')
for j in range(6):
    box('04','Cubby',(-.696+j*.28,.52,1.24),(.264,.311,.29),'Tea')
    box('04','Drawer',(-.696+j*.28,.356,1.24),(.249,.035,.259),'Cedar')
    drum('04','Pull',(-.696+j*.28,.328,1.24),.032,.047,'Amber',10,'Y')
# Sloping, seamed canopy. Ends stay inside the pitch width.
rise=.31;span=1.117;theta=math.atan2(rise,span);length=math.hypot(rise,span)
for s in [-1,1]:
    rot=(-theta*s,0,0)
    box('05','Roof',(0,s*span*.5,2.574),(2.389,length,.096),'Peacock',.012,rot)
    for i in range(15):
        box('05','Rib',(-1.154+i*2.308/14,s*span*.5,2.626),(.038,length,.043),'Jade',.008,rot)
    box('05','Fascia',(0,s*1.117,2.411),(2.39,.064,.091),'Amber',.009)
    box('05','ShadowLip',(0,s*1.11,2.35),(2.38,.07,.046),'Tea')
for x in (-1.161,1.161):
    v=[(dx,y,z) for dx in (-.02,.02) for y,z in ((-1,0),(1,0),(0,.29))]
    item('05','Gable',v,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(0,2,5,3)],(x,0,2.38),'Cedar',.006)
drum('05','Ridge',(0,0,2.76),.082,2.397,'Jade',16,'X')
for x in (-1.13,1.13):drum('05','EndCap',(x,0,2.76),.089,.078,'Brass',16,'X')
# Hand-designed sun and ferry pictogram.
box('06','Hanger',(0,-.844,2.631),(.154,.11,.771),'Tea',.009)
drum('06','SunTrim',(0,-.946,2.85),.372,.104,'Brass',40,'Y',bevel=.009)
drum('06','Sun',(0,-1.003,2.85),.329,.041,'Cream',40,'Y')
drum('06','Disk',(0,-1.035,2.935),.128,.027,'Red',24,'Y')
band('06','Waves',[(x,-1.044,z) for x,z in ((-.234,2.828),(-.105,2.777),(.012,2.828),(.127,2.78),(.234,2.823))],.036,'Peacock')
band('06','Waves',[(x,-1.043,z) for x,z in ((-.174,2.717),(-.09,2.683),(.009,2.721),(.102,2.684),(.172,2.713))],.031,'Peacock')
# Portable counter props, removable as a group for LOD.
box('07','TicketTray',(.45,-.902,1.1),(.295,.228,.074),'Ink')
for i in range(3):
    box('07','Ticket',(.445,-.931,1.14+.007*i),(.236,.131,.006),'Ivory',.001,(0,0,.04*i))
box('07','Stamp',(.482,-.933,1.162),(.041,.052,.004),'Red',0)
for i in range(2):
    x=(-.88,.88)[i];y=-.978
    rod('07','Hook',(x,y,2.355),(x,y,1.816),.024,'Brass')
    drum('07','Lamp',(x,y,1.638),.107,.317,'Glow',12,'Z',r2=.128)
    for z,r in [(1.816,.139),(1.455,.119)]:
        drum('07','Cap',(x,y,z),r,.057,'Ink',12)
    for j in range(4):
        a=pi*.5*j+pi/4
        rod('07','Wire',(x+cos(a)*.108,y+sin(a)*.108,1.45),(x+cos(a)*.134,y+sin(a)*.134,1.816),.016,'Brass')
    drum('07','Tassel',(x,y,1.362),.022,.121,'Red',10)
# Analysis snapshot includes evaluated modifiers. Ground and studio lights excluded.
root=bpy.data.objects.new('SM_Quay_Kiosk_A',None);parts['01'].objects.link(root)
root.empty_display_type='PLAIN_AXES';root.empty_display_size=.3
root['pitch_metres']=2.4
objects=[ob for ob in scene.objects if ob.type=='MESH']
for ob in objects:ob.parent=root
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
records=[]
for ob in objects:
    ev=ob.evaluated_get(deps);mesh=ev.to_mesh()
    mesh.calc_loop_triangles()
    coords=[ev.matrix_world@p.co for p in mesh.vertices]
    records.append(dict(id=ob.name,module=ob['module'],part=ob['part'],material=ob.data.materials[0].name,
      min=[round(min(p[j] for p in coords),5) for j in range(3)],max=[round(max(p[j] for p in coords),5) for j in range(3)],
      base_vertices=len(ob.data.vertices),vertices=len(mesh.vertices),triangles=len(mesh.loop_triangles)))
    ev.to_mesh_clear()
assert all(x['min'][0]>=-1.2001 and x['max'][0]<=1.2001 and x['min'][2]>=-.0001 for x in records)
(out/'Parts.json').write_text(json.dumps(records,indent=2),encoding='utf8')
print('HARBOR',len(records),'meshes',sum(q['triangles'] for q in records),'triangles',flush=True)
# Product lights and camera live in their own collection.
def point(ob,target):
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
def light(name,pos,watts,size,rgb):
    data=bpy.data.lights.new(name,type='AREA');data.shape='DISK';data.size=size;data.energy=watts;data.color=rgb
    obj=bpy.data.objects.new(name,data);parts['90'].objects.link(obj);obj.location=pos;point(obj,(0,0,1.1))
light('Soft sun',(-3,-4.2,7.1),760,4.2,(1,.82,.65))
light('Water fill',(4.6,-2,4.3),410,3.5,(.71,.88,1))
light('Rim',(1.1,5,6),870,3,(1,.9,.71))
light('Kiosk bounce',(-.2,.01,2.11),13,.7,(1,.71,.36))
box('90','Floor',(0,0,-.071),(160,160,.14),'Fog',0)
world=bpy.data.worlds.new('Quay studio');world.color=(.34,.41,.45);scene.world=world
world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.51,.62,.64,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.46
camera=bpy.data.objects.new('Plate camera',bpy.data.cameras.new('Plate camera'));parts['90'].objects.link(camera)
camera.data.type='ORTHO';camera.location=(4.8,-7.6,4.76);point(camera,(0,-.08,1.49));camera.data.ortho_scale=4.84;scene.camera=camera
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=18
scene.cycles.use_denoising=True;scene.cycles.max_bounces=5
scene.render.resolution_x=1080;scene.render.resolution_y=948
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.render.filepath='//Kiosk-Render.png'
bpy.context.view_layer.objects.active=root;root.select_set(True)
for scr in bpy.data.screens:
    for area in scr.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active;space.region_3d.view_distance=5.1
            space.region_3d.view_location=(0,0,1.42)
            space.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Kiosk.blend'),compress=True)
def plate(name):
    scene.render.filepath=str(out/name)
    bpy.ops.render.render(write_still=True)
plate('Beauty.png')
# Exploded diagram only. Do not overwrite the saved source scene.
lift={'01':(0,0,0),'02':(0,0,.28),'03':(0,1.28,.32),'04':(-.06,-1,.57),'05':(0,0,1.13),'06':(0,0,1.59),'07':(-.06,-1,.57)}
for ob in objects:ob.location+=Vector(lift[ob['module']])
camera.location=(6.45,-8.3,6.93);point(camera,(0,0,2.11));camera.data.ortho_scale=6.96
plate('Study.png')
print('KIOSK READY',out)
