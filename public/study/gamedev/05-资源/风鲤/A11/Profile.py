"""Profile for the book's 2.4 m fabric carp. x=right, y=forward, z=up in Blender."""
import math,json,sys
from pathlib import Path
NX,NV,L=64,40,2.4
# Mouth, shoulder, barrel, peduncle and tail. Separate side and vertical radii.
SECTIONS=[(0,.226,.226),(.035,.232,.236),(.17,.24,.288),(.32,.208,.306),
 (.51,.18,.268),(.68,.145,.20),(.785,.096,.145),(.845,.076,.162),(.965,.052,.26),(1,.046,.288)]
def curve(u,k):
    p=SECTIONS
    i=next(i for i in range(1,len(p)) if p[i][0]>=u)
    x0,x1=p[i-1][0],p[i][0]
    def slope(t):
        r,l=min(len(p)-1,t+1),max(0,t-1)
        return (p[r][k]-p[l][k])/(p[r][0]-p[l][0])
    t=(u-x0)/(x1-x0)
    return (1-t*t*(3-2*t))*p[i-1][k]+t*t*(3-2*t)*p[i][k]+(x1-x0)*t*(1-t)*((1-t)*slope(i-1)-t*slope(i))
def ease(a,b,x):
    s=max(0,min(1,(x-a)/(b-a)))
    return s*s*(3-2*s)
def point(i,j):
    u=i/NX
    a=(j%NV)*math.tau/NV
    f=ease(0,.18,u)
    crease=f*(.028*math.cos(9*a+3*u)+.021*math.sin(14*a-4*u))
    x=L*(u-.074*ease(.80,1,u)*(1-abs(math.cos(a))))
    y=-curve(u,1)*math.sin(a)*(1+crease)
    z=curve(u,2)*math.cos(a)*(1+crease)-.068*u*u
    return x,y,z
def mesh():
    p=[point(i,j) for i in range(NX+1) for j in range(NV)]
    f=[];uv=[]
    for i in range(NX):
        for j in range(NV):
            quad=[(i,j),(i,j+1),(i+1,j+1),(i+1,j)]
            f.append([r*NV+s%NV for r,s in quad])
            uv.append([(r/NX,1-s/NV) for r,s in quad])
    return p,f,uv
def web(path):
    # Browser is in canonical (Unity) coordinates with V=0 on the texture's top row.
    rows=[[round(v,8) for v in (x,z,y,i/NX,j/NV)] for i in range(NX+1) for j in range(NV+1) for x,y,z in [point(i,j)]]
    assert all(rows[(i+1)*(NV+1)+j][0]>rows[i*(NV+1)+j][0] for i in range(NX) for j in range(NV+1))
    path.write_text('const PaperCarp='+json.dumps(dict(nx=NX,nv=NV,vertices=rows),separators=(',',':'))+';\n',encoding='utf-8')
if __name__=='__main__':
    out=Path(sys.argv[1])
    with out.open('x',encoding='utf-8'):
        pass
    web(out)
