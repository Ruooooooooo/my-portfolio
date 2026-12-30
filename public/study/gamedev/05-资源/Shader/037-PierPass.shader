Shader "HarborBook/037-PierPass"
{
    Properties
    {
        _Stage ("Last layer", Range(0,3)) = 3
        _Power ("Beacon", Range(0,2)) = 1
        _Wind ("Wave phase", Range(0,6.283)) = 0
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
                float _Stage;
                float _Power;
                float _Wind;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float Soft(float d)
            {
                float w = max(fwidth(d),0.00001);
                return 1-smoothstep(-0.5*w,0.5*w,d);
            }

            float Rect(float2 p,float2 halfSize)
            {
                float2 d = abs(p)-halfSize;
                return Soft(max(d.x,d.y));
            }

            half4 Frag(V i) : SV_Target
            {
                float2 p = i.uv;
                float2 q = p-float2(0.63,0.65);
                float3 clearColor = float3(0.009,0.025,0.068);
                if (_Stage < 0.5) return half4(clearColor,1);
                float horizon = 0.36;
                float3 dark = float3(0.008,0.022,0.038);
                float3 fire = float3(1,0.54,0.16);
                float3 sky = lerp(float3(0.94,0.43,0.18),clearColor,
                                  smoothstep(0.24,1.05,p.y));
                float sun = Soft(length(p-float2(0.29,0.54))-0.115);
                sky = lerp(sky,float3(1,0.82,0.48),sun);
                float hill = 0.405 + 0.035*sin(p.x*21) + 0.017*cos(p.x*42);
                sky = lerp(sky,float3(0.061,0.098,0.14),Soft(p.y-hill));
                float wave = sin(230*p.y + 3*sin(p.x*14+p.y*46)+_Wind);
                float3 water = lerp(dark,float3(0.085,0.18,0.23),p.y / horizon);
                float shine = Soft(abs(p.x-0.29 + wave*0.032)-0.088);
                water = lerp(water,fire,shine*smoothstep(0.78,1,wave)*0.7);
                float3 col = lerp(sky,water,Soft(p.y-horizon));
                if (_Stage < 1.5) return half4(col,1);
                float shank = Soft(max(abs(q.x)-0.038+0.077*q.y,abs(q.y+0.17)-0.13));
                float band = Rect(q+float2(0,0.148),float2(0.079,0.034));
                float ledge = Rect(q+float2(0,0.048),float2(0.075,0.01));
                float room = Rect(q,float2(0.047,0.044));
                float roof = Soft(max(0.042-q.y,abs(q.x)+q.y-0.107));
                float door = Rect(q+float2(0,0.269),float2(0.014,0.033));
                float pier = Rect(q+float2(-0.06,0.307),float2(0.21,0.010));
                float feet = Rect(float2(frac(p.x*15)-0.5,q.y+0.335),float2(0.087,0.02))
                           * Soft(abs(q.x-0.06)-0.2);
                col = lerp(col,float3(0.90,0.62,0.42),shank);
                col = lerp(col,float3(0.56,0.06,0.026),band*shank);
                col = lerp(col,dark,saturate(ledge+room+roof+door+pier+feet));
                if (_Stage < 2.5) return half4(col,1);
                float glass = Rect(q,float2(0.035,0.033))*Soft(0.003-abs(q.x));
                float cone = Soft(q.x+0.03)*Soft(abs(q.y+0.11*q.x)+0.19*q.x);
                float glow = exp(-18*length(q));
                col += _Power*fire*(1.9*glass + 0.47*glow + 0.29*cone);
                return half4(col,1);
            }
            ENDHLSL
        }
    }
}
