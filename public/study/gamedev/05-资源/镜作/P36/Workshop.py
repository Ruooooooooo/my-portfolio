"""Blender 5.0.1 • export only the two marked mirror pieces.
This file is also a standalone Blender add-on. Export is local and explicit.
"""
bl_info={"name":"照归 镜件交付","author":"游戏研发知识全书","version":(1,0,0),"blender":(5,0,0),"category":"Import-Export","location":"3D View > Sidebar > 照归"}
from pathlib import Path
import json, math
import bpy
from bpy.props import StringProperty, IntProperty
from bpy_extras.io_utils import ExportHelper
from mathutils import Vector

POSITIONS={'plain':-1.17,'wing':1.17}
SLOTS=['底釉','朱漆','金钉','灯珠','镜胎','镜沿','刻痕','横梁','红羽','羽轴','云头漆','螺钿']
def srgb_byte(x):
    if not math.isfinite(x) or x<0 or x>1.00001:
        raise ValueError('基础色须为非 HDR 颜色')
    return max(0,min(255,round(255*(12.92*x if x<=0.0031308 else 1.055*x**(1/2.4)-0.055))))
def linear(x):
    s=x/255
    return s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4
def color_of(m):
    if not m:raise ValueError('材质槽为空')
    if m.node_tree is not None:
        bs=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED']
        if len(bs)!=1:raise ValueError('请用一个 Principled BSDF 及直接基础色')
        socket=bs[0].inputs['Base Color']
        if socket.is_linked:raise ValueError('镜件色表暂不接受纹理连接，先烘成纯色')
        rgb=socket.default_value[:3]
    else:rgb=m.diffuse_color[:3]
    return '#'+''.join('%02x'%srgb_byte(x) for x in rgb)
def to_book(p,base_x):
    return [round((p.x-base_x)*1000),round(p.z*1000),round(-p.y*1000)]
def collect(context,revision):
    objects=[o for o in context.scene.objects if 'mirror_part' in o]
    if len(objects)!=2 or {o['mirror_part'] for o in objects}!=set(POSITIONS):
        raise ValueError('每个工位只能有一个带 mirror_part 的物体。应为 plain 和 wing')
    colors=[None]*12
    parts=[]
    deps=context.evaluated_depsgraph_get()
    for key,offset in POSITIONS.items():
        source=next(o for o in objects if o['mirror_part']==key)
        obj=source.evaluated_get(deps)
        if obj.type!='MESH':raise ValueError('请保留网格物体')
        if obj.matrix_world.to_3x3().determinant()<=1e-8:
            raise ValueError('检测到零缩放或负缩放，请在工位中应用变换并核对法线')
        table={}
        for i,sl in enumerate(obj.material_slots):
            m=sl.material
            if m is None or 'mirror_slot' not in m:raise ValueError(key+' 存在没有 mirror_slot 的材质')
            ix=m.get('mirror_slot')
            if not isinstance(ix,int) or not 0<=ix<12:raise ValueError('材质号超出 0..11')
            co=color_of(m)
            if colors[ix] is not None and colors[ix]!=co:raise ValueError('同一个槽号用了两种色 '+str(ix))
            colors[ix]=co
            table[i]=ix
        mesh=obj.to_mesh()
        try:
            mesh.calc_loop_triangles()
            if len(mesh.vertices)>18000 or len(mesh.loop_triangles)>6000:raise ValueError('网格超过传递上限，请检查修改器')
            xyz=[];tri=[]
            for v in mesh.vertices:xyz.extend(to_book(obj.matrix_world@v.co,offset))
            for t in mesh.loop_triangles:
                tri.extend(t.vertices[:])
                tri.append(table[t.material_index])
            parts.append(dict(id=key,pivot=to_book(obj.matrix_world.translation,offset),xyz=xyz,tri=tri))
        finally:obj.to_mesh_clear()
    if None in colors:raise ValueError('两件合计需要保留 12 个材质编号')
    return dict(v='mirror-mm/1',revision=revision,colors=colors,parts=parts)
def export_new(v,filename):
    with Path(filename).open('x',encoding='utf8') as f:
        json.dump(v,f,separators=(',',':'))
class MIRA_OT_export(bpy.types.Operator, ExportHelper):
    bl_idname='export_scene.mira_mm'
    bl_label='导出镜件 JSON'
    filename_ext='.json'
    filter_glob:StringProperty(default='*.json',options={'HIDDEN'})
    def execute(self,context):
        try:
            export_new(collect(context,context.scene.mira_revision),self.filepath)
        except FileExistsError:
            self.report({'ERROR'},'请用新文件名，原文件保持不变')
            return {'CANCELLED'}
        except Exception as exc:
            self.report({'ERROR'},str(exc)[:130])
            return {'CANCELLED'}
        self.report({'INFO'},'镜件已导出，交给验镜台检查')
        return {'FINISHED'}
class MIRA_PT_delivery(bpy.types.Panel):
    bl_idname='MIRA_PT_delivery'
    bl_label='镜件交付'
    bl_space_type='VIEW_3D'
    bl_region_type='UI'
    bl_category='照归'
    def draw(self,context):
        box=self.layout
        box.prop(context.scene,'mira_revision',text='修订号')
        for k in POSITIONS:
            a=[o for o in context.scene.objects if o.get('mirror_part')==k]
            if len(a)==1:
                box.label(text=k+'　'+a[0].name)
            else:box.label(text=k+'　数量应为 1',icon='ERROR')
        box.label(text='修改基础色，保留槽号和物体原点')
        box.operator(MIRA_OT_export.bl_idname,icon='EXPORT')
def register():
    bpy.utils.register_class(MIRA_OT_export)
    bpy.utils.register_class(MIRA_PT_delivery)
    bpy.types.Scene.mira_revision=IntProperty(default=3,min=1,max=99999)
def unregister():
    del bpy.types.Scene.mira_revision
    bpy.utils.unregister_class(MIRA_PT_delivery)
    bpy.utils.unregister_class(MIRA_OT_export)
if __name__=='__main__':register()
