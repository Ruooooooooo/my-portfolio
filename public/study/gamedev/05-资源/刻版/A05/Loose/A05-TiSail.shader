Shader "HarborBook/A05-TiSail"
{
    Properties
    {

        _Knob ("Control", Range(0,1)) = 0.84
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

float3 TiPlate(float2 uv,float aspect,float plate,float control,float grain)
{
    float2 p = (uv-float2(0.5,0.5))*float2(max(aspect,0.01),1.0);
    float3 c = TiSail(p,clamp(control,0.0,1.0));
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
