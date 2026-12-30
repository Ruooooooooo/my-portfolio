// Five ways to diffuse light. Linear RGBA16F in and out. Opaque full coverage.
// w[i] = exp(-i*i/(2*sigma*sigma)) / sum(exp(...), i=-8..8), sigma=3.5.
cbuffer Chart : register(b0) {float2 size;float2 inv;}; // bound to source dimensions
Texture2D<float4> src : register(t0);
SamplerState linearEdge : register(s0); // linear clamp, mip 0 only
RWTexture2D<float4> dst : register(u0);
static const float w[9]={0.115697629306,0.111070353678,0.098269611390,0.080128628941,0.060214845174,0.041702954629,0.026618125377,0.015657971432,0.008488694726};
static const float h[5]={0.230069971535,0.195413569241,0.119739944529,0.052931346861,0.016880153602}; // radius 4, sigma=1.75 at 1/2
float4 pointAt(int2 p){
    return src.Load(int3(clamp(p,int2(0,0),int2(size)-1),0));
}
float4 Direct(float4 p:SV_Position):SV_Target{
    int2 center=int2(p.xy);
    float4 result=0;
    [unroll]for(int y=-8;y<=8;++y)
    [unroll]for(int x=-8;x<=8;++x)
        result+=pointAt(center+int2(x,y))*(w[abs(x)]*w[abs(y)]);
    return result;
}
float4 along(int2 p,int2 axis){
    float4 acc=0;
    [unroll]for(int j=-8;j<=8;j++)
        acc+=pointAt(p+axis*j)*w[abs(j)];
    return acc;
}
float4 Row(float4 p:SV_Position):SV_Target{return along(int2(p.xy),int2(1,0));}
float4 Column(float4 p:SV_Position):SV_Target{return along(int2(p.xy),int2(0,1));}

float4 pair1D(float2 uv,float2 delta){
    float4 acc=src.SampleLevel(linearEdge,uv,0)*w[0];
    [unroll]for(int j=1;j<=7;j+=2){
        float both=w[j]+w[j+1];
        float2 offset=delta*(j+w[j+1]/both);
        acc+=both*(src.SampleLevel(linearEdge,uv-offset,0)+src.SampleLevel(linearEdge,uv+offset,0));
    }
    return acc;
}
float4 PairX(float4 p:SV_Position):SV_Target{return pair1D(p.xy*inv,float2(inv.x,0));}
float4 PairY(float4 p:SV_Position):SV_Target{return pair1D(p.xy*inv,float2(0,inv.y));}

// Reduce to ceil(w/2) x ceil(h/2), blur there, then restore a full-size RT.
// On odd input sizes the reduction clamps the extra texel and the upsample
// maps each full-size center into the padded even extent.
float4 Reduce(float4 p:SV_Position):SV_Target{
    return src.SampleLevel(linearEdge,2*p.xy*inv,0);
}
float4 half1D(int2 p,int2 axis){
    float4 acc=0;
    [unroll]for(int j=-4;j<=4;j++)
        acc+=pointAt(p+axis*j)*h[abs(j)];
    return acc;
}
float4 HalfX(float4 p:SV_Position):SV_Target{return half1D(int2(p.xy),int2(1,0));}
float4 HalfY(float4 p:SV_Position):SV_Target{return half1D(int2(p.xy),int2(0,1));}
float4 Expand(float4 p:SV_Position):SV_Target{
    return src.SampleLevel(linearEdge,.5*p.xy*inv,0);
}
#ifdef FIRE_COMPUTE
// A thread group writes 16x16 pixels. It needs an eight-pixel border.
// 1024 + 512 float4 = 24 KiB. Do not return before either barrier.
groupshared float4 patch[32][32];
groupshared float4 mids[32][16];
[numthreads(16,16,1)]
void Groups(uint3 gid:SV_GroupID,uint3 t:SV_GroupThreadID,uint3 at:SV_DispatchThreadID){
    int2 base=int2(gid.xy)*16-8;
    int x=(int)t.x,y=(int)t.y;
    [unroll]for(int b=0;b<32;b+=16)
    [unroll]for(int a=0;a<32;a+=16)
        patch[y+b][x+a]=pointAt(base+int2(x+a,y+b));
    GroupMemoryBarrierWithGroupSync();
    [unroll]for(int row=0;row<32;row+=16){
        float4 mid=0;
        [unroll]for(int i=-8;i<=8;++i)
            mid+=patch[y+row][x+8+i]*w[abs(i)];
        mids[y+row][x]=mid;
    }
    GroupMemoryBarrierWithGroupSync();
    if(any(at.xy>=uint2(size)))return;
    float4 result=0;
    [unroll]for(int j=-8;j<=8;++j)
        result+=mids[y+8+j][x]*w[abs(j)];
    dst[at.xy]=result;
}

#endif
