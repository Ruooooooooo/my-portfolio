Shader "HarborBook/090-Contact"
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
        _Ior ("Index of water", Range(1.01,1.55)) = 1.333
        _Limit ("Max thickness m", Range(.1,60)) = 8
        _Ext ("Extinction multiplier", Range(0,3)) = 1
        _Offset ("Bend estimate", Range(0,1)) = 0.65
        _Inspect ("0 Shade 1 Reject 2 Path 3 Gap 4 Foam mask", Range(0,4)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent-10" }
        Pass
        {
            Cull Back
            ZWrite Off
            ZTest LEqual
            Blend One Zero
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
                float _Ior;
                float _Limit;
                float _Ext;
                float _Offset;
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

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl"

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

            float3 SeaSun(){return normalize(float3(.176,.31,1.));}
            float3 SeaSky(float3 v)
            {
                float3 sky=lerp(float3(1.,.716,.451),float3(.15,.417,.673),smoothstep(-.033,.46,v.y));
                float d=saturate(dot(SeaSun(),v));
                return sky+float3(.87,.473,.153)*(pow(d,32.)*.84+pow(d,540.)*3.76);
            }
            float3 SeaTone(float3 c){return saturate(c*(1.24+.67*c)/(1.+.76*c+.694*c*c));}
            bool OpaquePoint(float2 uv,out float3 world)
            {
                float d=SampleSceneDepth(uv);
                #if UNITY_REVERSED_Z
                    bool hit=d>1.e-6;
                #else
                    bool hit=d<.999999;
                    d=lerp(UNITY_NEAR_CLIP_VALUE,1.,d);
                #endif
                world=ComputeWorldSpacePosition(uv,d,UNITY_MATRIX_I_VP);
                return hit;
            }
            float4 Frag(V i):SV_Target
            {
                float2 uv=GetNormalizedScreenSpaceUV(i.pos);
                float3 n=normalize(i.n),v=normalize(i.view);
                float3 bg;
                bool has=OpaquePoint(uv,bg);
                float baseDepth=-TransformWorldToView(i.p).z;
                float gap=-TransformWorldToView(bg).z-baseDepth;
                float straight=has?length(bg-i.p):_Limit;
                float3 dir=refract(-v,n,1./_Ior);
                float travel=has?clamp((i.p.y-bg.y)/max(.05,-dir.y),0.,_Limit):_Limit;
                float4 screen=ComputeScreenPos(TransformWorldToHClip(i.p+dir*travel));
                float2 test=screen.xy/max(.0001,screen.w);
                float2 trial=lerp(uv,test,_Offset*smoothstep(0.,.12,max(0.,gap)));
                float3 hit;
                bool found=OpaquePoint(saturate(trial),hit);
                bool inside=all(trial>.002)&&all(trial<.998);
                bool ok=has && found && inside && screen.w>.0001 && gap>0. &&
                    -TransformWorldToView(hit).z>baseDepth+.01 && hit.y<i.p.y+.02;
                float2 result=ok?trial:uv;
                float d=ok?length(hit-i.p):straight;
                float3 T=TransSea(min(d,_Limit),_Ext);
                float3 below=SeaLight(SampleSceneColor(result).rgb,T);
                float F=FApprox(saturate(dot(n,v)),_Ior);
                float3 color=lerp(below,SeaSky(reflect(-v,n)),F);
                float trace=SAMPLE_TEXTURE2D(_State,sampler_State,i.uv).b*_UseField;
                float width=has?max(0.,gap):_Limit;
                float shore=has&&gap>=0.?1.-smoothstep(.0,_Width,width):0.;
                float rough=.6+.4*sin(7.*i.p.x+cos(i.p.z*16.))*sin(19.*i.p.z);
                color=lerp(color,float3(.923,.952,.961),saturate(max(shore,trace)*rough*_Foam));
                if(_Inspect>.5 && _Inspect<1.5)color=ok?float3(.07,.67,.24):float3(.83,.073,.017);
                if(_Inspect>1.5 && _Inspect<2.5)color=saturate(d/_Limit).xxx;
                if(_Inspect>2.5)color=has?saturate(gap/.5).xxx:float3(.13,.24,.71);
                if(_Inspect>3.5)color=float3(shore,trace,0);
                return float4(color,1);
            }
            ENDHLSL
        }
    }
}
