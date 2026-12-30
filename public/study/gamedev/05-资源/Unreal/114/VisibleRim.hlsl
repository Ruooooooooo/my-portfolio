// Custom expression. Output Float 1.
// P = (sceneDepth, customDepth, stencil). Four neighbours packed L,R,U,D.
// S4,C4,T4 = scene depth, custom depth, stencil. Same linear depth units.
// Tag is a non-zero integer. ShowHidden = 0 visible only, 1 selected silhouette through walls.
float e = max(0.0, Bias);
float4 tagged = 1.0 - step(0.5, abs(T4 - Tag));
float centre = 1.0 - step(0.5, abs(P.z - Tag));
float4 atSource = step(C4, S4 + e);
float4 atDest = step(C4, P.x + e);
if (ShowHidden < 0.5)
{
    tagged *= atSource * atDest;
    centre *= step(P.y, P.x + e);
}
float outer = max(max(tagged.x, tagged.y), max(tagged.z, tagged.w));
return (1.0 - centre) * outer;
