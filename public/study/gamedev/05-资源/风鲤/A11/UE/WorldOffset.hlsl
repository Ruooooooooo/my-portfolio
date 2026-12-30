// Paste this whole body into a Custom expression. Three scalar inputs, CMOT Float 3.
// Connect Along to TexCoord[0].r. Output is World Position Offset in UE centimetres.
    float u = saturate(Along);
    float weight = u * u * (3.0 - 2.0 * u);
    float angle = (frac(Turns) - u) * 6.28318530718;
    float a = clamp(AmplitudeM, 0.0, 0.30) * weight;
    float3 delta = float3(0.0, 0.55 * cos(angle), sin(angle)) * a;
    return delta.zxy * 100.0;
