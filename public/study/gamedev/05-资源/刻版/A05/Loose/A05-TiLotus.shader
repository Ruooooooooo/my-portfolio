Shader "HarborBook/A05-TiLotus"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.41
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

float TiComb(float u,float duty)
{
    float w=max(fwidth(u)*TI_EDGE,1.e-6);
    float x=abs(frac(u+0.5)-0.5);
    float a=0.5*clamp(duty,0.0,1.0);
    float q=smoothstep(-a-0.5*w,-a+0.5*w,x)-smoothstep(a-0.5*w,a+0.5*w,x);
    return lerp(q,duty,smoothstep(0.30,0.90,w));
}

float2 TiFold(float2 p,float k,float twist)
{
    float stepAngle=TI_TAU/max(floor(k+0.5),1.0);
    float a=TiAngle(p)+twist*dot(p,p);
    float b=stepAngle*(frac(a/stepAngle+0.5)-0.5);
    return length(p)*float2(cos(b),sin(b));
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiLotus(p,clamp(control,0.0,1.0));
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
