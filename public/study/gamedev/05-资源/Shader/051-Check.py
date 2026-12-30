"""读取第 050 章的四张原图。用法为 python 051-Check.py，依赖 Pillow。"""
import sys
from pathlib import Path
from PIL import Image

def check(root):
    def load(suffix):
        with Image.open(root / f"050-{suffix}.png") as src:
            if suffix == 11 and src.mode != 'RGBA':
                raise ValueError('合图需要原生 RGBA，不能用 RGB 补出 255')
            return src.convert('RGBA')
    rough, metal, ao, packed = map(load, [6, 7, 9, 11])
    if len({im.size for im in (rough, metal, ao, packed)}) != 1:
        raise ValueError('贴图尺寸不同，先核对导出组')
    vals = [im.load() for im in [rough, metal, ao, packed]]
    w, h = packed.size
    count, peak, first = 0, [0]*4, None
    for y in range(h):
        for x in range(w):
            r, m, o, p = [v[x,y] for v in vals]
            expected = (m[0], o[0], 0, 255-r[0])
            errors = [abs(a-b) for a,b in zip(p, expected)]
            peak = [max(a,b) for a,b in zip(peak, errors)]
            if max(errors) > 1:
                count += 1
                if first is None:
                    first = ((x,y), expected, p)
    print(w*h, 'texels; max RGBA delta', peak, 'failed', count)
    if first is not None:
        print('first (x,y), expected, actual', first)
        return 1
    return 0

if __name__ == '__main__':
    sys.exit(check(Path(sys.argv[1]) if len(sys.argv)>1 else
                   Path(__file__).resolve().parent/'图'))
