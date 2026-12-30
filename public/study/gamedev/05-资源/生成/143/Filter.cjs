const n=require('./Rules.cjs')
function f(x,y,seed,foot,mode){
 let amp=1,freq=1,S=0,A=0
 for(let k=0;k<7;k++){
   const w=mode?1-n.smooth(mode[0],mode[1],foot*freq):1
   S+=amp*w*n.perlin(x*freq,y*freq,seed+29*k,8*freq)
   freq*=2;A+=amp;amp*=.74
 }
 return S/A
}
function run(nx,seed,steps=12){
 let modes=[null,[.23,.5],[.5,1.5]],M=modes.map(()=>[0,0,0,0])
 let pitch=8/nx
 for(let j=0;j<nx;j++)for(let i=0;i<nx;i++){
   let prev=null,prevRef=0
   for(let off of [0,.23]){
     let ref=0
     for(let u=0;u<steps;u++)for(let v=0;v<steps;v++)
        ref+=f((i+off+(u+.5)/steps)*pitch,(j+(v+.5)/steps)*pitch,seed,pitch,null)/(steps*steps)
     let all=modes.map(m=>f((i+off+.5)*pitch,(j+.5)*pitch,seed,pitch,m))
     all.forEach((v,k)=>{
      M[k][0]+=Math.abs(v-ref)/2
      if(prev!==null){M[k][1]+=Math.abs((v-prev[k])-(ref-prevRef));M[k][2]+=Math.abs(v-prev[k]);M[k][3]+=Math.abs(ref-prevRef)}
     })
     prev=all;prevRef=ref
   }
 }
 return M.map(a=>a.map(t=>+(t/(nx*nx)).toFixed(7)))
}
for(let [nx,seed,t]of [[32,9,12],[32,9,24],[32,71,12],[16,9,12],[48,9,12]])console.log(nx,seed,t,JSON.stringify(run(nx,seed,t)))
