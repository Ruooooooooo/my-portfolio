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
uniform mat3 uSunView;
uniform vec3 uOil;
uniform int uShaft;
uniform float uBounce;
float shadowPCF(vec3 coords,float n){
 if(uShadows==0||any(lessThan(coords,vec3(0.)))||any(greaterThan(coords,vec3(1.))))return 1.;
 float z=coords.z-.00015-.00047*(1.-n),p=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)p+=texture(uDepth,vec3(coords.xy+vec2(x,y)/1536.,z));
 return p/9.;
}
float randomVal(vec2 p){return fract(sin(dot(p,vec2(248.2,178.7)))*42187.57);}
float noise2(vec2 u){
 vec2 a=floor(u),f=fract(u);f=f*f*(3.-2.*f);
 return mix(mix(randomVal(a),randomVal(a+vec2(1,0)),f.x),mix(randomVal(a+vec2(0,1)),randomVal(a+vec2(1)),f.x),f.y);
}
vec3 localLight(vec3 p,vec3 n,vec3 v,vec3 base,vec3 color,float spec){
 vec3 r=p-wPos;float d=dot(r,r);vec3 l=normalize(r+.0001);
 vec3 h=normalize(l+v+.0001);
 float facing=max(0.,dot(n,l));
 return (base+vec3(spec*pow(max(0.,dot(n,h)),29.)))*facing*color*(1.-smoothstep(6.,24.,d))/(.21+d);
}
vec3 dust(vec3 eye,vec3 dir,float dist){
 if(uShaft==0||uShadows==0||uDensity<.0001)return vec3(0.);
 float stepSize=dist/float(uShaft);
 float r=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 float sum=0.;
 vec3 o=uSunView*(eye-vec3(0.,2.5,3.6))/vec3(9.,9.,16.);
 vec3 d=uSunView*dir/vec3(9.,9.,16.);
 for(int i=0;i<32;i++){
  if(i==uShaft)break;
  float t=(float(i)+r)*stepSize;
  vec3 coord=.5+.5*(o+d*t);
  float vis=texture(uDepth,coord);
  sum+=vis*exp(-uDensity*t);
 }
 float phase=.38+.61*pow(max(0.,dot(dir,uSun)),5.);
 return uLight*sum*stepSize*uDensity*phase;
}
void main(){
 vec3 v=normalize(uEye-wPos),n=normalize(wN);
 if(dot(n,v)<-.0001)n=-n;
 vec3 base=albedo;
 if(uDebug==4){outC=vec4(tag==5?vec3(1.,0.,0.):tag==6?vec3(0.,1.,0.):(tag==2||tag==4)?vec3(0.,0.,1.):vec3(0.),1.);return;}
 if(uDebug==1){outC=vec4(pow(base,vec3(1./2.2)),1.);return;}
 float nd=max(0.,dot(n,uSun)),vis=shadowPCF(shadePos,nd);
 float spec=(tag==6||tag==5)?.25:.042;
 vec2 bg=vec2(wPos.x+wPos.y*.46,wPos.z+wPos.y*.19);
 float mott=noise2(bg*3.)*.08+noise2(bg*vec2(33.,4.))*.12;
 base*=.867+mott;
 float occlusion=mix(.53,1.,smoothstep(0.,.54,wPos.y))*(.52+.48*smoothstep(0.,1.38,8.57-wPos.z));
 if(n.y>.86&&wPos.y<.05){
  float a=length((bg-vec2(1.05,6.34))*vec2(.6,1.6));
  occlusion*=.42+.58*smoothstep(0.,1.05,a);
  occlusion*=.58+.42*smoothstep(.31,1.24,length(bg-vec2(-1.83,4.5)));
 }
 vec3 h=normalize(v+uSun+.0001);
 vec3 skyLit=uAmbient*base*(.68+.32*n.y)*occlusion;
 vec3 reflected=uBounce*base*vec3(.29,.14,.064)*(1.-n.y)*smoothstep(.18,1.,1.-wPos.y/6.);
 vec3 sun=(base+spec*pow(max(0.,dot(n,h)),24.))*uLight*nd*vis;
 vec3 tungsten=vec3(1.,.44,.148)*uShop;
 vec3 house=localLight(vec3(.12,3.54,3.9),n,v,base,tungsten*1.54,spec)
  +localLight(vec3(-2.82,3.41,6.31),n,v,base,tungsten*.84,spec)
  +localLight(vec3(3.,3.4,6.12),n,v,base,tungsten*.88,spec);
 vec3 oil=localLight(uOil,n,v,base,vec3(1.,.428,.104)*uLamp,spec);
 if(tag==2)oil=vec3(1.,.434,.11)*uLamp*.97;
 if(tag==4)house=tungsten*2.85;
 vec3 lit=skyLit+reflected+sun+house+oil;
 float dist=length(uEye-wPos),trans=exp(-uDensity*dist);
 vec3 veil=dust(uEye,-v,dist);
 vec3 color=lit*trans+uAir*(1.-trans)+veil;
 if(uDebug==2)color=oil;
 if(uDebug==3)color=sun+veil;
 if(uDebug==6)color=house;
 if(uDebug==7)color=skyLit+reflected;
 vec3 p=display(color);
 if(uDebug==5)p=vec3(dot(p,vec3(.2126,.7152,.0722)));
 if(uDebug==8){
  float stopY=log2(max(1e-6,dot(color,vec3(.2126,.7152,.0722))*exp2(uEV))/.18);
  p=stopY< -4.?vec3(.045,.08,.2):stopY< -2.?vec3(.09,.31,.61):stopY<0.?vec3(.16,.51,.54):stopY<1.?vec3(.76,.78,.43):stopY<3.?vec3(.94,.53,.19):vec3(.82,.072,.096);
 }
 outC=vec4(p,1.);
}
