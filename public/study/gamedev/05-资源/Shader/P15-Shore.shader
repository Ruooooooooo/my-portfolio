Shader "HarborBook/P15-Shore"
{
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Cull Off
            ZWrite On
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_instancing
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            struct Block {float4 center;float4 extent;};
            StructuredBuffer<Block> _Blocks;
            StructuredBuffer<uint> _Index;
            float _Detail;
            struct Out
            {
                float4 pos:SV_POSITION;
                float3 unit:TEXCOORD0;
                nointerpolation float2 code:TEXCOORD1;
                nointerpolation float face:TEXCOORD2;
            };
            Out Vert(float3 p:POSITION,float3 n:NORMAL,uint idx:SV_InstanceID)
            {
                uint id=_Index[idx];
                Block b=_Blocks[id];
                Out o;
                o.pos=TransformWorldToHClip(b.center.xyz+p*b.extent.xyz);
                o.unit=p*.5+.5;
                o.code=float2(b.center.w,b.extent.y);
                o.face=abs(n.y)>.5?2:(abs(n.x)>.5?1:0);
                return o;
            }
            half4 Frag(Out i):SV_Target
            {
                float3 base=lerp(float3(.018,.043,.085),float3(.07,.15,.17),i.unit.y);
                if(i.face>1.5)return half4(lerp(float3(.12,.065,.045),float3(.33,.17,.08),i.code.x),1);
                float2 field=float2((i.face>.5?i.unit.z:i.unit.x)*3,i.unit.y*ceil(i.code.y*2));
                float2 cell=frac(field);
                float mask=step(.26,cell.x)*step(.33,cell.y)*step(cell.x,.79)*step(cell.y,.89);
                float h=frac((floor(field.x)+3.0*floor(field.y))*0.618+i.code.x);
                float lit=_Detail>.5?mask*step(.36,h):.18;
                float3 lamp=lerp(float3(1,.37,.088),float3(1,.75,.32),i.code.x);
                return half4(base*(i.face>.5?.71:1)+lamp*lit,1);
            }
            ENDHLSL
        }
    }
}
