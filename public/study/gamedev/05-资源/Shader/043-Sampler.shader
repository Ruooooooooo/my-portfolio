Shader "HarborBook/043-Sampler"
{
    Properties
    {
        _Tile("Tile",2D)="white" {}
        _Count("Repeats",Range(0.5,12))=3
        _Shift("Pan",Range(-1,1))=0
        [Enum(Auto,0,LevelZero,1,Wrapped,2,Gradient,3,Footprint,4)]
        _Mode("Sample rule",Float)=0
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
            TEXTURE2D(_Tile);
            SAMPLER(sampler_Tile);
            CBUFFER_START(UnityPerMaterial)
                float _Count;
                float _Shift;
                float _Mode;
                float _Pad;
                float4 _Tile_TexelSize;
            CBUFFER_END

            struct V {float4 pos:SV_POSITION; float2 uv:TEXCOORD0;};
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                o.uv=uv;
                return o;
            }

            half4 Frag(V i):SV_Target
            {
                float h=1.0-0.95*i.uv.y;
                float2 u=(i.uv-float2(0.5,0))*_Count/h+float2(_Shift,0);
                float2 dx=ddx(u),dy=ddy(u);
                float2 folded=frac(u);
                float4 normal=SAMPLE_TEXTURE2D(_Tile,sampler_Tile,u);
                float4 zero=SAMPLE_TEXTURE2D_LOD(_Tile,sampler_Tile,u,0);
                float4 seam=SAMPLE_TEXTURE2D(_Tile,sampler_Tile,folded);
                float4 fixedUV=SAMPLE_TEXTURE2D_GRAD(_Tile,sampler_Tile,folded,dx,dy);
                float rho=max(length(dx*_Tile_TexelSize.zw),length(dy*_Tile_TexelSize.zw));
                float lod=max(0,log2(max(rho,0.00001)));
                if (_Mode>3.5) return half4(lod/9,1-lod/9,0,1);
                if (_Mode>2.5) return fixedUV;
                if (_Mode>1.5) return seam;
                if (_Mode>0.5) return zero;
                return normal;
            }
            ENDHLSL
        }
    }
}
