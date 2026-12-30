const JumpFeel=(()=>{
const dt=1/60
function solve(opts){
 const {press=25,delay=0,life=5,lag=0,accel=20,follow=8,cancel=-1,anchor='arrival'}=opts||{}
 if(![press,delay,life,lag,accel,follow,cancel].every(Number.isInteger)||press<1||press>50||delay<0||life<0||lag<0||accel<=0||follow<=0||!['arrival','press'].includes(anchor))throw Error('演示参数无效')
 const due=press+delay,expiry=(anchor==='arrival'?due:press)+life
 let y=1.55,v=0,x=0,vx=0,cam=0,phase=0,ground=false,buffer=false,jump=null,reason='pending',cut=false
 let frames=[],ev=[],land=[]
 for(let f=0;f<=144;f++){
  if(f>0){
   const target=f>=6&&f<72?3:0
   vx+=Math.min(accel*dt,Math.max(-accel*dt,target-vx))
   x+=vx*dt
   if(!ground){
    v-=12*dt;y+=v*dt
    if(y<=1e-9&&v<=0){v=0;y=0;ground=true;land.push(f);ev.push({f,type:'落地'})}
   }
  }
  if(f===press)ev.push({f,type:'原始按下'})
  if(f===cancel&&jump===null){buffer=false;cut=true;reason='cancel';ev.push({f,type:'切出控制'})}
  if(f===due){
   ev.push({f,type:'收到命令'})
   if(!cut)buffer=true
  }
  if(buffer&&f>expiry){buffer=false;reason='expired';ev.push({f,type:'清除过期命令'})}
  if(buffer&&ground){
   v=6;jump=f;ground=false;buffer=false;reason='jump';ev.push({f,type:'起跳生效'})
  }
  if(ground)phase+=vx*dt/1.14*2*Math.PI
  cam+=(x-cam)*(1-Math.exp(-follow*dt))
  frames.push({f,x,y,v,vx,cam,ground,buffer,phase,reason})
 }
 return {frames,ev,land,press,due,expiry,jump,reason,lag,visible:jump===null?null:jump+lag}
}
return {dt,solve}
})()
if(typeof module==='object')module.exports=JumpFeel
