# Windows x64. Run with Python + NumPy + Pillow. Pass a NEW directory to save 15 images and metrics.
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
el=(Elements*2)(Elements(b'POSITION',0,6,0,0,0,0),Elements(b'TEXCOORD',0,16,0,12,0,0))
context(24,[U],4)

# This .shader uses the Unity header only for the constant buffer macros.
def compile_local(entry,per):
    code=(root.parent/'Shader/109-Sails.shader').read_text('utf-8-sig').split('HLSLPROGRAM')[1].split('ENDHLSL')[0]
    code=re.sub(r'^\s*#(?:include|pragma).*$', '',code,flags=re.M)
    code=code.replace('CBUFFER_START(UnityPerMaterial)','cbuffer UnityPerMaterial:register(b0) {').replace('CBUFFER_END','};')
    raw=(('#define EVALUATE_SAMPLES 1\n' if per else '')+code).encode()
    ptr=P();err=P()
    status=fx.D3DCompile(raw,Size(len(raw)),None,None,None,entry.encode(),b'vs_5_0' if entry=='Vert' else b'ps_5_0',U(4096),U(0),by(ptr),by(err))
    if status:raise RuntimeError(blob(err).decode(errors='replace') if err else status)
    return blob(ptr)
program={(s,t):compile_local(s,t) for t in (True,False) for s in ['Vert','Frag']}
output=None
if len(sys.argv)>1:
    output=Path(sys.argv[1])
    output.mkdir(exist_ok=False)
import numpy as np
def sample(ss=1,ms=1,per=False,mode=0,shift=0):
    held=[]
    def keep(obj):
        held.append(obj)
        return obj
    side=256*ss
    entries=[(14.25,20.75),(116.75,209.25),(14.25,209.25),
             (0,0),(128,0),(128,256),(128,256),(0,256),(0,0)]
    vertices=[]
    for j,(x,y) in enumerate(entries):
        b=j>=3
        vertices.extend([(x+b*128)/128-1,1-y/128,float(b),x,y])
    buf=keep(buffer(vertices,1))
    context(18,[U,U,P,P,P],0,1,by(buf),by(U(20)),by(U(0)))
    for stage in ['Vert','Frag']:
        raw=program[stage,per]
        if stage=='Vert':
            lay=keep(device(11,by(el),2,raw,len(raw)))
            context(17,[P],lay);sh=keep(device(12,raw,len(raw),None));context(11,[P,P,U],sh,None,0)
        else:
            sh=keep(device(15,raw,len(raw),None));context(9,[P,P,U],sh,None,0)
        if stage=='Frag':
            cb=keep(buffer([mode,shift,0,0],4))
            context(16,[U,U,P],0,1,by(cb))
    fmt=28
    tex=(U*11)(side,side,1,1,fmt,ms,0xffffffff if ms>1 else 0,0,32,0,0)
    gpu=keep(device(5,by(tex),None))
    view=keep(device(9,gpu,None))
    cpu=(U*11)(side,side,1,1,fmt,1,0,3,0,0x20000,0)
    stage=keep(device(5,by(cpu),None))
    viewport=(F*6)(0,0,side,side,0,1)
    context(44,[U,P],1,by(viewport))
    context(33,[U,P,P],1,by(view),None)
    context(50,[P,P],view,by((F*4)(0,0,0,1)))
    rd=(U*10)(3,1,0,0,0,0,1,0,1,0)
    state=keep(device(22,by(rd)));context(43,[P],state)
    context(13,[U,U],9,0)
    context(33,[U,P,P],0,None,None)
    if ms>1:
        tex[5]=1;tex[6]=0
        lerped=keep(device(5,by(tex),None))
        context(57,[P,U,P,U,U],lerped,0,gpu,0,fmt)
    else:lerped=gpu
    context(47,[P,P],stage,lerped)
    mem=Memory()
    check(call(ctx,14,H,[P,U,U,U,P],stage,0,1,0,by(mem)))
    data=b''.join(C.string_at(mem.data+mem.row*j,side*4) for j in range(side))
    context(15,[P,U],stage,0)
    context(43,[P],None)
    for ob in held:call(ob,2,U,[])
    a=np.frombuffer(data,dtype=np.uint8).reshape(side,side,4)[:,:,0]
    return a.reshape(256,ss,256,ss).mean((1,3))/255
def emit(i,m):
    if output is None:return
    folder=output
    # Encode the scalar coverage as data, not display RGB
    packed=np.zeros((256,256,4),'uint8')
    packed[:,:,:3]=np.rint(m[:,:,None]*255).astype('uint8')
    packed[:,:,3]=255
    Image.frombytes('RGBA',(256,256),packed.tobytes()).save(folder/f'109-{i}.png')
    return packed[:,:,0].tobytes()
data=[]
settings=[(1,1,False),(1,4,False),(1,4,True),(2,1,False),(8,1,False)]
for mode in [0,1,2]:
    for ss,ms,per in settings:
        m=sample(ss,ms,per,mode)
        data.append(m);emit(len(data)-1,m)
        print(len(data)-1,ss,ms,per,mode,[int(np.sum((a>0)&(a<1))) for a in (m[:,:128],m[:,128:])],m[21,14],m[21,142])
assert np.array_equal(data[0][:,:128],data[0][:,128:])
assert np.array_equal(data[1][:,128:],data[0][:,128:])
assert np.max(abs(data[2][:,:128]-data[2][:,128:]))<.26
assert np.mean(abs(data[1][:,:128]-data[4][:,:128]))<np.mean(abs(data[0][:,:128]-data[4][:,:128]))
def info(idx):
    a=data[idx];target=data[(idx//5)*5+4]
    return dict(k=idx,mae=np.abs(a-target).reshape(256,2,128).mean((0,2)).tolist(),
                cloth=float(abs(a[170:203,22:88]-data[9][170:203,22:88]).mean()))
report=[info(j) for j in range(len(data))]
for q in report:print(q)
if output:(output/'109.json').write_text(json.dumps(report,indent=1))
print('probe',[(i,[round(v[121,i],4) for v in data[:5]]) for i in range(65,73)])
print('mismatch',np.count_nonzero(abs(data[2][:,:128]-data[2][:,128:])>.001))
