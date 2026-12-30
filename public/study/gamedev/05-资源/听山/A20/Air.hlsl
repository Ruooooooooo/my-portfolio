// Listening Post. Inputs use metres and scene linear RGB. Sigma is in inverse metres.
#ifndef LISTENING_POST_AIR_INCLUDED
#define LISTENING_POST_AIR_INCLUDED
float AirDistance(float3 at, float3 basePosition, float3 cameraWS, float3 lookUnitWS, float model)
{
    if (model < 0.5) return length(at - basePosition);
    if (model < 1.5) return length(at - cameraWS);
    return max(0.0, dot(at - cameraWS, lookUnitWS));
}
float4 AirMix(float3 land, float3 mist, float metres, float sigma)
{
    float keep = exp(-max(0.0, sigma) * max(0.0, metres));
    return float4(lerp(mist, land, keep), keep);
}
float3 AirMarker()
{
    // inverse sRGB transfer, bytes 237 68 31
    return float3(0.846873232, 0.057805430, 0.013702083);
}
float3 AirTint() { return float3(0.3450, 0.5862, 0.6126); }
#endif
