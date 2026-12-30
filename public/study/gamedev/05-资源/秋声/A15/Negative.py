"""Build two conformant files that our project's checks reject. Write to a fresh directory."""
from Audit import ROOT,read,scan,check
from Build import pack
from pathlib import Path
import json,struct,sys
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
if any(out.iterdir()):raise ValueError('Choose an empty directory')
data=pack(15)
parts,T,Q,tex=read(data)
check(parts)
r=scan(parts,T,Q,1,False)
assert r['peak_mm']>.1 and r['kept']==31
(out/'Sparse.glb').write_bytes(data)
other=bytearray((ROOT/'Autumn.glb').read_bytes())
size=struct.unpack_from('<I',other,12)[0]
d=json.loads(other[20:20+size])
v=d['meshes'][0]['primitives'][0]['attributes']['TEXCOORD_0']
off=d['bufferViews'][d['accessors'][v]['bufferView']]['byteOffset']+size+28
struct.pack_into('<f',other,off,.35)
p,_,_,_=read(other)
try:check(p)
except AssertionError as e:assert str(e)=='texture correspondence'
else:raise AssertionError("UV undetected")
(out/'Offset.glb').write_bytes(other)
print('31 keys',r['peak_mm'],'mm. UV altered. Both rejected.')
