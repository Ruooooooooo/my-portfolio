"""Independent linear filter check. Windows, NumPy. Not a performance test."""
import argparse,json,sys,math,ctypes as ct
from pathlib import Path
import numpy as np
from Stage import Stage,NAMES,P,U,F,Stats,ref

def full(t,r,sigma):
    q=np.arange(-r,r+1,dtype=np.float64)
    w=np.exp(-q*q/(2*sigma*sigma))
    K=w[:,None]*w[None,:]
    K=K/K.sum()
    pad=np.pad(t,((r,r),(r,r),(0,0)),mode='edge')
    windows=np.lib.stride_tricks.sliding_window_view(pad,K.shape,axis=(0,1))
    return np.einsum('ijkmn,mn->ijk',windows,K)

def reduce_expand(t):
    h,w=t.shape[:2]
    p=np.pad(t,((0,h%2),(0,w%2),(0,0)),mode='edge')
    small=(p[::2,::2]+p[1::2,::2]+p[::2,1::2]+p[1::2,1::2])*.25
    low=full(small,4,1.75)
    x=np.arange(w)/2-.25
    y=np.arange(h)/2-.25
    i=np.floor(x).astype(int)
    j=np.floor(y).astype(int)
    def tile(dx,dy):
        return low[np.clip(j+dy,0,low.shape[0]-1)[:,None],np.clip(i+dx,0,low.shape[1]-1)[None,:],:]
    a=(x-i)[None,:,None];b=(y-j)[:,None,None]
    return (1-b)*((1-a)*tile(0,0)+a*tile(1,0))+b*((1-a)*tile(0,1)+a*tile(1,1))

def patterns(w,h):
    y,x=np.mgrid[0:h,0:w]
    a=np.zeros((h,w,4),np.float64)
    yield 'uniform',a+np.array([.75,1.,.125,1.])
    b=a.copy()
    b[0,0,0]=1;b[h//2,w//2,1]=1;b[-1,-1,2]=1;b[0,-1,3]=1
    yield 'points',b
    yield 'ramp',np.stack([x/max(w-1,1),y/max(1,h-1),x%2,y%2],axis=2)
    yield 'steps',np.stack([(x+y)%2,(x%16<8).astype(float),(y%16<8).astype(float),((x+y)%13==0).astype(float)],axis=2)
    yield 'noise',np.random.default_rng(1402).random((h,w,4))

def read_count(g,fn):
    q=g.query(4)
    g.do(27,[P],q)
    fn()
    g.do(28,[P],q)
    g.do(111,[])
    st=g.get(q,Stats())
    return [int(st.ps),int(st.cs)]

def verify(adapter,w,h):
    with Stage(adapter,(w,h),bytes(w*h*8)) as g:
        for name in NAMES:g.record(name,3)
        results=[]
        counts={}
        for what,pixels in patterns(w,h):
            src=pixels.astype('<f2')
            raw=src.tobytes()
            g.do(48,[P,U,P,P,U,U],g.source.tex,0,None,raw,w*8,0)
            if g.source.read(g)!=raw:raise AssertionError('upload')
            a=src.astype(np.float64)
            refA=full(a,8,3.5)
            refB=reduce_expand(a)
            entry={'input':what}
            for name in NAMES:
                mode=refB if name=='half' else refA
                g.do(50,[P,P],g.out.rtv,ref((F*4)(-9,-9,-9,-9)))
                c=read_count(g,lambda:g.blur(name))
                p1=g.out.read(g)
                g.do(50,[P,P],g.out.rtv,ref((F*4)(-7,-7,-7,-7)))
                r=read_count(g,lambda:g.play(name))
                p2=g.out.read(g)
                if p1!=p2:raise AssertionError(f'{what} {name} deferred')
                counts.setdefault(name,[]).append([c,r])
                b=np.frombuffer(p1,dtype='<f2').astype(np.float64).reshape(a.shape)
                error=float(np.abs(b-mode).max())
                entry[name]=error
                if not math.isfinite(error) or error>.006:
                    raise AssertionError((what,name,error))
            entry['half_effect']=float(np.abs(refA-refB).max())
            results.append(entry)
        expected=((w+15)//16)*((h+15)//16)*256
        return dict(adapter=g.info,size=[w,h],expectedThreads=expected,errors=results,
         countOrder='For each plate, [[PS,CS] single immediate,[PS,CS] triple recorded]',counts=counts)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--adapter',default='warp')
    p.add_argument('--size',default='73x41')
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    w,h=map(int,args.size.split('x'))
    if min(w,h)<=0 or max(w,h)>320:raise ValueError('choose a small size')
    report=verify(args.adapter,w,h)
    print(report['adapter']['name'],'max discrepancies:',{n:max(x[n] for x in report['errors']) for n in NAMES})
    print('GPU thread query',report['counts']['groups'])
    if args.out:
        with args.out.open('x',encoding='utf8') as f:
            json.dump(report,f,indent=2)
