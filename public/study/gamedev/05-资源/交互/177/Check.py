"""独立复核。精确整数列联表配合 JavaScript 递推概率，差值枚举与 t 表。"""
from itertools import product
import math, json, subprocess, statistics
from pathlib import Path
def main():
    prog="""const x=require('./Rules.cjs'),tests=[]
    for(let n=1;n<=12;n++)for(let m=1;m<=12;m++)
      for(let a=0;a<=n;a++)for(let b=0;b<=m;b++)tests.push(x.ab(a,n,b,m))
    let diff=[[20,15],[19,16],[24,22],[21,22],[31,26],[18,16],[25,25],[26,22]]
    console.log(JSON.stringify({tests,tc:Array.from({length:17},(_,i)=>x.tcrit(i+1)),r:x.paired(diff),n:[x.sample(.6,.7),x.sample(.6,.8)]}))"""
    root=Path(__file__).parent
    p=subprocess.run(['node','-e',prog],cwd=root,capture_output=True,check=True)
    result=json.loads(p.stdout)
    err=[]
    for q in result['tests']:
        n,m,a,b=(q[k] for k in ['n','m','a','b'])
        t=a+b
        low=max(0,t-m)
        weights=[math.comb(n,i)*math.comb(m,t-i) for i in range(low,min(n,t)+1)]
        p0=sum(k for k in weights if k<=weights[a-low])/math.comb(n+m,t)
        err.append(abs(p0-q['p']))
        assert -1.000001<=q['lo']<=q['diff']<=q['hi']<=1.000001
        for group in ['A','B']:
            r=q[group]
            assert 0<=r['lo']<=r['p']<=r['hi']<=1
    assert max(err)<1.e-12
    values=[12.706,4.303,3.182,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.160,2.145,2.131,2.120,2.110]
    assert max(abs(a-b) for a,b in zip(values,result['tc']))<.00051
    d=[-5,-3,-2,1,-5,-2,0,-4]
    r=result['r']
    assert math.isclose(statistics.stdev(d),r['sd'])
    tail=sum(1 for p in product((-1,1),repeat=8) if abs(sum(a*b for a,b in zip(d,p)))>=abs(sum(d)))
    assert r['tail']==tail==8 and result['n']==[356,82]
    print('Fisher exact',len(err),'max error',max(err),'t critical checked',len(values),'sign flips',tail)
if __name__=='__main__':
    main()
