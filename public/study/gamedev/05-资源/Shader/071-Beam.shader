Shader "HarborBook/071-Beam"
{
    Properties
    {
        _Key ("Lamp", Range(0,4)) = 1.6
        _Fill ("Window fill", Range(0,4)) = 0.53
        _Bay ("Sky", Range(0,4)) = 0.65
        _Neutral ("Neutral blend", Range(0,1)) = 0
        _Density ("Extinction per m", Range(0,1)) = 0.28
        _Albedo ("Scattering fraction", Range(0,1)) = 0.85
        _G ("Phase", Range(-.8,.8)) = 0.53
        _Steps ("Steps", Range(3,96)) = 40
        _Jitter ("Jitter", Range(0,1)) = 1
        _Occlude ("Window shadow", Range(0,1)) = 1
        _LampGlow ("Lamp scatter", Range(0,1)) = 1
        _View ("0 Mix 1 In scatter 2 T", Range(0,2)) = 0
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
                float _Key;
                float _Fill;
                float _Bay;
                float _Neutral;
                float _Density;
                float _Albedo;
                float _G;
                float _Steps;
                float _Jitter;
                float _Occlude;
                float _LampGlow;
                float _View;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float HashBook(float2 p)
            {
                float3 a=frac(p.xyx*float3(.1031,.103,.0973));
                a+=dot(a,a.yzx+33.33);
                return frac((a.x+a.y)*a.z);
            }
            float2 SpinBook(float2 p,float a)
            {
                return float2(dot(p,float2(cos(a),-sin(a))),dot(p,float2(sin(a),cos(a))));
            }
            float BoxBook(float3 p,float3 b)
            {
                float3 q=abs(p)-b;
                return length(max(q,0))+min(max(q.x,max(q.y,q.z)),0);
            }
            float TubeBook(float2 p,float2 b)
            {
                float2 q=abs(p)-b;
                return length(max(q,0))+min(0,max(q.x,q.y));
            }
            float2 MergeBook(float2 a,float d,float id)
            {
                return a.x<d?a:float2(d,id);
            }
            float2 Cabin(float3 p)
            {
                float2 hit=float2(20,0);
                float3 q=p-float3(.55,1.07,1.38);
                float r=length(q.xy);
                float hole=1.04;
                hit=MergeBook(hit,max(abs(q.z)-.08,hole-r),1);
                hit=MergeBook(hit,length(float2(r-hole,q.z+.075))-.062,2);
                hit=MergeBook(hit,length(float2(r-hole-.095,q.z+.075))-.026,2);
                hit=MergeBook(hit,max(min(abs(q.x-.1),abs(q.y-.282))-.021,abs(q.z)-.05),2);
                hit=MergeBook(hit,abs(p.y+.075)-.075,3);
                hit=MergeBook(hit,abs(p.x+2.12)-.05,1);
                hit=MergeBook(hit,BoxBook(p-float3(-1.04,2.34,.97),float3(1,.044,.265)),3);
                hit=MergeBook(hit,BoxBook(p-float3(-1.06,.70,1.27),float3(.047,1.75,.135)),2);
                hit=MergeBook(hit,BoxBook(p-float3(-1.69,.68,1.21),float3(.08,1.75,.1)),2);
                float3 s=p-float3(-.52,0,-.02);
                r=length(s.xz);
                float2 cyl=float2(r,s.y);
                float base=TubeBook(cyl-float2(0,.1),float2(.33-.08*s.y,.095))-.009;
                base=min(base,TubeBook(cyl-float2(0,.224),float2(.264,.04))-.015);
                base=min(base,TubeBook(cyl-float2(0,.85),float2(.333,.044))-.012);
                base=min(base,TubeBook(cyl-float2(0,.98),float2(.254-.48*(s.y-.93),.11))-.006);
                base=min(base,TubeBook(cyl-float2(0,1.118),float2(.181,.035))-.01);
                base=min(base,TubeBook(cyl-float2(0,1.17),float2(.053,.05)));
                base=min(base,max(length(float2(length(s.xy-float2(0,1.17))-.255,s.z))-.016,1.156-s.y));
                base=min(base,length(float2(r-.33,s.y-.063))-.016);
                base=min(base,length(float2(r-.325,s.y-.15))-.013);
                base=min(base,length(float2(r-.27,s.y-.21))-.009);
                base=min(base,length(float2(r-.328,s.y-.826))-.015);
                base=min(base,length(float2(r-.328,s.y-.878))-.01);
                base=min(base,length(float2(r-.237,s.y-.965))-.014);
                hit=MergeBook(hit,base,4);
                float bars=TubeBook(float2(length(abs(s.xz)-float2(.218,.125)),s.y-.545),float2(.019,.298));
                bars=min(bars,TubeBook(float2(length(float2(abs(s.x)-.3,s.z)),s.y-.595),float2(.024,.39)));
                hit=MergeBook(hit,bars,4);
                float shell=TubeBook(cyl-float2(0,.54),float2(.209+.022*cos((s.y-.54)*9),.255))-.022;
                hit=MergeBook(hit,shell,5);
                float seams=min(min(abs(s.y-.38),abs(s.y-.72)),abs(s.y-.54));
                hit=MergeBook(hit,length(float2(r-(.245+.017*cos((s.y-.54)*9)),seams))-.009,4);
                float3 pile=p-float3(.61,0,-.26);
                pile.xz=SpinBook(pile.xz,.145);
                float3 size=float3(.487,.063,.367);
                [unroll] for(int j=0;j<3;j++)
                {
                    float3 b=pile;
                    b.y-=.073+j*.145;
                    b.x+=.038*j;
                    b.xz=SpinBook(b.xz,-j*.14);
                    hit=MergeBook(hit,BoxBook(b,size-float3(.012,0,.01))-.004,6);
                    hit=MergeBook(hit,BoxBook(float3(b.x,abs(b.y)-.063,b.z),float3(size.x,.006,size.z))-.004,7+j);
                    hit=MergeBook(hit,BoxBook(b-float3(-size.x+.014,0,0),float3(.015,.062,size.z))-.005,7+j);
                }
                float3 bot=p-float3(1.325,0,.32);
                float rb=length(bot.xz);
                float bottle=TubeBook(float2(rb,bot.y-.345),float2(.165,.292))-.045;
                bottle=min(bottle,length(float2(rb,bot.y-.642))-.196);
                bottle=min(bottle,TubeBook(float2(rb,bot.y-.87),float2(.075,.205)));
                bottle=min(bottle,TubeBook(float2(rb,bot.y-1.047),float2(.091,.026)));
                hit=MergeBook(hit,bottle,10);
                hit=MergeBook(hit,TubeBook(float2(rb,bot.y-1.12),float2(.071,.05)),11);
                float3 c=p-float3(-1.4,0,.37);
                float cr=length(c.xz);
                hit=MergeBook(hit,TubeBook(float2(cr,c.y-.31),float2(.187,.287))-.019,12);
                hit=MergeBook(hit,TubeBook(float2(cr,c.y-.634),float2(.214,.025))-.01,4);
                hit=MergeBook(hit,length(float2(cr-.2,abs(c.y-.35)-.16))-.016,4);
                return hit;
            }
            float3 CabinN(float3 p,float eps)
            {
                float2 d=float2(eps,0);
                return normalize(float3(Cabin(p+d.xyy).x-Cabin(p-d.xyy).x,
                    Cabin(p+d.yxy).x-Cabin(p-d.yxy).x,
                    Cabin(p+d.yyx).x-Cabin(p-d.yyx).x)+1e-7);
            }
            float2 WalkCabin(float3 ro,float3 rd)
            {
                float t=.07;
                [loop] for(int j=0;j<112;j++)
                {
                    float3 p=ro+t*rd;
                    if (p.z>1.59 || t>8) break;
                    float2 hit=Cabin(p);
                    if(hit.x<.0012) return float2(t,hit.y);
                    t+=hit.x*.88;
                }
                return float2(8,0);
            }
            void ShotBook(float2 uv,out float3 ro,out float3 rd)
            {
                ro=float3(.085,1.17,-3.05);
                float3 z=normalize(float3(-.012,-.15,1));
                float3 x=normalize(cross(float3(0,1,0),z));
                rd=normalize(z*1.02+(uv.x-.5)*x+(uv.y-.5)*cross(z,x));
            }
            float3 NightBay(float3 d)
            {
                float2 p=d.xy/d.z;
                float2 sun=p-float2(.244,.001);
                float3 sky=lerp(float3(1.05,.46,.26),float3(.036,.22,.52),smoothstep(-.105,.155,p.y));
                sky+=float3(.36,.47,.41)*exp(-50*abs(p.y+.035));
                sky+=float3(.67,.23,.05)*exp(-16*length(sun));
                sky+=float3(.38,.42,.36)*smoothstep(.026,.032,p.y)*exp(-70*abs(.073-p.y+.015*sin(17*p.x)+.004*cos(100*p.x)));
                sky+=float3(3,1.1,.24)*(1-smoothstep(.025,.026,length(sun)));
                float island=-.089+.011*sin(p.x*41)+.006*cos(p.x*86)+.005*sin(p.x*164);
                float x=abs(p.x-.185);
                float y=p.y+.103;
                bool tower=(x<.013-.05*y && y<.097 && y>0)||(x<.016 && y>.085 && y<.089)||(x<.016 && y>.102 && y<.119-x);
                if(p.y<island || tower) sky=float3(.012,.06,.105);
                if(x<.008 && abs(y-.096)<.0042) sky=float3(4,2.5,.9);
                if(p.y<-.105)
                {
                    float wave=.45+.20*sin(663*p.y+1.9*sin(116*p.x))+ .12*cos(324*p.y+1.1*sin(57*p.x));
                    sky=float3(.025,.15,.23)*(.46+wave*.52)+float3(.76,.51,.25)*wave*exp(-22*abs(p.x-.24+.014*sin(400*p.y)));
                }
                return sky;
            }
            float3 ShadeCabin(float3 p,float3 n,float id,float3 rd)
            {
                float3 lamp=float3(-.52,.55,-.02);
                float3 toLight=lamp-p;
                float d=length(toLight);
                float3 l=toLight/max(.001,d);
                float3 w=normalize(float3(.3,.64,.92));
                float3 key=float3(1,.392,.106)*_Key;
                float3 fill=lerp(float3(.29,.57,.9),float3(.64,.61,.56),_Neutral)*_Fill;
                key=lerp(key,float3(.85,.8,.7)*_Key,_Neutral);
                float3 c=float3(.32,.107,.048);
                float rough=.57;
                if(id==1 || id==3)
                {
                    float2 u=id==1?p.xy:p.xz;
                    if(id==3) u=u.yx;
                    float fine=sin(153*u.x+sin(u.y*4.5+sin(u.x*26))*2);
                    float j=floor((u.x+.023)*3.2);
                    float groove=1-smoothstep(.466,.498,abs(frac((u.x+.023)*3.2)-.5));
                    c*= (.63+.38*HashBook(j.xx))*(.43+.57*groove)*(.91+.09*fine);
                }
                if(id==2) {c=float3(.066,.035,.021);rough=.4;}
                if(id==4) {c=float3(.207,.079,.021);rough=.2;}
                if(id==5)
                {
                    float stripe=.95+.05*sin(213*p.y);
                    return (float3(.29,.124,.031)+key*(.8+7*exp(-abs(p.y-.55)*6)))*stripe;
                }
                if(id==6) {c=float3(.77,.55,.31)*(.86+.14*sin(p.y*380));}
                if(id==7)c=float3(.21,.038,.018);
                if(id==8)c=float3(.03,.17,.16);
                if(id==9)c=float3(.43,.094,.035);
                if(id==10){c=float3(.023,.19,.17);rough=.12;}
                if(id==11)c=float3(.4,.18,.061);
                if(id==12)c=float3(.035,.153,.144);
                if(id>=7 && id<=9)
                {
                    float2 b=SpinBook(p.xz-float2(.61,-.26),.145);
                    b.x+=.038*(id-7);
                    b=SpinBook(b,-(id-7)*.14);
                    float f=max(abs(b.x)/.487,abs(b.y)/.367);
                    float gold=max(1-smoothstep(.009,.022,abs(f-.84)),1-smoothstep(.009,.02,abs(f-.78)));
                    float border=smoothstep(.805,.84,f);
                    float stamp=length(b*float2(.76,1));
                    gold=max(gold,max(1-smoothstep(.003,.007,abs(stamp-.121)),1-smoothstep(.003,.007,abs(stamp-.078))));
                    gold=max(gold,(1-smoothstep(.002,.006,min(abs(b.x),abs(b.y))))*(1-smoothstep(.1,.18,stamp)));
                    gold=max(gold,step(.28,abs(b.x))*step(.19,abs(b.y))*border);
                    c=lerp(c*(.84+.16*HashBook(floor(b*360))),float3(.96,.483,.123),gold);
                }
                if(id==10 && abs(p.y-.46)<.125)c=lerp(float3(.56,.393,.189),float3(.11,.075,.045),step(.088,abs(p.y-.46)));
                float ao=0;
                [unroll] for(int j=1;j<=4;j++)
                {
                    float s=.028*j*j;
                    ao+=saturate(1-Cabin(p+n*s).x/s)*.175;
                }
                float3 v=-rd;
                float3 h=normalize(v+l);
                float shine=pow(saturate(dot(n,h)),lerp(95.,7.,rough));
                float rim=pow(saturate(1-dot(n,v)),4);
                float shadow=1;
                if(id!=4 && d>.46)
                {
                    float s=.012;
                    [loop] for(int j=0;j<22;j++)
                    {
                        if(s>d-.39) break;
                        float hShade=Cabin(p+n*.006+l*s).x;
                        shadow=min(shadow,saturate(6*hShade/s));
                        if(shadow<.008)break;
                        s+=clamp(hShade,.006,.23);
                    }
                }
                float3 direct=(c*saturate(dot(n,l))+.23*shine*(1-rough))*key/(d*d+.27);
                float3 bounce=c*(float3(.08,.07,.07)+fill*(.43+.44*n.y+.44*saturate(dot(n,w))));
                float3 edge=(.06+rim)*fill*(1-rough)*(.18+.8*saturate(dot(n,w)));
                float3 spark=(id==10||id==4)?fill*.9*pow(saturate(dot(n,normalize(w+v))),75):0;
                float3 refl=reflect(rd,n);
                float strip=pow(saturate(1-abs(refl.x+.55)),29)*smoothstep(-.45,.15,refl.y);
                if(id==4||id==10||id==2)
                    spark+=float3(.98,.68,.34)*(strip*.82+.07*pow(saturate(1-abs(refl.y)),8))+.12*c*fill;
                return (direct*(.14+.86*shadow)+bounce*.64+edge+spark)*(1-ao);
            }

            float Aperture(float3 p,float3 s)
            {
                if(p.z>=1.38)return 1;
                float3 hit=p+s*((1.38-p.z)/s.z);
                float2 q=hit.xy-float2(.55,1.07);
                float frame=1.-smoothstep(.98,1.02,length(q));
                float bars=min(abs(q.x-.1),abs(q.y-.282));
                return frame*smoothstep(.018,.032,bars);
            }
            float PhaseHG(float u,float g)
            {
                float v=max(1.e-4,1+g*g-2*g*u);
                return (1.-g*g)/max(.00001,12.56637061*v*sqrt(v));
            }
            float3 Veil(float3 ro,float3 rd,float endpoint,float2 uv,out float T)
            {
                float3 s=normalize(float3(.43,.32,1));
                int steps=(int)round(_Steps);
                float stepD=endpoint/steps;
                float noise=lerp(.5,HashBook(floor(uv*448)+.13),_Jitter);
                float3 scatter=0;
                T=1;
                [loop]for(int k=0;k<steps;k++)
                {
                    float3 p=ro+rd*(k+noise)*stepD;
                    float sigma=_Density;
                    float tau=exp(-sigma*stepD);
                    float sunMask=lerp(1.,Aperture(p,s),_Occlude);
                    float fromWindow=max(0,(1.38-p.z)/s.z);
                    float3 source=float3(.017,.023,.039)+sunMask*float3(4.7,2.86,1.37)*
                         PhaseHG(dot(rd,s),_G)*exp(-sigma*fromWindow);
                    float3 toLamp=float3(-.52,.55,-.02)-p;
                    float r=max(length(toLamp),.20);
                    source+=_LampGlow*float3(.63,.19,.034)*exp(-sigma*r)*
                         PhaseHG(dot(rd,toLamp/r),_G)/(r*r+.032);
                    scatter+=T*(1.-tau)*_Albedo*source;
                    T*=tau;
                }
                return scatter;
            }
            half4 Frag(V i):SV_Target
            {
                float3 ro,rd;
                ShotBook(i.uv,ro,rd);
                float2 hit=WalkCabin(ro,rd);
                float3 p=ro+rd*hit.x;
                float3 c=NightBay(rd)*_Bay;
                if(hit.y>.5)c=ShadeCabin(p,CabinN(p,.0016),hit.y,rd);
                float z=min(hit.x,(1.38-ro.z)/max(.001,rd.z));
                float trans;
                float3 S=Veil(ro,rd,z,i.uv,trans);
                if(_View>1.5)return half4(trans.xxx,1);
                if(_View>.5)c=S;
                else c=c*trans+S;
                return half4(c/(1.+c),1);
            }
            ENDHLSL
        }
    }
}
