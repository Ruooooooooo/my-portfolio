"""Read only the requested local Unity packages. These headers are not bundled."""
from pathlib import Path
import hashlib,json,ctypes as ct
P,U,H,n,ref=ct.c_void_p,ct.c_uint,ct.c_long,ct.c_size_t,ct.byref
fx=ct.WinDLL('d3dcompiler_47.dll')
def take(ob):
    if not ob.value:return b''
    try:return blob(ob)
    finally:call(ob,2,U,[])

Open=ct.WINFUNCTYPE(H,P,ct.c_int,ct.c_char_p,P,ct.POINTER(P),ct.POINTER(U))
Close=ct.WINFUNCTYPE(H,P,P)

class LocalIncludes:
    def __init__(self,base):
        self.roots={}
        self.parts={}
        self.inputs={}
        for q in ['universal','core','universal-config']:
            ver='14.0.10' if q=='universal-config' else '14.0.12'
            name='com.unity.render-pipelines.'+q
            root=(Path(base)/(name+'@'+ver)).resolve(strict=True)
            meta=json.loads((root/'package.json').read_text(encoding='utf-8-sig'))
            if (meta['name'],meta['version'])!=(name,ver):
                raise ValueError('Package name or version mismatch')
            self.roots[name]=root
        self._open=Open(self._include)
        self._close=Close(self._release)
        self.vt=(P*2)(ct.cast(self._open,P),ct.cast(self._close,P))
        self.handler=ct.pointer(P(ct.addressof(self.vt)))

    def _include(self,obj,kind,key,parent,pp,amount):
        try:
            name=key.decode('utf8').replace('\\','/')
            if name.startswith('Packages/'):
                _,package,file=name.split('/',2)
                path=(self.roots[package]/file).resolve(strict=True)
            else:
                path=(self.parts[parent][1].parent/name).resolve(strict=True)
            root=next(r for r in self.roots.values() if path.is_relative_to(r))
            if path.suffix not in ['.hlsl','.hlsli','.cginc']:raise ValueError(path.suffix)
            data=path.read_bytes()
            self.inputs[root.name+'/'+path.relative_to(root).as_posix()]=hashlib.sha256(data).hexdigest()
            buf=ct.create_string_buffer(data)
            addr=ct.addressof(buf)
            self.parts[addr]=(buf,path)
            pp[0]=addr;amount[0]=len(data)
            return 0
        except Exception as err:
            print("Header unavailable",key,err)
            return -1

    def _release(self,obj,ptr):
        self.parts.pop(ptr,None)
        return 0

    def compile(self,text,entry,profile):
        data=text.encode('utf-8')
        out=P()
        msg=P()
        result=fx.D3DCompile(data,n(len(data)),b"Read.hlsl",None,self.handler,
            entry.encode('ascii'),profile.encode("ascii"),U(1<<12),U(0),ref(out),ref(msg))
        note=take(msg).rstrip(b'\0').decode("mbcs","replace")
        if note:print(note[:2100])
        check(result)
        return take(out)

from pathlib import Path
import ctypes as C
from ctypes import c_void_p as P,c_uint as U,c_long as H,c_float as F,c_size_t as Size,byref as by
root=Path(__file__).resolve().parent
d3d=C.WinDLL('d3d11.dll')
fx=C.WinDLL('d3dcompiler_47.dll')
def call(obj,index,rtype,types,*args):
    tab=C.cast(obj,C.POINTER(C.POINTER(P)))[0]
    return C.WINFUNCTYPE(rtype,P,*types)(tab[index])(obj,*args)
def check(hr): 
    if hr: raise RuntimeError(hex(hr&0xffffffff))
def blob(out):
    return C.string_at(call(out,3,P,[]),call(out,4,Size,[]))
def asm(raw):
    out=P()
    check(fx.D3DDisassemble(raw,Size(len(raw)),U(0),None,by(out)))
    s=blob(out).decode('utf8',errors='ignore')
    call(out,2,U,[])
    return s

from PIL import Image # encode readback bytes, no image edits
import math
import sys
diagnostic='--patch' in sys.argv
def device(idx,*items):
    ob=P()
    check(call(dev,idx,H,[P]*len(items)+[P],*items,by(ob)))
    return ob
def context(idx,tt,*args):
    call(ctx,idx,None,tt,*args)
class Initial(C.Structure):
    _fields_=[('data',P),('row',U),('slice',U)]
class Elements(C.Structure):
    _fields_=[('semantic',C.c_char_p),('index',U),('format',U),('slot',U),('offset',U),('kind',U),('step',U)]
class Memory(C.Structure):
    _fields_=[('data',P),('row',U),('slice',U)]
def buffer(values,usage):
    n=len(values)
    data=(F*n)(*values)
    init=Initial(C.cast(data,P),0,0)
    desc=(U*6)(n*4,0,usage,0,0,0)
    return device(3,by(desc),by(init))

import json, re
dev=P();ctx=P();lvl=U()
check(d3d.D3D11CreateDevice(None,U(5),None,U(0),None,U(0),U(7),by(dev),by(lvl),by(ctx)))
ident=[1 if i%5==0 else 0 for i in range(16)]
vb=buffer([-1,1,.5,0,1, 1,1,.5,1,1, 1,-1,.5,1,0, -1,1,.5,0,1, 1,-1,.5,1,0, -1,-1,.5,0,0],1)
el=(Elements*2)(Elements(b'POSITION',0,6,0,0,0,0),Elements(b'TEXCOORD',0,16,0,12,0,0))
context(18,[U,U,P,P,P],0,1,by(vb),by(U(20)),by(U(0)))
context(24,[U],4)
def configure(raw,stage,vals,side,hold,textures):
    info=asm(raw)
    bound=re.findall(r'// (\S+)\s+texture\s+\S+\s+\S+\s+t(\d+)',info)
    assert not bound
    for name,id in re.findall(r'// (\S+)\s+cbuffer\s+NA\s+NA\s+cb(\d+)',info):
        start=info.index('cbuffer '+name)
        part=info[start:info.index('// }',start)]
        buf=[0.]*4096
        for nm,offset in re.findall(r'\b(\w+);\s*// Offset:\s*(\d+)',part):
            ix=int(offset)//4
            val=None
            if nm in ['unity_MatrixVP','unity_MatrixV','unity_MatrixInvV','unity_ObjectToWorld','unity_WorldToObject','glstate_matrix_projection']:val=ident
            if nm in ['_ScreenParams','_ScaledScreenParams']:val=[side,side,1+1/side,1+1/side]
            if nm=='_WorldSpaceCameraPos':val=[0,0,3]
            if nm=='_ProjectionParams':val=[1,.1,100,.01]
            if nm=='unity_WorldTransformParams':val=[0,0,0,1]
            if nm=='_GlobalMipBias':val=[0,1]
            if nm=='_BlitScaleBias':val=[1,1,0,0]
            if val:buf[ix:ix+len(val)]=val
        if name=='UnityPerMaterial':buf[:len(vals)]=vals
        cb=buffer(buf,4);hold.append(cb)
        context(7 if stage=='Vert' else 16,[U,U,P],int(id),1,by(cb))

import struct
def code(folder,label,stage):
    key=(label,stage)
    if key in binaries:return binaries[key]
    source=(root/'Shader'/(label+'.shader')).read_text('utf-8-sig')
    text='\n'+re.findall(r'HLSLPROGRAM(.*?)ENDHLSL',source,re.S)[0]
    part=re.sub(r'^\s*#pragma .*$','',text,flags=re.M)
    phase,profile=('VERTEX','vs_5_0') if stage=='Vert' else ('FRAGMENT','ps_5_0')
    prefix='#define SHADER_API_D3D11 1\n#define UNITY_VERSION 202236\n#define SHADER_TARGET 50\n#define SHADER_STAGE_'+phase+' 1\n'
    binaries[key]=folder.compile(prefix+part,stage,profile)
    return binaries[key]
def read_gpu(tex,staging,side,stride):
    context(47,[P,P],staging,tex)
    mem=Memory()
    check(call(ctx,14,H,[P,U,U,U,P],staging,0,1,0,by(mem)))
    data=b''.join(C.string_at(mem.data+mem.row*i,side*stride) for i in range(side))
    context(15,[P,U],staging,0)
    return data

def inspect(color,depth,staging,depstage,points,side,floating):
    context(33,[U,P,P],0,None,None)
    z=read_gpu(depth,depstage,side,4)
    t=read_gpu(color,staging,side,16 if floating else 4)
    values=[]
    for x,y in points:
        i=x+y*side
        packed=struct.unpack_from('<I',z,i*4)[0]
        v=struct.unpack_from('<4f',t,i*16) if floating else t[i*4:i*4+4]
        values.append(dict(px=[x,y],value=list(v),depth=(packed&0xffffff)/0xffffff,stencil=packed>>24))
    return values,t


class RTBlend(C.Structure):
    _fields_=[('enable',U),('rgbA',U),('rgbB',U),('rgbOp',U),('aA',U),('aB',U),('aOp',U),('mask',C.c_ubyte)]
class Blend(C.Structure):
    _fields_=[('atoc',U),('separate',U),('rts',RTBlend*8)]
class ZState(C.Structure):
    _fields_=[('enable',U),('write',U),('cmp',U),('stencil',U),('readMask',C.c_ubyte),('writeMask',C.c_ubyte),('front',U*4),('back',U*4)]
assert C.sizeof(ZState)==52 and C.sizeof(Blend)==264
def compose(tasks,points,side=448,floating=False):
    hold=[]
    def keep(obj):
        hold.append(obj);return obj
    fmt=2 if floating else 29
    color=(U*11)(side,side,1,1,fmt,1,0,0,32,0,0)
    cpu=(U*11)(side,side,1,1,fmt,1,0,3,0,0x20000,0)
    gpu=keep(device(5,by(color),None))
    staging=keep(device(5,by(cpu),None))
    view=keep(device(9,gpu,None))
    zdesc=(U*11)(side,side,1,1,45,1,0,0,64,0,0)
    zbuff=keep(device(5,by(zdesc),None))
    depst=(U*11)(side,side,1,1,44,1,0,3,0,0x20000,0)
    depstage=keep(device(5,by(depst),None))
    zview=keep(device(10,zbuff,None))
    viewport=(F*6)(0,0,side,side,0,1)
    context(44,[U,P],1,by(viewport))
    context(33,[U,P,P],1,by(view),zview)
    context(50,[P,P],view,by((F*4)(.012,.029,.065,1)))
    context(53,[P,U,F,C.c_ubyte],zview,3,1,0)
    timeline=[]
    for layer in tasks:
        context(33,[U,P,P],1,by(view),zview)
        z=layer.get('z',.5)
        data=keep(buffer([-1,1,z,0,1, 1,1,z,1,1, 1,-1,z,1,0, -1,1,z,0,1, 1,-1,z,1,0, -1,-1,z,0,0],1))
        context(18,[U,U,P,P,P],0,1,by(data),by(U(20)),by(U(0)))
        for stage in ['Vert','Frag']:
            raw=code(folder,layer['shader'],stage)
            if stage=='Vert':
                lay=keep(device(11,by(el),2,raw,len(raw)))
                context(17,[P],lay)
                sh=keep(device(12,raw,len(raw),None))
                context(11,[P,P,U],sh,None,0)
            else:
                sh=keep(device(15,raw,len(raw),None))
                context(9,[P,P,U],sh,None,0)
            configure(raw,stage,layer.get('vals',[]),side,hold,layer.get('textures',[]))
        st=layer.get('stencil',{})
        face=(U*4)(1,1,st.get('pass',1),st.get('cmp',8))
        ds=ZState(1,int(layer.get('write',False)),layer.get('test',4),int(bool(st)),st.get('read',255),st.get('mask',255),face,face)
        dstate=keep(device(21,by(ds)))
        context(36,[P,U],dstate,st.get('ref',0))
        mode=layer.get('blend','off')
        src,dst={'off':(2,1),'straight':(5,6),'premul':(2,6),'add':(2,2)}[mode]
        rt=RTBlend(int(mode!='off'),src,dst,1,2,6,1,layer.get('channels',15))
        choice=Blend(0,0,(RTBlend*8)(*([rt]*8)))
        blend=keep(device(20,by(choice)))
        context(35,[P,P,U],blend,None,0xffffffff)
        context(13,[U,U],6,0)
        values,t=inspect(gpu,zbuff,staging,depstage,points,side,floating)
        timeline.append(dict(name=layer['shader'],pixels=values))
    for obj in hold:call(obj,2,U,[])
    return timeline,t

if len(sys.argv)<2:raise SystemExit('python Trace.py <project/Library/PackageCache>')
binaries={}
folder=LocalIncludes(Path(sys.argv[1]))
frames=root.parent/'Frames'
if not frames.exists():frames=root.parent.parent.parent/'Shader'/'图'
runs={}
def replay(label,layers,points):
    timeline,t=compose(layers,points)
    im=Image.open(frames/(label+'.png')).convert('RGBA')
    raw=im.tobytes()
    if raw!=t:
        print(label,'mismatch',sum(a!=b for a,b in zip(raw,t)),max(abs(a-b) for a,b in zip(raw,t)))
        raise AssertionError(label)
    runs[label]=dict(timeline=timeline,states=layers,rgba=hashlib.sha256(t).hexdigest())
pillar=dict(shader='044-Pillar',z=.2,write=True)
mask=dict(shader='044-Mask',z=.5,channels=0,stencil=dict(ref=1,cmp=8,mask=1,read=1,**{'pass':3}))
window=dict(shader='044-Window',z=.7,test=8,stencil=dict(ref=1,cmp=3,mask=0,read=1))
layers=[[pillar,mask,window],[pillar,{**mask,'test':8},window],[{**pillar,'write':False},mask,window]]
for i,steps in enumerate(layers):
    replay('044-'+str(i),steps,[(161,137),(281,151),(2,2)])
def first(k,n):
    return runs[k]['timeline'][n]['pixels'][0]
for i in [0,1,2]:
    key='044-'+str(i)
    print(key,[p['pixels'][0]['depth'] for p in runs[key]['timeline']],[p['pixels'][0]['stencil'] for p in runs[key]['timeline']],first(key,-1)['value'])
    assert abs(first(key,0)['depth']-(1 if i==2 else .2))<1e-6
    assert first(key,1)['stencil']==int(i>0)
assert runs['044-1']['rgba']==runs['044-2']['rgba']!=runs['044-0']['rgba']
def lamp(warm,mode,pre):
    return dict(shader='045-Lantern',z=.40 if warm else .6,
                vals=[warm,.6,-.23 if warm else .23,pre],blend=mode)
points=[(224,200),(120,197),(2,2)]
for i,mode,pre in [(0,'premul',1),(2,'straight',0),(3,'straight',1)]:
    key='045-'+str(i)
    replay(key,[lamp(0,mode,pre),lamp(1,mode,pre)],points)
    # 用同一像素程序写到不混合的浮点目标，测量进入混合器之前的红灯源值。
    v,_=compose([lamp(1,'off',pre)],points,floating=True)
    runs[key]['red']=v[0]['pixels']
    print(key,first(key,1)['value'],runs[key]['red'][0]['value'])
a,b=[runs[k]['red'][0]['value'] for k in ['045-0','045-2']]
assert abs(a[3]-.6)<1e-6 and all(abs(b[i]*b[3]-a[i])<1e-6 for i in range(3))
assert runs['045-0']['rgba']==runs['045-2']['rgba']!=runs['045-3']['rgba']
out=dict(runs=runs,headers=folder.inputs)
ref_path=root/'Draws.json'
if '--record' in sys.argv:
    with ref_path.open('x',encoding='utf-8') as f:json.dump(out,f,indent=2)
else:
    previous=json.loads(ref_path.read_text(encoding='utf-8'))
    assert previous['runs']==runs
    if previous['headers']!=folder.inputs:print('Local includes differ')
print(len(binaries),'compiled,',len(runs),'RGBA images matched. Header count',len(folder.inputs))
