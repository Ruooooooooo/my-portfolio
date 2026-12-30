"""python -B CheckRails.py Export releases.json [--report path.json] [--changed SM_Quay_Rail_A ...]
An intentionally narrow validator for the local CH138 data, not an arbitrary file importer.
"""
import sys,json,re,math,struct,hashlib,argparse
from pathlib import Path
from collections import defaultdict,deque
NAME=re.compile(r'SM_Quay_Rail_[A-Z][A-Z0-9]{0,11}')
def must(ok,reason):
    if not ok:raise ValueError(reason)
def load(p):
    must(p.stat().st_size<=1024*1024,'json-too-large')
    return json.loads(p.read_text(encoding='utf-8-sig'))
def inside(root,p):
    must(root in p.resolve(strict=True).parents and not p.is_symlink(),'outside-or-link')
    return p
def glb(b,m):
    must(len(b)>=28 and b[:4]==b'glTF','header')
    v,n,z,t=struct.unpack_from('<4I',b,4)
    must(v==2 and n==len(b) and t==0x4e4f534a and z%4==0 and z<1_048_576,'container')
    doc=json.loads(b[20:20+z].decode('utf8'));o=20+z
    size,code=struct.unpack_from('<II',b,o)
    must(code==0x004e4942 and o+8+size==n and size%4==0,'binary')
    data=memoryview(b)[o+8:]
    must(doc['asset']['version']=='2.0' and not doc.get('extensionsRequired'),'unsupported-glTF')
    must(len(doc['buffers'])==1 and 'uri' not in doc['buffers'][0] and
         0<=size-doc['buffers'][0]['byteLength']<=3,'external-or-size')
    must(not doc.get('images') and not doc.get('skins') and not doc.get('animations'),'unexpected-content')
    must(len(doc['nodes'])==1 and len(doc['meshes'])==1 and doc['nodes'][0]=={'mesh':0,'name':m['node']} and
         doc['scene']==0 and doc['scenes'][0]['nodes']==[0],'node-or-transform')
    primitives=doc['meshes'][0]['primitives']
    must(len(primitives)==1 and primitives[0].get('mode',4)==4,'expected-one-triangle-primitive')
    prim=primitives[0]
    def access(i,kind):
        must(type(i)==int and 0<=i<len(doc['accessors']),'accessor-id')
        a=doc['accessors'][i];j=a['bufferView']
        must(type(j)==int and 0<=j<len(doc['bufferViews']),'view-id')
        view=doc['bufferViews'][j]
        must('sparse' not in a and not a.get('normalized') and view['buffer']==0,'encoding')
        table={('VEC3',5126):'<fff',('SCALAR',5123):'<H',('SCALAR',5125):'<I'}
        must(a['type']==kind and (kind,a['componentType']) in table,'component')
        fmt=table[(kind,a['componentType'])];elem=struct.calcsize(fmt)
        skip=view.get('byteOffset',0);initial=a.get('byteOffset',0);width=view['byteLength']
        stride=view.get('byteStride',elem);count=a['count']
        must(all(type(q)==int and q>=0 for q in (skip,initial,width,stride,count)) and 0<count<50000,'count')
        must(skip+width<=doc['buffers'][0]['byteLength'] and stride>=elem and
             initial+(count-1)*stride+elem<=width,'range')
        return [struct.unpack_from(fmt,data,skip+initial+k*stride) for k in range(count)]
    pos=access(prim['attributes']['POSITION'],'VEC3')
    normal=access(prim['attributes']['NORMAL'],'VEC3')
    idx=[v[0] for v in access(prim['indices'],'SCALAR')]
    must(len(idx)==3*m['triangles'] and max(idx)<len(pos),'index-or-triangle-count')
    must(len(normal)==len(pos) and all(all(math.isfinite(v) for v in p) for p in pos),'position')
    must(all(abs(math.hypot(*p)-1)<.001 for p in normal),'normal-length')
    lo=[min(p[k] for p in pos) for k in range(3)]
    hi=[max(p[k] for p in pos) for k in range(3)]
    must(math.dist(lo,[-.05,0,-.05])<1e-5 and math.dist(hi,[m['lengthMM']*.001+.05,1.08,.05])<1e-5,'bounds')
    for i in range(0,len(idx),3):
        a,c,d=[pos[k] for k in idx[i:i+3]]
        u=[c[k]-a[k] for k in range(3)];v=[d[k]-a[k] for k in range(3)]
        face=[u[h]*v[j]-u[j]*v[h] for h,j in [(1,2),(2,0),(0,1)]]
        size=math.hypot(*face);must(size>1e-10,'degenerate')
        must(all(sum(normal[h][q]*face[q] for q in range(3))>.999*size for h in idx[i:i+3]),'face-normal')
    return dict(points=len(pos),tri=len(idx)//3,span=round(hi[0]-lo[0],6))
def rail(root,name):
    must(NAME.fullmatch(name),'invalid-id')
    folder=root/name
    if not folder.is_dir():raise ValueError('missing-folder')
    inside(root,folder)
    must((folder/'READY').is_file(),'missing-READY')
    marker=inside(root,folder/'READY')
    must(marker.stat().st_size==1 and marker.read_bytes()==b'1','bad-READY')
    m=load(inside(root,folder/'rail.json'))
    must(type(m['schema'])==int and m['schema']==1,'schema')
    must(m['asset']==name and m['file']==name+'.glb' and m['node']==name+'_Export','identity')
    L,P=m['lengthMM'],m['pitchMM']
    must(type(L)==type(P)==int and 400<=L<=24000 and 400<=P<=2400,'range-mm')
    n=(L+P-1)//P
    must(type(m['spans'])==type(m['triangles'])==int and m['spans']==n and
         m['triangles']==12*(3*n+1) and abs(m['stepMM']-L/n)<1e-6,'rule')
    file=inside(root,folder/(name+'.glb'))
    must(file.stat().st_size<=8*1024*1024,'size')
    b=file.read_bytes()
    must(hashlib.sha256(b).hexdigest()==m['sha256'],'sha256')
    facts=glb(b,m)
    return dict(**facts,sha256=m['sha256'],warning='triangles-over-180' if facts['tri']>180 else '')
def impact(graph,start):
    rev=defaultdict(set)
    for x,deps in graph.items():
        for y in deps:rev[y].add(x)
    seen=set(start);q=deque(sorted(start))
    while q:
        for owner in sorted(rev[q.popleft()]):
            if owner not in seen:seen.add(owner);q.append(owner)
    return sorted(seen)
def check(root,release,changed=()):
    root=Path(root).resolve(strict=True)
    meta=load(Path(release));must(meta['schema']==1,'release schema')
    graph=meta['needs'];must(isinstance(graph,dict) and graph,'empty release')
    for name,dep in graph.items():
        must(isinstance(dep,list) and all(isinstance(a,str) for a in dep),'dependencies')
    assets=set(a for row in graph.values() for a in row if a not in graph)
    must(assets and all(NAME.fullmatch(x) for x in assets),'unknown leaf or empty release')
    active=set();done=set()
    def visit(k):
        if k in done or k not in graph:return
        must(k not in active,'cycle:'+k);active.add(k)
        for y in graph[k]:visit(y)
        active.remove(k);done.add(k)
    for name in sorted(graph):visit(name)
    must(set(changed)<=assets|set(graph),'unknown change')
    values={};errors={}
    for name in sorted(assets):
        try:values[name]=rail(root,name)
        except (OSError,ValueError,KeyError,IndexError,TypeError,OverflowError,struct.error,RecursionError) as e:
            errors[name]=str(e) if not isinstance(e,OSError) else 'missing-or-unreadable:'+Path(e.filename or '?').name
    return {'format':1,'accepted':not errors,'facts':values,'errors':errors,
        'blocked':impact(graph,errors),'changedImpact':impact(graph,changed)}
def main():
    a=argparse.ArgumentParser()
    a.add_argument('root');a.add_argument('release');a.add_argument('--report');a.add_argument('--changed',nargs='*',default=[])
    args=a.parse_args()
    try:r=check(args.root,args.release,args.changed)
    except Exception as e:print('CONFIG:',type(e).__name__,str(e),file=sys.stderr);return 2
    body=json.dumps(r,indent=2,ensure_ascii=False,sort_keys=True)
    print(body)
    if args.report:
        try:
            with Path(args.report).open('x',encoding='utf8') as f:f.write(body+'\n')
        except OSError as e:print('REPORT:',e,file=sys.stderr);return 2
    return 0 if r['accepted'] else 1
if __name__=='__main__':sys.exit(main())
