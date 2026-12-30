"""Python 3.10+. Read the exact package directory for either package or its parent PackageCache.
Version drift is never silently accepted. No network, project writes or uploaded source.
"""
from pathlib import Path
import json, hashlib, argparse, sys
HERE=Path(__file__).resolve().parent
CAT=json.loads((HERE/'Map.json').read_text(encoding='utf-8-sig'))
NAMES={'u':'com.unity.render-pipelines.universal','c':'com.unity.render-pipelines.core'}
def locate(base,kind):
    name=NAMES[kind]
    for p in [base,base/(name+'@14.0.12'),base/name]:
        meta=p/'package.json'
        if not meta.is_file():continue
        record=json.loads(meta.read_text('utf-8-sig'))
        if record.get('name')==name:return p.resolve(strict=True),str(record.get('version','?'))
    return None,'?'
def run(args):
    base=args.path.resolve(strict=True)
    roots={k:locate(base,k) for k in NAMES}
    points=[s for g in CAT['data'] for s in g['points'] if args.pick is None or args.pick in [g['id'],s['key']]]
    if not points:raise SystemExit('No route selected. Try --pick 02 or --pick 02-06.')
    checked={};ok=changed=missing=0
    for s in points:
        desc=CAT['files'][s['file']]
        root,version=roots[desc['pkg']]
        mark=s['key']
        if root is None:
            print(mark,'MISSING PACKAGE',NAMES[desc['pkg']]);missing+=1;continue
        file=(root/desc['rel']).resolve()
        if not file.is_relative_to(root) or file.suffix not in {'.cs','.hlsl','.shader'}:raise ValueError('Invalid map entry')
        if not file.is_file():print(mark,'MISSING',file);missing+=1;continue
        if file not in checked:
            chunk=file.read_bytes()
            checked[file]=(hashlib.sha256(chunk).hexdigest()==desc['sha'],chunk.decode('utf-8-sig').splitlines())
        same,lines=checked[file]
        word=s['token'];i=s['line']-1
        if same and version=='14.0.12' and i<len(lines) and word in lines[i]:
            print(mark,'OK',file,':',i+1,word);ok+=1
            if args.context:
                for j in range(max(0,i-args.context),min(len(lines),i+args.context+1)):
                    print('>' if j==i else ' ',f'{j+1:5}',lines[j])
        else:
            candidates=[j+1 for j,l in enumerate(lines) if word in l]
            print(mark,'CHECK',file,version,word,'candidates',candidates[:10],'total',len(candidates));changed+=1
    print('files',len(checked),'exact',ok,'check manually',changed,'missing',missing)
    return 1 if changed or missing else 0
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('path',type=Path)
    p.add_argument('--pick',help='e.g. 01 or 02-06')
    p.add_argument('--context',type=int,choices=range(0,31),default=0)
    sys.exit(run(p.parse_args()))
