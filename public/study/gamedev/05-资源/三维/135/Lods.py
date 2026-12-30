# Blender 5.0.1. Build static triangle LODs in a fresh background process.
# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Lods.py -- Kiosk.blend output
import bpy, sys, struct, json
from pathlib import Path
from mathutils import Vector
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('Use a new background Blender process')
args=sys.argv[sys.argv.index('--')+1:]
source=Path(args[0]).resolve();out=Path(args[1]).resolve();out.mkdir(exist_ok=True,parents=True)
for fn in ['Kiosk_LOD.blend','lods.json','lods.bin']:
    if (out/fn).exists():raise FileExistsError(out/fn)
bpy.ops.wm.open_mainfile(filepath=str(source),load_ui=False,use_scripts=False)
src=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('module')!='90']
assert len(src)==213
packed=bytearray();summary=[];lods=[]
def srgb(x):return min(255,max(0,round(255*(x*12.92 if x<=.0031308 else 1.055*x**(1/2.4)-.055))))
def create(lod):
    kept=0;verts=[];faces=[];attrs=[];mats=[];normals=[]
    def add(p,f,n,m):
        nonlocal kept
        kept+=1
        if m not in mats:mats.append(m)
        first=len(verts);verts.extend(p)
        faces.extend(tuple(first+i for i in q) for q in f);attrs.extend([mats.index(m)]*len(f))
        normals.extend(n)
        col=[srgb(c) for c in m.diffuse_color[:3]]
        for j,tri in enumerate(f):
            for k,i in enumerate(tri):
                packed.extend(struct.pack('<3h3b7B',*(round(v*5000) for v in p[i]),*(round(v*127) for v in n[j*3+k]),*col,lod,k,int(m.name=='Glow'),0))
    def box(pos,size,mat):
        points=[Vector(pos)+Vector((x*size[0]/2,y*size[1]/2,z*size[2]/2)) for z in (-1,1) for y in (-1,1) for x in (-1,1)]
        tris=[];ns=[]
        for a,b,c,d in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]:
            n=(points[b]-points[a]).cross(points[c]-points[a]).normalized()
            tris.extend([(a,b,c),(a,c,d)]);ns.extend([n]*6)
        add(points,tris,ns,bpy.data.materials[mat])
    if lod==1:
        for ob in src:
            for mod in list(ob.modifiers):
                if ob.get('part') in {'Plinth','Post','Roof','Fascia','Ledger','Capital','Sun','SunTrim'}:
                    if mod.type=='BEVEL':mod.segments=1
                else:ob.modifiers.remove(mod)
    if lod==2:
        for ob in src:
            ob.modifiers.clear()
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    for ob in src:
        tag=ob['part']
        if lod==1 and tag in {'Pull','Drawer','Wire','Tassel','Ticket','Stamp','Legend','Station','LowerFrame','Collar','Cubby','Deck'}:continue
        if lod==2 and tag not in {'Plinth','Post','Tie','Back','SidePanel','Ledger','Roof','Fascia','Gable','Ridge','Lamp','Sun','Disk','MapBorder','Map'}:continue
        ev=ob.evaluated_get(dg);mesh=ev.to_mesh()
        try:
            mesh.calc_loop_triangles();norm=ev.matrix_world.to_3x3().inverted().transposed();corners=mesh.corner_normals
            p=[ev.matrix_world@v.co for v in mesh.vertices]
            f=[tuple(tri.vertices) for tri in mesh.loop_triangles]
            n=[(norm@corners[i].vector).normalized() for tri in mesh.loop_triangles for i in tri.loops]
            add(p,f,n,ob.data.materials[0])
        finally:ev.to_mesh_clear()
    if lod==1:
        box((0,0,.195),(2.38,1.76,.04),'Cedar')
        box((0,.52,1.24),(1.66,.31,.28),'Cedar')
    if lod==2:
        box((0,0,.164),(2.38,1.76,.09),'Cedar')
        box((0,-.76,.6),(2.04,.17,.81),'Peacock')
        box((0,-.815,2),(2,.085,.32),'Peacock')
        for x in [-1.119,1.119]:box((x,0,.65),(.05,1.37,.89),'Peacock')
        for x in [-.88,.88]:box((x,-.978,2.04),(.034,.034,.54),'Brass')
    summary.append(dict(level=lod,components=kept,vertices=len(verts),tris=len(faces),
         slots=[m.name for m in mats],mins=[min(p[j] for p in verts) for j in range(3)],
         maxs=[max(p[j] for p in verts) for j in range(3)]))
    print('LEVEL',lod,kept,len(verts),len(faces),len(mats))
    return verts,faces,normals,attrs,mats
for i in range(3):lods.append(create(i))
scene=bpy.context.scene
for ob in list(scene.objects):bpy.data.objects.remove(ob,do_unlink=True)
for c in list(bpy.data.collections):bpy.data.collections.remove(c)
for j,(v,f,n,a,m) in enumerate(lods):
    name='SM_Quay_Kiosk_A_LOD'+str(j)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],f);mesh.update()
    for mat in m:mesh.materials.append(mat)
    for face,index in zip(mesh.polygons,a):
        face.material_index=index;face.use_smooth=True
    mesh.normals_split_custom_set(n)
    ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob)
    ob.hide_set(j!=0);ob.hide_render=j!=0
    ob['screen_test_only']=True;ob['level']=j
assert len(packed)==sum(s['tris'] for s in summary)*48
(out/'lods.bin').write_bytes(packed)
(out/'lods.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Kiosk_LOD.blend'),compress=True)
