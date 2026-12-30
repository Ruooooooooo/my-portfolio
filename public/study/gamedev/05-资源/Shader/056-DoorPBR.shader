Shader "HarborBook/056-DoorPBR"
{
    Properties
    {
        _Paint ("Base sRGB", 2D) = "white" {}
        _VectorMap ("Raw vectors Linear", 2D) = "bump" {}
        _Packed ("MAOS Linear", 2D) = "white" {}
        _Angle ("Light angle", Range(0,6.28)) = 2.3
        _Power ("Incident scale", Range(0,8)) = 3
        _Debug ("0 lit 1 diffuse 2 spec 3 r 4 metallic 5 bad 6 F0", Range(0,6)) = 0
        _Bias ("Roughness offset", Range(-1,1)) = 0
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
            TEXTURE2D(_Packed); SAMPLER(sampler_Packed);
            CBUFFER_START(UnityPerMaterial)
                float _Angle;
                float _Power;
                float _Debug;
                float _Bias;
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

            float Dggx(float nh,float alpha)
            {
                float a2=alpha*alpha;
                float q=(1-nh*nh)+nh*nh*a2;
                return a2/(PI*q*q);
            }
            float Vsmith(float nl,float nv,float alpha)
            {
                float a2=alpha*alpha;
                float gv=nl*sqrt(a2+(1-a2)*nv*nv);
                float gl=nv*sqrt(a2+(1-a2)*nl*nl);
                return .5/max(gl+gv,1e-6);
            }
            float3 Fschlick(float vh,float3 f0)
            {
                float m=saturate(1-vh),m2=m*m;
                return f0+(1-f0)*(m2*m2*m);
            }
            half4 Frag(V i):SV_Target
            {
                float3 base=SAMPLE_TEXTURE2D(_Paint,sampler_Paint,i.uv).rgb;
                float3 tn=SAMPLE_TEXTURE2D(_VectorMap,sampler_VectorMap,i.uv).xyz*2-1;
                float4 mask=SAMPLE_TEXTURE2D(_Packed,sampler_Packed,i.uv);
                float3 n0=normalize(i.normalWS);
                float3 T=normalize(i.tangentWS.xyz-n0*dot(i.tangentWS.xyz,n0));
                float3 B=cross(n0,T)*(i.tangentWS.w<0?-1:1);
                float3 N=normalize(T*tn.x+B*tn.y+n0*tn.z);
                float m=mask.r;
                float r=saturate((_Debug>4.5 && _Debug<5.5?mask.a:1-mask.a)+_Bias);
                float a=max(.03,r*r);
                float3 F0=lerp(.04.xxx,base,m);
                if (_Debug>5.5) return half4(F0,1);
                if (_Debug>3.5 && _Debug<4.5) return half4(m.xxx,1);
                if (_Debug>2.5 && _Debug<3.5) return half4(r.xxx,1);
                float3 L=normalize(float3(cos(_Angle),sin(_Angle),.72));
                float3 eye=float3(0,0,1);
                float nl=dot(N,L),nv=dot(N,eye);
                if(min(nl,nv)<=0) return half4(0,0,0,1);
                float3 H=normalize(L+eye);
                float3 F=Fschlick(dot(eye,H),F0);
                float3 fd=(1-m)*base*(1-F)/PI;
                float3 fs=Dggx(saturate(dot(N,H)),a)*Vsmith(nl,nv,a)*F;
                if (_Debug>.5 && _Debug<1.5) fs=0;
                if (_Debug>1.5 && _Debug<2.5) fd=0;
                float3 color=(fd+fs)*nl*_Power;
                return half4(color/(1+color),1);
            }
            ENDHLSL
        }
    }
}
