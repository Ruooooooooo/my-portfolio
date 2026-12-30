Shader "HarborBook/045-Lantern"
{
    Properties
    {
        _Warm("Warm",Range(0,1))=1
        _Opacity("Opacity",Range(0,1))=0.6
        _Offset("Horizontal offset",Range(-0.45,0.45))=-0.23
        [ToggleUI] _Pre("Premultiply",Float)=1
        [Enum(UnityEngine.Rendering.BlendMode)] _Source("Source factor",Float)=1
        [Enum(UnityEngine.Rendering.BlendMode)] _Destination("Destination factor",Float)=10
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent"
               "RenderType"="Transparent" }
        Pass
        {
            Cull Off
            ZTest LEqual
            ZWrite Off
            Blend [_Source] [_Destination], One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Warm, _Opacity, _Offset, _Pre;
                float _Source, _Destination;
            CBUFFER_END
            struct V {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0)
            {
                V o; o.pos=TransformObjectToHClip(p); o.uv=uv; return o;
            }

            float Fill(float d)
            {
                float w=max(fwidth(d),.0004);
                return 1-smoothstep(-.5*w,.5*w,d);
            }

            half4 Frag(V i):SV_Target
            {
                float2 p=i.uv*2-1-float2(_Offset,0.09);
                float r=length(p*float2(1,1.105));
                float glass=Fill(r-.543);
                float rim=Fill(abs(r-.50)-.012);
                float rib=Fill(abs(length(p*float2(1.63,1.105))-.50)-.007);
                float cap=Fill(max(abs(p.x)-.165,abs(abs(p.y)-.482)-.033));
                float cord=Fill(abs(p.x)-.009)*saturate(Fill(.48-p.y)+Fill(abs(p.y+.54)-.055));
                float tail=Fill(max(abs(p.x)-.036,abs(p.y+.67)-.117));
                tail*=1-step(.004,abs(abs(p.x)-.013))*step(p.y,-.615)*step(.01,abs(p.x))*step(abs(p.x),.023);
                tail=max(tail,Fill(length(p+float2(0,.55))-.032));
                float ink=saturate(rim+rib+cap+cord+tail);
                float alpha=saturate(_Opacity)*saturate(glass+ink);
                float3 col=lerp(float3(.018,.61,.81),float3(.98,.14,.026),_Warm);
                col=lerp(col,float3(1,.75,.31),ink);
                if (_Pre>.5) col*=alpha;
                return half4(col,alpha);
            }
            ENDHLSL
        }
    }
}
