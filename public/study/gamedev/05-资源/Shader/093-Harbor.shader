Shader "HarborBook/093-Harbor"
{
    Properties
    {
        _Column ("Atmosphere transmission", 2D) = "white" {}
        _Volume ("Packed volume", 2D) = "white" {}
        _Seconds ("Weather time", Range(0,90)) = 12
        _Rain ("Rain", Range(0,1)) = 1
        _Fall ("Snowfall", Range(0,1)) = 0
        _Dust ("Blowing dust", Range(0,1)) = 0
        _Fog ("Mist", Range(0,1)) = 0.76
        _Cover ("Cloudiness", Range(0,1)) = 0.725
        _Elevation ("Solar elevation", Range(1,60)) = 16
        _Wet ("Water film", Range(0,1)) = 0.6669
        _Snow ("Snow pack", Range(0,1)) = 0
        _Flash ("Manual light event", Range(0,1)) = 0
        _Inspect ("0 Color 1 Rain 2 Snow 3 Wet 4 Cover 5 Fog 6 No pack", Range(0,6)) = 0
        _EV ("Exposure", Range(-3,3)) = 0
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
                float _Seconds;
                float _Rain;
                float _Fall;
                float _Dust;
                float _Fog;
                float _Cover;
                float _Elevation;
                float _Wet;
                float _Snow;
                float _Flash;
                float _Inspect;
                float _EV;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            #define _Carve .74
            #define _LightSteps 3.
            #define _Slices 27.
            #define _Sigma 4.82
            #define _Stop .016
            #define _Dither .23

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
                float shape=.72*r.x+.23*r.y+.05*r.z;
                float vertical=smoothstep(.0,.13,h)*(1.-smoothstep(.33,1.,h));
                float erosion=(1.-r.z)*_Carve*.106;
                float m=(shape+.38*(_Cover-.5)-.395-erosion-.185*h*h);
                return saturate(5.4*m)*vertical;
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
            float3 SunAxis()
            {
                return normalize(float3(-1.09,1,-.56));
            }
            void FrameLight(float3 Z,out float3 X,out float3 Y)
            {
                X=normalize(cross(float3(0,1,0),Z));
                Y=cross(Z,X);
            }
            float3 UvZ(float3 p)
            {
                float3 Z=-SunAxis(),X,Y;
                FrameLight(Z,X,Y);
                return float3(dot(X,p)/8+.5,dot(Y,p)/8+.5,(6+dot(p,Z))/12);
            }
            void Crate(float3 ro,float3 rd,float3 ctr,float3 halfSize,float material,
                       inout float dist,inout float3 n,inout float id)
            {
                float3 lo=(ctr-halfSize-ro)/rd;
                float3 hi=(ctr+halfSize-ro)/rd;
                float3 a=min(lo,hi),b=max(lo,hi);
                float t=max(a.x,max(a.y,a.z));
                if(t>0 && t<dist && t<min(b.x,min(b.y,b.z)))
                {
                    dist=t;
                    id=material;
                    float3 u=abs((ro+rd*t-ctr)/halfSize);
                    n=u.y>max(u.x,u.z)?float3(0,-sign(rd.y),0):
                      (u.x>u.z?float3(-sign(rd.x),0,0):float3(0,0,-sign(rd.z)));
                }
            }
            float DockScene(float3 ro,float3 rd,out float3 n,out float id)
            {
                float t=rd.y<-.0001?-ro.y/rd.y:999.;
                if(ro.z+rd.z*t>1.67||t<0.)t=999.;
                rd=sign(rd+1.e-12)*max(abs(rd),1.e-7);
                n=float3(0,1,0);
                id=0;
                Crate(ro,rd,float3(-1.76,.535,-.83),float3(.535,.535,.535),1,t,n,id);
                Crate(ro,rd,float3(-.76,.419,-.84),float3(.42,.419,.43),2,t,n,id);
                Crate(ro,rd,float3(-1.55,1.43,-.77),float3(.351,.36,.33),2,t,n,id);
                Crate(ro,rd,float3(.54,.26,-1.44),float3(.31,.26,.26),1,t,n,id);
                [unroll]for(int j=0;j<3;j++)
                {
                    Crate(ro,rd,float3(-1.66+j*1.53,.91,.81),float3(.094,.91,.095),3,t,n,id);
                    Crate(ro,rd,float3(-1.66+j*1.53,1.8,.81),float3(.134,.08,.134),2,t,n,id);
                }
                Crate(ro,rd,float3(-.13,1.42,.81),float3(1.85,.066,.083),3,t,n,id);
                Crate(ro,rd,float3(-.13,.71,.81),float3(1.85,.043,.065),3,t,n,id);
                [unroll]for(int k=0;k<4;k++)
                {
                    Crate(ro,rd,float3(1.23,.57,.45-k*.5),float3(.055,.57,.059),4,t,n,id);
                }
                Crate(ro,rd,float3(1.23,1.14,-.30),float3(.08,.05,.86),4,t,n,id);
                return t;
            }
            float3 DockColor(float3 p,float3 n,float id,float lit)
            {
                float3 c=float3(.56,.392,.247);
                if(id<.5)
                {
                    float freq=sin(141*p.z+.72*sin(6.7*p.x)+.92*sin(p.z*42));
                    float seam=smoothstep(.002,.013,abs(frac(p.z*2.3+.11)-.5));
                    c*=(.84+.035*freq+.09*sin(floor(p.z*2.3-.39)*25.7))*lerp(.29,1.,seam);
                }
                if(id>.5 && id<2.5)
                {
                    c=id<1.5?float3(.71,.21,.055):float3(.088,.37,.375);
                    float band=abs(frac(p.x*1.87+.17)-.5);
                    if(abs(n.x)>.5)band=abs(frac(p.z*2.02)-.5);
                    c=lerp(c,float3(.082,.054,.035),1-smoothstep(.024,.045,band));
                }
                if(id>2.5)c=id>3.5?float3(.24,.066,.031):float3(.127,.052,.03);
                return c;
            }

            float StormLines(float2 uv,float count,float t,float mode)
            {
                float2 q=uv*count;
                q.y*=mode<.5?.153:1.;
                q.x+=.14*q.y;
                q.y+=t;
                float2 id=floor(q),d=frac(q)-.5;
                float a=HashBay(id),b=HashBay(id+20.);
                if(mode<.5)
                {
                    d.x+=(a-.5)*.73+.34*d.y;
                    return smoothstep(.61,.83,b)*(1.-smoothstep(.014,.114,abs(d.x)))*(1.-smoothstep(.08,.48,abs(d.y)));
                }
                d.x+=.16*sin(t*.65+12.56*a);
                d+=float2(a-.5,b-.5)*.37;
                return smoothstep(.53,.91,b)*(1.-smoothstep(.014,.121,length(d)));
            }
            float StormRain(float2 uv)
            {
                float t=_Seconds;
                return _Rain*(.22*StormLines(uv,52.,t*15.,0)+.26*StormLines(uv+.111,79.,t*16.3,0)+.36*StormLines(uv+.298,36.,t*13.7,0));
            }
            float StormSnow(float2 uv)
            {
                float t=_Seconds;
                return _Fall*(.87*StormLines(uv,19.,t*2.6,1)+.37*StormLines(uv-.157,31.,t*2.1,1)+.27*StormLines(uv+.813,46.,t*2.2,1));
            }
            float3 DockResponse(float3 p,float3 n,float mid,float3 ray,float3 sun,float visibility,
                out float wet,out float snow)
            {
                float3 c=DockColor(p,n,mid,1.);
                float3 v=-ray;
                float raw=FbmBay(2.5*(p.xz+p.y*.712));
                float face=smoothstep(.33,.96,n.y);
                float allowSnow=face*(.66+.34*raw);
                snow=smoothstep(.0,.38,(_Snow*1.41+raw*.48-.49))*allowSnow;
                if(_Snow<.001||(int)round(_Inspect)==6)snow=0.;
                wet=saturate(_Wet*(.53+.55*face)*(.58+raw*.85))*(1.-snow);
                float rainAngle=saturate(dot(n,sun));
                float3 key=lerp(float3(1.46,.63,.23),float3(1.51,1.24,.885),smoothstep(2.,29.,_Elevation));
                float3 sky=lerp(float3(.235,.37,.518),float3(.237,.263,.352),_Cover);
                float3 lit=sky*(.58+.42*face)+key*rainAngle*visibility;
                c=lerp(c*(1.-wet*.46),float3(.941,.923,.895),snow);
                float3 R=reflect(ray,n);
                float edge=.055+.945*pow(1.-saturate(dot(v,n)),5.);
                float puddle=smoothstep(.29,.78,raw)*wet;
                c=c*lit;
                c+=wet*edge*sky*(.73+.86*puddle);
                c+=puddle*key*visibility*pow(saturate(dot(R,sun)),36.);
                return c;
            }
            float3 Mist93(float3 c,float z)
            {
                float fog=1.-exp(-(_Fog*.046+_Dust*.062)*z);
                float3 mist=lerp(float3(.381,.467,.556),float3(.964,.457,.153),_Dust);
                return lerp(c,mist,fog);
            }
            float3 WeatherColor(float2 uv,float3 ro,float3 d,out float dist)
            {
                float3 sun=LightInSky(_Elevation,8.);
                float3 n;float id;float hazePath=0.;
                float z=DockScene(ro,d,n,id);
                float wet=0,snow=0,strength=pow(saturate(1.-_Cover),1.39)*1.94;
                float3 c;
                if(z<900.)
                {
                    float3 p=ro+d*z;
                    float3 tempN;float tempI;
                    float ds=DockScene(p+.01*n,sun,tempN,tempI);
                    float t=ds<80.?.12:1.;
                    c=DockResponse(p,n,id,d,sun,strength*t,wet,snow);
                    dist=z;
                    c=Mist93(c,z);hazePath=z;
                    c+=_Flash*float3(.37,.428,.63)*(.16+.84*saturate(n.y));
                }
                else
                {
                    float3 eye=float3(0,.06,0.);
                    SkyPass a=Atmosphere(eye+float3(0,R0,0),d,sun,1.e5);
                    float3 background=a.molecular+a.particle+a.direct;
                    CloudPass q=March92(eye,d,sun,uv,19.);
                    c=SkyEdge(d,sun,background*q.through+q.added);
                    dist=d.y<-.0001?min(260.,-(ro.y+.52)/d.y):1000.;
                    float fogDist=d.y<0?min(dist,56.):(d.y<.066?45.:max(5.,39.-d.y*76.));
                    c=Mist93(c,fogDist);hazePath=fogDist;
                    c+=_Flash*float3(.75,.86,1.14)*(.32+.68*q.through);
                }
                float rain=StormRain(uv),flakes=StormSnow(uv);
                float veil=NoiseBay(uv*float2(3.7,23.)+float2(-_Seconds*.75,.018*_Seconds));
                c+=_Dust*veil*float3(.188,.097,.023);
                c=lerp(c,float3(.746,.891,.989),saturate(rain));
                c=lerp(c,float3(1.22,1.29,1.48),saturate(flakes));
                int mode=(int)round(_Inspect);
                if(mode==1)c=rain.xxx;
                if(mode==2)c=flakes.xxx;
                if(mode==3)c=wet.xxx;
                if(mode==4)c=snow.xxx;
                if(mode==5)c=(1.-exp(-hazePath*(_Fog*.046+_Dust*.062))).xxx;
                return c;
            }
            float4 Frag(V i):SV_Target
            {
                float3 ro=float3(.35,1.95,-4.47);
                float t;float3 col=WeatherColor(i.uv,ro,RayToSky((i.uv-.5)*.722+.5,-4.75),t);
                return float4(ShowAir(col),1.);
            }
            ENDHLSL
        }
    }
}
