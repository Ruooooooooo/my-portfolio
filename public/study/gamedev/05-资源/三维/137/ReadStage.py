# blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P ReadStage.py -- Final/Pair.usda
from pxr import Usd,UsdGeom
import sys
from pathlib import Path
s=Usd.Stage.Open(str(Path(sys.argv[-1]).resolve()))
assert s
print("METRES",UsdGeom.GetStageMetersPerUnit(s),"UP",UsdGeom.GetStageUpAxis(s))
for name,x,visible in (('Near',0,'inherited'),('Far',2.4,'invisible')):
    p=s.GetPrimAtPath('/Dock/'+name+'/SM_Ticket_Emblem_A/SignLow')
    assert p and p.IsA(UsdGeom.Mesh)
    off=UsdGeom.Xformable(p).ComputeLocalToWorldTransform(Usd.TimeCode.Default()).ExtractTranslation()
    v=UsdGeom.Imageable(p).ComputeVisibility()
    print(p.GetPath(),off,v)
    assert abs(off[0]-x)<1e-5 and v==visible
stage=Usd.Stage.Open(str(Path(sys.argv[-1]).resolve().with_name('Booth.usdc')))
p=stage.GetPrimAtPath('/root/SM_Ticket_Emblem_A/SignLow')
assert UsdGeom.Imageable(p).ComputeVisibility()=='inherited'
print('Base is visible')
