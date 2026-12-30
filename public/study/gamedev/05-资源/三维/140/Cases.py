"""python -B Cases.py Export [cases.json]. Only changes copies in new temporary folders."""
import tempfile,shutil,sys,json,hashlib,struct,subprocess
from pathlib import Path
sys.dont_write_bytecode=True
import CheckRails as check
src=Path(sys.argv[1]).resolve()
here=Path(__file__).resolve().parent
release=here/'releases.json'
B='SM_Quay_Rail_B'
expected={'ready':'missing-READY','version':'schema','plan':'rule','changed':'sha256',
 'dimension':'bounds','flip':'face-normal','index':'index-or-triangle-count','mismatch':'identity',
 'missing':'missing-or-unreadable:SM_Quay_Rail_B.glb','truncated':'container','invalidPitch':'range-mm',
 'emptyHeader':'header','ok':None}
def make(root,kind):
    fold=root/B;mfile=fold/'rail.json';m=check.load(mfile)
    p=fold/m['file'];b=bytearray(p.read_bytes())
    if kind=='ready':(fold/'READY').unlink()
    elif kind=='version':m['schema']=99
    elif kind=='invalidPitch':m['pitchMM']=0
    elif kind=='plan':m['spans']-=1
    elif kind=='mismatch':m['asset']='SM_Quay_Rail_A'
    elif kind=='missing':p.unlink()
    elif kind=='changed':b[-1]^=1;p.write_bytes(b)
    elif kind in ('dimension','flip','index','truncated','emptyHeader'):
        z=struct.unpack_from('<I',b,12)[0]
        doc=json.loads(b[20:20+z]);base=28+z
        view=doc['bufferViews'][2]['byteOffset']+base
        if kind=='dimension':struct.pack_into('<f',b,base,30.0)
        if kind=='index':struct.pack_into('<H',b,view,65535)
        if kind=='flip':b[view:view+2],b[view+2:view+4]=b[view+2:view+4],b[view:view+2]
        if kind=='truncated':b=b[:-4]
        if kind=='emptyHeader':b=bytearray()
        p.write_bytes(b);m['sha256']=hashlib.sha256(b).hexdigest()
    mfile.write_text(json.dumps(m),encoding='utf8')
def cli(root,graph,code):
    r=subprocess.run([sys.executable,'-B',str(here/'CheckRails.py'),str(root),str(graph)],capture_output=True)
    assert r.returncode==code,(r.returncode,r.stdout[:150],r.stderr[:150])
results={}
positive=check.check(src,release,[B]);assert positive['accepted']
for kind,reason in expected.items():
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)/'Export';shutil.copytree(src,root)
        make(root,kind);r=check.check(root,release)
        assert r['errors']==({B:reason} if reason else {}),r
        if reason:assert r['blocked']==positive['changedImpact']
        assert r['facts']['SM_Quay_Rail_C']['warning']=='triangles-over-180'
        if kind in ('changed','ok'):cli(root,release,1 if reason else 0)
        results[kind]={'reason':reason,'blocked':r['blocked']}
with tempfile.TemporaryDirectory() as tmp:
    cycle=check.load(release);cycle['needs']['DockEast'].append('FerryNight')
    target=Path(tmp)/'cycle.json';target.write_text(json.dumps(cycle))
    cli(src,target,2);results['cycle']={'reason':'dependency-cycle','exit':2}
assert check.check(src,release,[B])==positive
print('Cases',len(results),'status 0/1/2 and unchanged source passed')
if len(sys.argv)>2:
    with Path(sys.argv[2]).open('x',encoding='utf8') as f:json.dump(results,f,indent=2)
