Shader "HarborBook/045b-Dither"
{
    Properties
    {
        _Coverage ("Coverage scale", Range(0,1)) = 1
        _Fixed ("Fixed cutout", Range(0,1)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            ZWrite On
            ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Coverage;
                float _Fixed;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float Threshold(float2 pixel)
            {
                uint2 s=(uint2)pixel%4;
                uint2 lo=s&1u;
                uint2 hi=s>>1u;
                uint a=((lo.x ^ lo.y)*2u)+lo.y;
                uint b=((hi.x ^ hi.y)*2u)+hi.y;
                return (4u*a+b+0.5)/16.0;
            }
            half4 Frag(V i):SV_Target
            {
                float a=saturate(i.uv.x*_Coverage);
                float t=(_Fixed>0.5)?0.5:Threshold(i.pos.xy);
                clip(a-t);
                return half4(1,0.49,0.14,1);
            }
            ENDHLSL
        }
    }
}
