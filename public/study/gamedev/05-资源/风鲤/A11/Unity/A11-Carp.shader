Shader "HarborBook/Carp"
{
    Properties
    {
        [MainTexture] [NoScaleOffset] _Cloth("Cloth print (sRGB)", 2D) = "white" {}
        _CarpTurns("Phase in cycles", Range(0,1)) = 0
        _CarpAmplitude("Amplitude in metres", Range(0,0.30)) = 0.20
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry" }
        Cull Off
        ZWrite On
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Wind.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float _CarpTurns;
            float _CarpAmplitude;
        CBUFFER_END
        TEXTURE2D(_Cloth);
        SAMPLER(sampler_Cloth);
        struct ClothIn
        {
            float4 position : POSITION;
            float2 uv : TEXCOORD0;
        };
        struct ClothOut
        {
            float4 positionCS : SV_POSITION;
            float2 uv : TEXCOORD0;
        };
        ClothOut CarpVert(ClothIn input)
        {
            ClothOut output;
            float3 world = TransformObjectToWorld(input.position.xyz);
            world += CarpM(input.uv.x, _CarpTurns, _CarpAmplitude);
            output.positionCS = TransformWorldToHClip(world);
            output.uv = input.uv;
            return output;
        }
        half4 CarpFrag(ClothOut input) : SV_Target
        {
            return half4(SAMPLE_TEXTURE2D(_Cloth, sampler_Cloth, input.uv).rgb,1);
        }
        half4 CarpDepth(ClothOut input) : SV_Target
        {
            return 0;
        }
        ENDHLSL
        Pass
        {
            Name "Cloth"
            Tags { "LightMode"="SRPDefaultUnlit" }
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex CarpVert
            #pragma fragment CarpFrag
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode"="DepthOnly" }
            ColorMask 0
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex CarpVert
            #pragma fragment CarpDepth
            ENDHLSL
        }
    }
}
