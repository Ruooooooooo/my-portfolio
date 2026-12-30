Shader "HarborBook/087-CanopyDepth"
{
    Properties
    {
        _Trail ("Pressure R", 2D) = "black" {}
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Clip ("Leaf threshold", Range(0,1)) = 0.47
        _Curve ("Canopy normals", Range(0,1)) = 0.81
        _Thin ("Back light", Range(0,1)) = 0.84
        _Bake ("Use class shadow map", Range(0,1)) = 0
        _Inspect ("0 Shade 1 Side 2 N 3 Back 4 Alpha 5 No cut 6 Back dark", Range(0,6)) = 0
        _Real ("Engine main light", Range(0,1)) = 0
        _Seconds ("Time seconds", Range(0,30)) = 0
        _Wind ("Wind gain", Range(0,1.45)) = 0.78
        _Bend ("Contact gain", Range(0,1)) = 1
        _Loose ("Bad root demo", Range(0,1)) = 0
        _Field ("1 Print pressure 2 Motion weight", Range(0,2)) = 0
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

            CBUFFER_START(UnityPerMaterial)
                float _Bench;
                float _Clip;
                float _Curve;
                float _Thin;
                float _Bake;
                float _Inspect;
                float _Real;
                float _Seconds;
                float _Wind;
                float _Bend;
                float _Loose;
                float _Field;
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
            float3 LeafLamp(){return normalize(float3(-.67,.75,.48));}
            float3 ShadowFrame(float3 p)
            {
                float3 l=LeafLamp();
                float3 x=normalize(cross(float3(0,1,0),-l));
                float3 y=cross(-l,x);
                p-=float3(0,1.33,0);
                return float3(dot(p,x)*.194,dot(p,y)*.194,.5-.069*dot(p,l));
            }
            float PlantA(float2 uv,float id)
            {
                if(id<.4)return 1.;
                float q=uv.y,t=uv.x-.5;
                float share=saturate(q*(1.-q)*4.);
                float radius=.39*pow(share,.69)*(.88+.074*sin(39.*q));
                float shaft=.048*(1.-smoothstep(.21,.49,q));
                float leaf=radius*smoothstep(.09,.32,q)-abs(t-.086*sin(q*3.6));
                float stem=shaft-abs(t-.086*sin(q*3.6));
                float edge=max(leaf,stem);
                if(id<.7)
                {
                    float width=.171*pow(saturate(1.-q),1.17);
                    edge=max(width-abs(t-.12*q),
                        max(.097*(1.-q)-abs(t+.091+.29*q),.081*(1.-q)-abs(t-.125-.274*q)));
                }
                return saturate(edge*16.+.5);
            }

            TEXTURE2D(_Trail); SAMPLER(sampler_Trail);
            float BendMask(float3 w)
            {
                float2 q=.1*w.xz+.5;
                float inside=step(0.,min(q.x,q.y))*step(max(q.x,q.y),1.);
                return inside*SAMPLE_TEXTURE2D_LOD(_Trail,sampler_Trail,q,0).r;
            }
            void Shake(inout float3 p,float2 uv,float4 data)
            {
                float id=data.w;
                if(id<.1)return;
                bool grass=id>.4 && id<.7;
                float3 root=data.xyz;
                float3 w=TransformObjectToWorld(grass?root:p);
                float3 hub=TransformObjectToWorld(root);
                float2 dir=float2(.96,.28);
                float phase=dot(w.xz,dir)*1.22-2.13*_Seconds;
                float wind=_Wind*(.67*sin(phase)+.33*sin(1.9*phase+.81));
                float weight=lerp(uv.y*uv.y,1.,_Loose);
                float2 bend=0.;
                if(grass)
                {
                    float pressure=BendMask(hub)*_Bend;
                    float lateral=sin(hub.x*17.11+hub.z*14.12+_Seconds*6.43);
                    bend=dir*(wind*.176+.035*lateral*_Wind)*weight;
                    float h=p.y-root.y;
                    p.y-=max(0.,h)*.81*pressure*uv.y;
                    bend+=float2(.251,.093)*weight*pressure;
                }
                else
                {
                    float trunk=saturate(p.y/3.5);
                    bend=dir*wind*.37*trunk*trunk;
                    if(id>.7)
                    {
                        float branch=.079*sin(dot(hub.xz,float2(2.8,-3.7))-3.84*_Seconds);
                        float flutter=.042*sin(11.*_Seconds+hub.y*3.77+uv.x*.67);
                        bend+=_Wind*dir*(branch+flutter*weight);
                    }
                }
                p+=TransformWorldToObjectDir(float3(bend.x,0,bend.y),false);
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
                Shake(p,uv,data);
                o.p=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                float3 eye=GetCameraPositionWS();
                o.pos=TransformWorldToHClip(o.p);
                if(_Bench>.5)
                {
                    int k=(int)round(_Bench);
                    eye=k==1?float3(4.61,2.22,-5.88):(k==2?float3(1.08,2.18,-2.64):float3(0.32,0.65,-2.6));
                    float3 aim=k==1?float3(0,1.69,0.3):(k==2?float3(0,2.16,0.4):float3(0.1,0.39,0));
                    o.pos=BayBench(o.p,eye,aim,k==1?1.61:(k==2?2.4:1.83));
                }
                o.pos=float4(ShadowFrame(o.p),1);o.view=eye-o.p;
                return o;
            }

            float4 Frag(V i):SV_Target
            {
                if(_Inspect<4.5)clip(PlantA(i.uv,i.data.w)-_Clip);
                float d=saturate(ShadowFrame(i.p).z);
                float y=frac(d*255.);
                return float4(d-y/255.,y,0,1);
            }
            ENDHLSL
        }
    }
}
