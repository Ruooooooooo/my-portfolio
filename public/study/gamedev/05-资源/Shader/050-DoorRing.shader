Shader "HarborBook/050-DoorRing"
{
    Properties
    {
        _Age ("Weathering", Range(0,1)) = 0.78
        _Touch ("Use", Range(0,1)) = 1
        _View ("Output", Range(0,10)) = 0
        _Azimuth ("Light angle", Range(0,6.28)) = 2.3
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
                float _Age;
                float _Touch;
                float _View;
                float _Azimuth;
            CBUFFER_END

            struct V { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(float3 p : POSITION, float2 uv : TEXCOORD0)
            {
                V o;
                o.pos = TransformObjectToHClip(p);
                o.uv = uv;
                return o;
            }

            float Hash21(float2 p)
            {
                float3 q=frac(p.xyx*float3(.1031,.1030,.0973));
                q+=dot(q,q.yzx+33.33);
                return frac((q.x+q.y)*q.z);
            }
            float Noise2(float2 p)
            {
                float2 i=floor(p),f=frac(p); f=f*f*(3-2*f);
                return lerp(lerp(Hash21(i),Hash21(i+float2(1,0)),f.x),
                            lerp(Hash21(i+float2(0,1)),Hash21(i+1),f.x),f.y);
            }
            float Patina(float2 p)
            {
                return Noise2(p)*.48+Noise2(p*2.27)*.26+Noise2(p*5.51)*.16+Noise2(p*13.21)*.10;
            }
            float RdBox(float2 p,float2 b,float rad)
            {
                float2 q=abs(p)-b+rad;
                return length(max(q,0))+min(max(q.x,q.y),0)-rad;
            }
            float BrassPlate(float2 p)
            {
                p.y-=.13;
                return max(RdBox(p,float2(.526,.61),.07),(abs(p.x)+abs(p.y)-.926)*.707);
            }
            float Bracket(float2 p)
            {
                float2 t=p-float2(0,.35);
                return RdBox(t,float2(.142,.21),.039);
            }
            float Ring(float2 p)
            {
                return abs(length(p-float2(0,-.169))-.508)-.093;
            }
            float Stud(float2 p)
            {
                float2 q=abs(p-float2(0,.13))-float2(.39,.427);
                return length(q)-.041;
            }
            float ShapeHeight(float2 p)
            {
                float d=BrassPlate(p);
                float rim=abs(d+.073)-.012;
                float groove=abs(d+.117)-.0085;
                float disk=length(p-float2(0,.35));
                float rosette=abs(disk-.238)-.018;
                float plate=.055*smoothstep(0,.045,-d)
                    +.018*saturate(-rim/.01)-.011*saturate(-groove/.01)
                    +.015*saturate(-rosette/.017);
                float studs=Stud(p);
                float bolts=.094+.035*sqrt(saturate(1-pow(saturate(1+studs/.041),2)));
                float ring=Ring(p);
                float h=.158+sqrt(max(0,.093*.093-pow(max(ring+.093,0),2)));
                float tab=Bracket(p);
                float cover=.234+.068*smoothstep(0,.04,-tab)-.019*pow(p.x/.15,2);
                cover+=.011*saturate(1-abs(abs(p.y-.35)-.137)/.009);
                return max(max(plate,bolts*step(studs,0)),
                           max(h*step(ring,0),cover*step(tab,0)));
            }
            half4 Frag(V i):SV_Target
            {
                float2 p=2*i.uv-1;
                float grain=Patina(p*float2(40,3));
                float noise=Patina(p*13.5);
                float speck=Hash21(floor(p*490));
                float plate=BrassPlate(p),stud=Stud(p),ring=Ring(p),tab=Bracket(p);
                float metalMask=step(min(plate,min(ring,tab)),0);
                float contact=(1-smoothstep(.17,.42,abs(p.x)))*smoothstep(.31,.59,-p.y)
                             *step(ring,0)*_Touch;
                float edge=exp(-abs(plate+.012)*94)+exp(-abs(plate+.075)*95)
                    +step(stud,0)+exp(-abs(tab+.018)*80);
                float cavity=exp(-abs(plate+.117)*86)+exp(-abs(stud)*65)
                    +exp(-abs(tab)*22)+exp(-abs(ring)*22)*step(0,ring);
                if (ring<0)
                {
                    edge=.23*exp(-abs(ring+.009)*83);
                    cavity=.26*exp(-abs(tab)*19);
                }
                if (tab<0)
                {
                    edge=exp(-abs(tab+.018)*80);
                    cavity=.45*exp(-abs(abs(p.y-.35)-.12)*75);
                }
                float drip=smoothstep(.5,.8,grain)*smoothstep(.0,.6,-p.y+.24);
                float stain=_Age*(.6+.65*noise);
                float weather=stain+.32*cavity+.25*drip+.15*speck-.39*edge-.98*contact;
                float oxide=smoothstep(.78,1.07,weather)*metalMask;
                float bright=saturate(.035+.86*contact+.48*edge+.14*noise);
                float3 bronze=lerp(float3(.27,.086,.026),float3(.91,.53,.188),bright);
                float3 green=lerp(float3(.013,.087,.077),float3(.09,.34,.253),noise);
                float3 wood=lerp(float3(.013,.021,.034),float3(.111,.034,.016),grain);
                wood*=.58+.42*smoothstep(.008,.026,abs(frac(p.x*1.41+.27)-.5));
                float3 base=lerp(wood,lerp(bronze,green,oxide),metalMask);
                base*=.92+.16*speck;
                float rough=lerp(.81,lerp(.54-.34*bright,.78,oxide),metalMask);
                float metallic=(1-oxide)*metalMask;
                float e=.0025;
                float h=ShapeHeight(p);
                float2 slope=float2(ShapeHeight(p+float2(e,0))-ShapeHeight(p-float2(e,0)),
                                    ShapeHeight(p+float2(0,e))-ShapeHeight(p-float2(0,e)))/(2*e);
                slope+=float2(speck-.5,Hash21(floor(p*490)+float2(5,179))-.5)*(.11+oxide*.26);
                float3 n=normalize(float3(-slope,1));
                float2 l=float2(cos(_Azimuth),sin(_Azimuth));
                float3 L=normalize(float3(l,.655));
                float3 H=normalize(float3(0,0,1)+L);
                float f=saturate(dot(n,L));
                float blinn=pow(saturate(dot(n,H)),lerp(135.0,10.0,rough));
                float shadow=1;
                [unroll] for(int j=1;j<=6;j++)
                {
                    float dist=j*.028;
                    shadow=min(shadow,1-.76*smoothstep(h+dist*.58,h+dist*.58+.03,ShapeHeight(p+l*dist)));
                }
                float ao=1-.58*saturate(cavity)*step(h,.14);
                float3 reflectDir=reflect(float3(0,0,-1),n);
                float env=.28+.65*smoothstep(-.4,.75,reflectDir.y);
                float stripe=smoothstep(.75,.97,cos(8*reflectDir.x+3*reflectDir.y-.55));
                float3 diffuse=base*(.23+.88*f*shadow)*ao;
                float3 spec=lerp(float3(.04,.04,.04),base,metallic)*
                            ((.26+env*.57+stripe*.81*(1-rough))*ao+blinn*3.0*shadow);
                float3 finalCol=lerp(diffuse,spec*(.22+.78*shadow),metallic)
                               +(1-metallic)*.048*blinn*shadow;
                if (_View>9.5) return half4(lerp(wood,lerp(float3(.27,.086,.026),float3(.91,.53,.188),saturate(.035+.48*edge+.14*noise)),metalMask)*(.92+.16*speck),1);
                if (_View>8.5) return half4((1-smoothstep(.17,.42,abs(p.x)))*smoothstep(.31,.59,-p.y)*step(ring,0),smoothstep(.78,1.07,weather+.98*contact)*metalMask,metalMask,saturate(edge)*metalMask);
                if (_View>7.5) return half4(metallic,ao,0,1-rough);
                if (_View>6.5) return half4(h.xxx/.32,1);
                if (_View>5.5) return half4(ao.xxx,1);
                if (_View>4.5) return half4(n*.5+.5,1);
                if (_View>3.5) return half4(metallic.xxx,1);
                if (_View>2.5) return half4(rough.xxx,1);
                if (_View>1.5) return half4(base,1);
                if (_View>.5) return half4(contact,oxide,saturate(edge)*metalMask,1);
                return half4(finalCol,1);
            }
            ENDHLSL
        }
    }
}
