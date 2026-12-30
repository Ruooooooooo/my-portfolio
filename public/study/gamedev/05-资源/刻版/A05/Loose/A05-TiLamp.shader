Shader "HarborBook/A05-TiLamp"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.37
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiLamp(p,clamp(control,0.0,1.0));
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
