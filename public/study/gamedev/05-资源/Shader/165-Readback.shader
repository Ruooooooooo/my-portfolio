Shader "HarborBook/165-Readback"
{
    SubShader
    {
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma target 5.0
            #pragma vertex VS
            #pragma fragment PS
            Texture2D<float4> _High : register(t0);
            Texture2D<float4> _Low : register(t1);
            cbuffer Panel : register(b0) {
                float4 _Lower,_Span;
                float _Frame,_Bits,_Shift,_Stride;
                float _Camera,_PadA,_PadB,_PadC;
            };
            float3 DecodeCape(uint id)
            {
                uint f0=(uint)min(60,floor(max(_Frame,0)/_Stride)*_Stride);
                uint f1=(uint)min(60,f0+_Stride);
                float u=saturate((_Frame-f0)/max(1.0,float(f1)-float(f0)));
                id=(id+(uint)_Shift)%1015;
                float3 a=_High.Load(int3(id,f0,0)).rgb;
                float3 b=_High.Load(int3(id,f1,0)).rgb;
                float3 c=_Low.Load(int3(id,f0,0)).rgb;
                float3 d=_Low.Load(int3(id,f1,0)).rgb;
                float3 hi=lerp(a,b,u);
                float3 lo=lerp(c,d,u);
                float3 value=_Bits<12?hi:(hi*256+lo)/257.0;
                return _Lower.xyz+value*_Span.xyz;
            }
            float3 CapeShade(float2 uv,float3 wp)
            {
                float3 n=normalize(cross(ddy(wp),ddx(wp))+float3(0,.000001,0));
                float wrap=.15+.85*abs(dot(n,normalize(float3(.6,.5,.45))));
                float2 q=uv-.5;
                q.y*=1.68;
                float inside=cos(12*atan2(q.y,q.x+1e-5));
                float r=length(q);
                float ink=1-smoothstep(.002,.009,abs(r-(.17+.021*inside)));
                float jewel=1-smoothstep(.002,.009,abs(abs(q.x)+abs(q.y)-.12));
                float hem=1-smoothstep(.001,.006,abs(min(.5-abs(q.x),uv.y*1.68)-.033));
                float band=1-smoothstep(.014,.018,min(.5-abs(q.x),uv.y*1.68));
                float woven=.53+.37*cos(uv.x*36+sin(uv.y*10));
                float3 fabric=lerp(float3(.34,.018,.034),float3(.60,.026,.044),woven);
                float3 base=lerp(fabric,float3(.91,.48,.048),saturate(ink+jewel+hem+band));
                return base*wrap+float3(.065,.028,.023)*(1-abs(n.z));
            }
            struct V {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float3 wp:TEXCOORD1;};
            V VS(uint ix:SV_VertexID)
            {
                uint t=ix/6,k=ix%6;
                uint i=t%28+(k==2||k==3||k==5?1u:0u);
                uint j=t/28+(k==1||k==4||k==5?1u:0u);
                float3 p=DecodeCape(i+j*29);
                V o;
                float co=cos(_Camera),si=sin(_Camera);
                float X=co*p.x-si*p.z;
                float Z=si*p.x+co*p.z;
                float Y=p.y-1.24;
                o.pos=float4(X*.854,(Y+.09*Z)*.894,.50-(Z-.09*Y)*.23,1);
                o.uv=float2(i/28.0,1-j/34.0);o.wp=p;
                return o;
            }
            float4 PS(V i):SV_Target
            {
                return float4(pow(saturate(CapeShade(i.uv,i.wp)),1.0/2.2),1);
            }
            ENDHLSL
        }
    }
}
