# Blender 5.0.1, clean process with no document. Test only, never saves over input.
# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P RoundTrip.py -- Lite.blend empty-folder
import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
file,out=[Path(v).resolve() for v in sys.argv[sys.argv.index('--')+1:]]
if bpy.data.filepath or not bpy.app.background:raise RuntimeError('Use a clean background process')
out.mkdir(parents=True,exist_ok=True)
if any(out.iterdir()):raise FileExistsError('Output folder must be empty')
def ok(r):
    if 'FINISHED' not in r:raise RuntimeError(str(r))
def take():
    bpy.context.view_layer.update()
    items={};pts=[]
    for o in bpy.context.scene.objects:
        if o.type!='MESH':continue
        me=o.data;me.calc_loop_triangles()
        space=[o.matrix_world@v.co for v in me.vertices];pts.extend(space)
        mn=[min(v[k] for v in space) for k in range(3)];mx=[max(v[k] for v in space) for k in range(3)]
        uv=me.uv_layers.active
        item={'tri':len(me.loop_triangles),'points':len(me.vertices),'materials':[m.name if m else None for m in me.materials],'uv':len(me.uv_layers),'origin':list(o.matrix_world.translation),'min':mn,'max':mx}
        # UV bounds alone can miss a mirror. Use nearly topmost / rightmost face corner.
        if 'M_Ticket_Emblem' in item['materials']:
            idx=max(range(len(me.loops)),key=lambda i:space[me.loops[i].vertex_index].z)
            item['normal']=list((o.matrix_world.to_3x3().inverted().transposed()@me.polygons[0].normal).normalized())
            if uv:item['uvTop']=list(uv.data[idx].uv)
            item['textures']=[n.image.name for m in me.materials if m and m.node_tree for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]
        items[o.name]=item
    return {'triangles':sum(v['tri'] for v in items.values()),'objects':len(items),'points':len(pts),'span':[max(v[i] for v in pts)-min(v[i] for v in pts) for i in range(3)],'data':items}
ok(bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False))
for o in list(bpy.context.scene.objects):
    if o.type!='MESH' or o.get('module')=='90':bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action='SELECT')
data={'source':take()}
for k in ('glb','fbx','usdc'):
    p=out/('Booth.'+k)
    op={
     'glb':lambda:bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_yup=True,export_tangents=True,export_animations=False,export_image_format='AUTO'),
     'fbx':lambda:bpy.ops.export_scene.fbx(filepath=str(p),axis_forward='-Z',axis_up='Y',global_scale=1.0,apply_unit_scale=True,add_leaf_bones=False,bake_anim=False,path_mode='COPY',embed_textures=True),
     'usdc':lambda:bpy.ops.wm.usd_export(filepath=str(p),export_materials=True,export_textures_mode='NEW',convert_world_material=False,export_animation=False)
    }
    ok(op[k]())
    if k=='fbx':
        # Specific to Blender binary FBX when embedding textures. Suppress absolute producer paths.
        # Do not change relative paths, lengths or binary offsets. Read back below.
        buf=p.read_bytes()
        for ab in [file,out/'Booth.fbm'/'BaseColor.png',out/'Booth.fbm'/'Normal.png']:
            raw=str(ab).encode('utf8')
            head=b'X:\\'
            final=b'\\'+ab.name.encode('utf8')
            if len(raw)>=len(head)+len(final):
                buf=buf.replace(raw,head+b'_'*(len(raw)-len(head)-len(final))+final)
        p.write_bytes(buf)
for k in ('glb','fbx','usdc'):
    ok(bpy.ops.wm.read_factory_settings(use_empty=True))
    p=out/('Booth.'+k)
    op={
       'glb':lambda:bpy.ops.import_scene.gltf(filepath=str(p)),
       'fbx':lambda:bpy.ops.import_scene.fbx(filepath=str(p),use_custom_normals=True),
       'usdc':lambda:bpy.ops.wm.usd_import(filepath=str(p))
    }
    ok(op[k]());data[k]=take();print(k,data[k]['span'],data[k]['triangles'],flush=True)
(out/'Audit.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
