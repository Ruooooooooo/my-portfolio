Shader "HarborBook/150-QuayPaint"
{
    Properties
    {
        _Exposure ("Light scale", Range(0.2,2)) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Back
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Exposure;
            CBUFFER_END

            struct V {
               float4 pos:SV_POSITION;
               float3 base:COLOR0;
               float3 nrm:TEXCOORD0;
            };
            V Vert(float3 p:POSITION,float3 n:NORMAL,float4 col:COLOR0)
            {
               V o;
               o.pos=TransformObjectToHClip(p);
               o.base=col.rgb;
               #if !defined(UNITY_COLORSPACE_GAMMA)
               o.base=SRGBToLinear(o.base);
               #endif
               o.nrm=TransformObjectToWorldNormal(n);
               return o;
            }

            half4 Frag(V i) : SV_Target
            {
                float3 n = normalize(i.nrm);
                float light = 0.57 + 0.63 * saturate(dot(n,normalize(float3(-0.44,0.82,-0.35))));
                return half4(i.base * light * _Exposure, 1.0);
            }
            ENDHLSL
        }
    }
}
