import bpy,json,sys,math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from pathlib import Path
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('Start a clean background process')
root=Path(__file__).resolve().parent
dest=root/'new-render'
dest.mkdir(exist_ok=False)
bpy.ops.wm.open_mainfile(filepath=str(root/'Kiosk.blend'),load_ui=False,use_scripts=False)
base=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('module')!='90']
bpy.ops.wm.obj_import(filepath=str(root/'Awning.obj'),forward_axis='Y',up_axis='Z')
ob=bpy.context.selected_objects[0]
bpy.context.view_layer.update()
pts=[ob.matrix_world@v.co for v in ob.data.vertices]
print('OBJ',ob.name,len(pts),len(ob.data.polygons),pts[0],pts[-1])
assert (Vector((-1.04,-.88,2.292))-pts[0]).length<1e-4
assert len(pts)==363 and len(ob.data.polygons)==640
def bvh(o):
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me=ev.to_mesh();me.calc_loop_triangles()
    try:
        return BVHTree.FromPolygons([ev.matrix_world@v.co for v in me.vertices],[tuple(t.vertices) for t in me.loop_triangles],all_triangles=True)
    finally:ev.to_mesh_clear()
others={o.name:bvh(o) for o in base}
result=[]
for dy in [0,-.2]:
    ob.location.y=dy
    bpy.context.view_layer.update()
    tree=bvh(ob)
    overlap={name:len(a) for name,tr in others.items() if (a:=tree.overlap(tr))}
    print('placed',dy,'overlaps',overlap,flush=True)
    result.append(dict(offsetY=dy,pairCount=overlap))
(dest/'Placement.json').write_text(json.dumps(result,indent=2),encoding='utf8')
assert not result[1]['pairCount']
ob.data.materials.clear()
for n in ['Red','Cream','Peacock']:ob.data.materials.append(bpy.data.materials[n])
for face in ob.data.polygons:
    column=(face.index//2)%32
    face.material_index=1 if int((column+.5)/32*9)%2 else 0
    face.use_smooth=True
ob['module']='08'
ob.parent=bpy.data.objects['SM_Quay_Kiosk_A']
def wire(name,pts,r,mat):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=1
    cu.bevel_depth=r;cu.bevel_resolution=2;cu.use_fill_caps=True
    s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    o=bpy.data.objects.new(name,cu);bpy.context.scene.collection.objects.link(o);o.data.materials.append(bpy.data.materials[mat]);o.parent=ob.parent
    return o
wire('Rear cleat',[(-1.069,-1.10,2.307),(1.069,-1.10,2.307)],.029,'Brass')
for s in [-1,1]:
    wire('Cantilever',[(s*1.04,-.81,1.87),(s*1.04,-1.858,2.092)],.015,'Brass')
    wire('Side seam',[(s*1.04,-1.08,2.285),(s*1.04,-1.87,2.099)],.017,'Peacock')
wire('Front hem',[(q.x,q.y-.2,q.z) for q in pts[-33:]],.021,'Peacock')
scene=bpy.context.scene;scene.render.filepath='//CanopyRender.png'
scene.camera.data.ortho_scale=5.22;scene.cycles.samples=12;scene.render.resolution_percentage=85
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Fitted.blend'),compress=True)
scene.render.filepath=str(dest/'Fitted.png');bpy.ops.render.render(write_still=True)
