# python Export.py NewTown --block B1_2
import argparse,json
from pathlib import Path
from City import district,model,palette,linear_color,address,REV
p=argparse.ArgumentParser()
p.add_argument('out',type=Path)
for name,v in dict(seed=18,desired=10,style=31,bridges=7,lod=0,look=0,pitch=.46,block='',paint='',anchor='').items():
    p.add_argument('--'+name,type=type(v),default=v)
v=vars(p.parse_args())
dest=v.pop('out').resolve()
city=district(**v)
dest.mkdir(parents=True,exist_ok=False)
with (dest/'Town.mtl').open('x',encoding='ascii') as f:
    for k in palette:
        f.write('newmtl '+k+'\nKd '+' '.join(f'{n:.6f}' for n in linear_color(k))+'\n\n')
report=dict(version=REV,params=v,objects=[])
with (dest/'Town.obj').open('x',encoding='ascii') as f:
    f.write('# Y up. 1 unit = 1 metre. Origin at x=98 z=64\nmtllib Town.mtl\n')
    base=1
    for o in city:
        info=dict(id=o['id'],zone=o['zone'],bays=o['n'],pieces=len(o['parts']),faces=0,triangles=0)
        if 'lot' in o:info['address']=address(o['lot'])
        f.write('o '+o['id']+'\n')
        for part in o['parts']:
            pos,faces=model(part)
            f.write('usemtl '+part[1]+'\n')
            for point in pos:f.write('v '+' '.join(f'{n:.7f}' for n in point)+'\n')
            for face in faces:
                f.write('f '+' '.join(str(base+i) for i in face)+'\n')
                info['faces']+=1;info['triangles']+=len(face)-2
            base+=len(pos)
        report['objects'].append(info)
print('objects',len(city),'vertices',base-1,'faces',sum(o['faces'] for o in report['objects']))
(dest/'Report.json').write_text(json.dumps(report,indent=2),encoding='utf8')
