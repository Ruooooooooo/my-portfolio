# Python 3. Stand-alone reader for the original Quay13 plan.
from collections import deque
import json,sys,math
from pathlib import Path
DIMS={'kiosk':(4,3,16),'shade':(3,2,8),'bench':(2,1,3),'lamp':(1,1,4),'pot':(1,1,2)}
def land(x,y):return 0<=x<12 and 0<=y<9 and (x!=6 or y in (4,5))
def need(ok,note):
    if not ok:raise ValueError(note)
def validate(data):
    need(type(data.get('version'))==int and data['version']==1 and data.get('site')=='Quay13'
         and data.get('gridMM')==600 and type(data.get('items'))==list and len(data['items'])<=24,'version')
    used=set();ids=set();doors=[];rows=[];cost=0
    for item in data['items']:
        k=item['kind'];r=item['rot'];n=item['id'];x=item['x'];y=item['y']
        need(k in DIMS and all(type(q)==int for q in [x,y,n,r]) and 0<=r<=3 and 1<=n<=999999 and n not in ids,'item')
        w,d,p=DIMS[k];cost+=p;ids.add(n)
        if r%2:w,d=d,w
        for j in range(y,y+d):
            for i in range(x,x+w):
                need(land(i,j) and (i,j) not in used and (i,j) not in [(0,4),(11,4)],'collision')
                used.add((i,j))
        cx=(x+w*.5)*.6;cy=-(y+d*.5)*.6
        rot=-math.pi*.5*r
        if k=='kiosk':
            # Whiteboard reference point is the centre of the front approach cell.
            u=.3;v=-1.2
            px=cx+math.cos(rot)*u-math.sin(rot)*v
            py=cy+math.sin(rot)*u+math.cos(rot)*v
            door=(math.floor(px/.6),math.floor(-py/.6))
            doors.append(door)
        rows.append((k,n,cx,cy,rot))
    need(cost<=38,'budget')
    q=deque([(0,4)]);distance={(0,4):0}
    while q:
        x,y=q.popleft()
        for p in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if p not in distance and p not in used and land(*p):
                distance[p]=distance[(x,y)]+1;q.append(p)
    need((11,4) in distance and all(p in distance for p in doors),'reachability')
    return rows,doors,cost,distance[(11,4)]
def read(path):
    need(Path(path).stat().st_size<=65536,'size')
    return validate(json.loads(Path(path).read_text('utf-8-sig')))
if __name__=='__main__':print(read(sys.argv[1]))
