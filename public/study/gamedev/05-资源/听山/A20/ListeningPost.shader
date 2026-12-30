Shader "Book/ListeningPost"
{
    Properties
    {
        [Enum(Anchor,0,Radial,1,Forward,2)] _Measure("Measure", Float) = 1
        _Sigma("Sigma (inverse metres)", Range(0, 0.020)) = 0.006
        _FixedEye("Original camera XYZ", Vector) = (0,12,0,0)
        [Enum(Marker,0,Manual,1,Transmission,2,DistanceOver100,3)] _Display("Display",Float) = 0
        _Color("Manual color",Color) = (0.8,0.8,0.8,1)
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" }
        Pass
        {
            Name "Listen"
            Tags { "LightMode"="SRPDefaultUnlit" }
            Cull Back ZWrite On ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Air.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _FixedEye;
                float4 _Color;
                float _Measure;
                float _Sigma;
                float _Display;
            CBUFFER_END
            struct Attributes { float4 positionOS : POSITION; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 positionWS : TEXCOORD0; };
            Varyings Vert(Attributes input)
            {
                Varyings output;
                output.positionWS = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                return output;
            }
            float4 Frag(Varyings input) : SV_Target
            {
                // Unity view space looks down -Z. For a rigid camera, row 2 is -forward.
                float3 rayWS = -normalize(UNITY_MATRIX_V[2].xyz);
                float d = AirDistance(input.positionWS, _FixedEye.xyz, GetCameraPositionWS(), rayWS, _Measure);
                float4 v = AirMix(_Display < 0.5 ? AirMarker() : _Color.rgb, AirTint(), d, _Sigma);
                if (_Display > 2.5) return float4((d * 0.01).xxx, 1);
                if (_Display > 1.5) return float4(v.www, 1);
                return float4(v.rgb, 1);
            }
            ENDHLSL
        }
    }
    Fallback Off
}
