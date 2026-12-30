"""Use an independent all-pairs table and count shortest routes by layers."""
from pathlib import Path
import csv
from collections import Counter
from itertools import combinations,product

ROOT=Path(__file__).resolve().parent
NAMES='草窝 灯塔 鸽屋 鱼铺 晒台 红瓦 天井 花圃'.split()
# Arcs for a loaded cat. Empty can also go back up each one-way connection.
base=[(0,1),(1,0),(1,2),(2,1),(2,3),(3,4),(4,5),(5,4),(5,0),(0,5),(1,5),(5,6),(4,7),(6,7),(7,6)]
def marker(p):return NAMES[p%8]+('*' if p>=8 else '')
def check(fish,board,full):
    jumps=set(base)|{(b,a) for a,b in base}
    while_loaded=set(jumps if full else base)
    if board is not None:
        jumps.update([board,board[::-1]])
        while_loaded.update([board,board[::-1]])
    transitions={(a,b if b!=fish else b+8) for a,b in jumps}|{(a+8,b+8) for a,b in while_loaded if a!=0}
    N=16
    d=[[0 if i==j else 1 if (i,j) in transitions else 1000 for j in range(N)] for i in range(N)]
    for k,i,j in product(range(N),repeat=3):
        d[i][j]=min(d[i][j],d[i][k]+d[k][j])
    reach=[i for i in range(N) if d[0][i]<1000]
    trap={i for i in reach if d[i][8]==1000}
    loss={(i,j) for i,j in transitions if i in reach and j in trap and i not in trap}
    ways=Counter({0:1})
    for depth in range(d[0][8]):
        for i,j in transitions:
            if d[0][i]==depth and d[0][j]==depth+1:
                ways[j]+=ways[i]
    return reach,trap,loss,d,ways[8],transitions

def decode(route):
    return [NAMES.index(n.rstrip('*'))+8*int(n.endswith('*')) for n in route.split('→')] if route else []
seen=set()
records=Counter()
for row in csv.DictReader((ROOT/'Roofs.tsv').read_text(encoding='utf-8-sig').splitlines(),delimiter='\t'):
    fish=NAMES.index(row['鱼的位置'])
    board=None if row['跳板']=='无' else tuple(NAMES.index(n) for n in row['跳板'].split('↔'))
    full=row['叼鱼可爬']=='是'
    seen.add((fish,board,full))
    reach,trap,loss,d,ways,adj=check(fish,board,full)
    records[full,bool(trap)]+=1
    assert len(reach)==int(row['可达状态数']) and len(trap)==int(row['可达坏状态数'])
    assert (float('inf') if d[0][8]>=1000 else d[0][8])==float(row['最短步数']) and ways==int(row['最短路线数'])
    assert float(row['最坏叼鱼归途'])==(float('inf') if trap else max(d[x][8] for x in reach if x>=8))
    assert loss=={tuple(decode(e)) for e in row['受困入口'].split(' / ') if e}
    example,counter=decode(row['最短路线']),decode(row['最短受困证据'])
    if d[0][8]==1000:
        assert not example and 0 in trap
        records['none']+=1
    else:assert example[0]==0 and example[-1]==8 and len(example)==1+d[0][8]
    if trap:
        assert counter[0]==0 and counter[-1] in trap and len(counter)==1+min(d[0][z] for z in trap)
    else:assert not counter
    for p in [example,counter]:
        assert all((a,b) in adj for a,b in zip(p,p[1:]))
assert set(product(range(1,8),[None]+list(combinations(range(8),2)),(False,True)))==seen
print(len(seen),len(seen)*256,records)
