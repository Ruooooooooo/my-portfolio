"""Measure binary response and write no image files. Pillow + numpy."""
from pathlib import Path
import numpy as np
from PIL import Image
def read(n):
    with Image.open(Path(__file__).with_name('099-'+str(n)+'.png')) as im:
        x=np.asarray(im.convert("RGB"))/255
        return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)[:,:,0]
masks={j:read(j)<.5 for j in [1,2,3,4,5,7,8,10,11,12,13,17]}
for j,m in masks.items():
    print(j, int(m.sum()), 'top',int(m[:240].sum()))
for i,j in [(1,5),(3,4),(4,5)]:
    a,b=masks[i],masks[j]
    print(i,j,'overlap',int((a&b).sum()),'unique',int((a&~b).sum()),int((b&~a).sum()))
