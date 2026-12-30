Shader "HarborBook/164-Spray"
{
    SubShader
    {
        Pass
        {
            ZWrite Off
            Cull Off
            Blend SrcAlpha OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 5.0
            #pragma vertex VS
            #pragma fragment PS
            struct Parent {float4 where; float4 speed;};
            StructuredBuffer<Parent> _Water : register(t0);
            StructuredBuffer<float4> _Spark : register(t1);
            cbuffer Panel : register(b0) {float _Layer,_Tick,_Width,_Height;};
            struct V {float4 pos:SV_POSITION; float2 q:TEXCOORD0; float4 c:TEXCOORD1;};
            V VS(uint corner:SV_VertexID,uint id:SV_InstanceID)
            {
                V o;
                if(_Layer<.5)
                {
                    float2 q=float2((corner<<1)&2,corner&2)*2-1;
                    o.pos=float4(q,.9,1);o.q=q;o.c=1;
                    return o;
                }
                bool child=_Layer>1.5;
                float4 p;
                [branch] if(child)p=_Spark[id];else p=_Water[id].where;
                float2 xy=float2(p.x*.265,p.y*.51-p.z*.31-.08);
                float2 v=float2(corner==1||corner==2||corner==4?1:-1,corner==2||corner==4||corner==5?1:-1);
                float2 ext=child?float2(2.4,3.0):float2(2.7,5.2);
                if(!child)v.x+=v.y*.31;
                o.pos=float4(xy+v*ext*2/float2(_Width,_Height),.2,1);
                if(p.w<=0)o.pos.x=3;
                o.q=v;
                float light=frac(id*.163);
                o.c=child?float4(1,.54+.37*light,.22,p.w):float4(.34+.39*light,.87,.93,.87);
                return o;
            }
            float4 PS(V i):SV_Target
            {
                float2 q=i.q;
                if(_Layer<.5)
                {
                    float2 ground=float2(q.x/.265,(q.y+.08)/.31);
                    float r=length(ground);
                    float glow=exp(-2.4*r);
                    float3 col=lerp(float3(.031,.088,.146),float3(.049,.215,.236),.5+.5*q.y);
                    float grid=max(smoothstep(.49,.5,abs(frac(ground.x)-.5)),smoothstep(.49,.5,abs(frac(ground.y)-.5)));
                    col+=grid*.048;
                    col+=float3(.051,.20,.21)*glow;
                    float edge=min(abs(r-1.30),abs(r-2.40));
                    col+=float3(.12,.23,.22)*(1-smoothstep(.009,.018,edge));
                    col+=float3(.96,.31,.052)*(1-smoothstep(.014,.027,abs(r-.36)));
                    col+=float3(.52,.41,.16)*(1-smoothstep(.012,.026,abs(abs(ground.x)+abs(ground.y)-.29)));
                    return float4(col,1);
                }
                float a=1-smoothstep(.4,1,length(q));
                if(_Layer>1.5)a=1-smoothstep(.38,1,abs(q.x)+abs(q.y));
                return float4(i.c.rgb,a*i.c.a);
            }
            ENDHLSL
        }
    }
}
