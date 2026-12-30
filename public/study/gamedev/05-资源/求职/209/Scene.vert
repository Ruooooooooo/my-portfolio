#version 300 es
precision highp float;
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in vec3 aAlbedo;
layout(location=3) in float aType;
layout(location=4) in vec3 aClass;
uniform vec3 uEye,uRight,uUp,uF;
uniform vec2 uScale;
uniform int uPass;
uniform mat3 uSunView;
out vec3 wPos,wN,albedo,shadePos,cls;
flat out int tag;
void main(){
 wPos=aP;wN=aN;albedo=aAlbedo;cls=aClass;tag=int(aType+.5);
 vec3 shadow=uSunView*(aP-vec3(0.,1.,13.))/vec3(25.,25.,55.);
 shadePos=.5+.5*shadow;
 if(uPass==0){gl_Position=vec4(shadow,1.);return;}
 vec3 ray=aP-uEye;
 float z=dot(uF,ray);
 float near=.06,far=174.;
 gl_Position=vec4(dot(uRight,ray)*uScale.x,dot(uUp,ray)*uScale.y,((far+near)*z-2.*far*near)/(far-near),z);
}
