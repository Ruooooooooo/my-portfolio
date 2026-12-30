import json,sys,struct,math,zlib,hashlib
from array import array
from pathlib import Path
from uuid import uuid4
from WarpDesk import Desk
here=Path(__file__).resolve().parent
def chunk(tag,data):
    return struct.pack(">I",len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)
def rgbfile(w,h,data):
    scan=b''.join(b'\x00'+data[y*3*w:(y+1)*3*w] for y in range(h))
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))
             +chunk(b'IDAT',zlib.compress(scan,6))+chunk(b'IEND',b''))
def plate(desk,i,k,aa,w,h,png):
    data=array('f')
    data.frombytes(desk.draw(w,h,[w,h,i,k,aa,1,0,0]))
    if min(data)<-1e-5 or max(data)>1.00001 or any(not math.isfinite(x) for x in data):
        raise ArithmeticError((i,k,w,h))
    if any(val!=1.0 for val in data[3::4]):raise ValueError('alpha')
    rgb=bytes(max(0,min(255,int(255*x+.5))) for n,x in enumerate(data) if n%4!=3)
    img=rgbfile(w,h,rgb)
    if png: png.write_bytes(img)
    return dict(plate=i,k=k,aa=aa,size=[w,h],rgb=hashlib.sha256(rgb).hexdigest(),
                mean=[round(sum(rgb[a::3])/(w*h),3) for a in range(3)])
if __name__=='__main__':
    text=(here/'Print.hlsl').read_text('utf8').replace('#include "Tide.hlsl"',(here/'Tide.hlsl').read_text('utf8'))
    presets=json.loads((here/'List.json').read_text('utf8'))
    out=Path.cwd()/('ink-'+uuid4().hex[:12])
    out.mkdir()
    print(out,flush=True)
    with Desk(text) as d:
        proofs=[]
        for no,s in enumerate(presets,1):
            k=s['value']/100
            print(no,flush=True)
            proofs.append(plate(d,no,k,1,900,540,out/f'{no:02}.png'))
            for t,aa,mode in [(k,1,'full'),(k,0,'raw'),(0,1,'zero'),(1,1,'one')]:
                z=plate(d,no,t,aa,240,144,out/f'{no:02}-{mode}.png')
                proofs.append(z)
            if proofs[-2]['rgb']==proofs[-1]['rgb']:
                raise ValueError('parameter did not affect plate '+str(no))
        (out/'Run.json').write_text(json.dumps(dict(cases=proofs,program=d.sizes),indent=2),'utf8')
        print('WARP',len(proofs),'frames',d.sizes,'bytes')
