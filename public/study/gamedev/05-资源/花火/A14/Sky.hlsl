// 花火 • input and display only. These passes sit outside the timestamps.
cbuffer Chart : register(b0) {float2 screen;float2 invSize;};
Texture2D<float4> source : register(t0);
Texture2D<float4> soft : register(t1);
SamplerState edge : register(s0);

float4 Vert(uint id : SV_VertexID) : SV_Position
{
    float2 p = float2((id << 1u) & 2u, id & 2u);
    return float4(p * float2(2, -2) + float2(-1, 1), 0, 1);
}

struct Ray {
    float4 position:SV_POSITION;
    float3 color:COLOR0;
    float2 local:TEXCOORD0;
    float2 radius:TEXCOORD1;
};
Ray Streak(uint v:SV_VertexID,uint id:SV_InstanceID){
    static const float2 corners[6]={float2(-1,-1),float2(1,-1),float2(-1,1),float2(-1,1),float2(1,-1),float2(1,1)};
    int3 slot=int3((id%256)*2,id/256,0);
    float4 ends=source.Load(slot);
    float4 col=source.Load(slot+int3(1,0,0));
    float2 a=ends.xy*screen, b=ends.zw*screen;
    float2 dir=b-a;float len=length(dir);
    dir=(len<1e-4)?float2(1,0):dir/len;
    float width=max(.34,col.a*screen.y);
    float2 local=corners[v]*float2(.5*len+width+1.2,width+1.2);
    float2 px=.5*(a+b)+dir*local.x+float2(-dir.y,dir.x)*local.y;
    Ray o;
    o.position=float4(px*invSize*float2(2,-2)+float2(-1,1),.5,1);
    o.color=col.rgb;
    o.local=local;
    o.radius=float2(.5*len,width);
    return o;
}
float waveHill(float x,float id);
float pagoda(float2 p,float2 anchor,float height);
float4 Spark(Ray i):SV_TARGET{
    float2 uv=i.position.xy*invSize;
    float ridge=.75+waveHill(uv.x,1.1)*1.4;
    if(uv.y>=min(.777,ridge)||pagoda(uv,float2(.215,.857),.204)>.5)return 0;
    float2 side=float2(max(0,abs(i.local.x)-i.radius.x),i.local.y);
    float radius=i.radius.y;
    float cover=saturate(.5+(radius-length(side))*.84);
    return float4(i.color*(cover*cover),0);
}

float noise11(float i) {
    float a=frac(i*.1031); a*=a+33.33;return frac(a*(a+a));
}
float waveHill(float x,float id) {
    return .026*sin(x*18+id)+.014*cos(x*44-id)+.018*sin(x*9.0);
}
float3 city(float2 p,float3 sky,float sc,float top,float seed,float3 tint){
    float x=p.x*sc;
    float id=floor(x)+seed;
    float dx=abs(frac(x)-.5);
    float roof=top-.068*noise11(id)+waveHill(p.x,seed)*.75;
    float brim=roof-.027*exp2(-dx*6.0)-.009*pow(saturate(2*dx),7);
    float2 w=float2(x*8,(p.y-roof)*135);
    float2 g=frac(w);
    float lit=step(.86,noise11(floor(w.x)*116+floor(w.y)+id*1.4831))*step(.66,g.x)*step(.5,g.y);
    float3 house=tint+float3(.83,.29,.05)*lit*step(roof+.004,p.y)*step(dx,.385);
    return lerp(sky,house,step(brim,p.y));
}
float pagoda(float2 p,float2 anchor,float height){
    float2 q=(p-anchor)/height;
    float x=abs(q.x),y=q.y;
    float d=step(x,.021)*step(-1,y)*step(y,0);
    float mast=step(x,.006)*step(-1.18,y)*step(y,-.86);
    [unroll] for(int i=0;i<4;i++){
        float v=-.87+i*.22;
        float w=.155+.023*i;
        float a=x/w;
        float lip=v-.112*exp2(-a*3.5)-.05*pow(saturate(a),4);
        d=max(d,step(lip,y)*step(y,v+.026-.04*pow(saturate(a),5))*step(a,1));
        d=max(d,step(x,w*.57)*step(v+.015,y)*step(y,v+.23));
    }
    return saturate(mast+d);
}
float3 film(float3 light){
    float3 x=max(0,light);
    float3 a=1-exp2(-1.33*x);
    return lerp(a*12.92,1.055*pow(max(0,a),1.0/2.4)-.055,step(.0031308,a));
}
float4 View(float4 pos:SV_Position):SV_Target{
    float2 uv=pos.xy*invSize;
    float2 p=uv;
    float ridge=.872;
    bool reflection=p.y>=ridge;
    if(reflection){
        float yy=p.y-ridge;
        p.y=ridge-yy*3.35;
        p.x+=yy*(.049*sin(uv.y*642.)+.021*sin(uv.y*1280.))+.005*noise11(floor(uv.y*500));
    }
    float3 sharp=source.SampleLevel(edge,p,0).rgb;
    float3 glow=soft.SampleLevel(edge,p,0).rgb;
    float3 sky=lerp(float3(.0028,.004,.019),float3(.117,.037,.065),pow(saturate(p.y),1.84));
    sky+=float3(.008,.018,.032)*saturate(.5+.5*cos(p.x*8.3));
    float2 m=(p-float2(.694,.57))*float2(1.7778,1.0);
    sky+=exp(-8*length(m))*float3(.08,.02,.011);
    sky+=float3(.17,.055,.025)*exp(-abs(p.y-.807)*27);
    sky+=sharp*1.07;
    float hill=.75+waveHill(p.x,1.1)*1.4;
    sky=lerp(sky,float3(.041,.014,.037),step(hill,p.y));
    sky=city(p,sky,31,.841,961.5,float3(.021,.011,.021));
    float t=pagoda(p,float2(.215,.857),.204);
    sky=lerp(sky,float3(.004,.004,.012),t);
    sky=city(p,sky,19,.88,184.23,float3(.004,.003,.009));
    sky*=1-.39*saturate(length((uv-.5)*1.55));
    sky+=glow*1.74;
    if(reflection){
        float light=.19+.31*noise11(floor(uv.y*720))*noise11(floor(uv.x*65)+floor(uv.y*394));
        sky=sky*light+float3(.001,.002,.008);
    }
    return float4(film(sky),1);
}
// Inspection plates display linear light with the same transfer curve.
float4 Isolate(float4 pos:SV_Position):SV_Target{
    return float4(film(source.Load(int3(int2(pos.xy),0)).rgb*1.74),1);
}
