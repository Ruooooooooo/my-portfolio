#version 300 es
precision highp float;
in vec2 uv;
in vec4 tint;
flat in int shape;
uniform int uCost;
out vec4 outC;
void main(){
 float m=shape==1?pow(max(0.,1.-abs(uv.y)),1.4):shape==2?pow(max(0.,1.-abs(uv.x)-abs(uv.y)),1.4):pow(max(0.,1.-dot(uv,uv)),3.);
 float a=tint.a*m;
 if(uCost==1){outC=vec4(8./255.,8./255.,8./255.,0.);return;}
 if(uCost==2){
   if(a<.035)discard;
   outC=vec4(8./255.,8./255.,8./255.,0.);return;
 }
 outC=vec4(tint.rgb*a,0.);
}
