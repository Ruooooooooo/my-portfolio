Shader "HarborBook/106-Tide"
{
    Properties
    {
        _Plate ("Art sRGB", 2D) = "white" {}
        _Signal ("Signal linear", 2D) = "black" {}
        _Kind ("0 Harbor 1 Keeper 2 Beacon", Range(0,2)) = 0
        _Side ("Input width", Float) = 768
        _Exposure ("Exposure EV", Range(-2,2)) = 0
        _Wave ("Wave", Range(0,2)) = 1
        _Hold ("Protect", Range(0,1)) = 1
        _Keyline ("Keyline", Range(0,1)) = 1
        _Auto ("Guess accent", Range(0,1)) = 0
        _Detail ("Detail", Range(0,1)) = 1
        _View ("0 Final 1 Keys 2 Wave 3 Accent 4 Risks 5 Detail", Range(0,5)) = 0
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
            TEXTURE2D(_Signal); SAMPLER(sampler_Signal);
            CBUFFER_START(UnityPerMaterial)
                float _Kind;
                float _Side;
                float _Exposure;
                float _Wave;
                float _Hold;
                float _Keyline;
                float _Auto;
                float _Detail;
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

            float3 Plate(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Plate,sampler_Plate,saturate(uv),0).rgb;}
            float Lum(float3 c){return dot(c,float3(.2126,.7152,.0722));}
            float Signal(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Signal,sampler_Signal,saturate(uv),0).r;}

            float3 Keys(float2 uv)
            {
                float3 raw=SAMPLE_TEXTURE2D_LOD(_Signal,sampler_Signal,uv,0).rgb;
                int kind=(int)round(_Kind);
                if(kind==1)return raw;
                if(kind==2)
                {
                    int i=(int)round(raw.r*5);
                    return float3(i==4?1.:0.,i==0?1.:0.,i==2||i==3?1.:0.);
                }
                return float3(raw.r,0,0);
            }
            float yVal(float2 uv){return sqrt(max(0.,Lum(Plate(uv))*exp2(_Exposure)));}
            float notch(float v,float t,float f){return smoothstep(t-f,t+f,v);}
            float Wave(float2 p)
            {
                float2 q=p/float2(30.,14.);
                float a=0.;
                [unroll] for(int k=0;k<2;k++)
                {
                    float y=floor(q.y)-k;
                    float x=frac(q.x-y*.5)-.5;
                    float d=length(float2(x*2.,q.y-y));
                    a=max(a,1.-smoothstep(.027,.098,min(abs(d-.983),min(abs(d-.769),abs(d-.566)))));
                }
                return a;
            }
            half4 Frag(V i):SV_Target
            {
                float2 u=i.uv,px=u*_Side;
                float3 k=Keys(u),input=Plate(u);
                float3 deep=float3(.007,.023,.041),petrol=float3(.018,.123,.148);
                float3 jade=float3(.126,.385,.356),flax=float3(.91,.73,.42),white=float3(1.,.928,.704);
                float3 rust=float3(.439,.016,.004),vermilion=float3(.91,.106,.026);
                float v=yVal(u),w=1.25/_Side;
                float r=yVal(u+float2(w,0)),l=yVal(u-float2(w,0));
                float t=yVal(u+float2(0,w)),b=yVal(u-float2(0,w));
                float avg=(l+r+t+b+2.*v)/6.;
                float x=lerp(avg,v,.14+.86*k.g);
                float grad=length(float2(r-l,t-b));
                float edge=smoothstep(.052,.284,grad);
                float f=max(.015,min(.066,.6*fwidth(x)));
                float3 c=lerp(deep,petrol,notch(x,.218,f));
                c=lerp(c,jade,notch(x,.418,f));
                c=lerp(c,flax,notch(x,.614,f));
                c=lerp(c,white,notch(x,.844,f));
                if(_Kind>.5&&_Kind<1.5)
                {
                    float3 skin=lerp(deep,float3(.56,.25,.129),smoothstep(.16,.38,v));
                    skin=lerp(skin,flax,smoothstep(.39,.635,v));
                    skin=lerp(skin,white,smoothstep(.66,.81,v));
                    c=lerp(c,skin,k.g*_Hold);
                }
                float3 gold=lerp(float3(.256,.099,.026),float3(.89,.494,.104),smoothstep(.2,.62,v));
                c=lerp(c,lerp(gold,white,smoothstep(.69,.86,v)),k.b);
                float mark=saturate(lerp(k.r,smoothstep(.054,.147,input.r-max(input.g,input.b)),_Auto));
                c=lerp(c,lerp(rust,vermilion,smoothstep(.18,.53,x)),mark);
                float p=max(length(ddx(px)),length(ddy(px)));
                float on=(1.-smoothstep(1.1,3.2,p))*_Detail;
                float fresh=1.-saturate(1.73*edge+.51*k.b+k.g*_Hold);
                float area=1.-smoothstep(.05,.36,abs(u.y-.24-.072*sin(u.x*5.)));
                float flat=lerp(.16+.48*area,.05+.25*area,step(.5,_Kind));
                flat=lerp(flat,.73,step(1.5,_Kind));
                float keep=lerp(flat,1.,max(mark,saturate(_Wave-1.)));
                float phase=Wave(px)*fresh*on*keep;
                c=lerp(c,lerp(white,deep,step(.54,x)),phase*(.067+.108*mark)*saturate(_Wave));
                float crease=smoothstep(.01,.08,avg-v);
                c=lerp(c,deep,saturate(crease*.49+.29*edge)*_Keyline);
                float tooth=frac(52.982*frac(dot(floor(px),float2(.06711,.00584))));
                c+=.037*(tooth-.5)*sqrt(c)*on;
                int modeView=(int)round(_View);
                if(modeView==1)c=k;
                if(modeView==2)c=phase.xxx;
                if(modeView==3)c=mark.xxx;
                if(modeView==4)c=lerp(input,float3(1.,0.,.24),saturate(mark-k.r));
                if(modeView==5)c=on.xxx;
                return half4(max(0,c),1);
            }
            ENDHLSL
        }
    }
}
