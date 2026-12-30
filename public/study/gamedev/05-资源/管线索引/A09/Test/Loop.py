from pathlib import Path
from LocalIncludes import LocalIncludes
from WarpDesk import *
import json, re, struct, hashlib
if len(sys.argv)<2:raise SystemExit('python Loop.py path/to/Library/PackageCache')
here=Path(__file__).resolve().parent
headers=LocalIncludes(sys.argv[1])
source=(here/'Loop.hlsl').read_text('utf-8-sig')
def layout(raw):
    out=P()
    ensure(fx.D3DDisassemble(raw,n(len(raw)),U(0),None,ref(out)))
    s=pop_blob(out).decode('utf8',errors='ignore')
    if '--layout' in sys.argv:
        print('\n'.join(line for line in s.splitlines() if ('Offset:' in line and '[unused]' not in line) or 'cbuffer' in line))
    fields={}
    for name,slot in re.findall(r'// (\S+)\s+cbuffer\s+NA\s+NA\s+cb(\d+)',s):
        start=s.index('cbuffer '+name)
        for var,offset in re.findall(r'\b(\w+)(?:\[\d+\])?;\s*// Offset:\s*(\d+)',s[start:s.index('// }',start)]):
            fields[var]=int(slot),int(offset)
    return fields
def variant(forward_plus):
    key=('#define _FORWARD_PLUS 1\n' if forward_plus else '')
    return Desk(key+source,compiler=headers.compile)

import base64,zlib
evidence_grid=[]
def slot_writer(fields):
    memory={s:bytearray(65536) for s,o in fields.values()}
    def put(key,args,kind='f'):
        slot,offset=fields[key]
        struct.pack_into('<'+str(len(args))+kind,memory[slot],offset,*args)
    return memory,put
def bits(mask):
    return [i for i in range(mask.bit_length()) if mask & (1<<i)]
def pack(ids,count=0):
    mask=0
    for i in ids:mask|=1<<(i&15)
    return count,len(ids),mask,sum(ids)
def split(v,words):
    return [(v>>(32*i))&0xffffffff for i in range(words)]
def clustered(lab,offset,shift=0,lo=0,hi=7):
    mem,put=slot_writer(layout(lab.bytecode))
    words=1+(shift+7)//32
    put('unity_MatrixV',[1.0 if i%5==0 else 0.0 for i in range(16)])
    put('_WorldSpaceCameraPos',[0,0,0])
    put('unity_OrthoParams',[1,1,0,1])
    put('_FPParams0',[1,0,shift+8,offset])
    put('_FPParams1',[256,1,256,words])
    put('_FPParams2',[256,256,0,0])
    # 横向 256 个屏幕块，深度 256 格。每个格有两个头和 1 或 2 个掩码字。
    tiles=[]; bins=[]
    for i in range(256):
        chunk=split(i<<shift,words)
        tiles+=chunk
        bins+=[(shift+lo)|((shift+hi)<<16),0]+chunk
    put('urp_Tiles',tiles,'I')
    put('URP_ZBins',bins,'I')
    raw=lab.draw(256,256,mem)
    evidence_grid.append(raw)
    hist=[0]*9
    evidence=[]
    for j,result in enumerate(struct.iter_unpack('<4f',raw)):
        x,y=j%256,j//256
        ids=[shift+i+offset for i in bits(x&y) if lo<=i<=hi]
        exp=pack(ids)
        if result!=exp:raise AssertionError((x,y,result,exp))
        hist[len(ids)]+=1
        if (x,y) in [(13,11),(13,7),(13,12),(255,255),(0,255),(255,0),(240,85)]:
            evidence.append(dict(tile=x,z=y,actual=result,ids=ids))
    return dict(offset=offset,shift=shift,lo=lo,hi=hi,matched=sum(hist),histogram=hist,examples=evidence,pixels=hashlib.sha256(raw).hexdigest())
def forward(lab):
    mem,put=slot_writer(layout(lab.bytecode))
    all_records=[]
    for limit in [1,4,8]:
        for obj in [0,1,2,4,6,8,10]:
            put('_AdditionalLightsCount',[limit,0,0,0])
            put('unity_LightData',[0,obj,0,0])
            values=struct.unpack('<4f',lab.draw(1,1,mem))
            count=min(limit,obj)
            assert values==pack(list(range(count)),count)
            all_records.append(dict(limit=limit,perObject=obj,actual=values))
    return all_records

with variant(False) as lab:
    a=forward(lab)
    print('Forward',len(a),a[11])
with variant(True) as lab:
    b=[clustered(lab,*args) for args in [(0,),(2,),(2,28),(2,28,2,5)]]
    print('Forward+',sum(item['matched'] for item in b))
    for v in b:print(v['histogram'],v['examples'][0])
doc=dict(forward=a,plus=b,headers=headers.inputs)
report=here/'Readback.json'
if '--record' in sys.argv:
    with report.open('x',encoding='utf8') as f:json.dump(doc,f,indent=2)
else:
    old=json.loads(report.read_text('utf8'))
    replay=json.loads(json.dumps(doc))
    assert old['forward']==replay['forward'] and old['plus']==replay['plus']
    if old['headers']!=doc['headers']:print('Check local headers')
print('headers',len(headers.inputs))
grid=here/'Grid.js'
if '--grid' in sys.argv:
    records=[base64.b64encode(zlib.compress(r,9)).decode('ascii') for r in evidence_grid]
    with grid.open('x',encoding='ascii') as f:f.write('const rawFP = '+json.dumps(records)+'\n')
else:
    records=json.loads(grid.read_text(encoding='ascii').split('=',1)[1])
    assert len(records)==4
    for raw,t in zip(evidence_grid,records):
        assert zlib.decompress(base64.b64decode(t))==raw
print('RGBA32F results decoded',len(records))
