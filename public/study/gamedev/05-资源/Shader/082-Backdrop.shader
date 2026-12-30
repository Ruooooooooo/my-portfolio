Shader "HarborBook/082-Backdrop"
{
    Properties
    {
        _Plate ("Backdrop", 2D) = "black" {}
        _Intensity ("Plate intensity", Range(0,1)) = 1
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
                float _Intensity;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            TEXTURE2D(_Plate);
            SAMPLER(sampler_Plate);
            float4 Frag(V i):SV_Target
            {
                return float4(SAMPLE_TEXTURE2D(_Plate,sampler_Plate,i.uv).rgb*_Intensity,1);
            }
            ENDHLSL
        }
    }
}
