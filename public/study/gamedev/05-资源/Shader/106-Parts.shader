Shader "HarborBook/106-Parts"
{
    Properties
    {
        _Card ("Card", Float) = 1
        _Yaw ("Yaw", Float) = -22
        _Pitch ("Pitch", Float) = 0
        _Zoom ("Zoom", Float) = 0.596
        _Offset ("Offset", Float) = 0.446
        _ShiftX ("ShiftX", Float) = 0.33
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
                float _ShiftX;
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

            half4 Frag(V i):SV_Target
            {
                int m=(int)round(i.part.x*64);
                float accent=m==15?1.:0.;
                float protect=(m==1||m==2||m==4||m==5||(m>=8&&m<=10))?1.:0.;
                float key=(m==6||m==14)?1.:0.;
                return half4(accent,protect,key,1.);
            }
            ENDHLSL
        }
    }
}
