Shader "HarborBook/090-Wake"
{
    Properties
    {
        _State ("Live or snapshot", 2D) = "black" {}
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Packed ("Packed classroom data", Range(0,1)) = 1
        _UseField ("Field enabled", Range(0,1)) = 0
        _HeightScale ("Display height scale", Range(0,6)) = 1
        _NormalScale ("Slope gain", Range(0,6)) = 1.75
        _Foam ("Foam gain", Range(0,2)) = 1
        _Width ("Contact width m", Range(.01,1.2)) = 0.28
        _Inspect ("0 Color 1 Waves 2 Traces 3 Contact 4 Normal", Range(0,4)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            TEXTURE2D(_State); SAMPLER(sampler_State);
            CBUFFER_START(UnityPerMaterial)
                float _Bench;
                float _Packed;
                float _UseField;
                float _HeightScale;
                float _NormalScale;
                float _Foam;
                float _Width;
                float _Inspect;
            CBUFFER_END


            struct V
            {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                float3 p:TEXCOORD1;
                float3 n:TEXCOORD2;
                float3 view:TEXCOORD3;
                float4 data:TEXCOORD4;
                
            };
            float Height90(float2 uv)
            {
                float h=SAMPLE_TEXTURE2D_LOD(_State,sampler_State,uv,0).r;
                return lerp(h,(h*255.-128.)/800.,_Packed)*_UseField;
            }
            void ApplyRipples(float2 uv,inout float3 p,inout float3 n)
            {
                const float s=1./128.;
                float x=Height90(uv+float2(s,0))-Height90(uv-float2(s,0));
                float z=Height90(uv+float2(0,s))-Height90(uv-float2(0,s));
                p.y+=_HeightScale*Height90(uv);
                n=normalize(float3(-x*_NormalScale,48./128.,-z*_NormalScale));
            }
            float4 BayBench(float3 p,float3 eye,float3 aim,float lens)
            {
                float3 f=normalize(aim-eye);
                float3 r=normalize(cross(float3(0,1,0),f));
                float3 up=cross(f,r);
                float3 d=p-eye;float z=dot(d,f);
                return float4(lens*float2(dot(d,r),dot(d,up)),z-.08,z);
            }
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0,float3 n:NORMAL,float4 data:COLOR)
            {
                V o;
                o.uv=uv;o.data=data;
                ApplyRipples(uv,p,n);
                o.p=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                float3 eye=GetCameraPositionWS();
                o.pos=TransformWorldToHClip(o.p);
                if(_Bench>.5)
                {
                    int k=(int)round(_Bench);
                    eye=k==1?float3(-0.13,13.25,-5.17):(k==2?float3(1.69,4.67,-6.63):float3(-1.82,3.56,-4.17));
                    float3 aim=k==1?float3(0,0,0):(k==2?float3(0,0,0):float3(3.58,0,0));
                    o.pos=BayBench(o.p,eye,aim,k==1?1.61:(k==2?1.41:2.12));
                }
                o.view=eye-o.p;
                return o;
            }

            float HashBay(float2 p)
            {
                float3 h=frac(float3(p.xyx)*float3(.1031,.11369,.13787));
                h+=dot(h,h.yzx+19.19);
                return frac((h.x+h.y)*h.z);
            }
            float NoiseBay(float2 p)
            {
                float2 g=floor(p),t=frac(p);t=t*t*(3-2*t);
                return lerp(lerp(HashBay(g),HashBay(g+float2(1,0)),t.x),lerp(HashBay(g+float2(0,1)),HashBay(g+1),t.x),t.y);
            }
            float FbmBay(float2 p)
            {
                return .56*NoiseBay(p)+.28*NoiseBay(2.08*p+3.9)+.16*NoiseBay(4.32*p-8.7);
            }

            float3 SeaSun(){return normalize(float3(.176,.31,1.));}
            float3 SeaSky(float3 v)
            {
                float3 sky=lerp(float3(1.,.716,.451),float3(.15,.417,.673),smoothstep(-.033,.46,v.y));
                float d=saturate(dot(SeaSun(),v));
                return sky+float3(.87,.473,.153)*(pow(d,32.)*.84+pow(d,540.)*3.76);
            }
            float3 SeaTone(float3 c){return saturate(c*(1.24+.67*c)/(1.+.76*c+.694*c*c));}

            float FApprox(float nv,float ior)
            {
                float r=(ior-1.)/(ior+1.);
                return r*r+(1.-r*r)*pow(1.-saturate(nv),5.);
            }
            float FDielectric(float nv,float ior)
            {
                float a=saturate(nv);
                float b=sqrt(max(0.,1.-(1.-a*a)/(ior*ior)));
                float s=(a-ior*b)/max(1.e-5,a+ior*b);
                float q=(ior*a-b)/max(1.e-5,ior*a+b);
                return .5*(s*s+q*q);
            }
            float3 TransSea(float d,float mult)
            {
                return exp(-float3(.63,.221,.096)*max(d,0.)*mult);
            }
            float3 SeaLight(float3 source,float3 through)
            {
                float3 haze=float3(.021,.257,.301);
                return source*through+haze*(1.-through);
            }
            float4 Frag(V i):SV_Target
            {
                float3 n=normalize(i.n),v=normalize(i.view);
                float2 p=i.p.xz;
                float bank=6.8-p.x+.684*sin(p.y*1.38)+.45*(FbmBay(p)-.5);
                float nearPile=length(p-float2(-4.6,2.08))-.43;
                float h=min(bank*.365,nearPile*1.4)+i.p.y;
                float trace=SAMPLE_TEXTURE2D(_State,sampler_State,i.uv).b*_UseField;
                float grain=FbmBay(p*4.117);
                float shore=(1.-smoothstep(0.,_Width,h))*(.43+.55*grain);
                float f=FApprox(dot(n,v),1.333);
                float3 r=SeaSky(reflect(-v,n));
                float3 bottom=lerp(float3(.44,.348,.186),float3(.821,.647,.347),FbmBay(p*2.7));
                float3 lit=SeaLight(bottom,TransSea(max(h,0.)*1.518,1.6));
                float3 col=lerp(lit,r,f);
                col+=.153*(n.x+n.z);
                float wave=saturate(.5+i.p.y*4.);
                float ff=saturate((max(trace,shore)+.26*(grain-.5))*_Foam);
                ff*=smoothstep(.012,.22,max(trace,shore));
                col=lerp(col,float3(1.,1.,.91),ff);
                if(h<0)col=nearPile<0?float3(.123,.061,.042):bottom;
                col=SeaTone(max(col,0));
                int k=(int)round(_Inspect);
                if(k==1)col=lerp(float3(.018,.089,.142),float3(.99,.447,.075),saturate(.5+i.p.y*8.5));
                if(k==2)col=trace.xxx;
                if(k==3)col=h<0.?0.:shore.xxx;
                if(k==4)col=n*.5+.5;
                return float4(col,1);
            }
            ENDHLSL
        }
    }
}
