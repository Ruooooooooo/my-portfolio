"""Small D3D11 WARP test fixture. Windows 64-bit, Python 3.10+, no packages.
Draws an array of individual points into RGBA32_FLOAT, reads all pixels back.
b0 = a float4 array, t0 = RGBA test pattern with levels 2x2 and 1x1.
s0 = linear min/mag/mip, clamp. No Unity-specific state is assumed.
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

class Desk:
    def __init__(self,source,vs="Vert",ps="Frag",compiler=build):
        vertex=compiler(source,vs,"vs_5_0")
        pixel=compiler(source,ps,"ps_5_0")
        self.sizes=[len(vertex),len(pixel)]
        self.dev=P()
        self.ctx=P()
        self.fl=U()
        self.owned=[]
        ensure(api.D3D11CreateDevice(None,U(5),None,U(0),None,U(0),U(7),
                       ref(self.dev),ref(self.fl),ref(self.ctx)))
        try:
            if self.fl.value<0xb000:
                raise RuntimeError("D3D feature level 11 required.")
            self.do(24,[U],1)  # D3D11_PRIMITIVE_TOPOLOGY_POINTLIST
            v=self.make(12,vertex,len(vertex),None)
            p=self.make(15,pixel,len(pixel),None)
            self.do(11,[P,P,U],v,None,0)
            self.do(9,[P,P,U],p,None,0)
            c0=(F*16)(0,0,0,1, .25,0,1,1, .5,1,0,1, .75,1,1,1)
            c1=(F*4)(.375,.5,.5,1)
            data=(Init*2)(Init(ct.cast(c0,P),32,0),Init(ct.cast(c1,P),16,0))
            td=(U*11)(2,2,2,1,2,1,0,0,8,0,0)
            tex=self.make(5,ref(td),ref(data))
            resource=self.make(7,tex,None)
            self.do(8,[U,U,P],0,1,ref(resource))
            params=Sampler(21,3,3,3,0,1,1,(F*4)(),0,10)
            state=self.make(23,ref(params))
            self.do(10,[U,U,P],0,1,ref(state))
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

    def draw(self,width,height,params,clear=(-777,0,0,0)):
        if not 1<=width<=4096 or not 1<=height<=4096: raise ValueError("Target size")
        if not params or len(params)%4 or len(params)>16384: raise ValueError("Cbuffer")
        saved=len(self.owned)
        try:
            buf=(F*len(params))(*params)
            data=Init(ct.cast(buf,P),0,0)
            cb=self.make(3,ref((U*6)(ct.sizeof(buf),0,4,0,0,0)),ref(data))
            self.do(16,[U,U,P],0,1,ref(cb))
            self.do(7,[U,U,P],0,1,ref(cb))
            dims=(width,height,1,1,2,1,0)
            gpu=self.make(5,ref((U*11)(*dims,0,32,0,0)),None)
            host=self.make(5,ref((U*11)(*dims,3,0,0x20000,0)),None)
            rtv=self.make(9,gpu,None)
            self.do(44,[U,P],1,ref((F*6)(0,0,width,height,0,1)))
            self.do(33,[U,P,P],1,ref(rtv),None)
            self.do(50,[P,P],rtv,ref((F*4)(*clear)))
            self.do(13,[U,U],width*height,0)
            self.do(33,[U,P,P],0,None,None)
            self.do(47,[P,P],host,gpu)
            memory=Init()
            ensure(invoke(self.ctx,14,I,[P,U,U,U,P],host,0,1,0,ref(memory)))
            try:
                return b''.join(ct.string_at(memory.ptr+y*memory.pitch,16*width) for y in range(height))
            finally:
                self.do(15,[P,U],host,0)
        finally:
            while len(self.owned)>saved:
                invoke(self.owned.pop(),2,U,[])

    def close(self):
        for obj in list(reversed(self.owned))+[self.ctx,self.dev]:
            if obj.value:
                invoke(obj,2,U,[])
                obj.value=None
        self.owned.clear()

    def __enter__(self):return self
    def __exit__(self,*_):self.close()
