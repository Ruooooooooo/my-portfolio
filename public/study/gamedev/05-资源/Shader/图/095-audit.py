"""Run in the image directory or leave this file next to the PNGs. Pillow + numpy."""
from pathlib import Path
import numpy as np
from PIL import Image
def data(f):
    with Image.open(Path(__file__).parent/f'095-{f}.png') as img:
        return np.asarray(img.convert('RGB'), dtype=np.float64)/255
def linear(x):
    return np.where(x<=0.04045,x/12.92,((x+.055)/1.055)**2.4)
def jumps(image):
    y=linear(image)@[.2126,.7152,.0722]
    x=np.abs(np.diff(y,axis=1))>.18
    v=np.abs(np.diff(y,axis=0))>.18
    return (x.sum()+v.sum())/(x.size+v.size)
if __name__=='__main__':
    ref=data(1)[:,:,0]>.5
    for f in (14,15):
        # Mono diagnostics were written through display encoding.
        pred=linear(data(f)[:,:,0])>.5
        both=(pred & ref).sum()
        print(f,'marked',pred.mean(),'precision',both/max(1,pred.sum()),
              'recall',both/max(1,ref.sum()),'true',ref.sum())
    for f in (0,10,20,12,13,18,19):
        im=data(f)
        print(f,'whole',jumps(im),'sea',jumps(im[534:642,360:554]))
