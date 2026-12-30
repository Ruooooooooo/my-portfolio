Shader "HarborBook/044-Window"
{
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent-10" }
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            Cull Off
            ZWrite Off
            ZTest Always
            Stencil
            {
                Ref 1
                ReadMask 1
                WriteMask 0
                Comp Equal
                Pass Keep
            }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                o.uv=uv;
                return o;
            }

            half4 Frag(V i) : SV_Target
            {
                float2 p=i.uv*2-1;
                float3 ink=float3(0.014,0.044,0.073);
                float3 gilt=float3(1,0.63,0.22);
                float3 sky=lerp(float3(1,0.42,0.18),float3(0.08,0.19,0.28),smoothstep(-0.3,0.8,p.y));
                float moon=step(length(p-float2(.25,.32)),.23);
                sky=lerp(sky,float3(1,.82,.46),moon);
                float ridge=-.045+.08*sin(7*p.x)+.024*cos(23*p.x);
                sky=lerp(sky,float3(0.057,0.11,0.14),step(p.y,ridge));
                float water=sin(92*p.y+sin(14*p.x));
                float3 sea=lerp(ink,float3(0.075,0.27,0.29),smoothstep(-.8,-.1,p.y));
                float glint=step(abs(p.x-.25+.032*water),.155)*smoothstep(.82,.97,water);
                float3 col=lerp(sky,lerp(sea,gilt,glint),step(p.y,-.18));
                float rim=step(.758,length(p))*(1-step(.785,length(p)));
                return half4(lerp(col,gilt,rim),1);
            }
            ENDHLSL
        }
    }
}
