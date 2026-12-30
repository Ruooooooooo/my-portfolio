#ifndef TIDE_PAPER_05
#define TIDE_PAPER_05

// Work in plate heights, +y up. The catalogue has aspect 5:3.
// Palette entries are display-referred sRGB numbers.
// Define TI_EDGE before this file to supply the edge switch (0 or 1).
#ifndef TI_EDGE
#define TI_EDGE 1.0
#endif

#define TI_TAU 6.28318530718
#define TI_PAPER float3(0.962,0.912,0.784)
#define TI_SALT  float3(1.000,0.979,0.869)
#define TI_BLACK float3(0.073,0.113,0.135)
#define TI_INK   float3(0.087,0.202,0.280)
#define TI_LAKE  float3(0.131,0.374,0.445)
#define TI_JADE  float3(0.395,0.618,0.591)
#define TI_MIST  float3(0.694,0.762,0.664)
#define TI_RED   float3(0.837,0.219,0.102)
#define TI_WINE  float3(0.560,0.149,0.110)
#define TI_OCHRE float3(0.903,0.648,0.282)

// Coverage at an implicit boundary. Negative is inside.
float TiInk(float d)
{
    float w = max(0.55*fwidth(d)*TI_EDGE,0.000001);
    return 1.0-smoothstep(-w,w,d);
}
float TiBand(float d, float width)
{
    float w = max(0.55*fwidth(d)*TI_EDGE,0.000001);
    float a = 0.5*max(0.0,width);
    return smoothstep(-a-w,-a+w,d)-smoothstep(a-w,a+w,d);
}
float TiDisk(float2 p, float r){return TiInk(length(p)-r);}
float TiRing(float2 p, float r, float w){return TiBand(length(p)-r,w);}

float2 TiTurn(float2 p, float t)
{
    float2 v = float2(cos(t),sin(t));
    return float2(dot(p,float2(v.x,-v.y)),dot(p,v.yx));
}
float TiAngle(float2 p)
{
    return atan2(p.y, dot(p,p)<1.e-16 ? 1.0 : p.x);
}
float TiHash(float2 cell)
{
    // Integer noise; all art coordinates here are small.
    uint x = uint(int(floor(cell.x))+65536);
    uint y = uint(int(floor(cell.y))+65536);
    uint h = x*0x45d9f3bu + y*0x27d4eb2du + 0x6d2b79f5u;
    h = (h^(h>>16u))*0x45d9f3bu;
    h = (h^(h>>15u))*0x27d4eb2du;
    return float((h^(h>>16u))&0x00ffffffu)/16777216.0;
}
float TiNoise(float2 p)
{
    float2 g = floor(p), f = frac(p);
    f=f*f*(3.0-2.0*f);
    return lerp(lerp(TiHash(g),TiHash(g+float2(1,0)),f.x),
                lerp(TiHash(g+float2(0,1)),TiHash(g+float2(1,1)),f.x),f.y);
}
float TiBox(float2 p,float2 b)
{
    float2 d=abs(p)-b;
    return length(max(d,float2(0,0)))+min(max(d.x,d.y),0.0);
}
float TiSegment(float2 p,float2 a,float2 b)
{
    float2 v=b-a;
    float t=clamp(dot(p-a,v)/max(dot(v,v),1.e-10),0.0,1.0);
    return length(p-a-v*t);
}
float TiCord(float2 p,float2 a,float2 b,float w)
{
    return TiInk(TiSegment(p,a,b)-0.5*w);
}
// A tapering stroke, width measured perpendicular to the chord.
float TiStroke(float2 p,float2 a,float2 b,float w0,float w1,float arch)
{
    float2 v=b-a;
    float L=max(length(v),0.00001);
    float h=dot(p-a,v)/L;
    float t=clamp(h/L,0.0,1.0);
    float y=dot(p-a,float2(-v.y,v.x))/L-4.0*t*(1.0-t)*arch;
    float d=max(abs(y)-0.5*lerp(w0,w1,t),max(-h,h-L));
    return TiInk(d);
}
// Periodic pulse. Compute the footprint from the continuous phase.
float TiComb(float u,float duty)
{
    float w=max(fwidth(u)*TI_EDGE,1.e-6);
    float x=abs(frac(u+0.5)-0.5);
    float a=0.5*clamp(duty,0.0,1.0);
    float q=smoothstep(-a-0.5*w,-a+0.5*w,x)-smoothstep(a-0.5*w,a+0.5*w,x);
    return lerp(q,duty,smoothstep(0.30,0.90,w));
}
float TiHatch(float2 p,float t,float count,float duty)
{
    return TiComb(dot(p,float2(cos(t),sin(t)))*count,duty);
}
float2 TiFold(float2 p,float k,float twist)
{
    float stepAngle=TI_TAU/max(floor(k+0.5),1.0);
    float a=TiAngle(p)+twist*dot(p,p);
    float b=stepAngle*(frac(a/stepAngle+0.5)-0.5);
    return length(p)*float2(cos(b),sin(b));
}
// The speckle is fixed to paper, independent of object transforms.
float3 TiFibre(float3 c,float2 p,float strength)
{
    float dust=TiHash(p*547.0);
    float dry=TiNoise(p*float2(102.0,410.0));
    float f=0.065*(dust-0.5)+0.068*(dry-0.5);
    float fleck=0.25*smoothstep(1.715,1.915,dust+dry);
    float3 ink=lerp(c,TI_PAPER,fleck*strength);
    return clamp(ink+f*strength,float3(0,0,0),float3(1,1,1));
}
float TiLinear1(float v)
{
    return v<0.04045 ? v/12.92 : pow((v+0.055)/1.055,2.4);
}
float3 TiLinear(float3 c)
{
    return float3(TiLinear1(c.x),TiLinear1(c.y),TiLinear1(c.z));
}
// Shared scenery. Return ink masks before settling the colours.
float TiShore(float x,float seed)
{
    float2 q=float2(x,seed);
    return 0.56*TiNoise(q*4.0)+0.27*TiNoise(q*10.0)
          +0.115*TiNoise(q*27.0)+0.055*TiNoise(q*71.0);
}
float3 TiBanks(float3 sky,float2 p,float dawn)
{
    float farY=0.27*TiShore(p.x,1.50)-0.155+0.07*p.x;
    float midY=0.23*TiShore(p.x+1.0,4.25)-0.202-0.09*p.x;
    float nearY=0.24*TiShore(p.x,1.25)-0.280+0.16*abs(p.x);
    float3 a=lerp(TI_MIST,TI_OCHRE,0.42*dawn);
    float3 c=lerp(sky,a,TiInk(p.y-farY));
    float h=TiHatch(p+float2(0,0.18*farY),1.36,102.0,0.20);
    c=lerp(c,lerp(TI_JADE,a,h*0.4),TiInk(p.y-midY));
    float cut=TiComb((p.y-nearY*0.83)*76.0,0.17);
    c=lerp(c,lerp(TI_LAKE,TI_JADE,cut*0.46),TiInk(p.y-nearY));
    return c;
}
float TiBreeze(float2 p,float drift)
{
    float row=floor(p.y*30.0);
    float n=TiHash(float2(row,14));
    float w=0.015+0.22*n*n;
    float x=frac(p.x*0.74+drift*n+0.27*row)-0.5;
    float y=(frac(p.y*30.0)-0.5)/30.0;
    return TiInk(TiBox(float2(x,y),float2(w,0.001+0.002*n))-0.0009);
}
float3 TiSound(float2 p,float hotX,float tide)
{
    float depth=clamp(-p.y*2.9,0.0,1.0);
    float u=p.y*(64.0+p.y*62.0)+0.10*sin(17.0*p.x+2.0*tide);
    float row=floor(u);
    float rnd=TiHash(float2(row,23));
    float wobble=sin(18.0*p.x+44.0*p.y+3.0*rnd+tide)*depth;
    float q=u+0.13*wobble;
    float beam=1.0-smoothstep(0.012,0.179+depth*0.07,
                 abs(p.x-hotX+0.22*(rnd-0.5)*depth));
    float lineK=TiNoise(float2(p.x*6.6+0.3*tide,row));
    float longLine=TiComb(q,0.26+0.19*lineK);
    float dash=TiComb(q+0.3,0.09+0.07*rnd)*step(0.45,lineK);
    float3 c=lerp(TI_LAKE,TI_INK,depth);
    c=lerp(c,TI_JADE,longLine*(0.43+lineK*0.38));
    c=lerp(c,TI_SALT,dash*0.72);
    c=lerp(c,TI_RED,longLine*beam);
    c=lerp(c,TI_OCHRE,beam*(1.0-longLine)*step(0.46,rnd));
    return lerp(c,TI_SALT,dash*beam);
}
float TiGull(float2 p,float arc)
{
    p.x=abs(p.x);
    return TiStroke(p,float2(0,0),float2(0.049,arc),0.009,0.0003,0.008);
}
float3 TiJunk(float3 c,float2 p,float trim,float3 sail)
{
    float t=clamp((p.y-0.058)/0.455,0.0,1.0);
    float top=0.505;
    float left=-0.148+0.062*t+trim*0.036*sin(3.14*t);
    float right=0.199-0.188*t+trim*0.075*sin(3.14*t);
    float a=max(max(left-p.x,p.x-right),max(0.059-p.y+0.04*p.x,p.y-top+0.37*(p.x+0.035)));
    float r=p.y+0.04*p.x+0.35*t*p.x;
    c=lerp(c,sail,TiInk(a));
    float woven=TiHatch(p,0.14+0.11*t,126.0,0.18);
    c=lerp(c,TI_PAPER,TiInk(a)*woven*0.40);
    c=lerp(c,TI_BLACK,TiInk(a)*TiComb(r*17.5,0.072));
    c=lerp(c,TI_BLACK,TiBand(a,0.004));
    float pole=TiCord(p,float2(-0.041,0.001),float2(-0.05,0.55),0.009);
    float boom=TiCord(p,float2(-0.174,0.063),float2(0.216,0.047),0.007);
    float ropes=max(TiCord(p,float2(-0.259,0.014),float2(-0.05,0.545),0.0021),
                    TiCord(p,float2(0.345,0.03),float2(-0.05,0.545),0.0021));
    c=lerp(c,TI_BLACK,max(max(pole,boom),ropes));
    float2 f=p-float2(-0.05,0.533);
    c=lerp(c,TI_RED,TiStroke(f,float2(0,0),float2(-0.15,trim*0.019),0.026,0.005,0.009));
    return c;
}
float3 TiBoat(float3 c,float2 p,float trim,float3 sail)
{
    float y=p.y-0.26*p.x*p.x;
    float body=max(y-0.016,max(-y-0.047,abs(p.x+0.008)-0.343-y*2.6));
    float stern=TiBox(p+float2(0.20,-0.04),float2(0.080,0.035));
    float roof=TiStroke(p,float2(-0.303,0.080),float2(-0.099,0.068),0.019,0.012,-0.012);
    c=TiJunk(c,p,trim,sail);
    c=lerp(c,TI_BLACK,max(max(TiInk(body),TiInk(stern)),roof));
    c=lerp(c,TI_OCHRE,TiInk(stern+0.011)*TiComb(p.x*27.0,0.43));
    c=lerp(c,TI_PAPER,TiInk(body)*TiBand(y+0.010,0.004));
    c=lerp(c,TI_RED,TiInk(body)*TiBand(y+0.018,0.010));
    float rope=TiStroke(p,float2(.196,.02),float2(.41,.088),.011,.003,0.0);
    return lerp(c,TI_BLACK,rope);
}
float3 TiSail(float2 p,float k)
{
    float2 sun=p-float2(0.341,0.158);
    float3 c=lerp(TI_PAPER,TI_SALT,0.35-0.56*p.y);
    c=lerp(c,TI_RED,TiDisk(sun,0.208));
    c=lerp(c,TI_SALT,TiBreeze(p,0.17*k)*0.56);
    c=TiBanks(c,p,1.0);
    c=lerp(c,TiSound(p+float2(0.0,0.148),0.34,1.1),TiInk(p.y+0.148));
    c=TiBoat(c,(p-float2(0.54,-0.165))/0.29,0.0,TI_MIST);
    float birds=max(TiGull(p-float2(0.22,0.31),0.018),
                    TiGull((p-float2(0.08,0.246))/0.68,0.028));
    c=lerp(c,TI_BLACK,birds);
    return TiBoat(c,(p-float2(-0.237,-0.282))/1.216,2.0*k-0.9,TI_RED);
}
float TiStars(float2 p)
{
    float2 id=floor(p);
    float r=TiHash(id);
    float2 q=frac(p)-float2(0.17+0.66*r,0.19+0.62*TiHash(id+36.0));
    float spot=TiDisk(q,0.009+0.017*r);
    float shine=max(TiBand(q.x,0.018)*TiBand(q.y,0.19),TiBand(q.y,0.018)*TiBand(q.x,0.14));
    return max(spot*step(0.7,r),shine*step(0.948,r));
}
float3 TiEclipse(float2 p,float k)
{
    float2 q=p-float2(0.097,0.067);
    float r=length(q);
    float a=TiAngle(q);
    float eclipse=length(q-float2(0.556*k,-0.074*k))-0.281;
    float gold=max(r-0.278,-eclipse);
    float3 c=lerp(TI_BLACK,TI_INK,smoothstep(-0.50,0.06,p.y));
    c=lerp(c,TI_PAPER,TiStars(p*12.0)*0.94);
    float glow=TiInk(r-0.379)*TiInk(0.288-r);
    float nicks=TiComb(88.0*a/TI_TAU,0.19);
    float shortRay=TiInk(r-0.320-0.04*cos(22.0*a));
    c=lerp(c,TI_OCHRE,glow*(0.12+0.54*shortRay)*nicks);
    c=lerp(c,TI_MIST,TiRing(q,0.385,0.0013));
    c=lerp(c,TI_SALT,TiRing(q,0.285,0.002));
    c=lerp(c,TI_BLACK,TiDisk(q,0.278));
    float clouds=TiBreeze(p*1.20,0.311);
    float3 ochre=lerp(TI_OCHRE,TI_SALT,0.62+0.37*p.y);
    c=lerp(c,ochre,TiInk(gold));
    c=lerp(c,TI_RED,TiInk(gold)*TiHatch(p,1.40,86.0,0.21)*0.28);
    c=lerp(c,TI_JADE,clouds*0.51);
    float orbit=-0.35+0.57*p.x*p.x;
    c=lerp(c,TI_RED,TiBand(p.y-orbit,0.0025));
    c=lerp(c,TI_RED,TiDisk(p-float2(-0.57,-0.1648),0.023));
    float y=p.y+0.34;
    float row=y-0.034*sin(11.0*p.x)-0.028*cos(5.0*p.x);
    float rays=TiComb((p.y-0.04*sin(p.x*7.0+p.y*4.0))*46.0,0.12);
    c=lerp(c,lerp(TI_INK,TI_JADE,rays),TiInk(row));
    return c;
}
float TiWavelets(float2 p,float freq,float time)
{
    float r=length(p);
    float carrier=sin(r*freq*TI_TAU+time);
    return carrier*exp(-4.2*r);
}
float3 TiKoi(float3 c,float2 p,float3 red)
{
    float bend=0.034*sin(16.0*p.x);
    float2 q=float2(p.x,p.y-bend);
    float body=length((q-float2(0.015,0))*float2(0.53,1.0))-0.050;
    float tail=TiStroke(float2(q.x,abs(q.y)),float2(-0.046,0.0),
                        float2(-0.158,0.042),0.018,0.002,0.010);
    float fin=TiStroke(float2(q.x,abs(q.y)),float2(0.039,0.028),
                        float2(-0.032,0.085),0.027,0.001,-0.011);
    c=lerp(c,red,max(tail,fin));
    float spot=TiNoise((q+float2(.3,0))*22.0);
    c=lerp(c,lerp(TI_SALT,red,TiInk(0.43-spot)),TiInk(body));
    return lerp(c,TI_BLACK,TiDisk(float2(q.x,abs(q.y))-float2(0.073,0.021),0.006));
}
float3 TiRipple(float2 p,float k)
{
    float2 q=p-float2(-0.16,0.058);
    float f=6.0+16.0*k;
    float v=TiWavelets(q,f,0.0)+0.86*TiWavelets(p-float2(.313,-.17),f,2.4)
            +0.7*TiWavelets(p-float2(.426,.39),f,0.5);
    float3 c=lerp(TI_INK,TI_LAKE,0.44+0.48*sin(4.0*p.y+2.0*p.x));
    float edge=TiBand(v,0.095)*smoothstep(0.03,0.20,exp(-3.33*length(p)));
    c=lerp(c,TI_JADE,edge*0.71);
    float spec=TiInk(0.24-v)*0.8;
    c=TiKoi(c,TiTurn(p-float2(.19,.14+.028*v),-2.40)/1.74,TI_RED);
    c=TiKoi(c,TiTurn(p-float2(-.46,-.21+.023*v),.48)/1.37,TI_OCHRE);
    c=lerp(c,TI_SALT,spec*0.68);
    c=lerp(c,TI_PAPER,TiRing(q,0.038,0.004));
    c=lerp(c,TI_SALT,TiDisk(q,0.018));
    return c;
}
float3 TiScallop(float2 z,float depth)
{
    float wave=0.5+0.5*sin(0.69*z.x+1.31*z.y);
    float2 grid=float2(z.x,z.y*1.78);
    float3 c=TI_INK;
    for(int j=0;j<3;j++)
    {
        float iy=floor(grid.y)+float(1-j);
        float u=grid.x-0.5*iy;
        float ix=floor(u+0.5);
        float2 pos=float2(u-ix,(grid.y-iy)/1.78);
        float r=length(pos);
        float n=TiHash(float2(ix,iy));
        float mask=TiInk(r-0.698);
        float3 face=lerp(TI_INK,TI_LAKE,0.24+0.66*n);
        face=lerp(face,TI_JADE,smoothstep(0.42,1.0,n)*0.63);
        float coral=TiInk(abs(depth+0.075*(n-0.5))-0.074);
        face=lerp(face,lerp(TI_RED,TI_WINE,0.45*wave),coral);
        float border=TiBand(r-0.660,0.026);
        float arcs=TiComb((r-0.04)*8.1,0.132)*TiInk(r-0.61);
        face=lerp(face,TI_SALT,max(border,arcs)*0.93);
        face=lerp(face,TI_OCHRE,TiBand(r-0.205,0.047));
        c=lerp(c,face,mask);
    }
    return c;
}
float3 TiScale(float2 p,float k)
{
    float count=3.0+floor(22.0*k+0.50);
    float crest=p.y+0.144*sin(p.x*3.9)+0.062*sin(p.x*7.1)-0.066*p.x;
    float2 q=TiTurn(p,0.095);
    q.y+=0.037*sin(q.x*4.0);
    return TiScallop(q*count*0.60,crest);
}
float3 TiCoil(float2 p,float k)
{
    float2 q=TiTurn(p+float2(0.062,0.018),-.43);
    float r=max(length(q),0.0004);
    float t=TiAngle(q);
    float pitch=0.36+0.52*k;
    float u=log(r/0.454)/pitch-t/TI_TAU;
    float f=frac(u);
    // A periodic signal avoids taking derivatives across the angular cut.
    float growth=sin(u*3.14159265);
    float wall=abs(growth);
    float ridge=cos(t*28.0+3.5*f)+0.3*sin(f*3.14159265);
    float radial=TiInk(abs(ridge)-0.149);
    float shape=length((q-float2(0.035,0.016))*float2(0.887,1.0))-0.403;
    float3 c=lerp(TI_PAPER,TI_MIST,0.32*TiHatch(p,0.396,76.0,0.14));
    float3 shell=lerp(TI_WINE,TI_RED,0.45+0.5*cos(6.2831853*f));
    float fan=TiComb(8.0*f+0.40*radial,0.205);
    shell=lerp(shell,TI_OCHRE,fan*0.80);
    shell=lerp(shell,TI_BLACK,radial*0.89);
    shell=lerp(shell,TI_SALT,TiInk(wall-0.128));
    shell=lerp(TI_WINE,shell,smoothstep(0.009,0.038,r));
    c=lerp(c,shell,TiInk(shape));
    c=lerp(c,TI_BLACK,TiBand(shape,0.006));
    c=lerp(c,TI_BLACK,TiBand(shape-0.018,0.0016));
    return c;
}
float3 TiPetals(float3 c,float2 p,float n,float len,float turn,float3 ink)
{
    float2 q=TiFold(TiTurn(p,turn),n,0.31);
    float phase=max(0.0,q.x/len);
    float y=abs(q.y);
    float a=sin(clamp(phase,0.0,1.0)*3.14159265);
    float d=max(max(-q.x,q.x-len),y-(0.74*len/n)*a*3.3);
    float fibre=TiComb((q.y+0.068*a*q.y/len)*94.0,0.16);
    float3 body=lerp(ink,TI_SALT,0.61*phase);
    body=lerp(body,TI_WINE,fibre*(1.0-phase)*0.61);
    c=lerp(c,body,TiInk(d));
    c=lerp(c,TI_WINE,TiBand(d,0.0021)*0.86);
    return c;
}
float3 TiLotus(float2 p,float k)
{
    float n=6.0+floor(13.0*k+0.5);
    float2 leaf=p+float2(.508,.179);
    float a=TiAngle(leaf);
    float d=length(leaf)-0.465-0.016*sin(7.0*a)-0.004*sin(23.0*a);
    float2 cut=TiTurn(leaf,-2.11);
    float wedge=abs(cut.y)-0.178*cut.x+0.003*sin(61.0*leaf.y);
    float vein=TiBand(sin(18.0*a+0.44*length(leaf)),0.13);
    float3 c=TI_LAKE;
    float2 b=p-float2(0.796,0.474);
    float ed=length(b)-0.263-0.011*cos(13.0*TiAngle(b));
    float fine=TiBand(sin(14.0*TiAngle(b)+1.33*length(b)),0.21);
    c=lerp(c,lerp(TI_JADE,TI_LAKE,0.39*fine),TiInk(ed));
    c=lerp(c,TI_OCHRE,TiRing(p+float2(.647,.271),.021,.003));
    c=lerp(c,TI_PAPER,TiDisk(p-float2(.573,.426),.014));
    float3 green=lerp(TI_INK,TI_JADE,0.65*vein);
    c=lerp(c,green,TiInk(max(d,-wedge)));
    float drop=TiDisk(leaf-float2(0.048,0.166),0.024);
    c=lerp(c,TI_JADE,drop);
    c=lerp(c,TI_SALT,TiDisk(leaf-float2(0.042,0.174),0.007));
    c=lerp(c,TI_SALT,TiDisk(leaf+float2(0.037,0.031),0.009));
    float2 q=p-float2(0.124,0.028);
    c=TiPetals(c,q,n,0.435,0.0,TI_RED);
    c=TiPetals(c,q,n-2.0,0.313,0.414,TI_PAPER);
    c=TiPetals(c,q,7.0,0.178,-0.33,TI_RED);
    c=lerp(c,TI_OCHRE,TiDisk(q,0.076));
    float2 seeds=TiFold(q,8.0,0.2);
    return lerp(c,TI_WINE,max(TiDisk(seeds-float2(0.044,0),0.009),TiDisk(q,0.012)));
}
float3 TiPlume(float3 c,float2 p,float k,float back)
{
    float2 q=p;
    q.y*=1.0-2.0*back;
    q.x+=0.16*back;
    q.y/=0.77+0.38*k-0.06*back;
    float tip=0.31+0.048*k;
    float wing=0.0,black=0.0,barb=0.0;
    for(int j=0;j<13;j++)
    {
        float t=float(j)/12.0;
        float2 a=float2(-0.10+0.143*t,-0.006+0.012*t);
        float2 b=float2(-0.425+0.420*t,0.062+tip*sqrt(t));
        float bend=-0.065+0.035*t;
        float m=TiStroke(q,a,b,0.058,0.001,bend);
        wing=max(wing,m);
        float w=0.49+0.36*t;
        black=max(black,m*TiInk(w-length(q-a)/max(length(b-a),0.01)));
        barb=max(barb,TiStroke(q,a,b,0.002,0.0003,bend));
    }
    float3 white=lerp(TI_SALT,TI_MIST,0.29*back);
    c=lerp(c,white,wing);
    c=lerp(c,TI_BLACK,black);
    return lerp(c,TI_MIST,barb*0.74);
}
float3 TiHeron(float3 c,float2 q,float k)
{
    c=TiPlume(c,q,k,1.0);
    float legs=max(TiStroke(q,float2(-.13,0),float2(-.665,-.055),.011,.003,.008),
                   TiStroke(q,float2(-.13,0),float2(-.576,-.076),.009,.004,.004));
    c=lerp(c,TI_BLACK,legs);
    float neck=TiStroke(q,float2(.095,.010),float2(.406,.091),.056,.022,-.016);
    float body=length((q-float2(-.053,.003))*float2(.302,1.0))-.059;
    float tail=TiStroke(q,float2(-.107,.004),float2(-.32,.022),.086,.002,-.008);
    c=lerp(c,TI_SALT,max(max(neck,TiInk(body)),tail));
    c=TiPlume(c,q,k,0.0);
    c=lerp(c,TI_SALT,TiDisk(q-float2(.405,.092),.030));
    c=lerp(c,TI_BLACK,TiStroke(q,float2(.226,.031),float2(.427,.087),.015,.024,-.016));
    c=lerp(c,TI_OCHRE,TiStroke(q,float2(.423,.091),float2(.596,.087),.020,.001,.003));
    c=lerp(c,TI_RED,TiInk(length((q-float2(.409,.115))*float2(.59,1.0))-.010));
    c=lerp(c,TI_BLACK,TiDisk(q-float2(.417,.098),.006));
    return c;
}
float3 TiCrane(float2 p,float k)
{
    float2 q=p-float2(.10,.114);
    float3 c=lerp(TI_OCHRE,TI_PAPER,0.52+0.36*p.y);
    c=lerp(c,TI_RED,TiDisk(q,.341));
    c=lerp(c,TI_PAPER,TiBreeze(p,.13)*.66);
    c=TiBanks(c,(p+float2(.0,.328))*1.19,1.0);
    float comb=TiComb(84.0*p.y+1.31*sin(p.x*11.0),.21);
    c=lerp(c,TI_SALT,TiInk(p.y+.318)*comb*.62);
    c=lerp(c,TI_BLACK,TiGull(p-float2(-.5,.295),.026));
    c=lerp(c,TI_BLACK,TiGull((p-float2(-.61,.211))*1.33,.035));
    return TiHeron(c,TiTurn(p-float2(.035,.008),-.016),k);
}
float3 TiLantern(float3 c,float2 q,float angle,float3 ruby)
{
    float halfH=0.210;
    float wave=clamp(q.y/halfH,-1.0,1.0);
    float halfW=0.168*sqrt(max(0.04,1.0-0.54*wave*wave));
    float u=q.x/halfW;
    float d=max(abs(q.y)-halfH,abs(q.x)-halfW);
    float edge=1.0-0.51*abs(u)-0.26*abs(wave);
    float rib=TiComb((asin(clamp(u,-0.999,0.999))/1.44)*7.0,0.15);
    float hoop=TiComb(q.y*65.0+0.26*u*u,0.28);
    float3 flame=lerp(TI_OCHRE,TI_SALT,exp(-6.0*dot(q,q)));
    float3 silk=lerp(ruby*0.72,flame,smoothstep(.37,1.14,edge));
    silk=lerp(silk,ruby*0.55,0.34*rib+0.31*hoop);
    c=lerp(c,TI_OCHRE,0.098*exp(-9.0*dot(q,q)));
    c=lerp(c,TI_BLACK,TiBand(q.x,.007)*TiInk(.22-q.y));
    c=lerp(c,silk,TiInk(d));
    c=lerp(c,TI_WINE,TiBand(d,0.007));
    float2 cap=float2(q.x,abs(q.y)-.214);
    c=lerp(c,TI_BLACK,TiInk(TiBox(cap,float2(.129,.018))-.003));
    c=lerp(c,TI_OCHRE,TiBand(cap.y,.004)*TiInk(abs(q.x)-.108));
    float emblem=TiRing(q,.073,.005);
    float center=TiInk(TiBox(TiTurn(q,.785398),float2(.033,.033)));
    c=lerp(c,ruby,max(emblem,center));
    c=lerp(c,TI_OCHRE,TiDisk(q,.015));
    float2 f=TiTurn(q+float2(0,.236),angle);
    float thread=TiCord(f,float2(0,0),float2(0,-.092),.004);
    c=lerp(c,TI_OCHRE,thread);
    float h=-f.y-.078;
    float fringe=TiInk(max(max(-h,h-.138),abs(f.x)-.014-.106*h));
    c=lerp(c,ruby,fringe);
    c=lerp(c,TI_OCHRE,fringe*TiComb(f.x*124.0/(1.0+max(h,0.0)*6.5),.37));
    return lerp(c,TI_OCHRE,TiDisk(f+float2(0,.070),.017));
}
float3 TiLamp(float2 p,float k)
{
    float theta=(k-0.5)*1.46;
    float3 c=lerp(TI_BLACK,TI_INK,smoothstep(-.44,.23,p.y));
    float2 q=p+float2(0.0,.38);
    float reflection=TiComb(53.0*q.y+.28*sin(27.0*p.x),.206);
    float beams=TiComb(p.x*3.46+0.34*sin(24.0*q.y),.44);
    c=lerp(c,TI_JADE,TiInk(q.y)*reflection*(.325+.56*beams));
    c=TiLantern(c,(p-float2(-.667,.019))/.446,theta*.63,TI_RED);
    c=TiLantern(c,(p-float2(.675,.227))/.569,theta*.91,TI_WINE);
    c=TiLantern(c,(p-float2(-.357,.227))/.818,theta*.83,TI_WINE);
    c=TiLantern(c,(p-float2(.411,-.012))/.789,theta,TI_RED);
    return TiLantern(c,(p-float2(.009,.114))/1.244,theta,TI_RED);
}
float TiCuts(float2 p,float angle,float scale,float seed)
{
    float2 q=TiTurn(p,angle)*scale;
    q.x*=3.6;
    float2 id=floor(q);
    float h=TiHash(id+seed);
    float2 center=float2(0.17+0.65*h,0.33+0.34*TiHash(id+seed*1.7));
    float2 f=frac(q)-center;
    f.x/=3.6;
    float mark=TiInk(TiBox(f,float2(0.005+0.011*h,0.031+0.266*h))-0.006);
    return mark*smoothstep(0.28,0.77,h);
}
float3 TiDocks(float3 c,float2 p,float seed,float3 ink)
{
    float id=floor(p.x);
    float v=TiHash(float2(id,seed));
    float2 q=float2(frac(p.x)-0.5,p.y-0.74*v);
    float y=q.y+0.55*abs(q.x)+.078*cos(6.1*q.x);
    float body=TiInk(y);
    float windowK=TiInk(TiBox(q+float2(0,.44),float2(.33,.119)));
    c=lerp(c,ink,body);
    c=lerp(c,TI_LAKE,TiBand(y,.029));
    return lerp(c,lerp(TI_RED,TI_OCHRE,v),windowK*TiComb(q.x*4.23,.66)*step(.31,v));
}
float3 TiRain(float2 p,float k)
{
    float slope=1.44*(k-0.5);
    float3 c=lerp(TI_JADE,TI_INK,smoothstep(-.34,.56,p.y));
    c=lerp(c,TI_PAPER,TiDisk(p-float2(-.381,.179),.133));
    c=TiBanks(c,p+float2(0,.061),0.0);
    c=lerp(c,TI_SALT,.47*TiCuts(p,slope,15.0,4.0));
    c=TiDocks(c,(p+float2(.764,.166))*7.41,3.0,TI_INK);
    c=TiDocks(c,(p+float2(.291,.226))*4.21,9.0,TI_BLACK);
    float3 mirror=lerp(TI_INK,TI_BLACK,0.45);
    mirror=lerp(mirror,TI_JADE,TiComb(29.0*p.y+0.33*sin(27.0*p.x),.115)*.42);
    float streak=TiComb(4.21*p.x+.765+0.05*cos(137.0*p.y),.396);
    mirror=lerp(mirror,TI_OCHRE,.51*streak*TiComb(49.0*p.y+.3*cos(42.0*p.x),.335));
    c=lerp(c,mirror,TiInk(p.y+.293));
    c=lerp(c,TI_SALT,0.50*TiCuts(p,slope,7.5,23.0));
    return lerp(c,TI_SALT,0.37*TiCuts(p,slope,3.33,62.0));
}
float3 TiBreaker(float3 c,float2 p,float k,float seed,float3 ink)
{
    float swell=sin(4.0*p.x+seed)+0.52*cos(7.65*p.x+seed);
    float f=(.052+.177*k)*swell;
    f+=0.024*(TiNoise(p*float2(28.0,37.0)+seed)-0.5);
    float d=p.y-f;
    float marks=TiComb((p.y-f*.91)*40.1+1.11*sin(3.7*p.x),.159);
    float grain=TiNoise(p*float2(66.1,93.0)+seed);
    float lace=TiInk(abs(d+0.006+0.058*(grain-0.48))-.011);
    float3 water=lerp(ink,TI_PAPER,.31*marks);
    c=lerp(c,water,TiInk(d));
    c=lerp(c,TI_SALT,lace*.94);
    float spray=TiDisk(frac(p*38.0+0.16)-float2(.5,.5),.08+.116*grain);
    return lerp(c,TI_SALT,TiInk(abs(d-0.031)-.032)*spray*step(.46,grain));
}
float3 TiSurf(float2 p,float k)
{
    float3 c=lerp(TI_PAPER,TI_OCHRE,0.261-0.28*p.y);
    c=lerp(c,TI_RED,TiDisk(p-float2(-.219,.153),.267));
    c=lerp(c,TI_SALT,TiBreeze(p,0.04)*0.59);
    c=TiBreaker(c,p-float2(.0,.023),k*.53,3.7,TI_JADE);
    c=TiBreaker(c,p+float2(.0,.047),k*.78,5.7,TI_LAKE);
    c=TiBreaker(c,p+float2(.0,.214),k,7.4,TI_INK);
    c=TiBreaker(c,p+float2(.0,.441),k,13.77,TI_BLACK);
    c=lerp(c,TI_BLACK,TiGull((p-float2(.31,.305))*.68,.016));
    c=lerp(c,TI_BLACK,TiGull((p-float2(.46,.253))*1.1,.018));
    return c;
}
float3 TiBridge(float3 c,float2 p)
{
    float top=length((p+float2(0,.463))*float2(.67,1.0))-.413;
    float arch=TiInk(abs(top+.037)-.039);
    float rail=TiInk(abs(top-.047)-.004);
    rail=max(rail,TiComb(p.x*17.0,.124)*TiInk(abs(top-.014)-.034));
    c=lerp(c,TI_BLACK,max(arch,rail));
    c=lerp(c,TI_RED,TiBand(top+.009,.011));
    return c;
}
float3 TiGate(float2 p,float k)
{
    float r=.151+.313*k;
    float2 q=p-float2(.056,.028);
    float d=length(q)-r;
    float3 wall=lerp(TI_INK,TI_BLACK,.21*TiComb(p.x*16.4,.385));
    float2 grid=abs(frac(p*7.6+float2(.5,.5))-float2(.5,.5));
    float lattice=max(TiBand(grid.x,.048),TiBand(grid.y,.048));
    lattice=max(lattice,TiBand(grid.x+grid.y-.50,.043));
    wall=lerp(wall,TI_JADE,.61*lattice);
    float3 v=lerp(TI_SALT,TI_PAPER,.66);
    v=lerp(v,TI_RED,TiDisk(p-float2(.018,.114),.114));
    v=TiBanks(v,p*1.7,0.7);
    v=lerp(v,TiSound((p+float2(.0,.117))*1.73,.018,.26),TiInk(p.y+.117));
    v=TiBridge(v,q);
    float3 c=lerp(wall,v,TiInk(d));
    c=lerp(c,TI_RED,TiBand(d-.022,.044));
    c=lerp(c,TI_WINE,TiBand(d-.030,.019));
    c=lerp(c,TI_PAPER,TiBand(d-.047,.004));
    c=lerp(c,TI_OCHRE,TiBand(d-.058,.002));
    float ledge=TiInk(TiBox(p+float2(0,.468),float2(1,.032)));
    c=lerp(c,TI_BLACK,ledge);
    return lerp(c,TI_WINE,TiBand(p.y+.446,.008));
}
float TiPerforation(float2 p,float2 b)
{
    float2 q=abs(p)-b;
    float2 scallop=frac(p*20.0)-float2(.5,.5);
    float d=min(length(float2(q.x,scallop.y/20.0)),
                length(float2(scallop.x/20.0,q.y)));
    return TiInk(max(TiBox(p,b),.012-d));
}
float TiPostmark(float2 p)
{
    float2 q=TiTurn(p,-.20);
    float ink=max(TiRing(q,.152,.005),TiRing(q,.135,.002));
    float2 r=TiFold(q,24.0,0.0);
    ink=max(ink,TiInk(TiBox(r-float2(.119,0),float2(.009,.002))));
    float w=q.y+.019*sin(18.0*q.x);
    float staves=TiComb(w*41.0,.118)*TiInk(abs(w)-.067)*TiInk(-q.x-.018);
    return max(ink,staves);
}
float3 TiLetter(float2 p,float k)
{
    float2 q=TiTurn(p-float2(-.062,.006),.067);
    float2 b=float2(.554,.398);
    float distanceK=TiBox(q,b-float2(.053,.053));
    float3 c=lerp(TI_MIST,TI_JADE,.62);
    c=lerp(c,TI_BLACK,.40*TiPerforation(q+float2(-.011,.018),b));
    c=lerp(c,TI_SALT,TiPerforation(q,b));
    c=lerp(c,TI_BLACK,TiBand(distanceK-.017,.003));
    c=lerp(c,TI_RED,TiBand(distanceK-.028,.002));
    float2 pull=float2(.048,-.032)*k;
    float2 s=q+pull-float2(-.113,.06);
    float3 sky=lerp(TI_PAPER,TI_OCHRE,.13);
    float3 sea=lerp(TI_LAKE,TI_INK,.38);
    sea=lerp(sea,TI_SALT,.846*TiComb(q.y*59.0+.21*cos(q.x*28.0),.198));
    float wave=q.y-.081*sin(q.x*7.4)+.173;
    float3 v=lerp(sky,TI_JADE,TiInk(q.y+.142-.167*TiShore(q.x,2.5)));
    v=lerp(v,sea,TiInk(wave));
    float sun=TiDisk(s,.233);
    float ring=TiRing(q-float2(-.113,.06),.235,.004);
    float hatch=TiHatch(q,.644,75.0,.28);
    v=lerp(v,TI_RED,sun*TiInk(-wave)*(.945-.22*hatch));
    v=lerp(v,TI_BLACK,ring);
    v=lerp(v,TI_INK,TiGull((q-float2(.219,.156))*.43,.026));
    v=lerp(v,TI_INK,TiGull((q-float2(.318,.228))*.72,.023));
    float wear=smoothstep(.63,.85,TiNoise(p*230.0));
    c=lerp(c,v,TiInk(distanceK)*(1.0-.42*wear));
    float stamp=TiPostmark(p-float2(.363,-.157));
    return lerp(c,TI_BLACK,stamp*(.85-.57*wear));
}
float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float k = clamp(control,0.0,1.0);
    float3 c = TI_PAPER;
    if (plate < 1.5) c = TiSail(p,k);
    else if (plate < 2.5) c = TiEclipse(p,k);
    else if (plate < 3.5) c = TiRipple(p,k);
    else if (plate < 4.5) c = TiScale(p,k);
    else if (plate < 5.5) c = TiCoil(p,k);
    else if (plate < 6.5) c = TiLotus(p,k);
    else if (plate < 7.5) c = TiCrane(p,k);
    else if (plate < 8.5) c = TiLamp(p,k);
    else if (plate < 9.5) c = TiRain(p,k);
    else if (plate < 10.5) c = TiSurf(p,k);
    else if (plate < 11.5) c = TiGate(p,k);
    else if (plate < 12.5) c = TiLetter(p,k);
    return TiFibre(c,p,clamp(grain,0.0,1.0));
}
#endif
