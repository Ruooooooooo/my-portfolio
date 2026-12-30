Shader "HarborBook/094-Lens"
{
    Properties
    {
        _Scene ("Scene sRGB", 2D) = "white" {}
        _Range ("Inverse depth linear", 2D) = "white" {}
        _Focus ("Focal plane", Range(2,90)) = 4
        _Spread ("Blur radius factor", Range(0,56)) = 18
        _Guard ("Reject near foreground", Range(0,1)) = 1
        _Grade ("Cool shadow warm light", Range(0,1)) = 0
        _Check ("0 Final 1 Z 2 Radius 3 Value", Range(0,3)) = 0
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

            TEXTURE2D(_Scene); SAMPLER(sampler_Scene);
            TEXTURE2D(_Range); SAMPLER(sampler_Range);
            CBUFFER_START(UnityPerMaterial)
                float _Focus;
                float _Spread;
                float _Guard;
                float _Grade;
                float _Check;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float InvZ(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Range,sampler_Range,uv,0).r*.5;}
            float3 ReadScene(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Scene,sampler_Scene,uv,0).rgb;}
            float4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                float iz=InvZ(uv),off=iz-rcp(_Focus);
                float r=min(15.,abs(off)*_Spread);
                float3 sum=ReadScene(uv);float den=1.;
                if(r>.35)
                {
                    [loop]for(int j=0;j<96;j++)
                    {
                        float angle=2.3999632*j;
                        float2 dt=float2(cos(angle),sin(angle))*sqrt((j+.5)/96.)*r/512.;
                        float2 u=saturate(uv+dt);
                        float w=1.-_Guard*smoothstep(.012,.045,InvZ(u)-iz);
                        sum+=w*ReadScene(u);den+=w;
                    }
                }
                float3 col=sum/den;
                float lum=dot(col,float3(.2126,.7152,.0722));
                float3 tinted=lerp(float3(.78,.946,1.12),float3(1.16,1.015,.868),smoothstep(.04,.55,lum));
                col=lerp(col,col*tinted,_Grade);
                int mode=(int)round(_Check);
                if(mode==1)col=(iz*2.).xxx;
                if(mode==2)col=(off>0?float3(1,.24,.08):float3(.11,.65,1))*r*.085;
                if(mode==3)col=dot(col,float3(.2126,.7152,.0722)).xxx;
                return float4(col,1.);
            }
            ENDHLSL
        }
    }
}
