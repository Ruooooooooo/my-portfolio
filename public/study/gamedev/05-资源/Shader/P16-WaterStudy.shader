Shader "HarborBook/P16-WaterStudy"
{
    Properties
    {
        _Plate ("Scene sRGB", 2D) = "white" {}
        _IOR ("Relative IOR", Range(1,2.6)) = 1.33
        _Lift ("Cosine shift", Range(0,.55)) = 0.04
        _Power ("Exponent or zero for constant", Range(0,8)) = 5
        _View ("View", Range(0,5)) = 1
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

            TEXTURE2D(_Plate); SAMPLER(sampler_Plate);
            CBUFFER_START(UnityPerMaterial)
                float _IOR;
                float _Lift;
                float _Power;
                float _View;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 ReadSky(float2 coord)
            {
                return SAMPLE_TEXTURE2D_LOD(_Plate, sampler_Plate, saturate(coord), 0).rgb;
            }
            // n is the transmitted / incident IOR. Air -> smooth dielectric only.
            float RefF(float c, float n)
            {
                if(n<=1.0) return 0;
                float t=sqrt(max(0,1-(1-c*c)/(n*n)));
                float2 k=float2(c-n*t,n*c-t)/float2(c+n*t,n*c+t);
                return .5*dot(k,k);
            }
            float4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                float u=uv.x,v=uv.y;
                if(v>=.5) return float4(_View<1.5?ReadSky(float2(u,.26+1.48*(v-.5))):0,1);
                float h=1-2*v;
                float wave=.016*sin(132*h+7*u)+.011*sin(247*h-4*u)+.006*sin(232*h+35*u);
                float2 coord=float2(u+.54*wave,.26+.736*h+wave);
                float c=saturate(_Lift+.48*h+.045*sin(126*h+18*u)+.019*cos(342*h-29*u));
                float F=RefF(c,_IOR);
                float f0=(_IOR-1)/(_IOR+1);f0*=f0;
                float est=_Power<.5?f0:f0+(1-f0)*pow(saturate(1-c),_Power);
                float3 bottom=lerp(float3(.012,.071,.083),float3(.053,.211,.185),h);
                float3 incident=ReadSky(coord);
                float3 col=lerp(bottom,incident,_View<.5?F:est);
                if(_View>1.5)col=saturate(float3(est>F?1:0,.11,est<F?1:0)*abs(est-F)*12);
                if(_View>2.5)col=saturate(abs(incident-bottom)*abs(est-F)*12);
                if(_View>3.5)col=c.xxx;
                if(_View>4.5)col=(abs(est-F)>.04?1.:0.).xxx;
                return float4(col,1);
            }
            ENDHLSL
        }
    }
}
