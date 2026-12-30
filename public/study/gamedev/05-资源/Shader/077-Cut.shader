Shader "HarborBook/077-Cut"
{
    Properties
    {
        _Card ("Bench camera", Range(0,1)) = 0
        _Yaw ("Yaw", Range(-120,120)) = 0
        _Pitch ("Pitch", Range(-35,35)) = 0
        _Zoom ("Frame", Range(.4,3)) = 0.71
        _Offset ("View height", Range(-1,1)) = 0
        _Sun ("Sun yaw", Range(-180,180)) = -42
        _Height ("Sun elevation", Range(-40,85)) = 35
        _Only ("0 all 1 head 2 scalp off 3 hair 4 body", Range(0,4)) = 0
        _Display ("Base display", Range(0,6)) = 0
        _Fabric ("0 Matte 1 Nap 2 Hide 3 Silk 4 Brass 5 Outfit", Range(0,5)) = 5
        _Turn ("Axis quarter turn", Range(0,1)) = 0
        _Weave ("Weave per unit", Range(2,256)) = 118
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
                float _Card;
                float _Yaw;
                float _Pitch;
                float _Zoom;
                float _Offset;
                float _Sun;
                float _Height;
                float _Only;
                float _Display;
                float _Fabric;
                float _Turn;
                float _Weave;
            CBUFFER_END

            struct V
            {
                float4 pos:SV_POSITION;
                float3 p:TEXCOORD0;
                float3 n:TEXCOORD1;
                float2 uv:TEXCOORD2;
                float4 part:TEXCOORD3;
                float3 view:TEXCOORD4;
            };
            float2 TurnK(float2 p,float a)
            {
                float s=sin(radians(a)),c=cos(radians(a));
                return float2(c*p.x-s*p.y,s*p.x+c*p.y);
            }
            float3 CameraK(float3 x)
            {
                x.xz=TurnK(x.xz,-_Yaw);
                x.yz=TurnK(x.yz,-_Pitch);
                return x;
            }
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0,float3 n:NORMAL,float4 part:COLOR)
            {
                V o;
                float3 r=CameraK(p);
                float3 v=float3(0,0,1);
                v.yz=TurnK(v.yz,_Pitch);
                v.xz=TurnK(v.xz,_Yaw);
                o.pos=float4((r.xy-float2(0,_Offset))*_Zoom,.5-r.z*.22,1);
                if(_Card<.5)
                {
                    o.pos=TransformObjectToHClip(p);
                    v=TransformWorldToObjectDir(GetWorldSpaceViewDir(TransformObjectToWorld(p)));
                }
                o.p=p;o.uv=uv;o.n=n;o.part=part;o.view=v;
                return o;
            }

            float3 SunK()
            {
                float a=radians(_Sun),e=radians(_Height);
                return float3(sin(a)*cos(e),sin(e),cos(a)*cos(e));
            }
            void SelectK(float id)
            {
                int opt=(int)round(_Only);
                if(opt==1 && (id>=11 || id==6 || id==7)) discard;
                if(opt==2 && id>=11 && id<=12) discard;
                if(opt==3 && (id<11 || id>12)) discard;
                if(opt==4 && id<13) discard;
            }
            float SpotK(float2 xy,float2 size)
            {
                float2 v=xy/size;
                return exp(-dot(v,v));
            }
            float RingK(float x,float center,float width)
            {
                return 1.-smoothstep(width*.63,width,abs(x-center));
            }
            float3 FaceK(float3 p)
            {
                float2 q=float2(abs(p.x),p.y);
                float flush=SpotK(q-float2(.305,.144),float2(.147,.074));
                float eyes=SpotK(q-float2(.239,.344),float2(.17,.119));
                float nose=SpotK(q-float2(0,.098),float2(.11,.084));
                return lerp(float3(.98,.623,.441),float3(.84,.197,.157),.55*flush+.55*eyes+.29*nose);
            }
            float3 EyeK(V i,float3 n,float3 v,float3 l)
            {
                float2 q=float2(i.p.x-sign(i.p.x)*.233,i.p.y-.339);
                float r=length(q),a=atan2(q.y,q.x);
                float fiber=sin(a*31+r*92)+.5*sin(a*87+3*cos(13*a)+r*37);
                float3 c=float3(.93,.847,.744)*lerp(.56,1.,smoothstep(.04,.67,1.-i.uv.y));
                float3 iris=lerp(float3(.021,.013,.033),float3(.027,.44,.46),smoothstep(-.01,.077,-q.y));
                iris+=float3(.017,.17,.172)*(.6+.21*fiber)*RingK(r,.064,.023);
                iris=lerp(iris,float3(.012,.006,.017),1.-smoothstep(.032,.039,r));
                iris=lerp(iris,float3(.014,.006,.024),smoothstep(.066,.079,r));
                c=lerp(iris,c,smoothstep(.081,.085,r));
                c+=float3(1.3,1.15,.98)*(1.-smoothstep(.012,.017,length(q-float2(-.031,.034))));
                c+=.5*(1.-smoothstep(.005,.008,length(q-float2(.036,.029))));
                return c;
            }
            float3 CostumeK(float id,V i)
            {
                if(id==1)return FaceK(i.p);
                if(id==2)return float3(.83,.412,.247);
                if(id==3)return float3(.42,.118,.092);
                if(id==5)return float3(.032,.009,.023);
                if(id==6)return float3(.96,.48,.109);
                if(id==7)return float3(.015,.365,.386);
                if(id==8)return float3(.113,.013,.027);
                if(id==9)return float3(.686,.116,.1);
                if(id==10)return float3(1,.691,.453);
                if(id<=12)return lerp(float3(.025,.018,.051),float3(.067,.059,.131),i.part.y);
                if(id==13)return float3(.022,.074,.104);
                if(id==14)return float3(.784,.601,.349);
                return float3(.706,.068,.04);
            }
            float3 ToneK(float3 c){return saturate(c*(1.15+.73*c)/(1.+.89*c+.65*c*c));}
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
            float2 PlainWeave(float2 st)
            {
                float2 q=frac(st)-.5;
                float2 ribs=.5+.5*cos(q*6.283185);
                float top=frac((floor(st.x)+floor(st.y))*.5)*2.;
                return lerp(float2(ribs.x,ribs.y*(1.-ribs.x)),float2(ribs.x*(1.-ribs.y),ribs.y),top);
            }
            float3 WeaveK(float3 c,float3 n,float3 t,float3 v,float3 l,float2 grid,float freq,int kind,float swapAxis)
            {
                float3 b=normalize(cross(n,t));
                float a=swapAxis*1.570796;
                t=normalize(cos(a)*t+sin(a)*b);
                b=normalize(cross(n,t));
                float2 pair=PlainWeave(grid);
                float fiber=lerp(.81,.54+.39*pair.x+.26*pair.y,1-smoothstep(.39,.83,freq));
                float leak=frac(sin(dot(floor(grid*.77),float2(57.53,31.78)))*3727.37);
                float3 h=normalize(v+l+1.e-7);
                float nv=saturate(dot(n,v)),nl=saturate(dot(n,l)),nh=saturate(dot(n,h));
                float vh=saturate(dot(v,h));
                float rough=kind==2?lerp(.53,.31,lerp(leak,.5,saturate(freq))):(kind==4?.27:.73);
                float alpha=max(.025,rough*rough);
                float3 f0=kind==4?float3(.926,.528,.184):float3(.04,.04,.04);
                float3 F=Fschlick(vh,f0);
                float3 radiance=c*(.146+.87*nl)*(kind==2||kind==0?1:fiber);
                if(kind==4)radiance=f0*(.098+.6*pow(saturate(1-abs(reflect(-v,n).x-.37)),13)+.14*nv);
                if(kind==1 || kind==0)
                {
                    float grazing=pow(saturate(1-nv),2);
                    float broad=pow(saturate(1-nh*nh),1.62);
                    return radiance+(kind==1?(float3(.272,.183,.132)*(.66*broad*nl+grazing)):.015*nl);
                }
                float D=Dggx(nh,alpha);
                if(kind==3)
                {
                    float ax=.071,ay=.34;
                    float3 localH=float3(dot(h,t)/ax,dot(h,b)/ay,nh);
                    float denom=dot(localH,localH);
                    D=1./max(1e-6,PI*ax*ay*denom*denom);
                    alpha=sqrt(ax*ay);
                }
                return radiance+nl*D*Vsmith(nl,nv,alpha)*F*1.57;
            }
            float3 RootTip(V i,float id,float3 n)
            {
                float3 pu=ddx(i.p),pv=ddy(i.p);
                float2 a=ddx(i.uv),b=ddy(i.uv);
                float det=a.x*b.y-b.x*a.y;
                float3 t=(pv*a.x-pu*b.x)*(det<0?-1.:1.);
                t=t-n*dot(n,t);
                if(dot(t,t)<1.e-16)
                {
                    t=float3(0,-1,0)+n*n.y;
                    if(dot(t,t)<1.e-10)t=float3(0,0,1);
                    return normalize(t);
                }
                return normalize(t)*(id==11?-1.:1.);
            }
            float StrandPeak(float3 t,float3 h,float sharp)
            {
                float c=dot(t,h);
                return pow(saturate(1.-c*c),sharp*.5);
            }
            float3 SilkK(V i,float3 n,float3 v,float3 l,float3 f,float id,float tilt,float broad,int mode)
            {
                float3 t=mode==1?normalize(float3(.0001,-1,.0001)):f;
                if(mode==2)return f*.5+.5;
                float3 h=normalize(l+v+1.e-6);
                float coord=i.uv.x;
                float phase=i.uv.y*4.5+7*i.part.y;
                float grain=.54*sin(244*coord+phase)+.46*sin(571*coord+cos(phase)*1.4);
                float m=tilt+grain*.034;
                float3 one=normalize(t+m*n);
                float3 two=normalize(t+(m-.31)*n);
                float spec=StrandPeak(one,h,broad);
                float tint=StrandPeak(two,h,broad*.31);
                if(mode==3)tint=0;
                if(mode==4)spec=0;
                float nl=saturate(dot(n,l));
                float a=dot(f,l);
                float axial=sqrt(saturate(1.-a*a));
                float3 color=CostumeK(id,i)*(.88+.12*grain)*(.34+.61*axial)*(.66+.69*nl);
                if(mode==0)
                    return color+.41*pow(saturate(dot(h,n)),34);
                color+=(spec*float3(.36,.404,.531)+tint*float3(.17,.051,.11))*
                        (.72+.27*grain)*(.14+.86*nl);
                float glow=pow(saturate(dot(v,-l)),4)*pow(1.-saturate(dot(n,v)),2);
                return color+.26*glow*float3(.73,.21,.128);
            }
            float3 IrisK(float2 xy,float radius,float pupil)
            {
                float2 uv=xy/radius;
                float r=length(uv),a=atan2(uv.y,uv.x+.00001);
                float h=sin(a*79+1.4*sin(a*17)+sin(19*r+a*5));
                float f=.7*sin(157*a-13*r)+.55*sin(51*a+cos(24*r))+.32*h;
                float3 c=lerp(float3(.011,.055,.082),float3(.038,.58,.526),smoothstep(.77,.95,1-uv.y));
                c*=.57+.19*f+.2*sin(PI*r);
                float j=r+.023*sin(a*13+f);
                c=lerp(c,float3(.612,.308,.079),.72*(1.-smoothstep(0.,.2,abs(j-pupil-.085))));
                c=lerp(c,float3(.012,.011,.028),smoothstep(.83,.985,r));
                return lerp(float3(.006,.004,.017),c,smoothstep(pupil-.012,pupil+.017,r));
            }
            float3 EyeGlint(float3 n,float3 v,float3 l)
            {
                float3 r=reflect(-v,n);
                float3 t=abs(l.y)<.95?normalize(cross(float3(0,1,0),l)):float3(1,0,0);
                float3 b=cross(l,t);
                float2 q=float2(dot(t,r),dot(b,r));
                float a=1.-smoothstep(.117,.172,max(abs(q.x)*.87,abs(q.y)*1.4));
                a*=.61+.39*smoothstep(.006,.025,min(abs(q.x),abs(q.y)));
                float fill=pow(saturate(dot(r,normalize(float3(.62,.28,.88)))),332.);
                return (a*float3(1.8,1.66,1.47)*step(0,dot(l,r))+.69*fill*float3(.68,.88,1))*step(0,dot(n,l));
            }
            float3 GazeK(V i,float3 n,float3 v,float3 l,float dx,float dy,float convergence,float pupil,float layer,float tear,float off)
            {
                float side=sign(i.p.x);
                float2 xy=i.p.xy-float2(side*.238,.338);
                float3 dome=normalize(float3(xy/.164,sqrt(max(.055,1.-dot(xy,xy)/(.164*.164)))));
                float3 dir=refract(-v,dome,1./1.376);
                float2 offset=dir.xy*.027/max(.35,-dir.z);
                float2 local=xy+offset-float2(dx-side*convergence,dy);
                float3 iris=IrisK(local,.075,pupil);
                float3 white=float3(.97,.863,.736)*(.71+.27*saturate(dot(dome,l)));
                float3 color=lerp(iris,white,smoothstep(.073,.076,length(local)));
                float lid=1.-smoothstep(.63,.996,i.uv.y);
                color*=lerp(.47,1.,lid);
                float3 spec=EyeGlint(dome,v,l);
                if(off>.5)spec=(1.-smoothstep(.01,.014,length(local-float2(-.026,.028)))).xxx;
                color+=layer*spec;
                float liquid=RingK(i.uv.y,.052,.045)*saturate(1.-abs(i.uv.x-.48)*2.45);
                return color+tear*liquid*float3(.58,.72,.76);
            }
            float4 Frag(V i):SV_Target
            {
                float id=round(i.part.x*64);
                SelectK(id);
                float3 p=i.p,n=normalize(i.n),v=normalize(i.view),l=SunK();
                float3 t=RootTip(i,id,n);
                float2 g=i.p.xy*_Weave;
                float footprint=max(length(ddx(g)),length(ddy(g)));
                float x=dot(n,l),diff=saturate(x);
                float3 base=CostumeK(id,i);
                float3 hi=normalize(l+v);
                float nv=saturate(dot(n,v));
                float rim=pow(1-nv,3);
                float gloss=(id==6||id==7)?.86:.07;
                float shine=pow(saturate(dot(n,hi)),id==6?47:26);
                float3 hue=lerp(float3(.51,.294,.356),float3(1.06,.962,.879),smoothstep(-.16,.1,x));
                float3 c=base*hue*(.76+diff*.44);
                if(id==1)
                {
                    float side=smoothstep(.376,.644,abs(p.x));
                    c*=1.-.32*smoothstep(.47,.73,p.y)-.26*side;
                }
                if(id==15)c*=.84+.16*sin(i.uv.x*19+5.3*i.uv.y);
                if(id==13)c*=.88+.16*sin(4*p.y+9*abs(p.x));
                if(id==2)c*=lerp(.71,1.,smoothstep(-.275,.174,p.y));
                if(id==4)c=GazeK(i,n,v,l,0,0,0,.41,1,1,0);
                if(id==11 || id==12)c=SilkK(i,n,v,l,t,id,.12,76,5);
                if(id==6||id==7)c+=shine*gloss*2.5+base*(.15+rim);
                c+=float3(.94,.47,.192)*rim*saturate(.65*n.x+.85*n.y)*.68;
                int k=(int)round(_Fabric);
                bool pin=id==6||id==7;
                if((id>=13||pin)&&id!=7)
                {
                    int choice=k;
                    if(k==5)choice=id==13?1:(id==14?2:(id==6?4:3));
                    c=WeaveK(base,n,t,v,l,g,footprint,choice,_Turn);
                }
                if(_Display>.5)c=dot(c,float3(.2126,.7152,.0722)).xxx;
                if(_Display>1.5)c=(c.r<.085?.035:(c.r<.45?.29:.72)).xxx;
                if(_Display>2.5)c=.015;
                if(_Display>3.5)c=(n+1)*.5;
                if(_Display>4.5)c=(.095+.67*saturate(dot(l,n))).xxx;
                if(_Display>5.5)c=frac(id*float3(.414,.621,.36));
                return float4(ToneK(c),1);
            }
            ENDHLSL
        }
    }
}
