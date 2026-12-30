Shader "Hidden/HarborBook/122-Probe"
{
    SubShader
    {
        Pass
        {
            // Offline harness controls depth and blending per event.
            Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex VS
            #pragma fragment PS
            cbuffer Probe : register(b0)
            {
                float4 _Area;
                float4 _Colour;
                float4 _Call;
            };
            Texture2D<float4> _Harbor : register(t0);
            struct Out { float4 position:SV_Position; };
            Out VS(uint vid:SV_VertexID)
            {
                uint k=vid%6;
                float2 t=float2(k==1||k==2||k==4,k==2||k==4||k==5);
                float2 p=lerp(_Area.xy,_Area.zw,t)/float2(480,270);
                Out o;
                o.position=float4(2*p.x-1,1-2*p.y,_Call.y,1);
                return o;
            }
            bool Digit(float2 p,bool three)
            {
                if(any(p<0)||p.x>=28||p.y>=44)return false;
                return p.y<5||p.y>=39||p.x>=23||(three?abs(p.y-22)<2.5:p.x<5);
            }
            float4 PS(Out input):SV_Target
            {
                uint kind=(uint)_Call.x;
                float2 p=input.position.xy;
                float4 col=_Colour;
                if(kind==0)col=_Harbor.Load(int3(int2(p),0));
                if(kind==1){
                    float2 edge=min(p-_Area.xy,_Area.zw-p);
                    float dist=min(edge.x,edge.y);
                    if((dist>2&&dist<5)||abs(p.y-106)<1)
                        col.rgb=float3(186,156,91)/255.;
                }
                if(kind==2){
                    if(!Digit(p-float2(340,50),false)&&!Digit(p-float2(378,50),true))discard;
                }
                if(kind==3){
                    float y=abs(p.y-129);
                    bool shaft=p.x>=335&&p.x<396&&y<4;
                    bool arrowTip=p.x>=385&&p.x<413&&y<(413-p.x)*.65;
                    if(!shaft&&!arrowTip)discard;
                }
                if(kind==4){
                    float f=p.x+.72*p.y;
                    if(f>446&&f<457)col.rgb+=.21;
                }
                if(kind==5){
                    float2 d=abs(p-float2(374,96))-float2(50,52);
                    if(dot(d,d)>9)discard;
                }
                if(_Call.z>.5)return float4(1,1,1,1);
                return col;
            }
            ENDHLSL
        }
    }
}
