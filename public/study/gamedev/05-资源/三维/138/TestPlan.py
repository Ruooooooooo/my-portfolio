# python -B TestPlan.py
import sys,math,random,json
from pathlib import Path
sys.dont_write_bytecode=True
from pier_rail import plan,geometry
from RailMaya import create # This verifies syntax and module loading, not Maya behavior.
bad=[('bad',1000,800),('../A',1000,800),('A',True,2000),('A',2401.2,1200),
     ('A',24001,1200),('A',0,1000),('A',600,0),('A',900,2401),('D',500,399)]
for row in bad:
    try:plan(*row)
    except ValueError:continue
    raise AssertionError(row)
rng=random.Random(138)
cases=json.loads((Path(__file__).resolve().parent/'jobs.json').read_text())
cases+=[('TEST',rng.randint(400,24000),rng.randint(400,2400)) for _ in range(3000)]
for i,(key,length,pitch) in enumerate(cases):
    q=plan(key,length,pitch)
    n=q['spans'];posts=q['boxes'][:n+1]
    assert n*pitch>=length and (n-1)*pitch<length
    assert len(q['boxes'])==3*n+1 and q['triangles']==12*(3*n+1)
    assert math.isclose(posts[-1][1][0],length)
    for j in range(n):
        a,b=posts[j][1][0],posts[j+1][1][0]
        assert b-a<=pitch+1e-8
        for name,(x,y,z),(w,h,d) in q['boxes'][n+1+j*2:n+3+j*2]:
            assert math.isclose(x-w/2,a+50) and math.isclose(x+w/2,b-50)
    if i>12:continue
    v,f=geometry(q['boxes'])
    for face in f:
        u,m,p=[v[k] for k in face[:3]];a=[y-x for x,y in zip(u,m)];b=[y-x for x,y in zip(u,p)]
        normal=[a[h]*b[t]-a[t]*b[h] for h,t in [(1,2),(2,0),(0,1)]]
        center=q['boxes'][face[0]//8][1]
        assert sum(normal[k]*(u[k]-center[k]*.001) for k in range(3))>0
print(len(bad),'rejected,',len(cases),'valid designs and 13 winding samples passed')
