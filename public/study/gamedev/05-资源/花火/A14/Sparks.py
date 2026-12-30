"""Original spark geometry. Positions in 1600×900 design units. No dependencies."""
from math import cos,sin,pi
from random import Random
from array import array

def sky(seed=130192):
    rng=Random(seed)
    u=rng.uniform
    out=array('f')

    def dash(x,y,X,Y,w,c,I=1):
        out.extend((x/1600,y/900,X/1600,Y/900,c[0]*I,c[1]*I,c[2]*I,w/900))

    def burst(x,y,R,color,count=130,curve=.45,turn=0,sway=0):
        def at(theta,t,r):
            return (x+R*(cos(theta+turn*t)*t*r+sway*t*t),
                    y+R*(sin(theta+turn*t)*t*r+curve*t*t*.48))
        for i in range(count):
            a=(i+u(-.22,.22))/count*pi*2
            r=u(.72,1.1)
            if i%5==1:r*=u(.42,.86)
            t1=u(.65,.99)
            t0=u(.06,.46)*t1
            power=u(.4,1.4)
            if i%11==4:power*=2.2
            width=u(.32,1.04)
            col=rng.choice(color)
            for j in range(13):
                t=t0+(t1-t0)*j/13
                t2=t+(t1-t0)*u(.024,.084)
                if rng.random()<.09:continue
                dash(*at(a,t,r),*at(a,t2,r),width,col,power*(.065+.41*(t/t1)**2))
            dash(*at(a,t1,r),*at(a,t1+.014,r),width*1.4,col,power*2.45)
            for j in range(rng.randrange(1,6)):
                X,Y=at(a,u(.66,1.09)*t1,r)
                dash(X+u(-4,4),Y-1,X,Y,u(.41,1.03),col,.49*power)
        for i in range(62):
            t=u(0,pi*2)
            a=at(t,u(0,.165),u(0,1))
            b=at(t,u(.03,.19),u(.3,1))
            dash(*a,*b,u(.25,.8),rng.choice(color),.085)

    def willow(x,y,R,color):
        for i in range(83):
            a=u(0,2*pi)
            r=u(.46,1.07)
            h=u(.68,1.12)
            col=rng.choice(color)
            def at(t):
                return (x+R*(cos(a)*r*(1-(1-t)**2)+t*.13),
                        y+R*(sin(a)*r*t*1.88+.94*t*t*t))
            for j in range(46):
                t=h*j/50
                if t<.035 or rng.random()<.24:continue
                dash(*at(t),*at(t+u(.002,.023)),u(.32,.88),col,u(.03,.37))
                if j%3==0:
                    dx,dy=at(t)
                    dash(dx,dy,dx,dy+u(.5,3.4),u(.32,1.17),col,u(.21,1.51))

    gold=[(1,.48,.101),(1,.73,.28),(1,.28,.056),(1,.66,.41)]
    rose=[(1,.1,.057),(1,.214,.09),(1,.17,.31),(1,.42,.18)]
    blue=[(.084,.395,.99),(.09,.97,.89),(.25,.61,.94),(.57,.97,.84)]
    pale=[(1,.87,.52),(.91,.412,.14),(1,.465,.27)]
    for i in range(768):
        x,y=u(0,1600),u(0,703)
        dash(x,y,x,y,u(.33,1.07),rng.choice(pale),u(.024,.225))
    burst(199,457,117,rose,94,.5)
    burst(1477,572,107,blue,82,.54)
    willow(1101,217,238,gold)
    burst(521,266,317,blue,158,.45,.077)
    burst(521,261,204,gold,131,.37,.11)
    burst(525,265,87,rose,64,.44,.15)
    burst(806,461,151,rose,126,.5,-.14)
    burst(806,461,65,pale,58,.24)
    burst(1267,413,209,rose,147,.38,-.11)
    burst(1267,413,118,blue,72,.33,-.08)
    for x,y,w in [(521,267,39),(212,478,-40),(805,467,86),(1280,459,-125),(1101,229,-65)]:
        for j in range(144):
            t=j/144
            dx=x+((1-t)**2)*w+sin(t*3)*w*.18+u(-2,2)
            dy=(677+(y-677)*t)
            dash(dx,dy,dx+u(-1,1),dy-u(1,6),u(.35,1.13),rng.choice(pale),u(.016,.43)*(1.14-t))
    for i in range(1240):
        x,y=u(-17,1617),u(552,710)
        dash(x,y,x,y+u(.25,3),u(.26,1.26),rng.choice(gold),u(0,.36))
    count=len(out)//8
    out.extend([0]*((-len(out))%2048))
    return count,out.tobytes()
