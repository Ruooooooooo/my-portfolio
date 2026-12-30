Shader "HarborBook/091-Column"
{
    Properties
    {
        _Aerosol ("Particle multiplier", Range(0,5)) = 1
        _Ozone ("Ozone multiplier", Range(0,2)) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Aerosol;
                float _Ozone;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            static const float R0=6360.;
            static const float TopR=6460.;
            static const float3 BetaR=float3(.005802,.013558,.0331);
            static const float3 O3=float3(.00065,.00188,.000085);
            float SkyHeight(float3 p){return max(0.,length(p)-R0);}
            float DistTop(float3 p,float3 d)
            {
                float t=dot(p,d);
                return sqrt(max(0.,t*t-dot(p,p)+TopR*TopR))-t;
            }
            float DistRock(float3 p,float3 d)
            {
                float w=-dot(p,d),z=w*w+R0*R0-dot(p,p);
                return (w>0.&&z>0.)?max(0.,w-sqrt(z)):1.e6;
            }
            float3 AirProfile(float h)
            {
                return float3(exp(-h/8.),exp(-h/1.2),saturate(1.-abs(h-25.)/15.));
            }
            float3 Transmission(float3 total)
            {
                return exp(-(BetaR*total.x+.00444*_Aerosol*total.y+O3*total.z*_Ozone));
            }
            float3 Column(float3 p,float3 d,int count)
            {
                if(DistRock(p,d)<1.e5)return 0.;
                float maxT=DistTop(p,d);
                float3 density=0.;
                [loop]for(int k=0;k<count;k++)
                {
                    float a=(float)k/count,b=(k+1.)/count;
                    float u=a*a*maxT,v=b*b*maxT;
                    density+=(v-u)*AirProfile(SkyHeight(p+d*.5*(u+v)));
                }
                return Transmission(density);
            }
            float4 Frag(V i):SV_Target
            {
                float u=i.uv.x*2.-1.;
                float mu=u*abs(u);
                float h=100.*i.uv.y*i.uv.y;
                return float4(Column(float3(0,R0+h,0),float3(0,mu,sqrt(max(0.,1.-mu*mu))),64),1);
            }
            ENDHLSL
        }
    }
}
