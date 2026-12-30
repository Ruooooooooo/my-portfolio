Shader "HarborBook/092-Cumulus"
{
    Properties
    {
        _Column ("Atmosphere transmission", 2D) = "white" {}
        _Volume ("Packed volume", 2D) = "white" {}
        _Cover ("Cover", Range(0,1)) = 0.56
        _Carve ("Edge erosion", Range(0,1)) = 0.66
        _Seconds ("Wind time", Range(0,200)) = 0
        _Sigma ("Extinction per km", Range(0,20)) = 4.7
        _Elevation ("Sun elevation", Range(1,70)) = 23
        _Slices ("View samples", Range(4,80)) = 38
        _LightSteps ("Light samples", Range(0,14)) = 5
        _Stop ("Transmission cutoff", Range(0,.25)) = 0.009
        _Dither ("Pixel jitter", Range(0,1)) = 0
        _EV ("Exposure", Range(-3,3)) = 0
        _Inspect ("0 Sky 1 Opacity 2 Light 3 Count 4 Slice", Range(0,4)) = 0
        _Level ("Slice altitude km", Range(1.1,3.7)) = 1.74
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
            TEXTURE2D(_Volume); SAMPLER(sampler_Volume);
            CBUFFER_START(UnityPerMaterial)
                float _Cover;
                float _Carve;
                float _Seconds;
                float _Sigma;
                float _Elevation;
                float _Slices;
                float _LightSteps;
                float _Stop;
                float _Dither;
                float _EV;
                float _Inspect;
                float _Level;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            #define _Aerosol 1.
            #define _Ozone 1.
            #define _G .78
            #define _UseLUT 1.
            #define _SunSteps 8.
            #define _Steps 14.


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

            float3 Tile92(float2 p,float j)
            {
                float2 tile=float2(j-8.*floor(j/8.),floor(j/8.));
                float2 uv=(tile*66.+1.5+p*64.)/528.;
                return SAMPLE_TEXTURE2D_LOD(_Volume,sampler_Volume,uv,0).rgb;
            }
            float3 Vol92(float3 p)
            {
                float3 q=frac(p);
                float z=q.z*64.,i=floor(z),j=i>62.5?0.:i+1.;
                return lerp(Tile92(q.xy,i),Tile92(q.xy,j),z-i);
            }
            float Shape92(float3 x)
            {
                float h=(x.y-1.18)/2.43;
                if(h<=0.||h>=1.)return 0.;
                x.xz-=float2(1.,.28)*_Seconds*.047;
                float3 r=Vol92(x.xzy*float3(.093,.093,.137)+float3(.28,.175,.035));
                float3 detail=Vol92(x.xzy*.441+float3(-.46,.138,.773));
                float shape=.523*r.x+.256*r.y+.071*r.z+.09*detail.x+.06*detail.y;
                float vertical=smoothstep(.0,.13,h)*(1.-smoothstep(.33,1.,h));
                float erosion=(1.-.65*detail.z-.35*detail.y)*_Carve*.166;
                float m=(shape+.38*(_Cover-.5)-.395-erosion-.185*h*h);
                return saturate(11.3*m)*vertical;
            }
            float Shadow92(float3 p,float3 sun)
            {
                int n=(int)round(_LightSteps);
                if(n<=0)return 1.;
                float farT=min(4.8,max(0.,(3.61-p.y)/max(sun.y,.018)));
                float mass=0.;
                [loop]for(int j=0;j<n;j++)
                {
                    float s=(float)j/n,u=(j+1.)/n;
                    float a=s*s*farT,b=u*u*farT;
                    mass+=Shape92(p+sun*(a+b)*.5)*(b-a);
                }
                return exp(-_Sigma*mass);
            }
            struct CloudPass{float3 added;float through,opacityLit,samples;};
            CloudPass March92(float3 eye,float3 d,float3 sun,float2 uv,float limit)
            {
                CloudPass q;
                q.added=0.;q.through=1.;q.opacityLit=0.;q.samples=0.;
                if(d.y<.001)return q;
                float begin=max(0.,(1.18-eye.y)/d.y);
                float stop=min(limit,(3.61-eye.y)/d.y);
                if(stop<=begin)return q;
                int count=(int)round(_Slices);
                float ds=(stop-begin)/count,dt=ds*lerp(.5,HashBay(floor(uv*448.)),_Dither);
                float3 key=lerp(float3(1.31,.41,.138),float3(1.24,1.087,.902),smoothstep(-.04,.493,sun.y));
                float phase=.48+1.24*HGWeather(dot(d,sun),.685);
                [loop]for(int j=0;j<count;j++)
                {
                    float distanceK=begin+ds*j+dt;
                    float3 p=eye+d*distanceK;
                    float density=Shape92(p)*(1.-smoothstep(.72*limit,limit,distanceK));
                    q.samples+=1.;
                    [branch]if(density>.0004)
                    {
                        float tr=exp(-_Sigma*density*ds);
                        float shadow=Shadow92(p,sun);
                        float b=saturate((p.y-1.18)/2.43);
                        float3 sky=lerp(float3(.126,.159,.24),float3(.778,.909,1.27),b);
                        float3 lit=key*phase*shadow+sky*(.41+.64*shadow);
                        float weight=q.through*(1.-tr);
                        q.added+=weight*lit;
                        q.opacityLit+=weight*shadow;
                        q.through*=tr;
                    }
                    if(q.through<_Stop)break;
                }
                return q;
            }
            float4 Frag(V i):SV_Target
            {
                int k=(int)round(_Inspect);
                if(k==4)
                {
                    float3 p=float3((i.uv.x-.5)*11.,_Level,(i.uv.y-.5)*11.);
                    return float4(Shape92(p).xxx,1.);
                }
                float3 ray=RayToSky(i.uv,28.),sun=LightInSky(_Elevation,8.);
                float3 eye=float3(0,.06,0.);
                SkyPass a=Atmosphere(eye+float3(0,R0,0),ray,sun,1.e5);
                float3 background=a.molecular+a.particle+a.direct;
                CloudPass q=March92(eye,ray,sun,i.uv,19.);
                if(k==1)return float4((1.-q.through).xxx,1.);
                if(k==2)return float4((q.opacityLit/max(.001,1.-q.through)).xxx,1.);
                if(k==3)return float4((q.samples/_Slices).xxx,1.);
                float3 col=background*q.through+q.added;
                return float4(ShowAir(SkyEdge(ray,sun,col)),1.);
            }
            ENDHLSL
        }
    }
}
