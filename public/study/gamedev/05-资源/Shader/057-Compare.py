"""用 Pillow 直接读随书 PNG 码值，不把显示误差当成线性辐射误差。"""
from pathlib import Path
from PIL import Image

folder = Path(__file__).resolve().parent / "图"
def compare(a,b):
    with Image.open(folder/(a+'.png')) as ref, Image.open(folder/(b+'.png')) as test:
        assert ref.size==test.size
        width,height=ref.size
        r,t=ref.load(),test.load()
        total=peak=0
        point=(0,0,'R')
        for y in range(height):
            for x in range(width):
                for i in range(3):
                    diff=abs(t[x,y][i]-r[x,y][i])
                    total+=diff
                    if diff>peak:
                        peak=diff
                        point=(x,y,'RGB'[i])
        print(a,b,'MAE %.4f'%(total/(3*width*height)),'peak',peak,point)
for other in ['057-4','057-10','057-6']:
    compare('057-5',other)
compare('056-0','057-9')
