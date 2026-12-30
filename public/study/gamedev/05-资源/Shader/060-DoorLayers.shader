Shader "HarborBook/060-DoorLayers"
{
    Properties
    {
        _Paint ("Base sRGB", 2D) = "white" {}
        _VectorMap ("Raw vectors Linear", 2D) = "bump" {}
        _Packed ("Work mask Linear", 2D) = "black" {}
        _Weather ("01 Surface | Oxide", Range(0,1)) = 0.78
        _Use ("02 Gesture | Grip", Range(0,1)) = 1
        _Wet ("03 Rain | Damp", Range(0,1)) = 0
        _Debug ("View 0 beauty 1 oxide 2 wet 3 rough 4 metal 5 input", Range(0,5)) = 0
        [Toggle(_SCENE_LIGHT)] _SceneLight ("Use URP lighting", Float) = 0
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
            #pragma shader_feature_local_fragment _SCENE_LIGHT
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            // TEST_VARIANT _SCENE_LIGHT
            // TEST_VARIANT _SCENE_LIGHT _MAIN_LIGHT_SHADOWS_CASCADE
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            TEXTURE2D(_Paint); SAMPLER(sampler_Paint);
            TEXTURE2D(_VectorMap); SAMPLER(sampler_VectorMap);
            TEXTURE2D(_Packed); SAMPLER(sampler_Packed);
            CBUFFER_START(UnityPerMaterial)
                float _Weather;
                float _Use;
                float _Wet;
                float _Debug;
                float _SceneLight;
            CBUFFER_END

            struct V
            {
                float4 pos : SV_POSITION;
                float3 world : TEXCOORD3;
                float2 uv : TEXCOORD0;
                float3 normalWS : TEXCOORD1;
                float4 tangentWS : TEXCOORD2;
            };
            V Vert(float3 p:POSITION, float2 uv:TEXCOORD0, float3 n:NORMAL, float4 t:TANGENT)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                o.uv=uv;
                o.world=TransformObjectToWorld(p);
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
                float grip=saturate(_Use*mask.r);
                float part=mask.b;
                float oxide=saturate(mask.g*_Weather)*(1-grip)*part;
                float damp=saturate(_Wet*(1-.75*grip))*(.34+.66*part);
                float3 copper=lerp(base,float3(.88,.47,.15),grip*part);
                float3 C=lerp(copper,float3(.031,.19,.14),oxide);
                float metal=part*(1-oxide);
                float r=lerp(.81,lerp(.51,.23,saturate(grip+.34*mask.a)),part);
                r=lerp(r,.77,oxide);
                r=lerp(r,min(r,.18),damp);
                C*=1-.17*damp*(1-metal);
                if(_Debug>4.5) return half4(mask.rgb,1);
                if(_Debug>3.5) return half4(metal.xxx,1);
                if(_Debug>2.5) return half4(r.xxx,1);
                if(_Debug>1.5) return half4(damp.xxx,1);
                if(_Debug>.5) return half4(oxide.xxx,1);
                #if defined(_SCENE_LIGHT)
                    SurfaceData s=(SurfaceData)0;
                    s.albedo=C;
                    s.metallic=metal;
                    s.smoothness=1-r;
                    s.normalTS=normalize(tn);
                    s.occlusion=1;
                    s.alpha=1;
                    InputData d=(InputData)0;
                    d.positionWS=i.world;
                    d.normalWS=N;
                    d.viewDirectionWS=GetWorldSpaceNormalizeViewDir(i.world);
                    d.bakedGI=SampleSH(N);
                    d.shadowCoord=TransformWorldToShadowCoord(i.world);
                    d.shadowMask=1;
                    d.normalizedScreenSpaceUV=GetNormalizedScreenSpaceUV(i.pos);
                    return UniversalFragmentPBR(d,s);
                #else
                    float3 eye=float3(0,0,1);
                    float3 L=normalize(float3(-.75,.48,.72));
                    float3 H=normalize(L+eye);
                    float3 R=reflect(-eye,N);
                    float a=max(.03,r*r);
                    float nv=max(.001,dot(N,eye)),nl=saturate(dot(N,L));
                    float3 f0=lerp(.04.xxx,C,metal);
                    float3 F=Fschlick(dot(eye,H),f0);
                    float3 fd=(1-metal)*(1-F)*C/PI;
                    float3 spec=Dggx(saturate(dot(N,H)),a)*Vsmith(nl,nv,a)*F;
                    float sky=smoothstep(-.46,.65,R.y);
                    float window=smoothstep(.6,.9,cos(R.x*9+R.y*3))*saturate(1-r);
                    float3 env=lerp(float3(.51,.22,.12),float3(.53,.82,1.38),sky)+window*1.88;
                    float3 c=(fd+spec)*nl*3+fd*1.1+Fschlick(nv,f0)*env*(1-.55*r);
                    return half4(c/(1+c),1);
                #endif
            }
            ENDHLSL
        }
    }
}
