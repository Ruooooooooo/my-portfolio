Shader "Book/InkOrbit"
{
    Properties
    {
        _Ink ("Ink", Range(0,0.75)) = 0.5
        _Cells ("Cells", Range(10,100)) = 28
        [Enum(Dots,0,Lines,1,Cross,2)] _Mode ("Mode", Float) = 0
        _Shift ("Red Shift", Range(-0.04,0.04)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Ink, _Cells, _Mode, _Shift;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };

            V Vert(float3 pos : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(pos);
                o.uv = uv;
                return o;
            }

            float2 Strip(float2 d, float r, float w)
            {
                return max(0, min(d+w,r) - max(d-w,-r)) / (2*w);
            }

            float Print(float2 g, float k)
            {
                float2 q = abs(frac(g) - 0.5);
                float f = max(fwidth(g.x), fwidth(g.y));
                float w = max(0.0001, f * 0.5);
                float r = sqrt(k / PI);
                float m = (1-smoothstep(r-w, r+w, length(q))) * saturate(r/w);
                if (_Mode > 0.5)
                {
                    float b = _Mode > 1.5 ? 1-sqrt(1-k) : k;
                    float2 a = Strip(q,b*0.5,w) + Strip(1-q,b*0.5,w);
                    m = _Mode > 1.5 ? 1-(1-a.x)*(1-a.y) : a.y;
                }
                return lerp(m, k, smoothstep(0.25, 0.55, f));
            }

            float Disk(float d, float r)
            {
                float w = max(fwidth(d)*0.5, 0.0001);
                return 1-smoothstep(r-w, r+w, d);
            }

            float Red(float2 p)
            {
                float2 t = float2(0.94*p.x+0.34*p.y, 0.94*p.y-0.34*p.x);
                float e = length(t*float2(1,3.6));
                float band = Disk(e,0.96)-Disk(e,0.81)
                           + Disk(e,0.77)-Disk(e,0.74);
                float front = 1-step(0,t.y)*Disk(length(p),0.60);
                return band*front + Disk(length(p-float2(0.55,0.61)),0.105);
            }

            half4 Frag(V i) : SV_Target
            {
                float2 p = i.uv*2-1;
                float2 g = float2(0.8*p.x+0.6*p.y, 0.8*p.y-0.6*p.x)*_Cells*0.5;
                float s = smoothstep(0.43,0.80,length(p-float2(-0.28,0.32)));
                float m = Print(g,_Ink*s);
                float ink = Disk(length(p),0.60) - Disk(length(p),0.58)*(1-m);
                ink *= 1-Red(p);
                float red = Red(p-float2(2*_Shift,0));

                float3 c = lerp(float3(0.97,0.89,0.72),float3(0.01,0.04,0.09),ink);
                c *= lerp(float3(1,1,1),float3(1,0.12,0.035),red);
                return half4(c,1);
            }
            ENDHLSL
        }
    }
}
