#ifndef BOOK_CARP_M
#define BOOK_CARP_M
// Input UV0.x, phase in cycles, amplitude in metres. Output xyz = right, up, forward (m).
float3 CarpM(float Along, float Turns, float AmplitudeM)
{
    float u = saturate(Along);
    float weight = u * u * (3.0 - 2.0 * u);
    float angle = (frac(Turns) - u) * 6.28318530718;
    float a = clamp(AmplitudeM, 0.0, 0.30) * weight;
    float3 delta = float3(0.0, 0.55 * cos(angle), sin(angle)) * a;
    return delta;
}
#endif
