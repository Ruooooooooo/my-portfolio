# Blender 5.0.1. Project the original kiosk sign onto a low disc with explicit UVs.
# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Bake.py -- Kiosk.blend new-bake
import bpy,os,json,math,sys
from pathlib import Path
from array import array
args=sys.argv[sys.argv.index('--')+1:]
source=Path(args[0]).resolve();out=Path(args[1]).resolve()
if not bpy.app.background or bpy.data.filepath:raise RuntimeError('Use a new background Blender process')
out.mkdir(exist_ok=True,parents=True)
for n in ['BaseColor.png','Normal.png','Occlusion.png','Roughness.png','Metallic.png','ORM.png','Badge.blend','measure.json']:
    if (out/n).exists():raise FileExistsError(out/n)
bpy.ops.wm.open_mainfile(filepath=str(source),load_ui=False,use_scripts=False)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.device='CPU'
sourceParts=[o for o in scene.objects if o.type=='MESH' and o.get('module')=='06' and o.get('part')!='Hanger']
for ob in list(scene.objects):
    if ob not in sourceParts:bpy.data.objects.remove(ob,do_unlink=True)
for ob in sourceParts:
    ob.parent=None
    ob.select_set(True)
size=512;count=40;radius=.372
verts=[(0,-1.025,2.85)]+[(radius*math.cos(2*math.pi*i/count),-1.025,2.85+radius*math.sin(2*math.pi*i/count)) for i in range(count)]
faces=[(0,1+i,1+(i+1)%count) for i in range(count)]
mesh=bpy.data.meshes.new('SignLow');mesh.from_pydata(verts,[],faces);mesh.update()
uv=mesh.uv_layers.new(name='UV0')
for loop in mesh.loops:
    x,y,z=verts[loop.vertex_index]
    uv.data[loop.index].uv=(.5+x*.4375/radius,.5+(z-2.85)*.4375/radius)
assert all(face.normal.y<-.999 for face in mesh.polygons)
low=bpy.data.objects.new('SM_Ticket_Emblem_A',mesh);scene.collection.objects.link(low)
low.select_set(True);bpy.context.view_layer.objects.active=low
target=bpy.data.materials.new('M_Ticket_Emblem')
if not target.node_tree:target.use_nodes=True
mesh.materials.append(target)
nodes=target.node_tree.nodes;links=target.node_tree.links
bs=nodes.get('Principled BSDF');bs.location=(100,220)
nodes.get('Material Output').location=(440,220)
imgs={};sources={}
def texture(label,color):
    img=bpy.data.images.new(label,width=size,height=size,alpha=False,float_buffer=False)
    img.colorspace_settings.name='sRGB' if color else 'Non-Color'
    img.filepath_raw=str(out/(label+'.png'));img.file_format='PNG'
    tex=nodes.new('ShaderNodeTexImage');tex.image=img;tex.label=label
    tex.location=(-900,640-len(imgs)*290);nodes.active=tex
    imgs[label]=img;sources[label]=tex
    return img
options=dict(use_selected_to_active=True,cage_extrusion=.11,max_ray_distance=.28,margin=10,margin_type='EXTEND',use_clear=True)
for label,typ in [('BaseColor','DIFFUSE'),('Normal','NORMAL'),('Occlusion','AO'),('Roughness','ROUGHNESS'),('Metallic','EMIT')]:
    scene.cycles.samples=128 if typ=='AO' else 16
    img=texture(label,label=='BaseColor')
    opts=options.copy()
    if typ=='DIFFUSE':opts['pass_filter']={'COLOR'}
    if typ=='NORMAL':opts.update(normal_space='TANGENT',normal_r='POS_X',normal_g='POS_Y',normal_b='POS_Z')
    backups={}
    if typ in ('EMIT','DIFFUSE'):
        for o in sourceParts:
            m=o.data.materials[0]
            if m in backups:continue
            clone=m.copy();backups[m]=clone
            graph=clone.node_tree;main=graph.nodes.get('Principled BSDF');value=main.inputs['Metallic'].default_value
            if typ=='EMIT':
                em=graph.nodes.new('ShaderNodeEmission')
                em.inputs[0].default_value=(value,value,value,1)
                graph.links.new(em.outputs[0],graph.nodes.get('Material Output').inputs['Surface'])
            else:main.inputs['Metallic'].default_value=0
        for o in sourceParts:o.data.materials[0]=backups[o.data.materials[0]]
    result=bpy.ops.object.bake(type=typ,**opts)
    assert 'FINISHED' in result,typ
    if backups:
        inverse={v:k for k,v in backups.items()}
        for o in sourceParts:o.data.materials[0]=inverse[o.data.materials[0]]
    img.save()
    print('BAKED',label,flush=True)
# Create a data texture from the three scalar bake outputs, with no display transform.
orm=texture('ORM',False)
data=array('f',[1])*(size*size*4)
for ch,name in enumerate(['Occlusion','Roughness','Metallic']):
    channel=array('f',[0])*(size*size*4)
    imgs[name].pixels.foreach_get(channel)
    data[ch::4]=channel[0::4]
orm.pixels.foreach_set(data);orm.update();orm.save()
for name in ['Occlusion','Roughness','Metallic']:nodes.remove(sources[name])
sources['ORM'].location=(-900,0)
links.new(sources['BaseColor'].outputs[0],bs.inputs['Base Color'])
normal=nodes.new('ShaderNodeNormalMap');normal.location=(-395,365)
links.new(sources['Normal'].outputs[0],normal.inputs['Color']);links.new(normal.outputs[0],bs.inputs['Normal'])
sep=nodes.new('ShaderNodeSeparateColor');sep.location=(-385,40)
links.new(sources['ORM'].outputs[0],sep.inputs[0]);links.new(sep.outputs[1],bs.inputs['Roughness']);links.new(sep.outputs[2],bs.inputs['Metallic'])
for o in sourceParts:
    o.select_set(False);o.hide_set(True);o.hide_render=True
for img in imgs.values():img.pack()
summary={'pixelsPerMetre':448/(2*radius),'source_count':len(sourceParts),'low_triangles':len(faces),'samples':{}}
for label,img in imgs.items():
    samples=[]
    for x,y in [(256,319),(340,317),(256,406),(256,470),(256,256)]:
        a=4*(y*size+x);samples.append([x,y]+[round(float(z),4) for z in img.pixels[a:a+3]])
    summary['samples'][label]=samples
(out/'measure.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Badge.blend'),compress=True)
print('finished badge',len(faces))
