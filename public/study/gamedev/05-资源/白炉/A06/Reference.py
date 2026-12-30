"""Independent scalar calculations, not Unity package source. Python 3.10+."""
from math import pi,cos,sin,sqrt,radians,log
from pathlib import Path
import json
from uuid import uuid4
BASE=(.5,.4,.3)
METALS=(0,.35,1)
ROUGHS=(0,.08,.125,.20,.25,.40,.50,.60,.80,1.0)
ANGLES=[(v,v) for v in (0,15,30,45,60,70,75,80,85)]+[(20,-20),(60,0),(0,60),(60,45),(45,60),(0,-80)]
def cases():
    for metal in METALS:
        for rough in ROUGHS:
            for view,light in ANGLES:
                yield dict(m=metal,r=rough,v=view,l=light)
def inputs(v,l,r,m):
    tv,tl=radians(v),radians(l)
    return [*BASE,m,-sin(tl),0.0,cos(tl),r,sin(tv),0.0,cos(tv),1.0]
def theory(v,l,r,m,measured=None):
    nl,nv,nh,c=[cos(radians(x)) for x in (l,v,(v-l)*.5,(v+l)*.5)]
    uh,ul,offset=nh,c,1.00001
    if measured is not None:
        nl,nv,nh,c=measured['cosines']
        uh,ul,offset=measured['engineDots'][:3]
    if min(nl,nv)<=0:raise ValueError('This exercise uses front lighting.')
    ar=max(.03,r*r)
    s=ar**2
    dist=(s/pi)/((1-nh*nh)+s*nh*nh)**2
    def root(z):return sqrt(s+(1-s)*z*z)
    vis=.5/(nl*root(nv)+nv*root(nl))
    g=4*nl*nv*vis
    f0=[(1-m)*.04+m*value for value in BASE]
    F=[x+(1-x)*(1-c)**5 for x in f0]
    d=[(1-m)*value*(1-f)/pi for value,f in zip(BASE,F)]
    spec=[dist*vis*f for f in F]
    # A separate, unitless scalar reconstruction of the stock URP 14 direct term.
    a=max(2**-7,r*r)
    k=a*a
    diff=[v*.96*(1-m) for v in BASE]
    z=(offset+(k-1)*uh*uh)
    factor=k/(z*z*max(.1,ul*ul)*(4*a+2))
    return dict(cosines=[nl,nv,nh,c],rough=[r,a,k,4*a+2],f0_term=[*f0,factor],
        diffuse=[*diff,1-.96*(1-m)],
        direct=[*[(a+factor*b)*nl for a,b in zip(diff,f0)],0],
        matte=[*[nl*x for x in diff],1],micro=[dist,vis,g,ar],interface=[*F,0],
        bookSpec=[*spec,1],bookDiff=[*d,1],book=[*[nl*(a+b) for a,b in zip(spec,d)],1],engineDots=[uh,ul,offset,1])
def rho(rough,n,method):
    # White furnace: normal view, F=1, no diffuse term, height-correlated Smith.
    a=max(0.03,rough*rough)
    q=a*a
    end=1/(1+q)
    total=0.
    if method=='direct':
        for j in range(n):
            c=(j+.5)/n
            h2=.5*(1+c)
            d=q/(pi*((1-h2)+q*h2)**2)
            v=.5/(c+sqrt(q+(1-q)*c*c))
            total+=2*pi*d*v*c
        return total/n
    if method!='slope':raise ValueError(method)
    for j in range(n):
        t=(j+.5)*end/n
        s=q*t/(1-t)
        c=(1-s)/(1+s)
        g=2*c/(c+sqrt(q+(1-q)*c*c))
        total+=g
    return total*end/n
def convergence():
    out=[]
    for r in ROUGHS:
        x={'r':r}
        for n in (64,4096,65536):
            x[str(n)]={mode:rho(r,n,mode) for mode in ('direct','slope')}
        out.append(x)
    estimate=out[-1]['65536']['slope']
    if abs(estimate-(1-log(2)))>1.e-8:raise AssertionError(estimate)
    return out
if __name__=='__main__':
    z=convergence()
    print('r | equal cos 64 | slopes 64 | equal cos 65536 | slopes 65536')
    for q in z:
        print(q['r'],*(f"{q[str(n)][mode]:.9f}" for n in (64,65536) for mode in ('direct','slope')))
    payload={'furnace':z,'records':[dict(settings=k,analytic=theory(**k)) for k in cases()]}
    out=Path.cwd()/('reference-'+uuid4().hex[:10]+'.json')
    out.write_text(json.dumps(payload,indent=1),encoding="utf8")
    print(out)
