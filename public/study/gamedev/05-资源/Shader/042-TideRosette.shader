Shader "HarborBook/042-TideRosette"
{
    Properties
    {
        _Petals ("Petal count", Range(3,16)) = 8
        _Twist ("Twist radians", Range(-1.5,1.5)) = 0.48
        _Level ("Selection", Range(0,1)) = 1
        _Show ("Layer", Range(0,3)) = 0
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
                float _Petals;
                float _Twist;
                float _Level;
                float _Show;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float Shape(float d)
            {
                float w=max(0.5*fwidth(d),0.0001);
                return 1-smoothstep(-w,w,d);
            }

            float BoxDistance(float2 p,float2 b)
            {
                float2 q=abs(p)-b;
                return length(max(q,0.0))+min(max(q.x,q.y),0.0);
            }

            float Ring(float r,float radius,float halfWidth)
            {
                return Shape(abs(r-radius)-halfWidth);
            }

            half4 Frag(V i) : SV_Target
            {
                float2 p=i.uv*2-1;
                float r=length(p);
                float angle=atan2(p.y,abs(p.x)+abs(p.y)<1e-6?1.0:p.x);
                float count=clamp(floor(_Petals+0.5),3.0,16.0);
                float sector=TWO_PI/count;
                float phase=angle-_Twist*r*r;
                float local=(frac(phase/sector+0.5)-0.5)*sector;
                float2 q=float2(cos(local),sin(local))*r;
                float2 leaf=(q-float2(0.495,0))*float2(1.0,count*0.17);
                float d=max(length(leaf-float2(0,0.238)),
                            length(leaf+float2(0,0.238)))-0.386;
                float petal=Shape(d);
                float edge=Shape(abs(d+0.025)-0.008)*petal;
                float spine=Shape(abs(q.y)-0.007)*Shape(abs(q.x-0.445)-0.196)*petal;
                float tip=Shape(length(q-float2(0.72,0))-0.027);
                float tooth=Shape(BoxDistance(q-float2(0.855,0),float2(0.019,0.037)));
                float bands=Ring(r,0.82,0.011)+Ring(r,0.90,0.022)+Ring(r,0.171,0.012);
                float2 tile=abs(frac((p+1)*6)-0.5);
                float paper=Shape(abs(tile.x+tile.y-0.32)-0.018);
                float3 base=lerp(float3(0.012,0.039,0.067),float3(0.024,0.061,0.087),paper);
                float3 gilt=float3(1,0.59,0.16);
                float3 glaze=lerp(float3(0.014,0.19,0.24),float3(0.047,0.52,0.47),saturate(r));
                float3 seal=lerp(glaze,float3(0.92,0.115,0.04),_Level);
                if (_Show>2.5) return half4(petal,edge,spine,1);
                if (_Show>1.5) return half4(q.x,0.5+q.y,0.22,1);
                if (_Show>0.5) return half4(frac(angle/TWO_PI+1),r,0,1);
                float3 col=lerp(base,glaze,petal);
                col=lerp(col,gilt,saturate(edge+spine+bands+tooth));
                col=lerp(col,seal,saturate(tip+Shape(r-0.134)));
                col=lerp(col,gilt,Shape(abs(p.x)+abs(p.y)-0.066));
                return half4(col,1);
            }
            ENDHLSL
        }
    }
}
