Shader "HarborBook/057-DoorIBL"
{
    Properties
    {
        _Paint ("Base sRGB", 2D) = "white" {}
        _VectorMap ("Raw vectors Linear", 2D) = "bump" {}
        _Packed ("MAOS Linear", 2D) = "white" {}
        _Atlas ("Env atlas Linear", 2D) = "white" {}
        _AB ("BRDF RG Linear", 2D) = "white" {}
        _Mode ("0 split 1 integrate 2 sharp 3 diffuse 4 spec", Range(0,4)) = 0
        _Count ("Direct integration count", Range(1,1024)) = 192
        _Env ("Environment", Range(0,4)) = 1
        _Direct ("Direct light", Range(0,6)) = 3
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
            TEXTURE2D(_Atlas); SAMPLER(sampler_Atlas);
            TEXTURE2D(_AB); SAMPLER(sampler_AB);
            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Count;
                float _Env;
                float _Direct;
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
            float3 Harbor(float3 w)
            {
                float3 sky=lerp(float3(1.4,1.7,2.2),float3(.24,.66,1.4),saturate(w.y));
                float3 deck=lerp(float3(.07,.035,.019),float3(.42,.18,.058),saturate(1+w.y));
                float3 c=lerp(deck,sky,smoothstep(-.08,.05,w.y));
                float u=atan2(w.x,w.z);
                float window=(1-smoothstep(.39,.41,abs(u+.6)))*(1-smoothstep(.35,.38,abs(w.y-.19)));
                float bars=smoothstep(.05,.12,abs(sin((u+.6)*9)));
                float warm=smoothstep(.957,.965,dot(w,normalize(float3(.86,.63,.4))));
                c*=lerp(.32,1,smoothstep(.3,.4,abs(u)));
                return c+window*bars*float3(2.8,3.1,3.8)+warm*float3(6,2.2,.61);
            }
            float3 ToWorld(float3 n,float phi,float cosT)
            {
                float3 z=abs(n.z)<.999 ? float3(0,0,1) : float3(1,0,0);
                float3 t=normalize(cross(z,n));
                float sinT=sqrt(saturate(1-cosT*cosT));
                return t*(cos(phi)*sinT)+cross(n,t)*(sin(phi)*sinT)+n*cosT;
            }
            float3 PickH(float3 n,float phi,float u,float a)
            {
                return ToWorld(n,phi,sqrt(saturate((1-u)/(1+(a*a-1)*u))));
            }
            float2 AB(float3 n,float3 eye,float3 H,float a)
            {
                float vh=dot(eye,H),nh=max(dot(n,H),1e-6);
                float3 l=2*vh*H-eye;
                float nl=dot(n,l),nv=saturate(dot(n,eye));
                if (vh<=0 || nl<=0 || nv<=0) return 0;
                float t=1-saturate(vh),fc=t*t*t*t*t;
                float k=4*Vsmith(nl,nv,a)*nl*vh/nh;
                return float2(1-fc,fc)*k;
            }
            float3 GetAtlas(float3 n,float tier)
            {
                float2 uv=float2(atan2(n.x,n.z)/TWO_PI+.5,asin(clamp(n.y,-1,1))/PI+.5);
                float2 halfTap=float2(.5/256,.5/128);
                uv=clamp(uv,halfTap,1-halfTap);
                float2 start=float2(fmod(tier,2.0),floor(tier*.5));
                float3 packed=SAMPLE_TEXTURE2D_LOD(_Atlas,sampler_Atlas,(start+uv)*float2(.5,.25),0).rgb;
                return packed*packed*8;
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
                float m=mask.r, r=saturate(1-mask.a+_Bias), a=max(.03,r*r);
                float3 eye=float3(0,0,1);
                float nv=dot(N,eye);
                if(nv<=0) return half4(0,0,0,1);
                float3 R=reflect(-eye,N);
                float tier=r*6;
                float3 nearby=lerp(GetAtlas(R,floor(tier)),GetAtlas(R,min(6,floor(tier)+1)),frac(tier));
                float2 ab=SAMPLE_TEXTURE2D_LOD(_AB,sampler_AB,float2(nv,r),0).rg;
                float3 f0=lerp(.04.xxx,base,m);
                float3 fd=(1-m)*base*(1-f0);
                float3 diffuse=fd*GetAtlas(N,7);
                float3 spec=nearby*(f0*ab.x+ab.y);
                if (_Mode>.5 && _Mode<1.5)
                {
                    spec=0;
                    int count=clamp((int)_Count,1,1024);
                    [loop] for(int j=0;j<count;j++)
                    {
                        float phi=TWO_PI*frac(j*.61803398875);
                        float3 H=PickH(N,phi,(j+.5)/count,a);
                        float2 k=AB(N,eye,H,a);
                        spec+=Harbor(reflect(-eye,H))*(f0*k.x+k.y);
                    }
                    spec/=count;
                }
                if (_Mode>1.5 && _Mode<2.5) spec=Harbor(R)*(f0*ab.x+ab.y);
                float3 indirect=mask.g*(diffuse+spec)*_Env;
                if (_Mode>2.5 && _Mode<3.5) indirect=mask.g*diffuse*_Env;
                if (_Mode>3.5 && _Mode<4.5) indirect=mask.g*spec*_Env;
                float3 L=normalize(float3(cos(2.3),sin(2.3),.72));
                float3 H=normalize(L+eye);
                float nl=saturate(dot(N,L));
                float3 F=Fschlick(dot(eye,H),f0);
                float3 direct=((1-m)*base*(1-F)/PI+Dggx(saturate(dot(N,H)),a)*Vsmith(nl,nv,a)*F)*nl*_Direct;
                float3 c=indirect+direct;
                return half4(c/(1+c),1);
            }
            ENDHLSL
        }
    }
}
