float4 Vert(uint id : SV_VertexID) : SV_Position
{
    float2 p = float2((id << 1u) & 2u, id & 2u);
    return float4(p * float2(2, -2) + float2(-1, 1), 0, 1);
}
cbuffer Test:register(b0)
{
    float w;
    float h;
    float id;
    float control;
    float antialias;
    float grain;
    float2 padding;
};
#define TI_EDGE antialias
#include "Tide.hlsl"
float4 Frag(float4 pos:SV_Position):SV_Target
{
    float2 uv = float2(pos.x/w,1.0-pos.y/h);
    return float4(TiPlate(uv,w/h,id,control,grain),1);
}
