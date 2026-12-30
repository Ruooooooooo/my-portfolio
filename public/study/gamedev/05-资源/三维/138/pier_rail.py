"""Quay Rail. Single-file legacy add-on for Blender 5.0.1. Importable layout in Python 3."""
bl_info={'name':'Quay Rail | Pier Workshop','author':'Tide Pier · 游戏研发知识全书',
         'version':(1,0,0),'blender':(5,0,0),'location':'View3D > Sidebar > Pier',
         'category':'Add Mesh','description':'Plan, build or export a single owned rail'}
import math,json,re,tempfile,hashlib,shutil
from pathlib import Path

def plan(code,length,pitch):
    if not isinstance(code,str) or not re.fullmatch(r'[A-Z][A-Z0-9]{0,11}',code):
        raise ValueError('Use 1-12 capitals/digits, start with a capital')
    if type(length)!=int or type(pitch)!=int or not 400<=length<=24000 or not 400<=pitch<=2400:
        raise ValueError('Whole mm only: length 400..24000, max pitch 400..2400')
    spans=(length+pitch-1)//pitch
    step=length/spans
    if step<=100:raise ValueError('No clear span')
    boxes=[]
    for i in range(spans+1):
        boxes.append(('P%02d'%i,(i*step,0,540),(100,100,1080)))
    for i in range(spans):
        for row,h in enumerate((460,920)):
            boxes.append(('B%02d_%d'%(i,row),((i+.5)*step,0,h),(step-100,60,60)))
    return dict(schema=1,asset='SM_Quay_Rail_'+code,lengthMM=length,pitchMM=pitch,spans=spans,
                stepMM=step,triangles=len(boxes)*12,boxes=boxes)

def geometry(blocks):
    verts=[];faces=[]
    for _,center,size in blocks:
        k=len(verts)
        for i in range(8):
            verts.append(tuple((center[j]+size[j]*(.5 if i&(1<<j) else -.5))*.001 for j in range(3)))
        for q in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]:
            faces.append(tuple(i+k for i in q))
    return verts,faces

try:import bpy
except ModuleNotFoundError:bpy=None

def build(ctx,spec):
    name=spec['asset']
    if bpy.data.objects.get(name) or bpy.data.meshes.get(name):raise ValueError('ID exists: '+name)
    v,f=geometry(spec['boxes']);mesh=bpy.data.meshes.new(name);obj=None
    try:
        mesh.from_pydata(v,[],f);mesh.update();mesh.calc_loop_triangles()
        if len(mesh.loop_triangles)!=spec['triangles'] or mesh.validate(verbose=False):
            raise ValueError('Unexpected surface count or data change')
        obj=bpy.data.objects.new(name,mesh);obj['pier_schema']=1
        obj['pier_spec']=json.dumps(spec,separators=(',',':'))
        ctx.collection.objects.link(obj)
        obj.location=ctx.scene.cursor.location.copy()
        obj.select_set(True);ctx.view_layer.objects.active=obj
        return obj
    except Exception:
        if obj:bpy.data.objects.remove(obj,do_unlink=True)
        if mesh.users==0:bpy.data.meshes.remove(mesh)
        raise

def export(ctx,obj,directory):
    """Always writes a new revision folder. Source transforms and selection stay intact."""
    if not obj or obj.type!='MESH' or obj.get('pier_schema')!=1:raise ValueError('Need a generated rail')
    spec=json.loads(obj['pier_spec']);asset=spec['asset']
    if asset!=obj.name or not re.fullmatch(r'SM_Quay_Rail_[A-Z][A-Z0-9]{0,11}',asset):raise ValueError('Changed asset name')
    code=asset.split('_')[-1];expected=plan(code,spec['lengthMM'],spec['pitchMM'])
    if spec!=json.loads(json.dumps(expected)):raise ValueError('Corrupt specification')
    verts,faces=geometry(expected['boxes'])
    mesh=obj.data
    if (obj.modifiers or mesh.shape_keys or mesh.materials or mesh.uv_layers or obj.constraints or obj.parent
        or max(abs(x-1) for x in obj.scale)>1e-6 or obj.matrix_basis.to_quaternion().angle>1e-6
        or len(mesh.vertices)!=len(verts) or len(mesh.polygons)!=len(faces)
        or any(math.dist(v.co,ref)>1e-5 for v,ref in zip(mesh.vertices,verts))
        or any(tuple(p.vertices)!=f for p,f in zip(mesh.polygons,faces))):
        raise ValueError('Use an unedited generation. Save manual work separately')
    base=Path(directory).expanduser().resolve()
    if not directory or not base.is_dir():raise ValueError('Choose an existing parent folder')
    dst=base/asset
    if dst.exists():raise FileExistsError('Revision exists: '+asset)
    old=ctx.view_layer.objects.active;sel=list(ctx.selected_objects)
    copy=None
    try:
        with tempfile.TemporaryDirectory(dir=base) as tmp:
            root=Path(tmp);glb=root/(asset+'.glb')
            copy=bpy.data.objects.new(asset+'_Export',obj.data)
            ctx.collection.objects.link(copy)
            for o in sel:o.select_set(False)
            copy.select_set(True);ctx.view_layer.objects.active=copy
            res=bpy.ops.export_scene.gltf(filepath=str(glb),use_selection=True,export_format='GLB',
                export_animations=False,export_yup=True,export_extras=False,export_cameras=False,export_lights=False)
            if 'FINISHED' not in res or not glb.is_file() or glb.read_bytes()[:4]!=b'glTF':
                raise ValueError('No valid output')
            summary={k:v for k,v in spec.items() if k!='boxes'}
            summary.update(file=glb.name,sha256=hashlib.sha256(glb.read_bytes()).hexdigest(),node=copy.name)
            (root/'rail.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
            # Reserve the new folder first. Never replace another revision.
            dst.mkdir()
            try:
                for item in (glb,root/'rail.json'):shutil.copyfile(item,dst/item.name)
                (dst/'READY').write_text('1',encoding='ascii')
            except Exception:
                # Incomplete directories have no READY and need review.
                raise
    finally:
        if copy:bpy.data.objects.remove(copy,do_unlink=True)
        for o in sel:o.select_set(True)
        ctx.view_layer.objects.active=old
    return dst

if bpy:
    from bpy.props import IntProperty,StringProperty,PointerProperty
    class PIER_PG_Rail(bpy.types.PropertyGroup):
        code:StringProperty(name='ID',default='A',maxlen=12)
        length:IntProperty(name='Length (mm)',default=2400,min=400,max=24000)
        pitch:IntProperty(name='Max pitch (mm)',default=1200,min=400,max=2400)
        folder:StringProperty(name='Parent folder',subtype='DIR_PATH')
    class PIER_OT_CreateRail(bpy.types.Operator):
        bl_idname='pier.create_rail'
        bl_label='Create at 3D cursor'
        bl_options={'REGISTER','UNDO'}
        @classmethod
        def poll(cls,ctx):return ctx.mode=='OBJECT' and ctx.collection is not None
        def execute(self,ctx):
            s=ctx.scene.pier_rail
            try:obj=build(ctx,plan(s.code,s.length,s.pitch))
            except Exception as e:
                self.report({'ERROR'},str(e));return {'CANCELLED'}
            self.report({'INFO'},obj.name);return {'FINISHED'}
    class PIER_OT_ExportRail(bpy.types.Operator):
        bl_idname='pier.export_rail'
        bl_label='Export new GLB + rail.json'
        @classmethod
        def poll(cls,ctx):return ctx.mode=='OBJECT' and ctx.active_object is not None
        def execute(self,ctx):
            try:
                folder=ctx.scene.pier_rail.folder
                if not folder:raise ValueError('Choose a parent folder')
                path=export(ctx,ctx.active_object,bpy.path.abspath(folder))
            except Exception as e:
                self.report({'ERROR'},str(e));return {'CANCELLED'}
            self.report({'INFO'},str(path));return {'FINISHED'}
    class PIER_PT_Rail(bpy.types.Panel):
        bl_idname='PIER_PT_Rail'
        bl_label='Quay Rail'
        bl_space_type='VIEW_3D'
        bl_region_type='UI'
        bl_category='Pier'
        def draw(self,ctx):
            s=ctx.scene.pier_rail;lay=self.layout
            for prop in ('code','length','pitch'):lay.prop(s,prop)
            try:
                p=plan(s.code,s.length,s.pitch)
                lay.label(text='%d spans | %.1f mm | %d tris'%(p['spans'],p['stepMM'],p['triangles']))
                lay.operator('pier.create_rail')
            except ValueError as e:lay.label(text=str(e),icon='ERROR')
            lay.separator();lay.label(text='Export active original, at origin')
            lay.prop(s,'folder');lay.operator('pier.export_rail')
    classes=[PIER_PG_Rail,PIER_OT_CreateRail,PIER_OT_ExportRail,PIER_PT_Rail]
    def register():
        for c in classes:bpy.utils.register_class(c)
        bpy.types.Scene.pier_rail=PointerProperty(type=PIER_PG_Rail)
    def unregister():
        del bpy.types.Scene.pier_rail
        for c in reversed(classes):bpy.utils.unregister_class(c)
    if __name__=='__main__':register()
