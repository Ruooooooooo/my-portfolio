Shader "HarborBook/103-Sector"
{
    Properties
    {
        _Plate ("Original sRGB", 2D) = "white" {}
        _Axis ("Tangent field linear", 2D) = "white" {}
        _Side ("Source side", Float) = 768
        _Radius ("Minor scale", Range(1,5)) = 3
        _Stretch ("Stretch", Range(0,3)) = 1.72
        _Power ("Preference", Range(.3,8)) = 4.2
        _Strength ("Variance scale", Range(0,900)) = 245
        _Turn ("Across", Range(0,1)) = 0
        _Mode ("0 Aniso 1 Mean 2 Flow 3 Sigma 4 Error 5 Brush", Range(0,5)) = 0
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
            TEXTURE2D(_Axis); SAMPLER(sampler_Axis);
            CBUFFER_START(UnityPerMaterial)
                float _Side;
                float _Radius;
                float _Stretch;
                float _Power;
                float _Strength;
                float _Turn;
                float _Mode;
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

            float4 Frag(V i):SV_Target
            {
                float2 p=i.uv;
                float3 raw=Plate(p),field=SAMPLE_TEXTURE2D_LOD(_Axis,sampler_Axis,p,0).rgb;
                float2 pair=field.xy*2.-1.;
                float theta=.5*atan2(pair.y,pair.x)+1.570796*_Turn;
                float2 t=float2(cos(theta),sin(theta)),n=float2(-t.y,t.x);
                float factor=1.+_Stretch*field.z;
                int r=(int)round(_Radius);
                float3 mean=0.;float total=0.;float var=0.;
                float3 plain=0.;float pw=0.;
                [loop]for(int s=0;s<8;s++)
                {
                    float a=.78539816*s;
                    float2 center=float2(cos(a),sin(a));
                    float3 sum=.42*raw;
                    float3 sq=.42*raw*raw;
                    float w=.42;
                    [loop]for(int j=1;j<=r;j++)
                    [loop]for(int k=-2;k<=2;k++)
                    {
                        float2 spoke=center*(float)j+float2(-center.y,center.x)*j*k*.24;
                        float2 offset=t*spoke.x*factor+n*spoke.y/lerp(1.,factor,.47);
                        float weight=exp(-1.47*dot(spoke,spoke)/(r*r)-.31*k*k);
                        float3 col=Plate(p+offset/max(1.,_Side));
                        sum+=weight*col;
                        sq+=weight*col*col;
                        w+=weight;
                    }
                    float3 mid=sum/w;
                    float3 dev=max(0.,sq/w-mid*mid);
                    float v=dev.x+dev.y+dev.z;
                    float vote=rcp(1.+pow(max(1.e-8,_Strength*v),_Power*.5));
                    mean+=mid*vote;total+=vote;var+=v;
                    plain+=sum;pw+=w;
                }
                mean=total<1.e-6?raw:mean/max(1.e-8,total);
                int opt=(int)round(_Mode);
                float3 c=mean;
                if(opt==1)c=plain/pw;
                if(opt==2)c=field;
                if(opt==3)c=saturate(sqrt(var*.125)*5.).xxx;
                if(opt==4)c=abs(raw-mean)*5.;
                if(opt==5)
                {
                    float2 q=p*_Side;
                    float tooth=sin(dot(n,q)*2.79+.51*sin(dot(t,q)*.58));
                    c*=.93+.074*tooth*field.z;
                }
                return float4(c,1.);
            }
            ENDHLSL
        }
    }
}
