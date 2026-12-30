Shader "HarborBook/123-LanternCard"
{
    Properties
    {
        _Power ("Intensity", Float) = 1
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
                float _Power;
            CBUFFER_END

            struct Attributes
            {
                float3 pos : POSITION;
                float2 uv : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };
            struct V { float4 p:SV_Position; float2 uv:TEXCOORD0; float layer:TEXCOORD1; };
            V Vert(Attributes v)
            {
                UNITY_SETUP_INSTANCE_ID(v);
                V o;
                o.p=TransformObjectToHClip(v.pos);
                o.uv=v.uv;
                o.layer=TransformObjectToWorld(float3(0,0,0)).z;
                return o;
            }

            #pragma multi_compile_instancing
            // TEST_VARIANT INSTANCING_ON
            half4 Frag(V i):SV_Target
            {
                float2 p=i.uv-.5;
                float3 c=i.layer<.5?float3(.012,.083,.097):
                    (i.layer<1.5?float3(.58,.26,.071):
                    (i.layer<2.5?float3(.32,.045,.011):float3(.09,.008,.03)));
                if(max(abs(p.x),abs(p.y))>.44)c=float3(.88,.54,.175);
                float r=length(p-float2(0,.04));
                if(r<.277)c=float3(.93,.32,.08);
                if(r<.227)c=float3(.71,.047,.006);
                if(abs(p.x)<.015&&abs(p.y-.04)<.255)c=float3(1,.53,.075);
                if(abs(p.x)<.077&&p.y<-.22&&p.y>-.37)c=float3(.008,.012,.023);
                return half4(c*_Power,1);
            }
            ENDHLSL
        }
    }
}
