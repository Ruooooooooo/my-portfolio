#version 300 es
precision highp float;
layout(location=0) in vec3 vertex;
layout(location=1) in vec2 pattern;
out vec2 s;
uniform vec3 eye,right,front,high;
uniform vec2 scale;
uniform int stage;
void main(){
 vec3 p=vertex;
 if(stage==2)p.y*=-1.;
 p-=eye;float z=dot(p,front);
 gl_Position=vec4(dot(p,right)*scale.x,dot(p,high)*scale.y,1.002*z-.14014,z);
 s=pattern;
}
