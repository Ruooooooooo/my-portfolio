"""D3D11 test bench for 花火. Windows x64 and Python 3.10+.
All shaders are local HLSL compiled with D3DCompiler_47.
Draw and dispatch targets use linear RGBA16F, except the RGBA8 display.
"""
import ctypes as ct
import sys
if sys.platform != "win32" or ct.sizeof(ct.c_void_p) != 8:
    raise OSError("Run the test on Windows with 64-bit Python.")
P,U,F,I,n,ref = ct.c_void_p,ct.c_uint,ct.c_float,ct.c_long,ct.c_size_t,ct.byref
api=ct.WinDLL("d3d11.dll")
fx=ct.WinDLL("d3dcompiler_47.dll")

def invoke(obj,slot,result,kinds,*values):
    if len(kinds)!=len(values) or not obj.value:
        raise ValueError("Invalid method arguments")
    vtbl=ct.cast(obj,ct.POINTER(ct.POINTER(P)))[0]
    return ct.WINFUNCTYPE(result,P,*kinds)(vtbl[slot])(obj,*values)

def ensure(hr):
    if hr<0:
        raise RuntimeError(f"Direct3D call failed 0x{hr & 0xffffffff:08x}")

def pop_blob(p):
    if not p.value: return b''
    try:
        return ct.string_at(invoke(p,3,P,[]),invoke(p,4,n,[]))
    finally:
        invoke(p,2,U,[])

def build(text,entry,profile):
    data=text.encode('utf-8')
    out=P()
    msg=P()
    ensure_ok=fx.D3DCompile(data,n(len(data)),b"Test.hlsl",None,None,
        entry.encode('ascii'),profile.encode("ascii"),U(1<<11 | 1<<15),U(0),ref(out),ref(msg))
    note=pop_blob(msg).rstrip(b'\0').decode("mbcs","replace")
    if note:
        for line in note.splitlines():
            print(line if 'Test.hlsl(' not in line else entry+'('+line.split('Test.hlsl(',1)[1],file=sys.stderr)
    ensure(ensure_ok)
    return pop_blob(out)

class Init(ct.Structure):
    _fields_=[("ptr",P),("pitch",U),("slice",U)]

class Sampler(ct.Structure):
    _fields_=[("filter",U),("u",U),("v",U),("w",U),("bias",F),("aniso",U),
              ("comp",U),("border",F*4),("min",F),("max",F)]


import re, math, struct, time, uuid
from pathlib import Path

ROOT=Path(__file__).resolve().parent

class Desc(ct.Structure):
    _fields_=[('name',ct.c_wchar*128),('vendor',U),('device',U),
              ('sub',U),('rev',U),('vram',n),('system',n),('shared',n),
              ('luid',ct.c_ulonglong),('flags',U)]

class BlendTarget(ct.Structure):
    _fields_=[('enable',I),('src',U),('dst',U),('op',U),('asrc',U),('adst',U),('aop',U),('mask',ct.c_ubyte)]

class Blend(ct.Structure):
    _fields_=[('alpha',I),('independent',I),('targets',BlendTarget*8)]

class Clock(ct.Structure):
    _fields_=[('hz',ct.c_ulonglong),('disjoint',I)]

class Stats(ct.Structure):
    _fields_=[(s,ct.c_ulonglong) for s in
              ('vertices','primitives','vs','gs','gsprims','clipin','clipout','ps','hs','ds','cs')]

def disassemble(raw):
    ptr=P()
    ensure(fx.D3DDisassemble(raw,n(len(raw)),U(0),None,ref(ptr)))
    return pop_blob(ptr).decode('utf-8','replace').strip('\0')

def drop(ptr):
    if ptr.value:
        invoke(ptr,2,U,[])
        ptr.value=None

def pick(which):
    # Return the adapter matching a DXGI enumeration index, or None for WARP.
    if which=='warp':return None,dict(index='warp',name='WARP software',software=True)
    factory=P()
    fid=uuid.UUID('770aae78-f26f-4dba-a829-253c83d1b387').bytes_le
    ensure(ct.WinDLL("dxgi.dll").CreateDXGIFactory1(fid,ref(factory)))
    try:
        i=0
        while True:
            obj=P()
            hr=invoke(factory,12,I,[U,P],i,ref(obj))
            if (hr&0xffffffff)==0x887a0002:break
            ensure(hr)
            data=Desc()
            try:
                ensure(invoke(obj,10,I,[P],ref(data)))
                info=dict(index=i,name=data.name,vendor=int(data.vendor),device=int(data.device),
                          vramMiB=int(data.vram>>20),software=bool(data.flags&2))
                if which=='list':print(info)
                elif str(which)==str(i) or (which=='auto' and not info['software']):
                    return obj,info
            except BaseException:
                drop(obj)
                raise
            drop(obj)
            i+=1
    finally:
        drop(factory)
    if which=='list':return None,{}
    raise ValueError('No such adapter. Run --list first.')

class Surface:
    def __init__(self,g,w,h,fmt=10,write=True,compute=False,payload=None):
        if not (0<w<=16384 and 0<h<=16384):raise ValueError('surface size')
        self.w,self.h,self.fmt=w,h,fmt
        self.stride=w*{10:8,2:16,28:4}[fmt]
        self.d=(w,h,1,1,fmt,1,0)
        flags=8+(32 if write else 0)+(128 if compute else 0)
        init=None
        if payload is not None:
            if len(payload)!=self.stride*h:raise ValueError('surface payload length')
            init=Init(ct.cast(ct.c_char_p(payload),P),self.stride,0)
        self.tex=g.make(5,ref((U*11)(*self.d,0,flags,0,0)),ref(init) if init else None)
        self.srv=g.make(7,self.tex,None)
        if write:self.rtv=g.make(9,self.tex,None)
        if compute:self.uav=g.make(8,self.tex,None)

    def read(self,g):
        host=g.make(5,ref((U*11)(*self.d,3,0,0x20000,0)),None)
        try:
            g.do(47,[P,P],host,self.tex)
            m=Init()
            ensure(invoke(g.ctx,14,I,[P,U,U,U,P],host,0,1,0,ref(m)))
            try:return b''.join(ct.string_at(m.ptr+y*m.pitch,self.stride) for y in range(self.h))
            finally:g.do(15,[P,U],host,0)
        finally:
            assert g.owned[-1] is host
            g.owned.pop()
            drop(host)

class GPU:
    def __init__(self,which='auto'):
        self.dev,self.ctx,self.fl=P(),P(),U()
        self.owned=[];self.shaders={};self.asm={}
        obj,self.info=pick(which)
        try:
            driver=5 if which=='warp' else 0
            ensure(api.D3D11CreateDevice(obj,U(driver),None,U(0),None,U(0),U(7),
                      ref(self.dev),ref(self.fl),ref(self.ctx)))
        finally:
            if obj is not None:drop(obj)
        try:
            if self.fl.value<0xb000:raise RuntimeError('Feature level 11 required.')
            params=Sampler(21,3,3,3,0,1,1,(F*4)(),0,10)
            self.linear=self.make(23,ref(params))
            desc=Blend()
            desc.targets[0]=BlendTarget(1,2,2,1,2,2,1,15)
            self.add=self.make(20,ref(desc))
            self.info.update(level=hex(self.fl.value))
        except BaseException:
            self.close()
            raise

    def do(self,slot,kinds,*inputs):
        return invoke(self.ctx,slot,None,kinds,*inputs)

    def make(self,slot,*args):
        item=P()
        ensure(invoke(self.dev,slot,I,[P]*(len(args)+1),*args,ref(item)))
        self.owned.append(item)
        return item

    def shader(self,source,entry,kind):
        code=build(source,entry,kind+'_5_0')
        self.shaders[entry]=self.make(dict(vs=12,ps=15,cs=18)[kind],code,len(code),None)
        self.asm[entry]=disassemble(code)
        return self.shaders[entry]

    def query(self,kind):
        return self.make(24,ref((U*2)(kind,0)))

    def get(self,obj,result,timeout=15):
        # Caller flushes the submission once. Poll without flushing on each test.
        stop=time.perf_counter()+timeout
        while True:
            hr=invoke(self.ctx,29,I,[P,P,U,U],obj,ref(result),ct.sizeof(result),1)
            ensure(hr)
            if hr==0:return result
            if time.perf_counter()>=stop:raise TimeoutError("GPU busy or adapter lost")
            time.sleep(.00025)

    def settings(self,values):
        if len(values)%4:raise ValueError('packed float4 rows required')
        data=(F*len(values))(*values)
        init=Init(ct.cast(data,P),0,0)
        return self.make(3,ref((U*6)(ct.sizeof(data),0,4,0,0,0)),ref(init))

    def close(self):
        if self.ctx.value:self.do(110,[])
        for item in reversed(self.owned):drop(item)
        self.owned.clear()
        drop(self.ctx);drop(self.dev)

    def __enter__(self):return self
    def __exit__(self,*_):self.close()

if __name__=='__main__':
    if '--list' in sys.argv:
        pick('list')
    else:
        with GPU(sys.argv[1] if len(sys.argv)>1 else 'auto') as g:
            print(g.info)
            t=Surface(g,40,28,compute=True)
            g.do(50,[P,P],t.rtv,ref((F*4)(.75,0,1,1)))
            print(struct.unpack('<4e',t.read(g)[:8]))
            clock=g.query(3)
            stamp=g.query(2)
            g.do(27,[P],clock)
            g.do(28,[P],stamp)
            g.do(28,[P],clock)
            g.do(111,[])
            m=g.get(clock,Clock())
            print(m.hz,m.disjoint,g.get(stamp,ct.c_ulonglong()).value)
