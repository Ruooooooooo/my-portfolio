Shader "HarborBook/104-TideSeal"
{
    Properties
    {
        _Kind ("0 Cut 1 Wood 2 Register 3 Mineral 4 Contour 5 Paper data 6 Blue data 7 Ochre data 8 Ink data", Range(0,8)) = 2
        _Bridge ("Connect moon", Range(0,1)) = 1
        _Delta ("Shift px", Range(-9,9)) = 1.8
        _Knife ("Gouges", Range(0,1)) = 0.71
        _Grain ("Pigment", Range(0,1)) = 0.8
        _Petals ("Petals", Range(5,24)) = 12
        _Tint ("Patina", Range(0,1)) = 0.26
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

            CBUFFER_START(UnityPerMaterial)
                float _Kind;
                float _Bridge;
                float _Delta;
                float _Knife;
                float _Grain;
                float _Petals;
                float _Tint;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float HashBay(float2 p)
            {
                float3 h=frac(float3(p.xyx)*float3(.1031,.11369,.13787));
                h+=dot(h,h.yzx+19.19);
                return frac((h.x+h.y)*h.z);
            }
            float NoiseBay(float2 p)
            {
                float2 g=floor(p),t=frac(p);t=t*t*(3-2*t);
                return lerp(lerp(HashBay(g),HashBay(g+float2(1,0)),t.x),lerp(HashBay(g+float2(0,1)),HashBay(g+1),t.x),t.y);
            }
            float FbmBay(float2 p)
            {
                return .56*NoiseBay(p)+.28*NoiseBay(2.08*p+3.9)+.16*NoiseBay(4.32*p-8.7);
            }
            float Sheet(float2 uv)
            {
                float tooth=NoiseBay(uv*float2(532.,672.));
                float1 thread=NoiseBay(uv*float2(109.,473.)+uv.yx*167.);
                float grit=HashBay(floor(uv*1214.));
                float lay=FbmBay(uv*97.);
                return .26*thread+.31*tooth+.21*grit+.22*lay;
            }
            float2 Drift(float2 uv)
            {
                float2 big=float2(FbmBay(uv*29.),FbmBay(uv*29.+17.));
                float2 small=float2(NoiseBay(uv*278.+.13),NoiseBay(uv*278.+3.7));
                float2 mid=float2(NoiseBay(uv*109.-6.72),NoiseBay(uv*151.+25.));
                return (big-.5)*5.36+(mid-.5)*2.8+(small-.5)*1.72;
            }
            float2 Spin(float2 p,float a){float s=sin(a),c=cos(a);return float2(p.x*c-p.y*s,p.x*s+p.y*c);}
            float Band(float x,float w){return 1.-smoothstep(w-.00116,w+.00116,abs(x));}
            float InShape(float d){return 1.-smoothstep(-.0011,.0011,d);}
            float Stick(float2 p,float2 a,float2 b,float w)
            {
                float2 e=b-a;float k=saturate(dot(p-a,e)/dot(e,e));
                return InShape(length(p-a-k*e)-w);
            }
            float Fin(float2 p,float2 origin,float lengthX,float lengthY,float a,float bow)
            {
                p=Spin(p-origin,a);
                float t=p.x/lengthX;
                float y=p.y-bow*sin(3.14159*saturate(t));
                return InShape(max(max(-t,t-1.)*lengthX,abs(y)-lengthY*pow(max(0.,sin(3.14159*saturate(t))),.74)));
            }
            float4 Koi(float2 pos)
            {
                float2 p=Spin(pos+float2(.027,-.027),-.498);
                float t=(p.x+.231)/.493;
                p.y-=.074*sin(3.14159*saturate(t))-.071;
                float w=.104*sqrt(max(0.,1.-pow(abs((p.x-.016)/.246),2.)))*(.91+.32*sin(3.14159*saturate(t-.168)));
                float hull=InShape(max(abs(p.x-.016)-.246,abs(p.y)-w));
                float tail1=Fin(p,float2(-.177,.003),.192,.056,-2.68,-.026);
                float tail2=Fin(p,float2(-.177,-.007),.198,.052,2.61,.015);
                float crest=Fin(p,float2(.095,.103),.195,.035,-3.039,-.043);
                float wing=Fin(p,float2(.074,-.079),.145,.029,2.35,.036);
                float fish=max(hull,max(max(crest,wing),max(tail1,tail2)));
                float eye=length(p-float2(.196,.012));
                float white=Band(eye-.018,.0062);
                float pupil=InShape(eye-.0115);
                float gill=Band(length(p-float2(.259,.011))-.121,.005)*hull;
                float2 tile=p*float2(24.,21.);
                tile.y+=floor(tile.x)*.5;
                float2 cell=frac(tile)-.5;
                float scales=Band(length(cell-float2(.276,0))-.493,.068)*step(cell.x,.17)*step(p.x,.115)*step(-.147,p.x)*hull;
                float rim=Band(abs(p.y)-w,.0047)*step(abs(p.x-.016),.246);
                float sinEdge=Band(sin(263.*(p.y-.113*p.x)),.22);
                float stripes=sinEdge*(1.-hull)*max(crest,wing);
                stripes+=Band(sin(22.*atan2(p.y,.204+p.x)),.234)*max(tail1,tail2)*(1-hull);
                float details=max(max(white,gill),max(scales,stripes));
                return float4(fish,details,max(pupil,rim),hull);
            }
            float4 Marks(float2 p)
            {
                float r=length(p);
                float4 fish=Koi(p);
                float2 x=p-float2(-.254,.16);
                float moon=InShape(length(x)-.071);
                float bridge=Stick(p,float2(-.306,.193),float2(-.364,.229),.0092);
                float plate=InShape(r-.424);
                float frame=Band(r-.431,.0145);
                float ring=Band(r-.473,.0027);
                float wave=0,water=0,vein=0;
                [unroll]for(int j=0;j<5;j++)
                {
                    float yy=-.083-.064*j+.041*sin(p.x*12.5+j*.38)+.022*sin(p.x*21.-j*1.5);
                    float d=p.y-yy;
                    wave=max(wave,Band(d,.0138)*plate);
                    water=max(water,InShape(d)*plate);
                    vein=max(vein,Band(d+.018,.0021)*plate);
                }
                float2 pet=float2(atan2(p.y,p.x)*.159154943*round(_Petals),r);
                float2 v=float2((frac(pet.x)-.5)*2.,(r-.403)*33.);
                float deco=InShape(length(float2(v.x*2.3,v.y))-.78);
                float cut=InShape(length(float2(v.x*2.72,v.y))-.45);
                float petal=deco*(1.-cut);
                float tip=Band(sin(pet.x*3.141593*6.),.24)*Band(r-.458,.0045);
                float4 xfish=fish;
                float perforate=fish.g*fish.a;
    float2 head=Spin(p+float2(.027,-.027),-.498);
    head.y-=.074*sin(3.14159*saturate((head.x+.231)/.493))-.071;
    if(head.x>.126 && abs(head.y-.012)<.008)perforate=0.;
    if(head.x<.118 && abs(head.y)>.068)perforate=0.;
    float cutFish=fish.r*(1.-perforate*.76);
                float link=Stick(p,float2(.052,-.071),float2(.097,-.145),.0118);
                float naked=InShape(length(p-float2(-.254,.16))-.071);
                float red=max(cutFish,max(wave,max(frame,petal)));
                red=max(red,max(naked,bridge*_Bridge));
                float blue=max(plate*(.39+.61*water)*(1.-fish.r)*(1.-moon),wave*(1.-fish.r));
                float gold=max(fish.r,moon);
                float ink=max(max(fish.b,fish.g),max(frame,max(petal,vein*(1.-fish.r))));
                ink=max(ink,max(ring,tip));
                return float4(blue,gold,ink,red);
            }
            float4 Frag(V i):SV_Target
            {
                float2 p=i.uv-.5;
                int m=(int)round(_Kind);
                float4 layer=Marks(p);
                if(m>=5)
                {
                    float v=m==5?layer.w:(m==6?layer.x:(m==7?layer.y:layer.z));
                    return float4(step(.5,v).xxx,1.);
                }
                float tooth=Sheet(i.uv);
                float3 paper=float3(.993,.863,.659)*(.921+.148*tooth);
                float3 navy=float3(.009,.041,.061),red=float3(.685,.043,.018);
                float3 c=lerp(paper,red,layer.a);
                float4 f=Koi(p);
                float a=atan2(p.y,p.x);
                float chop=NoiseBay(float2(38.*p.x,398.*p.y+.45*sin(54.*p.x)));
                float curl=NoiseBay(float2(12.*a,377.*length(p)));
                float gouge=smoothstep(.628,.846,lerp(chop,curl,smoothstep(-.11,.13,p.y))+.08*(tooth-.5));
                if(m==1)
                {
                    float closed=max(layer.b,max(layer.g*(1.-f.g),layer.r));
                    float mask=max(layer.b*(1.-f.x),max(f.x*(1.-f.y),closed*(1.-f.x)*(1.-step(.29,layer.r)*.23)));
                    c=lerp(paper,navy,mask*(1.-gouge*_Knife));
                }
                if(m==2)
                {
                    float4 ochre=Marks(p-float2(_Delta,-.55*_Delta)/768.);
                    float3 ground=lerp(paper,float3(.044,.264,.333),layer.r);
                    c=lerp(ground,lerp(float3(.958,.39,.056),red,f.a),ochre.g);
                    c=lerp(c,paper,_Knife*gouge*.68*max(ochre.g,layer.r));
                    c=lerp(c,navy,layer.b);
                }
                if(m==3)
                {
                    float v=.5+.5*sin(17.*p.y+4.*p.x);
                    float tex=FbmBay(i.uv*63.);
                    float3 azure=lerp(float3(.009,.045,.174),float3(.02,.477,.354),v*.58+.42*tex);
                    float3 cinnabar=lerp(float3(.528,.026,.016),float3(.993,.327,.052),saturate(.65+1.8*p.y));
                    float3 bronze=lerp(float3(.612,.252,.032),float3(1.04,.797,.273),tooth);
                    c=lerp(paper,azure,layer.r);
                    c=lerp(c,lerp(bronze,cinnabar,f.x),layer.g);
                    c=lerp(c,bronze,layer.b);
                    c*=1.+_Grain*max(max(layer.r,layer.g),layer.b)*((tooth-.5)*1.66+(tex-.5)*.66);
                }
                if(m==4)
                {
                    float edge=max(layer.b,.81*max(Band(length(p-float2(-.254,.16))-.071,.0023),Band(length(p)-.424,.0021)));
                    c=lerp(paper,paper*float3(.831,.937,.777),layer.r);
                    c=lerp(c,float3(1.,.591,.21),layer.g*.716);
                    c=lerp(c,float3(.196,.043,.019),edge);
                }
                c=lerp(c,c*float3(.92,.88,.74),_Tint);
                return float4(c,1.);
            }
            ENDHLSL
        }
    }
}
