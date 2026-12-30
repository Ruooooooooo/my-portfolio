# Compare D3D11 derivative use with Edge WebGL2 at exactly 240 x 144.
from pathlib import Path
import json,sys,re
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from Run import Desk,plate
src=(here/'Print.hlsl').read_text(encoding='utf-8')
specs=json.loads((here/'List.json').read_text('utf8'))
from uuid import uuid4
out=Path.cwd()/('probes-'+uuid4().hex[:12])
out.mkdir()
print(out)
for i,x in enumerate(specs,1):
    text=(here/'Loose'/('A05-'+x['fn']+'.shader')).read_text(encoding='utf-8')
    h='#ifndef TIDE_PAPER_05'+text.split('#ifndef TIDE_PAPER_05')[1].split('struct VaryingTi')[0]
    for key in ['base','fine','coarse']:
        body=h if key=='base' else re.sub(r'fwidth\((\w+)\)',lambda m:'(abs(ddx_'+key+'('+m[1]+'))+abs(ddy_'+key+'('+m[1]+')))',h)
        with Desk(src.replace('#include "Tide.hlsl"',body)) as obj:
            row=plate(obj,i,x['value']/100,1,240,144,out/f'{i:02}-{key}.png')
            if key=='base':
                baseline=next(e for e in json.loads((here/'Frames'/'Run.json').read_text('utf8'))['cases'] if e['plate']==i and e['size']==[240,144] and e['aa']==1 and abs(e['k']-x['value']/100)<1.e-6)
                assert baseline['rgb']==row['rgb'], (i,key,baseline['rgb'],row['rgb'])
        print(x['fn'],key,row['rgb'][:6])
print('36 derivative variants passed')
