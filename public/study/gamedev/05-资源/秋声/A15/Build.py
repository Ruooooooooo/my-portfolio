"""A15 · 秋声
Python 3 + NumPy. Metres, Y up, +Z facing the reader. The output is an
ordinary GLB, not an executable script. The browser reads identical bytes.
"""
import json, struct, base64
from pathlib import Path
import numpy as np
from math import sin, cos, acos, pi, sqrt, radians
ROOT = Path(__file__).parent
STEP = radians(6)
INNER, OUTER = .166, .320
NAMES = ['Hub'] + ['Leaf%02d'%i for i in range(24)] + ['Bamboo%02d'%i for i in range(13)]

def directions(step):
    # Keep u[k] . u[k+1] equal to cos(6°) even when the fan is closed.
    tilt = acos(min(1.,cos(STEP)/cos(step)))
    result = []
    for k in range(25):
        a = (k-12)*step
        b = tilt if k%2 else 0.
        result.append([sin(a)*cos(b), cos(a)*cos(b), sin(b)])
    return np.array(result)

def frame(u,v):
    d = v - u*np.dot(u,v)
    d /= np.linalg.norm(d)
    return np.stack([u,d,np.cross(u,d)],axis=1)

def quaternion(M):
    # xyzw. All rotations in this clip have positive trace + 1.
    w4 = sqrt(1+np.trace(M))*2
    q = np.array([(M[2,1]-M[1,2])/w4,(M[0,2]-M[2,0])/w4,(M[1,0]-M[0,1])/w4,w4/4])
    return q/np.linalg.norm(q)

REST = directions(STEP)
FRAMES = [frame(u,v) for u,v in zip(REST,REST[1:])]
def state(t):
    h = STEP*(.10+.90*sin(pi*t/4)**2)
    now = directions(h)
    poses = [quaternion(frame(now[k],now[k+1]) @ FRAMES[k].T) for k in range(24)]
    for k in range(13):
        r = .5*(2*k-12)*(STEP-h)
        poses.append(np.array([0,0,sin(r),cos(r)]))
    return poses

# Every quad owns its normal and weight. The GPU count includes seam duplicates.
class Surface:
    def __init__(self):
        self.vert,self.norm,self.col,self.uv,self.joints,self.idx = [],[],[],[],[],[]
    def face(self,p,joint,rgb=(255,255,255),textured=False):
        p = np.array(p,dtype=float)
        n = np.cross(p[1]-p[0],p[2]-p[0])
        n /= np.linalg.norm(n)
        i = len(self.vert)
        for v in p:
            self.vert.append(v); self.norm.append(n)
            self.joints.append((joint,0,0,0))
            if textured:
                self.uv.append((.5+v[0]/.6528,1-v[1]/.3264))
            else:
                c = np.clip(np.array(rgb)/255,0,1)
                self.col.append(np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))
        for k in range(1,len(p)-1):
            self.idx.extend([i,i+k,i+k+1])

paper,wood,metal,silk = [Surface() for _ in range(4)]
for k in range(24):
    u,v = REST[k:k+2]
    paper.face([INNER*u,INNER*v,OUTER*v,OUTER*u],k+1,textured=True)

def band(surf,sections,along,right,joint,color,thick):
    # Positive x along right, positive y along axis. Surface faces +Z.
    cells = []
    for r,w,z in sections:
        c = along*r + [0,0,z]
        cells.append([c+right*w*side+[0,0,d] for side,d in
                      [(-.5,0),(.5,0),(.5,-thick),(-.5,-thick)]])
    rgb = np.array(color)
    surf.face(cells[0],joint,rgb*.75)
    surf.face(cells[-1][::-1],joint,rgb*.82)
    for row,a in enumerate(cells[:-1]):
        b = cells[row+1]
        for e,tint in enumerate([1,.70,.87,.72]):
            f = (e+1)%4
            surf.face([a[e],a[f],b[f],b[e]],joint,rgb*tint)

for i in range(13):
    side = i in (0,12)
    rib,rail = REST[2*i], np.array([REST[2*i,1],-REST[2*i,0],0.])
    z = -.00065 - i*.00115
    top = -.00065
    L = .328 if side else .179
    palette = (72,32,22) if side else (146+9*(i%3),78+i%3*6,39)
    sections = [(-.020,.005,z),(-.018,.010,z),(-.012,.013,z),(.010,.013,z),
                (.022,.010,z),(.052,.006,z),(.111,.00218,z),(.135,.00218,z),
                (.166,.00218,top),(L-.002,.00224,top),(L,.00185,top)]
    if side: sections[-3:] = [(.166,.003,top),(.315,.0057,top),(.325,.0062,top),(L,.003,top)]
    band(wood,sections,rib,rail,i+25,palette,.0008)
    # A hairline of gold lacquer on bamboo. Inset from cut edges, not a decal.
    trim = [(r,w*.18,z+.00008) for r,w,z in sections[1:-1]]
    band(metal,trim,rib,rail,i+25,(230,178,94),.00006)

def disc(x,y,r,z1,z2,rgb,n=24):
    p = np.array([[x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),z1] for i in range(n)])
    q = p.copy(); q[:,2]=z2
    # Top surfaces use a convex fan rather than one vertex per triangle.
    metal.face(q,0,rgb);metal.face(p[::-1],0,rgb)
    for i in range(n):
        j = (i+1)%n
        metal.face([p[i],p[j],q[j],q[i]],0,np.array(rgb)*(.72+sin(i*.49)*.09))
# The pin and relief are decorative hardware. No fastener holes or physics.
disc(0,0,.003,-.016,.0008,(107,59,28))
disc(0,0,.0077,-.0004,.001,(196,140,60),40)
disc(0,0,.006,.001,.00135,(87,32,17),40)
for i in range(6):
    a=i*pi/3
    disc(.0039*cos(a),.0039*sin(a),.00135,.00135,.00153,(237,186,84),12)
disc(0,0,.00225,.00135,.00185,(255,207,117))
disc(0,0,.0056,-.017,-.0156,(219,152,70))
# Silk hanger below the handle. A fixed prop, independent of the folds.
rng = np.random.default_rng(2426)
for k in range(2):
    axis = np.array([0.,-1,0]); side=np.array([-1.,0,0])
    d = (-1 if k else 1)*.002
    band(silk,[(.004,.0015,.00062),(.012,.0014,.00065),(.036,.0015,.001)],
         axis+np.array([d/.036,0,0]),side,0,(144,28,14),.0006)
for i in range(17):
    a = (i-8)/8
    d = np.array([a*.115,-1.,0.]); n=np.array([-1.,-.115*a,0.])
    shift=np.array([-.0034*a,0,0])
    # Translate the origin to narrow the throat at the knot.
    start = len(silk.vert)
    z=-.0005+i*.00019
    band(silk,[(.038,.0012,z),(.057,.0014,z),(.087+rng.uniform(-.005,.004),.00076,z)],
         d,n,0,[(162,40,21),(193,53,26),(108,22,15),(222,79,32)][i%4],.00013)
    for j in range(start,len(silk.vert)):silk.vert[j]+=shift
disc(0,-.035,.0044,-.003,.0026,(213,152,62))
disc(0,-.035,.0025,.0026,.0028,(27,84,81))
disc(0,-.041,.0047,-.003,.0032,(121,30,14))
disc(0,-.041,.0031,.0032,.0036,(229,165,71))

def mat(name,metal,roughness,texture=False):
    pbr = dict(metallicFactor=metal,roughnessFactor=roughness)
    if texture:pbr['baseColorTexture']=dict(index=0)
    return dict(name=name,pbrMetallicRoughness=pbr,doubleSided=texture)
def align(b,filler=b'\0'):
    b.extend(filler*((-len(b))%4))
def pack(rate=60):
    bin = bytearray()
    views,accessors = [],[]
    def view(data,target=None):
        align(bin)
        v = dict(buffer=0,byteOffset=len(bin),byteLength=len(data))
        if target:v['target']=target
        views.append(v);bin.extend(data)
        return len(views)-1
    def add(data,kind,typ=5126,bound=False,target=None):
        a=np.ascontiguousarray(data,dtype={5126:'<f4',5123:'<u2',5121:'u1'}[typ])
        acc=dict(bufferView=view(a.tobytes(),target),componentType=typ,count=len(a),type=kind)
        if bound:
            rows=a.reshape(len(a),-1)
            acc.update(min=rows.min(axis=0).tolist(),max=rows.max(axis=0).tolist())
        accessors.append(acc)
        return len(accessors)-1
    prim=[]
    for i,s in enumerate((paper,wood,metal,silk)):
        n = len(s.vert)
        att = dict(POSITION=add(s.vert,'VEC3',bound=True,target=34962),
                   NORMAL=add(s.norm,'VEC3',target=34962),
                   JOINTS_0=add(s.joints,'VEC4',5121,target=34962),
                   WEIGHTS_0=add([[1.,0,0,0]]*n,'VEC4',target=34962))
        if s.uv:att['TEXCOORD_0'] = add(s.uv,'VEC2',target=34962)
        if s.col:att['COLOR_0'] = add(s.col,'VEC3',target=34962)
        prim.append(dict(attributes=att,indices=add(s.idx,'SCALAR',5123,target=34963),material=i))
    inv=add(np.repeat(np.eye(4)[None],len(NAMES),axis=0),'MAT4')
    nodes=[dict(name='Autumn',mesh=0,skin=0)]+[dict(name=name) for name in NAMES]
    nodes[1]['children']=list(range(2,len(nodes)))
    t = np.linspace(0.,2.,2*rate+1)
    T = add(t,'SCALAR',bound=True)
    allq = np.array([state(ti) for ti in t])
    anim=dict(name='Unfold',samplers=[],channels=[])
    for k in range(len(NAMES)-1):
        q=allq[:,k,:].copy()
        for j in range(1,len(q)):
            if q[j-1]@q[j]<0:q[j]*=-1
        anim['samplers'].append(dict(input=T,output=add(q,'VEC4'),interpolation='LINEAR'))
        anim['channels'].append(dict(sampler=k,target=dict(node=k+2,path='rotation')))
    tex=view((ROOT/'Autumn.png').read_bytes());align(bin)
    doc=dict(asset=dict(version='2.0',generator='A15 / Autumn / Python'),
       scene=0,scenes=[dict(nodes=[0,1])],nodes=nodes,
       skins=[dict(name='Pivot',inverseBindMatrices=inv,joints=list(range(1,len(nodes))),skeleton=1)],
       meshes=[dict(name='Autumn',primitives=prim)],
       materials=[mat('Leaf',0,.88,True),mat('Lacquer',0,.34),mat('Inlay',.76,.28),mat('Silk',0,.84)],
       textures=[dict(source=0,sampler=0)],samplers=[dict(wrapS=33071,wrapT=33071)],
       images=[dict(mimeType='image/png',bufferView=tex)],
       animations=[anim],buffers=[dict(byteLength=len(bin))],bufferViews=views,accessors=accessors)
    s=bytearray(json.dumps(doc,separators=(',',':')).encode());align(s,b' ')
    return struct.pack('<4s4I',b'glTF',2,28+len(s)+len(bin),len(s),0x4e4f534a)+s+struct.pack('<II',len(bin),0x004e4942)+bin
if __name__=='__main__':
    glb=pack()
    (ROOT/'Autumn.glb').write_bytes(glb)
    (ROOT/'Local.js').write_text("const AUTUMN='"+base64.b64encode(glb).decode()+"'\n",encoding="ascii")
    for surf in (paper,wood,metal,silk):print(len(surf.vert),len(surf.idx)//3)
    print('Autumn.glb',len(glb),'bytes')
