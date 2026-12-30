Shader "HarborBook/101-Wash"
{
    Properties
    {
        _Plate ("Art sRGB", 2D) = "white" {}
        _Signal ("Signal linear", 2D) = "black" {}
        _Scale ("Source side", Float) = 768
        _Wet ("Wick width", Range(0,1)) = 0.74
        _Gran ("Pores", Range(0,1)) = 0.69
        _Border ("Deposit at edge", Range(0,1)) = 0.74
        _Dry ("Skip peaks", Range(0,1)) = 0.43
        _Hold ("Protect marks", Range(0,1)) = 0.9
        _Layer ("Glaze", Range(.1,2)) = 1
        _Show ("0 Final 1 Paper 2 Wick 3 Settle 4 Break 5 Body", Range(0,5)) = 0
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
                float _Scale;
                float _Wet;
                float _Gran;
                float _Border;
                float _Dry;
                float _Hold;
                float _Layer;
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

            float3 Plate(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Plate,sampler_Plate,saturate(uv),0).rgb;}
            float Lum(float3 c){return dot(c,float3(.2126,.7152,.0722));}
            float Signal(float2 uv){return SAMPLE_TEXTURE2D_LOD(_Signal,sampler_Signal,saturate(uv),0).r;}
            float HashBay(float2 p)
            {
                float3 h=frac(float3(p.xyx)*float3(.1031,.11369,.13787));
                h+=dot(h,h.yzx+19.19);
                return frac((h.x+h.y)*h.z);
            }
            float NoiseBay(float2 p)
            {
                float2 g=floor(p),t=frac(p);t=t*t*(3-2*t);
                return lerp(lerp(HashBay(g),HashBay(g+float2(1,0)),t.x),lerp(HashBay(g+float2(0,1)),HashBay(g+1),t.x),t.y);
            }
            float FbmBay(float2 p)
            {
                return .56*NoiseBay(p)+.28*NoiseBay(2.08*p+3.9)+.16*NoiseBay(4.32*p-8.7);
            }
            float Sheet(float2 uv)
            {
                float tooth=NoiseBay(uv*float2(532.,672.));
                float1 thread=NoiseBay(uv*float2(109.,473.)+uv.yx*167.);
                float grit=HashBay(floor(uv*1214.));
                float lay=FbmBay(uv*97.);
                return .26*thread+.31*tooth+.21*grit+.22*lay;
            }
            float2 Drift(float2 uv)
            {
                float2 big=float2(FbmBay(uv*29.),FbmBay(uv*29.+17.));
                float2 small=float2(NoiseBay(uv*278.+.13),NoiseBay(uv*278.+3.7));
                float2 mid=float2(NoiseBay(uv*109.-6.72),NoiseBay(uv*151.+25.));
                return (big-.5)*5.36+(mid-.5)*2.8+(small-.5)*1.72;
            }
            float4 Frag(V i):SV_Target
            {
                float2 p=i.uv;
                float unit=rcp(max(_Scale,1.));
                float tooth=Sheet(p);
                float keep=Signal(p)*_Hold;
                float amount=_Wet*(1.-keep);
                float2 offset=Drift(p)*amount*unit;
                float2 q=p+offset;
                float3 raw=Plate(p),center=Plate(q);
                float3 pigment=center;
                float tot=1.;
                float3 ring=0.;
                [loop]for(int j=0;j<24;j++)
                {
                    float a=j*2.39996;
                    float2 v=float2(cos(a),sin(a));
                    float r=sqrt((j+.5)/24.);
                    float2 u=q+v*r*unit*(1.+amount*8.);
                    float3 sampleColor=Plate(u);
                    float x=Lum(sampleColor-center);
                    float k=exp(-r*r*1.6-(3.-amount*2.4)*x*x);
                    pigment+=k*sampleColor;tot+=k;
                    ring+=sampleColor/24.;
                }
                pigment=lerp(center,pigment/tot,amount*.847);
                float fade=FbmBay(p*6.5+4.67);
                float wind=NoiseBay(float2(p.x*52.,p.y*884.+2.82*sin(39.*p.x+8.*p.y)));
                float gap=smoothstep(.588,.811,.45*wind+.55*tooth)*(1.-keep);
                float settle=saturate(Lum(ring-center)*3.75);
                float deep=saturate(.73-Lum(pigment));
                float3 paper=float3(.998,.93,.789)*(.943+.091*tooth);
                float3 C=lerp(pigment,raw,keep);
                float3 dye=-log(max(.038,C));
                float density=.672+.201*fade+.11*NoiseBay(p*float2(28,129));
                density+=_Gran*(.43+deep*.56)*(tooth-.455)*1.42;
                density+=_Border*settle*(.39+tooth*.73);
                density*=1.-gap*_Dry;
                density=max(.01,density);
                float3 col=paper*exp(-_Layer*dye*density);
                col+=paper*.095*pow(fade,2.);
                col=lerp(col,paper,smoothstep(.782,1.,Lum(pigment))*.68);
                int m=(int)round(_Show);
                if(m==1)col=tooth.xxx;
                if(m==2)col=float3(.5+offset/(7.*unit),0);
                if(m==3)col=settle.xxx;
                if(m==4)col=gap.xxx;
                if(m==5)col=pigment;
                return float4(col,1.);
            }
            ENDHLSL
        }
    }
}
