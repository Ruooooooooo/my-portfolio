"""Compare original DX11 readbacks. Read-only, uses Python 3.10+, Pillow, NumPy."""
from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path(__file__).resolve().parent
def load(k):
    img=Image.open(root/f'163-{k}.png').convert('RGB')
    assert img.size==(768,768)
    return np.asarray(img,dtype=np.int16)
def diff(a,b,mask=None):
    delta=np.max(np.abs(load(a)-load(b)),axis=2)
    if mask is not None:delta=delta[mask]
    return {'samples':int(delta.size),'changed':int((delta!=0).sum()),'peakCode':int(delta.max()),'meanPeak':float(delta.mean())}
clear=np.max(load(8),axis=2)==0
report={'clear0_32':diff(16,17),'clearRef':diff(11,16),'visible0_30':diff(12,14),
        'outside':diff(12,14,clear),'fade':diff(18,19),'light':diff(13,20),'shock':diff(13,21)}
print(json.dumps(report,indent=2))
assert not report['clear0_32']['changed'] and not report['clearRef']['changed']
assert report['visible0_30']['changed']>1000
assert report['outside']['peakCode']<=1
for k in ('fade','light','shock'):assert report[k]['changed']>0
