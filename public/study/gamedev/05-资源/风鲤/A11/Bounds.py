"""Test the math used by the example bounds calculation. No engine API calls."""
import json,math
from pathlib import Path
root=Path(__file__).resolve().parent
sample=json.loads((root/'Grid.js').read_text(encoding='utf-8').strip().removeprefix('const CarpProof=').removesuffix(';'))
first=json.loads((root/'Shape.js').read_text(encoding='utf-8').strip().removeprefix('const PaperCarp=').removesuffix(';'))
rows=[(1,0,0),(0,1,0),(0,0,1),(0,0,4),(.25,.6,.8),(-.31,-1.7,.8),(2.0,-4.5,-1.2)]
states=0
for i,(r,u,f) in enumerate(rows):
    extent=.20*math.sqrt((.55*u)**2+f*f)
    mx=max(abs(u*p[1]+f*p[2]+r*p[0]) for p in sample)
    # Attain the closed-form maximum at one continuous phase on the free edge.
    q=math.atan2(f,.55*u)
    assert abs(.2*(.55*u*math.cos(q)+f*math.sin(q))-extent)<1e-10
    assert mx<=extent+.000001
    print('row',i,'max sampled',round(mx,6),'envelope',round(extent,6))
    states+=len(sample)
    if i==3:assert mx>.79
for axis,row in enumerate(rows[:3]):
    low=min(p[axis] for p in first['vertices'])
    high=max(p[axis] for p in first['vertices'])
    extra=(0,.11,.20)[axis]+.001
    for v in first['vertices']:
        s=round(64*v[3])
        for t in range(65):
            y=v[axis]+sample[t*65+s][axis]
            assert low-extra<=y<=high+extra
            states+=1
    print('axis',axis,'local min/max with padding',low-extra,high+extra)
print('scalar checks',states)
