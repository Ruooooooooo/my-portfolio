# Python 3.10+, Windows x64 with a local read-only PackageCache for URP 14.0.12.
import math,json,struct,sys
from pathlib import Path
from uuid import uuid4
from Reference import inputs,cases,theory,convergence,BASE
from LocalIncludes import LocalIncludes
from WarpDesk import Desk

if len(sys.argv)!=2:raise SystemExit('Usage: python -B Probe.py "<path to Library/PackageCache>"')
here=Path(__file__).resolve().parent
lib=LocalIncludes(Path(sys.argv[1]))
result=[]
peaks={}
errors=[]
resolved={}
source=(here/'Read.hlsl').read_text('utf8')
with Desk(source,compiler=lib.compile) as d:
    print('Headers',len(lib.inputs),'shader sizes',d.sizes)
    sizes=d.sizes
    for key in cases():
        raw=d.draw(12,2,inputs(**key))
        ref=theory(**key)
        if raw[:192]!=raw[192:]:raise ArithmeticError('Rows disagree')
        samples=list(struct.iter_unpack('<4f',raw[:192]))
        if len(samples)!=len(ref):raise ArithmeticError('Wrong number of probes')
        seen={name:list(v) for name,v in zip(ref,samples)}
        local=theory(**key,measured=seen)
        for name,values in seen.items():
            for j,(val,expected) in enumerate(zip(values,ref[name])):
                if not math.isfinite(val):raise ArithmeticError(name)
                delta=abs(val-expected)/max(abs(expected),1.e-4)
                if delta>peaks.get(name,{'scaledError':-1})['scaledError']:
                    peaks[name]=dict(scaledError=delta,absoluteError=abs(val-expected),input=key,component=j,seen=val,theory=expected)
                if abs(val-expected)>max(1.e-5,abs(expected)*.002):
                    errors.append(dict(input=key,channel=name,component=j,observed=val,ideal=expected))
                test=local[name][j]
                # Keep all original outliers. Check the downstream response only after
                # independently checking the geometric inputs read from the shader.
                if name in ('cosines','engineDots') and abs(val-expected)>1.e-6:
                    raise ArithmeticError((key,'directions',val,expected))
                diff=abs(val-test)
                ratio=diff/max(abs(test),1.e-4)
                if ratio>resolved.get(name,{'scaledError':-1})['scaledError']:
                    resolved[name]=dict(input=key,component=j,observed=val,check=test,scaledError=ratio)
                if diff>max(1.e-5,abs(test)*.0002):
                    raise ArithmeticError((name,j,key,val,test))
        result.append(dict(settings=key,observed=seen))
print('cases',len(result),'largest error / max(abs(ref),.0001)')
print({k:round(v['scaledError'],7) for k,v in peaks.items()})
print('ideal test outliers',len(errors),'of',len(result)*48)
print('largest conditional error',max(x['scaledError'] for x in resolved.values()))
select=next(v for v in result if v['settings']==dict(m=0,r=.5,v=60,l=60))
print(select['settings'],select['observed']['direct'])
data=dict(device='D3D11 WARP, shader model 5.0',shaderBytes=sizes,
    base=BASE,idealOutliers=errors,conditioned=resolved,dependencies=lib.inputs,peaks=peaks,furnace=convergence(),records=result)
dest=Path.cwd()/('brdf-'+uuid4().hex[:10]+'.json')
dest.write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
print(dest)
