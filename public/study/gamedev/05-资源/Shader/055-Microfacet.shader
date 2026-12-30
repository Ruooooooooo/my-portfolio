Shader "HarborBook/055-Microfacet"
{
    Properties
    {
        _Alpha ("GGX alpha", Range(0.045,1)) = 0.23
        _Light ("Tilt", Range(0,160)) = 60
        _F0 ("F0", Range(0,1)) = 0.34
        _Debug ("0 result 1 D 2 G 3 F 4 Beckmann D 5 no G", Range(0,5)) = 0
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
                float _Alpha;
                float _Light;
                float _F0;
                float _Debug;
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
            float Dbeck(float nh,float alpha)
            {
                float c2=max(nh*nh,1e-7);
                float t2=max(0,1-c2)/c2;
                return exp(-t2/(alpha*alpha))/(PI*alpha*alpha*c2*c2);
            }
            half4 Frag(V i):SV_Target
            {
                float3 N=BallNormal(i.uv), eye=float3(0,0,1);
                float ang=radians(_Light);
                float3 L=float3(-.8*sin(ang),.6*sin(ang),cos(ang));
                float nl=dot(N,L), nv=N.z;
                if (min(nl,nv)<=0) return half4(0,0,0,1);
                float3 H=normalize(eye+L);
                float nh=saturate(dot(N,H)),vh=saturate(dot(eye,H));
                float D=Dggx(nh,_Alpha);
                float vis=Vsmith(nl,nv,_Alpha);
                float G=vis*(4*nl*nv);
                float F=Fschlick(vh,_F0.xxx).r;
                float outVal=D*vis*F*nl;
                if (_Debug>.5 && _Debug<1.5) outVal=D/(1+D);
                if (_Debug>1.5 && _Debug<2.5) outVal=G;
                if (_Debug>2.5 && _Debug<3.5) outVal=F;
                if (_Debug>3.5 && _Debug<4.5)
                {
                    float db=Dbeck(nh,_Alpha);
                    outVal=db/(1+db);
                }
                if (_Debug>4.5) outVal=D*F/(4*max(nv,1e-5));
                return half4(outVal.xxx,1);
            }
            ENDHLSL
        }
    }
}
