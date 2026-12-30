"""Maya Python 3 alternative. Put this folder on sys.path. Use a new centimetre Y-up scene.
from RailMaya import create
create("A",2400,1200)
"""
from pier_rail import plan

def create(code,length,pitch):
    import maya.cmds as c
    spec=plan(code,length,pitch);key=spec['asset']
    if c.currentUnit(query=True,linear=True)!='cm' or c.upAxis(query=True,axis=True)!='y':
        raise RuntimeError('This example expects a Y-up centimetre scene')
    if c.objExists(key) or c.namespaceInfo(currentNamespace=True)!=':':
        raise RuntimeError('Use a fresh ID in the root namespace')
    if not c.undoInfo(query=True,state=True):raise RuntimeError('Undo must be enabled')
    previous=c.ls(selection=True,long=True) or []
    group=None;outside=[]
    c.undoInfo(openChunk=True,chunkName='QuayRail')
    try:
        group=c.group(empty=True,name=key,world=True)
        for name,(x,y,z),(sx,sy,sz) in spec['boxes']:
            node=c.polyCube(name=key+'_'+name,width=sx/10,height=sz/10,depth=sy/10,constructionHistory=False)[0]
            outside.append(node)
            c.xform(node,worldSpace=True,translation=(x/10,z/10,-y/10))
            c.parent(node,group);outside.pop()
        return group
    except Exception:
        if group and c.objExists(group):c.delete(group)
        for node in outside:
            if c.objExists(node):c.delete(node)
        raise
    finally:
        try:
            if previous:c.select(previous,replace=True)
            else:c.select(clear=True)
        finally:c.undoInfo(closeChunk=True)
