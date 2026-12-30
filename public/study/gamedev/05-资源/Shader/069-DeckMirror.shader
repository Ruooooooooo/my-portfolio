Shader "HarborBook/069-DeckMirror"
{
    Properties
    {
        _CameraPair ("065 depths", 2D) = "black" {}
        _Visible ("068 color", 2D) = "black" {}
        _NormalCard ("068 normals", 2D) = "black" {}
        _Mode ("0 Geometry 1 Screen 2 Central probe 3 Box 4 Blend 5 Hit 6 Wet", Range(0,6)) = 1
        _Thickness ("Thickness", Range(.004,.6)) = 0.1
        _Box ("Proxy Z extent", Range(.55,4)) = 1.1
        _Mirror ("Reflection weight", Range(0,1)) = 0.82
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

            TEXTURE2D(_CameraPair); SAMPLER(sampler_CameraPair);
            TEXTURE2D(_Visible); SAMPLER(sampler_Visible);
            TEXTURE2D(_NormalCard); SAMPLER(sampler_NormalCard);
            CBUFFER_START(UnityPerMaterial)
                float _Mode;
                float _Thickness;
                float _Box;
                float _Mirror;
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
                float t=rd.y<-.0001?-ro.y/rd.y:999.;
                rd=sign(rd+1.e-12)*max(abs(rd),1.e-7);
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

            float3 Eye(){return normalize(float3(-3.33,-5.5,7.56));}
            float ZView(float3 p){return 10.+dot(p-float3(0,.5,0),Eye());}
            float2 UView(float3 p)
            {
                float3 X,Y;
                FrameLight(Eye(),X,Y);
                p-=float3(0,.5,0);
                return .5+float2(dot(X,p),dot(Y,p))/6;
            }
            float3 SampleDir(float3 N,int k,int samples,float seed)
            {
                float3 t=abs(N.y)<.9?normalize(cross(N,float3(0,1,0))):float3(1,0,0);
                float3 b=cross(N,t);
                float t2=2.39996323*k+seed;
                float f=(k+.5)/samples;
                return sqrt(1.-f)*N+sqrt(f)*(cos(t2)*t+sin(t2)*b);
            }
            float3 Carry(float3 pos,float3 normal,float mat)
            {
                float3 tN; float tM;
                float v=step(100.,DockScene(pos+normal*.001,SunAxis(),tN,tM));
                return DockColor(pos,normal,mat,.38*v)*1.07;
            }
            float3 Surface(float3 p,float3 n,float id)
            {
                return DockColor(p,n,id,0)/float3(.22,.34,.52)/(.75+.25*n.y);
            }
            float3 ScreenRay(float3 p,float3 d,int steps,float range,float thick,out float conf)
            {
                conf=0;
                [loop]for(int j=1;j<=steps;j++)
                {
                    float3 q=p+d*(range*j/steps);
                    float2 uv=UView(q);
                    if(any(uv<0)||any(uv>=1))break;
                    float z=20*ReadD(SAMPLE_TEXTURE2D_LOD(_CameraPair,sampler_CameraPair,uv,0).rg);
                    float dz=ZView(q)-z;
                    if(dz<0 || dz>thick)continue;
                    float3 face=SAMPLE_TEXTURE2D_LOD(_NormalCard,sampler_NormalCard,uv,0).rgb*2-1;
                    if(dot(d,face)>-.04)continue;
                    conf=1;
                    return SAMPLE_TEXTURE2D_LOD(_Visible,sampler_Visible,uv,0).rgb;
                }
                return 0;
            }
            float3 Around(float3 p,float3 dir)
            {
                float3 n; float id;
                float t=DockScene(p,dir,n,id);
                if(t>100)return lerp(float3(.62,.78,.82),float3(.15,.32,.58),saturate(dir.y));
                return Carry(p+dir*t,n,id);
            }
            float3 BoxDir(float3 p,float3 dir,float3 capture)
            {
                float3 extent=float3(3,2.2,_Box);
                float3 centre=float3(0,2.18,0);
                float3 t=(centre+sign(dir)*extent-p)/dir;
                float farT=min(t.x,min(t.y,t.z));
                if(any(abs(p-centre)>extent))return dir;
                return normalize(p+farT*dir-capture);
            }
            float4 Frag(V i):SV_Target
            {
                float3 n;float id;
                float3 p=DockView(i.uv,0,n,id);
                float3 base=Carry(p,n,id);
                if(id>.1)return float4(base,1);
                float3 d=reflect(Eye(),n);
                int mode=(int)round(_Mode);
                float3 capture=float3(.16,.25,.04);
                float3 probe=Around(capture,BoxDir(p,d,capture));
                float conf;
                float3 scr=ScreenRay(p+n*.012,d,72,5,_Thickness,conf);
                float3 reflection=Around(p+n*.001,d);
                if(mode==1)reflection=scr;
                if(mode==2)reflection=Around(capture,d);
                if(mode==3)reflection=probe;
                if(mode==4)reflection=lerp(probe,scr,conf);
                if(mode==5)return float4(conf.xxx,1);
                if(mode==6)
                {
                    float3 wide=Around(float3(.16,2.4,.04),d);
                    float fres=.036+.964*pow(1.-saturate(dot(n,-Eye())),5);
                    return float4(lerp(base*.72,lerp(wide,scr,conf),saturate(fres*_Mirror*6)),1);
                }
                return float4(lerp(base,reflection,_Mirror),1);
            }
            ENDHLSL
        }
    }
}
