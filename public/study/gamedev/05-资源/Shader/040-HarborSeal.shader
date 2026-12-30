Shader "HarborBook/040-HarborSeal"
{
    Properties
    {
        _Radius ("Disc radius", Range(0.25,0.92)) = 0.73
        _Turn ("Needle degrees", Range(-180,180)) = 32
        _Width ("Line half width", Range(0.002,0.07)) = 0.02
        _Debug ("Debug step", Range(0,3)) = 0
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
                float _Radius;
                float _Turn;
                float _Width;
                float _Debug;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            #define SEAL_PAPER float3(0.96, 0.88, 0.71)

            float2 ToNeedle(float2 p,float degrees)
            {
                float a=radians(degrees);
                float s,c;
                sincos(a,s,c);
                return float2(c*p.x+s*p.y,-s*p.x+c*p.y);
            }

            float Fill(float d)
            {
                float w=max(fwidth(d),0.0001);
                return 1-smoothstep(-0.5*w,0.5*w,d);
            }

            half4 Frag(V i) : SV_Target
            {
                float2 p=2.0*i.uv-1.0;
                float2 q=ToNeedle(p,_Turn);
                float r=length(p);
                float ring=Fill(abs(r-_Radius)-_Width);
                float inner=Fill(abs(r-0.86*_Radius)-0.35*_Width);
                float2 t=q/max(_Radius,0.001);
                float needle=Fill(abs(t.x)*3.8+abs(t.y)-0.79);
                float hub=Fill(length(t)-0.085);
                float tick=Fill(max(min(abs(p.x),abs(p.y))-_Width,
                                    abs(r-_Radius)-0.13*_Radius));
                if (_Debug>2.5) return half4(needle,ring,hub,1);
                if (_Debug>1.5) return half4(r.rrr,1);
                if (_Debug>0.5) return half4(i.uv,0,1);
                float3 blue=float3(0.008,0.058,0.099);
                float3 red=float3(0.79,0.084,0.025);
                float3 col=lerp(SEAL_PAPER,blue,saturate(ring+inner+tick));
                col=lerp(col,lerp(blue,red,step(0,q.y)),needle);
                col=lerp(col,SEAL_PAPER,hub);
                return half4(col,1);
            }
            ENDHLSL
        }
    }
}
