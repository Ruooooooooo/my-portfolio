Shader "HarborBook/089-Pool"
{
    Properties
    {
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Waves ("0 Sine 1 Gerstner 2 Five", Range(0,2)) = 2
        _Gain ("Height multiplier", Range(0,3)) = 0.31
        _Depth ("Depth metres", Range(.2,16)) = 3
        _Chop ("Horizontal factor", Range(0,2.4)) = 0.74
        _Seconds ("Time", Range(0,60)) = 0.5
        _Clock ("Animate", Range(0,1)) = 0
        _Ior ("Index of water", Range(1.01,1.55)) = 1.333
        _Floor ("Bottom depth metres", Range(.9,12)) = 1.63
        _Ext ("Extinction multiplier", Range(0,3)) = 1
        _Light ("Caustic light", Range(0,2)) = 0.71
        _Inspect ("0 Look 1 Reflect 2 Refract 3 F 4 T 5 d 6 Straight 7 Vert 8 Caustic 9 Schlick", Range(0,9)) = 0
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
                float _Bench;
                float _Waves;
                float _Gain;
                float _Depth;
                float _Chop;
                float _Seconds;
                float _Clock;
                float _Ior;
                float _Floor;
                float _Ext;
                float _Light;
                float _Inspect;
            CBUFFER_END


            struct V
            {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                float3 p:TEXCOORD1;
                float3 n:TEXCOORD2;
                float3 view:TEXCOORD3;
                float4 data:TEXCOORD4;
                
            };

            void AddTrain(float2 uv,float2 index,float amp,float t,float q,
                          inout float3 d,inout float3 dx,inout float3 dz)
            {
                float2 axis=normalize(index);
                float k=6.2831853*length(index)/24.;
                float omega=sqrt(9.81*k*tanh(k*_Depth));
                float theta=6.2831853*dot(index,uv)-omega*t;
                float c=cos(theta),s=sin(theta),A=amp*_Gain;
                d+=A*float3(q*axis.x*c,s,q*axis.y*c);
                float3 dp=A*k*float3(-q*axis.x*s,c,-q*axis.y*s);
                dx+=dp*axis.x;dz+=dp*axis.y;
            }
            void Surface(float2 uv,inout float3 p,inout float3 n)
            {
                float3 dx=float3(1,0,0),dz=float3(0,0,1),d=0;
                float q=_Waves<.5?0.:_Chop;
                float t=lerp(_Seconds,_Time.y,_Clock);
                AddTrain(uv,float2(2,1),.355,t,q,d,dx,dz);
                if(_Waves>1.5)
                {
                    AddTrain(uv,float2(1,-3),.169,t,q,d,dx,dz);
                    AddTrain(uv,float2(4,3),.113,t,q,d,dx,dz);
                    AddTrain(uv,float2(-6,4),.058,t,q,d,dx,dz);
                    AddTrain(uv,float2(3,9),.036,t,q,d,dx,dz);
                }
                p+=d;
                n=normalize(cross(dz,dx));
            }
            float4 BayBench(float3 p,float3 eye,float3 aim,float lens)
            {
                float3 f=normalize(aim-eye);
                float3 r=normalize(cross(float3(0,1,0),f));
                float3 up=cross(f,r);
                float3 d=p-eye;float z=dot(d,f);
                return float4(lens*float2(dot(d,r),dot(d,up)),z-.08,z);
            }
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0,float3 n:NORMAL,float4 data:COLOR)
            {
                V o;
                o.uv=uv;o.data=data;
                Surface(uv,p,n);
                o.p=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                float3 eye=GetCameraPositionWS();
                o.pos=TransformWorldToHClip(o.p);
                if(_Bench>.5)
                {
                    int k=(int)round(_Bench);
                    eye=k==1?float3(1.3,5.72,-5.2):(k==2?float3(0.11,1.19,-7.04):float3(0.61,8.31,-1.01));
                    float3 aim=k==1?float3(0,0,0.5):(k==2?float3(0,0,1.03):float3(0,0,0));
                    o.pos=BayBench(o.p,eye,aim,k==1?2.06:(k==2?2.48:2.42));
                }
                o.view=eye-o.p;
                return o;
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

            float3 SeaSun(){return normalize(float3(.176,.31,1.));}
            float3 SeaSky(float3 v)
            {
                float3 sky=lerp(float3(1.,.716,.451),float3(.15,.417,.673),smoothstep(-.033,.46,v.y));
                float d=saturate(dot(SeaSun(),v));
                return sky+float3(.87,.473,.153)*(pow(d,32.)*.84+pow(d,540.)*3.76);
            }
            float3 SeaTone(float3 c){return saturate(c*(1.24+.67*c)/(1.+.76*c+.694*c*c));}

            float FApprox(float nv,float ior)
            {
                float r=(ior-1.)/(ior+1.);
                return r*r+(1.-r*r)*pow(1.-saturate(nv),5.);
            }
            float FDielectric(float nv,float ior)
            {
                float a=saturate(nv);
                float b=sqrt(max(0.,1.-(1.-a*a)/(ior*ior)));
                float s=(a-ior*b)/max(1.e-5,a+ior*b);
                float q=(ior*a-b)/max(1.e-5,ior*a+b);
                return .5*(s*s+q*q);
            }
            float3 TransSea(float d,float mult)
            {
                return exp(-float3(.63,.221,.096)*max(d,0.)*mult);
            }
            float3 SeaLight(float3 source,float3 through)
            {
                float3 haze=float3(.021,.257,.301);
                return source*through+haze*(1.-through);
            }
            float TileBorder(float2 uv,float sz)
            {
                float2 r=abs(frac(uv)-.5);
                return smoothstep(.5-sz,.5,max(r.x,r.y));
            }
            float3 Bottom(float2 p)
            {
                float2 q=p*.98;
                float2 id=floor(q);
                float f=HashBay(id);
                float3 c=lerp(float3(.557,.389,.205),float3(.812,.673,.437),f);
                float mask=TileBorder(q,.026);
                c=lerp(c,float3(.086,.072,.068),mask);
                float r=length(p-float2(.43,.96));
                float a=atan2(p.y-.96,p.x-.43);
                float tri=abs(frac(a*2.54648)-.5)*.43;
                float star=step(.25+tri,r)*step(r,.996-1.51*tri);
                float ring=1.-smoothstep(.03,.057,min(abs(r-1.057),abs(r-.23)));
                float3 pigment=lerp(float3(.062,.267,.232),float3(.953,.402,.086),max(star,ring));
                c=lerp(c,pigment,1.-smoothstep(1.137,1.153,r));
                c*=.81+.265*FbmBay(p*3.4);
                return c;
            }
            float3 Horizon(float3 d)
            {
                float3 c=SeaSky(d);
                float x=d.x;
                float q=.054+.17*NoiseBay(float2(x*5.7,.446))+.045*NoiseBay(float2(x*21.1,4.276));
                if(d.y<q)c=lerp(float3(.025,.061,.089),float3(.287,.304,.326),saturate((d.y+.049)*5.3));
                if(abs(x+.223)<.02 && d.y<.267)c=float3(.136,.068,.04);
                if(abs(x+.223)<.024 && abs(d.y-.264)<.01)c=float3(1.616,.592,.143);
                return c;
            }
            float Caustic(float2 p,float t)
            {
                float m=FbmBay(p*.97+float2(-.131,.256)*t);
                float cut=abs(frac(m*3.1+.24*sin(p.y*1.4+t*.37))-.5);
                return (1.-smoothstep(.01,.128,cut))*(.44+.56*NoiseBay(p*2.));
            }
            float4 Frag(V i):SV_Target
            {
                float3 n=normalize(i.n),v=normalize(i.view);
                int k=(int)round(_Inspect);
                if(n.y<0.)n=-n;
                float nv=saturate(dot(n,v));
                float3 reflectColor=Horizon(reflect(-v,n));
                float3 T=refract(-v,n,1./_Ior);
                if(k==6)T=-v;
                float D=max(0.,i.p.y+_Floor);
                float dist=D/max(.02,-T.y);
                float2 cell=i.p.xz+dist*T.xz;
                float3 surface=Bottom(cell);
                float3 tint=TransSea(k==7?D:dist,_Ext);
                float pattern=Caustic(cell,lerp(_Seconds,_Time.y,_Clock));
                float3 illumination=float3(1.,.893,.726)*TransSea(D/.85,.42*_Ext)*(.92+_Light*pattern);
                float3 underwater=SeaLight(surface*illumination,tint);
                float F=k==9?FApprox(nv,_Ior):FDielectric(nv,_Ior);
                float3 c=lerp(underwater,reflectColor,F);
                if(k==1)c=reflectColor;
                if(k==2)c=underwater;
                if(k==3)return float4(F.xxx,1);
                if(k==4)return float4(tint,1);
                if(k==5)return float4(saturate(dist*.16667).xxx,1);
                if(k==8)return float4(pattern.xxx,1);
                return float4(SeaTone(c),1);
            }
            ENDHLSL
        }
    }
}
