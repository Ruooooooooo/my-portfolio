"""Compare two actual vertex functions using the same point grid on D3D11 WARP.
Run with 64-bit Python 3.10+ on Windows. No Unity/Unreal runtime is launched.
"""
from pathlib import Path
import json,sys,struct,math
from WarpDesk import Desk
BASE=Path(__file__).resolve().parent
def text(k):return (BASE/k).read_text(encoding='utf-8-sig')
def src(native):
    if native=='Unity':
        s=text("Unity/Wind.hlsl")+'\n#define ApplyWind CarpM\n'
    else:
        s='float3 ApplyWind(float Along,float Turns,float AmplitudeM){\n'+text('UE/WorldOffset.hlsl')+'\n}\n'
    return s+text('Points.hlsl')
def canon(v):
    return v[1]/100,v[2]/100,v[0]/100
def err(a,b):return max(abs(x-y) for x,y in zip(a,b))
def reference(u,t,amp):
    u=min(1,max(0,u))
    r=(min(.3,max(0,amp))*(3-2*u)*u*u)
    # Use sin phase-shifted by a quarter cycle and an unwrapped period.
    return (0,r*.55*math.sin(math.tau*(t-u+.25)),r*math.sin(math.tau*(t-u)))
def unpack(v):
    return list(struct.iter_unpack('<ffff',v))
def run():
    grid=67
    result=[];basecase=[];calls=0
    with Desk(src("Unity")) as uu,Desk(src("UE")) as eu:
        print('VS/PS sizes',uu.sizes,eu.sizes)
        for a in [-.10,0,.04,.12,.2,.28,.3,.4]:
            for p in [-113,-1,212]:
                a0=[grid,a,-1,p]
                one=unpack(uu.draw(grid,grid,a0))
                two=unpack(eu.draw(grid,grid,a0))
                peak=[0.,0.,0.];bad=[0,0];capture=[]
                for i,(s,b) in enumerate(zip(one,two)):
                    assert s[3]==b[3]==i
                    x,y=i%grid,i//grid
                    u=(x-1)/64;t=(y+p)/64
                    r=reference(u,t,a);z=canon(b)
                    for q,d in enumerate((err(r,s),err(r,z),err(s[:3],z))):
                        if not math.isfinite(d) or d>1.0e-6:raise AssertionError((i,u,t,a,r,s,z,d))
                        peak[q]=max(peak[q],d)
                    if x<=1:assert s[:3]==b[:3]==(0.,0.,0.)
                    # Negative controls: omit cm conversion, or feed xyz instead of zxy.
                    bad[0]+=int(err(s[:3],[q*.01 for q in z])>.001)
                    bad[1]+=int(err(s[:3],[q*.01 for q in b[:3]])>.001)
                    if 1<=x<=65 and 1<=y<=65 and p==-1 and a==.2:
                        capture.append([round(q,9) for q in (*s[:3],*b[:3])])
                if a>0:assert min(bad)>0
                if capture:basecase=capture
                calls+=len(one)
                result.append(dict(amplitude=a,phase0=p/64,points=len(one),peak_m=peak,faults=bad))
    assert calls==grid*grid*24 and len(basecase)==4225
    return dict(pairs=calls,rows=result),basecase
def main():
    report,grid=run()
    print(report['pairs'],'position pairs. Peak errors (m)',[max(t['peak_m'][i] for t in report['rows']) for i in range(3)])
    print('A=.2',report['rows'][13])
    record=BASE/'Results.json'
    fixture=BASE/'Grid.js'
    name='const CarpProof='
    if '--write' in sys.argv:
        record.write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
        fixture.write_text(name+json.dumps(grid,separators=(',',':'))+';\n',encoding='utf-8')
    else:
        saved=json.loads(record.read_text(encoding='utf-8'))
        old=json.loads(fixture.read_text(encoding='utf-8').strip().removeprefix(name).removesuffix(';'))
        assert saved['pairs']==report['pairs'] and len(old)==len(grid)
        assert max(err(a[:3],b[:3]) for a,b in zip(old,grid))<=2e-6
        assert max(err(a[3:],b[3:]) for a,b in zip(old,grid))<=2e-4
        print('Recorded 20 cm grid within tolerance')
if __name__=='__main__':main()
