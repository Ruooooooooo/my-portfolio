Shader "HarborBook/A05-TiRipple"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.50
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiRipple(p,clamp(control,0.0,1.0));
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
