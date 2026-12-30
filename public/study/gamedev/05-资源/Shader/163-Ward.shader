Shader "HarborBook/163-Ward"
{
    Properties
    {
        _Cut ("Erosion", Range(0,1)) = 0.32
        _Phase ("Flow (seconds)", Float) = 0.55
        _TimeOfHit ("Shock age", Range(0,1)) = 0.47
        _Bend ("Refraction gain (px)", Range(0,32)) = 12
        _Soft ("Depth fade (m)", Range(0.001,1)) = 0.18
        _Light ("Emission gain", Range(0,2)) = 0.83
        _Debug ("Debug 0-7", Range(0,7)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent" }
        Pass
        {
            Cull Off
            ZWrite Off
            ZTest LEqual
            Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _Cut;
                float _Phase;
                float _TimeOfHit;
                float _Bend;
                float _Soft;
                float _Light;
                float _Debug;
            CBUFFER_END

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl"
            struct V {float4 pos:SV_POSITION; float2 uv:TEXCOORD0; float z:TEXCOORD1;};
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0)
            {
                V o;
                float3 w=TransformObjectToWorld(p);
                o.pos=TransformWorldToHClip(w);o.z=-TransformWorldToView(w).z;o.uv=uv;
                return o;
            }

            // The preview quad and the scene-reading URP variant share this entire block.
            float wardHash(float2 i)
            {
                float3 q = frac(i.xyx * float3(.1031,.1169,.0973));
                q += dot(q,q.zyx+32.87);
                return frac((q.x+q.y)*q.z);
            }
            float wardNoise(float2 p)
            {
                float2 k=floor(p), w=frac(p);
                w=w*w*(3-2*w);
                return lerp(lerp(wardHash(k),wardHash(k+float2(1,0)),w.x),
                            lerp(wardHash(k+float2(0,1)),wardHash(k+1),w.x),w.y);
            }
            float wardFbm(float2 p)
            {
                float v=0;
                [unroll]for(int k=0;k<4;k++)
                {
                    v+=wardNoise(p)*exp2(-1-k);
                    p=mul(float2x2(1.67,-1.26,1.26,1.67),p)+3.073;
                }
                return v*(16.0/15.0);
            }
            float lineMask(float signedDistance,float halfWidth,float aa)
            {
                return 1-smoothstep(halfWidth-aa,halfWidth+aa,abs(signedDistance));
            }
            struct WardData
            {
                float2 offsetPx;
                float3 transmission, light;
                float alpha, erode, edge, soft, pulse, score;
            };
            WardData Ward(float2 uv,float gap)
            {
                WardData s;
                float2 p=(uv-.5)*2.33;
                float r=length(p);
                float2 axis=p/max(r,.0001);
                float aa=max(.0015,fwidth(r)*.65);
                float n=wardFbm(p*4.0+float2(1,3));
                float2 wobble=float2(wardNoise(p*7.5+_Phase*float2(.1,-.46)),
                                     wardNoise(p.yx*8-_Phase*float2(.27,.08)))-.5;
                float swirl=wardFbm(p*2.15+wobble*.38-float2(.51,.24)*_Phase);
                s.score=saturate(.72*n+.28*(.5-p.x*.44));
                float threshold=lerp(-.2,1.2,saturate(_Cut));
                float d=s.score-threshold;
                float w=clamp(fwidth(d)*.7,.002,.065);
                s.erode=smoothstep(-w,w,d);
                s.edge=1-smoothstep(.012,.068+w,d);
                s.soft=saturate(gap/max(_Soft,.0001));
                float disk=1-smoothstep(.937-aa,.937+aa,r);
                float shockR=.10+saturate(_TimeOfHit)*.976;
                float shock=lineMask(r+.025*(n-.5)-shockR,.019,aa+.012)*
                           (1-smoothstep(.76,1.0,_TimeOfHit));
                s.pulse=shock;
                float radial=max(disk,shock);
                float life=radial*s.erode*s.soft;
                // Fold one sector of twelve. The diamond finials remain continuous at the 0/2pi seam.
                float angle=atan2(p.y,p.x+1e-7);
                float fold=frac(angle*(6.0/3.14159265)+.5)-.5;
                float finial=abs(fold)*.37+abs(r-.823);
                float studs=lineMask(finial-.052,.006,aa)*smoothstep(.65,.72,r);
                float brass=max(lineMask(r-.913,.012,aa),lineMask(r-.727,.004,aa));
                brass=max(brass,lineMask(r-.750,.007,aa));
                brass=max(brass,studs);
                float2 z=abs(p);
                float knot=min(abs(z.x+z.y-.239),abs(max(z.x,z.y)-.235));
                knot=min(knot,abs(r-.34));
                float sigil=lineMask(knot,.011,aa);
                float2 ray=float2(cos(_Phase*2),sin(_Phase*2));
                float beacon=pow(saturate(dot(axis,ray)),36.0);
                float wave=.5+.5*cos(r*32+swirl*11-_Phase*5);
                float flame=smoothstep(.28,.92,swirl)*(.4+.6*wave);
                float rim=pow(saturate(r/.94),3);
                float body=saturate(.22+.41*rim+.21*flame+.20*brass+.62*shock);
                s.alpha=life*body;
                float2 bent=axis*(rim*.51+shock*.82)+wobble*.72;
                s.offsetPx=bent*_Bend;
                s.transmission=lerp(float3(.13,.47,.52),float3(.44,.93,.85),flame);
                float3 gold=float3(1.46,.72,.19);
                float3 sea=float3(.14,.78,.89);
                float3 veins=sea*(flame*.48+.32*rim+.10*wave+.32*sigil);
                veins*=.71+beacon*.46;
                float shine=(.41+1.7*beacon)*brass+.82*sigil;
                s.light=life*_Light*((shine+1.73*s.edge)*gold+veins+shock*float3(1.26,1.53,1.25));
                return s;
            }
            float4 debugWard(WardData w,float4 color)
            {
                if(_Debug<.5)return color;
                if(_Debug<1.5)return float4(w.score.xxx,1);
                if(_Debug<2.5)return float4(w.erode,w.edge*w.erode,0,1);
                if(_Debug<3.5)return float4(w.soft.xxx,1);
                if(_Debug<4.5)return float4(.5+w.offsetPx*w.alpha/40,0,1);
                if(_Debug<5.5)return float4(w.alpha.xxx,1);
                if(_Debug<6.5)return float4(w.light,1);
                return float4(w.pulse.xxx,1);
            }
            float eyeAt(float2 screenUV)
            {
                float raw=SampleSceneDepth(screenUV);
                return unity_OrthoParams.w>.5 ? LinearDepthToEyeDepth(raw) :
                                              LinearEyeDepth(raw,_ZBufferParams);
            }
            half4 Frag(V i):SV_Target
            {
                float2 uv=GetNormalizedScreenSpaceUV(i.pos);
                float gap=eyeAt(uv)-i.z;
                WardData w=Ward(i.uv,gap);
                float2 dx=rcp(GetScaledScreenParams().xy);
                float2 candidate=uv+w.offsetPx*dx;
                float2 q=clamp(candidate,.5*dx,1-.5*dx);
                float other=eyeAt(q)-i.z;
                float keep=all(candidate>=0)&&all(candidate<=1)&&other>0;
                float3 through=SampleSceneColor(lerp(uv,q,keep));
                float3 premul=w.alpha*(through*w.transmission)+w.light;
                return debugWard(w,float4(premul,w.alpha));
            }
            ENDHLSL
        }
    }
}
