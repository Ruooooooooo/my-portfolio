Shader "HarborBook/109-Sails"
{
    Properties
    {
        _Mode ("0 Solid 1 Lines 2 Integrated", Float) = 0
        _Shift ("Offset pixels", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off ZWrite Off ZTest Always
            HLSLPROGRAM
            #pragma target 5.0
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Shift;
            CBUFFER_END

            // TEST_VARIANT EVALUATE_SAMPLES
            #pragma multi_compile_local _ EVALUATE_SAMPLES
            struct V
            {
                float4 pos : SV_POSITION;
            #ifdef EVALUATE_SAMPLES
                sample float3 coord : TEXCOORD0;
            #else
                float3 coord : TEXCOORD0;
            #endif
            };
            // p.xy in clip units. p.z = 0 for the real sail, 1 for the data quad.
            // uv = local picture coordinates in design pixels. Top-left origin.
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0)
            {
                V o;
                o.pos=float4(p.xy,.5,1);
                o.coord=float3(uv,p.z);
                return o;
            }

            float Integral109(float x,float duty)
            {
                return floor(x)*duty+min(frac(x),duty);
            }
            float4 Frag(V i) : SV_Target
            {
                float2 p=i.coord.xy;
                float d=min(min(p.x-14.25,209.25-p.y),p.y-20.75-(p.x-14.25)*(188.5/102.5));
                float v=i.coord.z>.5?step(0.,d):1.;
                if(_Mode>.5)
                {
                    float u=(p.x+.237*p.y+_Shift)/1.331;
                    float width=max(.00001,fwidth(u));
                    float fill=1.-step(.38,frac(u));
                    if(_Mode>1.5)fill=(Integral109(u+width*.5,.38)-Integral109(u-width*.5,.38))/width;
                    v*=.06+.94*fill;
                }
                return float4(v,v,v,1);
            }
            ENDHLSL
        }
    }
}
