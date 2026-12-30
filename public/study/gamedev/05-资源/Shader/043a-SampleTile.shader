Shader "HarborBook/043a-SampleTile"
{
    Properties
    {
        _Count ("Checks", Float) = 16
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
                float _Count;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            half4 Frag(V i):SV_Target
            {
                float2 q=i.uv*_Count;
                float2 id=floor(q);
                float alt=frac((id.x+id.y)*0.5)*2;
                float2 p=frac(q)-0.5;
                float3 col=lerp(float3(0.008,0.04,0.07),float3(0.82,0.68,0.41),alt);
                float2 v=abs(frac(i.uv*2.0)-0.5);
                float gold=step(0.432,v.x+v.y)*step(v.x+v.y,0.52);
                float dotMark=1-step(0.078,length(v));
                col=lerp(col,float3(0.97,0.12,0.021),saturate(gold+dotMark));
                col*=0.74+0.26*step(0.03,abs(p.y));
                return half4(col,1);
            }
            ENDHLSL
        }
    }
}
