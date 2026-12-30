# Usage: hython MakeHDA.py NewOutput [hda | hdalc | hdanc]
# Use a standalone hython matching your license. Never run in an open working scene.
from pathlib import Path
import sys,hou
if hou.isUIAvailable():raise RuntimeError('Use standalone hython, not a working scene.')
if len(sys.argv) not in (2,3):raise RuntimeError('Pass a NEW output directory and optionally the asset extension.')
ext=sys.argv[2] if len(sys.argv)==3 else 'hda'
if ext not in ('hda','hdalc','hdanc'):raise ValueError('file extension')
here=Path(__file__).resolve().parent
out=Path(sys.argv[1]).resolve()
out.mkdir(parents=True,exist_ok=False)
sop_code='\n'.join((here/name).read_text(encoding='utf-8-sig') for name in ['City.py','HoudiniBody.py'])
compile(sop_code,'embedded','exec')
obj=hou.node('/obj').createNode('geo','DistrictStudy',run_init_scripts=False)
sub=obj.createNode('subnet','LowerWharf')
g=sub.parmTemplateGroup()
def num(k,title,value,lo,hi):
    make=hou.IntParmTemplate if isinstance(value,int) else hou.FloatParmTemplate
    g.append(make('dw_'+k,title,1,default_value=(value,),min=lo,max=hi,min_is_strict=True,max_is_strict=True))
def string(k,title,value):
    g.append(hou.StringParmTemplate('dw_'+k,title,1,default_value=(value,)))
num('seed','Parcel seed',18,0,999)
num('desired','Target width (m)',10,7,17)
num('bridges','Open bridges N=1 M=2 S=4',7,1,7)
num('style','Style seed',31,0,999)
num('pitch','Rise per metre',.46,.22,.78)
num('lod','Light detail 0 or 1',0,0,1)
string('block','Block only, blank for whole town','')
string('paint','Paint lot ID','B1_2N1')
string('anchor','Reviewed address','["B1_2N1","shop","R13-14",0,54262,68000,8841,11500]')
num('look','Paint 0 off, 1 to 3 colorway',0,0,3)
sub.setParmTemplateGroup(g)
p=sub.createNode('python','BUILD_TOWN')
slot=p.parm('python')
if slot is None:
    slot=next((a for a in p.parms() if a.parmTemplate().label()=='Python Code'),None)
if slot is None:raise RuntimeError('Find Python Code in your Python SOP and paste City.py + HoudiniBody.py.')
slot.set(sop_code)
out_node=sub.createNode('null','OUT_DISTRICT')
out_node.setInput(0,p)
outputs=[n for n in sub.children() if n.type().name()=='output']
if not outputs:outputs.append(sub.createNode('output','OUTPUT_ZERO'))
outputs[0].setInput(0,out_node)
out_node.setDisplayFlag(True);out_node.setRenderFlag(True)
sub.layoutChildren()
sub.setDisplayFlag(True);sub.setRenderFlag(True)
def check(node,count):
    node.cook(force=True)
    if node.errors():raise RuntimeError(str(node.errors()))
    geo=node.geometry()
    if not geo or len(geo.prims())!=count:raise RuntimeError('Unexpected number of polygons. Check subnet output, inputs and parameters.')
    for name in ['name','zone','build_part','shade','bays','style_id']:
        if geo.findPrimAttrib(name) is None:raise RuntimeError('Missing '+name)
    print('CHECK',node.path(),count,geo.attribValue('district_revision'))
check(sub,74180)
path=(out/('LowerWharf.'+ext)).as_posix()
typename='harborbook::lowerwharf::1.0'
if hou.nodeType(hou.sopNodeTypeCategory(),typename) is not None:raise RuntimeError('This node type is already installed in this session. Use a clean hython session.')
asset=sub.createDigitalAsset(name=typename,hda_file_name=path,description='Harbor Book Lower Wharf',
    min_num_inputs=0,max_num_inputs=0,compress_contents=True,change_node_type=True,create_backup=False)
definition=asset.type().definition()
if definition is None:raise RuntimeError('No saved asset definition')
if asset.parm('dw_desired') is None:
    definition.setParmTemplateGroup(g,create_backup=False)
asset.matchCurrentDefinition()
asset.parm('dw_block').set('B1_2')
check(asset,5716)
asset.parm('dw_block').set('')
check(asset,74180)
asset.parm('dw_look').set(2)
check(asset,74180)
asset.parm('dw_look').set(0)
asset.parm('dw_bridges').set(5)
check(asset,74186)
asset.parm('dw_bridges').set(7)
check(asset,74180)
asset.geometry().saveToFile((out/'Town.bgeo.sc').as_posix())
suffix={'hda':'hip','hdalc':'hiplc','hdanc':'hipnc'}[ext]
hou.hipFile.save(file_name=(out/('Preview.'+suffix)).as_posix(),save_to_recent_files=False)
print('Definition',definition.libraryFilePath())
print('Version',hou.applicationVersionString())
