"""Optional. Run in a fresh hython process only. No hip file is saved."""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
import hou
import Edges as rules

def snippet(code):
    b=rules.parse(code)
    src=Path(__file__).with_name('Pond.vfl').read_text(encoding='utf-8-sig')
    lead=src.split('// @board.begin')[0]
    end=src.split('// @board.end')[1]
    cells=','.join(str(v) for row in b for v in row)
    return lead+f'int cols={len(b[0])};\nint rows={len(b)};\nint wet[]=array({cells});\n'+end
def check(node,code):
    node.parm('snippet').set(snippet(code))
    node.cook(force=True)
    if node.errors():raise RuntimeError(node.errors())
    g=node.geometry()
    actual=list(g.attribValue('records'))
    expected=rules.all_cells(code)
    if actual!=expected:raise AssertionError((code,expected,actual))
    points=list(g.points())
    if len(points)!=sum(i>=0 for i in expected):raise AssertionError('wrong number of output points')
    cells=set()
    for p in points:
        index=p.intAttribValue('cell')
        assert index not in cells
        cells.add(index)
        attrs=[p.intAttribValue(a) for a in ('raw','edgecode','tile','turns')]
        if attrs!=rules.unpack(expected[index]):raise AssertionError((index,attrs))
if __name__=='__main__':
    if hou.isUIAvailable():raise RuntimeError('Run as a separate hython script')
    root=hou.node('/obj').createNode('geo','book_pond',run_init_scripts=False)
    try:
        src=root.createNode('add')
        wr=root.createNode('attribwrangle')
        wr.setInput(0,src)
        par=wr.parm('class')
        labels=par.menuLabels()
        i=next((i for i,name in enumerate(labels) if 'detail' in name.lower() or '细节' in name),None)
        if i is None:raise RuntimeError(('Choose Detail mode in this version',labels))
        par.set(i)
        tests=['0','1','10/01','011/010/000','011/011/000']
        for n in range(256):
            cells=[list('000'),list('010'),list('000')]
            for i,(dx,dy) in enumerate(rules.STEPS):
                if n&(1<<i):cells[1+dy][1+dx]='1'
            tests.append('/'.join(''.join(r) for r in cells))
        for code in tests:
            check(wr,code)
        print('Houdini',hou.applicationVersionString(),'OK',len(tests))
    finally:
        root.destroy()
