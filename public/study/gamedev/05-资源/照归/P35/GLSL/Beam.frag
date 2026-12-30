#version 300 es
precision highp float;
in vec2 s;
out vec4 color;
uniform float seconds;
uniform int stage;
void main(){
 float f=abs(s.y);
 float shine=1.-smoothstep(.083,.154,f);
 float tail=.26*pow(max(0.,1.-f),2.);
 float run=1.-smoothstep(.0,.249,fract(s.x*.46-seconds*1.04));
 color=vec4(vec3(1.,.488,.14)*(tail+.26*run*(1.-f))+shine*vec3(1.,.886,.459),1.);
}
