# Restore the 700-triangle teaching LOD by changing the sign and adding a cheap route.
# Usage: blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Restore.py -- Kiosk.blend Kiosk_LOD.blend Badge.blend new-output
from pathlib import Path
import bpy,bmesh,sys,json
args=sys.argv[sys.argv.index('--')+1:]
stage,lod,badge,out=map(lambda s:Path(s).resolve(),args)
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('New background process required')
out.mkdir(exist_ok=True,parents=True)
for name in ['Lite.blend','Lite.png','Count.json']:
    if (out/name).exists():raise FileExistsError(out/name)
bpy.ops.wm.open_mainfile(filepath=str(stage),load_ui=False,use_scripts=False)
sc=bpy.context.scene
keep={'FerryRoute','Station','Hanger'}
for ob in list(sc.objects):
    if ob.type=='MESH' and ob.get('module')!='90':
        if ob.get('part') in keep:ob.modifiers.clear()
        else:bpy.data.objects.remove(ob,do_unlink=True)
def append(sceneFile,name):
    with bpy.data.libraries.load(str(sceneFile),link=False) as (data_from,data_to):
        assert name in data_from.objects,name
        data_to.objects=[name]
    ob=data_to.objects[0];sc.collection.objects.link(ob)
    ob.hide_set(False);ob.hide_render=False;ob.hide_viewport=False
    ob.parent=bpy.data.objects['SM_Quay_Kiosk_A']
    return ob
body=append(lod,'SM_Quay_Kiosk_A_LOD2')
sign=append(badge,'SM_Ticket_Emblem_A')
assert len(body.data.vertices)==412 and len(sign.data.polygons)==40
# This particular batch contains isolated primitive components. Identify two complete discs.
bm=bmesh.new();bm.from_mesh(body.data)
left=set(bm.verts);removed=[]
while left:
    q=[left.pop()];visited=set(q)
    while q:
        v=q.pop()
        for e in v.link_edges:
            other=e.other_vert(v)
            if other not in visited:
                left.remove(other);visited.add(other);q.append(other)
    if len(visited) in (48,80) and all(v.co.y<-.96 and v.co.z>2.48 and abs(v.co.x)<.34 for v in visited):
        removed.extend(visited)
assert len(removed)==128,len(removed)
bmesh.ops.delete(bm,geom=removed,context='VERTS')
bm.to_mesh(body.data);bm.free();body.data.update()
# Retain all object transforms for the interchange exercise. Drop unused material slots.
bpy.ops.object.select_all(action='DESELECT')
for o in list(sc.objects):
    if o.type!='MESH' or o.get('module')=='90':continue
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.material_slot_remove_unused()
    o.select_set(False)
bpy.context.view_layer.update()
report={}
for ob in sc.objects:
    if ob.type!='MESH' or ob.get('module')=='90':continue
    ob.data.calc_loop_triangles()
    report[ob.name]={'triangles':len(ob.data.loop_triangles),'slots':len(ob.material_slots)}
print('RESULT',report,flush=True)
print('TOTAL',sum(a['triangles'] for a in report.values()),flush=True)
(out/'Count.json').write_text(json.dumps(report,indent=2),'utf-8')
sc.cycles.samples=12;sc.render.resolution_percentage=85;sc.render.filepath='//NewRender.png'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Lite.blend'),compress=True)
sc.render.filepath=str(out/'Lite.png');bpy.ops.render.render(write_still=True)
