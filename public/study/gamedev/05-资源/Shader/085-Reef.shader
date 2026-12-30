Shader "HarborBook/085-Reef"
{
    Properties
    {
        _Grain ("Grain RGB data", 2D) = "white" {}
        _Bench ("Bench view 0 Unity 1-3 Demo", Range(0,3)) = 0
        _Power ("Blend power", Range(1,32)) = 4
        _Moss ("Growth", Range(0,1)) = 1
        _Snow ("Snow amount", Range(0,1)) = 0
        _Tide ("Last high water m", Range(-1,3)) = 0.56
        _Wear ("Wear edges", Range(0,1)) = 0.48
        _Inspect ("0 Shade 1 Planar 2 Axis 3 Hollow 4 Growth 5 Wet 6 Snow 7 UV 8 Raw", Range(0,8)) = 0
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

            TEXTURE2D(_Grain); SAMPLER(sampler_Grain);
            CBUFFER_START(UnityPerMaterial)
                float _Bench;
                float _Power;
                float _Moss;
                float _Snow;
                float _Tide;
                float _Wear;
                float _Inspect;
            CBUFFER_END


            struct V
            {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                float3 p:TEXCOORD1;
                float3 n:TEXCOORD2;
                float3 view:TEXCOORD3;
                float4 data:TEXCOORD4;
                
            };

            float4 BayBench(float3 p,float3 eye,float3 aim,float lens)
            {
                float3 f=normalize(aim-eye);
                float3 r=normalize(cross(float3(0,1,0),f));
                float3 up=cross(f,r);
                float3 d=p-eye;float z=dot(d,f);
                return float4(lens*float2(dot(d,r),dot(d,up)),z-.08,z);
            }
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0,float3 n:NORMAL,float4 data:COLOR)
            {
                V o;
                o.uv=uv;o.data=data;
                
                o.p=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                float3 eye=GetCameraPositionWS();
                o.pos=TransformWorldToHClip(o.p);
                if(_Bench>.5)
                {
                    int k=(int)round(_Bench);
                    eye=k==1?float3(3.8,3.38,-5.83):(k==2?float3(1.05,1.22,-3.45):float3(1.43,5.8,-2.07));
                    float3 aim=k==1?float3(0,1.01,0):(k==2?float3(0,1.324,0):float3(0,0.38,0));
                    o.pos=BayBench(o.p,eye,aim,k==1?1.94:(k==2?2.29:1.7));
                }
                o.view=eye-o.p;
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
            float3 CoreStone(float3 p,float3 w)
            {
                float3 x=SAMPLE_TEXTURE2D(_Grain,sampler_Grain,p.zy).rgb;
                float3 y=SAMPLE_TEXTURE2D(_Grain,sampler_Grain,p.xz).rgb;
                float3 z=SAMPLE_TEXTURE2D(_Grain,sampler_Grain,p.xy).rgb;
                return w.x*x+w.y*y+w.z*z;
            }
            float4 Frag(V i):SV_Target
            {
                float3 n=normalize(i.n),p=i.p;
                float3 w=pow(abs(n),_Power);
                w/=max(1e-25,dot(w,1.));
                int mode=(int)round(_Inspect);
                float3 s=CoreStone(p*.723,w);
                float3 flatGrain=SAMPLE_TEXTURE2D(_Grain,sampler_Grain,p.xz*.723).rgb;
                float3 uvGrain=SAMPLE_TEXTURE2D(_Grain,sampler_Grain,i.uv*4.).rgb;
                if(mode==1)s=flatGrain;
                if(mode==7)s=uvGrain;
                float low=FbmBay(p.xz*.697+p.y*.31);
                float wet=1.-smoothstep(_Tide-.21,_Tide+.115,p.y+.26*(s.x-.5)+.108*(low-.5));
                float up=saturate(n.y);
                float growth=smoothstep(.43,.82,.51*up+.33*low+.43*i.data.r+.25*i.data.b+.54*(s.x-.42));
                growth*=_Moss*(1.-.71*wet);
                float snow=smoothstep(.44,.71,.94*up+.38*(s.x-.5)+.23*i.data.r+.12*(low-.53));
                snow*=_Snow*(1.-wet);
                float3 color=lerp(float3(.081,.068,.076),float3(.632,.402,.262),smoothstep(.04,.94,s.x+.215*low));
                color*=1.-.58*s.y;
                color*=lerp(.49,1.,1.-i.data.r);
                color+=i.data.g*_Wear*float3(.27,.221,.174);
                color=lerp(color,lerp(float3(.034,.087,.03),float3(.494,.56,.084),saturate(s.z*.62+low*.38)),growth);
                color=lerp(color,float3(.827,.893,.941)*(.87+.17*s.z),snow);
                float3 l=normalize(float3(-.685,.705,-.513));
                float nl=saturate(dot(n,l));
                float3 sky=float3(.213,.288,.422)*(.53+.47*up);
                float3 c=color*(sky+float3(1,.843,.665)*nl)*(1.-.464*wet);
                float3 v=normalize(i.view),hh=normalize(v+l);
                c+=wet*float3(.326,.39,.421)*(pow(saturate(dot(hh,n)),71.)+.39*pow(1.-saturate(dot(n,v)),4.));
                float foot=1.-smoothstep(-.1,.72,p.y);
                c*=1.-.33*foot;
                if(i.data.w<.5)
                {
                    float rr=length(p.xz*float2(.69,1));
                    c=lerp(float3(.16,.132,.091),float3(.627,.497,.313),smoothstep(.6,2.8,rr))*(.82+.3*low+.14*s.z);
                    c*=.81+.4*s.x;
                }
                if(mode==2)c=w;
                if(mode==3)c=float3(i.data.r,i.data.g,0);
                if(mode==4)c=growth.xxx;
                if(mode==5)c=wet.xxx;
                if(mode==6)c=snow.xxx;
                if(mode==8)c=s;
                return float4(c,1);
            }
            ENDHLSL
        }
    }
}
