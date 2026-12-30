Shader "HarborBook/078-PaintRamp"
{
    Properties
    {
        _Show ("0 Data 1 Display", Range(0,1)) = 0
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
                float _Show;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 InkPalette(float x,int band)
            {
                float3 shade=float3(.476,.282,.37),edge=float3(.89,.474,.298),sun=float3(1.,.89,.736);
                if(band==1){shade=float3(.443,.286,.562);edge=float3(.665,.608,.789);sun=float3(.98,.976,.94);}
                if(band==2){shade=float3(.427,.247,.328);edge=float3(.842,.538,.355);sun=float3(1.,.962,.797);}
                if(band==3){shade=float3(.27,.384,.64);edge=float3(.597,.633,.87);sun=float3(.993,.968,.94);}
                float a=.5+(band==1?.061:(band==2?-.08:0));
                return lerp(lerp(shade,edge,smoothstep(a-.052,a-.013,x)),sun,smoothstep(a-.008,a+.019,x));
            }

            float4 Frag(V i):SV_Target
            {
                int band=(int)min(3,floor(i.uv.y*4));
                float3 color=InkPalette(i.uv.x,band);
                if(_Show>.5 && frac(i.uv.y*4)<.019)color=0;
                return float4(color,1);
            }
            ENDHLSL
        }
    }
}
