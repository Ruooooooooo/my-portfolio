Shader "HarborBook/084-Wall"
{
    Properties
    {
        _Trim ("Trim bands", 2D) = "white" {}
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Break ("Module and world variation", Range(0,1)) = 1
        _Wet ("Wet base", Range(0,1)) = 1
        _Pad ("Safe trim border", Range(0,1)) = 1
        _Sign ("Signal disc", Range(0,1)) = 1
        _SignX ("World X metres", Range(-5,5)) = 0
        _Restrict ("Glass only", Range(0,1)) = 1
        _Inspect ("0 Look 1 RGB 2 Wet 3 Sign", Range(0,3)) = 0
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

            TEXTURE2D(_Trim); SAMPLER(sampler_Trim);
            CBUFFER_START(UnityPerMaterial)
                float _Bench;
                float _Break;
                float _Wet;
                float _Pad;
                float _Sign;
                float _SignX;
                float _Restrict;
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
                    eye=k==1?float3(4.2,2.7,-7.7):(k==2?float3(0.97,1.49,-2.42):float3(5,0.845,-2.1));
                    float3 aim=k==1?float3(0,1.53,0):(k==2?float3(0,1.58,0):float3(0.02,1.285,0));
                    o.pos=BayBench(o.p,eye,aim,k==1?1.31:(k==2?1.94:1.77));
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
            float4 Frag(V i):SV_Target
            {
                float3 p=i.p,n=normalize(i.n);
                int id=int(floor(i.data.r*8));
                float v=lerp(.5/64.,6.5/64.,_Pad);
                float2 uv=float2(i.uv.x,(id+lerp(v,1.-v,i.uv.y))*.125);
                float3 base=SAMPLE_TEXTURE2D(_Trim,sampler_Trim,uv).rgb;
                float w=FbmBay(p.xy*.87+p.z*.43);
                float g=FbmBay(float2(p.x,p.z+p.y)*3.47);
                float stain=smoothstep(.14,.68,i.data.b*.73+.75*(w-.32));
                float3 stone=lerp(float3(.029,.082,.052),float3(.176,.195,.085),g);
                float3 c=lerp(base,stone,stain*_Wet*.78);
                float variation=i.data.g-.5;
                float3 glaze=lerp(float3(.87,.76,.648),float3(1.28,1.21,1.12),w);
                c*=lerp(float3(1,1,1),glaze*(1.+variation*.5),_Break);
                if(id==7)c=lerp(c,c.rbg*float3(2.64,.712,.519),_Break*smoothstep(.53,.87,i.data.g));
                float3 light=normalize(float3(-.6,.77,-.51));
                float ao=1-.58*smoothstep(1.84,2.86,p.y)*saturate(1.+p.z*3.17);
                float3 sky=float3(.32,.381,.476);
                float wrap=smoothstep(-.35,.75,dot(light,n));
                float2 q=float2(p.x-_SignX,p.y-1.61);
                float d=length(q);
                float decal=smoothstep(-.9,-.71,-n.z)*step(n.z,-.78)*(1.-smoothstep(.411,.418,d));
                float2 anchor=float2(abs(q.x),q.y);
                float knot=min(abs(d-.34),abs(d-.254));
                float mark=min(max(abs(anchor.x-.0)-.024,abs(anchor.y)-.215),abs(anchor.y+.104-anchor.x*.53)+max(0.,anchor.x-.201)-.021);
                float ink=1.-smoothstep(.0,.013,min(knot-.014,mark));
                float3 sign=lerp(float3(.56,.036,.017),float3(.99,.764,.291),ink);
                if(_Restrict>.5)decal*=(id==5?1.:0.);
                c=lerp(c,sign,_Sign*decal);
                c*=ao*(sky+wrap*float3(.89,.731,.541));
                if(id==5)c+=float3(.04,.169,.219)*pow(1.-saturate(dot(n,normalize(i.view))),3.);
                int mode=(int)round(_Inspect);
                if(mode==1)c=float3(i.data.r,i.data.g,i.data.b);
                if(mode==2)c=stain.xxx;
                if(mode==3)c=decal.xxx;
                return float4(c,1);
            }
            ENDHLSL
        }
    }
}
