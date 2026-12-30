"""Serialize captured PNGs for file:// viewing. Only exact RGB differences.
Alpha is opaque. No re-encoding of the handoff PNG files."""
from Audit import ROOT,read_file,METHODS,NAM
from pathlib import Path
from PIL import Image
import numpy as np
import json,base64,zlib,os,io

def encode(data):return base64.b64encode(data).decode('ascii')
def save(p,s):p.write_text(s,encoding='utf8')
def js(s):return json.dumps(s,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def compact(arrays):
    return [[row[n] for n in METHODS] for row in arrays]
def bundle():
    target=ROOT/'Read'
    target.mkdir(exist_ok=True)
    result={}
    for device in ['NV','UHD']:
        for w in [960,1280,1920]:
            key=device+'-'+str(w)
            d=ROOT/'Records'/key
            a,groups,warm,invalid,pairs=read_file(d)
            di={}
            for field in ('','-field'):
                name='direct'+field
                paper=(d/(name+'.png')).read_bytes()
                b=np.asarray(Image.open(io.BytesIO(paper)),dtype=np.uint8)[:,:,:3]
                di[name]=encode(paper)
                for variant in NAM[1:]:
                    tag=variant+field
                    q=np.asarray(Image.open(d/(tag+'.png')),dtype=np.uint8)[:,:,:3]
                    delta=q-b
                    value=zlib.compress(delta.tobytes(),7)
                    back=np.frombuffer(zlib.decompress(value),np.uint8).reshape(b.shape)
                    assert np.array_equal(b+back,q)
                    di[tag]=encode(value)
            for extra in ['source','clear']:
                di[extra]=encode((d/(extra+'.png')).read_bytes())
            a.update(samples=compact(groups),warmup=compact(warm),invalid=invalid,pairs=pairs)
            result[key]=a
            save(target/(key+'.js'),'window.Receive('+js(key)+','+js(di)+');\n')
    save(target/'Table.js','const studies='+js(result)+';\n')
    print('runtime files',sum(f.stat().st_size for f in target.iterdir()))
if __name__=='__main__':bundle()
