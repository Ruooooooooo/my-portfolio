# hython MakeLights.py path/to/new-lights.hip
# Use the correct extension for your licence. New process only. Verify menus for your version.
import hou,sys,math
from pathlib import Path
folder=Path(__file__).resolve().parent
path=Path(sys.argv[1]).resolve()
if hou.isUIAvailable() or path.exists() or path.suffix.lower() not in ('.hip','.hiplc','.hipnc'):
    raise RuntimeError('Use a new background scene and a new .hip, .hiplc or .hipnc target')
def menu(parm,prefix):
    labels=parm.menuLabels();tokens=parm.menuItems()
    for i,label in enumerate(labels):
        if label.lower().startswith(prefix):
            parm.set(tokens[i] if parm.parmTemplate().type()==hou.parmTemplateType.String else i)
            return
    raise RuntimeError((parm.path(),labels,'select manually: '+prefix))
obj=hou.node('/obj').createNode('geo','QuayLights',run_init_scripts=False)
def node(typ,name,*ins):
    n=obj.createNode(typ,name)
    for i,v in enumerate(ins):n.setInput(i,v)
    return n
def wr(src,inode,mode,extra=''):
    n=node('attribwrangle','W'+src+extra,inode)
    menu(n.parm('class'),mode)
    n.parm('snippet').set((folder/(src+'.vfl')).read_text(encoding='utf8'))
    return n
a=node('add','Empty')
if len(a.geometry().points()):raise RuntimeError('Input must be empty')
b=wr('01_slots',a,'detail')
c=wr('02_curve',b,'point')
style=wr('03_style',c,'point')
wire=wr('04_wire',c,'detail')
delete=node('blast','SkipMast',style)
delete.parm('group').set('mast')
if delete.parm('grouptype'):menu(delete.parm('grouptype'),'point')
box=node('box','SimpleBox')
copy=node('copytopoints','CopyLanterns',box,delete)
flash=delete
for i in range(4):flash=wr('05_step',flash,'point','_'+str(i+1))
check=wr('06_count',flash,'detail')
out=node('null','OUT_Lanterns',copy)
out.setDisplayFlag(True);out.setRenderFlag(True);obj.layoutChildren()
for n in (style,delete,wire,check,out):
    n.cook(force=True)
    if n.errors():raise RuntimeError((n.path(),n.errors()))
geo=delete.geometry()
assert len(geo.points())==11 and geo.points()[3].attribValue('addr')=='East/L04'
assert geo.points()[3].attribValue('code')==2
assert len(wire.geometry().prims())==1
assert check.geometry().attribValue('active_count')==3
if not len(out.geometry().prims()):raise RuntimeError('Copy branch empty')
hou.hipFile.save(file_name=str(path),save_to_recent_files=False)
print('Saved',hou.hipFile.path())
