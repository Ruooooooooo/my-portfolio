# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Batch.py -- jobs.json new
import sys,json,hashlib,math
from pathlib import Path
import bpy
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import pier_rail as rail
file,out=[Path(v).resolve() for v in sys.argv[sys.argv.index('--')+1:]]
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('Only a clean background session')
jobs=json.loads(file.read_text(encoding='utf-8-sig'));plans=[rail.plan(*r) for r in jobs]
if not plans or len(plans)!=len({q['asset'] for q in plans}):raise ValueError('Need unique plans')
out.mkdir(exist_ok=True,parents=True)
if any(out.iterdir()):raise FileExistsError(out)
bpy.ops.wm.read_factory_settings(use_empty=True)
rail.register()
ctx=bpy.context;cur=ctx.scene.cursor;report=[]
try:
    prop=ctx.scene.pier_rail
    for i,(args,q) in enumerate(zip(jobs,plans)):
        prop.code,prop.length,prop.pitch=args
        prop.folder=str(out)
        cur.location=(3.25,i*2,-1)
        assert 'FINISHED' in bpy.ops.pier.create_rail()
        obj=ctx.active_object
        before=set(ctx.selected_objects)
        assert 'FINISHED' in bpy.ops.pier.export_rail()
        assert ctx.active_object==obj and set(ctx.selected_objects)==before
        assert (obj.location-cur.location).length<1e-6
        name=q['asset'];dst=out/name;info=json.loads((dst/'rail.json').read_text())
        p=dst/info['file']
        assert info['sha256']==hashlib.sha256(p.read_bytes()).hexdigest() and (dst/'READY').read_text()=='1'
        try:rail.export(ctx,obj,str(out))
        except FileExistsError:pass
        else:raise AssertionError('overwrite')
        try:rail.build(ctx,q)
        except ValueError:pass
        else:raise AssertionError('duplicate')
        obj.data.vertices[0].co.x+=.03
        try:rail.export(ctx,obj,str(out))
        except ValueError:pass
        else:raise AssertionError('manual edit was not detected')
        obj.data.vertices[0].co.x-=.03
        assert hashlib.sha256(p.read_bytes()).hexdigest()==info['sha256']
        report.append(info)
finally:rail.unregister()
for info in report:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p=out/info['asset']/info['file']
    bpy.ops.import_scene.gltf(filepath=str(p))
    obs=[o for o in bpy.context.scene.objects if o.type=='MESH']
    assert len(obs)==1
    ob=obs[0];ob.data.calc_loop_triangles()
    assert len(ob.data.loop_triangles)==info['triangles']
    pts=[ob.matrix_world@v.co for v in ob.data.vertices]
    assert abs(min(v.x for v in pts)+.05)<1e-5
    assert abs(max(v.x for v in pts)-info['lengthMM']/1000-.05)<1e-5
    info['spanX']=max(v.x for v in pts)-min(v.x for v in pts)
    print(info['asset'],info['spanX'],info['triangles'],flush=True)
(out/'Readback.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print('Verified import, selection, manual edits, duplicate IDs and overwrite refusal')
