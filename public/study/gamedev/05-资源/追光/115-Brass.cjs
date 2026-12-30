// A deliberately small Whitted-type renderer. Split reflection and refraction.
// Point-light visibility treats all blockers as opaque. No caustics or GI.
function Brass115(create){
 const geo=create(),{plus,sub,mul,product,dot,cross,unit,at,reflect,refract,camera,ball,tri,quad,shapes,build,clear,hit,stats}=geo
 const {abs,min,max,sqrt,PI,sin,cos,floor,pow,round,exp}=Math
 const lamp=[-2.85,4.6,2.3],eye=camera([0,2.15,5.55],[0,.86,0],38)
 const gold={name:'航海铜球',color:[.93,.63,.28],mirror:.88},glass={name:'水晶球',glass:true},base={name:'釉砖',tiles:true,mirror:.12}
 const red={name:'朱漆浮标',color:[.72,.048,.017],stripe:true,mirror:.085},rope={name:'系绳',color:[.58,.29,.094],mirror:.14}
 ball([-1.03,.94,0],.94,gold)
 ball([.87,.905,.27],.905,glass)
 ball([-.16,.345,1.57],.345,red)
 ball([1.48,.53,-1.52],.53,red)
 ball([-2.27,.48,-1.62],.48,red)
 // String of small wooden beads.
 for(let j=0;j<39;j++){
   let q=j*.109+.12,r=2.18+.18*sin(2*q)
   ball([r*cos(q)-.04,.091,r*sin(q)-.86],.091,rope)
 }
 quad([-12,0,-11],[-12,0,7],[12,0,7],[12,0,-11],base)
 const wall=(z,top,bot,m,size=15)=>quad([-size,bot,z],[size,bot,z],[size,top,z],[-size,top,z],m)
 wall(-4.15,.7,-.1,{name:'舱壁',color:[.025,.075,.083]})
 wall(-4.13,.78,.7,rope)
 for(let i=-5;i<=5;i++){
    let x=i*1.08
    quad([x-.039,.77,-4.1],[x+.039,.77,-4.1],[x+.039,1.37,-4.1],[x-.039,1.37,-4.1],rope)
 }
 wall(-4.09,1.45,1.34,{name:'木栏',color:[.25,.093,.042]})
 for(let x of [-3.1,2.7]){
   let m={name:'白帆',color:[.88,.67,.37]},h=x<0?4.94:4.25
   tri([x,1.55,-5],[x,h,-5],[x-1.72,1.55,-5],m)
   tri([x+.085,1.55,-5],[x+.085,h-.28,-5],[x+1.03,1.55,-5],red)
 }
 // The emitter card is BEHIND the camera. Its direct camera visibility is zero.
 quad([-3,.1,6.42],[2,.1,6.42],[2,6,6.42],[-3,6,6.42],{name:'镜头后白窗',emit:[3.2,3.2,3.1]})
 wall(6.4,3.3,3.07,{name:'窗棂',color:[.052,.04,.05]})
 quad([-.6,.1,6.4],[-.44,.1,6.4],[-.44,6,6.4],[-.6,6,6.4],{name:'窗棂',color:[.052,.04,.05]})
 build()
 const sky=d=>{let k=min(1,max(0,d[1]*1.7+.14)),v=pow(max(0,dot(d,unit([-.46,.41,-1]))),260)
 return plus([1.07-.98*k,.88-.6*k,.54+.02*k],[v*7,v*4.5,v])}
 function trace(ray,options={},memo=null){
   let {depth=4,index=1.48,bvh=true,shadows=true,mode=0}=options
   const epsilon=2e-5
   function shoot(o,d,step,kind){
      const h=hit(o,d,1e6,bvh)
      if(memo)memo.push({step,kind,name:h?h.m.name:'天空',t:h?h.t:null,p:h?h.p:null})
      if(!h)return sky(d)
      const {p,n,m,g,t,inside}=h
      if(!step){
         if(mode===1)return n.map(k=>.5+.5*k)
         if(mode===2)return [t*.08,t*.08,t*.08]
         if(mode===3)return [g.id*29%31/31,g.id*41%23/23,g.id*3%13/13]
      }
      if(m.emit)return m.emit
      let front=at(p,n,epsilon),back=at(p,n,-epsilon)
      if(m.glass){
        if(step>=depth)return [0,0,0]
        const ratio=inside?index:1/index,dt=refract(d,n,ratio)
        let r0=((index-1)/(index+1))**2
        let f=dt?(index===1?0:r0+(1-r0)*(1-(inside?-dot(dt,n):-dot(n,d)))**5):1
        let out=f>0?mul(shoot(front,reflect(d,n),step+1,dt?'反射':'全反射'),f):[0,0,0]
        if(dt)out=at(out,shoot(back,dt,step+1,inside?'出玻璃':'进玻璃'),1-f)
        return inside?product(out,[exp(-t*.21),exp(-t*.045),exp(-t*.018)]):out
      }
      let tint=m.color
      if(m.tiles){
         let x=p[0]/.78,z=p[2]/.78,l=min(abs(x-round(x)),abs(z-round(z)))
         tint=l<.013?[.53,.31,.11]:(floor(x)+floor(z))&1?[.045,.136,.13]:[.42,.46,.355]
      }else if(m.stripe&&abs(n[1])<.16)tint=[.91,.72,.37]
      const l=sub(lamp,front),dist=sqrt(dot(l,l)),ld=mul(l,1/dist)
      let c=max(0,dot(n,ld)),visible=1
      if(shadows&&c>0&&hit(front,ld,dist-epsilon,bvh))visible=.11
      let k=33*c*visible/(dist*dist)
      let local=product(tint,[.14+k,.19+k*.87,.245+k*.64])
      let s=visible*pow(max(0,dot(reflect(d,n),ld)),82)*1.3
      if(c>0)local=plus(local,[s,s*.93,s*.74])
      if(!m.mirror||step>=depth)return local
      let refl=shoot(front,reflect(d,n),step+1,'反射')
      if(m===gold)refl=product(refl,tint)
      return at(mul(local,1-m.mirror),refl,m.mirror)
   }
   return shoot(eye.o,ray,0,'相机')
 }
 function pixel(x,y,w,h,o={},memo=null){return trace(eye.ray(x,y,w,h),o,memo)}
 function frame(w=384,h=216,o={}){
    const data=new Uint8ClampedArray(w*h*4),samples=o.aa||1
    clear()
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
       let rgb=[0,0,0]
       for(let v=0;v<samples;v++)for(let u=0;u<samples;u++){
          let val=pixel(x+(u+.5)/samples,y+(v+.5)/samples,w,h,o)
          rgb=plus(rgb,val)
       }
       for(let j=0;j<3;j++){
          let s=rgb[j]/samples**2
          data[i++]=255*pow(o.mode?s:1-exp(-1.16*s),1/2.2)
       }
       data[i++]=255
    }
    return {w,h,data,stats:stats()}
 }
 return {geo,frame,pixel,eye,lamp}
}
if(typeof module!=='undefined')module.exports=Brass115
