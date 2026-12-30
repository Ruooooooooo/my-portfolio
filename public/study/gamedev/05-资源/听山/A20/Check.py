r"""Independent reference for the marker. Default uses stdlib only.
  python Check.py
  python Check.py --warp
  python Check.py --headers "D:\Project\Library\PackageCache"
"""
from pathlib import Path
import argparse,json,struct,math
here=Path(__file__).resolve().parent
read=lambda name:(here/name).read_text(encoding='utf8')
linear=lambda x: ((x/255+.055)/1.055)**2.4
encode=lambda q: round(255*(12.92*q if q<=.0031308 else 1.055*q**(1/2.4)-.055))
fog=[.3450,.5862,.6126]
patch=list(map(linear,[237,68,31]))
def evaluate(model,sigma,z,yaw,pitch,x=0,y=12,pz=100):
    dz=pz-z
    if model==0:d=math.hypot(x,y-12,pz)
    elif model==1:d=math.hypot(x,y-12,dz)
    else:
        c=math.cos(pitch)
        d=max(0,(x*math.sin(yaw)+dz*math.cos(yaw))*c+(y-12)*math.sin(pitch))
    t=math.exp(-max(0,sigma)*d)
    return d,[a*t+b*(1-t) for a,b in zip(patch,fog)]+[t]

def images():
    plates=json.loads(read('Records.js').strip().removeprefix('window.Plates=').removesuffix(';'))
    cells=worst=0
    for i,r in enumerate(plates):
        assert r['total']==1280*720
        assert (r['changed']==0)==(r['z']==0 or r['s']==0)
        yaw=math.radians(r['y']-7)
        for m in range(2):
            d,col=evaluate(m,r['s']/1000,r['z'],yaw,.016)
            delta=max(abs(a-encode(b)) for a,b in zip(r['probe']['rgb'][m],col[:3]))
            worst=max(worst,delta)
            cells+=3
            assert delta<=1,(i,m,col,delta)
        for k in range(3 if r['changed'] else 1):
            file=here/f'View{i}-{k}.png'
            with file.open('rb') as f:data=f.read(24)
            assert data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1280,720)
    print('Stored marker channel checks',cells,'max byte delta',worst)
    for angle in (-7,5,-19):
        for z in (0,60):
            row=[evaluate(m,.010,z,math.radians(angle),.016) for m in range(3)]
            print('yaw',angle,'z',z,'Anchor / Radial / Forward',*[f'{d:.5f}m,T={color[3]:.6f}' for d,color in row])
def fill(text):
    return text.replace('#include "Air.hlsl"',read('Air.hlsl'))
def verify():
    from WarpDesk import Desk
    samples=0
    worst=0
    worstT=0
    with Desk(fill(read('Examine.hlsl'))) as desk:
        print('D3D11 WARP, VS/PS bytecode lengths',desk.sizes)
        for y0,z0 in [(12,100),(17,83),(11,47)]:
            for s in [0,.001,.006,.01,.02,-.01]:
                for degrees in [-19,-7,5,0,35]:
                    yaw=math.radians(degrees)
                    for model in range(3):
                        raw=desk.draw(61,31,[s,yaw,.016,model,0,y0,z0,1.5])
                        for i,v in enumerate(struct.iter_unpack('<4f',raw)):
                            y,z=divmod(i,61)
                            _,expect=evaluate(model,s,z,yaw,.016,(y-15)*1.5,y0,z0)
                            err=max(abs(x-a) for x,a in zip(v,expect))
                            assert err<3e-6,(i,model,s,yaw,err,v,expect)
                            worst=max(err,worst)
                            worstT=max(worstT,abs(v[3]-expect[3]))
                            samples+=1
    print('WARP samples',samples,'max RGBA delta',worst,'max T delta',worstT)
def shaders(base):
    from LocalIncludes import LocalIncludes
    lib=LocalIncludes(base)
    body=fill(read('ListeningPost.shader').split('HLSLPROGRAM')[1].split('ENDHLSL')[0])
    body='\n'.join(line for line in body.splitlines() if '#pragma' not in line)
    for kind,stage,entry in [('VERTEX','vs_5_0','Vert'),('FRAGMENT','ps_5_0','Frag')]:
        flags='#define SHADER_API_D3D11 1\n#define UNITY_VERSION 202236\n#define SHADER_TARGET 35\n#define SHADER_STAGE_'+kind+' 1\n'
        binary=lib.compile(flags+body,entry,stage)
        print('URP 14.0.12',stage,len(binary),'bytes. HLSL only.')
    print('Unique external files',len(lib.inputs))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--warp',action='store_true')
    parser.add_argument('--headers',type=Path)
    arg=parser.parse_args()
    images()
    if arg.warp:verify()
    if arg.headers:shaders(arg.headers)
