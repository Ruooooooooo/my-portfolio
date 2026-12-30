# Compare Python rules against real JS output. Requires Node 18+ on PATH.
import json,subprocess
from pathlib import Path
from City import district,land,building,model,linear_color,address
cwd=Path(__file__).resolve().parent
def by_js(options):
    s="""const {Delta,Eave}=require('./Rules.cjs')
let p=JSON.parse(process.argv[1]),t=Delta.town(p)
let list=t.lots.filter(k=>!p.block||k.block===p.block).map(k=>Eave.house(k,{seed:p.style,pitch:p.pitch,lod:p.lod,look:p.paint===k.id?p.look:0}))
process.stdout.write(JSON.stringify(list))"""
    return json.loads(subprocess.check_output(['node','-e',s,json.dumps(options)],cwd=cwd))
def compare(x,y,loc=''):
    if isinstance(x,dict):
        assert x.keys()==y.keys(),loc
        for k in x:compare(x[k],y[k],loc+'/'+k)
    elif isinstance(x,list):
        assert len(x)==len(y),loc
        for i,(a,b) in enumerate(zip(x,y)):compare(a,b,loc+'/'+str(i))
    elif type(x) in (int,float):
        assert abs(x-y)<1e-9,(loc,x,y)
    else:assert x==y,(loc,x,y)
id='B1_2N1'
slot=next(t for t in land() if t['id']==id)
params=[{},dict(paint=id,look=2,anchor=address(slot)),dict(block='B1_2'),dict(seed=10,desired=15),
        dict(seed=60,desired=7,pitch=.78,style=9),dict(seed=999,desired=17,pitch=.22,lod=1),
        dict(desired=14,bridges=5,style=331,lod=1),dict(seed=39,desired=12,pitch=.39)]
cases=pieces=face=0
for p in params:
    q=district(**p)
    a=[m for m in q if m['id']!='Site']
    compare(a,by_js(p))
    cases+=len(a)
    for m in q:
        for part in m['parts']:
            pieces+=1
            v,f=model(part);face+=len(f)
            c=linear_color(part[1])
            assert all(0<=u<=1 for u in c)
            mid=[sum(r[j] for r in v)/len(v) for j in range(3)]
            for poly in f:
                A,B,C=(v[i] for i in poly[:3])
                u=[B[j]-A[j] for j in range(3)]
                w=[C[j]-A[j] for j in range(3)]
                n=[u[(k+1)%3]*w[(k+2)%3]-u[(k+2)%3]*w[(k+1)%3] for k in range(3)]
                assert sum(n[k]*(A[k]-mid[k]) for k in range(3))>1e-10
    print(p,'houses',len(a),'parts',sum(len(m['parts']) for m in q),'faces',sum(6*len(m['parts'])-(m['id']!='Site') for m in q))
for bad in [dict(bridges=0),dict(block='B1_1'),dict(**params[1],desired=14)]:
    try:district(**bad)
    except ValueError:continue
    raise AssertionError(bad)
print(cases,'houses,',pieces,'components,',face,'faces (including terrain checks)')
