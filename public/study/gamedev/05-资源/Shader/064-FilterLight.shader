Shader "HarborBook/064-FilterLight"
{
    Properties
    {
        _LightMap ("Packed 063 map", 2D) = "white" {}
        _Size ("Map resolution", Float) = 512
        _Mode ("0 hard 1 PCF 2 soft 3 VSM 4 two warps 5 wrong", Range(0,5)) = 1
        _Width ("Radius in texels", Range(1,32)) = 6
        _Bias ("Light bias meters", Range(0,.35)) = 0.022
        _Slope ("Sun tan half angle", Range(.005,.5)) = 0.11
        _Cut ("Bleed cut", Range(0,.9)) = 0
        _Correct ("Plane correction", Range(0,1)) = 1
        _Mask ("Debug", Range(0,1)) = 0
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

            TEXTURE2D(_LightMap); SAMPLER(sampler_LightMap);
            CBUFFER_START(UnityPerMaterial)
                float _Size;
                float _Mode;
                float _Width;
                float _Bias;
                float _Slope;
                float _Cut;
                float _Correct;
                float _Mask;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float3 SunAxis()
            {
                return normalize(float3(-1.09,1,-.56));
            }
            void FrameLight(float3 Z,out float3 X,out float3 Y)
            {
                X=normalize(cross(float3(0,1,0),Z));
                Y=cross(Z,X);
            }
            float3 UvZ(float3 p)
            {
                float3 Z=-SunAxis(),X,Y;
                FrameLight(Z,X,Y);
                return float3(dot(X,p)/8+.5,dot(Y,p)/8+.5,(6+dot(p,Z))/12);
            }
            void Crate(float3 ro,float3 rd,float3 ctr,float3 halfSize,float material,
                       inout float dist,inout float3 n,inout float id)
            {
                float3 lo=(ctr-halfSize-ro)/rd;
                float3 hi=(ctr+halfSize-ro)/rd;
                float3 a=min(lo,hi),b=max(lo,hi);
                float t=max(a.x,max(a.y,a.z));
                if(t>0 && t<dist && t<min(b.x,min(b.y,b.z)))
                {
                    dist=t;
                    id=material;
                    float3 u=abs((ro+rd*t-ctr)/halfSize);
                    n=u.y>max(u.x,u.z)?float3(0,-sign(rd.y),0):
                      (u.x>u.z?float3(-sign(rd.x),0,0):float3(0,0,-sign(rd.z)));
                }
            }
            float DockScene(float3 ro,float3 rd,out float3 n,out float id)
            {
                float t=-ro.y/rd.y;
                n=float3(0,1,0);
                id=0;
                Crate(ro,rd,float3(-1.76,.535,-.83),float3(.535,.535,.535),1,t,n,id);
                Crate(ro,rd,float3(-.76,.419,-.84),float3(.42,.419,.43),2,t,n,id);
                Crate(ro,rd,float3(-1.55,1.43,-.77),float3(.351,.36,.33),2,t,n,id);
                Crate(ro,rd,float3(.54,.26,-1.44),float3(.31,.26,.26),1,t,n,id);
                [unroll]for(int j=0;j<3;j++)
                {
                    Crate(ro,rd,float3(-1.66+j*1.53,.91,.81),float3(.094,.91,.095),3,t,n,id);
                    Crate(ro,rd,float3(-1.66+j*1.53,1.8,.81),float3(.134,.08,.134),2,t,n,id);
                }
                Crate(ro,rd,float3(-.13,1.42,.81),float3(1.85,.066,.083),3,t,n,id);
                Crate(ro,rd,float3(-.13,.71,.81),float3(1.85,.043,.065),3,t,n,id);
                [unroll]for(int k=0;k<4;k++)
                {
                    Crate(ro,rd,float3(1.23,.57,.45-k*.5),float3(.055,.57,.059),4,t,n,id);
                }
                Crate(ro,rd,float3(1.23,1.14,-.30),float3(.08,.05,.86),4,t,n,id);
                return t;
            }
            float3 DockColor(float3 p,float3 n,float id,float lit)
            {
                float3 c=float3(.56,.392,.247);
                if(id<.5)
                {
                    float freq=sin(141*p.z+.72*sin(6.7*p.x)+.92*sin(p.z*42));
                    float seam=smoothstep(.002,.013,abs(frac(p.z*2.3+.11)-.5));
                    c*=(.84+.035*freq+.09*sin(floor(p.z*2.3-.39)*25.7))*lerp(.29,1.,seam);
                }
                if(id>.5 && id<2.5)
                {
                    c=id<1.5?float3(.71,.21,.055):float3(.088,.37,.375);
                    float band=abs(frac(p.x*1.87+.17)-.5);
                    if(abs(n.x)>.5)band=abs(frac(p.z*2.02)-.5);
                    c=lerp(c,float3(.082,.054,.035),1-smoothstep(.024,.045,band));
                }
                if(id>2.5)c=id>3.5?float3(.24,.066,.031):float3(.127,.052,.03);
                float nl=saturate(dot(n,SunAxis()));
                float3 color=c*(float3(.22,.34,.52)*(.75+.25*n.y)+lit*nl*float3(2.18,1.48,.86));
                return color;
            }
            float3 DockView(float2 uv,float shift,out float3 N,out float id)
            {
                float3 D=normalize(float3(-3.33,-5.5,7.56)),X,Y;
                FrameLight(D,X,Y);
                float3 O=float3(shift,.5,0)-D*10+X*((uv.x-.5)*6)+Y*((uv.y-.5)*6);
                float t=DockScene(O,D,N,id);
                return O+t*D;
            }
            float2 PackD(float d)
            {
                float v=saturate(d)*255;
                return float2(floor(v)/255,frac(v));
            }
            float ReadD(float2 ab){return ab.x+ab.y/255;}

            float2 ReadMom(float2 uv)
            {
                if(min(min(uv.x,uv.y),min(1-uv.x,1-uv.y))<0) return 1;
                float2 tap=(clamp(floor(uv*_Size),0,_Size-1)+.5)/_Size;
                float4 raw=SAMPLE_TEXTURE2D_LOD(_LightMap,sampler_LightMap,tap,0);
                return float2(ReadD(raw.rg),ReadD(raw.ba));
            }
            float Cheb(float m1,float m2,float q,float eps)
            {
                float d=max(q-m1,0);
                float v=max(m2-m1*m1,eps);
                return v/(v+d*d);
            }
            float2 Warped(float t)
            {
                return float2(exp(10*(t-.5)),-exp(-10*(t-.5)));
            }
            float2 PlaneGrad(float3 N)
            {
                float3 D=-SunAxis(),X,Y;
                FrameLight(D,X,Y);
                float k=dot(N,D);
                if (abs(k)<.08) return 0;
                return -(8./12.)*float2(dot(N,X),dot(N,Y))/k;
            }
            float Filter(float3 q,float3 N)
            {
                float t=q.z-_Bias/12;
                float2 grad=PlaneGrad(N)*_Correct;
                float forcedLight=0;
                float radius=_Width;
                if(_Mode>1.5 && _Mode<2.5)
                {
                    float sum=0,total=0;
                    [loop]for(int x=-3;x<=3;x++)
                    [loop]for(int y=-3;y<=3;y++)
                    {
                        float2 ofs=float2(x,y)/3*_Width/_Size;
                        float b=ReadMom(q.xy+ofs).x-dot(grad,ofs);
                        if(b<t){sum+=b;total+=1;}
                    }
                    forcedLight=total<.5?1:0;
                    float gap=max(0,q.z-sum/max(total,1))*12;
                    radius=clamp(gap*_Slope*_Size/8.,.65,_Width);
                }
                float lit=0;
                float2 raw=0,e1=0,e2=0;
                [loop]for(int i=-3;i<=3;i++)
                [loop]for(int j=-3;j<=3;j++)
                {
                    float2 off=float2(i,j)/3*radius/_Size;
                    float2 ab=ReadMom(q.xy+off);
                    float dz=dot(grad,off);
                    float depth=ab.x-dz;
                    lit+=step(t,depth);
                    raw+=float2(depth,ab.y-2*dz*ab.x+dz*dz);
                    float2 e=Warped(depth);
                    e1+=e;
                    e2+=e*e;
                }
                lit/=49;
                raw/=49;
                e1/=49;
                e2/=49;
                if (_Mode>4.5) lit=step(t,raw.x);
                else if (_Mode>3.5)
                {
                    float2 w=Warped(t);
                    lit=min(Cheb(e1.x,e2.x,w.x,1e-8),Cheb(e1.y,e2.y,w.y,1e-8));
                }
                else if(_Mode>2.5 && _Mode<4.5)lit=Cheb(raw.x,raw.y,t,1e-5);
                if(_Mode>2.5 && _Mode<4.5)lit=saturate((lit-_Cut)/max(.01,1-_Cut));
                return max(lit,forcedLight);
            }
            half4 Frag(V i):SV_Target
            {
                float3 N;float id;
                float3 p=DockView(i.uv,0,N,id);
                float3 q=UvZ(p);
                float k=0;
                if (_Mode<.5) k=step(q.z-_Bias/12,ReadMom(q.xy).x);
                else k=Filter(q,N);
                if (_Mask>.5) return half4(k.xxx,1);
                float3 col=DockColor(p,N,id,k);
                return half4(col/(1+col),1);
            }
            ENDHLSL
        }
    }
}
