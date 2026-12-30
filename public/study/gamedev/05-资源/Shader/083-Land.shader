Shader "HarborBook/083-Land"
{
    Properties
    {
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Mode ("0 Color 1 H 2 Up 3 Splat 4 Data 5 Road 6 Plain", Range(0,6)) = 0
        _Cliff ("Up cosine", Range(0,1)) = 0.71
        _Beach ("Shore height metres", Range(0,10)) = 1.68
        _Track ("Keep path", Range(0,1)) = 1
        _Far ("Reduce fine contrast", Range(0,1)) = 1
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
                float _Mode;
                float _Cliff;
                float _Beach;
                float _Track;
                float _Far;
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
                
                o.p=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                float3 eye=GetCameraPositionWS();
                o.pos=TransformWorldToHClip(o.p);
                if(_Bench>.5)
                {
                    int k=(int)round(_Bench);
                    eye=k==1?float3(17,26,-39):(k==2?float3(4,8,-14):float3(21,2.35,-17));
                    float3 aim=k==1?float3(-3,4,5):(k==2?float3(2,2,4):float3(8,5,12));
                    o.pos=BayBench(o.p,eye,aim,k==1?1.5:(k==2?1.9:1.92));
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
            float4 Weights(V i,float3 n)
            {
                float h=i.p.y;
                float rock=1-smoothstep(_Cliff-.09,_Cliff+.09,n.y);
                float beach=1-smoothstep(_Beach-.8,_Beach+.8,h);
                float trail=i.data.r*(1.-rock)*_Track;
                float4 m=float4(beach,(1.-beach)*(1.-rock),rock,trail);
                m.x*=1.-rock;
                m.xyz*=1.-trail;
                return max(m,0)/max(dot(max(m,0),1.),1e-5);
            }
            float3 Land(V i,float3 n,float4 w)
            {
                float3 p=i.p;
                float2 uv=p.xz+float2(.71,.38)*p.y;
                float mass=FbmBay(.21*uv+2);
                float detail=FbmBay(2.7*uv);
                float grit=NoiseBay(uv*13.4);
                float fade=1-smoothstep(12.,49.,length(i.view))*_Far;
                float3 sand=lerp(float3(.54,.326,.192),float3(.96,.802,.542),mass)*(1.-.31*i.data.g);
                float3 grass=lerp(float3(.048,.172,.099),float3(.552,.597,.087),saturate(1.34*mass-.15));
                float strata=.5+.5*sin(p.y*5.4+mass*7+detail*.8);
                float3 rock=lerp(float3(.127,.081,.11),float3(.526,.382,.263),saturate(.56*mass+.24*strata+.19*detail));
                float3 track=lerp(float3(.316,.172,.089),float3(.78,.585,.32),mass);
                float3 c=sand*w.x+grass*w.y+rock*w.z+track*w.w;
                c*=1.+fade*((grit-.5)*.49+(detail-.5)*.63);
                float3 l=normalize(float3(-.61,.69,-.44));
                float nl=saturate(dot(n,l));
                float3 sun=float3(.95,.786,.57)*smoothstep(.0,.66,nl);
                float3 sky=float3(.234,.293,.378)*(.64+.36*n.y);
                c*=sun+sky;
                if(p.y<0)c=lerp(float3(.05,.438,.413),float3(.025,.139,.24),smoothstep(0.,3.,-p.y));
                return lerp(c,float3(.535,.708,.817),1.-exp(-.000074*dot(i.view,i.view)));
            }
            float4 Frag(V i):SV_Target
            {
                float3 n=normalize(i.n);
                float4 w=Weights(i,n);
                int k=(int)round(_Mode);
                if(k==1)return float4(saturate((i.p.y+4.)/22.).xxx,1);
                if(k==2)return float4(n.yyy,1);
                if(k==3)return float4(w.xyz,1);
                if(k==4)return float4(i.data.xyz,1);
                if(k==5)return float4(w.www,1);
                if(k==6)return float4(Land(i,n,float4(0,1,0,0)),1);
                return float4(Land(i,n,w),1);
            }
            ENDHLSL
        }
    }
}
