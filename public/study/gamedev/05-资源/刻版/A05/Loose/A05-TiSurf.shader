Shader "HarborBook/A05-TiSurf"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.64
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

float TiGull(float2 p,float arc)
{
    p.x=abs(p.x);
    return TiStroke(p,float2(0,0),float2(0.049,arc),0.009,0.0003,0.008);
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiSurf(p,clamp(control,0.0,1.0));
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
