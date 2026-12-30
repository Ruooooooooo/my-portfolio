#define SHADER_API_D3D11 1
#define UNITY_VERSION 202236
#define SHADER_TARGET 50
#define SHADER_STAGE_FRAGMENT 1
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

// Inputs belong to this test. The engine headers are external.
cbuffer UnitTest : register(b0)
{
    float4 AlbedoMetal;
    float4 LightRough;
    float4 EyePower;
};

float4 Frag(float4 xy : SV_Position):SV_Target
{
    float3 N=float3(0,0,1);
    float3 L=normalize(LightRough.xyz);
    float3 V=normalize(EyePower.xyz);
    float3 H=normalize(L+V);
    float3 albedo=AlbedoMetal.rgb;
    float metal=AlbedoMetal.w;
    float r=LightRough.w;
    float nl=saturate(dot(N,L));
    float nv=saturate(dot(N,V));
    float nh=saturate(dot(N,H));
    float vh=saturate(dot(V,H));
    // Deliberately excludes clearcoat, light cookies, shadows and GI.
    BRDFData material;
    BRDFData noCoat=(BRDFData)0;
    half opacity=1;
    InitializeBRDFData(albedo,metal,half3(0,0,0),1.0-r,opacity,material);
    float term=DirectBRDFSpecular(material,N,L,V);
    float3 lamp=float3(1,1,1)*EyePower.w;
    float3 direct=LightingPhysicallyBased(material,noCoat,lamp,L,1.0,N,V,0.0,false);
    float3 matte=LightingPhysicallyBased(material,noCoat,lamp,L,1.0,N,V,0.0,true);

    // Independent classroom model in chapters 55-56.
    float a=max(0.03,r*r);
    float a2=a*a;
    float t=(1.0-nh*nh)+nh*nh*a2;
    float D=a2/(PI*t*t);
    float vis=0.5/max(1.e-6,nl*sqrt(a2+(1.0-a2)*nv*nv)+nv*sqrt(a2+(1.0-a2)*nl*nl));
    float3 f0=lerp(float3(.04,.04,.04),albedo,metal);
    float z=1.0-vh;
    float3 F=f0+(1.0-f0)*(z*z*z*z*z);
    float3 bookS=(D*vis)*F;
    float3 bookD=(1.0-metal)*albedo*(1.0-F)/PI;

    uint cell=(uint)xy.x;
    if(cell==0u)return float4(nl,nv,nh,vh);
    if(cell==1u)return float4(material.perceptualRoughness,material.roughness,material.roughness2,material.normalizationTerm);
    if(cell==2u)return float4(material.specular,term);
    if(cell==3u)return float4(material.diffuse,material.reflectivity);
    if(cell==4u)return float4(direct,REAL_IS_HALF);
    if(cell==5u)return float4(matte,1);
    if(cell==6u)return float4(D,vis,4.0*nl*nv*vis,a);
    if(cell==7u)return float4(F,0.0);
    if(cell==8u)return float4(bookS,1);
    if(cell==9u)return float4(bookD,1);
    if(cell==10u)return float4((bookS+bookD)*(nl*lamp),1);
    float3 urpH=SafeNormalize(L+V);
    return float4(saturate(dot(N,urpH)),saturate(dot(L,urpH)),1.00001,1);
}
