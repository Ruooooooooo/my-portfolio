Shader "HarborBook/143-RockPrint"
{
    Properties
    {
        _Relief ("Height 512 (Linear, Repeat)", 2D) = "gray" {}
        _Repeat ("Tile Count", Range(1,12)) = 1
        _Slope ("Slope Gain", Range(0,12)) = 6
        _Angle ("Light Angle", Range(-3.15,3.15)) = 1.9
        _Level ("Tide Level", Range(0,1)) = 0.29
        _Edge ("Edge Light", Range(0,1)) = 0.22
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

            TEXTURE2D(_Relief); SAMPLER(sampler_Relief);
            CBUFFER_START(UnityPerMaterial)
                float _Repeat;
                float _Slope;
                float _Angle;
                float _Level;
                float _Edge;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float ReadH(float2 uv)
            {
                return SAMPLE_TEXTURE2D(_Relief, sampler_Relief, uv).r;
            }
            half4 Frag(V i):SV_Target
            {
                float2 uv=i.uv*_Repeat;
                float2 stepU=float2(1.0/512.0,0);
                float height=ReadH(uv);
                float dx=ReadH(uv+stepU)-ReadH(uv-stepU);
                float dy=ReadH(uv+stepU.yx)-ReadH(uv-stepU.yx);
                float3 n=normalize(float3(-float2(dx,dy)*_Slope,1));
                float3 L=normalize(float3(cos(_Angle),sin(_Angle),.39));
                float d=saturate(dot(n,L));
                float3 warm=lerp(float3(.08,.053,.052),float3(.58,.415,.235),smoothstep(.3,.78,height));
                float3 cold=lerp(float3(.008,.031,.052),float3(.045,.201,.212),height);
                float v=height-_Level;
                float fw=max(fwidth(v),.006);
                float land=smoothstep(-fw,fw,v);
                float3 rgb=lerp(cold,warm,land)*(.32+d);
                float crest=1-smoothstep(.006,.006+fw,abs(v));
                rgb+=float3(.65,.85,.72)*crest*_Edge;
                return half4(rgb,1);
            }
            ENDHLSL
        }
    }
}
