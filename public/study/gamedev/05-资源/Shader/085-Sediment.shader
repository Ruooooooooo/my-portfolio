Shader "HarborBook/085-Sediment"
{
    Properties
    {
        _Alpha ("Coverage", Float) = 1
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
                float _Alpha;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float HashBay(float2 p)
            {
                float3 h=frac(float3(p.xyx)*float3(.1031,.11369,.13787));
                h+=dot(h,h.yzx+19.19);
                return frac((h.x+h.y)*h.z);
            }
            float NoiseBay(float2 p)
            {
                float2 g=floor(p),t=frac(p);t=t*t*(3-2*t);
                return lerp(lerp(HashBay(g),HashBay(g+float2(1,0)),t.x),lerp(HashBay(g+float2(0,1)),HashBay(g+1),t.x),t.y);
            }
            float FbmBay(float2 p)
            {
                return .56*NoiseBay(p)+.28*NoiseBay(2.08*p+3.9)+.16*NoiseBay(4.32*p-8.7);
            }
            float Ftile(float2 uv,float2 cells)
            {
                float2 p=uv*cells,g=floor(p),f=frac(p);f=f*f*(3-2*f);
                float2 a=g-cells*floor(g/cells);
                float2 b=(g+1)-cells*floor((g+1)/cells);
                return lerp(lerp(HashBay(a),HashBay(float2(b.x,a.y)),f.x),lerp(HashBay(float2(a.x,b.y)),HashBay(b),f.x),f.y);
            }
            float4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                float f=Ftile(uv,float2(7,8));
                float t=Ftile(uv,float2(19,19));
                float2 q=uv+float2(.02,.034)*(f+.4*t);
                float strata=.5+.5*sin(6.2831853*(q.y*13+.71*f));
                float grain=Ftile(q,float2(116,214));
                float v=saturate(.45*f+.245*t+.14*strata+.192*grain);
                float split=1.-smoothstep(.002,.038,abs(f+.05*t-.432));
                return float4(v,split,grain,_Alpha);
            }
            ENDHLSL
        }
    }
}
