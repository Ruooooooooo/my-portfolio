Shader "HarborBook/047-Project"
{
    Properties
    {
        _Tile("Tile",2D)="white" {}
        [Enum(UV,0,Screen,1,Top,2,Tri,3,Weight,4)] _Mode("Mode",Float)=3
        _Density("Tiles per world unit",Range(.1,4))=.85
        _Sharpness("Weight power",Range(1,16))=4
        _Pan("World X offset",Range(-1,1))=0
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
            TEXTURE2D(_Tile);
            SAMPLER(sampler_Tile);
            CBUFFER_START(UnityPerMaterial)
                float _Mode,_Density,_Sharpness,_Pan;
            CBUFFER_END
            struct V
            {
                float4 pos:SV_POSITION;
                float2 uv:TEXCOORD0;
                float3 ws:TEXCOORD1;
                float3 n:TEXCOORD2;
            };
            V Vert(float3 p:POSITION,float2 uv:TEXCOORD0,float3 n:NORMAL)
            {
                V o;
                o.pos=TransformObjectToHClip(p);
                o.ws=TransformObjectToWorld(p);
                o.n=TransformObjectToWorldNormal(n);
                o.uv=uv;
                return o;
            }

            float3 ReadTile(float2 u)
            {
                return SAMPLE_TEXTURE2D(_Tile,sampler_Tile,u).rgb;
            }

            half4 Frag(V i):SV_Target
            {
                float3 n=normalize(i.n);
                float3 ws=i.ws+float3(_Pan,0,0);
                float3 p=ws*_Density;
                float3 w=pow(abs(n),clamp(_Sharpness,1,16));
                w/=max(dot(w,float3(1,1,1)),1e-6);
                float3 x=ReadTile(p.zy);
                float3 y=ReadTile(p.xz);
                float3 z=ReadTile(p.xy);
                float3 col=w.x*x+w.y*y+w.z*z;
                if (_Mode<.5) col=ReadTile(i.uv);
                else if (_Mode<1.5) col=ReadTile(i.pos.xy/_ScaledScreenParams.xy);
                else if (_Mode<2.5) col=y;
                else if (_Mode>3.5) return half4(w,1);
                float light=.40+.60*saturate(dot(n,normalize(float3(-.4,.6,.65))));
                return half4(col*light,1);
            }
            ENDHLSL
        }
    }
}
