Shader "Hidden/HarborBook/128-Indirect"
{
    SubShader { Pass {
        Cull Off
        HLSLPROGRAM
        #pragma target 4.5
        #pragma vertex VS
        #pragma fragment PS
        struct Piece {int4 rect; float z; uint kind; uint row; uint col;};
        StructuredBuffer<Piece> _Pieces:register(t0);
        StructuredBuffer<uint> _IDs:register(t1);
        cbuffer DrawParams:register(b0){float4 _Stage;};
        struct O {float4 pos:SV_Position;float2 uv:TEXCOORD0;nointerpolation uint3 code:TEXCOORD1;};
        O VS(uint v:SV_VertexID,uint instance:SV_InstanceID)
        {
            float2 t=float2(v==1||v==2||v==4,v==2||v==4||v==5);
            uint id=instance;
            if(_Stage.z>0)id=_IDs[(uint)_Stage.w+instance];
            Piece p=_Pieces[id];
            float2 screen=lerp(float2(p.rect.xy),float2(p.rect.zw),t)/_Stage.xy;
            O o;
            o.pos=float4(2*screen.x-1,1-2*screen.y,p.z,1);
            o.uv=t;o.code=uint3(p.kind,p.row,p.col);
            return o;
        }
        float4 PS(O i):SV_Target
        {
            float2 uv=i.uv;
            if(i.code.x==0)
            {
                float2 p=i.pos.xy;
                float band=frac(p.y/13.0)<.12 || frac((p.x+floor(p.y/13)*12)/27)<.06;
                float3 stone=lerp(float3(.08,.20,.23),float3(.17,.32,.34),1-uv.y);
                if(uv.y<.055)stone=float3(.64,.38,.16);
                return float4(stone*(1-.26*band),1);
            }
            float3 glow=(i.code.z%3==0)?float3(.99,.56,.22):float3(1,.80,.41);
            if(_Stage.z==1)
            {
                float2 q=abs(2*uv-1);
                if(q.x>.82||q.y>.8)glow*=float3(.48,.33,.32);
                if(q.y<.08||q.x<.1)glow*=.32;
            }
            return float4(glow,1);
        }
        ENDHLSL
    } }
}
