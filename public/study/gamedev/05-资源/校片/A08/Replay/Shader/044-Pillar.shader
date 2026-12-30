Shader "HarborBook/044-Pillar"
{
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" }
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            Cull Off
            ZWrite On
            ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                o.uv=uv;
                return o;
            }

            half4 Frag(V i) : SV_Target
            {
                float2 p=i.uv*2-1;
                clip(0.105-abs(p.x+0.275));
                float3 brass=float3(0.66,0.28,0.09);
                float3 wood=float3(0.13,0.040,0.018);
                float band=1-step(0.022,abs(abs(p.y)-0.60));
                float edge=1-step(0.009,abs(p.x+0.19));
                return half4(lerp(wood,brass,saturate(band+edge)),1);
            }
            ENDHLSL
        }
    }
}
