Shader "HarborBook/047b-RingProjector"
{
    Properties
    {
        _Tint("Tint",Color)=(1,.31,.06,.9)
        _Slope("Slope cutoff",Range(0,.94))=.55
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent-25" }
        Pass
        {
            Cull Front
            ZTest Always
            ZWrite Off
            Blend SrcAlpha OneMinusSrcAlpha, One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float4 _Tint;
                float _Slope;
            CBUFFER_END
            struct V { float4 pos:SV_POSITION; };
            V Vert(float3 p:POSITION)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                return o;
            }

            half4 Frag(V i):SV_Target
            {
                float2 uv=i.pos.xy/_ScaledScreenParams.xy;
                float raw=SampleSceneDepth(uv);
                #if UNITY_REVERSED_Z
                    float z=raw;
                    float valid=raw;
                #else
                    float z=lerp(UNITY_NEAR_CLIP_VALUE,1.0,raw);
                    float valid=1-raw;
                #endif
                float3 world=ComputeWorldSpacePosition(uv,z,UNITY_MATRIX_I_VP);
                float3 local=TransformWorldToObject(world);
                float3 n=cross(ddx(world),ddy(world));
                n*=rsqrt(max(dot(n,n),1e-14));
                float3 axis=normalize(TransformObjectToWorldDir(float3(0,1,0)));
                float accept=smoothstep(_Slope,_Slope+.05,abs(dot(n,axis)));
                float d=abs(length(local.xz)-.39)-.026;
                float w=clamp(.5*fwidth(d),.0001,.032);
                float coverage=1-smoothstep(-w,w,d);
                float fade=1-smoothstep(.39,.5,abs(local.y));
                clip(valid-.000001);
                clip(.5-max(abs(local.x),max(abs(local.y),abs(local.z))));
                return half4(_Tint.rgb,_Tint.a*coverage*accept*fade);
            }
            ENDHLSL
        }
    }
}
