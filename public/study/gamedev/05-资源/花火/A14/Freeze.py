"""Save the emissive plate once. Subsequent adapters sample the identical bytes."""
from pathlib import Path
import math, argparse, json, sys, hashlib, zlib
from Stage import Stage, ROOT

def sha(data):return hashlib.sha256(data).hexdigest()

def freeze(folder,adapter,w,h):
    name=str(w)+'x'+str(h)
    dst=folder/(name+'.zlib')
    if max(w,h)>2560 or min(w,h)<16:raise ValueError('range')
    if dst.exists() or dst.with_suffix('.json').exists():raise FileExistsError(name)
    folder.mkdir(exist_ok=True,parents=True)
    with Stage(adapter,(w,h),compile_all=False) as g:
        raw=g.source.read(g)
        # The emitter's own visibility pass guarantees zero after 77.7% of the height.
        first=math.ceil(.777*h-.5)
        if any(raw[first*w*8:]):raise AssertionError('Check PS slot b0')
        compressed=zlib.compress(raw,8)
        metadata=dict(name=name,shape=[h,w,4],dtype='<f2',order='RGBA top-down',space='linear',
            bytes=len(raw),compressed=len(compressed),sha256=sha(raw),generator=g.info,
            streaks=g.sparks,files={p:sha((ROOT/p).read_bytes()) for p in ('Sky.hlsl','Sparks.py','Stage.py')})
        dst.write_bytes(compressed)
        dst.with_suffix('.json').write_text(json.dumps(metadata,indent=2),encoding='utf8')
        print(name,metadata['streaks'],len(compressed),metadata['sha256'])
        assert thaw(dst,w,h)[0]==raw
def thaw(file,w,h):
    d=json.loads(file.with_suffix('.json').read_text(encoding='utf8'))
    if d['shape']!=[h,w,4] or d['dtype']!='<f2' or d['order']!='RGBA top-down' or d['space']!='linear':
        raise ValueError('wrong input dimensions/encoding')
    if file.stat().st_size>w*h*9:raise ValueError('input length')
    ctx=zlib.decompressobj()
    b=ctx.decompress(file.read_bytes(),w*h*8+1)
    if len(b)!=w*h*8 or not ctx.eof or ctx.unused_data or sha(b)!=d['sha256']:
        raise ValueError('plate check failed')
    return b,d
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    p.add_argument('--adapter',default='warp')
    p.add_argument('--sizes',nargs='+',default=['960x540','1280x720','1920x1080'])
    a=p.parse_args()
    for size in a.sizes:freeze(a.directory,a.adapter,*map(int,size.split('x')))
