#version 300 es
precision highp float;
precision highp int;
in vec3 P,N,V,albedo,local;
flat in int kind;
uniform vec3 lamp,eye,sun,boat,goal;
uniform vec2 size;
uniform int stage,mask,lite,mode,selected;
uniform float glow,seconds,opened;
uniform sampler2D depth,reflectTex;
out vec4 color;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
float mapDepth(vec2 q,float z){
  return smoothstep(-.00066,.00042,texture(depth,q).r-z);
}
float shadow(vec3 p){
 if(any(greaterThan(abs(p),vec3(.994))))return 1.;
 vec3 q=p*.5+.5;
 q.z-=.00093;
 if(lite==1)return mapDepth(q.xy,q.z);
 vec2 w=vec2(.558)/vec2(textureSize(depth,0));
 return .25*(mapDepth(q.xy+w,q.z)+mapDepth(q.xy-w,q.z)+mapDepth(q.xy+w*vec2(-1.,1.),q.z)+mapDepth(q.xy+w*vec2(1.,-1.),q.z));
}
void main(){
 if(kind!=2&&P.y<.001)discard;
 vec3 n=normalize(N),eye2=(stage==2?eye*vec3(1.,-1.,1.):eye),v=normalize(eye2-P);
 if(dot(v,n)<0.)n=-n;
 float q=dot(n,sun),sh=shadow(V),dist=length(P-eye2),h=sat(dot(n,v));
 float rim=pow(1.-h,2.44);
 vec3 warm=vec3(1.,.567,.19),lampColor=vec3(1.,.84,.41);
 vec3 ray=lamp-P,light=goal-P;
 float r=length(ray),r2=length(light);
 float local1=glow/(1.+r*r*4.81),local2=opened/(1.+r2*r2*3.89);
 float bright=.53*smoothstep(-.19,.06,q)+.47*smoothstep(.34,.54,q);
 vec3 fill=vec3(.381,.549,.817)*(.734+.232*n.y)+sh*bright*vec3(.886,.626,.368);
 float fres=sat(dot(n,normalize(sun+v)));
 float gloss=pow(fres,28.)*sh;
 float rings=sin(local.z*32.4+local.y*74.21+2.*sin(11.*local.x)+2.55*cos(local.x*32.1)+.66*cos(129.*local.y));
 vec3 pigment=albedo*(1.-.067*smoothstep(.84,.985,rings));
 vec3 lit=pigment*fill+vec3(.11,.168,.19)*rim+vec3(.93,.78,.51)*.414*gloss;
 lit+=warm*(.61+pigment)*((.218+1.502*sat(dot(ray/max(r,.01),n)))*local1+(.26+1.65*sat(dot(light/max(.01,r2),n)))*local2);
 lit*=.624+.376*smoothstep(-.13,.605,P.y);
 if(kind==3)lit=mix(lit,pigment*vec3(1.32,1.002,.837),.782);
 if(kind==1)lit=mix(vec3(.87,.325,.063),vec3(1.34,.917,.36),smoothstep(.05,.93,h));
 if(kind==5){
    lit=mix(vec3(.42,.102,.056)+pigment*.23,vec3(1.24,.94,.473),opened);
    lit+=.1*sin(abs(P.x+P.z)*47.);
 }
 if(kind>=10){
   int id=kind-10;
   bool hit=(mask&(1<<id))!=0;
   vec3 a=mix(vec3(.238,.58,.618),vec3(.64,.867,.888),h);
   float stripe=step(.72,albedo.g);
   lit=mix(a,vec3(.928,1.,.9),.57*stripe);
   lit=mix(lit,lampColor,hit?.55:.0);
   if(n.y>.73)lit=hit?vec3(1.,.95,.72):vec3(.735,.901,.84);
   if(selected==id)lit+=.11;
 }
 if(kind==2){
    vec2 a=P.xz,uv=gl_FragCoord.xy/size;
    float t=seconds;
    float w=sin(dot(a,vec2(1.8,17.51))+2.12*sin(a.x*2.37-.98*t)+2.*cos(dot(a,vec2(2.8,4.461))+t*.92)+2.89*t);
    float k=sin(dot(a,vec2(1.53,-39.742))+2.12*cos(2.2*a.y+1.82*a.x-t)+1.99*t);
    float s=sin(dot(a,vec2(3.1,8.19))+1.42*cos(2.711*a.y-1.49*a.x+.45*t)-1.19*t);
    vec2 m=vec2(k+w*.27,s+w*.57+k*.37);
    vec3 refl=texture(reflectTex,clamp(uv+vec2(.0034,.011)*m,vec2(.002),vec2(.998))).rgb;
    float fr=.165+.611*pow(1.-sat(v.y),2.);
    vec3 deep=mix(vec3(.036,.152,.213),vec3(.136,.316,.329),.61+.265*s+k*.036);
    vec3 body=mix(deep,refl,fr);
    float sea=(.49*w+.25*s+.26*k);
    float fleck=smoothstep(.782,.953,sea)*(.65+.35*cos(.62*a.x-2.25*a.y));
    body+=(vec3(.6,.602,.469)*(.23+refl*.51))*fleck;
    float wave=smoothstep(.895,.935,cos(9.24*a.y+2.*sin(a.x*1.63+.964*t)-t*1.118))*.335;
    body+=vec3(.223,.31,.29)*wave*smoothstep(.43,.917,w);
    float rr=length((a-boat.xz)*vec2(.658,1.));
    body=mix(body,vec3(.806,.846,.701),.386*smoothstep(.916,.967,sin(rr*39.-t*5.08+s*.419))*smoothstep(.69,.82,rr)*(1.-smoothstep(1.36,1.62,rr)));
    float gg=length(a-goal.xz);
    float g=smoothstep(.913,.985,cos(gg*26.-t*5.8+w*.218))*(1.-smoothstep(1.38,1.99,gg))*smoothstep(.711,.891,gg);
    body+=warm*g*(.42+.332*opened);
    vec3 mLamp=normalize(lamp*vec3(1.,-1.,1.)-P);
    body+=warm*(glow*exp(-15.*length(v.xz+mLamp.xz+m*.023))+opened*exp(-1.23*gg)*.49);
    lit=(.627+.373*sh)*body;
 }
 float fog=.011+.744*smoothstep(3.1,26.,dist-.64*eye.y);
 if(kind==2)fog*=.31;
 lit=mix(lit,vec3(.46,.432,.414),fog);
 if(mode==1)lit=albedo;
 if(mode==2)lit=.5+.5*n;
 if(mode==3)lit=vec3(sh);
 if(mode==4)lit=kind==2?texture(reflectTex,gl_FragCoord.xy/size).rgb:vec3(.085);
 color=vec4(lit,1.);
}
