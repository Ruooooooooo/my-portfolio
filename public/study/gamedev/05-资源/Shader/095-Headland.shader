Shader "HarborBook/095-Headland"
{
    Properties
    {
        _Detail ("Detail", Range(0,1)) = 1
        _Dusk ("Dusk", Range(0,1)) = 0.46
        _Pan ("Right", Range(-.1,.1)) = 0
        _Inspect ("0 Art 1 Signal 2 Depth 3 Shapes", Range(0,3)) = 0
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
                float _Detail;
                float _Dusk;
                float _Pan;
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
            float Peak(float x,float a,float w){return saturate(1.-abs(x-a)/w);}
            float Ribbon(float x,float a,float w){return 1.-smoothstep(w-.0009,w+.0009,abs(x-a));}
            float2 RotPlate(float2 p,float r){return float2(p.x*cos(r)-p.y*sin(r),p.y*cos(r)+p.x*sin(r));}
            float Ridges(float x,int layer)
            {
                float t=layer*11.17;
                float h=FbmBay(float2(4.2*x+t,t))*.187+_Detail*.046*FbmBay(float2(27.*x,t));
                h+=_Detail*.018*NoiseBay(float2(152.*x,t));
                if(layer==0)h+=.148*Peak(x,.302,.18)+.086*Peak(x,.144,.214)+.124*Peak(x,.883,.35);
                if(layer==1)h+=.13*Peak(x,.154,.21)+.075*Peak(x,.931,.17);
                return .422+h-layer*.058;
            }
            float3 BayPrint(float2 uv,out float signal,out float dep,out float shape)
            {
                float2 p=uv+float2(_Pan,0);
                float x=p.x,y=p.y;
                signal=0;dep=.04;shape=4;
                float3 navy=float3(.013,.034,.071);
                float3 vermilion=float3(1.,.115,.036);
                float3 glow=float3(1.,.628,.259);
                float3 light=float3(1.,.869,.577);
                float3 high=lerp(float3(.063,.43,.545),float3(.031,.044,.125),_Dusk);
                float3 low=lerp(float3(1.,.844,.573),float3(1.,.324,.114),_Dusk);
                float3 c=lerp(low,high,smoothstep(.51,1.09,y));
                float halo=distance(p,float2(.716,.762));
                c+=float3(.499,.228,.079)*exp(-12.*halo);
                float n=FbmBay(p*float2(3.,36.)+p.yx);
                float vap=smoothstep(.47,.74,n)*smoothstep(.48,.94,y);
                c=lerp(c,1.13*low,vap*(_Detail*.47+.18));
                if(halo<.093){c=light+float3(.36,.14,.073);shape=6;}
                float air=FbmBay(p*float2(2.,38.));
                c=lerp(c,low,.68*smoothstep(.54,.83,air)*(1.-smoothstep(.721,.96,y))*_Detail);
                [unroll]for(int i=0;i<3;i++)
                {
                    float yTop=Ridges(x,i);
                    if(y<yTop)
                    {
                        float cliff=FbmBay(p*float2(45.,5.)+p.y*6.);
                        float3 layer=lerp(float3(.168,.259,.284),navy,i*.48);
                        layer=lerp(layer,low,.13*(2-i));
                        layer*=.899+.247*cliff*_Detail;
                        c=lerp(layer,low,.62*saturate((yTop-y)*5.)*(i==2?.28:1.));
                        dep=.154+i*.101;shape=3-i*.5;
                    }
                }
                float horizon=.434;
                float below=horizon-y;
                float wave=FbmBay(float2(19.*x,226.*y)+.65*sin(3.14*x*5.));
                float shine=saturate(1.-abs(x-.716+.16*(wave-.5))/(.088+.5*max(0,below)));
                if(below>0.)
                {
                    float v=pow(saturate(1.-below*2.18),1.74);
                    c=lerp(float3(.018,.072,.118),float3(.209,.48,.507),v);
                    c=lerp(c,low,.42*pow(v,4.));
                    c*=.98+_Detail*(wave-.5)*1.2;
                    float mirror=saturate(shine+.06);
                    c=lerp(c,glow,mirror*v*(.4+_Detail*.2));
                    c+=glow*mirror*(.26+.74*_Detail)*smoothstep(.39,.65,wave)*1.47;
                    dep=.4+.58*below;shape=2.+v;
                }
                float cliffY=.442-.17*x+.083*FbmBay(float2(x*9.3,5.))+.044*Peak(x,.33,.161);
                float baseLine=.314+.059*x+.003*wave;
                bool island=x<.517-.08*saturate((y-baseLine)*15.);
                if(island&&y<cliffY&&y>baseLine)
                {
                    c=navy*(.43+.58*FbmBay(float2(x*57,y*11)));
                    if(y>cliffY-.026)c+=float3(.018,.082,.046);
                    dep=.581;shape=1;
                }
                if(x<.52&&y<baseLine&&y>baseLine-.13-.04*wave)
                    c=lerp(c,navy,smoothstep(.1,.68,wave)*saturate(1.-(baseLine-y)*7.69)*smoothstep(.002,.067,.521-x+(.5-wave)*.036));
                if(x<.44444&&x>.03704)
                {
                    float cell=floor(x*27.);
                    float2 q=float2(frac(x*27.)-.5,y-cliffY+.021);
                    q.y=y-(.426-.056*x+.036*HashBay(float2(cell,3.)));
                    if(abs(q.x)<.48&&q.y>-.016&&q.y<.064-.035*abs(q.x))
                    {
                        c=q.y>.041?navy*.83:lerp(navy,glow,.06+.246*HashBay(float2(cell,9.)));
                        if(abs(q.x)<.13&&abs(q.y-.021)<.007&&_Detail>.4)c=glow;
                        dep=.61;shape=1.5;
                    }
                }
                float2 u=p-float2(.314,.46);float ax=abs(u.x);
                float w=.044-.089*u.y;
                if(ax<w&&u.y>-.022&&u.y<.224)
                {
                    float a=u.x/w;
                    float3 paint=lerp(float3(.924,.788,.577),vermilion,step(.091,u.y)*step(u.y,.14));
                    float lit=smoothstep(-.33,.42,a);
                    c=lerp(navy*1.4+paint*.102,paint,(.828+.138*a)*lit);
                    if(abs(u.x-.012)<.004&&abs(frac(u.y*17.+.3)-.5)<.097&&_Detail>.3)c=navy;
                    signal=step(.091,u.y)*step(u.y,.14);
                    dep=.619;shape=lit>.44?4:1;
                }
                if((ax<.041&&u.y>.214&&u.y<.224)||
                   (ax<.024&&u.y>.224&&u.y<.265)||
                   (ax<.035&&u.y>.261&&u.y<.292-.88*ax)||
                   (ax<.0018&&u.y>.287&&u.y<.312))
                {
                    c=navy*.5;dep=.619;shape=1;
                    if(u.y>.23&&u.y<.257&&ax<.02){c=glow*2.;signal=1;shape=6;}
                    if(ax<.0025||abs(ax-.018)<.0018){c=navy;signal=0;}
                }
                if(ax<.042&&u.y>.223&&u.y<.244&&_Detail>.35)
                    if((ax>.025&&abs(frac(u.x*84.)-.5)<.095)||abs(u.y-.242)<.0015)c=navy;
                // An outbound boat and its two sails.
                float2 b=p-float2(.692,.26);
                if(b.y<-.009&&b.y>-.13&&abs(b.x+.04*(wave-.5))<.092)
                    c=lerp(c,navy,.77*smoothstep(.29,.68,wave)*saturate(1.+b.y*7.));
                if(abs(b.x)<.082+b.y*.58&&b.y<.017&&b.y>-.012){c=navy*.47;dep=.71;shape=.5;}
                if(abs(b.x)<.081&&abs(b.y-.012)<.002)c=glow;
                if(abs(b.x)<.0024&&b.y>.009&&b.y<.222){c=navy;dep=.71;shape=1;}
                float2 sail=b-float2(.004,.031);
                float aw=.072-.362*sail.y+.006*sin(sail.y*19.);
                if(sail.x>0&&sail.x<aw&&sail.y>0&&sail.y<.194)
                {
                    c=lerp(vermilion*.682,glow,saturate(sail.x*11.+sail.y*1.94));
                    if(frac(sail.y*31.+sail.x*.45)<.09&&_Detail>.45)c*=.65;
                    dep=.71;signal=1;shape=3;
                }
                if(b.x<-.005&&b.x>-.073+.387*b.y&&b.y>.035-.22*b.x)
                {c=lerp(navy,light,.395+.436*saturate(-14.*b.x));dep=.71;shape=4;}
                // A pair of curved, low wings.
                [unroll]for(int j=0;j<5;j++)
                {
                    float2 v=RotPlate(p-float2(.433+.043*j,.774+.024*sin(j*4.)+.018*j),.33-.17*j);
                    v*=1.+.224*j;
                    if(abs(v.x)<.024&&abs(v.y-.006*sin(111.*abs(v.x)))<.0028-abs(v.x)*.091){c=navy;dep=.553;shape=0;}
                }
                float rock=.064+.18*pow(saturate((x-.74)*4.),2.)+.14*Peak(x,.0,.32)+.052*FbmBay(float2(x*21.,5.));
                if(y<rock){c=navy*.42;dep=.87;shape=0;}
                [unroll]for(int k=0;k<12;k++)
                {
                    float2 v=p-float2(.862+.0154*k,.119);
                    v.x+=v.y*(.24*sin(k*73.)+.124);
                    float s=.13+.11*HashBay(float2(k,4.));
                    if(v.y>-.06&&v.y<s&&abs(v.x)<.0031*(1.-v.y/s*.41))
                    {c=navy*.43;dep=.927;shape=0;}
                    if(v.y>s&&v.y<s+.083&&abs(v.x)<.0057*sin((v.y-s)*37.85))
                    {c=navy*.6;dep=.927;shape=0;}
                }
                if(dep>.8)signal=0;
                return c*lerp(float3(1.,1.,1.),float3(.816,.748,.943),_Dusk);
            }
            float4 Frag(V i):SV_Target
            {
                float signal,depth,mask;
                float3 col=BayPrint(i.uv,signal,depth,mask);
                int opt=(int)round(_Inspect);
                if(opt==1)col=signal.xxx;
                if(opt==2)col=depth.xxx;
                if(opt==3)col=(mask/6.).xxx;
                return float4(col,1.);
            }
            ENDHLSL
        }
    }
}
