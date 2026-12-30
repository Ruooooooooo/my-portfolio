# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Audit.py -- Kiosk.blend report.json
import bpy,bmesh,sys,json
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
file=Path(args[0]).resolve()
output=Path(args[1]).resolve()
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('Use a new Blender background process')
if output.exists():raise FileExistsError(output)
bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False)
dg=bpy.context.evaluated_depsgraph_get()
def one(mesh):
    bm=bmesh.new()
    try:
        bm.from_mesh(mesh)
        bm.verts.index_update();bm.edges.index_update();bm.faces.index_update()
        mesh.calc_loop_triangles()
        return dict(V=len(bm.verts),E=len(bm.edges),F=len(bm.faces),
              corners=sum(len(f.loops) for f in bm.faces),
              tri=len(mesh.loop_triangles),boundary=[e.index for e in bm.edges if e.is_boundary],
              nonManifoldEdge=[e.index for e in bm.edges if not e.is_manifold],
              badVertex=[v.index for v in bm.verts if not v.is_manifold],
              nonContiguous=[e.index for e in bm.edges if e.is_manifold and not e.is_contiguous],
              tinyFaceLocal=[f.index for f in bm.faces if f.calc_area()<1e-10])
    finally:bm.free()
report={}
for ob in bpy.context.scene.objects:
    if ob.type!='MESH' or ob.get('module')=='90':continue
    obj=ob.evaluated_get(dg);mesh=obj.to_mesh()
    try:
        report[ob.name]=dict(input=one(ob.data),evaluated=one(mesh))
    finally:obj.to_mesh_clear()
output.parent.mkdir(exist_ok=True,parents=True)
output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('meshes',len(report))
for name in ['input','evaluated']:
    print(name,{key:sum(v[name][key] if type(v[name][key])==int else len(v[name][key]) for v in report.values()) for key in next(iter(report.values()))[name]})
if 'K05_Rib_01' in report:print(report['K05_Rib_01'])
