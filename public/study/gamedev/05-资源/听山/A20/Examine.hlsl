float4 Vert(uint id : SV_VertexID) : SV_Position
{
    float2 p = float2((id << 1u) & 2u, id & 2u);
    return float4(p * float2(2, -2) + float2(-1, 1), 0, 1);
}
#include "Air.hlsl"
cbuffer Probe : register(b0)
{
    float4 Scene;     // sigma, yaw (radians), pitch (radians), model
    float4 DotStart;  // xyz at z=0, step of x per row
};
float4 Frag(float4 xy : SV_Position) : SV_Target
{
    float yaw = Scene.y;
    float pitch = Scene.z;
    float3 ray = float3(sin(yaw)*cos(pitch), sin(pitch), cos(yaw)*cos(pitch));
    float3 baseEye = float3(0,12,0);
    float3 cameraPos = baseEye + float3(0,0,floor(xy.x));
    float3 p = DotStart.xyz + float3((floor(xy.y)-15.0)*DotStart.w,0,0);
    float d = AirDistance(p, baseEye, cameraPos, ray, Scene.w);
    return AirMix(AirMarker(), AirTint(), d, Scene.x);
}
