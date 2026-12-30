"""No third-party dependency. Independent of the JavaScript recurrence.
Run with Python 3.10+ and Node.js 18+ in this directory (or give the full path).
"""
from pathlib import Path
import json,math,random,statistics,subprocess
from fractions import Fraction

here=Path(__file__).resolve().parent
z=statistics.NormalDist().inv_cdf(0.975)
def score(x,n):
    # Find p in [0,1] for which |x - np| = 1.96 sqrt(np(1-p)).
    def edge(outside):
        inside=x/n
        for _ in range(65):
            p=(outside+inside)/2
            if (x-n*p)**2 <= z*z*n*p*(1-p):
                inside=p
            else:
                outside=p
        return inside
    return edge(0),edge(1)
def reference(a,n,b,m):
    total=a+b
    comb=math.comb
    # Choose n positions for A, after fixing total successes and failures.
    def w(k):
        return comb(total,k)*comb(n+m-total,n-k)
    prob=Fraction(sum(w(k) for k in range(max(0,total-m),min(n,total)+1) if w(k)<=w(a)),comb(n+m,n))
    al,ah=score(a,n)
    bl,bh=score(b,m)
    d=b/m-a/n
    return dict(delta=d,p=float(prob),lo=d-math.sqrt((b/m-bl)**2+(ah-a/n)**2),hi=d+math.sqrt((bh-b/m)**2+(a/n-al)**2))
def planning(p0,p1,power=0.8,keep=1.0):
    # Approximation for equal independent groups. Not power of Fisher's exact test.
    assert 0 < p0 < 1 and 0 < p1 < 1 and p0!=p1 and 0.5<power<1 and 0<keep<=1
    p=(p0+p1)/2
    q=statistics.NormalDist().inv_cdf(power)
    n=((z*math.sqrt(2*p*(1-p))+q*math.sqrt(p0*(1-p0)+p1*(1-p1)))/(p1-p0))**2
    return math.ceil(n),math.ceil(math.ceil(n)/keep)
if __name__=="__main__":
    rng=random.Random(64933)
    rows=[[a,n,b,m] for n in range(1,13) for m in range(1,13) for a in range(n+1) for b in range(m+1)]
    rows.extend([[400,400,0,400],[0,400,400,400],[0,400,0,400],[199,400,201,400]])
    for _ in range(2048):
        n,m=rng.randint(1,400),rng.randint(1,400)
        rows.append([rng.randint(0,n),n,rng.randint(0,m),m])
    js="const F=require('./First.js').First,a=JSON.parse(require('fs').readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(a.map(row=>F.diff(...row))))"
    out=subprocess.run(["node","-e",js],cwd=here,text=True,input=json.dumps(rows),capture_output=True,check=True)
    oracle=json.loads(out.stdout)
    err=0.0
    for row,value in zip(rows,oracle,strict=True):
        ref=reference(*row)
        for k,x in ref.items():
            err=max(err,abs(value[k]-x))
            assert math.isclose(x,value[k],rel_tol=2e-12,abs_tol=0 if k=='p' else 2e-12),(row,k,value[k],x)
    print(len(rows),'independent comparisons. max abs error',err)
    print(score(5,12),score(9,12),reference(5,12,9,12))
    for p in [.55,.60,.65,.7]:
        print(.50,p,planning(.50,p,.80,.90))
