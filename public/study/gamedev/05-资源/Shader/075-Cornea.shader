Shader "HarborBook/075-Cornea"
{
    Properties
    {
        _Seen ("View yaw", Range(-65,65)) = 0
        _Angle ("Light yaw", Range(-90,90)) = -35
        _IOR ("Ratio inside over air", Range(1,1.65)) = 1.376
        _Depth ("Iris plane Z", Range(.57,.82)) = 0.78
        _Pupil ("Pupil fraction", Range(.12,.68)) = 0.41
        _Mode ("0 Refract 1 Paint 2 Straight 3 Coordinates", Range(0,3)) = 0
        _Glint ("Reflection", Range(0,1)) = 1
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
                float _Seen;
                float _Angle;
                float _IOR;
                float _Depth;
                float _Pupil;
                float _Mode;
                float _Glint;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 IrisK(float2 xy,float radius,float pupil)
            {
                float2 uv=xy/radius;
                float r=length(uv),a=atan2(uv.y,uv.x+.00001);
                float h=sin(a*79+1.4*sin(a*17)+sin(19*r+a*5));
                float f=.7*sin(157*a-13*r)+.55*sin(51*a+cos(24*r))+.32*h;
                float3 c=lerp(float3(.011,.055,.082),float3(.038,.58,.526),smoothstep(.77,.95,1-uv.y));
                c*=.57+.19*f+.2*sin(PI*r);
                float j=r+.023*sin(a*13+f);
                c=lerp(c,float3(.612,.308,.079),.72*(1.-smoothstep(0.,.2,abs(j-pupil-.085))));
                c=lerp(c,float3(.012,.011,.028),smoothstep(.83,.985,r));
                return lerp(float3(.006,.004,.017),c,smoothstep(pupil-.012,pupil+.017,r));
            }
            float3 EyeGlint(float3 n,float3 v,float3 l)
            {
                float3 r=reflect(-v,n);
                float3 t=abs(l.y)<.95?normalize(cross(float3(0,1,0),l)):float3(1,0,0);
                float3 b=cross(l,t);
                float2 q=float2(dot(t,r),dot(b,r));
                float a=1.-smoothstep(.117,.172,max(abs(q.x)*.87,abs(q.y)*1.4));
                a*=.61+.39*smoothstep(.006,.025,min(abs(q.x),abs(q.y)));
                float fill=pow(saturate(dot(r,normalize(float3(.62,.28,.88)))),332.);
                return (a*float3(1.8,1.66,1.47)*step(0,dot(l,r))+.69*fill*float3(.68,.88,1))*step(0,dot(n,l));
            }
            float Earliest(float3 o,float3 d,float3 center,float r)
            {
                float3 p=o-center;
                float b=dot(d,p),k=b*b-dot(p,p)+r*r;
                return k<0?100:-b-sqrt(max(k,0));
            }
            float4 Frag(V i):SV_Target
            {
                float2 q=(i.uv-.5)*2.44;
                float a=radians(_Seen);
                float3 v=float3(sin(a),0,cos(a)),d=-v;
                float3 o=v*3+q.x*float3(cos(a),0,-sin(a))+float3(0,q.y,0);
                float3 center=float3(0,0,.44);
                float t0=Earliest(o,d,0,1),t1=Earliest(o,d,center,.68);
                float t=min(t0,t1);
                if(t>9)return float4(.061,.083,.099,1);
                float3 p=o+t*d;
                bool cap=t1<t0;
                float3 n=normalize(p-(cap?center:0));
                float3 ray=refract(d,n,1./_IOR);
                float k=(_Depth-p.z)/min(-.0001,ray.z);
                float2 xy=p.xy+ray.xy*k;
                int mode=(int)round(_Mode);
                if(mode==1)xy=p.xy;
                if(mode==2)xy=p.xy+d.xy*(_Depth-p.z)/min(-.0001,d.z);
                float3 l=normalize(float3(sin(radians(_Angle)),.36,cos(radians(_Angle))));
                float3 base=lerp(float3(.47,.233,.19),float3(.87,.779,.664),smoothstep(.53,.96,p.z));
                float3 color=base*(.29+.72*saturate(dot(n,l)));
                if(cap)
                {
                    float3 iris=IrisK(xy,.562,_Pupil);
                    color=lerp(iris,color,smoothstep(.546,.578,length(xy)));
                    if(mode==3)return float4(.5+xy*.78,.015,1);
                }
                if(mode==3)return float4(.068,.068,.068,1);
                float F=.024+.976*pow(saturate(1.-dot(n,v)),5);
                color+=_Glint*(EyeGlint(n,v,l)+F*float3(.27,.43,.55));
                return float4(pow(max(color,0),.84),1);
            }
            ENDHLSL
        }
    }
}
