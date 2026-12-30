"""Read only the requested local Unity packages. These headers are not bundled."""
from pathlib import Path
import hashlib,json,ctypes as ct
import WarpDesk as warp
from WarpDesk import P,U,I as H,n,ref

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
        if profile.startswith('vs'):
            return warp.build("""float4 Vert(uint id : SV_VertexID) : SV_Position
{
    float2 p = float2((id << 1u) & 2u, id & 2u);
    return float4(p * float2(2, -2) + float2(-1, 1), 0, 1);
}""",entry,profile)
        data=text.encode('utf-8')
        out=P()
        msg=P()
        result=warp.fx.D3DCompile(data,n(len(data)),b"Read.hlsl",None,self.handler,
            entry.encode('ascii'),profile.encode("ascii"),U((1<<15)|(1<<12)),U(0),ref(out),ref(msg))
        note=warp.pop_blob(msg).rstrip(b'\0').decode("mbcs","replace")
        if note:print(note[:2100])
        warp.ensure(result)
        return warp.pop_blob(out)
