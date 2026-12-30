"""Reproduce a pixel-stage b0 binding mistake using no engine state."""
from Stage import Stage,ROOT
from Freeze import thaw
import struct,argparse,math,json
from pathlib import Path
import numpy as np
from PIL import Image

def run(dest):
    w,h=1280,720
    ideal,meta=thaw(ROOT/'Plates/1280x720.zlib',w,h)
    expected=np.frombuffer(ideal,dtype='<f2').reshape(h,w,4)
    dest.mkdir(exist_ok=False,parents=True)
    with Stage('warp',(w,h),skip_mask_binding=True) as g:
        # This optional exercise intentionally leaves PS slot b0 unbound.
        bad=np.frombuffer(g.source.read(g),dtype='<f2').reshape(h,w,4)
        first=math.ceil(.777*h-.5)
        assert not expected[first:].any()
        print('pilot pixels below guard',np.any(bad[first:]!=0,axis=2).sum())
        assert bad[first:].any()
        hh=np.max(np.abs(expected.astype(float)-bad),axis=2)
        hh[:first]=0
        y,x=np.unravel_index(np.argmax(hh),hh.shape)
        out=dict(x=int(x),y=int(y),firstRow=first,
                 wrong=bad[y,x].tolist(),correct=expected[y,x].tolist(),
                 wrongCount=int(np.any(bad[first:]!=0,axis=2).sum()))
        print(out)
        (dest/'Incident.json').write_text(json.dumps(out,indent=2),encoding='utf8')
        # The same paired kernel is used on both plates.
        for case in ['Wrong','Correct']:
            g.blur('linear')
            data=g.show('composite')
            Image.frombytes('RGBA',(w,h),data).save(dest/(case+'.png'))
            if case=='Wrong':
                from Stage import P,U
                g.do(48,[P,U,P,P,U,U],g.source.tex,0,None,ideal,w*8,0)
                assert g.source.read(g)==ideal
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('out',type=Path)
    run(p.parse_args().out)
