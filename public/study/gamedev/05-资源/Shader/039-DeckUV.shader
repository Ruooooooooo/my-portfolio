Shader "HarborBook/039-DeckUV"
{
    Properties
    {
        _Affine ("Force affine", Range(0,1)) = 0
        _Ratio ("Far w", Range(1,6)) = 4
        _Rows ("Rows of planks", Range(2,15)) = 8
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
                float _Affine;
                float _Ratio;
                float _Rows;
            CBUFFER_END

            struct V
            {
                float4 pos : SV_POSITION;
                float2 uv : TEXCOORD0;
                float3 raw : TEXCOORD1;
            };

            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                float w=lerp(1.0,_Ratio,uv.y);
                float x=0.88*(uv.x*2-1);
                float y=lerp(-0.80,0.80*_Ratio,uv.y);
                o.pos=float4(x,y,0.5*w,w);
                o.uv=uv;
                o.raw=float3(uv*w,w);
                return o;
            }

            float Band(float d,float width)
            {
                float aa=max(fwidth(d)*0.55,0.0001);
                return 1-smoothstep(width-aa,width+aa,abs(d));
            }

            half4 Frag(V i) : SV_Target
            {
                float2 flatUV = i.raw.xy/i.raw.z;
                float2 uv = lerp(i.uv,flatUV,step(0.5,_Affine));
                float2 cell = uv*float2(4,_Rows);
                float tone=frac(0.5*(floor(cell.x)+floor(cell.y)));
                float3 col=lerp(float3(0.018,0.080,0.114),float3(0.08,0.31,0.31),2*tone);
                float2 dist=abs(frac(cell+0.5)-0.5);
                float seam=max(Band(dist.x,0.012),Band(dist.y,0.02));
                col=lerp(col,float3(0.006,0.017,0.03),seam);
                float rails=Band(abs(uv.x-0.5)-0.455,0.014);
                float mark=Band(uv.y-0.5,0.009);
                col=lerp(col,float3(1,0.73,0.26),rails);
                col=lerp(col,float3(1,0.21,0.07),mark);
                return half4(col,1);
            }
            ENDHLSL
        }
    }
}
