from pathlib import Path
import sys,bpy,json
root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
report=json.loads((root/'Report.json').read_text(encoding='utf8'))
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('clean background only')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=str(root/'Town.obj'),forward_axis='NEGATIVE_Z',up_axis='Y',use_split_objects=True,use_split_groups=False)
sc=bpy.context.scene
assert len(sc.objects)==len(report['objects'])
triangle=0
for entry in report['objects']:
    m=sc.objects[entry['id']].data
    assert len(m.polygons)==entry['faces'] and len(m.loop_triangles)==entry['triangles']
    assert len(m.materials)>0 and all(p.area>1e-9 for p in m.polygons)
    triangle+=len(m.loop_triangles)
print('Pass',len(sc.objects),'objects',triangle,'triangles',len(bpy.data.materials),'materials')
