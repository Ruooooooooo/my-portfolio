"""Blender 5.x. Run in a new background process with factory defaults.
blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Build.py -- Show.bytes Stage.blend
"""
import bpy,sys,struct,math,os
from pathlib import Path
from mathutils import Matrix,Vector
from bpy_extras.object_utils import world_to_camera_view
src,out=map(lambda x:Path(x).resolve(),sys.argv[sys.argv.index('--')+1:][:2])
if not bpy.app.background:raise RuntimeError("Use headless, factory-startup Blender")
if out.exists():raise RuntimeError("Choose a new output file")
data=src.read_bytes()
at=0
def read(fmt):
    global at
    q=struct.Struct('<'+fmt)
    v=q.unpack_from(data,at)
    at+=q.size
    return v
def name():
    return read(str(read('I')[0])+'s')[0].decode('ascii')
magic,v,hz,n,nparts,ncuts=read('4s5I')
assert (magic,v,hz,n,nparts)==(b'LAMP',1,24,1440,28)
cuts=[(name(),*read('3I')) for k in range(ncuts)]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.edit.keyframe_new_interpolation_type='CONSTANT'
sc=bpy.context.scene
sc.render.fps=hz
sc.frame_start=1;sc.frame_end=n
sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.render.resolution_percentage=100
sc.view_settings.view_transform='Standard'
sc.render.engine='BLENDER_WORKBENCH'
sc.display.shading.light='STUDIO';sc.display.shading.color_type='MATERIAL'
sc.display.shading.show_cavity=True;sc.display.shading.show_shadows=True
sc.display.shading.background_type='WORLD'
sc.world=bpy.data.worlds.new('Last Crossing')
sc.world.color=(.49,.42,.35)
groups={}
def put(label,obj):
    if label not in groups:
        c=groups[label]=bpy.data.collections.new(label);sc.collection.children.link(c)
    groups[label].objects.link(obj)
    return obj
mats={}
def material(k):
    if k in mats:return mats[k]
    rgb=[((k>>j)&255)/255 for j in (16,8,0)]
    c=tuple(pow(a,2.2) for a in rgb)+(1.,)
    m=mats[k]=bpy.data.materials.new('Pigment_%08x'%k)
    m.use_nodes=True;m.diffuse_color=c
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=c
    if (k>>24) in [1,3]:
        bs.inputs['Emission Color'].default_value=c
        bs.inputs['Emission Strength'].default_value=.85
    return m
objects=[]
for _ in range(nparts):
    k=name();count,=read('I')
    assert count<90000
    me=bpy.data.meshes.new(k)
    vertices=[];paint=[];indices=[];ms={}
    for j in range(count):
        f=read('9fI')
        vertices.extend([f[:3],f[3:6],f[6:9]])
        indices.append([3*j,3*j+1,3*j+2])
        if f[9] not in ms:
            ms[f[9]]=len(ms);me.materials.append(material(f[9]))
        paint.append(ms[f[9]])
    me.from_pydata(vertices,[],indices)
    me.polygons.foreach_set('material_index',paint)
    me.update()
    label='01_Keeper' if k.startswith('Keeper') else '02_Pilot' if k.startswith('Pilot') else '03_Lantern' if k in ('Grip','Lamp') else '04_Set'
    ob=put(label,bpy.data.objects.new(k,me));ob.rotation_mode='QUATERNION';objects.append(ob)
cam=put('05_Camera',bpy.data.objects.new('Edited camera',bpy.data.cameras.new('24 mm vertical gate')))
cam.rotation_mode='QUATERNION'
cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=24;cam.data.clip_start=.05;cam.data.clip_end=100
sc.camera=cam
for k,s,e,i in cuts:sc.timeline_markers.new(k+' Cam%02d'%i,frame=s+1)
def light(name,kind,color):
    a=bpy.data.lights.new(name=name,type=kind);a.color=color
    return put('06_Light',bpy.data.objects.new(name,a))
sun=light('Dusk','SUN',(1,.78,.48));sun.rotation_euler=(.72,.17,-.51);sun.data.energy=2.8
warm=light('Ember','POINT',(1,.5,.136));warm.data.shadow_soft_size=.21
warm.data.use_shadow=False
rot=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
last={}
def move(ob,m,f,scale=True):
    loc,quat,s=m.decompose()
    if ob.name in last and quat.dot(last[ob.name])<0:quat.negate()
    last[ob.name]=quat.copy();ob.location=loc;ob.rotation_quaternion=quat
    if scale:ob.scale=s
    if f:
        for key in ('location','rotation_quaternion'):ob.keyframe_insert(key,frame=f)
        if scale:ob.keyframe_insert('scale',frame=f)
for j in range(n):
    row=read('15f');f=j+1
    eye=Vector(row[:3]);forward=Vector(row[3:6]);up=Vector(row[6:9]);rt=forward.cross(up).normalized()
    m=Matrix((rt,up,-forward)).transposed().to_4x4();m.translation=eye
    move(cam,rot@m,f,False)
    cam.data.lens=12/math.tan(math.radians(row[9])*.5);cam.data.keyframe_insert('lens',frame=f)
    warm.location=rot@Vector(row[10:13]);warm.keyframe_insert('location',frame=f)
    warm.data.energy=row[13]*28;warm.data.keyframe_insert('energy',frame=f)
    sun.data.energy=2.8-2.08*row[14];sun.data.keyframe_insert('energy',frame=f)
    for ob in objects:
        a=read('16f')
        stable=ob.name in ('Dock','Shore','Water')
        if stable and j:continue
        m=Matrix([a[i:i+4] for i in range(0,16,4)]).transposed()
        move(ob,rot@m,None if stable else f)
assert at==len(data)
sc['book_note']='Frame = exported frame + 1. Workbench layout. Mesh motion and lens are baked, no custom GLSL in this scene.'
sc.frame_set(1153)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
print('timeline',len(objects),n,'bytes',out.stat().st_size)
