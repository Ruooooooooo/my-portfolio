Shader "HarborBook/165-Atlas"
{
    Properties
    {
        _Sheet ("Atlas", 2D) = "black" {}
        _Frame ("Frame", Range(0,60)) = 45
        _View ("View", Range(0,3)) = 0
        _Extinction ("Optical gain", Range(0,18)) = 4
        _Turn ("Angle rad", Float) = 0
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

            TEXTURE2D(_Sheet); SAMPLER(sampler_Sheet);
            CBUFFER_START(UnityPerMaterial)
                float _Frame;
                float _View;
                float _Extinction;
                float _Turn;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            // Atlas uses 8 x 8 tiles. Two duplicated edge texels surround a 48 x 48 interior.
            float sampleCell(float2 p,float k)
            {
                float2 tile=float2(fmod(k,8),floor(k/8));
                float2 uv=(tile*52+2.5+saturate(p)*47)/416;
                return SAMPLE_TEXTURE2D_LOD(_Sheet,sampler_Sheet,uv,0).r;
            }
            float interpolateTile(float2 p,float k,float last)
            {
                k=clamp(k,0,last);
                float a=floor(k);
                return lerp(sampleCell(p,a),sampleCell(p,min(a+1,last)),k-a);
            }
            float mistAt(float3 p)
            {
                if(any(p<0)||any(p>1))return 0;
                return interpolateTile(p.xy,p.z*47,47);
            }
            half4 Frag(V i):SV_Target
            {
                float2 uv=i.uv;
                if(_View>2.5)return float4(SAMPLE_TEXTURE2D_LOD(_Sheet,sampler_Sheet,uv,0).rrr,1);
                float3 col=lerp(float3(.027,.092,.11),float3(.004,.017,.043),uv.y);
                col+=float3(.95,.62,.32)*(1-smoothstep(.114,.117,length(uv-float2(.69,.72))));
                float mountain=.306+.084*cos(uv.x*11)+.049*sin(uv.x*24)+.015*sin(uv.x*51);
                col=lerp(col,float3(.011,.042,.062),smoothstep(-.005,.005,mountain-uv.y));
                col+=float3(.82,.31,.073)*step(.76,frac(uv.x*21))*step(.7,frac(uv.y*58))*smoothstep(.035,.064,.081-abs(uv.y-.114));
                float T=1;
                float3 light=0;
                if(_View<.5)
                {
                    float v=interpolateTile(uv,_Frame,60);
                    float s=exp(-v*_Extinction);
                    light=(1-s)*lerp(float3(.82,.39,.12),float3(.89,.91,.75),smoothstep(.075,.2,uv.y));
                    T=s;
                }
                else if(_View<1.5)
                {
                    float co=cos(_Turn),si=sin(_Turn);
                    [loop]for(int k=0;k<72;k++)
                    {
                        float a=uv.x-.5,b=((k+.5)/72-.5)*1.44;
                        float3 q=float3(a*co-b*si+.5,uv.y,a*si+b*co+.5);
                        float d=mistAt(q);
                        float rem=exp(-_Extinction*d*.02);
                        float3 source=lerp(float3(.205,.328,.363),float3(.94,.905,.676),saturate(q.x+.20*q.z));
                        light+=T*(1-rem)*source;
                        T*=rem;
                        if(T<.003)break;
                    }
                }
                else return float4(interpolateTile(uv,_Frame,47).rrr,1);
                return half4(light+T*col,1);
            }
            ENDHLSL
        }
    }
}
