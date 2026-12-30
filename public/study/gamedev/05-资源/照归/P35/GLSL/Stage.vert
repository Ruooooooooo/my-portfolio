#version 300 es
precision highp float;
layout(location=0)in vec3 vertex;
layout(location=1)in vec3 normal;
layout(location=2)in vec3 pigment;
layout(location=3)in float flag;
layout(location=4)in float joint;
uniform mat4 world[44];
uniform vec3 eye,right,high,front;
uniform mat3 solar;
uniform vec2 scale;
uniform int stage;
out vec3 P,N,albedo,V,local;
flat out int kind;
void main(){
 mat4 m=world[int(joint+.01)];P=(m*vec4(vertex,1.)).xyz;local=vertex;
 N=normalize(transpose(inverse(mat3(m)))*normal);albedo=pigment;kind=int(flag+.01);
 vec3 v=P-eye;if(stage==2)v.y-=2.*P.y;
 float z=dot(v,front);
 V=solar*(P-vec3(0.,1.,0.));
 gl_Position=stage==1?vec4(V,1.):vec4(dot(v,right)*scale.x,dot(v,high)*scale.y,1.002*z-.14014,z);
}
