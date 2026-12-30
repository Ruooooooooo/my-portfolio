Shader "HarborBook/094-Depth"
{
    Properties
    {
        _Scale ("Near scale", Float) = 2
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
                float _Scale;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 RayToSky(float2 uv,float tilt)
            {
                float k=radians(tilt),a=cos(k),b=sin(k);
                float2 xy=(uv-.5)*1.97;
                return normalize(float3(xy.x,b+xy.y*a,a-xy.y*b));
            }
            void Crate(float3 ro,float3 rd,float3 ctr,float3 halfSize,float material,
                       inout float dist,inout float3 n,inout float id)
            {
                float3 lo=(ctr-halfSize-ro)/rd;
                float3 hi=(ctr+halfSize-ro)/rd;
                float3 a=min(lo,hi),b=max(lo,hi);
                float t=max(a.x,max(a.y,a.z));
                if(t>0 && t<dist && t<min(b.x,min(b.y,b.z)))
                {
                    dist=t;
                    id=material;
                    float3 u=abs((ro+rd*t-ctr)/halfSize);
                    n=u.y>max(u.x,u.z)?float3(0,-sign(rd.y),0):
                      (u.x>u.z?float3(-sign(rd.x),0,0):float3(0,0,-sign(rd.z)));
                }
            }
            float DockScene(float3 ro,float3 rd,out float3 n,out float id)
            {
                float t=rd.y<-.0001?-ro.y/rd.y:999.;
                if(ro.z+rd.z*t>1.67||t<0.)t=999.;
                rd=sign(rd+1.e-12)*max(abs(rd),1.e-7);
                n=float3(0,1,0);
                id=0;
                Crate(ro,rd,float3(-1.76,.535,-.83),float3(.535,.535,.535),1,t,n,id);
                Crate(ro,rd,float3(-.76,.419,-.84),float3(.42,.419,.43),2,t,n,id);
                Crate(ro,rd,float3(-1.55,1.43,-.77),float3(.351,.36,.33),2,t,n,id);
                Crate(ro,rd,float3(.54,.26,-1.44),float3(.31,.26,.26),1,t,n,id);
                [unroll]for(int j=0;j<3;j++)
                {
                    Crate(ro,rd,float3(-1.66+j*1.53,.91,.81),float3(.094,.91,.095),3,t,n,id);
                    Crate(ro,rd,float3(-1.66+j*1.53,1.8,.81),float3(.134,.08,.134),2,t,n,id);
                }
                Crate(ro,rd,float3(-.13,1.42,.81),float3(1.85,.066,.083),3,t,n,id);
                Crate(ro,rd,float3(-.13,.71,.81),float3(1.85,.043,.065),3,t,n,id);
                [unroll]for(int k=0;k<4;k++)
                {
                    Crate(ro,rd,float3(1.23,.57,.45-k*.5),float3(.055,.57,.059),4,t,n,id);
                }
                Crate(ro,rd,float3(1.23,1.14,-.30),float3(.08,.05,.86),4,t,n,id);
                return t;
            }

            float4 Frag(V i):SV_Target
            {
                float3 ro=float3(.35,1.95,-4.47);
                float3 d=RayToSky((i.uv-.5)*.722+.5,-4.75);
                float id;float3 n;
                float dist=DockScene(ro,d,n,id);
                if(dist>900)dist=d.y<-.0001?min(260.,-(ro.y+.52)/d.y):1000.;
                float eyeZ=dist*dot(d, RayToSky(.5,-4.75));
                float z=saturate(_Scale/max(.0001,eyeZ));
                return float4(z.xxx,1.);
            }
            ENDHLSL
        }
    }
}
