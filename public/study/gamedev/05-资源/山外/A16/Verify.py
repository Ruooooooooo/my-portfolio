"""A16. Independent reading of exported RGBA layers. Run after saving the ten pairs."""
from pathlib import Path
import csv
import numpy as np
from PIL import Image
import sys
root=Path(__file__).resolve().parent
src=Path(sys.argv[1])
data=list(csv.reader((root/'Samples.tsv').open(encoding='utf-8-sig'),delimiter='\t'))[1:]
assert len(data)==3030
def Y(rgb):
    x=rgb[:,:,:3].astype(float)/255.
    return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)@np.array([.2126,.7152,.0722])
worst=0
total=0
for i in range(10):
    car=np.array(Image.open(src/(str(i)+'Car.png')).convert('RGBA'))
    back=Y(np.array(Image.open(src/(str(i)+'BG.png'))))
    assert car.shape==(325,296,4) and back.shape==(900,1600)
    alpha=car[:,:,3]
    outside=alpha<128
    weak=np.zeros_like(outside)
    for axis in (0,1):
        for shift in (-4,4):weak |= np.roll(outside,shift,axis)
    use=weak&(alpha>=254)
    use[:113,:]=False
    use[-4:,:]=False
    use[:,:4]=use[:,-4:]=False
    v,u=np.where(use)
    x=np.floor(158+12.84*np.arange(101)+.5).astype(int)
    y=np.floor(342-.186*x+188*x/1600*(1-x/1600)+.5).astype(int)
    values=back[(y-32)[:,None]+v,(x-147)[:,None]+u]
    for j,color in enumerate([None,[255,241,195],[19,34,48]]):
        art=car.copy()
        if color:art[use,:3]=color
        err=np.abs(values-Y(art)[use])
        total+=err.size
        start=(3*i+j)*101
        for k,row in enumerate(data[start:start+101]):
            assert int(row[0])==i+1 and int(row[2])==k and int(row[3])==len(u)
            assert int(row[5])==int((err[k]<.05).sum()),(i,j,k,row,int((err[k]<.05).sum()))
            worst=max(worst,abs(float(row[4])-err[k].mean()))
print('pairs',total,'max mean error',worst)
assert worst<5.2e-11
