Shader "HarborBook/054-SailCloth"
{
    Properties
    {
        _Model ("0 Lambert 1 Half 2 Phong 3 Blinn 4 Oren", Range(0,4)) = 0
        _Light ("Tilt degrees", Range(0,165)) = 55
        _Exponent ("Exponent", Range(1,256)) = 16
        _Sigma ("Oren slope degrees", Range(0,75)) = 38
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
                float _Model;
                float _Light;
                float _Exponent;
                float _Sigma;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 BallNormal(float2 uv)
            {
                float2 p=(uv-.5)*2.22;
                clip(1-dot(p,p));
                return float3(p,sqrt(saturate(1-dot(p,p))));
            }
            float OrenFactor(float3 N,float3 L,float3 Vdir,float sigma)
            {
                float s=radians(sigma); s*=s;
                float A=1-.5*s/(s+.33), B=.45*s/(s+.09);
                float nl=saturate(dot(N,L)),nv=saturate(dot(N,Vdir));
                float az=max(0,dot(L-nl*N,Vdir-nv*N));
                return A+B*az/max(max(nl,nv),1e-5);
            }
            half4 Frag(V i):SV_Target
            {
                float3 N=BallNormal(i.uv), Vdir=float3(0,0,1);
                float t=radians(_Light);
                float3 L=float3(-.8*sin(t),.6*sin(t),cos(t));
                float x=dot(N,L), nv=dot(N,Vdir);
                float nl=saturate(x);
                float3 rho=float3(.8,.451,.191);
                float3 f=rho*(nl/PI);
                if (_Model>.5 && _Model<1.5)
                {
                    float w=saturate(x*.5+.5);
                    f=rho*w*w/PI;
                }
                if (_Model>1.5 && _Model<3.5 && nl>0 && nv>0)
                {
                    float rv=saturate(dot(reflect(-L,N),Vdir));
                    float nh=saturate(dot(normalize(L+Vdir),N));
                    f+=.32*pow(_Model<2.5?rv:nh,_Exponent);
                }
                if (_Model>3.5 && nl>0 && nv>0)
                    f*=OrenFactor(N,L,Vdir,_Sigma);
                return half4(f*2.45,1);
            }
            ENDHLSL
        }
    }
}
