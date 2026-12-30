Shader "HarborBook/079-Compass"
{
    Properties
    {
        _Ramp ("078 palette", 2D) = "white" {}
        _Switch ("079 angle", 2D) = "white" {}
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
                SelectK(id);
                if(look==3)return float4((id==1?W:.09).xxx,1);
                if(look==4)return float4((id==1?edited*.5+.5:.06),1);
                if(m==7)return float4(c,1);
                if(id==4)c=GazeK(i,n,v,l,0,0,0,.42,1,1,0);
                if(id==6||id==7)c+=base*.17+1.32*smoothstep(.97,.986,dot(n,normalize(v+l)));
                return float4(ToneK(c),1);
            }
            ENDHLSL
        }
    }
}
