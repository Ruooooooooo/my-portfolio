"""渡月 ｜ Python 3.10+. 用标准库复核航图。x 向右，y 向下。"""
import argparse
import json
from collections import deque
from heapq import heappop, heappush
from pathlib import Path

HERE = Path(__file__).resolve().parent
W, H = 16, 8

def parse(obj):
    if not isinstance(obj, dict):
        raise ValueError('需要一个 JSON 对象')
    tag = obj.get('schema')
    if tag == 'pond/1':
        if (obj.get('width'), obj.get('height'), obj.get('origin')) != (W, H, 'top-left'):
            raise ValueError('请给一张印塘保存的 16 × 8 航图')
        raw = obj.get('board')
        if type(raw) is not str:
            raise ValueError('board 应为字符串')
        rows = raw.split('/')
        if len(rows) != H or any(len(r)!=W or set(r)-{'0','1'} for r in rows):
            raise ValueError('印塘行列不符')
        cost = [int(c) for row in rows for c in row]
        live = [k for k,c in enumerate(cost) if c]
        if not live:
            raise ValueError('需要水面')
        s = 49 if cost[49] else live[0]
        t = 62 if cost[62] else live[-1]
        if s == t:
            t = live[-1] if live[0] == s else live[0]
    elif tag == 'moon/1':
        cost, s, t = (obj.get(k) for k in ('cost','start','end'))
        if type(cost) is not list or len(cost) != W*H or any(type(c) is not int or c not in (0,1,6) for c in cost):
            raise ValueError('仅支持 128 个代价 0、1 或 6')
        if not all(type(k) is int and 0<=k<W*H and cost[k]>0 for k in (s,t)):
            raise ValueError('起终点要放在水上')
    else:
        raise ValueError('需要 moon/1 或 pond/1 格式')
    return tuple(cost), s, t

def neighbors(k, cost):
    y, x = divmod(k, W)
    for u,v in ((x,y-1),(x+1,y),(x,y+1),(x-1,y)):
        j = v*W+u
        if 0<=u<W and 0<=v<H and cost[j]:
            yield j

def unwind(parent, goal):
    if goal not in parent:
        return []
    out = [goal]
    while parent[out[-1]] is not None:
        out.append(parent[out[-1]])
    return out[::-1]

def fewest(cost, start, end):
    wait = deque([start])
    parent = {start:None}
    visits = []
    while wait:
        u = wait.popleft()
        visits.append(u)
        if u == end:
            break
        for v in neighbors(u, cost):
            if v not in parent:
                parent[v] = u
                wait.append(v)
    return unwind(parent, end), visits

def travel(cost, start, end, *, astar=False, reverse=False):
    if reverse:
        if astar:
            raise ValueError('此处反向查询需算完所有可达起点')
        start, end = end, start

    def estimate(k):
        if not astar:
            return 0
        y, x = divmod(k,W)
        ty, tx = divmod(end,W)
        return abs(y-ty)+abs(x-tx)

    h = estimate(start)
    heap = [(h,h,0,start,0)]
    serial = 0
    best = {start:0}
    parent = {start:None}
    visits, old = [], []
    while heap:
        f,h,seq,u,g = heappop(heap)
        if best[u] != g:
            old.append((u,g,best[u]))
            continue
        visits.append(u)
        if not reverse and u == end:
            break
        for v in neighbors(u, cost):
            proposal = g + (cost[u] if reverse else cost[v])
            if v in best and proposal >= best[v]:
                continue
            best[v] = proposal
            parent[v] = u
            h = estimate(v)
            serial += 1
            heappush(heap, (proposal+h,h,serial,v,proposal))
    path = unwind(parent,end)
    if reverse:
        path.reverse()
    return path, visits, old, parent, best

def report(obj):
    cost,s,t = parse(obj)
    data = {}
    for m in ('steps','time','star','flow'):
        if m == 'steps':
            r,visits = fewest(cost,s,t)
            old = []
        else:
            r,visits,old,parent,g = travel(cost,s,t,astar=m=='star',reverse=m=='flow')
        time = sum(cost[k] for k in r[1:]) if r else None
        data[m] = dict(path=r,steps=len(r)-1 if r else None,time=time,
                       expanded=visits,stale=old)
        if m == 'flow':
            data[m].update(to=[parent.get(i) for i in range(W*H)],
                           left=[g.get(i) for i in range(W*H)])
    return data

def describe(obj, data):
    c,s,t = parse(obj)
    print('起点',s,'渡口',t,'  地图上 # 为岸，~ 为水草，* 为省时路线')
    for y in range(H):
        line = ['@' if i==s else 'X' if i==t else '#' if not c[i] else
                '*' if i in data['time']['path'] else '~' if c[i]==6 else '.'
                for i in range(W*y,W*y+W)]
        print(' '.join(line))
    for m,q in data.items():
        print(m, '不可达' if q['time'] is None else f"{q['steps']} 步 / {q['time']} 拍",
              '有效取出',len(q['expanded']), '跳过',q['stale'])
        if q['path']:
            print(' -> '.join(map(str,q['path'])))

if __name__=='__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('chart',type=Path,nargs='?',default=HERE/'lake.json')
    p.add_argument('--json',action='store_true')
    options = p.parse_args()
    try:
        obj = json.loads(options.chart.read_text(encoding='utf-8-sig'))
        info = report(obj)
    except (ValueError,OSError) as ex:
        p.error(str(ex))
    if options.json:
        print(json.dumps(info,separators=(',',':')))
    else:
        describe(obj,info)
