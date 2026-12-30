Shader "HarborBook/076-Cards"
{
    Properties
    {
        _Cut ("Cutoff", Range(0,1)) = 0.42
        _Mode ("0 Color 1 Cut 2 Mask 3 Coverage 4 View", Range(0,4)) = 0
        _Curl ("Bend", Range(-.3,.3)) = 0.15
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            ZWrite On
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Cut;
                float _Mode;
                float _Curl;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float HCard(float x){return frac(sin(x*13.17+6.77)*21653.58);}
            float Mask(float2 uv,out float3 flow)
            {
                float v=1.-uv.y;
                float q=uv.x;
                float alpha=0,der=0,dist=10;
                [unroll]for(int j=0;j<32;j++)
                {
                    float u=(j+.5)/32;
                    float phase=6.28*HCard(j+4.);
                    float wave=.021*sin(6*v+phase);
                    float x=.48+(u-.5)*(.484-.292*v)+_Curl*sin(5*v)+wave;
                    float dx=abs(q-x);
                    float a=.62+.379*HCard(j+.143);
                    float r=.003+.012*(1.-smoothstep(.15,a,v));
                    float strand=(1.-smoothstep(r*.39,r,dx))*(1.-smoothstep(a-.12,a,v))*smoothstep(.0,.055,v);
                    alpha=1.-(1.-alpha)*(1.-strand);
                    if(dx<dist)
                    {
                        der=-(u-.5)*.292+_Curl*5*cos(5*v)+.126*cos(6*v+phase);
                        dist=dx;
                    }
                }
                flow=normalize(float3(der,-1,0));
                return alpha;
            }
            float4 Frag(V i):SV_Target
            {
                float3 t;
                float m=Mask(i.uv,t);
                int mode=(int)round(_Mode);
                float3 c=lerp(float3(.026,.012,.053),float3(.219,.106,.134),1.-i.uv.y);
                c+=pow(saturate(1.-abs(t.x-.24)),8)*float3(.095,.125,.22);
                if(mode==2)return float4(m.xxx,1);
                if(mode==3)return float4(t*.5+.5,m);
                if(mode==4){clip(m-_Cut);return float4(c,1);}
                float3 paper=float3(.71,.62,.49);
                return float4(lerp(paper,c,mode==1?step(_Cut,m):m),1);
            }
            ENDHLSL
        }
    }
}
