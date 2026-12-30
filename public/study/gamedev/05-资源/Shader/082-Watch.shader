Shader "HarborBook/082-Watch"
{
    Properties
    {
        _Ramp ("078 palette", 2D) = "white" {}
        _Switch ("079 angle", 2D) = "white" {}
        _HairDepth ("Fixed hair RG", 2D) = "black" {}
        _Card ("Bench camera", Range(0,1)) = 0
        _Yaw ("Yaw", Range(-120,120)) = 0
        _Pitch ("Pitch", Range(-35,35)) = 0
        _Zoom ("Frame", Range(.4,3)) = 0.71
        _Offset ("View height", Range(-1,1)) = 0
        _Sun ("Sun yaw", Range(-180,180)) = -42
        _Height ("Sun elevation", Range(-40,85)) = 35
        _Only ("0 all 1 head 2 scalp off 3 hair 4 body", Range(0,4)) = 0
        _Route ("0 Geometry 1 Edit 2 Map 3 Mask 4 Normal", Range(0,4)) = 2
        _Width ("Half width turns", Range(.002,.125)) = 0.014
        _OffsetAngle ("Switch bias", Range(-.2,.2)) = 0
        _Mirror ("Mirror", Range(0,1)) = 1
        _Small ("Accent", Range(0,1)) = 1
        _Ring ("0 Strand 1 Strip 2 Area 3 Layers 4 Halo 5 Cast", Range(0,5)) = 4
        _Center ("Ring height", Range(.45,1.22)) = 0.834
        _Thickness ("Width", Range(.01,.21)) = 0.079
        _HairAmount ("Cast shadow", Range(0,1)) = 0.65
        _Bias ("Bias local", Range(0,.06)) = 0.006
        _Keep ("Protect eyes", Range(0,1)) = 1
        _ShiftX ("Bench pan", Range(-1,1)) = 0
        _Match ("Scene response", Range(0,1)) = 1
        _Night ("Night", Range(0,1)) = 0.65
        _Warm ("Warm key", Range(0,1)) = 1
        _EV ("Subject exposure", Range(-4,2)) = -0.37
        _Fill ("Portrait light", Range(0,1)) = 0.11
        _Rim ("Cool outline light", Range(0,1)) = 0.14
        _Gaze ("Gaze X", Range(-.049,.049)) = 0
        _Tier ("0 Far 1 Mid 2 Hero", Range(0,2)) = 2
        _Inspect ("0 Color 1 Rim 2 Face 3 Gray", Range(0,3)) = 0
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

            TEXTURE2D(_Ramp); SAMPLER(sampler_Ramp);
            TEXTURE2D(_Switch); SAMPLER(sampler_Switch);
            TEXTURE2D(_HairDepth); SAMPLER(sampler_HairDepth);
            CBUFFER_START(UnityPerMaterial)
                float _Card;
                float _Yaw;
                float _Pitch;
                float _Zoom;
                float _Offset;
                float _Sun;
                float _Height;
                float _Only;
                float _Route;
                float _Width;
                float _OffsetAngle;
                float _Mirror;
                float _Small;
                float _Ring;
                float _Center;
                float _Thickness;
                float _HairAmount;
                float _Bias;
                float _Keep;
                float _ShiftX;
                float _Match;
                float _Night;
                float _Warm;
                float _EV;
                float _Fill;
                float _Rim;
                float _Gaze;
                float _Tier;
                float _Inspect;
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
                if(_Card>.5)o.pos.x+=_ShiftX;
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
            float HairVis(float3 p,float bias)
            {
                float3 a=p;
                // A matching depth card is required for each light orientation.
                a.xz=TurnK(a.xz,_Sun);
                a.yz=TurnK(a.yz,_Height);
                float query=.5-a.z*.22-bias*.22;
                float2 uv=.5+a.xy*.29;
                if(any(uv<0.)||any(uv>1.))return 1.;
                float light=0;
                [unroll]for(int y=-1;y<=1;y++)
                [unroll]for(int x=-1;x<=1;x++)
                {
                    float3 packed=SAMPLE_TEXTURE2D_LOD(_HairDepth,sampler_HairDepth,uv+float2(x,y)/512.,0).rgb;
                    light+=packed.b<.5?1.:step(query,packed.r+packed.g/255.);
                }
                return light/9.;
            }
            float3 HaloK(float3 p,float3 n,float3 t,float3 v,float3 l,float4 part,float3 base,float height,float width,int mode)
            {
                float3 h=normalize(l+v+1.e-6);
                float flow=StrandPeak(normalize(t+.18*n),h,39.);
                float mask=smoothstep(-.21,.31,p.z)*(1.-smoothstep(.64,.78,abs(p.x)));
                float gate=smoothstep(-.15,.45,dot(l,n));
                float arc=height-.246*p.x*p.x+.058*v.y+.023*sin(5*p.x);
                float zig=.008*sin(96*p.x+.6*p.y)+.011*sin(45*p.x+4*part.y);
                float hole=smoothstep(.067,.13,abs(p.x+.141))*.53+.47;
                float school=RingK(p.y,arc+zig,width*(.48+.55*part.y)*hole);
                float fine=RingK(p.y,arc+zig*.25+.107,.009);
                float fringe=step(.59,frac(3.7*part.y+.17));
                float localArc=RingK(p.y,height,width);
                float strength=.3+.7*gate;
                if(mode==0)return base+flow*float3(.126,.13,.21)*gate;
                if(mode==1)return base+localArc*float3(.162,.225,.32);
                if(mode==2)return mask.xxx;
                if(mode==3)return float3(flow,school,mask);
                float z=(school+fine*.65*fringe)*(.48+.52*flow)*mask*strength;
                float rim=pow(saturate(1-dot(n,v)),3)*saturate(n.x+.53*n.y);
                return base+z*float3(.189,.216,.295)+rim*float3(.317,.092,.034);
            }
            float2 PlaneFace(float3 p)
            {
                return .5+float2(p.x/1.36,(p.y-.3)/1.5);
            }
            float FaceGate(float3 p,float3 L,float feather,float offset,float doMirror)
            {
                float2 projected=L.xz;
                float power=length(projected);
                float u=power>.0001?acos(clamp(L.z/power,-1.,1.))/PI:0.;
                float2 uv=PlaneFace(p);
                if(L.x<0. && doMirror>.5)uv.x=1.-uv.x;
                float switchAt=SAMPLE_TEXTURE2D_LOD(_Switch,sampler_Switch,saturate(uv),0).r;
                float weight=smoothstep(-feather,feather,switchAt+offset-u);
                float top=L.y>=0.?1.:.19;
                return lerp(top,weight,smoothstep(.07,.28,power));
            }
            float3 TintFace(float3 c,float3 p,float3 l,float W,float art)
            {
                float3 shade=float3(.562,.321,.397),warm=float3(.993,.562,.355),lit=float3(1.,.941,.853);
                float3 tone=lerp(lerp(shade,warm,smoothstep(.04,.54,W)),lit,smoothstep(.41,.96,W));
                float earFade=smoothstep(.19,.42,p.z);
                float q=abs(p.x);
                float orbit=SpotK(float2(q-.24,p.y-.392),float2(.151,.059));
                float nose=SpotK(float2(p.x+.042*l.x,p.y-.045),float2(.044,.013));
                float under=SpotK(float2(p.x,p.y+.16),float2(.099,.022));
                tone*=1.-art*(.14*orbit+.21*nose+.086*under)*earFade;
                return c*tone;
            }
            float3 QueryK(float dotNL,float shift,float band)
            {
                float s=saturate(.5+.5*(dotNL-shift));
                float2 uv=float2((s*255.+.5)/256.,(band+.5)/4.);
                return SAMPLE_TEXTURE2D_LOD(_Ramp,sampler_Ramp,uv,0).rgb;
            }
            float3 EvalToon(float id,float3 n,float3 l,float3 p,float3 base,float threshold,float width,int mode,float sunSize,float cast)
            {
                bool skin=id<=3||id==8||id==9||id==10;
                bool hair=id==11||id==12;
                float3 charKey=normalize(l+float3(.13,-.18,.51)*sunSize);
                float x=dot(n,charKey);
                float th=threshold;
                if(skin)th-=.19;
                if(hair)th+=.13;
                float s=saturate(x);
                float w=max(width,.5*fwidth(x));
                float tag=hair?1:(skin?0:(id==15?2:3));
                float3 dark=float3(.485,.284,.377),edge=float3(.98,.937,.82);
                float3 factor=lerp(dark,edge,smoothstep(th-w,th+w,x));
                if(mode==0)factor=(.28+.75*s).xxx;
                if(mode==1)factor=lerp(dark,edge,step(th,x));
                if(mode==3)factor=lerp(dark,edge,smoothstep(th-w,th+w,s));
                if(mode==4 || mode==5 || mode==6)factor=QueryK(x,th,tag);
                if(mode==7)return (.5*x+.5).xxx;
                // A deliberate flat gobo for demonstrating ordering. It is not a scene shadow map.
                float mask=1-cast*(1.-smoothstep(.048,.063,abs(p.y+.247*p.x-.33)));
                if(mode==5)factor=QueryK(x*mask,th,tag);
                if(mode==6)factor=lerp(QueryK(-1.,0,tag),factor,mask);
                return base*factor;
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
                float3 n=normalize(i.n),p=i.p,v=normalize(i.view),l=SunK();
                int m=4;
                float3 base=CostumeK(id,i);
                float3 c=EvalToon(id,n,l,p,base,0,.045,m,0,0);
                float3 edited=normalize(n+float3(0,.064,1.15)*smoothstep(.085,.39,p.z));
                float local=smoothstep(-.24,-.16,dot(n,l));
                float normalFix=smoothstep(-.24,-.16,dot(edited,l));
                float W=FaceGate(p,l,_Width,_OffsetAngle,_Mirror);
                float faceMask=smoothstep(.11,.31,p.z);
                int look=(int)round(_Route);
                if(look==0)W=local;
                if(look==1)W=normalFix;
                W=lerp(local,W,faceMask);
                if(id==1)c=TintFace(base,p,l,W,_Small);
                float3 root=RootTip(i,id,n);
                float vis=1.;
                [branch]if(_Tier>1.5 && (id<=2||id==4))vis=HairVis(p,_Bias);
                int k=(int)round(_Ring);
                if((id==11||id==12)&&_Tier>.5)c=HaloK(p,n,root,v,l,i.part,c,_Center,_Thickness,k);
                SelectK(id);
                if(look==3)return float4((id==1?W:.09).xxx,1);
                if(look==4)return float4((id==1?edited*.5+.5:.06),1);
                if(m==7)return float4(c,1);
                if(id==4)c=GazeK(i,n,v,l,_Gaze,0,0,.42,1,step(1.5,_Tier),0);
                if(id==1||id==4||id==2)
                {
                    float guard=(id==4?.31:lerp(1.,.45,SpotK(float2(abs(p.x)-.241,p.y-.334),float2(.15,.058))));
                    float d=(1.-vis)*_HairAmount*lerp(1.,guard,_Keep);
                    c*=lerp(float3(1.,1.,1.),float3(.466,.35,.522),d);
                }
                if(k==5)return float4((id==1||id==4?vis:.06).xxx,1);
                if(id==6||id==7)c+=base*.17+1.32*smoothstep(.97,.986,dot(n,normalize(v+l)));
                float night=saturate(_Night);
                float3 warm=float3(1.04,.652,.371);
                float3 key=lerp(float3(.95,1.03,1.145),warm,_Warm);
                float3 sky=lerp(float3(.483,.585,.79),float3(.072,.145,.341),night);
                float plane=saturate(.24+.76*dot(l,n));
                float term=smoothstep(.04,.65,plane);
                float3 directionMix=lerp(sky,key,lerp(.17,.89,term));
                float3 radiance=c*lerp(float3(1,1,1),directionMix,_Match)*exp2(_EV);
                float nv=saturate(dot(n,v));
                float3 rimL=normalize(float3(.756,.32,-.475));
                float mask=(id==4||id==5||id==8||id==9||id==10)?0.:1.;
                float rim=smoothstep(.44,.86,1.-nv)*smoothstep(.015,.55,dot(n,rimL))*mask;
                float face=(id==1||id==4||id==2)?1.:0.;
                float3 rimColor=lerp(float3(.379,.683,1.16),float3(.49,.271,.172),1.-_Warm);
                radiance+=_Rim*rim*rimColor;
                radiance+=_Fill*face*saturate(nv*.63+.37)*c*float3(1.,.79,.637);
                if(_Inspect>.5 && _Inspect<1.5)radiance=rim.xxx;
                if(_Inspect>1.5 && _Inspect<2.5)radiance=(face*.8+.04).xxx;
                if(_Inspect>2.5)radiance=dot(radiance,float3(.2126,.7152,.0722)).xxx;
                return float4(ToneK(radiance),1);
            }
            ENDHLSL
        }
    }
}
