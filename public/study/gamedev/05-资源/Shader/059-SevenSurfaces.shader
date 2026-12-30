Shader "HarborBook/059-SevenSurfaces"
{
    Properties
    {
        _Type ("0 glass 1 cut 2 jade 3 ceramic 4 paint 5 film 6 silk 7 thin", Range(0,7)) = 0
        _IOR ("IOR", Range(1,2.5)) = 1.51
        _Density ("Absorb scale", Range(0,4)) = 1
        _Film ("Film nanometers", Range(0,1200)) = 460
        _Weave ("Thread angle", Range(0,180)) = 20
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
                float _Type;
                float _IOR;
                float _Density;
                float _Film;
                float _Weave;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float Dggx(float nh,float alpha)
            {
                float a2=alpha*alpha;
                float q=(1-nh*nh)+nh*nh*a2;
                return a2/(PI*q*q);
            }
            float Vsmith(float nl,float nv,float alpha)
            {
                float a2=alpha*alpha;
                float gv=nl*sqrt(a2+(1-a2)*nv*nv);
                float gl=nv*sqrt(a2+(1-a2)*nl*nl);
                return .5/max(gl+gv,1e-6);
            }
            float3 Fschlick(float vh,float3 f0)
            {
                float m=saturate(1-vh),m2=m*m;
                return f0+(1-f0)*(m2*m2*m);
            }
            float3 Room(float3 w)
            {
                float3 env=lerp(float3(.055,.018,.013),float3(1.05,1.34,1.45),saturate(w.y*.65+.45));
                float lon=atan2(w.x,abs(w.z)+abs(w.x)<1e-6?1e-6:w.z);
                float panes=1-smoothstep(.55,.62,abs(lon+.86));
                panes*=smoothstep(.055,.10,abs(w.x+.53))*smoothstep(.08,.16,w.y)*(1-smoothstep(.68,.72,w.y));
                float soft=smoothstep(.91,.988,dot(w,normalize(float3(1,.4,-.3))));
                float3 band=float3(.34,.58,.8)*smoothstep(.07,.13,abs(w.y));
                return env*(band+.06)+panes*8+soft*float3(8,3.1,1.3);
            }
            float3 Stripe(float2 uv)
            {
                float v=sin(uv.x*13+uv.y*2);
                float3 bars=lerp(float3(.032,.15,.144),float3(.93,.67,.32),smoothstep(.2,.24,v));
                float lineMask=smoothstep(.1,.18,abs(sin(uv.y*7)));
                return lerp(float3(.93,.66,.38),bars,.95*lineMask)*(.56+.45*saturate(uv.y*.5+.5));
            }
            float3 Back(float3 origin,float3 dir)
            {
                float3 bg=Room(dir);
                float2 q=origin.xy+dir.xy*((-1.47-origin.z)/min(dir.z,-.01));
                return dir.z<-.01?Stripe(q):bg;
            }
            float3 Film(float cosi,float nm)
            {
                float n0=1,n1=1.44,n2=2.1;
                float c0=max(cosi,1e-4);
                float c1=sqrt(saturate(1-pow(n0/n1,2)*(1-c0*c0)));
                float c2=sqrt(saturate(1-pow(n0/n2,2)*(1-c0*c0)));
                float3 cs=cos((4*PI*n1*nm*c1)/float3(650,530,460));
                float rs=(n0*c0-n1*c1)/(n0*c0+n1*c1);
                float ts=(n1*c1-n2*c2)/(n1*c1+n2*c2);
                float rp=(n1*c0-n0*c1)/(n1*c0+n0*c1);
                float tp=(n2*c1-n1*c2)/(n2*c1+n1*c2);
                float3 a=2*rs*ts*cs,b=2*rp*tp*cs;
                return .5*((rs*rs+ts*ts+a)/(1+(rs*ts)*(rs*ts)+a)
                         +(rp*rp+tp*tp+b)/(1+(rp*tp)*(rp*tp)+b));
            }
            float3 Facet(float3 p)
            {
                float lon=atan2(p.x,abs(p.y)+abs(p.x)<1e-6?1e-6:p.y);
                float z=floor(acos(saturate(abs(p.z)))*3+.5)/3;
                lon=floor(lon*12/TWO_PI+.5)*TWO_PI/12;
                return normalize(float3(sin(z)*sin(lon),sin(z)*cos(lon),(p.z<0?-1:1)*cos(z)));
            }
            float3 Glass(float3 p,float3 incoming,bool gem)
            {
                float ior=max(1.001,_IOR);
                float3 n=gem?Facet(p):p;
                if(dot(n,incoming)>0)n=-n;
                float f0=pow((ior-1)/(ior+1),2);
                float f=Fschlick(-dot(incoming,n),f0.xxx).x;
                float3 surface=Room(reflect(incoming,n));
                float3 d=refract(incoming,n,1/ior);
                float dist=max(0,-2*dot(p,d));
                float3 x=p+d*dist;
                float3 exitN=gem?Facet(x):x;
                float3 e=refract(d,-exitN,ior);
                float3 c=0;
                if(dot(e,e)<.1) c=Room(reflect(d,-exitN))*.44;
                else c=Back(x,e);
                float3 coef=gem?float3(1.39,.78,.14):float3(.185,.043,.032);
                return f*surface+(1-f)*(1-f)*c*exp(-dist*coef*_Density);
            }
            float3 Shade(float3 n)
            {
                float3 eye=float3(0,0,1);
                float3 L=normalize(float3(-.68,.77,.55));
                float3 H=normalize(L+eye);
                float3 R=reflect(-eye,n);
                float nv=max(n.z,.0001),nl=saturate(dot(n,L)),nh=saturate(dot(n,H));
                float3 env=Room(R);
                float3 F=Fschlick(nv,.04.xxx);
                float3 coat=F*(env+15*pow(nh,140));
                float3 base=0;
                float3 alternate=0;
                if (_Type<1.5) alternate=Glass(n,-eye,_Type>.5);
                else if (_Type<2.5)
                {
                    float3 q=sin(n.zxy*14+sin(n.xyz*11));
                    float v=smoothstep(.18,.22,abs(q.x*.45+q.y*.3+q.z*.25));
                    float3 back=exp(-2*nv*_Density*float3(2.1,.6,1.15));
                    base=lerp(float3(.02,.27,.156),float3(.104,.56,.28),v)*(.29+nl)+back*float3(.55,1.15,.81)*1.3;
                }
                else if (_Type<3.5)
                {
                    float rim=smoothstep(.6,.65,cos(n.y*37))*smoothstep(.4,.6,abs(n.y));
                    float wave=cos(34*atan2(n.x,max(n.z,1e-6))+sin(n.y*23)*2);
                    float leaf=smoothstep(.45,.58,wave-abs(n.y*.92))*(1-smoothstep(.15,.44,abs(n.y)));
                    base=lerp(float3(1.2,1.08,.855),float3(.013,.078,.245),max(rim,leaf))*(.18+nl*1.2);
                }
                else if (_Type<4.5)
                {
                    float glint=frac(sin(dot(floor(n.xy*270),float2(95.7,6.41)))*1567.22);
                    base=float3(.72,.02,.018)*(.06+nl*.48+pow(nh,14)*(2.4+glint*1.3));
                }
                else if (_Type<5.5)
                {
                    float3 q=Film(nv,_Film);
                    alternate=q*(1.34+env*2.9)+.018;
                }
                else if (_Type<6.5)
                {
                    float t=radians(_Weave);
                    float3 ref=float3(cos(t),sin(t),0);
                    float3 T=normalize(ref-n*dot(ref,n));
                    float3 B=cross(n,T);
                    float x=dot(T,H)/.095,y=dot(B,H)/.53;
                    float D=1/(PI*.095*.53*pow(x*x+y*y+nh*nh,2));
                    float sheen=pow(saturate(1-nv),3);
                    alternate=float3(.24,.032,.123)*(.35+nl)+float3(.98,.29,.56)*(.27*D*nl+sheen*.77);
                }
                else
                {
                    float lam=saturate(dot(n,-L));
                    float tr=exp(-2*nv*_Density);
                    alternate=float3(.17,.37,.095)*(.19+.45*nl)+float3(.95,.78,.18)*tr*(.27+lam)*1.9;
                }
                return _Type<1.5 || _Type>=4.5?alternate:(1-F)*base+coat;
            }
            half4 Frag(V i):SV_Target
            {
                float2 p=(i.uv-.5)*2.36;
                float z=1-dot(p,p);
                float3 src=(_Type<1.5)?Stripe(p):lerp(float3(.026,.036,.05),float3(.14,.19,.23),i.uv.y);
                if(z>0) src=Shade(float3(p,sqrt(z)));
                return half4(src/(1+src),1);
            }
            ENDHLSL
        }
    }
}
