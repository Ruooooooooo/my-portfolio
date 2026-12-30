Shader "HarborBook/088-Gerstner"
{
    Properties
    {
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Waves ("0 Sine 1 Gerstner 2 Five", Range(0,2)) = 2
        _Gain ("Height multiplier", Range(0,3)) = 1
        _Depth ("Depth metres", Range(.2,16)) = 3
        _Chop ("Horizontal factor", Range(0,2.4)) = 0.74
        _Seconds ("Time", Range(0,60)) = 0
        _Clock ("Animate", Range(0,1)) = 0
        _Inspect ("0 Look 1 Normal 2 Elevation 3 Grid 4 Flat normals", Range(0,4)) = 0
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
                float _Waves;
                float _Gain;
                float _Depth;
                float _Chop;
                float _Seconds;
                float _Clock;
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
                    eye=k==1?float3(0.03,3.6,-8.92):(k==2?float3(1.8,8.83,-5.43):float3(0.06,1.21,-6));
                    float3 aim=k==1?float3(0,0.1,0):(k==2?float3(0,0,0.2):float3(0,0.068,0.46));
                    o.pos=BayBench(o.p,eye,aim,k==1?1.64:(k==2?1.79:2.86));
                }
                o.view=eye-o.p;
                return o;
            }

            float3 SeaSun(){return normalize(float3(.176,.31,1.));}
            float3 SeaSky(float3 v)
            {
                float3 sky=lerp(float3(1.,.716,.451),float3(.15,.417,.673),smoothstep(-.033,.46,v.y));
                float d=saturate(dot(SeaSun(),v));
                return sky+float3(.87,.473,.153)*(pow(d,32.)*.84+pow(d,540.)*3.76);
            }
            float3 SeaTone(float3 c){return saturate(c*(1.24+.67*c)/(1.+.76*c+.694*c*c));}
            float4 Frag(V i):SV_Target
            {
                int kind=int(round(_Inspect));
                float3 n=normalize(i.n),v=normalize(i.view);
                if(kind==4)n=float3(0,1,0);
                float3 r=reflect(-v,n);
                float F=.021+.979*pow(1.-saturate(dot(n,v)),5.);
                float3 water=lerp(float3(.006,.052,.073),float3(.018,.435,.38),smoothstep(-.64,.67,i.p.y));
                float3 c=lerp(water,SeaSky(r),F);
                float peak=saturate(dot(SeaSun(),r));
                c+=float3(.98,.643,.37)*pow(peak,418.)*.64;
                c=lerp(c,SeaSky(-v),1.-exp(-.00094*dot(i.view,i.view)));
                c=SeaTone(c);
                if(kind==1)c=n*.5+.5;
                if(kind==2)c=saturate(.5+i.p.y*.6).xxx;
                if(kind==3)
                {
                    float2 x=i.uv*64.;
                    float2 d=abs(frac(x-.5)-.5)/max(1.e-5,fwidth(x));
                    float3 mid=n.y<0.?float3(.95,.096,.012):float3(.017,.102,.124);
                    c=lerp(float3(.73,.918,.825),mid,smoothstep(.11,.9,min(d.x,d.y)));
                }
                return float4(c,1);
            }
            ENDHLSL
        }
    }
}
