Shader "HarborBook/102-Leaf"
{
    Properties
    {
        _Dry ("Broken ink", Range(0,1)) = 0.5
        _Spread ("Bloom", Range(0,1)) = 0.41
        _Taper ("Tip", Range(0,1)) = 1
        _Grain ("Fibres", Range(0,1)) = 0.77
        _Show ("0 Bamboo 1 Along 2 Across 3 Footprint 4 Ink 5 Wash", Range(0,5)) = 0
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
                float _Dry;
                float _Spread;
                float _Taper;
                float _Grain;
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
            float4 Track(float2 p,float2 a,float2 b,float halfW,float bend,float index,float tooth)
            {
                float2 dir=b-a;
                float L=max(length(dir),.00001);
                float2 e=dir/L,n=float2(-e.y,e.x);
                float t=dot(p-a,e)/L;
                float u=saturate(t);
                float y=dot(p-a,n)-bend*(4.*u*(1.-u));
                float width=halfW*lerp(1.,.03+pow(max(0.,sin(3.14159*u)),.69)*(1.32-.94*u),_Taper);
                float v=y/max(.00008,width);
                float tip=max(-t,t-1.)*L;
                float field=max(abs(y)-width,tip);
                float jag=(tooth-.5)*.0031*_Grain;
                float cover=1.-smoothstep(-.00073,.00073,field+jag);
                float strand=NoiseBay(float2(t*7.5+index,14.*clamp(v,-2.,2.)+index*.457));
                float broken=smoothstep(.416,.534,.24*tooth+.76*strand+.554-_Dry*(.59+.57*u));
                float ink=cover*lerp(1.,broken,_Grain)*(.72+.37*tooth);
                float leak=exp(-max(0.,field)*270./max(.1,_Spread))*.33*_Spread;
                return float4(ink,leak,cover,cover*(v+.999)*.5);
            }
            float2 Cane(float2 p,float2 a,float2 b,float w,float tooth)
            {
                float2 d=b-a;float t=dot(p-a,d)/dot(d,d);
                float dist=length(p-a-saturate(t)*d);
                float r=w*(.87+.34*pow(abs(saturate(t)*2.-1.),4.));
                float k=1.-smoothstep(r-.001,r+.001,dist+.0026*(tooth-.5));
                return k*float2(.77+.55*(tooth-.5),.09);
            }
            float4 Frag(V i):SV_Target
            {
                float2 p=i.uv;
                float tooth=Sheet(p);
                float2 d=Drift(p);
                float3 paper=float3(.976,.929,.797)*(.959+.077*tooth);
                float4 leaf=Track(p,float2(.086,.276),float2(.9,.679),.083,.132,1.,tooth);
                int show=(int)round(_Show);
                if(show==1)return float4((leaf.z*saturate(dot(p-float2(.086,.276),float2(.814,.403))/.825005)).xxx,1.);
                if(show==2)return float4(leaf.www,1.);
                if(show==3)return float4(leaf.zzz,1.);
                float2 amount=0.;
                if(show==4||show==5)amount=leaf.xy;
                else
                {
                    float2 u=p+d*.0017*_Spread;
                    float2 cane0=float2(.18,-.022),cane1=float2(.263,.248),cane2=float2(.336,.52),cane3=float2(.382,.791);
                    amount+=Cane(u,cane0,cane1,.022,tooth);
                    amount+=Cane(u,cane1+float2(0,.006),cane2,.017,tooth);
                    amount+=Cane(u,cane2+float2(.001,.009),cane3,.015,tooth);
                    amount+=Cane(u,cane3+float2(.001,.007),float2(.413,1.06),.013,tooth);
                    amount+=Cane(u,cane2,float2(.607,.678),.007,tooth);
                    amount+=Cane(u,float2(.607,.678),float2(.768,.721),.0035,tooth);
                    amount+=Cane(u,cane1,float2(.475,.398),.0045,tooth);
                    amount+=Cane(u,cane3,float2(.243,.851),.0048,tooth);
                    [loop]for(int j=0;j<18;j++)
                    {
                        float k=(uint)j%6u;
                        float2 a=j<6?lerp(float2(.607,.678),float2(.768,.721),.175+.163*k):(j<12?lerp(cane1,float2(.475,.398),.41+.117*k):lerp(cane3,float2(.243,.851),.37+.124*k));
                        float phi=(k<.5?-2.04:(k<1.5?-1.31:(k<2.5?.94:(k<3.5?-.704:(k<4.5?.426:-.212)))))+.091*sin(j*4.73)+(j>11?3.32:(j>5?.46:0.));
                        float2 dest=a+float2(cos(phi),sin(phi))*(.127+.181*HashBay(float2(j,3.)));
                        float bend=.025*sin(j*19.71)+.009;
                        amount+=Track(u,a,dest,.009+.017*HashBay(float2(j,6.)),bend,21.+j,tooth).xy*(.45+.73*HashBay(float2(j,7.)));
                    }
                }
                if(show==5)amount.x=0.;
                float3 col=paper*exp(-float3(2.57,2.28,2.17)*(amount.x+amount.y));
                return float4(col,1.);
            }
            ENDHLSL
        }
    }
}
