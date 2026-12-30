Shader "HarborBook/112-Postmark"
{
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" }
        Pass
        {
            Name "HarborPostmark"
            Cull Off ZWrite Off ZTest Always
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Stamp;
            CBUFFER_END
            float4 ReadStamp(float2 uv,float2 texel)
            {
                float2 a=_BlitScaleBias.zw;
                float2 b=a+_BlitScaleBias.xy;
                uv=clamp(uv,min(a,b)+.5*texel,max(a,b)-.5*texel);
                return SAMPLE_TEXTURE2D_X_LOD(_BlitTexture,sampler_LinearClamp,uv,0);
            }
            float ValueStamp(float3 c)
            {
                float Y=max(0.,dot(c,float3(.2126,.7152,.0722)));
                return sqrt(Y/(1.+Y));
            }
            float4 Frag(Varyings i):SV_Target
            {
                UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(i);
                uint w,h;
                _BlitTexture.GetDimensions(w,h);
                float2 t=1./float2(w,h),uv=i.texcoord;
                float4 src=ReadStamp(uv,t);
                float2 x=float2(t.x,0)*_Stamp.z,y=float2(0,t.y)*_Stamp.z;
                float gx=ValueStamp(ReadStamp(uv+x,t).rgb)-ValueStamp(ReadStamp(uv-x,t).rgb);
                float gy=ValueStamp(ReadStamp(uv+y,t).rgb)-ValueStamp(ReadStamp(uv-y,t).rgb);
                float edge=smoothstep(.055,.305,length(float2(gx,gy)));
                float v=ValueStamp(src.rgb);
                float3 hue=lerp(float3(.009,.032,.061),float3(.039,.294,.297),smoothstep(.135,.49,v));
                hue=lerp(hue,float3(1.04,.817,.423),smoothstep(.47,.705,v));
                float3 tinted=lerp(hue,src.rgb,.22)+max(src.rgb-1.,0.)*.78;
                tinted=lerp(tinted,float3(.006,.017,.023),edge*.84);
                float3 result=lerp(src.rgb,tinted,saturate(_Stamp.x));
                int mode=(int)round(_Stamp.y);
                if(mode==1)result=src.rgb;
                if(mode==2)result=edge.xxx;
                if(mode==3)result=float3(uv,0);
                return float4(result,src.a);
            }
            ENDHLSL
        }
    }
}
