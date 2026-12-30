Shader "HarborBook/Port"
{
    Properties
    {
        _Paint ("Paint", Color) = (.3,.8,.7,1)
        [Toggle] _Write ("Depth write", Float) = 1
        [Enum(UnityEngine.Rendering.BlendMode)] _Src ("Source", Float) = 1
        [Enum(UnityEngine.Rendering.BlendMode)] _Dst ("Destination", Float) = 0
    }
    SubShader
    {
        Tags { "Queue" = "Geometry" }
        Pass
        {
            Name "Port"
            Tags { "LightMode"="HarborPort" }
            ZWrite [_Write]
            Blend [_Src] [_Dst], One OneMinusSrcAlpha
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            // Explicit built-in uniform names. This example does not enable the SRP Batcher.
            float4x4 unity_ObjectToWorld, unity_WorldToObject, unity_MatrixVP;
            float _HarborView;
            cbuffer UnityPerMaterial
            {
                float4 _Paint;
                float _Write, _Src, _Dst;
            };
            struct V
            {
                float4 position: SV_POSITION;
                float3 normal: TEXCOORD0;
                float2 uv: TEXCOORD1;
            };
            V Vert(float3 p:POSITION, float3 n:NORMAL, float2 uv:TEXCOORD0)
            {
                V o;
                float4 world=mul(unity_ObjectToWorld,float4(p,1));
                o.position=mul(unity_MatrixVP,world);
                o.normal=mul(n,(float3x3)unity_WorldToObject);
                o.uv=uv;
                return o;
            }
            float4 Frag(V input):SV_Target
            {
                float3 N=normalize(input.normal);
                float q=dot(N,normalize(float3(-.45,.74,-.62)));
                float level=.52+.26*step(.03,q)+.22*step(.54,q);
                float3 col=_Paint.rgb*level;
                if (_HarborView>.5) col=N*.5+.5;
                if (_HarborView>1.5) col=float3(input.uv,0);
                return float4(col,_Paint.a);
            }
            ENDHLSL
        }
    }
}
