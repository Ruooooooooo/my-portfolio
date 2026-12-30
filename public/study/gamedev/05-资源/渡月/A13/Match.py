"""路线、访问顺序、废票以及反向代价表逐项对照。需要 Node.js。"""
import subprocess, json, random
from Course import HERE, report, parse
rng = random.Random(132023)
cases = [json.loads((HERE / (s+'.json')).read_text()) for s in ('lake','small','block','calm')]
for n in range(1024):
    cost = [rng.choice((0,0,1,1,1,6)) for _ in range(128)]
    water = [k for k,c in enumerate(cost) if c]
    if not water:
        continue
    cases.append(dict(schema='moon/1',cost=cost,start=rng.choice(water),end=rng.choice(water)))
for n in range(256):
    rows = [''.join(rng.choice('011') for x in range(16)) for y in range(8)]
    cases.append(dict(schema='pond/1',width=16,height=8,origin='top-left',board='/'.join(rows)))
data = '\n'.join(json.dumps(c) for c in cases)
result = subprocess.run(['node',str(HERE/'Match.cjs')],input=data,capture_output=True,text=True,check=True)
rows = result.stdout.splitlines()
assert len(rows)==len(cases)
for i,(text,c) in enumerate(zip(rows,cases)):
    js = json.loads(text)
    py = json.loads(json.dumps(report(c)))
    assert js==py,(i,c)
    assert js['time']['time']==js['flow']['time']==js['star']['time']
for bad in [None,{},4,dict(cases[0],start=True),dict(cases[0],end=0),dict(cases[0],cost=[1]*127+[False])]:
    try:parse(bad)
    except ValueError:continue
    raise AssertionError(bad)
print('Python and JS match',len(cases),'maps × 4 modes')
