Shader "HarborBook/048-Badge"
{
    Properties
    {
        _Radius("Radius",Range(.1,.92))=.66
        _Rim("Rim",Range(.002,.18))=.05
        [Toggle(_BADGE_RIM)]_UseRim("Use Rim",Float)=0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="TransparentCutout"
               "Queue"="AlphaTest" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "048-Badge.hlsl"
        CBUFFER_START(UnityPerMaterial)
            float _Radius,_Rim,_UseRim;
        CBUFFER_END
        struct V {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;};
        V Vert(float3 p:POSITION,float2 uv:TEXCOORD0)
        {
            V o; o.pos=TransformObjectToHClip(p);o.uv=uv;return o;
        }
        float CutBadge(float2 uv)
        {
            float d;
            HarborBadge_float(uv,_Radius,d);
            #if defined(_BADGE_RIM)
                clip(_Rim-d);
            #else
                clip(-d);
            #endif
            return d;
        }
        ENDHLSL

        Pass
        {
            Name "BadgeForward"
            Tags { "LightMode"="UniversalForwardOnly" }
            Cull Off
            ZTest LEqual
            ZWrite On
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma shader_feature_local_fragment _ _BADGE_RIM
            // TEST_VARIANT _BADGE_RIM
            half4 Frag(V i):SV_Target
            {
                float d=CutBadge(i.uv);
                float3 ink=float3(.01,.135,.195);
                float3 gold=float3(1,.55,.09);
                return half4(d>0?gold:ink,1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "BadgeDepth"
            Tags { "LightMode"="DepthOnly" }
            Cull Off
            ZTest LEqual
            ZWrite On
            ColorMask 0
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma shader_feature_local_fragment _ _BADGE_RIM
            // TEST_VARIANT _BADGE_RIM
            half4 Frag(V i):SV_Target
            {
                CutBadge(i.uv);
                return 0;
            }
            ENDHLSL
        }
    }
    CustomEditor "HarborBadgeGUI"
}
