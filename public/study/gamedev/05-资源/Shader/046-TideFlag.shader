Shader "HarborBook/046-TideFlag"
{
    Properties
    {
        _Amplitude ("Bend", Range(0,0.45)) = 0.3
        _Frequency ("Cycles", Range(0.25,4)) = 1.6
        _Speed ("Radians per second", Range(-6,6)) = 2.3
        _Phase ("Phase", Range(0,6.2832)) = 0
        _Normals ("Bend normals", Range(0,1)) = 1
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
                float _Amplitude;
                float _Frequency;
                float _Speed;
                float _Phase;
                float _Normals;
            CBUFFER_END

            struct V
            {
                float4 pos : SV_POSITION;
                float2 uv : TEXCOORD0;
                float3 normalWS : TEXCOORD1;
            };
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0,float4 paint:COLOR)
            {
                float u=uv.x;
                float k=TWO_PI*_Frequency;
                float theta=k*u+1.3*uv.y-_Time.y*_Speed+_Phase;
                float s,c;
                sincos(theta,s,c);
                float A=clamp(_Amplitude,0,.45);
                float w=paint.r; // mesh contract: w = u*u
                float d=A*w*s;
                float du=A*(2*u*s+w*k*c);
                float dv=A*w*1.3*c;
                float3 dir=float3(0,.55,.65);
                p+=dir*d;
                float3 pu=float3(1.5,0,0)+dir*du;
                float3 pv=float3(0,.86,0)+dir*dv;
                float3 n=normalize(cross(pu,pv));
                if (_Normals<.5) n=float3(0,0,1);
                V o;
                o.pos=TransformObjectToHClip(p);
                o.uv=uv;
                o.normalWS=TransformObjectToWorldNormal(n);
                return o;
            }

            float Cover(float d)
            {
                float w=max(fwidth(d),0.00001);
                return 1-smoothstep(-.5*w,.5*w,d);
            }
            half4 Frag(V i):SV_Target
            {
                float2 p=(i.uv-0.5)*float2(1.5,.86);
                float3 rust=float3(.74,.079,.024);
                float3 paper=float3(.99,.73,.28);
                float3 blue=float3(.012,.047,.10);
                float r=length(p);
                float edge=max(abs(p.x)-.695,abs(p.y)-.375);
                float border=Cover(abs(edge)-.009);
                float disk=Cover(r-.27);
                float band=Cover(abs(r-.30)-.009);
                float waves=Cover(sin(51*p.y+1.6*sin(25*p.x))-0.4)*Cover(p.y+.016);
                float3 col=lerp(rust,paper,saturate(border+band));
                col=lerp(col,lerp(paper,blue,waves),disk);
                float3 n=normalize(i.normalWS);
                float diffuse=saturate(dot(n,normalize(float3(-.75,.35,.69))));
                return half4(col*(.23+.96*diffuse),1);
            }
            ENDHLSL
        }
    }
}
