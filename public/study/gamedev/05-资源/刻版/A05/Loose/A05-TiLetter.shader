Shader "HarborBook/A05-TiLetter"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.28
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

float TiShore(float x,float seed)
{
    float2 q=float2(x,seed);
    return 0.56*TiNoise(q*4.0)+0.27*TiNoise(q*10.0)
          +0.115*TiNoise(q*27.0)+0.055*TiNoise(q*71.0);
}

float TiGull(float2 p,float arc)
{
    p.x=abs(p.x);
    return TiStroke(p,float2(0,0),float2(0.049,arc),0.009,0.0003,0.008);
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
    float3 c = TiLetter(p,clamp(control,0.0,1.0));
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
