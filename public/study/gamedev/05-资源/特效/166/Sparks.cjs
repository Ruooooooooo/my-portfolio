const SealSparks=(()=>{
const defaults={seed:71,total:48,cap:180,rate:0,emitSteps:12,kids:2,gravity:18,swirl:4,noise:2,drag:.7,trail:9,collide:true,hz:120}
const sat=v=>Math.min(1,Math.max(v,0))
function hash(seed,id,lane){
 let x=seed^(Math.imul(id+7,0x6fe05893)+Math.imul(lane+3,0x71fdca57))
 x=Math.imul(x^(x>>>16),0x85ebca6b);x=Math.imul(x^(x>>>13),0xc2b2ae35)
 return ((x^(x>>>16))>>>0)/4294967296
}
function make(opts={}){
 const o={...defaults,...opts}
 for(let key of Object.keys(defaults)){
  if(key==='collide')continue
  if(!Number.isFinite(o[key])||o[key]<0)throw RangeError(key)
 }
 if(!Number.isInteger(o.hz)||o.hz<20||o.hz>480||o.cap>32768||o.total>32768||o.kids>40||o.rate>10000)throw RangeError('limit')
 for(let k of ['seed','total','cap','emitSteps','kids','trail'])if(!Number.isInteger(o[k]))throw TypeError(k)
 const dt=1/o.hz
 let live=[],time=0,tick=0,root=0,failed=0,accepted=0,peak=0,credit=0,records=[],log=[]
 const N=(id,l)=>hash(o.seed,id,l)
 const point=p=>[p.x,p.z,p.y]
 function put(id,t,parent=null,j=0){
   if(live.length>=o.cap){failed++;return}
   let sub=!!parent
   let theta=N(id,0)*Math.PI*2
   let h=sub?.9+N(id,1)*1.65:2.2+N(id,1)*3.3
   let radius=sub?0:.075+.17*N(id,2)
   let p={id,parent:sub?parent.id:null,born:t,life:sub?.055+.078*N(id,4):.405+.088*N(id,4),
    x:sub?parent.x:Math.cos(theta)*radius,z:sub?parent.z:Math.sin(theta)*radius,y:sub?.014:.026,
    vx:Math.cos(theta)*h+(sub?parent.vx*.18:0),vz:Math.sin(theta)*h+(sub?parent.vz*.18:0),
    vy:sub?.45+1.28*N(id,3):1.65+1.75*N(id,3),u:0,track:[]}
   p.track.push(point(p));live.push(p);accepted++
   records.push({id,parent:p.parent,born:t,life:p.life,pos:point(p)})
   peak=Math.max(peak,live.length)
 }
 for(let k=0;k<o.total;k++)put(++root,0)
 function step(){
   tick++
   time=tick*dt
   let incoming=[],kept=[]
   for(let p of live){
    let ttl=p.born+p.life-(time-dt)
    let h=Math.min(dt,Math.max(0,ttl))
    let spin=o.swirl,drive=o.noise
    let ax=-p.z*spin+drive*Math.sin(p.z*4.1+time*7)
    let az=p.x*spin+drive*Math.cos(p.x*3.3-time*5)
    let keep=Math.exp(-o.drag*h)
    p.vx=(p.vx+ax*h)*keep;p.vz=(p.vz+az*h)*keep
    p.vy-=o.gravity*h
    let x=p.x+p.vx*h,z=p.z+p.vz*h,y=p.y+p.vy*h
    if(o.collide&&p.y>0&&y<=0){
      let t=p.y/(p.y-y)
      p.x+=t*(x-p.x);p.z+=t*(z-p.z);p.y=0
      log.push({id:p.id,parent:p.parent,kind:'hit',time:time-dt+t*h,point:point(p),tick})
      if(!p.parent)incoming.push(p)
      continue
    }
    if(ttl<=dt+1e-9){log.push({id:p.id,parent:p.parent,kind:'expire',time:p.born+p.life,tick});continue}
    Object.assign(p,{x,z,y,u:sat((time-p.born)/p.life)})
    p.track.push(point(p));if(p.track.length>o.trail+1)p.track.shift()
    kept.push(p)
   }
   live=kept
   if(tick<=o.emitSteps){credit+=o.rate;while(credit>=o.hz){credit-=o.hz;put(++root,time)}}
   for(let p of incoming)for(let k=0;k<o.kids;k++)put(-(p.id*64+k+1),time,p,k)
   return live
 }
 function seek(n){if(n<tick||n>20000||!Number.isInteger(n))throw RangeError('seek');while(tick<n)step();return live}
 function stats(){return {tick,time,live:live.length,rootAlive:live.filter(p=>!p.parent).length,accepted,failed,peak,root,credit:credit/o.hz,impacts:log.filter(e=>e.kind==='hit'&&!e.parent).length}}
 return {step,seek,stats,log,records,params:o,get live(){return live}}
}
function draw(g,origin,alpha,sim,sel=0,sole=false){
 let trails=0
 for(let p of sim.live){
   if(sole&&p.id!==sel)continue
   let m=(p.parent?.6:1)*(.52+.8*Math.sin(Math.PI*p.u)),[x,y]=origin(p.x,p.z,p.y)
   let active=p.id===sel
   alpha(1-Math.pow(p.u,3),()=>{
    if(p.y<0)g.globalAlpha*=.34
    for(let j=1;j<p.track.length;j++){
      let s=j/p.track.length,a=origin(...p.track[j-1]),b=origin(...p.track[j])
      g.lineWidth=Math.max(.6,s*m*3.1)
      g.strokeStyle=active?'#9affed':p.parent?'#ffb05d':'#ed6530'
      alpha(.12+.88*s,()=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()})
      trails++
    }
    g.fillStyle=active?'#a4ffed':p.parent?'#ffc05a':'#fff1a5'
    g.beginPath();g.moveTo(x-2.4*m,y);g.lineTo(x,y-4*m);g.lineTo(x+2.4*m,y);g.lineTo(x,y+4*m);g.fill()
   })
   if(active){g.strokeStyle='#aefffc';g.lineWidth=1;g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.stroke()}
 }
 return trails
}
return {defaults,make,hash,draw}
})()
if(typeof module==='object')module.exports=SealSparks
