// The runner embeds one of the two material functions in this stand-alone VS.
// One vertex per input pair. One pixel holds its measured output.
cbuffer Controls:register(b0)
{
    float4 Settings; // grid side, amplitude (metres), u origin, phase origin
}
struct Readout
{
    float4 at : SV_Position;
    nointerpolation float4 raw : TEXCOORD0;
};
Readout Vert(uint id:SV_VertexID)
{
    uint n=(uint)Settings.x;
    uint2 cell=uint2(id%n,id/n);
    float2 at=(float2(cell)+.5)/Settings.x;
    Readout o;
    o.at=float4(at*float2(2,-2)+float2(-1,1),0,1);
    float u=(float(cell.x)+Settings.z)/64.0;
    float phase=(float(cell.y)+Settings.w)/64.0;
    o.raw=float4(ApplyWind(u,phase,Settings.y),float(id));
    return o;
}
float4 Frag(Readout i):SV_Target
{
    return i.raw;
}
