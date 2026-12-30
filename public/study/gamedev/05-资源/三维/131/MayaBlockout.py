# Maya Python. Blockout only. Y is up in this exercise. No reset, no change of scene units.
from maya import cmds as c
def create_test_frame():
    if c.upAxis(query=True,axis=True)!='y':
        raise RuntimeError('Exercise expects Maya Y-up. Use a separate Y-up scene.')
    unit=c.currentUnit(query=True,linear=True)
    scales={'m':1.0,'cm':100.0,'mm':1000.0}
    if unit not in scales:raise RuntimeError('Use m / cm / mm for this exercise.')
    rate=scales[unit]
    def piece(label,x,y,z,width,depth,height):
        # Transfer Blender (x,y,z) to Maya (x,z,-y) via a proper rotation.
        name=c.polyCube(name='Kiosk_'+label+'#',w=width*rate,h=height*rate,d=depth*rate,ch=False)[0]
        c.xform(name,worldSpace=True,translation=(x*rate,z*rate,-y*rate))
        c.parent(name,root)
    c.undoInfo(openChunk=True,chunkName='HarborKioskBlockout')
    try:
        root=c.group(empty=True,name='Kiosk_Blockout#')
        piece('Plinth',0,0,.06,2.4,1.8,.12)
        for x in [-1.08,1.08]:
            for y in [-.76,.76]:piece('Post',x,y,1.31,.135,.135,2.21)
        piece('RoofMass',0,0,2.56,2.39,2.25,.31)
        piece('Counter',0,-.85,1.031,2.06,.51,.061)
        box=c.exactWorldBoundingBox(root)
        if abs((box[3]-box[0])/rate-2.4)>1e-4:raise RuntimeError('Wrong unit or parent transform')
        print(root,unit,box)
        return root
    finally:c.undoInfo(closeChunk=True)
if __name__=='__main__':create_test_frame()
