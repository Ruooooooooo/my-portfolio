# Delta / authoring rules, X east, Y up, Z south. Pure Python 3.9+, no hou.
from math import floor,ceil
REV='delta/1.0'
M32=0xffffffff
def unit(x,y,s):
    v=((x*0x9e3779b1)^(y*0x85ebca6b)^((s+71)*0x27d4eb2d)) & M32
    v=((v^(v>>16))*0x45d9f3b)&M32
    v=((v^(v>>15))*0x119de1f3)&M32
    return ((v^(v>>16))&M32)/4294967296.0
def jsround(n):
    return floor(n+.5)
palette={
'base':'999188','plaster':'f0e1c0','brick':'b59c80','timber':'754336','trim':'a75237','bronze':'cc8940',
'door':'612f26','pane':'efb967','dark':'383e4a','slate':'415662','jade':'376665','old':'746054',
'ridge':'333942','lip':'90958b','lantern':'e25125','gold':'ffcd57','cloth':'af3926','blue':'365177',
'fabric':'377570','sand':'dcc197','paver':'c4ac90','walk':'a4a493','sea':'428993','barrier':'b44529'}
def land(seed=18,desired=10):
    if type(seed)!=int or not 0<=seed<=999 or type(desired)!=int or not 7<=desired<=17:raise ValueError('town seed or width')
    X=[0,42,84,112,154,196]
    Z=[0,32,64,96,128]
    hw=[4,4,6,4,4]
    town=[]
    for j in range(4):
        for i in (0,1,3,4):
            label=f'B{i}_{j}'
            if (i,j) in ((1,1),(3,2)):continue
            zone='lane' if i in (0,4) else 'shop' if i==1 else 'yard'
            x=X[i]+3
            top=Z[j]+hw[j]/2+1
            bottom=Z[j+1]-hw[j+1]/2-1
            h=(bottom-top-2)/2
            n=min(5,max(1,jsround(36/desired)))
            for side in (0,1):
                addr=(i+6*j)*2+side
                weights=[.6+.8*unit(addr,k,seed) for k in range(n)]
                total=0
                for v in weights:total+=v
                used,prev=0,0
                for k,v in enumerate(weights):
                    used+=v
                    edge=7*(k+1)+jsround((36-7*n)*1000*used/total)/1000
                    left=x+prev
                    front=bottom if side else top
                    node=6*(j+side)+i
                    town.append(dict(id=label+('S' if side else 'N')+str(k),block=label,zone=zone,side=side,
                        x=left,z=bottom-h if side else top,w=edge-prev,h=h,front=front,n=n,k=k,
                        door=[(x+edge+left)*.5,front],street=[(x+edge+left)*.5,Z[j+side]],
                        road=f'R{node}-{node+1}',addr=addr*16+k))
                    prev=edge
    return town

def building(t,seed=31,pitch=.46,lod=0,look=0,eave=.42):
    if not (.22<=pitch<=.78 and lod in (0,1) and look in range(4) and .16<=eave<=.90):
        raise ValueError('pitch, lod, look or eave')
    shop=t['zone']=='shop'
    yard=t['zone']=='yard'
    parts=[]
    S=t['w']-2*(.22+eave)
    legal=[n for n in (3,5,7,9) if 1.85-1e-8<=S/n<=3.60+1e-8]
    if not legal:raise ValueError('no valid bay count at '+t['id'])
    n=min(legal,key=lambda a:abs(S/a-2.45))
    bay=S/n
    s=1 if t['side'] else -1
    x0=t['x']+t['w']/2
    z0=t['front']
    m=.94
    depth=8.5 if yard else 7.3 if shop else 6.4
    zMid=m+depth*.5
    cap=(4.16 if yard else 3.64 if shop else 3.26)+.35*unit(t['addr'],8,seed)
    peak=cap+pitch*depth*.5
    variant=look or 1+floor(3*unit(t['addr'],5,seed))
    roof=['','slate','jade','old'][variant]
    cloth=['','cloth','blue','fabric'][variant]
    post=.22 if yard else .18
    def box(group,c,x,y,z,w,h,d,lean=0,form=0):
        parts.append([group,c,form,x0+s*x,y,z0-s*z,w,h,d,-s*lean])
    box('base','base',0,.14,zMid,S+.24,.28,depth+.24)
    box('base','base',0,.072,.49,bay-.28,.144,.68)
    box('wall','brick' if yard else 'plaster',0,(cap+.28)/2,zMid,S-.06,cap-.28,depth-.06)
    box('wall','plaster',0,(peak+cap)/2,zMid,S-.06,peak-cap,depth,0,1)
    if not lod:
        for i in range(n+1):
            x=-S*.5+bay*i
            for z in (m,m+depth):box('frame','timber',x,(cap+.28)/2,z,post,cap-.28,post)
            box('frame','base',x,.394,m,.255,.24,.255)
        for i in (-1,1):
            for j in (1,2):box('frame','timber',i*S*.5,(cap+.28)/2,m+j*depth/3,post,cap-.28,post)
        for z in (m,m+depth):
            box('frame','timber',0,cap-.14,z,S+.26,.24,.27)
            box('frame','trim',0,cap-.36,z,S+.22,.10,.30)
    mid=n//2
    door=min(bay-post-.16,2.7 if yard else 1.85)
    for i in range(n):
        x=(i-mid)*bay
        if i==mid:
            h=3.02 if yard else 2.37
            box('gate','door',x,.28+h*.5,m-.045,door,h,.13)
            if not lod:
                for l in (-1,1):
                    box('gate','trim',x+l*(door*.5+.034),.28+h*.5,m-.13,.098,h,.16)
                    box('gate','gold',x+l*.1,1.42,m-.13,.044,.15,.08)
                box('gate','timber',x,.28+h+.069,m-.08,door+.22,.16,.24)
                box('gate','trim',x,.28+h*.5,m-.12,.048,h,.06)
        else:
            w=(bay-post)*(.86 if shop else .68)
            h=.68 if yard else 1.25
            y=2.52 if yard else 1.65
            box('grille','dark' if yard else 'pane',x,y,m-.026,w,h,.052)
            if not lod:
                for j in (-1,1):box('grille','timber',x,y+j*h*.5,m-.07,w+.14,.089,.18)
                for j in (-2,-1,0,1,2):box('grille','timber',x+j*w*.25,y,m-.069,.054,h,.08)
                box('grille','trim',x,y+.21*h,m-.09,w,.05,.07)
    length=S+eave*2
    a=depth*.5+.65
    for l in (-1,1):
        dz=l*a*.5
        z=zMid+dz;sl=-l*pitch;y=peak-abs(dz)*pitch
        box('roof',roof,0,y+.094,z,length,.20,a,sl)
        box('roof','ridge',0,peak-a*pitch+.006,zMid+l*(a-.04),length,.214,.09)
        if not lod:
            for k in (-1,1):box('roof','lip',k*(length/2-.079),y+.22,z,.14,.15,a,sl)
            count=ceil((length-.4)/.37)
            for k in range(1,count):
                box('roof',roof,(-.5+k/count)*(length-.4),y+.203,z,.048,.059,a,sl)
    box('roof','ridge',0,peak+.24,zMid,length,.26,.29)
    if not lod:
        for l in (-1,1):
            box('roof','lip',l*(length*.5-.26),peak+.368,zMid,.51,.12,.27)
            box('roof','ridge',l*(length*.5-.109),peak+.50,zMid,.21,.26,.25)
    if shop:
        box('finish',cloth,0,cap-.59,m-.24,min(2.13,bay-.15),.57,.12)
        if not lod:
            for j in (-1,0,1):box('finish','gold',j*.39,cap-.59,m-.321,.24,.105,.055)
            for l in (-1,1):
                x=l*bay*.5
                box('finish','timber',x,cap-.58,m-.45,.03,1.06,.03)
                box('finish','lantern',x,cap-1.17,m-.45,.381,.49,.38)
                for k in (-1,1):box('finish','gold',x,cap-1.17+.23*k,m-.45,.29,.079,.29)
                box('finish','cloth',x,cap-1.55,m-.45,.09,.29,.09)
    if yard and not lod:
        for i in (-1,1):box('finish','bronze',i*(S*.5-.33),2.12,m-.14,.24,2.36,.16)
    return dict(id=t['id'],zone=t['zone'],n=n,legal=legal,bay=bay,span=S,depth=depth,post=post,cap=cap,
                peak=peak,length=length,door=door,x0=x0,z0=z0,s=s,zMid=zMid,variant=variant,lot=t,parts=parts)

def address(t):
    import json
    return json.dumps([t['id'],t['zone'],t['road'],t['side']]+[jsround(t[k]*1000) for k in ('x','z','w','h')],separators=(',',':'))
def site(bridges,buildings):
    items=[]
    def put(c,x,top,z,w,h,d):
        items.append(['site',c,0,x,top-h*.5,z,w,h,d,0])
    for x in (41,155):
        put('sand',x,0,64,92,4,138)
        put('walk',x+44.93*(1 if x==41 else -1),.002,64,2.1,3.5,137.8)
    put('sea',98,-1.55,64,22,2.25,138)
    for x in (0,42,84,112,154,196):put('paver',x,.008,64,4,.07,132)
    for z in (0,32,64,96,128):
        for x in (21,63,133,175):put('paver',x,.006,z,38,.072,6 if z==64 else 4)
    for x,z in ((63,47.5),(133,80.5)):put('paver',x,.016,z,36,.13,25)
    for j,z in enumerate((32,64,96)):
        w=6 if z==64 else 4
        put('timber',98,.043,z,24,.84,w)
        for s in (-1,1):
            side=z+s*(w/2-.19)
            put('trim',98,.99,side,23.9,.14,.18)
            for r in range(11):put('base',87+r*2.2,1.12,side,.26,1.1,.26)
        if not (bridges & (1<<j)):put('barrier',98,1,z,.22,1,w)
    for p in buildings:put('base',p['x0'],.032,p['z0']+p['s']*.39,p['door']+.25,.095,1.39)
    return dict(id='Site',zone='site',n=0,variant=0,parts=items)
def district(seed=18,desired=10,bridges=7,style=31,pitch=.46,lod=0,block='',paint='',anchor='',look=0):
    if type(bridges)!=int or not 0<bridges<=7:raise ValueError('Open a delivery route first.')
    if type(style)!=int or not 0<=style<=999:raise ValueError('style seed')
    lots=land(seed,desired)
    if look:
        t=next((l for l in lots if l['id']==paint),None)
        if t is None:raise ValueError('Paint target missing.')
        if address(t)!=anchor:raise ValueError('Review changed parcel. New address: '+address(t))
    made=[building(t,style,pitch,lod,look if t['id']==paint else 0)
          for t in lots if not block or t['block']==block]
    if not made:raise ValueError('Block not found or reserved as plaza.')
    if not block:made.append(site(bridges,made))
    return made

def model(part):
    group,c,g,x,y,z,w,h,d,k=part
    if g:
        a=[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,.5],[1,1,.5]]
        f=[[0,1,2,3],[0,3,4],[1,5,2],[0,4,5,1],[2,5,4,3]]
    else:
        a=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]
        f=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]
    v=[(x+w*(u-.5)-98,y+h*(b-.5)+k*d*(r-.5),z+d*(r-.5)-64) for u,b,r in a]
    return v,f
def linear_color(c):
    rgb=bytes.fromhex(palette[c])
    def cv(n):
        x=n/255
        return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
    return tuple(cv(b) for b in rgb)
