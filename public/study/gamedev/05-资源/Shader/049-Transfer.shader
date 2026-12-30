Shader "HarborBook/049-Transfer"
{
    Properties
    {
        _Gain ("Exposure stops", Range(-2,2)) = 0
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
                float _Gain;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            half4 Frag(V i):SV_Target
            {
                float3 col;
                if (i.uv.y<.34)
                {
                    float x=floor(min(3.99,i.uv.x*4));
                    col=(x<.5?0.0031308:x<1.5?.18:x<2.5?.21404114:.50).xxx;
                }
                else if (i.uv.y<.68)
                {
                    float3 copper=float3(.50288646,.18782077,.06480327);
                    float3 codes=float3(188,120,72)/255.0;
                    col=i.uv.x<.5?copper:codes;
                }
                else col=lerp(0,1,i.uv.x).xxx;
                return half4(exp2(_Gain)*col,1);
            }
            ENDHLSL
        }
    }
}
