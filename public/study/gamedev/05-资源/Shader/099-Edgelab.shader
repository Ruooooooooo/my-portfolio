Shader "HarborBook/099-Edgelab"
{
    Properties
    {
        _Plate ("Color sRGB", 2D) = "white" {}
        _Eye ("Packed depth data", 2D) = "black" {}
        _Norm ("View normal data", 2D) = "gray" {}
        _IDs ("Object ID data", 2D) = "black" {}
        _Mode ("0 Ink 1 Sobel 2 Laplace 3 Z 4 N 5 ID 6 DoG 7 XDoG 8 Mix 9 Paper 10 Light only 11 ID only", Range(0,11)) = 0
        _Size ("Logical width", Float) = 640
        _Step ("Sample offset", Range(.5,4)) = 1
        _N ("Normal cutoff", Range(.01,1)) = 0.187
        _Z ("Z cutoff", Range(.001,.2)) = 0.046
        _Sigma ("Narrow sigma", Range(.48,1.7)) = 1.12
        _K ("Wide ratio", Range(1.01,2.1)) = 1.62
        _Gain ("Detail gain", Range(0,55)) = 11
        _Cut ("White above", Range(-.2,.8)) = 0.158
        _Phi ("Knee", Range(1,50)) = 11
        _Tint ("Intensity", Range(0,1)) = 1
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
            TEXTURE2D(_Eye); SAMPLER(sampler_Eye);
            TEXTURE2D(_Norm); SAMPLER(sampler_Norm);
            TEXTURE2D(_IDs); SAMPLER(sampler_IDs);
            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Size;
                float _Step;
                float _N;
                float _Z;
                float _Sigma;
                float _K;
                float _Gain;
                float _Cut;
                float _Phi;
                float _Tint;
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

            float2 DataAt(float2 p)
            {
                return float2(SAMPLE_TEXTURE2D_LOD(_Eye,sampler_Eye,p,0).r,
                              SAMPLE_TEXTURE2D_LOD(_IDs,sampler_IDs,p,0).r);
            }
            float3 ReadN(float2 p)
            {
                float3 n=SAMPLE_TEXTURE2D_LOD(_Norm,sampler_Norm,p,0).rgb*2.-1.;
                return n*rsqrt(max(dot(n,n),1.e-5));
            }
            float2 TwoBlurs(float2 p,float scale)
            {
                float2 sd=_Sigma*float2(1.,_K);
                float2 sum=0,total=0;
                [loop]for(int j=-5;j<=5;j++)
                [loop]for(int i=-5;i<=5;i++)
                {
                    float2 delta=float2(i,j);
                    float2 w=exp(-.5*dot(delta,delta)/(sd*sd));
                    sum+=Lum(Plate(p+delta*scale))*w;
                    total+=w;
                }
                return sum/total;
            }
            float XPaper(float2 pair)
            {
                float D=pair.x+_Gain*(pair.x-pair.y);
                if(D>=_Cut)return 1.;
                return saturate(1.+tanh(_Phi*(D-_Cut)));
            }
            float4 Frag(V i):SV_Target
            {
                float2 p=i.uv;
                float dist=_Step/max(_Size,1.);
                float3 src=Plate(p);
                float center=Lum(src),lap=0.;
                float2 d=0;
                float z=0,n=0,mid=0;
                float2 values=DataAt(p);
                float3 normal=ReadN(p);
                [unroll]for(int y=-1;y<=1;y++)
                [unroll]for(int x=-1;x<=1;x++)
                {
                    if(x==0&&y==0)continue;
                    float2 q=saturate(p+float2(x,y)*dist);
                    float t=Lum(Plate(q));
                    d+=float2(x*(2-abs(y)),y*(2-abs(x)))*t;
                    if(x*y==0)lap+=t-center;
                    float2 sampleData=DataAt(q);
                    z=max(z,abs(sampleData.x-values.x)/.45);
                    if(min(values.y,sampleData.y)>.05)
                        n=max(n,1.-dot(normal,ReadN(q)));
                    mid=max(mid,abs(sampleData.y-values.y));
                }
                float contrast=length(d)*.25;
                float depthLine=smoothstep(_Z,_Z*1.91,z);
                float normalLine=smoothstep(_N,_N*1.42,n);
                float idLine=smoothstep(.066,.148,mid);
                float ink=max(depthLine,max(.63*normalLine,.82*idLine));
                float transfer=smoothstep(.084,.245,contrast);
                ink=max(ink,transfer*.315);
                float3 lineColor=lerp(float3(.084,.039,.025),float3(.009,.023,.044),depthLine);
                float3 outColor=lerp(src,lineColor,_Tint*ink);
                int m=(int)round(_Mode);
                if(m==1)outColor=(1.-transfer).xxx;
                if(m==2)outColor=(1.-smoothstep(.055,.21,abs(lap))).xxx;
                if(m==3)outColor=(1.-depthLine).xxx;
                if(m==4)outColor=(1.-normalLine).xxx;
                if(m==5)outColor=(1.-idLine).xxx;
                if(m==8)outColor=(1.-ink).xxx;
                [branch]if(m==6||m==7||m==9)
                {
                    float2 pair=TwoBlurs(p,dist);
                    float paper=XPaper(pair);
                    if(m==6)outColor=saturate(.5+5.*(pair.x-pair.y)).xxx;
                    if(m==7)outColor=paper.xxx;
                    if(m==9)outColor=lerp(float3(.019,.032,.045),float3(.946,.867,.685),paper)*lerp(float3(1.,1.,1.),.49+.61*src,.29);
                }
                if(m==10)outColor=(transfer>.5&&idLine<=.5?float3(.718,.059,.016):float3(.986,.938,.829));
                if(m==11)outColor=(transfer<=.5&&idLine>.5?float3(.019,.189,.273):float3(.986,.938,.829));
                return float4(outColor,1.);
            }
            ENDHLSL
        }
    }
}
