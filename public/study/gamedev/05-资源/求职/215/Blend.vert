#version 300 es
precision highp float;
layout(location=0) in vec3 aP;
layout(location=1) in vec2 aUV;
layout(location=2) in vec4 aRGBA;
layout(location=3) in float aMode;
uniform vec3 uEye,uRight,uUp,uF;
uniform vec2 uScale;
out vec2 uv;
out vec4 tint;
flat out int shape;
void main(){
 vec3 rel=aP-uEye;
 float near=.06,far=174.,z=dot(uF,rel);
 gl_Position=vec4(dot(uRight,rel)*uScale.x,dot(uUp,rel)*uScale.y,((far+near)*z-2.*far*near)/(far-near),z);
 uv=aUV;tint=aRGBA;shape=int(aMode+.5);
}
