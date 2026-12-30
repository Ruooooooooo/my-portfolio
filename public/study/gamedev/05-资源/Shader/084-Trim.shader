Shader "HarborBook/084-Trim"
{
    Properties
    {
        _Scale ("Color scale", Float) = 1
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
                float _Scale;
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
            float4 Frag(V i):SV_Target
            {
                float u=i.uv.x;
                int k=int(floor(i.uv.y*8));
                float v=saturate((frac(i.uv.y*8)*64.-6.)/52.);
                float e=min(v,1.-v);
                float t=sin(6.2831853*u);
                float2 p=float2(t,cos(6.2831853*u));
                float grain=FbmBay(float2(t*4.1,v*10.1)+p.y);
                float m=NoiseBay(p*4.+v*11.);
                float3 ink=float3(.066,.031,.029),brass=float3(.73,.425,.121);
                float3 c=lerp(float3(.116,.031,.021),float3(.438,.092,.043),.78*grain+.22*m);
                if(k==1)
                {
                    c=float3(.029,.172,.171);
                    float d=abs(frac(u*6)-.5)+abs(v-.5);
                    float a=min(abs(d-.418),abs(d-.251));
                    c=lerp(c,brass,1-smoothstep(.022,.048,a));
                    if(e<.078)c=brass;
                }
                if(k==2)c=float3(.854,.693,.492)*(.76+.29*m);
                if(k==3)c=lerp(float3(.17,.134,.13),float3(.411,.335,.286),grain);
                if(k==4)c=brass*(.36+.81*smoothstep(.025,.64,v));
                if(k==5)c=lerp(float3(.026,.079,.123),float3(.099,.339,.413),v)+.024*grain;
                if(k==6)c=float3(.058,.133,.168)*(.68+.31*m+.22*cos(113.097*u));
                if(k==7)c=float3(.066,.277,.207)*(.76+.39*grain);
                float edge=k==2?1.:smoothstep(.0,.072,e);
                c=lerp(ink,c,.45+.55*edge);
                c+=.045*(1.-smoothstep(.0,.038,abs(v-.916)));
                return float4(c*_Scale,1);
            }
            ENDHLSL
        }
    }
}
