"""Independent comparison of the exported PNG files. Python 3.10+, Pillow."""
from pathlib import Path
from PIL import Image
import json,sys
sys.dont_write_bytecode=True
import Edges as pond
base=Path(__file__).resolve().parent
data=json.loads((base/'Atlas.json').read_text(encoding='utf-8'))
def load(which,name):
    meta=data[which]
    with Image.open(base/name) as atlas:
        assert atlas.mode=='RGBA'
        assert atlas.size==(meta['width'],meta['height'])
        raw=atlas.load()
        tiles={}
        for v in meta['tiles']:
            x,y,n=v['x'],v['y'],v['w']
            assert n==128 and v['h']==n and meta['pad']==4
            for i in range(-4,n+4):
                for j in [-4,-3,-2,-1,n,n+1,n+2,n+3]:
                    a=min(n-1,max(0,i));b=min(n-1,max(0,j))
                    assert raw[x+i,y+j]==raw[x+a,y+b] and raw[x+j,y+i]==raw[x+b,y+a]
            tiles[v['tile']]=[[raw[x+i,y+j] for i in range(n)] for j in range(n)]
        return tiles
full=load('full','Atlas47.png')
compact=load('compact','Atlas15.png')
assert len(full)==47 and len(compact)==15
def reverse_pt(x,y,r):
    for _ in range(r):x,y=y,127-x
    return x,y
checks=0
for case in data['pairs']:
    raw,n,b,r=[case[k] for k in ('raw','edge','base','turns')]
    assert pond.tile(raw)==(n,b,r)
    for i in range(128):
        for j in range(128):
            x,y=reverse_pt(i,j,r)
            assert full[n][j][i]==compact[b][y][x]
            checks+=1
assert checks==4194304
print('RGBA pixels after restoring rotation',checks,'incl. alpha. padding OK')
