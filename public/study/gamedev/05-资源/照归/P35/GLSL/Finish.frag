#version 300 es
precision highp float;
uniform sampler2D imageTex,zTex;
uniform vec2 size,targetUV,holderUV;
uniform float t,fire,look;
uniform int mode;
in vec2 v;
out vec4 color;
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
float viewz(vec2 p){return .07007/(1.001-texture(zTex,p).x);}
void main(){
 vec2 uv=v*.5+.5,p=1./size;
 vec3 col=texture(imageTex,uv).rgb;
 if(mode!=0){color=vec4(col,1.);return;}
 float d=viewz(uv);
 vec2 s=vec2(p.x,0.),q=vec2(0.,p.y);
 vec3 lo=col;
 float edge=max(abs(d-viewz(uv-s)),abs(d-viewz(uv-q)));
 float z=1.1*smoothstep(.021,.085,edge/max(.35,d))*(1.-smoothstep(16.,39.,d));
 vec3 x=texture(imageTex,uv+s).rgb,y=texture(imageTex,uv+q).rgb,a=texture(imageTex,uv-s).rgb,b=texture(imageTex,uv-q).rgb;
 vec3 blur=(x+y+a+b)*.25;
 float aa=smoothstep(.12,.47,length(x-a)+length(y-b));
 col=mix(col,blur,.31*aa);
 col=mix(col,vec3(.032,.121,.155),.42*z*(1.-smoothstep(.44,.92,lo.r)));
 vec2 ratio=vec2(size.x/size.y,1.);
 float l=length((uv-holderUV)*ratio),r=length((uv-targetUV)*ratio);
 float p0=(.155+.331*(1.-look))*(1.+.039*sin(11.1*t));
 col+=vec3(1.,.417,.097)*(p0*exp(-l*(18.+18.*look))+.38*fire*exp(-r*15.));
 vec3 glow=max(vec3(0.),blur-.65);
 col+=glow*.24;
 col=(col-.246)*1.074+.242;
 col=mix(col,vec3(.016,.087,.143),.187*smoothstep(.68,1.47,length(v)));
 float grain=noise(gl_FragCoord.xy)*.065-.0325;
 float fiber=sin(uv.y*1213.+sin(uv.x*834.41))*.005+sin(uv.x*1814.+sin(uv.y*62.))*.009;
 col+=grain+fiber;
 color=vec4(col,1.);
}
