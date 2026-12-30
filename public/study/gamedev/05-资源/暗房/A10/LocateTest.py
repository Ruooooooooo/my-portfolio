"""Synthetic tests only. No Unreal headers included or required."""
import tempfile, json
from pathlib import Path
from Locate import scan, INDEX
assert len(INDEX)==18
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)/'Engine'
    (root/'Build').mkdir(parents=True)
    (root/'Build'/'Build.version').write_text(json.dumps(dict(MajorVersion=5, MinorVersion=3, PatchVersion=1)),encoding='utf-8-sig')
    line={}
    for r in INDEX:
        p=root/r['header']
        p.parent.mkdir(parents=True,exist_ok=True)
        a=r['name']
        with p.open('a',encoding='utf-8') as f:
            f.write(f"x{a}\n{a}Other\n  // {a}\n{a}* test = nullptr;\n")
        n=len(p.read_text(encoding='utf-8').splitlines())
        line[a]=[n-1,n]
    assert len({q['header'] for q in INDEX})==14
    out=scan(root)
    assert scan(root.parent)==out and out['version']=='5.3.1'
    assert all(r['candidates']==line[r['name']] for r in out['results'])
    (root/INDEX[0]['header']).unlink()
    (root/INDEX[2]['header']).write_text('NewAPI\n',encoding='utf-8')
    (root/INDEX[4]['header']).write_bytes(b'\xff')
    assert [r['status'] for r in scan(root)['results'][:5]]==['missing']*2+['not found']*2+['unreadable']
print('18 tokens, 14 synthetic headers, version and drift checks OK')
