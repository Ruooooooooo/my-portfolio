Shader "HarborBook/074-Blur"
{
    Properties
    {
        _Flux ("Irradiance", 2D) = "black" {}
        _Aux ("Depth ID and specular", 2D) = "black" {}
        _Paint ("Albedo", 2D) = "black" {}
        _Mode ("0 Local 1 All 2 Skin 3 Mask 4 Unguarded", Range(0,4)) = 2
        _Radius ("Radius pixels", Range(1,48)) = 16
        _ZLimit ("Local thickness", Range(.001,1)) = 0.12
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

            TEXTURE2D(_Flux); SAMPLER(sampler_Flux);
            TEXTURE2D(_Aux); SAMPLER(sampler_Aux);
            TEXTURE2D(_Paint); SAMPLER(sampler_Paint);
            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Radius;
                float _ZLimit;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 ToneK(float3 c){return saturate(c*(1.15+.73*c)/(1.+.89*c+.65*c*c));}
            float Depth(float2 rg){return 3*(rg.x+rg.y/255)-1.5;}
            bool IsSkin(float id){return (id>0 && id<=3)||id==9;}
            float4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                float4 info=SAMPLE_TEXTURE2D_LOD(_Aux,sampler_Aux,uv,0);
                float id=round(info.b*64);
                float3 base=SAMPLE_TEXTURE2D_LOD(_Paint,sampler_Paint,uv,0).rgb;
                float3 e=SAMPLE_TEXTURE2D_LOD(_Flux,sampler_Flux,uv,0).rgb;
                if(id==0)return float4(.748,.692,.579,1);
                float3 sum=0,weights=0;
                int mode=(int)round(_Mode);
                if(mode==3)return float4((IsSkin(id)?1.:0.).xxx,1);
                if(mode!=0 && (mode==1||IsSkin(id)))
                {
                    [loop]for(int y=-8;y<=8;y++)
                    [loop]for(int x=-8;x<=8;x++)
                    {
                        float2 dp=float2(x,y);
                        float2 q=uv+round(dp*_Radius/8)/512;
                        float4 m=SAMPLE_TEXTURE2D_LOD(_Aux,sampler_Aux,q,0);
                        float3 J=SAMPLE_TEXTURE2D_LOD(_Flux,sampler_Flux,q,0).rgb;
                        float r=dot(dp,dp);
                        float3 w=exp(-r/float3(32,12,6));
                        if(mode==1)
                        {
                            float3 paint=SAMPLE_TEXTURE2D_LOD(_Paint,sampler_Paint,q,0).rgb;
                            float3 c=paint*(.124+.99*J)+m.a;
                            sum+=c*w.rrr;
                            weights+=w.rrr;
                            continue;
                        }
                        if(!IsSkin(round(m.b*64)))continue;
                        if(mode==2)w*=1.-smoothstep(.4*_ZLimit,_ZLimit,abs(Depth(info.rg)-Depth(m.rg)));
                        sum+=w*J;
                        weights+=w;
                    }
                    if(mode==1)return float4(ToneK(sum/max(weights,.00001)),1);
                    e=sum/max(weights,.00001);
                }
                return float4(ToneK(base*(.124+.99*e)+info.a),1);
            }
            ENDHLSL
        }
    }
}
