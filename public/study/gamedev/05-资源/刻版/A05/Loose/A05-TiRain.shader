Shader "HarborBook/A05-TiRain"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.66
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

float TiBand(float d, float width)
{
    float w = max(0.55*fwidth(d)*TI_EDGE,0.000001);
    float a = 0.5*max(0.0,width);
    return smoothstep(-a-w,-a+w,d)-smoothstep(a-w,a+w,d);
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiRain(p,clamp(control,0.0,1.0));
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
