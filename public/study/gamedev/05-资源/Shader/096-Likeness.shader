Shader "HarborBook/096-Likeness"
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
        _Soft ("Face proxy", Range(0,1)) = 0.8
        _Scale ("Head size", Range(.85,1.3)) = 1
        _Push ("Depth push", Range(-.4,.4)) = 0
        _View ("0 Paint 1 Normal 2 Shadow 3 Shape 4 Weight", Range(0,4)) = 0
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
                float _Soft;
                float _Scale;
                float _Push;
                float _View;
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
                // Intentionally nonphysical portrait lens. Bend in NDC around the head,
                // using the original surface for lighting and clip depth.
                float4 center=_Card>.5?float4((CameraK(float3(0,.355,0)).xy-float2(0,_Offset))*_Zoom,.5,1.):TransformObjectToHClip(float3(0,.355,0));
                float3 fwd=_Card>.5?float3(0,0,1):normalize(TransformWorldToObjectDir(GetWorldSpaceViewDir(TransformObjectToWorld(float3(0,.355,0)))));
                if(_Card>.5)
                {
                    fwd.yz=TurnK(fwd.yz,_Pitch);fwd.xz=TurnK(fwd.xz,_Yaw);
                }
                float front=dot(p-float3(0,.355,0),fwd);
                float head=smoothstep(-.65,.08,p.y);
                float amp=lerp(1.,_Scale+_Push*clamp(front,-.72,.82),head);
                if(center.w>.01&&o.pos.w>.01)
                {
                    float2 anchor=center.xy/center.w*o.pos.w;
                    o.pos.xy=lerp(anchor,o.pos.xy,amp);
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
            float4 Frag(V i):SV_Target
            {
                float id=round(i.part.x*64);
                SelectK(id);
                float mask;
                float3 n=ShapeK(i.p,normalize(i.n),id,_Soft,mask);
                float3 l=SunK(),v=normalize(i.view);
                float nl=dot(n,l);
                float k=smoothstep(.18,.222,nl);
                float3 paper=CostumeK(id,i);
                float3 c=paper*lerp(float3(.63,.32,.431),float3(1.11,1.05,.954),k);
                if(id==4)c=EyeK(i,n,v,l);
                if(id==6||id==7)c+=paper*(.43+pow(saturate(dot(n,normalize(l+v))),24.)*2.);
                if(id==12||id==11)c+=k*.04*RingK(i.p.y+.042*sin(i.p.x*7.),.826,.077);
                c=ToneK(c);
                int show=(int)round(_View);
                if(show==1)c=n*.5+.5;
                if(show==2)c=k.xxx;
                if(show==3)c=.02;
                if(show==4)c=mask.xxx;
                return float4(c,1.);
            }
            ENDHLSL
        }
    }
}
