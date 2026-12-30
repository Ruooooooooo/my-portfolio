Shader "HarborBook/A05-TiCrane"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.72
        _Aspect ("Print width / height", Float) = 1.6666667
        _AA ("Edge filter", Range(0,1)) = 1
        _Grain ("Paper fibre", Range(0,1)) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                
                float _Knob;
                float _Aspect;
                float _AA;
                float _Grain;
            CBUFFER_END
            #define TI_EDGE _AA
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

float TiDisk(float2 p, float r){return TiInk(length(p)-r);}

float2 TiTurn(float2 p, float t)
{
    float2 v = float2(cos(t),sin(t));
    return float2(dot(p,float2(v.x,-v.y)),dot(p,v.yx));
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

float TiGull(float2 p,float arc)
{
    p.x=abs(p.x);
    return TiStroke(p,float2(0,0),float2(0.049,arc),0.009,0.0003,0.008);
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiCrane(p,clamp(control,0.0,1.0));
    return TiFibre(c,p,clamp(grain,0.0,1.0));
}
#endif


            struct VaryingTi { float4 clipPos:SV_POSITION; float2 uv:TEXCOORD0; };
            VaryingTi Vert(float3 pos:POSITION, float2 uv:TEXCOORD0)
            {
                VaryingTi v;
                v.clipPos = TransformObjectToHClip(pos);
                v.uv = uv;
                return v;
            }
            float4 Frag(VaryingTi v):SV_Target
            {
                float3 c = TiPlate(v.uv,_Aspect,1.0,_Knob,_Grain);
            #if !defined(UNITY_COLORSPACE_GAMMA)
                c = TiLinear(c);
            #endif
                return float4(c,1.0);
            }
            ENDHLSL
        }
    }
}
