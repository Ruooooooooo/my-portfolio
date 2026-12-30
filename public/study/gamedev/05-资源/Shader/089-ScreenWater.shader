Shader "HarborBook/089-ScreenWater"
{
    Properties
    {
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Waves ("0 Sine 1 Gerstner 2 Five", Range(0,2)) = 2
        _Gain ("Height multiplier", Range(0,3)) = 0.3
        _Depth ("Depth metres", Range(.2,16)) = 3
        _Chop ("Horizontal factor", Range(0,2.4)) = 0.74
        _Seconds ("Time", Range(0,60)) = 0
        _Clock ("Animate", Range(0,1)) = 0
        _Ior ("Index of water", Range(1.01,1.55)) = 1.333
        _Limit ("Max thickness m", Range(.1,60)) = 8
        _Ext ("Extinction multiplier", Range(0,3)) = 1
        _Offset ("Bend estimate", Range(0,1)) = 0.65
        _Inspect ("0 Shade 1 Reject 2 Path 3 Gap", Range(0,3)) = 0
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

            CBUFFER_START(UnityPerMaterial)
                float _Bench;
                float _Waves;
                float _Gain;
                float _Depth;
                float _Chop;
                float _Seconds;
                float _Clock;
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

            void AddTrain(float2 uv,float2 index,float amp,float t,float q,
                          inout float3 d,inout float3 dx,inout float3 dz)
            {
                float2 axis=normalize(index);
                float k=6.2831853*length(index)/24.;
                float omega=sqrt(9.81*k*tanh(k*_Depth));
                float theta=6.2831853*dot(index,uv)-omega*t;
                float c=cos(theta),s=sin(theta),A=amp*_Gain;
                d+=A*float3(q*axis.x*c,s,q*axis.y*c);
                float3 dp=A*k*float3(-q*axis.x*s,c,-q*axis.y*s);
                dx+=dp*axis.x;dz+=dp*axis.y;
            }
            void Surface(float2 uv,inout float3 p,inout float3 n)
            {
                float3 dx=float3(1,0,0),dz=float3(0,0,1),d=0;
                float q=_Waves<.5?0.:_Chop;
                float t=lerp(_Seconds,_Time.y,_Clock);
                AddTrain(uv,float2(2,1),.355,t,q,d,dx,dz);
                if(_Waves>1.5)
                {
                    AddTrain(uv,float2(1,-3),.169,t,q,d,dx,dz);
                    AddTrain(uv,float2(4,3),.113,t,q,d,dx,dz);
                    AddTrain(uv,float2(-6,4),.058,t,q,d,dx,dz);
                    AddTrain(uv,float2(3,9),.036,t,q,d,dx,dz);
                }
                p+=d;
                n=normalize(cross(dz,dx));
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
                Surface(uv,p,n);
                o.p=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                float3 eye=GetCameraPositionWS();
                o.pos=TransformWorldToHClip(o.p);
                if(_Bench>.5)
                {
                    int k=(int)round(_Bench);
                    eye=k==1?float3(1.3,5.72,-5.2):(k==2?float3(0.11,1.19,-7.04):float3(0.61,8.31,-1.01));
                    float3 aim=k==1?float3(0,0,0.5):(k==2?float3(0,0,1.03):float3(0,0,0));
                    o.pos=BayBench(o.p,eye,aim,k==1?2.06:(k==2?2.48:2.42));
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
                if(_Inspect>.5 && _Inspect<1.5)color=ok?float3(.07,.67,.24):float3(.83,.073,.017);
                if(_Inspect>1.5 && _Inspect<2.5)color=saturate(d/_Limit).xxx;
                if(_Inspect>2.5)color=has?saturate(gap/.5).xxx:float3(.13,.24,.71);
                return float4(color,1);
            }
            ENDHLSL
        }
    }
}
