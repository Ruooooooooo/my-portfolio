"""对两套 560 方图的同一位置测读。输入为简单 x/(1+x) 压缩并经 sRGB 编码的八位图。"""
from PIL import Image
from pathlib import Path
from math import log2

def decode(n):
    c=n/255.
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4

def average(im,x,y,half=4):
    vals=[[],[]]
    for j in range(y-half,y+half+1):
        for i in range(x-half,x+half+1):
            c=[decode(v) for v in im.getpixel((i,j))[:3]]
            if max(c)>=1: raise ValueError('有通道裁切，不能反推。')
            weights=[.2126,.7152,.0722]
            vals[0].append(sum(v*w for v,w in zip(c,weights)))
            vals[1].append(sum(v/(1-v)*w for v,w in zip(c,weights)))
    return [sum(t)/len(t) for t in vals]

for label in ['061-0','061-1','061-3','061-4']:
    with Image.open(Path(__file__).resolve().parent/'图'/(label+'.png')) as im:
        print(label)
        a,b,c,d=[average(im,x,y) for x,y in [(169,299),(332,184),(169,469),(382,483)]]
        for name, pair in zip(['lamp','sky','near','far'],[a,b,c,d]):
            print(name, 'display %.4f, before curve %.4f'%tuple(pair))
        print('lamp / sky, stops %.3f'%log2(a[1]/b[1]))
