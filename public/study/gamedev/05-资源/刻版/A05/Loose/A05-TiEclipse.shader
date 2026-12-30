Shader "HarborBook/A05-TiEclipse"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.54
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

float TiRing(float2 p, float r, float w){return TiBand(length(p)-r,w);}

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

float TiBreeze(float2 p,float drift)
{
    float row=floor(p.y*30.0);
    float n=TiHash(float2(row,14));
    float w=0.015+0.22*n*n;
    float x=frac(p.x*0.74+drift*n+0.27*row)-0.5;
    float y=(frac(p.y*30.0)-0.5)/30.0;
    return TiInk(TiBox(float2(x,y),float2(w,0.001+0.002*n))-0.0009);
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiEclipse(p,clamp(control,0.0,1.0));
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
