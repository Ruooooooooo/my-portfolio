#define SHADER_API_D3D11 1
#define UNITY_VERSION 202236
#define SHADER_TARGET 50
#define SHADER_STAGE_FRAGMENT 1
#define _ADDITIONAL_LIGHTS 1
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

// One synthetic test fragment per column mask and row mask. No real lights are shaded.
float4 Frag(float4 p : SV_Position) : SV_Target
{
    InputData inputData = (InputData)0;
    inputData.normalizedScreenSpaceUV = float2(p.x / 256.0, 0.5);
    inputData.positionWS = float3(0, 0, -p.y);
    uint count = GetAdditionalLightsCount();
    uint visits = 0, bits = 0, sumIds = 0;
    LIGHT_LOOP_BEGIN(count)
        visits += 1;
        bits |= 1u << (lightIndex & 15u);
        sumIds += lightIndex;
    LIGHT_LOOP_END
    return float4(count, visits, bits, sumIds);
}
