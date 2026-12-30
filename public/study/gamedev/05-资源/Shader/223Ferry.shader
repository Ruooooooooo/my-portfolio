Shader "HarborBook/223Ferry"
{
    Properties
    {
        _Lamp ("Lamp", Vector) = (0,1,0,1)
        _Storm ("Storm", Float) = 0
        _Moment ("Moment", Float) = 0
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
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float4 _Lamp;
                float _Storm;
                float _Moment;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float4 paint : COLOR0; };
            V Vert(float3 p : POSITION, float3 n : NORMAL, float4 paint : COLOR)
            {
                V o;
                o.p=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                o.pos=TransformWorldToHClip(o.p);
                o.paint=paint;
                return o;
            }

            half4 Frag(V i, bool face: SV_IsFrontFace) : SV_Target
            {
                float3 n=normalize(i.n);
                float3 v=GetWorldSpaceNormalizeViewDir(i.p);
                if (dot(n,v)<0) n=-n;
                float3 toLight=_Lamp.xyz-i.p;
                float power=_Lamp.w/(1+10*dot(toLight,toLight));
                float3 paint=i.paint.rgb;
                float key=saturate(dot(n,normalize(float3(.57,.95,.62))));
                float3 c=paint*(float3(.54,.66,.74)+float3(.81,.56,.3)*key)*(1-_Storm*float3(.52,.45,.21));
                c+=(paint+.36)*power*float3(1,.64,.15)*(.28+saturate(dot(n,normalize(toLight+1e-6)))*1.5);
                int kind=(int)round(i.paint.a*255);
                if (kind==1) c=lerp(float3(.34,.084,.022),float3(1.33,.95,.38),saturate(_Lamp.w));
                if (kind==2) {
                    float a=sin(i.p.z*36+1.6*sin(i.p.x*4+_Moment)+_Moment);
                    c=lerp(float3(.081,.236,.308),float3(.62,.73,.72),pow(1-saturate(n.y*v.y),2))+.1*smoothstep(.97,1,a);
                }
                if (kind==3) c=paint*float3(1.15,.91,.71);
                float fade=1-exp(-max(0,distance(_WorldSpaceCameraPos,i.p)-4.4)*.09);
                c=lerp(c,lerp(float3(.53,.63,.68),float3(.27,.38,.51),_Storm),fade);
                #ifndef UNITY_COLORSPACE_GAMMA
                    c=SRGBToLinear(saturate(c));
                #endif
                return half4(c,1);
            }
            ENDHLSL
        }
    }
}
