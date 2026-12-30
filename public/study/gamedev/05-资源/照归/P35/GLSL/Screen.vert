#version 300 es
out vec2 v;
void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,.9999,1.);}
