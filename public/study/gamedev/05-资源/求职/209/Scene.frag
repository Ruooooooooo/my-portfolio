#version 300 es
precision highp float;
precision highp int;
in vec3 wPos,wN,albedo,shadePos,cls;
flat in int tag;
out vec4 outC;
uniform highp sampler2DShadow uDepth;
uniform sampler2D uMirror;
uniform vec3 uEye,uRight,uUp,uF;
uniform vec2 uScale,uSize;
uniform int uPass,uDebug;
uniform vec3 uSun,uLight,uHorizon,uTop,uAir,uAmbient;
uniform float uDensity,uEV,uLamp,uShop;
uniform int uReflect,uShadows;
vec3 display(vec3 c){
 c=max(c*exp2(uEV),vec3(0));
 return pow((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),vec3(1./2.2));
}
vec3 sky(vec3 dir){
 float t=pow(clamp(dir.y*1.14,0.,1.),.55);
 float sun=max(0.,dot(dir,uSun));
 vec3 c=mix(uHorizon,uTop,t);
 c+=uLight*(.26*pow(sun,10.)+.46*pow(sun,80.)+.7*smoothstep(.997,.999,sun));
 return c;
}
float shadowPCF(vec3 coords,float n){
 if(uShadows==0||any(lessThan(coords,vec3(0.)))||any(greaterThan(coords,vec3(1.))))return 1.;
 float z=coords.z-.00051-.00156*(1.-n);
 float p=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)p+=texture(uDepth,vec3(coords.xy+vec2(x,y)*.00052,z));
 return p/9.;
}
float sq(float x){return x*x;}
float randomVal(vec2 p){return fract(sin(dot(p,vec2(248.2,178.7)))*42187.57);}
float noise2(vec2 u){
 vec2 a=floor(u),f=fract(u);f=f*f*(3.-2.*f);
 return mix(mix(randomVal(a),randomVal(a+vec2(1,0)),f.x),mix(randomVal(a+vec2(0,1)),randomVal(a+vec2(1)),f.x),f.y);
}
vec3 glow(vec3 at,float w,vec3 n,vec3 base){
 vec3 r=at-wPos;
 float d=dot(r,r);
 return vec3(1.,.4,.113)*w*max(0.,dot(normalize(r+.0001),n))*base*(1.-smoothstep(1.,23.,d))/(.38+d);
}
float intX(float x,float d){
    float k=floor(x);
    return k*d+min(x-k,d);
}
float intXX(float x,float d){
    float k=floor(x),u=x-k,m=min(u,d);
    return d*k*(k-1.)*.5+k*(d-.5*d*d)+k*d*u+m*(u-.5*m);
}
float areaStripe(float x,float d,float a,float b,int mode){
    float r=x-floor(x);
    if(mode==0)return r<d?1.:0.;
    float w=mode==1?a+b:max(a,b);
    if(w<.0001)return r<d?1.:0.;
    if(w>12.)return d;
    if(mode==1||min(a,b)<.004)
        return clamp((intX(r+.5*w,d)-intX(r-.5*w,d))/w,0.,1.);
    float s=(a+b)*.5, t=(a-b)*.5;
    float area=intXX(r+s,d)-intXX(r+t,d)-intXX(r-t,d)+intXX(r-s,d);
    return clamp(area/(a*b),0.,1.);
}
uniform float uLines,uPigment,uDrift;
uniform int uFilter,uLook,uAnchor;
vec3 blueInk(vec3 src,float x,float y,int id,float dist){
 // 输入与输出均为本展示器的显示码。保留屏幕网点实验作为反例。
 float gx=abs(dFdx(x)),gy=abs(dFdy(x)),hx=abs(dFdx(y)),hy=abs(dFdy(y));
 float k=dot(src,vec3(.2126,.7152,.0722));
 float key=clamp(k*1.08+.012,0.,1.);
 vec3 dark=vec3(.042,.086,.183),blue=vec3(.075,.235,.343);
 vec3 jade=vec3(.23,.53,.589),shell=vec3(.97,.824,.606),ivory=vec3(1.,.942,.772);
 vec3 c=mix(dark,blue,smoothstep(.07,.29,key));
 c=mix(c,jade,smoothstep(.30,.53,key));
 c=mix(c,shell,smoothstep(.54,.85,key));
 c=mix(c,ivory,smoothstep(.80,.98,key));
 float lacquer=smoothstep(.065,.38,src.r-src.b)*smoothstep(.12,.33,key);
 vec3 rust=mix(vec3(.383,.139,.201),vec3(.824,.35,.212),smoothstep(.25,.7,key));
 c=mix(c,rust,.73*lacquer);
 float density=.065+.38*(1.-smoothstep(.12,.83,key));
 float m=areaStripe(x,density,gx,gy,uFilter);
 float n=areaStripe(y,.19,hx,hy,uFilter);
 float cuts=m+n*(1.-m)*(.65-.65*smoothstep(.17,.46,key));
 if(uLook==2)return vec3(m);
 if(uLook==3)return vec3(clamp(gx,0.,1.),clamp(gy,0.,1.),min(gx,gy)<.004?1.:0.);
 if(uLook==4)return vec3(abs(m-areaStripe(x,density,gx,gy,1))*3.);
 if(uLook==5)return id==1?vec3(1.,.58,.08):vec3(.03);
 float farfade=1.-.56*smoothstep(20.,54.,dist);
 vec3 groove=mix(dark*.6,c*.52+.025,.7);
 c=mix(c,groove,cuts*uPigment*farfade);
 if(id==3)c=mix(c,c*vec3(.7,1.,1.09),.68);
 if(id==1||id==2||id==4)c=mix(vec3(.98,.31,.09),vec3(1.,.963,.62),smoothstep(.43,.84,k));
 return clamp(c,0.,1.);
}
void main(){
 if(uPass==1&&wPos.y<-.74)discard;
 vec3 view=normalize(uEye-wPos),n=normalize(wN);
 if(tag==3)n=vec3(0.,1.,0.);
 if(dot(n,view)<-.001)n=-n;
 vec3 base=albedo;
 if(uDebug==1){outC=vec4(pow(base,vec3(1./2.2)),1);return;}
 if(uDebug==2){outC=vec4(cls*(.88+.12*n.y),1.);return;}
 if(uDebug==4){outC=tag==1?vec4(1,1,1,1):vec4(0,0,0,1);return;}
 float ndl=max(0.,dot(n,uSun)),vis=shadowPCF(shadePos,ndl);
 if(uDebug==3){outC=vec4(vec3(.12+.88*vis*ndl),1.);return;}
 float dist=length(uEye-wPos);
 float grain=noise2((wPos.xz+vec2(wPos.y*.13,wPos.y*.69))*vec2(1.3,5.));
 float mottle=noise2(wPos.xz*.68+vec2(wPos.y*.24,wPos.y*.51));
 base*=.92+.13*grain+.086*mottle;
 float ao=.76+.24*smoothstep(-.1,1.,wPos.y);
 if(n.y>.8&&wPos.y>=-.03&&wPos.y<.12){
  float wall;
  if(wPos.z<6.)wall=min(abs(abs(wPos.x)-1.79),abs(wPos.z-6.));
  else wall=min(abs(abs(wPos.x)-5.92),abs(wPos.z-6.));
  ao*=.55+.45*smoothstep(.05,1.55,wall);
 }
 vec3 amb=uAmbient*mix(vec3(.44,.29,.22),vec3(1.06,1.16,1.24),.5+.5*n.y);
 float diffuse=mix(ndl,smoothstep(.01,.24,ndl)*(.5+.5*ndl),.32);
 vec3 lit=base*(amb*ao+uLight*diffuse*vis);
 float spec=pow(max(0.,dot(n,normalize(view+uSun))),26.);
 lit+=.017*spec*uLight*vis;
 lit+=glow(vec3(4.,7.01,23.37),uLamp*4.,n,base);
 lit+=glow(vec3(-5.26,2.51,8.),uShop*2.1,n,base);
 lit+=glow(vec3(-5.26,2.49,12.8),uShop*2.1,n,base);
 if(tag==1)lit+=vec3(1.,.415,.066)*uLamp*2.72;
 if(tag==2)lit+=vec3(1.,.323,.071)*uLamp*.91;
 if(tag==4)lit+=vec3(1.,.253,.024)*uShop*2.12;
 float fog=1.-exp(-uDensity*dist);
 vec3 finalColor=display(mix(lit,uAir,fog));
 if(tag==3){
  vec2 st=wPos.xz;float r0=noise2(st*vec2(1.8,9.)),r1=noise2(st*vec2(3.,18.));
  vec3 worldRay=reflect(-view,normalize(vec3((r0-.5)*.1,1.,(r1-.5)*.11)));
  vec2 uv=gl_FragCoord.xy/uSize;uv.y=1.-uv.y;uv+=vec2(r1-.5,r0-.5)*vec2(.014,.044);
  vec3 reflectColor=display(sky(worldRay));
  if(uReflect==1)reflectColor=texture(uMirror,uv).rgb;
  float rim=.126+.74*pow(1.-max(0.,view.y),3.);
  vec3 pool=display(mix(base*(uAmbient+uLight*.29*vis),uAir,fog));
  finalColor=mix(pool,reflectColor,rim)+.07*smoothstep(.73,.9,r0)*r1;
 }
 if(uDebug==5)finalColor=vec3(dot(finalColor,vec3(.2126,.7152,.0722)));
 if(uLook!=0&&uPass==2){
  vec3 p=wPos;
  float x=dot(p,vec3(.853,.349,.563))*uLines+uDrift;
  float y=dot(p,vec3(-.52,.825,.76))*uLines*.88;
  if(tag==3){x=dot(p,vec3(.09,0.,1.))*uLines*.54+uDrift;y=.8*x;}
  if(uAnchor==1){x=dot(gl_FragCoord.xy,vec2(.835,.48))*.017*uLines+uDrift;y=dot(gl_FragCoord.xy,vec2(-.6,.73))*.016*uLines;}
  finalColor=blueInk(finalColor,x,y,tag,dist);
 }
 outC=vec4(finalColor,1.);
}
