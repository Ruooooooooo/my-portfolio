from pathlib import Path
from math import hypot
from html import escape
from Dock import tasks, loop, spans, cargo, Links
d = Path(__file__).resolve().parent
blue='#124056'; coral='#aa341c'; moss='#006e61'; fill='#faf6ed'; mid='#506970'
s=''
def start(title):
    global s
    s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 428" width="1000" height="428" role="img"><title>'+escape(title)+'</title><rect width="100%" height="100%" fill="'+fill+'"/><g font-family="Microsoft Yahei, sans-serif" font-size="22" text-anchor="middle" fill="'+blue+'">'
    s+='<path d="M500 34V396" fill="none" stroke="#c2c3ad"/>'
def put(txt,x,y,col=blue,size=23):
    global s
    s+=f'<text x="{x}" y="{y+size*.34}" fill="{col}" font-size="{size}">{escape(str(txt))}</text>'
def dot(text,x,y,ink=blue,r=26):
    global s
    s+=f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{ink}" stroke-width="3"/>'
    put(text,x,y,ink,24)
def line(x,y,u,v,col=mid,w=3):
    global s
    s+=f'<path d="M{x:.1f},{y:.1f} L{u:.1f},{v:.1f}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linecap="round"/>'
def arrow(a,b,ink=mid):
    x,y=a;u,v=b;dx=u-x;dy=v-y
    l=hypot(dx,dy);dx/=l;dy/=l
    tx=u-30*dx;ty=v-30*dy
    line(x+28*dx,y+28*dy,tx,ty,ink)
    for f in (9,-9):line(tx-dx*14+f*dy,ty-dy*14-f*dx,tx,ty,ink)
def save(name):
    (d/(name+'.svg')).write_text(s+'</g></svg>',encoding='utf-8')
start('左侧只新修两座桥，右侧只考虑甲到丙的最短路')
edges=[(3,0,1),(3,1,2),(4,0,2)]
for i,x in enumerate((250,750)):
    put(('接通三个岛','从甲去丙')[i],x,54,blue,28)
    pts=[(x-156,259),(x,123),(x+156,259)]
    used=spans(3,edges) if not i else [min(e for e in edges if e[1:]==(0,2))]
    for j,e in enumerate(edges):
        w,a,b=e;u,v=pts[a];p,q=pts[b]
        col=moss if e in used else '#ccd4c8'
        line(u,v,p,q,col,7 if e in used else 3)
        put(w,(u+p)/2+[-20,20,0][j],(v+q)/2+[-19,-19,25][j],mid if e not in used else moss,25)
    for t,pt in zip('甲乙丙',pts):dot(t,*pt)
    put(('总造价','路程')[i]+'　'+str(sum(t[0] for t in used)),x,360,moss,26)
save('Bridge')

start('依赖图。红色的 B 和 D 构成一环，E 位于下游。')
for i,x in enumerate((250,750)):
    jobs=dict(A=[],B=['A'],C=['A'],D=['B','C'],E=['D'])
    if i:jobs['B'].append('D')
    layers,blocked=tasks(jobs)
    cycle=set(loop(jobs))
    put(('哪些可以同时开工','哪些互相等着对方')[i],x,55,blue,28)
    pts=dict(A=(x-179,214),B=(x-58,131),C=(x-58,293),D=(x+64,214),E=(x+177,214))
    for k,dps in jobs.items():
        for src in dps:
            ax,ay=pts[src];bx,by=pts[k]
            red=src in cycle and k in cycle
            off=(10 if src=='B' else -10) if red else 0
            arrow((ax+off*.56,ay-off*.85),(bx+off*.56,by-off*.85),coral if red else mid)
    for k,(u,v) in pts.items():
        dot(k,u,v,coral if k in cycle else mid if k in blocked else moss)
    put(('  →  '.join(''.join(b) for b in layers) if not i else '环内 B、D　　被挡住 E'),x,373,moss if not i else coral,23)
save('Jobs')

start('左边按大小合并连通块。右边按照保留的日志撤回两次。')
q=Links(4)
q.join(0,1)
snap=q.snapshot()
q.join(2,3)
q.join(1,3)
for i,x in enumerate((250,750)):
    if i:q.undo(snap)
    put(('三次合并之后','退回第一次合并之后')[i],x,54,blue,28)
    pts=[(x-36,119),(x-143,212),(x+88,212),(x+161,300)] if not i else [(x-144,140),(x-144,277),(x+4,140),(x+141,140)]
    for k,(u,v) in enumerate(pts):
        if q.parent[k]!=k:arrow((u,v),pts[q.parent[k]])
        dot(k,u,v,blue if q.parent[k]!=k else moss)
        if q.parent[k]==k:put('× '+str(q.size[k]),u,v-48 if i else v+61,moss,22)
    put('parent    [ '+',  '.join(map(str,q.parent))+' ]',x,373,mid,23)
save('Undo')
