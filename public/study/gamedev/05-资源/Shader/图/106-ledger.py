# Count decisions at input resolution. Not the number of red pixels in final RGB.
from pathlib import Path
from PIL import Image
def field(i):
    im=Image.open(Path(__file__).with_name("106-"+str(i)+".png")).convert("RGB")
    pixels=im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata()
    return im.size, set(k for k,(r,g,b) in enumerate(pixels) if r>=188)
for tag,manual,auto in [('harbor',19,28),('keeper',20,27),('beacon',16,29)]:
    s,a=field(manual)
    t,b=field(auto)
    assert s==t
    n=s[0]*s[1]
    print(tag,s[0],len(a),round(len(a)*100/n,3),'%',len(b),len(b-a),len(a-b))
    assert a and len(a-b)+len(a&b)==len(a)
for i in (25,26):
    s,a=field(i)
    print("detail",s,len(a))
    assert len(a)==(s[0]*s[1] if i==25 else 0)
