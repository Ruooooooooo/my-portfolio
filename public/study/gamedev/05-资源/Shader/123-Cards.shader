Shader "Hidden/HarborBook/123-Cards"
{
    SubShader
    {
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex VS
            #pragma fragment PS
            cbuffer CardData : register(b0){ float4 _Scene; };
            struct O {float4 pos:SV_Position; float2 uv:TEXCOORD0; nointerpolation uint index:TEXCOORD1;};
            O VS(uint id:SV_VertexID,uint instance:SV_InstanceID)
            {
                uint k=id%6;
                float2 t=float2(k==1||k==2||k==4,k==2||k==4||k==5);
                uint j=(uint)_Scene.x+instance;
                uint layer=j/72,tile=j%72;
                if(_Scene.y>.5)layer=3-layer;
                float2 p=float2(3,9)+float2(tile%12,tile/12)*float2(40,42)+layer*2;
                p+=t*float2(28,31);
                p=p/float2(480,270);
                O o;
                o.pos=float4(2*p.x-1,1-2*p.y,.1+.2*layer,1);
                o.uv=t;o.index=tile+72*layer;
                return o;
            }
            float4 PS(O input):SV_Target
            {
                float2 p=input.uv-.5;
                uint tile=input.index%72,layer=input.index/72;
                float3 bg=lerp(float3(.07,.24,.28),float3(.18,.42,.39),float(tile%3)*.41);
                if(layer>0)bg=layer==1?float3(.78,.55,.26):layer==2?float3(.6,.18,.09):float3(.29,.1,.16);
                float d=length(p-float2(0,.04));
                float3 col=max(abs(p.x),abs(p.y))>.44?float3(.91,.76,.49):bg;
                if(d<.277)col=float3(.96,.56,.24);
                if(d<.227)col=tile%5==0?float3(.99,.84,.4):float3(.87,.23,.06);
                if(abs(p.x)<.015&&abs(p.y-.04)<.255)col=float3(1,.78,.33);
                if(abs(p.x)<.077&&p.y<-.22&&p.y>-.37)col=float3(.08,.12,.19);
                return float4(col,1);
            }
            ENDHLSL
        }
    }
}
