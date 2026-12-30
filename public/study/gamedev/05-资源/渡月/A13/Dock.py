"""渡月 · 上岸以后。Python 3.10+。单独运行会打印示例并做自检。"""
from bisect import bisect_right
from collections import deque
from itertools import combinations
from math import inf
from Course import HERE, parse, neighbors, json

def waves(cost, starts):
    """清水和水草都用一步。多个源同时入队。"""
    d = {}
    q = deque()
    for u in starts:
        if not 0 <= u < 128 or not cost[u]:
            raise ValueError(u)
        if u not in d:
            d[u] = 0
            q.append(u)
    while q:
        u = q.popleft()
        for v in neighbors(u, cost):
            if v in d:
                continue
            d[v] = d[u]+1
            q.append(v)
    return d

def components(cost):
    rest = {k for k,c in enumerate(cost) if c}
    regions = []
    for k,c in enumerate(cost):
        if k in rest:
            seen = set(waves(cost, [k]))
            regions.append(seen)
            rest -= seen
    return regions

def prefix(cost):
    """二维前缀和。左闭右开。上边和左边各空出一格。"""
    p = [[0]*17 for _ in range(9)]
    for y in range(8):
        for x in range(16):
            p[y+1][x+1] = (p[y][x+1]+p[y+1][x]-p[y][x]
                            +int(cost[16*y+x]==6))
    def area(x0,y0,x1,y1):
        if not 0<=x0<=x1<=16 or not 0<=y0<=y1<=8:
            raise ValueError('rectangle')
        return p[y1][x1]-p[y0][x1]-p[y1][x0]+p[y0][x0]
    return area

class Links:
    """按大小合并，保留可撤销记录。不压缩路径。"""
    def __init__(self,n):
        self.parent = list(range(n))
        self.size = [1]*n
        self.log = []

    def find(self,i):
        if not 0<=i<len(self.parent):
            raise ValueError(i)
        while i != self.parent[i]:
            i = self.parent[i]
        return i

    def join(self,a,b):
        a,b = self.find(a),self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a,b = b,a
        self.log.append((a,b))
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True

    def snapshot(self):
        return len(self.log)

    def undo(self,n):
        """n 必须来自当前历史前缀。回滚后改走新分支，旧分支的标记作废。"""
        if not 0<=n<=len(self.log):
            raise ValueError(n)
        while len(self.log)>n:
            a,b = self.log.pop()
            self.size[a] -= self.size[b]
            self.parent[b] = b

def spans(n,edges):
    """每条无向边是 (造价,甲,乙)。若各岛无法全部接通，返回 None。"""
    links = Links(n)
    chosen = []
    for w,u,v in sorted(edges):
        if links.join(u,v):
            chosen.append((w,u,v))
    return chosen if len(chosen)==n-1 else None

def tasks(deps):
    """一轮内可并行提交的任务。剩下的是阻塞集，可能还包括环的下游。"""
    if any(key not in deps for names in deps.values() for key in names):
        raise ValueError('missing input')
    count = {k:len(set(v)) for k,v in deps.items()}
    users = {k:[] for k in deps}
    for k,inputs in deps.items():
        for src in set(inputs):
            users[src].append(k)
    ready = [k for k,n in count.items() if n==0]
    batches = []
    while ready:
        batch = sorted(ready)
        batches.append(batch)
        ready = []
        for k in batch:
            for v in users[k]:
                count[v] -= 1
                if not count[v]:
                    ready.append(v)
    return batches,sorted(k for k,n in count.items() if n)

def loop(deps):
    """小表里找一条具体的回边，返回含首尾重复点的依赖环。"""
    path,active,done = [],{},set()
    def visit(k):
        if k in active:
            return path[active[k]:]+[k]
        if k in done:
            return
        active[k] = len(path)
        path.append(k)
        for dep in sorted(deps[k]):
            chain = visit(dep)
            if chain:
                return chain
        done.add(k)
        path.pop()
        del active[k]
    for k in deps:
        chain = visit(k)
        if chain:
            return chain
    return []

def cargo(items,cap):
    """小规模 0/1 背包，返回最大收益和所选名称。相同收益保留旧解。"""
    if type(cap) is not int or cap<0:
        raise ValueError('capacity')
    best = [(0,()) for _ in range(cap+1)]
    for name,mass,gain in items:
        if type(mass) is not int or mass<=0:
            raise ValueError(mass)
        for w in range(cap,mass-1,-1):
            old,chosen = best[w-mass]
            if old+gain>best[w][0]:
                best[w] = (old+gain,chosen+(name,))
    return best[cap]

def demo():
    for m in ('lake','calm','small','block'):
        cost,s,t = parse(json.loads((HERE/(m+'.json')).read_text()))
        regions = components(cost)
        d = waves(cost, [s,t])
        values = sorted(d.values())
        print(m, '各片大小',list(map(len,regions)), '三步内到任一端',bisect_right(values,3),
              '水草',prefix(cost)(0,0,16,8))
        assert sum(map(len,regions))==sum(bool(c) for c in cost)
        for u in d:
            assert d[u]==min(waves(cost,[s]).get(u,inf),waves(cost,[t]).get(u,inf))
        assert bisect_right(values,3)==sum(v<=3 for v in values)

    edges = [(3,0,1),(3,1,2),(4,0,2)]
    print('连通造价最低',spans(3,edges))
    assert spans(3,edges)==edges[:2]
    assert spans(4,edges) is None

    d = Links(4)
    d.join(0,1)
    snap = d.snapshot()
    d.join(2,3)
    d.join(1,3)
    assert not d.join(1,2)
    assert d.find(0)==d.find(3)
    d.undo(snap)
    assert d.parent==[0,0,2,3] and d.size==[2,1,1,1]

    jobs = dict(A=[],B=['A'],C=['A'],D=['B','C'],E=['D'])
    print('打包顺序',tasks(jobs))
    assert not loop(jobs)
    jobs['B'].append('D')
    print('改动后',tasks(jobs),'依赖环',loop(jobs))
    assert tasks(jobs)==([['A'],['C']],['B','D','E'])
    assert loop(jobs)==['B','D','B']

    cases = [('lamp',4,7),('line',3,6),('hook',2,4)]
    print('载重 5',cargo(cases,5))
    assert cargo(cases,5)==(10,('line','hook'))
    for n in range(7):
        for a in combinations([('a',2,1),('b',3,6),('c',4,8),('d',2,4),('e',3,2),('f',6,11)],n):
            for cap in range(12):
                opt = max(sum(x[2] for x in b) for k in range(n+1) for b in combinations(a,k) if sum(x[1] for x in b)<=cap)
                assert cargo(a,cap)[0]==opt
    cost = tuple(6 if (i*13)%11<4 else 1 for i in range(128))
    count = prefix(cost)
    for x0 in range(17):
        for x1 in range(x0,17):
            for y0 in range(9):
                for y1 in range(y0,9):
                    assert count(x0,y0,x1,y1)==sum(cost[16*y+x]==6 for x in range(x0,x1) for y in range(y0,y1))
    print('checks passed')

if __name__=='__main__':
    demo()
