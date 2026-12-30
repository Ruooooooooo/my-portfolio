"""Check this asset's authoring rules after export.
This is a reader for the exact subset produced by Build.py, not a general importer.
Python 3 + NumPy. No other dependency, no network.
"""
import struct, json, hashlib, base64
from pathlib import Path
import numpy as np
ROOT = Path(__file__).parent
def read(raw):
    tag,v,length,sz,j = struct.unpack_from('<4s4I',raw)
    assert (tag,v,length,j)==(b'glTF',2,len(raw),0x4e4f534a)
    d = json.loads(raw[20:20+sz])
    length,t = struct.unpack_from('<II',raw,20+sz)
    b = raw[28+sz:]
    assert t==0x004e4942 and len(b)==length==d['buffers'][0]['byteLength']
    def view(i):
        q = d['bufferViews'][i]
        assert q['buffer']==0 and not q.get('byteStride')
        return b[q['byteOffset']:q['byteOffset']+q['byteLength']]
    def a(i):
        q = d['accessors'][i]
        assert not q.get('byteOffset')
        db = np.frombuffer(view(q['bufferView']),dtype={5121:'u1',5123:'<u2',5126:'<f4'}[q['componentType']])
        w={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[q['type']]
        assert db.size==w*q['count'] and np.isfinite(db).all()
        return db.reshape((-1,w)).astype(np.int32 if q['componentType']!=5126 else float)
    parts=[]
    for s in d['meshes'][0]['primitives']:
        att={key:a(i) for key,i in s['attributes'].items()}
        att['idx']=a(s['indices']).reshape(-1,3)
        att['name']=d['materials'][s['material']]['name']
        for prop in ('min','max'):
            assert np.allclose(getattr(np,prop)(att['POSITION'],axis=0),d['accessors'][s['attributes']['POSITION']][prop])
        parts.append(att)
    assert len(d['skins'])==1 and d['nodes'][0]['skin']==0 and d['skins'][0]['skeleton']==1
    assert d['skins'][0]['joints']==list(range(1,39))
    assert d['nodes'][1]['children']==list(range(2,39))
    assert not any('matrix' in n or 'rotation' in n or 'translation' in n or 'scale' in n for n in d['nodes'])
    assert np.array_equal(a(d['skins'][0]['inverseBindMatrices']).reshape(-1,4,4),np.repeat(np.eye(4)[None],38,axis=0))
    anim = d['animations'][0]
    T = a(anim['samplers'][0]['input']).ravel()
    assert T[0]==0. and T[-1]==2. and np.all(np.diff(T)>0)
    samples=np.zeros((len(T),38,4)); samples[:,0,3]=1
    for ch in anim['channels']:
        s=anim['samplers'][ch['sampler']]
        assert s['interpolation']=='LINEAR' and np.array_equal(a(s['input']).ravel(),T)
        assert ch['target']['path']=='rotation'
        samples[:,ch['target']['node']-1,:]=a(s['output'])
    assert np.max(abs(np.linalg.norm(samples,axis=2)-1))<1e-6
    png=view(d['images'][0]['bufferView'])
    assert struct.unpack_from('>II',png,16)==(2048,1024)
    return parts,T,samples,png

def slerp(T,Q,t):
    r=min(len(T)-1,max(1,int(np.searchsorted(T,t))))
    x,y=Q[r-1].copy(),Q[r].copy()
    x/=np.linalg.norm(x,axis=1,keepdims=True)
    y/=np.linalg.norm(y,axis=1,keepdims=True)
    f=(t-T[r-1])/(T[r]-T[r-1])
    dots=(x*y).sum(axis=1,keepdims=True)
    y=np.where(dots<0,-y,y)
    a=np.arccos(np.clip(abs(dots),0,1))
    # np.sinc(z) = sin(pi*z)/(pi*z).
    z=a/np.pi
    R=((1-f)*np.sinc((1-f)*z)*x+f*np.sinc(f*z)*y)/np.sinc(z)
    return R/np.linalg.norm(R,axis=1,keepdims=True)

def pose(p,q):
    u=q[p['JOINTS_0'][:,0]]
    x,y=u[:,:3],u[:,3,None]
    v=p['POSITION']
    return v+2*np.cross(x,y*v+np.cross(x,v))

def seam(x):
    pts=x.reshape(24,4,3)
    d=pts[1:,[0,3]]-pts[:-1,[1,2]]
    return np.linalg.norm(d,axis=-1)*1000

def check(parts):
    assert [p['name'] for p in parts]==['Leaf','Lacquer','Inlay','Silk']
    result=[]
    for p in parts:
        pos,idx,n,j,w=(p[k] for k in ('POSITION','idx','NORMAL','JOINTS_0','WEIGHTS_0'))
        assert idx.min()==0 and idx.max()<len(pos)
        cross=np.cross(pos[idx[:,1]]-pos[idx[:,0]],pos[idx[:,2]]-pos[idx[:,0]])
        twice=np.linalg.norm(cross,axis=1)
        assert np.min(twice)>1e-12,'degenerate triangle'
        assert np.min((cross/twice[:,None]*n[idx[:,0]]).sum(axis=1))>.9999,'inverted face'
        assert np.max(abs(np.linalg.norm(n,axis=1)-1))<1e-6
        assert j.min()>=0 and j.max()<38
        assert np.all(w==[1.,0,0,0]),'only single joint allowed'
        assert np.all(np.ptp(j[idx,0],axis=1)==0),'rigid triangle'
        result.append(dict(name=p['name'],vertices=len(pos),triangles=len(idx),area_m2=float(twice.sum()/2)))
    p=parts[0]
    assert np.all(p['JOINTS_0'][:,0]==np.repeat(np.arange(1,25),4)),'owner'
    assert np.all(p['NORMAL'][:,2]>.9999)
    xy,uv=p['POSITION'][:,:2],p['TEXCOORD_0']
    expected=xy*np.array([1/.6528,-1/.3264])+[.5,1]
    assert np.max(abs(expected-uv)*[2048,1024])<.001,'texture correspondence'
    assert np.all(uv>=0) and np.all(uv<=1)
    i=p['idx']
    # Ratio of all 3 UV edges to their physical length.
    delta=np.diff(np.concatenate((i,i[:,:1]),axis=1),axis=1)
    x,y=i,(i+delta)
    dens=np.linalg.norm((uv[x]-uv[y])*[2048,1024],axis=2)/np.linalg.norm(xy[x]-xy[y],axis=2)
    assert np.max(abs(dens-2048/.6528))<.06
    return result,dict(texels_per_m=[float(dens.min()),float(dens.max())],
        occupancy=result[0]['area_m2']/(.6528*.3264),smallest_border_px=float(np.min(np.minimum(uv,1-uv)*[2048,1024])))

def scan(parts,T,Q,stride,full):
    p=parts[0]
    tset,qset=T[::stride],Q[::stride]
    assert tset[-1]==2
    worst=[-1]
    errors=[]
    frame_lo=np.full(3,10.);frame_hi=-frame_lo
    rest=p['POSITION'].reshape(24,4,3)
    length=lambda x:np.linalg.norm(x-np.roll(x,1,axis=1),axis=2)
    rec=[]
    for t in np.arange(961)/480.:
        q=slerp(tset,qset,t)
        leaf=pose(p,q)
        gaps=seam(leaf)
        k=np.unravel_index(np.argmax(gaps),gaps.shape)
        mm=float(gaps[k])
        if mm>worst[0]:worst=[mm, float(t), int(k[0])+1,('inner','outer')[k[1]]]
        rec.append(mm)
        errors.append(np.max(abs(length(rest)-length(leaf.reshape(24,4,3))))*1000)
        if full:
            vv=np.concatenate([leaf]+[pose(part,q) for part in parts[1:]])
            frame_lo=np.minimum(frame_lo,vv.min(axis=0)); frame_hi=np.maximum(frame_hi,vv.max(axis=0))
    report=dict(kept=len(tset),samples=len(rec),peak_mm=worst[0],at_s=worst[1],crease=worst[2],edge=worst[3],
                key_peak_mm=max(rec[::int(round(480*float(tset[1])))]),length_delta_mm=float(max(errors)),above_01mm=sum(v>.1 for v in rec))
    if full:
        pos=np.concatenate([p['POSITION'] for p in parts])
        report.update(rest_min_m=pos.min(axis=0).tolist(),rest_max_m=pos.max(axis=0).tolist(),
                      motion_min_m=frame_lo.tolist(),motion_max_m=frame_hi.tolist())
    return report

def main():
    raw=(ROOT/'Autumn.glb').read_bytes()
    assert base64.b64decode((ROOT/'Local.js').read_text().split("'")[1])==raw
    parts,T,Q,tex=read(raw)
    assert tex==(ROOT/'Autumn.png').read_bytes()
    summary,density=check(parts)
    good=scan(parts,T,Q,1,True)
    trials=[scan(parts,T,Q,h,False) for h in [2,4,6,12,30,60,120]]
    print(summary,density,good)
    for s in trials:print(s['kept'],s['peak_mm'],s['at_s'],s['above_01mm'])
    assert good['peak_mm']<.1 and good['length_delta_mm']<1e-5 and trials[-1]['peak_mm']>.1
    faults={}
    for a,b,val in [('TEXCOORD_0',0,.35),('WEIGHTS_0',0,.99),('JOINTS_0',0,3),('idx',1,0)]:
        q=parts[0][a]
        was=q[0,b];q[0,b]=val
        try:check(parts)
        except AssertionError as err:faults[a]=str(err)
        else:raise RuntimeError(a+' not caught')
        finally:q[0,b]=was
    rep=dict(sha256=hashlib.sha256(raw).hexdigest(),parts=summary,paper=density,
             full=good,sparser=trials,caught=faults)
    (ROOT/'Report.json').write_text(json.dumps(rep,indent=2),encoding='utf8')
if __name__=='__main__':main()
