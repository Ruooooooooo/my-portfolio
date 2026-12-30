"""Run from an isolated Blender 5.0.1 process, passing source .blend and a new output directory."""
import bpy,math,json,sys
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
src=Path(args[0]).resolve()
out=Path(args[1]).resolve()
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False)
sc=bpy.context.scene
bpy.data.objects.remove(sc.objects['Store_Paper'],do_unlink=True)
co=bpy.data.collections.new('11_Paper_Room');sc.collection.children.link(co)
def link(name,data):
    o=bpy.data.objects.new(name,data);co.objects.link(o)
    return o
swatches={}
def paint(hex):
    if hex not in swatches:
        m=bpy.data.materials.new('Paper_'+hex)
        color=tuple((int(hex[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        m.use_nodes=True
        m.diffuse_color=color
        p=m.node_tree.nodes['Principled BSDF']
        p.inputs['Base Color'].default_value=color
        p.inputs['Roughness'].default_value=.74
        swatches[hex]=m
    return swatches[hex]
def cube(name,center,size,col,bevel=0):
    data=bpy.data.meshes.new(name)
    verts=[tuple((.5 if i&(1<<j) else -.5)*size[j] for j in range(3)) for i in range(8)]
    data.from_pydata(verts,[],[(0,4,6,2),(1,3,7,5),(2,6,7,3),(0,1,5,4),(0,2,3,1),(4,5,7,6)])
    data.materials.append(paint(col))
    p=link(name,data);p.location=center
    if bevel:
        mod=p.modifiers.new('Edge','BEVEL');mod.width=bevel;mod.segments=2
    return p
wood='724333';plaster='ccae81';dark='39281e';cream='efe3bc';red='aa371e'
cube('North',(-8,13.94,1.78),(4.1,.18,3.56),plaster)
cube('South',(-8,7.06,1.78),(4.1,.18,3.56),plaster)
cube('West',(-9.96,10.5,1.78),(.18,7,3.56),plaster)
cube('Ceiling',(-8.01,10.5,3.58),(4.24,7.32,.19),wood)
for i in range(25):cube('Floor',(-8,7.14+i*.28,.056),(4,.276,.1),['815039','724633','965839'][i%3],.004)
for y in [7.24,9,12,13.74]:
    cube('Beam',(-8,y,3.39),(4.13,.19,.21),dark,.012)
    for x in [-6.12,-9.81]:cube('Post',(x,y,1.71),(.17,.19,3.42),wood,.012)
cube('DoorHead',(-6,10.5,3.23),(.22,7,.7),wood)
cube('Canopy',(-5.74,10.5,3.52),(1.37,7.36,.16),'2d3645')
cube('Sill',(-6.14,10.5,.13),(.28,3,.13),wood,.015)
for y in [8,13]:
    cube('WindowBase',(-6,y,.58),(.19,2,1.16),plaster)
    cube('WindowHead',(-6,y,2.76),(.19,2,.52),plaster)
    for yy in [y-.86,y+.86]:cube('Jamb',(-6,yy,1.85),(.18,.29,1.51),wood)
    for i in range(6):cube('Lattice',(-6,y-.645+i*.255,1.83),(.095,.044,1.4),dark,.004)
    for z in [1.17,1.8,2.46]:cube('Lattice',(-6,y,z),(.10,1.55,.051),dark)
leaves=[]
for j in range(8):
    y=9.16+j*.382
    col=[wood,'83543a','8d5035'][j%3]
    leaves.append(cube('DoorPanel',(-6.035,y,1.49),(.109,.379,2.99),col,.006))
    for z in [.42,2.39]:leaves.append(cube('Latch',(-6.12,y,z),(.07,.382,.086),dark))
for j in range(4):
    cube('Shelf',(-7.9,13.18,.32+j*.81),(3.1,.69,.091),wood,.012)
    for k in range(3):
        for i in range(1+((k+j)%3)):
            cube('Archive',(-8.83+k*.92,13.15,.44+j*.81+i*.148),(.74,.49,.127),[cream,'b6a27b','b26d46'][k],.014)
for x in [-9.38,-8.46,-7.39,-6.44]:
    cube('ArchPost',(x,12.93,1.55),(.08,.081,3.06),dark)
cube('Worktable',(-7.78,11.56,.879),(1.04,1.96,.113),wood,.026)
for x in [-8.19,-7.37]:
    for y in [10.73,12.38]:cube('TableLeg',(x,y,.48),(.085,.09,.85),wood,.012)
for i in range(8):
    p=cube('LoosePaper',(-7.79,11.27,.947+i*.021),(.663,.7,.019),cream,.003)
    p.rotation_euler[2]=(i%3-1)*.076
cube('InkPad',(-7.8,11.91,.973),(.19,.27,.07),dark,.012)
cube('Stamp',(-7.8,11.91,1.101),(.11,.114,.19),red,.017)
cube('StampKnob',(-7.8,11.91,1.207),(.144,.146,.06),'ba8f4c',.014)
for i in range(3):cube('PaperBand',(-7.79,11.17+i*.095,1.109),(.32,.02,.004),red)
cam=link('PaperInside',bpy.data.cameras.new('PaperInside'));cam.location=(-9.46,9.61,1.658)
cam.data.type='PERSP';cam.data.lens=24;cam.data.clip_start=.055
cam.rotation_euler=(Vector((-6,11.36,1.41))-cam.location).to_track_quat('-Z','Y').to_euler()
sc.camera=cam
area=link('ReturnCard',bpy.data.lights.new('ReturnCard','AREA'))
area.location=(-8.69,10.02,2.89);area.data.shape='DISK';area.data.size=2.23;area.data.color=(1,.74,.51)
area.rotation_euler=(Vector((-7.73,11.56,1.03))-area.location).to_track_quat('-Z','Y').to_euler()
sc.frame_start=1;sc.frame_end=4
labels=['Closed','Open','Fill','Exposure']
for k,label in enumerate(labels):
    sc.frame_set(k+1);sc.timeline_markers.new(label,frame=k+1)
    for o in leaves:
        o.hide_render=k>0;o.hide_viewport=k>0
        o.keyframe_insert(data_path='hide_render',frame=k+1);o.keyframe_insert(data_path='hide_viewport',frame=k+1)
    area.data.energy=56 if k==2 else 0
    area.data.keyframe_insert(data_path='energy',frame=k+1)
    sc.view_settings.exposure=1.0 if k==3 else 0.
    sc.keyframe_insert(data_path='view_settings.exposure',frame=k+1)
sc.cycles.samples=20;sc.cycles.use_denoising=True
sc.render.resolution_percentage=100
sc.frame_set(2)
sc.render.filepath='//MyStudy/Room_'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Inside.blend'),compress=True)
if '--skip' not in args:
    for k,label in enumerate(labels):
        sc.frame_set(k+1)
        assert abs(area.data.energy-(56 if k==2 else 0))<.01
        assert all(o.hide_render==(k>0) for o in leaves)
        assert round(sc.view_settings.exposure)==(k==3)
        sc.render.filepath=str(out/(label+'.png'))
        bpy.ops.render.render(write_still=True)
