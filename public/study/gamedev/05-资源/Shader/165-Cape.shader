Shader "HarborBook/165-Cape"
{
    Properties
    {
        _High ("High / 8-bit", 2D) = "white" {}
        _Low ("Low", 2D) = "white" {}
        _Lower ("Min", Vector) = (-0.9655715227127075,0.3513188660144806,-0.7890279293060303,0)
        _Span ("Span", Vector) = (1.7986702919006348,1.7636811435222626,1.6463492512702942,0)
        _Frame ("Frame", Range(0,60)) = 18
        _Bits ("Bits", Float) = 16
        _Shift ("Wrong ID Offset", Range(0,1)) = 0
        _Stride ("Stride", Range(1,2)) = 1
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

            TEXTURE2D(_High); SAMPLER(sampler_High);
            TEXTURE2D(_Low); SAMPLER(sampler_Low);
            CBUFFER_START(UnityPerMaterial)
                float4 _Lower;
                float4 _Span;
                float _Frame;
                float _Bits;
                float _Shift;
                float _Stride;
            CBUFFER_END

            float3 DecodeCape(uint id)
            {
                float stride=round(clamp(_Stride,1,2));
                uint f0=(uint)min(60,floor(max(_Frame,0)/stride)*stride);
                uint f1=(uint)min(60,f0+stride);
                float u=saturate((_Frame-f0)/max(1.0,float(f1)-float(f0)));
                id=(id+(uint)round(_Shift))%1015;
                float3 a=_High.Load(int3(id,f0,0)).rgb;
                float3 b=_High.Load(int3(id,f1,0)).rgb;
                float3 c=_Low.Load(int3(id,f0,0)).rgb;
                float3 d=_Low.Load(int3(id,f1,0)).rgb;
                float3 hi=lerp(a,b,u);
                float3 lo=lerp(c,d,u);
                float3 value=_Bits<12?hi:(hi*256+lo)/257.0;
                return _Lower.xyz+value*_Span.xyz;
            }
            float3 CapeShade(float2 uv,float3 wp)
            {
                float3 n=normalize(cross(ddy(wp),ddx(wp))+float3(0,.000001,0));
                float wrap=.15+.85*abs(dot(n,normalize(float3(.6,.5,.45))));
                float2 q=uv-.5;
                q.y*=1.68;
                float inside=cos(12*atan2(q.y,q.x+1e-5));
                float r=length(q);
                float ink=1-smoothstep(.002,.009,abs(r-(.17+.021*inside)));
                float jewel=1-smoothstep(.002,.009,abs(abs(q.x)+abs(q.y)-.12));
                float hem=1-smoothstep(.001,.006,abs(min(.5-abs(q.x),uv.y*1.68)-.033));
                float band=1-smoothstep(.014,.018,min(.5-abs(q.x),uv.y*1.68));
                float woven=.53+.37*cos(uv.x*36+sin(uv.y*10));
                float3 fabric=lerp(float3(.34,.018,.034),float3(.60,.026,.044),woven);
                float3 base=lerp(fabric,float3(.91,.48,.048),saturate(ink+jewel+hem+band));
                return base*wrap+float3(.065,.028,.023)*(1-abs(n.z));
            }
            struct V { float4 pos:SV_POSITION; float2 uv:TEXCOORD0; float3 wp:TEXCOORD1; };
            V Vert(float2 uv:TEXCOORD0,float2 lookup:TEXCOORD1)
            {
                V o;
                uint id=(uint)clamp(round(lookup.x),0,1014);
                float3 p=DecodeCape(id);
                o.wp=TransformObjectToWorld(p);
                o.pos=TransformWorldToHClip(o.wp);
                o.uv=uv;
                return o;
            }

            half4 Frag(V i):SV_Target {return half4(CapeShade(i.uv,i.wp),1);}
            ENDHLSL
        }
    }
}
