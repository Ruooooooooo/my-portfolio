#version 300 es
precision highp float;
out vec4 outC;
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
uniform int uLook;
void main(){
 vec2 uv=(gl_FragCoord.xy/uSize*2.-1.)/uScale;
 vec3 dir=normalize(uRight*uv.x+uUp*uv.y+uF);
 vec3 c=display(sky(dir));
 if(uDebug==4)c=vec3(0.);
 else if(uDebug>0&&uDebug<4)c=vec3(.84,.88,.87);
 else if(uDebug==5)c=vec3(dot(c,vec3(.2126,.7152,.0722)));
 if(uLook>0&&uPass==2){
   float r=clamp(dir.y*1.85,0.,1.),distSun=length(dir-uSun);
   vec3 ink=mix(vec3(.97,.714,.486),vec3(.086,.252,.4),pow(r,.735));
   ink+=.087*(1.-r)*vec3(1.,.65,.3)*sin(52.*dir.y+sin(9.*dir.x));
   ink=mix(vec3(.99,.878,.585),ink,smoothstep(.094,.097,distSun));
   c=uLook>1?vec3(.026,.044,.066):mix(ink,c,.22);
  }
  outC=vec4(c,1.);
}
