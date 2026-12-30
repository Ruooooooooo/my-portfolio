Shader "HarborBook/057-Bake"
{
    Properties
    {
        _Mode ("0 atlas 1 AB 2 sky", Range(0,2)) = 0
        _Count ("Samples", Range(1,1024)) = 192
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

            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Count;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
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
            float3 DirFromUV(float2 uv)
            {
                float lon=(uv.x-.5)*TWO_PI,lat=(uv.y-.5)*PI;
                return float3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
            }
            half4 Frag(V i):SV_Target
            {
                int count=clamp((int)_Count,1,1024);
                if(_Mode>1.5)
                {
                    float3 e=Harbor(DirFromUV(i.uv));
                    return half4(e/(1+e),1);
                }
                bool lut=_Mode>.5;
                float2 q=i.uv*float2(2,4);
                int cell=(int)q.x+2*(int)q.y;
                float3 n=lut?float3(0,0,1):DirFromUV(frac(q));
                float nv=i.uv.x;
                float3 eye=float3(sqrt(1-nv*nv),0,nv);
                float r=lut?i.uv.y:saturate(cell/6.0);
                float a=max(.03,r*r);
                float3 total=0;
                float weight=0;
                [loop] for(int j=0;j<count;j++)
                {
                    float phi=frac(j*.61803398875)*TWO_PI;
                    float u=(j+.5)/count;
                    float3 H=PickH(n,phi,u,a);
                    if(lut){total.xy+=AB(n,eye,H,a);weight+=1;}
                    else if(cell==7)
                    {
                        total+=Harbor(ToWorld(n,phi,sqrt(1-u)));
                        weight+=1;
                    }
                    else
                    {
                        float3 l=reflect(-n,H);
                        float w=saturate(dot(n,l));
                        total+=Harbor(l)*w;
                        weight+=w;
                    }
                }
                total/=max(weight,1e-6);
                if(lut) return half4(total,1);
                return half4(sqrt(saturate(total/8)),1);
            }
            ENDHLSL
        }
    }
}
