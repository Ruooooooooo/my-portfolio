Shader "HarborBook/081-Shell"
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
        _Kind ("0 Local 1 Pixel 2 Wrong fixed", Range(0,2)) = 1
        _Expand ("Local expansion", Range(0,.06)) = 0.014
        _Pixels ("Pixel width", Range(0,9)) = 2.3
        _ZPush ("NDC push", Range(0,.01)) = 0.00048
        _Layer ("Per part control", Range(0,1)) = 1
        _ColorMix ("Tint lines", Range(0,1)) = 1
        _ShiftX ("Bench pan", Range(-1,1)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry+10" }
        Pass
        {
            Cull Front
            ZWrite On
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
                float _Kind;
                float _Expand;
                float _Pixels;
                float _ZPush;
                float _Layer;
                float _ColorMix;
                float _ShiftX;
            CBUFFER_END

            struct V {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float4 part:TEXCOORD1;};
            float2 TurnS(float2 p,float a)
            {
                float s=sin(radians(a)),c=cos(radians(a));
                return float2(c*p.x-s*p.y,s*p.x+c*p.y);
            }
            float3 RotateS(float3 p)
            {
                p.xz=TurnS(p.xz,-_Yaw);
                p.yz=TurnS(p.yz,-_Pitch);
                return p;
            }
            float4 CameraS(float3 p)
            {
                if(_Card<.5)return TransformObjectToHClip(p);
                float3 q=RotateS(p);
                return float4((q.xy-float2(0,_Offset))*_Zoom,.5-q.z*.22,1);
            }
            float2 DivS(float4 q){return q.xy/max(1.e-5,q.w);}
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0,float3 n:NORMAL,float4 tag:COLOR)
            {
                V o;
                float part=round(tag.x*64.);
                float weight=1;
                bool interior=part==3 || part==4 || part==5 || part==8 || part==9 || part==10;
                if(_Layer>.5)
                {
                    if(interior)weight=0.;
                    if(part==6||part==7)weight=.27;
                    if(part==12)weight=lerp(.87,.19,smoothstep(.78,1.,uv.y));
                    if(part==1)weight=lerp(.94,.42,smoothstep(.04,.48,p.z));
                }
                float4 a=CameraS(p);
                if(_Kind<.5)a=CameraS(p+n*(_Expand*weight));
                else
                {
                    float4 b=CameraS(p+n*.015);
                    float2 wh=_ScaledScreenParams.xy;
                    float2 vec=(DivS(b)-DivS(a))*.5*wh;
                    float2 dir=vec*rsqrt(max(dot(vec,vec),1.e-5));
                    float2 scale=_Kind>1.5?float2(.002,.002):2./wh;
                    a.xy+=dir*scale*_Pixels*weight*a.w;
                }
                float sg=1.;
                #if UNITY_REVERSED_Z
                if(_Card<.5)sg=-1.;
                #endif
                a.z+=sg*_ZPush*a.w;
                if(_Card>.5)a.x+=_ShiftX;
                o.pos=a;o.uv=uv;o.part=float4(part,weight,0,0);
                return o;
            }

            float4 Frag(V i):SV_Target
            {
                if(i.part.y<.01)discard;
                float3 ink=float3(.024,.008,.023);
                float k=round(i.part.x);
                if(k==1||k==2)ink=float3(.134,.034,.039);
                if(k==13||k==14)ink=float3(.018,.032,.054);
                if(k==6||k==7||k==15)ink=float3(.133,.036,.011);
                return float4(lerp(float3(.005,.005,.006),ink,_ColorMix),1.);
            }
            ENDHLSL
        }
    }
}
