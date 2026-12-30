Shader "HarborBook/160-Censer"
{
    Properties
    {
        _Look ("0 Art  1 Scalar  2 Flow", Float) = 0
        _Side ("Side", Float) = 48
        _Seconds ("Flow Time", Float) = 1.5
        _Thickness ("Optical Thickness", Range(0,6)) = 2.85
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Look;
                float _Side;
                float _Seconds;
                float _Thickness;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            StructuredBuffer<float4> _Grid : register(t0);

            float rnd(float2 p)
            {
                float3 t=frac(float3(p.xyx)*float3(.1031,.11369,.13787));
                t+=dot(t,t.yzx+19.19);
                return frac((t.x+t.y)*t.z);
            }
            float valueNoise(float2 x)
            {
                float2 p=floor(x),s=frac(x);
                s=s*s*(3-2*s);
                return lerp(lerp(rnd(p),rnd(p+float2(1,0)),s.x),
                            lerp(rnd(p+float2(0,1)),rnd(p+1),s.x),s.y);
            }
            float detail(float2 p)
            {
                float v=0;
                [unroll]for(int k=0;k<4;k++){
                    v+=valueNoise(p)*exp2(-k-1.0);
                    p=mul(float2x2(1.6,-1.31,1.31,1.6),p)+2.13;
                }
                return v;
            }
            float4 fetch(int x,int y)
            {
                int n=(int)_Side;
                return _Grid[clamp(y,0,n-1)*n+clamp(x,0,n-1)];
            }
            float4 fieldAt(float2 uv)
            {
                float2 q=uv*_Side-.5;
                int2 a=(int2)floor(q);
                float2 d=frac(q);
                return lerp(lerp(fetch(a.x,a.y),fetch(a.x+1,a.y),d.x),
                            lerp(fetch(a.x,a.y+1),fetch(a.x+1,a.y+1),d.x),d.y);
            }
            float fillShape(float dist)
            {
                return 1-smoothstep(-.00115,.00115,dist);
            }
            float rectS(float2 p,float2 r)
            {
                return fillShape(max(abs(p.x)-r.x,abs(p.y)-r.y));
            }
            float roof(float2 q,float size)
            {
                q/=size;
                float x=abs(q.x);
                float curve=.19-.48*x+.44*x*x+.116*smoothstep(.65,1,x);
                return fillShape(size*max(max(q.y-curve,curve-q.y-.13),x-1));
            }
            float3 pier(float2 uv)
            {
                float x=uv.x,y=uv.y;
                float2 moon=float2(.744,.727);
                float dl=length(uv-moon);
                float3 col=lerp(float3(.174,.312,.316),float3(.014,.045,.087),smoothstep(.25,1.0,y));
                col+=float3(.32,.218,.11)*exp(-dl*7);
                col=lerp(col,float3(1.3,.917,.50),fillShape(dl-.103));
                float fog=detail(float2(x*4.5,y*19.0)+.45);
                col=lerp(col,float3(.68,.54,.31),.33*smoothstep(.47,.73,fog));
                [unroll]for(int i=0;i<3;i++){
                    float h=.565-.079*i+.207*(detail(float2(x*3.5+11*i,3.2))-.45)
                           +.055*cos(x*12+i*4.5);
                    float3 base=lerp(float3(.066,.161,.163),float3(.009,.041,.052),.5*i);
                    col=lerp(col,base+.052*smoothstep(0,.125,h-y),smoothstep(-.002,.003,h-y));
                }
                [unroll]for(int j=0;j<7;j++){
                    float2 p=uv-float2(.046+j*.158,.331+.024*sin(j*13.8));
                    float e=.071+.05*rnd(float2(j,3));
                    float wall=fillShape(max(abs(p.x)-.748*e,max(.242-y,p.y-.04*e)));
                    col=lerp(col,float3(.012,.036,.044),wall);
                    col=lerp(col,float3(.007,.018,.026),roof(p,e));
                    float2 w=p/e;float z=rnd(float2(j,floor(4*w.x)));
                    float win=step(.49,z)*step(.36,frac(4*w.x))*step(.17,frac(15*w.x))*step(.16,frac(w.y*7))*rectS(w+float2(0,.37),float2(.60,.14));
                    col+=float3(.84,.282,.054)*win*.78;
                }
                float2 q=uv-float2(.159,.330);
                float body=rectS(q-float2(0,.101),float2(.052,.162));
                col=lerp(col,float3(.007,.023,.031),body);
                col+=float3(.70,.237,.061)*body*step(.53,frac(q.x*96))*step(.28,frac((q.y+.005)/.057))*step(.35,frac(q.y*72))*step(.017,q.y)*step(q.y,.262);
                [unroll]for(int t=0;t<4;t++)
                    col=lerp(col,float3(.008,.022,.029),roof(q-float2(0,.098+t*.057),.124-.019*t));
                col=lerp(col,float3(.008,.022,.029),rectS(q-float2(0,.297),float2(.003,.061)));
                // A quay below the eaves. Grille, pilings and reflected light.
                col=lerp(col,float3(.006,.019,.027),fillShape(y-.267));
                float post=rectS(float2(frac(x*31)-.5,y-.282),float2(.060,.023));
                col=lerp(col,float3(.007,.017,.021),max(post,rectS(float2(0,y-.292),float2(1,.0023))));
                col+=float3(.28,.093,.019)*rectS(float2(frac(x*31)-.5,y-.304),float2(.072,.0028));
                if(y<.252){
                    float wave=detail(float2(x*10,y*150)+.42);
                    col=float3(.008,.036,.048)+float3(.044,.061,.062)*wave;
                    col+=float3(.82,.413,.123)*smoothstep(.52,.68,wave)*exp(-abs(x-.73)*17);
                    col+=float3(.47,.135,.023)*smoothstep(.5,.7,wave)*exp(-abs(x-.158)*17);
                }
                float2 boat=uv-float2(.812,.234);
                float keel=fillShape(max(abs(boat.x)-.087,max(boat.y+.009-1.47*boat.x*boat.x,-.024+2.65*boat.x*boat.x-boat.y)));
                float hull=max(keel,rectS(boat-float2(-.007,.011),float2(.036,.024)));
                hull=max(hull,roof(boat-float2(-.007,.034),.050));
                col=lerp(col,float3(.004,.011,.018),hull);
                float light=rectS(boat-float2(-.007,.013),float2(.023,.011))*step(.24,frac(boat.x*91));
                col+=float3(.89,.28,.054)*light;
                col+=float3(.24,.065,.011)*exp(-length(boat-float2(-.007,.012))*44);
                [unroll]for(int z=0;z<5;z++){
                    float jx=.205+z*.037;
                    float2 b=uv-float2(jx,.708+.05*sin(z*1.4)+.014*z);
                    float wing=abs(abs(b.x)*.46-b.y-10*b.x*b.x);
                    col=lerp(col,float3(.012,.022,.034),.84*fillShape(max(wing-.0013,abs(b.x)-.009-.003*sin(z))));
                }
                return col;
            }
            float3 lantern(float2 p,float3 col)
            {
                float nx=abs(p.x),y=p.y;
                float dark=.45+.55*saturate(1-3*nx);
                float3 bronze=float3(.22,.082,.022),edge=float3(.79,.355,.064);
                float3 iron=float3(.011,.022,.025);
                float ring=abs(length(float2(nx-.215,y-.108))-.045)-.007;
                col=lerp(col,bronze,fillShape(ring));
                float legs=rectS(float2(nx-.122+.18*y,y-.019),float2(.017,.022));
                col=lerp(col,iron,legs);
                legs=max(legs,rectS(float2(nx-.125,y-.017),float2(.025,.006)));
                col=lerp(col,bronze,legs*fillShape(y-.016));
                float rim=.084+.129*smoothstep(.029,.119,y);
                float basin=fillShape(max(nx-rim,max(y-.122,.026-y)));
                float3 vessel=iron+float3(.044,.094,.083)*smoothstep(.064,.11,y)*dark;
                vessel+=edge*step(.88,cos(125*p.x))*smoothstep(.052,.1,y)*.11;
                col=lerp(col,vessel,basin);
                float lip=length((p-float2(0,.122))/float2(.219,.029));
                col=lerp(col,edge*dark,fillShape(.04*(lip-1)));
                col=lerp(col,iron,fillShape(.04*(lip-.92)));
                float2 co=(p-float2(0,.127))/float2(.18,.021);
                col+=float3(1,.22,.012)*exp(-dot(co,co)*1.56)*(.48+.65*valueNoise(p*170));
                float med=length(p-float2(0,.063));
                col=lerp(col,edge,fillShape(abs(med-.019)-.0021));
                col+=edge*fillShape(abs(p.x)+abs(y-.063)-.009);
                return col;
            }
            half4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                float2 pos=(uv-float2(.5,.122))/float2(.72,.79)+float2(.5,.083);
                float4 f=fieldAt(saturate(pos));
                if(_Look>=1.5)
                    return half4(.1+f.x*.24,.15+f.y*.29,.34+f.w*1.6,1);
                if(_Look>=.5)
                    return half4(lerp(float3(.006,.023,.042),float3(.77,.83,.62),sqrt(saturate(f.z))),1);
                float3 col=pier(uv);
                float2 pattern=pos*4.4-f.xy*.16-float2(.07,.28)*_Seconds;
                float2 warp=float2(detail(pattern+2),detail(pattern.yx-5))-.46;
                float2 puv=pos+.13*warp;
                float s=fieldAt(saturate(puv)).z;
                s*=smoothstep(.095,.15,uv.y)*(1-smoothstep(.83,1,pos.y));
                s*=1-smoothstep(.38,.51,abs(pos.x-.5));
                s*=pow(max(.01,.06+1.81*detail(pattern*3+warp*1.82)),1.72);
                float alpha=1-exp(-s*_Thickness);
                float lit=saturate(.5+(fieldAt(saturate(puv-float2(.027,.003))).z-
                           fieldAt(saturate(puv+float2(.027,.003))).z)*2.3);
                float3 smoke=lerp(float3(.16,.219,.211),float3(.859,.824,.612),lit);
                smoke=lerp(smoke,float3(.95,.375,.08),.8*exp(-abs(uv.y-.126)*11));
                col=lerp(col,smoke,alpha);
                float board=fillShape(uv.y-.049);
                float grain=valueNoise(float2(uv.x*7,uv.y*133));
                col=lerp(col,float3(.107,.039,.019)*(.33+.55*grain),board);
                col*=1-.64*board*exp(-89*abs(uv.y-.017))*(1-smoothstep(.04,.26,abs(uv.x-.5)));
                col=lantern(uv-float2(.5,.015),col);
                col*=1-.56*dot(uv-.5,uv-.5);
                col+=(rnd(floor(uv*780.0))-.5)*.009;
                return half4(max(0,col),1);
            }
            ENDHLSL
        }
    }
}
