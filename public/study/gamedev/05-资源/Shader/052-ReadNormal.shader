Shader "HarborBook/052-ReadNormal"
{
    Properties
    {
        _VectorMap ("RGB vectors - Default Linear", 2D) = "bump" {}
        _Strength ("Strength", Range(0,2)) = 1
        _Fault ("0 ok 1 flip green 2 ignore sign 3 naive add", Range(0,3)) = 0
        _Detail ("Detail", Range(0,0.5)) = 0
        _Mode ("0 light 1 world normal 2 sign", Range(0,2)) = 0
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

            TEXTURE2D(_VectorMap); SAMPLER(sampler_VectorMap);
            CBUFFER_START(UnityPerMaterial)
                float _Strength;
                float _Fault;
                float _Detail;
                float _Mode;
            CBUFFER_END

            struct V
            {
                float4 pos : SV_POSITION;
                float2 uv : TEXCOORD0;
                float3 normalWS : TEXCOORD1;
                float4 tangentWS : TEXCOORD2;
            };
            V Vert(float3 p:POSITION, float2 uv:TEXCOORD0, float3 n:NORMAL, float4 t:TANGENT)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                o.uv=uv;
                o.normalWS=TransformObjectToWorldNormal(n);
                o.tangentWS=float4(TransformObjectToWorldDir(t.xyz),t.w*GetOddNegativeScale());
                return o;
            }

            float3 Reorient(float3 baseN,float3 detailN)
            {
                float3 a=baseN+float3(0,0,1);
                float3 d=detailN*float3(-1,-1,1);
                return normalize(a*dot(a,d)/max(a.z,1e-5)-d);
            }
            half4 Frag(V i):SV_Target
            {
                float3 N=normalize(i.normalWS);
                float3 T=normalize(i.tangentWS.xyz-N*dot(N,i.tangentWS.xyz));
                float signY=i.tangentWS.w<0?-1:1;
                float3 B=cross(N,T)*((_Fault>1.5 && _Fault<2.5)?1:signY);
                float3 local=SAMPLE_TEXTURE2D(_VectorMap,sampler_VectorMap,i.uv).xyz*2-1;
                if (_Fault>.5 && _Fault<1.5) local.y=-local.y;
                local=normalize(float3(local.xy*_Strength,max(local.z,.001)));
                float2 d=sin(i.uv.yx*float2(152,260)+sin(i.uv*47));
                float3 det=normalize(float3(d*_Detail,1));
                local=_Fault>2.5?normalize(local+det):Reorient(local,det);
                float3 n=normalize(T*local.x+B*local.y+N*local.z);
                float3 l=normalize(float3(-.2,.8,.45));
                float3 h=normalize(l+float3(0,0,1));
                float diff=.065+.55*saturate(dot(n,l));
                float spec=pow(saturate(dot(n,h)),48);
                if (_Mode>1.5) return signY<0?half4(.86,.21,.06,1):half4(.04,.52,.49,1);
                if (_Mode>.5) return half4(n*.5+.5,1);
                return half4(diff*float3(.78,.70,.61)+spec*.76,1);
            }
            ENDHLSL
        }
    }
}
