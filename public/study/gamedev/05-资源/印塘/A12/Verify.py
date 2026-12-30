"""Python reference, independent combinatorics and optional cross-language run.
python -B Verify.py
python -B Verify.py --cs path/to/published/executable
python -B Verify.py --cs mono path/to/Edges.exe
"""
from pathlib import Path
import sys,json,argparse,tempfile,struct,subprocess,ast
sys.dont_write_bytecode=True
import Edges as r
here=Path(__file__).resolve().parent
def masks():
    # Enumerate the allowable states directly, no use of rule().
    allowed=set()
    for s in range(16):
        extra={0}
        for pair,corner in ((3,16),(6,32),(12,64),(9,128)):
            if (s&pair)==pair:extra|={n|corner for n in extra}
        allowed|={s|v for v in extra}
    assert len(allowed)==47
    count=[];orbits=set()
    for i in range(4):
        fixed=0
        for state in allowed:
            val=state
            for _ in range(i):val=r.spin(val)
            fixed+=int(val==state)
        count.append(fixed)
    assert count==[47,3,7,3]
    for raw,n,b,t in r.TABLE:
        # eligible masks contained in raw have a unique largest element
        candidates=[x for x in allowed if (x&raw)==x]
        assert all((n&e)==e for e in candidates) and n in candidates
        assert n==r.rule(n)
        k=b;rot=[]
        for j in range(4):
            rot.append(k);k=r.spin(k)
        assert min(rot)==b and rot[t]==n and n not in rot[:t] and k==b
        assert r.spin(n)==r.rule(r.spin(raw))
        orbits.add(b)
    assert len(orbits)==15
    for s in ['','0/','/1','abc','0/10','00//00','2','1'*65,'/'.join(['0']*49)]:
        try:r.parse(s)
        except ValueError:continue
        raise AssertionError(s)
    print('fixed',count,'bases',sorted(orbits))
    return sorted(orbits)
def board(i):
    return '/'.join(''.join(str((i>>(4*y+x))&1) for x in range(4)) for y in range(4))
def batch(cmd,arg,text=None):
    p=subprocess.run([*cmd,arg],cwd=here,input=text,encoding='utf-8',capture_output=True,check=True)
    return p.stdout.lstrip('\ufeff').strip().splitlines()
def check(cs=None,save=False):
    bases=masks()
    examples=['0','1','10/01','011/010/000','011/011/000','111/111/111',
        '0000/1010/0101/0000','10110','1/0/0/1/1',
        '/'.join(['1'*64]*48),'/'.join([('10'*32 if k%2 else '01'*32) for k in range(48)])]
    data={'table':r.TABLE,'base':bases,'boards':[dict(board=s,values=r.all_cells(s)) for s in examples]}
    file=here/'Cases.json'
    if save:file.write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf-8')
    else:assert json.loads(file.read_text(encoding='utf-8'))==json.loads(json.dumps(data))
    ast.parse((here/'Cook.py').read_text(encoding='utf-8'))
    if cs:
        assert batch(cs,'--test')==['OK']
        assert list(map(int,batch(cs,'--table')))==r.WORDS
        assert batch(cs,'--batch','\n'.join(examples)+'\n')==[','.join(map(str,b['values'])) for b in data['boards']]
    with tempfile.TemporaryDirectory() as tmp:
        ref=Path(tmp)/'all.bin'
        compiled=batch(cs,'--gray') if cs else None
        if cs:assert len(compiled)==65536
        with ref.open('wb') as f:
            for i in range(65536):
                q=i^(i>>1)
                a=r.all_cells(board(q))
                if cs and compiled[i]!=','.join(map(str,a)):raise AssertionError((i,q,a,compiled[i]))
                f.write(struct.pack('<16i',*a))
        print('Python 65536 maps and optional C# comparison',bool(cs))
        subprocess.run(['node',str(here/'Verify.cjs'),str(ref)],cwd=here,check=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--write',action='store_true')
    p.add_argument('--cs',nargs='+')
    args=p.parse_args()
    check(args.cs,args.write)
