Shader "HarborBook/103-Field"
{
    Properties
    {
        _Plate ("Art sRGB", 2D) = "white" {}
        _Side ("Source side", Float) = 768
        _Field ("Integration radius", Range(0,5)) = 3
        _Out ("0 Double angle 1 Energy 2 Coherence 3 Gradient", Range(0,3)) = 0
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

            TEXTURE2D(_Plate); SAMPLER(sampler_Plate);
            CBUFFER_START(UnityPerMaterial)
                float _Side;
                float _Field;
                float _Out;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 Plate(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Plate,sampler_Plate,saturate(uv),0).rgb;}
            float Lum(float3 c){return dot(c,float3(.2126,.7152,.0722));}

            float2 D103(float2 p,float stepUV)
            {
                float2 t=float2(stepUV,0.);
                return float2(Lum(Plate(p+t)-Plate(p-t)),Lum(Plate(p+t.yx)-Plate(p-t.yx)))*.5;
            }
            float4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                float pixel=rcp(max(1.,_Side));
                int r=(int)round(_Field);
                float3 tensor=0.;float total=0.;
                [loop]for(int j=-r;j<=r;j++)
                [loop]for(int h=-r;h<=r;h++)
                {
                    float2 v=float2(h,j);
                    float2 d=D103(uv+v*pixel,pixel);
                    float w=exp(-2.*dot(v,v)/max(1.,r*r));
                    tensor+=w*float3(d.x*d.x,d.x*d.y,d.y*d.y);
                    total+=w;
                }
                tensor/=max(total,1.e-8);
                float2 pair=float2(tensor.x-tensor.z,2.*tensor.y);
                float energy=tensor.x+tensor.z;
                float gap=length(pair);
                float c=saturate(gap/(energy+1.e-6));
                float2 tangentPair=gap>1.e-7?-pair/gap:float2(1.,0.);
                float reliability=c*smoothstep(.000006,.00056,energy);
                float3 col=float3(.5+.5*tangentPair,reliability);
                int opt=(int)round(_Out);
                if(opt==1)col=saturate(6.*sqrt(energy)).xxx;
                if(opt==2)col=c.xxx;
                if(opt==3)col=float3(D103(uv,pixel)*.99+.5,.5);
                return float4(col,1.);
            }
            ENDHLSL
        }
    }
}
