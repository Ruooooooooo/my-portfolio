Shader "HarborBook/209_AreaStripe"
{
    Properties
    {
        _A ("Phase X", Float) = 0.5
        _B ("Phase Y", Float) = 0.5
        _Density ("Scale", Float) = 448
        _Phase ("Phase", Float) = 0.25
        _Cover ("Duty", Float) = 0.5
        _Mode ("Filter", Float) = 2
        _Probe ("Probe", Float) = 0
        _Pad ("Padding", Float) = 0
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
                float _A;
                float _B;
                float _Density;
                float _Phase;
                float _Cover;
                float _Mode;
                float _Probe;
                float _Pad;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float HSIntX(float x,float d){
                float k=floor(x);
                return k*d+min(x-k,d);
            }
            float HSIntXX(float x,float d){
                float k=floor(x),u=x-k,m=min(u,d);
                return d*k*(k-1.0)*.5+k*(d-.5*d*d)+k*d*u+m*(u-.5*m);
            }
            float areaStripe(float x,float d,float a,float b,int mode){
                float r=x-floor(x);
                if(mode==0)return r<d?1.0:0.0;
                float w=mode==1?a+b:max(a,b);
                if(w<.0001)return r<d?1.0:0.0;
                if(w>12.0)return d;
                if(mode==1||min(a,b)<.004)
                    return clamp((HSIntX(r+.5*w,d)-HSIntX(r-.5*w,d))/w,0.0,1.0);
                float s=(a+b)*.5, t=(a-b)*.5;
                float area=HSIntXX(r+s,d)-HSIntXX(r+t,d)-HSIntXX(r-t,d)+HSIntXX(r-s,d);
                return clamp(area/(a*b),0.0,1.0);
            }
            float4 Frag(V i) : SV_Target
            {
                float x=dot(i.uv-0.5,float2(_A,_B))*_Density+_Phase;
                float a=abs(ddx(x)), b=abs(ddy(x));
                if(_Probe>0.5){x=_Phase;a=abs(_A);b=abs(_B);}
                float d=saturate(_Cover);
                float m=areaStripe(x,d,a,b,(int)_Mode);
                return float4(m,m,m,1.0);
            }
            ENDHLSL
        }
    }
}
