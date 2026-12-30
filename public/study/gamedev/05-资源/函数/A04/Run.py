"""Run with 64-bit Python 3.10+ on Windows. No third-party libraries."""
from pathlib import Path
import json,struct,math
from tempfile import mkdtemp
from WarpDesk import Desk

here=Path(__file__).resolve().parent
items=json.loads((here/'Values.json').read_text(encoding='utf-8-sig'))
code=(here/'Probe.hlsl').read_text(encoding='utf-8-sig')
report=[]
with Desk(code) as desk:
    width=4
    data=desk.draw(width,len(items)*2,[-1.375,0.625,0.25,3])
    rgba=list(struct.iter_unpack('<4f',data))
    print('D3D11 WARP, VS/PS shader model 5.0. Bytes',*desk.sizes)
    for j,row in enumerate(items):
        pixels=rgba[width*j*2:width*(j+1)*2]
        expected=float(row['want'])
        delta=max(abs(v[0]-expected) for v in pixels)
        limit=0.0006 if row['expr'].startswith(('acos(','asin(','atan','T.CalculateLevelOfDetail')) else max(1e-5,abs(expected)*2e-6)
        valid=len(pixels)==8 and all(math.isclose(v[0],expected,rel_tol=0,abs_tol=limit) and v[3]==float(expected!=-777) for v in pixels)
        report.append(dict(n=row['n'],op=row['expr'],expected=expected,observed=pixels[0][0],tolerance=limit,maxError=delta,ok=valid))
        if not valid:print('CHECK',report[-1])
    metadata=dict(device='D3D11 WARP',compiler='D3DCompiler_47',profiles=['vs_5_0','ps_5_0'],shaderBytes=desk.sizes,pixels=len(rgba),cases=len(report),checks=report)
target=Path(mkdtemp(dir=Path.cwd(),prefix='results-'))/'Readback.json'
target.write_text(json.dumps(metadata,indent=2),encoding="utf-8")
print(sum(int(q['ok']) for q in report),'of',len(report),'cases,',len(rgba),'pixels.',target)
if not all(item['ok'] for item in report):raise SystemExit(1)
