Shader "HarborBook/091-Air"
{
    Properties
    {
        _Column ("Sun transmission", 2D) = "white" {}
        _Aerosol ("Particle multiplier", Range(0,5)) = 1
        _Ozone ("Ozone multiplier", Range(0,2)) = 1
        _Elevation ("Solar elevation", Range(-8,82)) = 6
        _Azimuth ("Solar azimuth", Range(-180,180)) = 8
        _Tilt ("Camera pitch", Range(0,75)) = 28
        _Altitude ("Eye kilometres", Range(.005,80)) = 0.06
        _G ("Particle asymmetry", Range(0,.94)) = 0.78
        _EV ("Display stops", Range(-4,5)) = 0
        _UseLUT ("Use classroom LUT", Range(0,1)) = 0
        _Steps ("View samples", Range(4,52)) = 24
        _SunSteps ("Light samples", Range(2,32)) = 10
        _Inspect ("0 Sky 1 R 2 M 3 Through 4 Sun 5 Horizon", Range(0,5)) = 0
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

            TEXTURE2D(_Column); SAMPLER(sampler_Column);
            CBUFFER_START(UnityPerMaterial)
                float _Aerosol;
                float _Ozone;
                float _Elevation;
                float _Azimuth;
                float _Tilt;
                float _Altitude;
                float _G;
                float _EV;
                float _UseLUT;
                float _Steps;
                float _SunSteps;
                float _Inspect;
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
            float HashBay(float2 p)
            {
                float3 h=frac(float3(p.xyx)*float3(.1031,.11369,.13787));
                h+=dot(h,h.yzx+19.19);
                return frac((h.x+h.y)*h.z);
            }
            float NoiseBay(float2 p)
            {
                float2 g=floor(p),t=frac(p);t=t*t*(3-2*t);
                return lerp(lerp(HashBay(g),HashBay(g+float2(1,0)),t.x),lerp(HashBay(g+float2(0,1)),HashBay(g+1),t.x),t.y);
            }
            float FbmBay(float2 p)
            {
                return .56*NoiseBay(p)+.28*NoiseBay(2.08*p+3.9)+.16*NoiseBay(4.32*p-8.7);
            }

            float3 RayToSky(float2 uv,float tilt)
            {
                float k=radians(tilt),a=cos(k),b=sin(k);
                float2 xy=(uv-.5)*1.97;
                return normalize(float3(xy.x,b+xy.y*a,a-xy.y*b));
            }
            float3 LightInSky(float el,float az)
            {
                float s=radians(el),t=radians(az);
                return float3(sin(t)*cos(s),sin(s),cos(t)*cos(s));
            }
            float HGWeather(float mu,float g)
            {
                float q=1.+g*g-2.*g*clamp(mu,-1.,1.);
                return (1.-g*g)/max(1.e-7,12.56637*q*sqrt(q));
            }
            float3 SunLine(float3 p,float3 s)
            {
                if(DistRock(p,s)<1.e5)return 0.;
                if(_UseLUT<.5)return Column(p,s,(int)round(_SunSteps));
                float mu=dot(normalize(p),s);
                float2 uv=float2(.5+.5*sign(mu)*sqrt(abs(mu)),sqrt(saturate(SkyHeight(p)*.01)));
                return SAMPLE_TEXTURE2D_LOD(_Column,sampler_Column,uv,0).rgb;
            }
            struct SkyPass{float3 molecular,particle,direct,transmit;};
            SkyPass Atmosphere(float3 eye,float3 ray,float3 sun,float cutoff)
            {
                SkyPass outA;
                float tEnd=min(cutoff,min(DistRock(eye,ray),DistTop(eye,ray)));
                int count=(int)round(_Steps);
                float3 total=0.,sumR=0.,sumM=0.;
                [loop]for(int k=0;k<count;k++)
                {
                    float x=(float)k/count,y=(k+1.)/count;
                    float a=tEnd*x*x,b=tEnd*y*y;
                    float3 p=eye+ray*(a+b)*.5;
                    float3 mass=AirProfile(SkyHeight(p))*(b-a);
                    float3 incoming=SunLine(p,sun)*Transmission(total+mass*.5);
                    sumR+=incoming*mass.x;
                    sumM+=incoming*mass.y;
                    total+=mass;
                }
                float mu=dot(ray,sun);
                float3 lamp=float3(18.,17.1,16.2);
                outA.molecular=lamp*sumR*BetaR*(3./50.26548246)*(1.+mu*mu);
                outA.particle=lamp*sumM*(_Aerosol*.003996)*HGWeather(mu,_G);
                outA.transmit=Transmission(total);
                float disc=smoothstep(.999773,.999864,mu);
                outA.direct=lamp*disc*SunLine(eye,sun);
                return outA;
            }
            float3 ShowAir(float3 c){return 1.-exp(-max(0.,c)*exp2(_EV));}
            float3 SkyEdge(float3 ray,float3 sun,float3 col)
            {
                float warm=saturate(sun.y*3.+.11);
                float x=ray.x/max(.05,ray.z);
                float h=.004+.076*NoiseBay(float2(x*6.11,2.74))+.022*NoiseBay(float2(x*23.77,4.8));
                float f=.018+.039*NoiseBay(float2(x*12.47,5.));
                if(ray.y<h)col=.22*col+float3(.031,.047,.067)*(.16+.84*warm);
                if(ray.y<f)col=.17*col+float3(.013,.031,.061)*(.29+.71*warm);
                float2 b=float2(abs(x+.325),ray.y);
                bool tower=b.x<(.026-.082*b.y)&&b.y>.017&&b.y<.164;
                bool cap=b.x<.023&&b.y>.160&&b.y<.169;
                bool glass=b.x<.013&&b.y>.168&&b.y<.196;
                bool top=b.x<.022&&b.y>.195&&b.y<.221-1.12*b.x;
                if(tower||cap||top)col=float3(.021,.025,.03)*(.21+.79*warm);
                if(glass)col=float3(1.31,.695,.135);
                if(ray.y<0)
                {
                    float rip=NoiseBay(float2(126.*x,611.*ray.y));
                    float beam=exp(-abs(x-sun.x/max(.1,sun.z))*10.)*saturate(1.-abs(ray.y)*3.);
                    col=float3(.021,.063,.095)*(.1+.9*warm)*(.69+.51*rip);
                    col+=float3(1.11,.48,.081)*beam*smoothstep(.2,.89,rip)*smoothstep(-.08,.05,sun.y);
                }
                return col;
            }
            float4 Frag(V i):SV_Target
            {
                float3 sun=LightInSky(_Elevation,_Azimuth),ray=RayToSky(i.uv,_Tilt);
                float3 eye=float3(0,R0+_Altitude,0);
                SkyPass a=Atmosphere(eye,ray,sun,1.e5);
                float3 c=a.molecular+a.particle+a.direct;
                int k=(int)round(_Inspect);
                if(k==0)c=SkyEdge(ray,sun,c);
                if(k==1)c=a.molecular;
                if(k==2)c=a.particle;
                if(k==3)return float4(a.transmit,1);
                if(k==4)c=a.direct;
                return float4(ShowAir(c),1);
            }
            ENDHLSL
        }
    }
}
