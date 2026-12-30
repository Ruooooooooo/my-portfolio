Shader "HarborBook/097-Compass"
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
        _Cut ("Main boundary", Range(-.65,.65)) = 0.21
        _Soft ("Face softness", Range(0,1)) = 0.82
        _Warp ("Art direction", Range(-1,1)) = 1
        _Feather ("Transition", Range(.001,.17)) = 0.026
        _Key ("Key strength", Range(0,2)) = 1.2
        _Fill ("Other light", Range(0,2)) = 0.72
        _Cool ("Cool factor", Range(0,1)) = 1
        _Cast ("Sail shadow", Range(0,1)) = 0
        _Mode ("0 Hero 1 Stack 2 Shape 3 Delta 4 Before 5 Chroma 6 Mark", Range(0,6)) = 0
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
                float _Cut;
                float _Soft;
                float _Warp;
                float _Feather;
                float _Key;
                float _Fill;
                float _Cool;
                float _Cast;
                float _Mode;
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
            float3 ShapeK(float3 p,float3 oldN,float id,float factor,out float mask)
            {
                float3 offset=p-float3(0,.365,.054);
                float3 abc=float3(.62,.775,.594);
                float3 proxy=offset/(abc*abc);
                proxy*=rsqrt(max(1.e-6,dot(proxy,proxy)));
                mask=(id==1?smoothstep(.16,.41,p.z):0.)*step(.12,dot(proxy,oldN));
                return normalize(lerp(oldN,proxy,mask*factor));
            }
            float ArtDelta(float3 p,float id,float3 L,float mask)
            {
                float2 q=p.xy;
                float side=L.x<0?-1.:1.;
                q.x*=side;
                float enter=smoothstep(.32,.65,abs(L.x))*(1.-smoothstep(.87,1.,abs(L.x)));
                float around=1.-smoothstep(.04,.49,abs(L.y-.27));
                float eye=SpotK(q-float2(-.226,.325),float2(.172,.111));
                float tip=SpotK(q-float2(-.057,.082),float2(.142,.113));
                float mouth=SpotK(q-float2(-.071,-.111),float2(.114,.073));
                float cold=SpotK(q-float2(-.172,.123),float2(.139,.088));
                float cheek=SpotK(q-float2(-.098,.222),float2(.272,.202));
                return mask*enter*around*(.32*eye+.09*tip+.168*mouth-.17*cold+.103*cheek);
            }
            float3 ThreeTones(float3 a,float3 b,float3 c,float darkToMid,float midToBright)
            {
                return lerp(lerp(a,b,darkToMid),c,midToBright);
            }
            float4 Frag(V i):SV_Target
            {
                float part=round(i.part.x*64.);
                float m;
                float3 p=i.p,l=SunK(),v=normalize(i.view);
                float3 n=ShapeK(p,normalize(i.n),part,_Soft,m);
                float base=dot(n,l),fill=saturate(dot(n,normalize(float3(-.913,.36,-.39))));
                float delta=ArtDelta(p,part,l,m)*_Warp;
                float score=base+delta;
                float q=score-_Cut;
                float width=max(_Feather,.5*fwidth(q));
                float a=smoothstep(-width,width,q);
                float b=smoothstep(-width,width,q-.46);
                float shadow=1.-_Cast*(1.-smoothstep(.112,.142,abs(p.y+.413*p.x-.198)));
                float light=1.-exp(-_Key*2.2);
                float3 paint=CostumeK(part,i);
                float skin=(part==1||part==2)?1.:0.;
                float3 shadowColor=lerp(paint*float3(.43,.352,.553),paint*float3(.66,.32,.44),skin);
                float3 middle=paint*float3(1.06,.815,.732);
                float3 sun=paint*float3(1.16,1.01,.982);
                float3 col=ThreeTones(shadowColor,middle,sun,a,b);
                float3 warmKey=lerp(shadowColor,col,shadow*light);
                float3 cold=lerp(float3(.069,.285,.521),float3(.362,.446,.76),skin);
                float wrap=pow(saturate(1.-dot(n,v)),1.64)*smoothstep(.05,.46,fill);
                float level=(1.-exp(-_Fill*1.3))*(.16*fill+.785*wrap);
                col=lerp(warmKey,lerp(paint*float3(1.1,.74,.37),cold,_Cool),level);
                float lit=shadow*light;
                if(part==11||part==12)
                {
                    col+=float3(.096,.064,.091)*lit*RingK(p.y+.049*cos(p.x*8.),.793,.071)*smoothstep(-.15,.15,dot(n,l));
                }
                if(part==6||part==7)col+=lit*(.26*paint+2.*smoothstep(.953,.989,dot(n,normalize(l+v))));
                if(part==4)col=EyeK(i,n,v,l)*lerp(.59,1.,lit);
                int mode=(int)round(_Mode);
                if(mode==1)
                {
                    float oa=smoothstep(_Cut-width,_Cut+width,fill);
                    float ob=smoothstep(_Cut+.46-width,_Cut+.46+width,fill);
                    col=_Key*col+_Fill*ThreeTones(shadowColor,middle,sun,oa,ob)*float3(.58,.92,1.26);
                }
                SelectK(part);
                col=ToneK(col);
                if(mode==2)col=(.035+.55*a+.415*b).xxx;
                if(mode==3)col=float3(.08+max(-delta,0.)*2.,.076+max(delta,0.)*1.6,.071);
                if(mode==4)col=(.5+.5*base).xxx;
                if(mode==5)col=level.xxx;
                if(mode==6)col=shadow.xxx;
                return float4(col,1.);
            }
            ENDHLSL
        }
    }
}
