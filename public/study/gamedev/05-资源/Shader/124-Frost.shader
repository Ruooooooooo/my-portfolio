Shader "HarborBook/124-Frost"
{
    Properties
    {
        _Plate ("Scene sRGB", 2D) = "white" {}
        _Pattern ("Wet mask mode", Range(0,4)) = 0
        _Seconds ("Time seconds", Float) = 1.2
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

            TEXTURE2D(_Plate); SAMPLER(sampler_Plate);
            CBUFFER_START(UnityPerMaterial)
                float _Pattern;
                float _Seconds;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            #pragma multi_compile_local _ HB_CLEAR HB_BRANCH HB_TIME_HALF HB_WRAP_FIRST HB_UV_HALF
            // TEST_VARIANT HB_CLEAR
            // TEST_VARIANT HB_BRANCH
            // TEST_VARIANT HB_TIME_HALF
            // TEST_VARIANT HB_WRAP_FIRST
            // TEST_VARIANT HB_UV_HALF
            float3 ReadPort(float2 uv)
            {
                return SAMPLE_TEXTURE2D_LOD(_Plate,sampler_Plate,saturate(uv),0).rgb;
            }
            float2 SeedWind(float2 x)
            {
                float3 p=frac(x.xyx*float3(.0983,.1114,.0967));
                p+=dot(p,p.zxy+19.42);
                return frac((p.xx+p.yz)*p.zy);
            }
            float WetMask(float2 uv)
            {
                if(_Pattern<.5)return 1-step(.332,length((uv-float2(.5,.54))*float2(.84,1.15)));
                if(_Pattern<1.5)return step(.5,uv.x);
                if(_Pattern<2.5)return fmod(floor(uv.x*768)+floor(uv.y*768),2);
                return step(.1,_Pattern-3.0);
            }
            float HalfValue(float x){return f16tof32(f32tof16(x));}
            float3 Frost(float2 uv,float time)
            {
                float phase=frac(time*.25);
                #if defined(HB_TIME_HALF)
                    phase=frac(HalfValue(time)*.25);
                #elif defined(HB_WRAP_FIRST)
                    phase=HalfValue(phase);
                #endif
                float2 p=uv*float2(25,19);
                p.y+=phase;
                float2 jitter=SeedWind(floor(p));
                float2 a=frac(p)-.5+(jitter-.5)*.32;
                a.y*=.74;
                float r=length(a);
                float rad=.13+.18*jitter.y;
                float fluid=1-smoothstep(rad-.042,rad,r);
                float edge=1-smoothstep(.007,.026,abs(r-.84*rad));
                float2 offset=-a*fluid*.060;
                float2 tap=float2(.0064,0)*(1-.8*fluid);
                float2 q=uv+offset;
                float3 c=ReadPort(q)*.24;
                c+=(ReadPort(q-tap)+ReadPort(q+tap))*.19;
                c+=(ReadPort(q-tap.yx)+ReadPort(q+tap.yx))*.19;
                c=lerp(c,float3(.235,.482,.508),.34*(1-fluid));
                return c*(1-.20*edge)+float3(.38,.52,.55)*edge*saturate(a.y*4-a.x*2);
            }
            float4 Frag(V input):SV_Target
            {
                float2 uv=input.uv;
                #if defined(HB_UV_HALF)
                    uv=float2(HalfValue(uv.x),HalfValue(uv.y));
                #endif
                float3 clearColour=ReadPort(uv);
                #if defined(HB_CLEAR)
                    return float4(clearColour,1);
                #else
                    float m=WetMask(uv);
                    #if defined(HB_BRANCH)
                        [branch] if(m>.5)return float4(Frost(uv,_Seconds),1);
                        return float4(clearColour,1);
                    #else
                        return float4(lerp(clearColour,Frost(uv,_Seconds),m),1);
                    #endif
                #endif
            }
            ENDHLSL
        }
    }
}
