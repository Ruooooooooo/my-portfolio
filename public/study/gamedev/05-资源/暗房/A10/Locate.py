"""Find candidate lines only, not definitions. Python 3.9+, standard library. Read-only."""
import argparse, json, re
from pathlib import Path
INDEX = json.loads(Path(__file__).with_name('API.json').read_text(encoding='utf-8-sig'))
def at(root, suffix):
    p = (root / suffix).resolve()
    if root not in p.parents:
        raise ValueError('Path outside the selected installation')
    return p
def scan(start):
    root = Path(start).resolve(strict=True)
    if (root/'Engine'/'Source').is_dir():
        root = (root/'Engine').resolve(strict=True)
    if not (root/'Source'/'Runtime').is_dir():
        raise ValueError('Choose a UE installation or its Engine directory')
    tag = at(root, 'Build/Build.version')
    version = '?'
    if tag.is_file():
        info = json.loads(tag.read_text(encoding='utf-8-sig'))
        version = '.'.join(str(info.get(k, '?')) for k in ('MajorVersion','MinorVersion','PatchVersion'))
    rows = []
    for item in INDEX:
        p = at(root, item['header'])
        lines = []
        status = 'missing'
        if p.is_file():
            token = re.compile(r'\b' + re.escape(item['name']) + r'\b')
            try:
                with p.open('r', encoding='utf-8-sig') as f:
                    lines = [n for n,s in enumerate(f,1) if token.search(s)]
                status = 'text only' if lines else 'not found'
            except (UnicodeError, OSError):
                status = 'unreadable'
        rows.append(dict(**item, candidates=lines, status=status))
    return dict(version=version, results=rows)
if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('installation')
    cli.add_argument('--json',action='store_true')
    try:
        args=cli.parse_args()
        info=scan(args.installation)
    except (OSError,ValueError) as e:
        cli.error(str(e))
    if args.json:
        print(json.dumps(info,indent=2))
    else:
        print('UE',info['version'],'- hits include comments and forward declarations.')
        for row in info['results']:
            n=row['candidates']
            pos=','.join(str(k) for k in n[:8])+(' ...' if len(n)>8 else '')
            print(row['name'],row['status'],row['header'],pos)
