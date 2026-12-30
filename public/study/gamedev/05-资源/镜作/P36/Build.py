"""Run only in a factory background session. An existing output is never overwritten."""
import bpy,sys,json,importlib.util
from pathlib import Path
from mathutils import Vector
from math import pi,sin,cos
if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Use blender -b --factory-startup")
sys.dont_write_bytecode=True
base=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('mira_bake',base/'Workshop.py')
E=importlib.util.module_from_spec(spec);spec.loader.exec_module(E)
target=Path(sys.argv[sys.argv.index('--')+1]).resolve()
target.mkdir(parents=True,exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
E.register()
v=json.loads((base/'Original.json').read_text(encoding='utf8'))
source=v['colors']
material=[]
def tint(m,co):
    rgba=tuple(E.linear(int(co[i:i+2],16)) for i in (1,3,5))+(1.,)
    m.diffuse_color=rgba
    if not m.use_nodes:m.use_nodes=True
    bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Base Color'].default_value=rgba
    bs.inputs['Roughness'].default_value=.284
for j,name in enumerate(E.SLOTS):
    m=bpy.data.materials.new(f'{j:02d} {name}')
    m['mirror_slot']=j
    tint(m,source[j])
    material.append(m)
def vertex(x,y,z):return (x*.001,-z*.001,y*.001)
def group(part,revision):
    pos=part['xyz'];faces=part['tri']
    points=[vertex(*pos[i:i+3]) for i in range(0,len(pos),3)]
    tri=[faces[i:i+3] for i in range(0,len(faces),4)]
    slots=faces[3::4]
    def rod(a,b,r,rt,color,n=6):
        a=Vector(a);b=Vector(b);w=(b-a).normalized()
        u=w.cross(Vector((0,0,1)) if abs(w.z)<.82 else Vector((0,1,0))).normalized()
        k=w.cross(u).normalized()
        start=len(points)
        for p,radius in ((a,r),(b,rt)):
            for j in range(n):
                d=j*2*pi/n
                q=p+radius*(u*cos(d)+k*sin(d))
                points.append(vertex(*q))
        for j in range(n):
            i=start+j;ii=start+(j+1)%n
            tri.extend([[i,ii,ii+n],[i,ii+n,i+n]]);slots.extend([color]*2)
            if 1<=j<n-1:
                tri.extend([[start,ii,i],[start+n,i+n,ii+n]]);slots.extend([color]*2)
    if revision==2:
        for f in [-1,1]:
            # 曲头横梁、卷云端、双面水滴。镜心外留作识别轮廓。
            rail=[(f*110,1470,0),(f*424,1484,0),(f*687,1574,0),(f*804,1710,0),(f*841,1833,0)]
            for j,(a,b) in enumerate(zip(rail,rail[1:])):
                rod(a,b,46-j*5,39-j*8,10)
                rod((a[0],a[1]+38,a[2]),(b[0],b[1]+38,b[2]),14,11,11)
            lip=[(f*628,1265,0),(f*740,1327,0),(f*807,1423,0),(f*783,1488,0),(f*724,1474,0)]
            for a,b in zip(lip,lip[1:]):rod(a,b,21,18,11)
            for t in [-1,1]:
                rod((f*623,1130,t*62),(f*735,1342,t*68),26,8,10)
                rod((f*626,730,t*65),(f*760,935,t*71),19,9,11)
            rod((f*734,1290,0),(f*732,1103,0),8,6,2)
            rod((f*732,1103,0),(f*732,1028,0),17,55,11,8)
            rod((f*732,1028,0),(f*732,949,0),55,9,1,8)
            rod((f*729,950,0),(f*729,809,0),19,9,10)
            if part['id']=='wing':
                for j in range(4):
                    rod((f*(45+j*81),1599-j*17,0),(f*(180+j*95),1890-j*78,0),57-j*4,8,8)
    mesh=bpy.data.meshes.new(part['id']+'_r'+str(revision))
    mesh.from_pydata(points,[],tri);mesh.update()
    for m in material:mesh.materials.append(m)
    for f,s in zip(mesh.polygons,slots):f.material_index=s
    assert not mesh.validate(verbose=True)
    return mesh
for part in v['parts']:
    key=part['id'];o=bpy.data.objects.new('Mira_'+key,group(part,1))
    bpy.context.collection.objects.link(o)
    o.location.x=E.POSITIONS[key]
    o['mirror_part']=key
    o.select_set(True)
bpy.context.view_layer.objects.active=o
bpy.context.view_layer.update()
original=E.collect(bpy.context,1)
assert v==original, [(k,v[k]==original[k]) for k in v]
E.export_new(original,target/'Roundtrip.json')
for part in v['parts']:
    ob=bpy.data.objects['Mira_'+part['id']]
    old=ob.data;ob.data=group(part,2);bpy.data.meshes.remove(old)
for k,s in {0:'#1e3c55',1:'#c53720',2:'#cd8035',3:'#fbeaa6',7:'#ffa24b',8:'#f03d21',10:'#1b5267',11:'#f5c76c'}.items():
    tint(material[k],s)
bpy.context.view_layer.update()
data=E.collect(bpy.context,2)
E.export_new(data,target/'Clouds.json')
bpy.context.scene.mira_revision=3
bpy.context.scene.unit_settings.system='METRIC'
for sc in bpy.data.screens:
    for ar in sc.areas:
        if ar.type=='VIEW_3D':
            area=ar.spaces.active
            area.shading.color_type='MATERIAL'
            area.region_3d.view_distance=5.1
            area.region_3d.view_location=(0,0,1)
            area.region_3d.view_rotation=Vector((.29,1,-.307)).to_track_quat('-Z','Y')
            area.overlay.show_floor=False
            area.overlay.show_relationship_lines=False
            area.overlay.show_extras=False
bpy.ops.wm.save_as_mainfile(filepath=str(target/'Clouds.blend'),compress=True)
ret=bpy.ops.export_scene.gltf(filepath=str(target/'Clouds.glb'),export_format='GLB',use_selection=True,export_extras=True,export_apply=True,export_yup=True)
assert ret=={'FINISHED'}
bpy.ops.wm.open_mainfile(filepath=str(target/'Clouds.blend'),load_ui=False)
assert E.collect(bpy.context,2)==data
key=bpy.data.objects['Mira_wing']
key.location.x+=.035
bpy.context.view_layer.update()
bad=E.collect(bpy.context,3)
E.export_new(bad,target/'Shift.json')
assert bad['parts'][1]['pivot']==[35,0,0]
# Only in the ephemeral test session.
key.scale.x=-1
bpy.context.view_layer.update()
try:E.collect(bpy.context,3)
except ValueError as err:assert '负缩放' in str(err)
else:raise RuntimeError('negative scale went through')
E.unregister()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(target/'Clouds.glb'))
checks=[]
for ob in bpy.context.scene.objects:
    if ob.type!='MESH':continue
    p=next(k for k in data['parts'] if ob.name=='Mira_'+k['id'])
    mesh=ob.data;mesh.calc_loop_triangles()
    assert len(mesh.loop_triangles)==len(p['tri'])//4
    xyz=[E.to_book(ob.matrix_world@v.co,E.POSITIONS[p['id']]) for v in mesh.vertices]
    source={tuple(p['xyz'][j:j+3]) for j in range(0,len(p['xyz']),3)}
    assert set(map(tuple,xyz))==source
    checks.append(dict(id=ob.name,exportedVertices=len(xyz),unique_mm=len(source),triangles=len(mesh.loop_triangles)))
assert len(checks)==2
(target/'Check.json').write_text(json.dumps(dict(blender=bpy.app.version_string,roundtrip=True,negative_scale='rejected',glb=checks),indent=2),encoding='utf8')
print(checks)
