"""Capture hardware timestamp intervals on an offscreen D3D11 device.
Example: python -B Measure.py Study --adapter 0 --size 1280x720 --cycles 6 --repeat 3 --images
"""
import argparse, json, sys, csv, math, statistics, random, time, struct, platform
from pathlib import Path
import ctypes as ct
from datetime import datetime, timezone
from Freeze import thaw,sha
from Stage import Stage, NAMES, ROOT, Clock, Stats, P, pick

SEQ=('empty',)+NAMES

def trial_order(n,seed):
    rng=random.Random(seed)
    for _ in range(n):
        names=list(SEQ)
        rng.shuffle(names)
        # Each method occupies every position twice per cycle.
        block=[]
        for j in range(len(names)):
            order=names[j:]+names[:j]
            block.extend((order,order[::-1]))
        rng.shuffle(block)
        yield from block

def measure(g,cycles,warm,repeat,seed):
    clock=g.query(3)
    stamps=[(g.query(2),g.query(2)) for _ in SEQ]
    # Reuse only AFTER the whole batch has finished. No Map or Present in the interval.
    for name in NAMES:g.record(name,1)
    stats={name:g.statistics(name) for name in NAMES}
    for name in NAMES:g.record(name,repeat)
    log=[]
    cpu=[]
    order=list(trial_order(cycles+warm,seed))
    for i,plan in enumerate(order):
        before=time.perf_counter_ns()
        g.do(27,[P],clock)
        for j,name in enumerate(plan):
            a,b=stamps[j]
            g.do(28,[P],a)
            if name!='empty':g.play(name)
            g.do(28,[P],b)
        g.do(28,[P],clock)
        submitted=time.perf_counter_ns()
        g.do(111,[])
        tick=g.get(clock,Clock())
        rows=[]
        for j,name in enumerate(plan):
            a,b=stamps[j]
            lo=g.get(a,ct.c_ulonglong()).value
            hi=g.get(b,ct.c_ulonglong()).value
            num=1 if name=='empty' else repeat
            ok=not tick.disjoint and tick.hz>0 and hi>=lo
            ms=1000.0*(hi-lo)/(num*tick.hz) if ok else None
            rows.append(dict(run=i,phase='warmup' if i<warm*12 else 'sample',position=j,method=name,
                 start=lo,end=hi,hz=tick.hz,disjoint=int(tick.disjoint),repeats=num,valid=int(ok),ms=ms))
        if not all(v['valid'] for v in rows):
            for v in rows:v['valid']=0;v['ms']=None
        log.extend(rows)
        finish=time.perf_counter_ns()
        cpu.append(dict(run=i,submit_ms=(submitted-before)/1e6,with_wait_ms=(finish-before)/1e6))
    return log,cpu,stats

def describe(log):
    out={}
    for name in SEQ:
        data=sorted(r['ms'] for r in log if r['valid'] and r['phase']=='sample' and r['method']==name)
        if not data:raise RuntimeError('No valid measurements for '+name)
        out[name]={'n':len(data),'med':statistics.median(data),'p95':data[math.ceil(len(data)*.95)-1],
                   'min':data[0],'max':data[-1]}
    return out

def csv_file(p,rows):
    with p.open('w',encoding='utf8',newline='') as f:
        out=csv.DictWriter(f,fieldnames=list(rows[0].keys()))
        out.writeheader()
        out.writerows(rows)

def write(p,obj):
    p.write_text(json.dumps(obj,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf8')

def shots(g,folder):
    import numpy as np
    from PIL import Image
    shape=(g.w,g.h)
    def show(which,name):
        data=g.show(which)
        Image.frombytes('RGBA',shape,data).save(folder/(name+'.png'))
        return np.frombuffer(data,dtype=np.uint8).reshape((g.h,g.w,4))[:,:,:3]
    def floats(tex):
        a=np.frombuffer(tex.read(g),dtype='<f2').reshape((g.h,g.w,4))[:,:,:3].astype(np.float32)
        if not np.isfinite(a).all():raise RuntimeError('non-finite')
        return a
    show('source','source')
    show('clear','clear')
    inp=floats(g.source)
    metrics={}
    for name in NAMES:
        # Verify the same repeated commands as timed against immediate execution.
        g.blur(name)
        gold=g.out.read(g)
        g.do(50,[P,P],g.out.rtv,ct.byref((ct.c_float*4)(-7,-7,-7,-7)))
        g.play(name)
        if g.out.read(g)!=gold:raise AssertionError(name+' replay bytes')
        x=floats(g.out)
        img=show('composite',name)
        blur=show('field',name+'-field')
        if name=='direct':
            base=x
            ref=img
            refBlur=blur
        diff=np.abs(x-base)
        display=np.max(np.abs(img.astype(np.int16)-ref),axis=2)
        separate=np.max(np.abs(blur.astype(np.int16)-refBlur),axis=2)
        y,x0=np.unravel_index(np.argmax(display),display.shape)
        metrics[name]=dict(replay_verified=True,linear_max=float(diff.max()),linear_rms=float(np.sqrt(np.mean(diff**2,dtype=np.float64))),
                display_max=int(display.max()),at=[int(x0),int(y)],changed=int((display>0).sum()),
                above2=int((display>2).sum()),above5=int((display>5).sum()),
                field_max=int(separate.max()),field_above2=int((separate>2).sum()))
    return dict(source_max=float(inp.max()),metrics=metrics)

def run(options):
    size=tuple(int(q) for q in options.size.lower().split('x'))
    if len(size)!=2 or min(size)<16 or size[0]>2560 or size[1]>1440:
        raise ValueError('size outside 16..2560 by 16..1440')
    if not (1<=options.repeat<=6 and 1<=options.cycles<=24 and 1<=options.warm<=8):
        raise ValueError('Check repeat, cycles and warm')
    if not options.out:raise ValueError('Give a NEW output folder')
    folder=options.out.resolve()
    if folder.exists():raise FileExistsError('Keep previous evidence. Choose a new directory: '+str(folder))
    payload,d=thaw(options.plate,*size) if options.plate else (None,{})
    with Stage(options.adapter,size,payload) as g:
        if payload is not None:
            g.sparks=d['streaks']
            if g.source.read(g)!=payload:raise RuntimeError('upload mismatch')
        input_hash=sha(g.source.read(g))
        if g.info['software']:raise ValueError('Use Check.py for WARP. Timings require hardware.')
        print(g.info,size,'streaks',g.sparks,flush=True)
        start=datetime.now(timezone.utc).isoformat()
        log,cpu,stats=measure(g,options.cycles,options.warm,options.repeat,options.seed)
        finish=datetime.now(timezone.utc).isoformat()
        folder.mkdir(parents=True)
        csv_file(folder/'Samples.csv',log)
        csv_file(folder/'Batch.csv',cpu)
        result=dict(adapter=g.info,size=size,sparks=g.sparks,repeat=options.repeat,warm=options.warm,
          cycles=options.cycles,seed=options.seed,sha256=input_hash,frozen=payload is not None,beginUTC=start,endUTC=finish,platform=platform.platform(),
          python=platform.python_version(),stats=stats,operations=g.ops(),time=describe(log))
        if options.images:result.update(shots(g,folder))
        if options.disasm:
            for name,asm in g.asm.items():(folder/(name+'.asm')).write_text(asm,encoding='utf8')
        write(folder/'Study.json',result)
        for key,data in result['time'].items():
            print(key, data['n'], 'median',round(data['med'],6), 'p95',round(data['p95'],6))
        if options.images:print('Brightest linear channel',result['source_max']);print(result['metrics'])

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('out',type=Path,nargs='?')
    p.add_argument('--adapter',default='auto',help='DXGI index or auto')
    p.add_argument('--list',action='store_true')
    p.add_argument('--plate',type=Path,help='zlib plate from Freeze.py, requires its JSON')
    p.add_argument('--size',default='1280x720')
    p.add_argument('--seed',type=int,default=2504)
    p.add_argument('--warm',type=int,default=2)
    p.add_argument('--cycles',type=int,default=6)
    p.add_argument('--repeat',type=int,default=3)
    p.add_argument('--images',action='store_true',help='Needs numpy and Pillow')
    p.add_argument('--disasm',action='store_true')
    options=p.parse_args()
    if options.list:pick('list')
    else:run(options)
