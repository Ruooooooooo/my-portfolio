Shader "HarborBook/095-Print"
{
    Properties
    {
        _Plate ("Art sRGB", 2D) = "white" {}
        _Signal ("Signal linear", 2D) = "black" {}
        _Px ("Footprint", Range(0,6)) = 2
        _Protect ("Edge bias", Range(0,300)) = 86
        _Shift ("EV bias", Range(-2,2)) = 0
        _Mark ("0 Warm 1 Group 2 None", Range(0,2)) = 1
        _Mode ("0 Print 1 Luminance 2 Mark 3 Filter", Range(0,3)) = 0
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
            TEXTURE2D(_Signal); SAMPLER(sampler_Signal);
            CBUFFER_START(UnityPerMaterial)
                float _Px;
                float _Protect;
                float _Shift;
                float _Mark;
                float _Mode;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 Plate(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Plate,sampler_Plate,saturate(uv),0).rgb;}
            float Lum(float3 c){return dot(c,float3(.2126,.7152,.0722));}
            float Signal(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Signal,sampler_Signal,saturate(uv),0).r;}

            float3 Mono095(float x)
            {
                float3 a=float3(.010,.024,.039);
                float3 b=float3(.029,.137,.180);
                float3 c=float3(.241,.446,.408);
                float3 e=float3(.962,.767,.491);
                float side=.014;
                float3 z=lerp(a,b,smoothstep(.072-side,.072+side,x));
                z=lerp(z,c,smoothstep(.264-side,.264+side,x));
                z=lerp(z,e,smoothstep(.547-side,.547+side,x));
                return z;
            }
            float4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                float3 raw=Plate(uv);
                float3 col=raw;
                float w=1.;
                [unroll]for(int y=-2;y<=2;y++)
                [unroll]for(int x=-2;x<=2;x++)
                {
                    if(x==0&&y==0)continue;
                    float2 d=float2(x,y);
                    float3 q=Plate(uv+d*_Px/768.);
                    float dif=Lum(q-raw);
                    float k=exp(-.31*dot(d,d)-_Protect*dif*dif);
                    col+=q*k;w+=k;
                }
                col/=w;
                float v=Lum(col)*exp2(_Shift);
                float3 paint=Mono095(v);
                float red=smoothstep(.18,.42,raw.r-max(raw.g,raw.b));
                float accent=lerp(red,Signal(uv),step(.5,_Mark));
                if(_Mark>1.5)accent=0.;
                float3 orange=lerp(float3(.576,.027,.011),float3(1.,.216,.045),smoothstep(.083,.511,v));
                float3 outColor=lerp(paint,orange,accent);
                int check=(int)round(_Mode);
                if(check==1)outColor=v.xxx;
                if(check==2)outColor=accent.xxx;
                if(check==3)outColor=col;
                return float4(outColor,1.);
            }
            ENDHLSL
        }
    }
}
