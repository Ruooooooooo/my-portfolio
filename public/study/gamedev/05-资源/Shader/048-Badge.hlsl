#ifndef HARBOR_BADGE_INCLUDED
#define HARBOR_BADGE_INCLUDED
// For Shader Graph Custom Function. UV in [0,1], radius in centered coordinates.
void HarborBadge_float(float2 UV, float Radius, out float Distance)
{
    float2 p=2.0*UV-1.0;
    float2 q=abs(p);
    float octagon=max(max(q.x,q.y),0.70710678*(q.x+q.y))-Radius;
    float hole=length(p)-Radius*.70;
    float crossbar=max(min(q.x,q.y)-Radius*.058,max(q.x,q.y)-Radius*.74);
    Distance=min(max(octagon,-hole),crossbar);
}

void HarborBadge_half(half2 UV, half Radius, out half Distance)
{
    float d;
    HarborBadge_float(UV,Radius,d);
    Distance=(half)d;
}
#endif
