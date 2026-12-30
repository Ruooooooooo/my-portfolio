"""Read linear binary masks. Print connected paper islands; never modify an input. Pillow + numpy."""
from pathlib import Path
from collections import deque
from PIL import Image
import numpy as np
def counts(data):
    wall=np.pad(~data,1,constant_values=True).copy()
    used=wall.ravel()
    w=wall.shape[1]
    areas=[]
    for x in np.flatnonzero(~used).tolist():
        if used[x]:continue
        used[x]=1
        queue=deque([x]);a=0
        while queue:
            i=queue.popleft();a+=1
            for t in [i-w,i+w,i-1,i+1]:
                if not used[t]:
                    used[t]=1
                    queue.append(t)
        areas.append((a,((x%w)-1,(x//w)-1)))
    return sorted(areas,reverse=True)
def shrink(data):
    x=np.pad(data,1)
    return data & x[2:,1:-1]&x[:-2,1:-1]&x[1:-1,2:]&x[1:-1,:-2]
def get(index):
    with Image.open(Path(__file__).resolve().parents[1]/'Shader'/'图'/f'104-{index}.png') as im:
        return np.asarray(im.convert('RGB'))[:,:,0]>127
if __name__=='__main__':
    for index in [9,5]:
        data=get(index)
        for depth in range(7):
            components=counts(data)
            if depth in [0,1,3,6]:
                print(index,depth,len(components),int(data.sum()),components[:5])
            data=shrink(data)
