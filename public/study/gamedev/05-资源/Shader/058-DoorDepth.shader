Shader "HarborBook/058-DoorDepth"
{
    Properties
    {
        _Paint ("Base sRGB", 2D) = "white" {}
        _VectorMap ("Raw vectors Linear", 2D) = "bump" {}
        _Height ("Height Linear", 2D) = "black" {}
        _Mode ("0 flat 1 offset 2 layers 3 POM 4 refine 5 shadow", Range(0,5)) = 3
        _ViewAngle ("View angle", Range(-80,80)) = 55
        _Scale ("Height in UV", Range(0,.12)) = 0.065
        _Steps ("Layers", Range(2,96)) = 16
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

            TEXTURE2D(_Paint); SAMPLER(sampler_Paint);
            TEXTURE2D(_VectorMap); SAMPLER(sampler_VectorMap);
            TEXTURE2D(_Height); SAMPLER(sampler_Height);
            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _ViewAngle;
                float _Scale;
                float _Steps;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float ReadLayer(float2 uv,float2 dx,float2 dy)
            {
                return 1-SAMPLE_TEXTURE2D_GRAD(_Height,sampler_Height,uv,dx,dy).r;
            }
            float Hit(float2 uv,float2 ray,float2 dx,float2 dy,int steps)
            {
                float start=ReadLayer(uv,dx,dy);
                if (_Mode<.5) return 0;
                if (_Mode<1.5 || start<=0) return start;
                float low=0,pre=-start;
                [loop] for(int j=1;j<=steps;j++)
                {
                    float high=(float)j/steps;
                    float cur=high-ReadLayer(uv+ray*high,dx,dy);
                    if(cur>=0)
                    {
                        if(_Mode<2.5) return high;
                        if(_Mode<3.5) return lerp(low,high,saturate(-pre/max(cur-pre,1e-6)));
                        [unroll] for(int b=0;b<5;b++)
                        {
                            float m=(low+high)*.5;
                            if(m>=ReadLayer(uv+ray*m,dx,dy)) high=m;
                            else low=m;
                        }
                        return (low+high)*.5;
                    }
                    low=high; pre=cur;
                }
                return 1;
            }
            half4 Frag(V i):SV_Target
            {
                float2 uv=i.uv,dx=ddx(uv),dy=ddy(uv);
                float angle=radians(_ViewAngle);
                float3 eye=float3(sin(angle),0,cos(angle));
                float2 ray=-eye.xy/max(.15,eye.z)*_Scale;
                int steps=(int)clamp(round(_Steps),2,96);
                float depth=Hit(uv,ray,dx,dy,steps);
                float2 p=uv+ray*depth;
                clip(min(min(p.x,p.y),min(1-p.x,1-p.y)));
                float3 color=SAMPLE_TEXTURE2D_GRAD(_Paint,sampler_Paint,p,dx,dy).rgb;
                float3 n=normalize(SAMPLE_TEXTURE2D_GRAD(_VectorMap,sampler_VectorMap,p,dx,dy).xyz*2-1);
                float3 L=normalize(float3(-1,.38,.44));
                float shadow=1;
                if(_Mode>4.5)
                {
                    [loop] for(int j=1;j<=16;j++)
                    {
                        float h=depth*j/16;
                        float2 p2=p+L.xy/L.z*(_Scale*h);
                        if(min(min(p2.x,p2.y),min(1-p2.x,1-p2.y))<0) break;
                        if(depth-h>ReadLayer(p2,dx,dy)+.012){shadow=0;break;}
                    }
                }
                float lam=saturate(dot(n,L));
                float spec=pow(saturate(dot(n,normalize(L+eye))),28)*step(.001,lam);
                return half4(color*(.34+lam*1.45*shadow)+spec*.28*shadow,1);
            }
            ENDHLSL
        }
    }
}
