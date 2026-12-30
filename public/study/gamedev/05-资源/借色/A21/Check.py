"""Recompute 103 pairs independent of canvas and optionally verify every pixel in the opening image."""
import json,math
from pathlib import Path
root=Path(__file__).resolve().parent
readings=json.loads((root/"Tea.json").read_text(encoding="utf8"))
def linear(v):
    q=v/255
    return q/12.92 if q<=.04045 else ((q+.055)/1.055)**2.4
def code(v):
    q=12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055
    return math.floor(max(0,min(1,q))*255+.5)
def Y(rgb):
    return sum(a*linear(v) for a,v in zip([.2126,.7152,.0722],rgb))
patch=[134,157,146]
dark=[48,56,48]
bright=[235,221,189]
def result(mode,m):
    if mode==0:return patch,patch
    if mode==1:return tuple([code(linear(v)*w) for v,w in zip(patch,p)] for p in [(1.28,1,.7),(.72,.9,1.24)])
    return ([(u*(100-m)+v*m+50)//100 for u,v in zip(dark,bright)],
            [code((linear(u)*(100-m)+linear(v)*m)/100) for u,v in zip(dark,bright)])
diffs=[]
assert [(o['mode'],o['m']) for o in readings]==[(0,50),(1,50)]+[(2,i) for i in range(101)]
for o in readings:
    m=o['m']
    a,b=result(o['mode'],m)
    assert a==o['a'] and b==o['b'],(m,a,b,o)
    assert abs(Y(a)-o['Y1'])<.000051 and abs(Y(b)-o['Y2'])<.000051
    if o['mode']==2:
        target=(Y(dark)*(100-m)+Y(bright)*m)/100
        diffs.append((abs(Y(a)-target),abs(Y(b)-target),m))
print('cases',len(readings),'Y at endpoints',Y(dark),Y(bright))
print('Max Y error against unrounded linear interpolation',max(t[0] for t in diffs),max(t[1] for t in diffs))
print('m=50',diffs[50])
try:
    from PIL import Image
except ImportError:
    print('Optional PNG verification skipped (Pillow not found).')
else:
    im=Image.open(root/"Tea.png").convert('RGB')
    assert im.size==(2240,864)
    for ofs in [0,1120]:
        assert im.crop((460+ofs,532,660+ofs,596)).getcolors()==[(12800,tuple(patch))]
    print('Opening PNG verified, two samples of 12800 pixels each.')
