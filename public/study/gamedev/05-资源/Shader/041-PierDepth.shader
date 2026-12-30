Shader "HarborBook/041-PierDepth"
{
    Properties
    {
        [Enum(Device,0,WorldCells,1,Height,2)] _Mode("Display", Float) = 1
        _Metres("World Cell Size", Range(0.1,5)) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent"
               "RenderType"="Transparent" }
        Pass
        {
            Name "InspectOpaqueDepth"
            Tags { "LightMode"="SRPDefaultUnlit" }
            Cull Off
            ZWrite Off
            ZTest Always
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Metres;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; };
            V Vert(float3 p : POSITION)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                return o;
            }

            half4 Frag(V i) : SV_Target
            {
                float2 uv=i.pos.xy/_ScaledScreenParams.xy;
                float raw=SampleSceneDepth(uv);
                if (_Mode<0.5) return half4(raw.xxx,1);
                #if UNITY_REVERSED_Z
                    if (raw<=0.000001) return half4(0.01,0.02,0.04,1);
                    float z=raw;
                #else
                    if (raw>=0.999999) return half4(0.01,0.02,0.04,1);
                    float z=lerp(UNITY_NEAR_CLIP_VALUE,1.0,raw);
                #endif
                float3 ws=ComputeWorldSpacePosition(uv,z,UNITY_MATRIX_I_VP);
                float size=max(0.001,_Metres);
                if (_Mode>1.5)
                {
                    float side=smoothstep(-0.04,0.04,ws.y-size);
                    return half4(lerp(float3(0.012,0.09,0.16),
                                      float3(1.0,0.32,0.09),side),1);
                }
                float3 cell=floor(ws/size);
                float odd=frac((cell.x+cell.y+cell.z)*0.5)*2;
                return half4(lerp(float3(0.02,0.09,0.18),
                                  float3(0.96,0.7,0.36),odd),1);
            }
            ENDHLSL
        }
    }
}
