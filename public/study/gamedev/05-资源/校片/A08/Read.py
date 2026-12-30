from pathlib import Path
import sys,json,hashlib,base64,zlib
from PIL import Image
import numpy as np
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent
src=out/'Frames'
if not src.exists():
    src=out.parent.parent/'Shader'/'图'
if not src.exists():
    raise SystemExit('Missing A08/Frames or Shader source images')
meta=json.loads((out/'List.json').read_text('utf-8-sig'))
def image(name):
    path=src/(name+'.png')
    im=Image.open(path)
    a=np.asarray(im.convert('RGBA'),dtype=np.int32)
    return a,hashlib.sha256(path.read_bytes()).hexdigest()
seen=set()
def raw_save(img,name):
    if name in seen:return
    seen.add(name)
    values=img.astype(np.uint8)
    # 水平差分后逐字节压缩，网页还原出原始 RGBA，透明点也保留颜色。与文件哈希各自独立复核。
    delta=values.copy()
    delta[:,1:,:]-=values[:,:-1,:]
    payload=base64.b64encode(zlib.compress(delta.tobytes(),7)).decode("ascii")
    body='openFrame('+json.dumps(name)+',"'+payload+'")\n'
    folder=out/'Film'
    fp=folder/(name+'.js')
    if '--save' in sys.argv:
        folder.mkdir(exist_ok=True)
        if not fp.exists() or fp.read_text(encoding='ascii')!=body:fp.write_text(body,encoding='ascii',newline='\n')
    else:
        other=fp.read_text(encoding='ascii')
        payload=json.loads(other.strip().split(',',1)[1][:-1])
        data=zlib.decompress(base64.b64decode(payload))
        back=np.frombuffer(data,dtype=np.uint8).reshape(img.shape).cumsum(axis=1,dtype=np.uint8)
        assert np.array_equal(img,back),name
proof=[]
for case in meta:
    k=case['k']
    a,sha1=image(case['a'])
    b,sha2=image(case['b'])
    if a.shape!=b.shape:
        print(k,case['ref'],'!=',a.shape,b.shape);continue
    raw_save(a,case['a']);raw_save(b,case['b'])
    h,w=a.shape[:2]
    dif=np.abs(a[:,:,:3]-b[:,:,:3]).max(axis=-1)
    count=int((dif>0).sum())
    # 比较 15×15 范围内每点 RGB 三通道最大绝对差的和。并列以从上到下、从左到右的首个为准。
    p=np.pad(dif,((1,0),(1,0))).cumsum(1).cumsum(0)
    S=p[15:,15:]-p[15:,:-15]-p[:-15,15:]+p[:-15,:-15]
    cy,cx=map(lambda x:int(x)+7,np.unravel_index(S.argmax(),S.shape))
    block=dif[cy-7:cy+8,cx-7:cx+8]
    y,x=map(int,np.unravel_index(block.argmax(),block.shape))
    x+=cx-7;y+=cy-7
    if not count:x,y=w//2,h//2
    alpha=int(np.abs(a[:,:,3]-b[:,:,3]).max())
    msg=dict(k=k,alpha=alpha,a=case['a'],b=case['b'],w=w,h=h,x=x,y=y,peak=int(dif.max()),changed=count,local=int(S.max()),
             rgb=a[y,x,:].tolist(),after=b[y,x,:].tolist(),files=[sha1,sha2])
    proof.append(msg)
    if '--all' in sys.argv or not count:print(k,case['a'],'/',case['b'],w,h,x,y,round(100*count/w/h,2),msg['peak'])
print('PAIRS',len(proof),'DIFFERENT',sum(x['peak']>0 for x in proof),'FILES',len(set(p[n] for p in proof for n in ['a','b'])))
if '--save' in sys.argv:(out/'Proof.json').write_text(json.dumps(proof,indent=1)+'\n',encoding='utf-8')
else:assert proof==json.loads((out/'Proof.json').read_text('utf-8'))
assert len(proof)==len(meta)
