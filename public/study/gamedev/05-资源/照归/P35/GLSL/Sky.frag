#version 300 es
precision highp float;
uniform vec3 right,high,front;
uniform vec2 scale;
uniform int stage;
uniform sampler2D skyTex;
in vec2 v;
out vec4 color;
void main(){
 vec3 d=normalize(front+right*(v.x/scale.x)+high*(v.y/scale.y));
 if(stage==2)d.y=-d.y;
 vec2 uv=vec2(.5+atan(d.x,-d.z)*.15915494,(1075.-980.*asin(clamp(d.y,-1.,1.)))/1280.);
 vec3 c=texture(skyTex,uv).rgb;
 color=vec4(c,1.);
}
