"""Check raw timestamp arithmetic, pairings, source identity, display pixels.
No D3D device needed. For a portable audit install numpy and Pillow."""
from pathlib import Path
import sys,json,csv,math,statistics,hashlib,zlib
from collections import Counter
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parent
NAM=['direct','separate','linear','half','groups']
METHODS=['empty']+NAM
def summary(series):
    s=sorted(series)
    return dict(med=statistics.median(s),p95=s[math.ceil(.95*len(s))-1],n=len(s),min=s[0],max=s[-1])
def compare(sets,a,b):
    pairs=[round(t[a]-t[b],12) for t in sets]
    return dict(med=statistics.median(pairs),wins=sum(t>0 for t in pairs),
        ties=sum(t==0 for t in pairs),n=len(pairs))
def read_file(folder):
    d=json.loads((folder/'Study.json').read_text(encoding='utf8'))
    w,h=d['size'];plate=ROOT/'Plates'/f'{w}x{h}.zlib'
    assert not d['adapter']['software']
    if d.get('frozen'):
        meta=json.loads(plate.with_suffix('.json').read_text(encoding='utf8'))
        assert meta['sha256']==d['sha256']==hashlib.sha256(zlib.decompress(plate.read_bytes())).hexdigest()
    with (folder/'Samples.csv').open(encoding='utf8') as f:raw=list(csv.DictReader(f))
    assert len(raw)==6*12*(d['cycles']+d['warm'])
    groups=[];warmup=[];invalid=[]
    counts={name:Counter() for name in METHODS}
    for i in range(0,len(raw),6):
        rows=raw[i:i+6]
        assert sorted(r['method'] for r in rows)==sorted(METHODS)
        assert len({int(r['hz']) for r in rows})==1
        assert len({int(r['valid']) for r in rows})==1
        assert len({int(r['disjoint']) for r in rows})==1
        warm=i//6<d['warm']*12
        group={}
        for k,r in enumerate(rows):
            name=r['method']
            assert int(r['run'])==i//6 and int(r['position'])==k
            assert r['phase']==('warmup' if warm else 'sample')
            if not warm:counts[name][k]+=1
            if r['valid']=='0':
                assert not r['ms']
                continue
            assert int(r['disjoint'])==0 and int(r['hz'])>0
            a=int(r['start']);b=int(r['end']);n=int(r['repeats'])
            assert b>=a and n==(1 if name=='empty' else d['repeat'])
            # Subtract timestamps as integers, THEN convert to floating point.
            value=(b-a)*1000.0/(int(r['hz'])*n)
            assert math.isclose(value,float(r['ms']),rel_tol=1e-13,abs_tol=1e-12)
            group[name]=value
        if group:
            (warmup if warm else groups).append(group)
        else:invalid.append(i//6)
    for name in METHODS:
        assert counts[name]==Counter({k:d['cycles']*2 for k in range(6)})
        assert summary([g[name] for g in groups])==d['time'][name]
    if 'metrics' in d:
        def read(k):
            im=Image.open(folder/(k+'.png'))
            assert im.size==(w,h) and im.mode=='RGBA'
            arr=np.asarray(im,dtype=np.int16)
            assert np.all(arr[:,:,3]==255)
            return arr[:,:,:3]
        base,blur=read('direct'),read('direct-field')
        for k in NAM:
            m=d['metrics'][k]
            a=np.max(np.abs(read(k)-base),axis=2)
            b=np.max(np.abs(read(k+'-field')-blur),axis=2)
            y,x=np.unravel_index(np.argmax(a),a.shape)
            assert list(m['at'])==[x,y] and m['replay_verified']
            assert [int(a.max()),int((a>0).sum()),int((a>2).sum()),int((a>5).sum())]==[m['display_max'],m['changed'],m['above2'],m['above5']]
            assert [int(b.max()),int((b>2).sum())]==[m['field_max'],m['field_above2']]
    pairs=compare(groups,'separate','linear')
    print(folder.name,len(groups),'invalid',len(invalid),'linear over separate',pairs,'CS',d['stats']['groups']['cs'])
    return d,groups,warmup,invalid,pairs
if __name__=='__main__':
    if len(sys.argv)>1:
        read_file(Path(sys.argv[1]))
    else:
        for g in sorted((ROOT/'Records').iterdir()):
            if g.is_dir() and (g/'Study.json').exists():
                read_file(g)
