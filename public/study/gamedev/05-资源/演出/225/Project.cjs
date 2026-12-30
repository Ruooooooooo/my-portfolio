const fs=require('node:fs'),assert=require('node:assert/strict')
const {K,G,F}=new Function(fs.readFileSync(__dirname+'/Rules.cjs','utf8')+';return {K:Kite,G:WindCue,F:filmOptions}')()
for(let hit of [true,false]){
 let z=G.fresh()
 G.advance(z,744);G.choice(z,hit)
 let bad=[],his=[0,0],lo=Infinity,hi=0
 for(let f=744;f<=2880;f++){
   z.f=f
   const at=()=>{let {o,frame}=F(z),{s,C}=K.take(frame,K.order,o);return K.project(C,s.grip)}
   let [x,y,t]=at()
   if(f<1440&&(x<0||x>=1||y<0||y>=1||t<0))bad.push(f)
   if(f===1439||f===1440)console.log(f,x.toFixed(5),y.toFixed(5))
   if(f>=1464){
    for(let i=-16;i<=16;i++){
     z.pan=i
     let [a,b,c]=at()
     let d=Math.hypot((a-.5)*896,(b-.5)*504)
     let ok=Math.abs(i-G.goal(z))<=1
     if(ok)hi=Math.max(d,hi)
     else lo=Math.min(d,lo)
     assert.equal(ok,d<=(hit?35:13))
    }
    z.pan=0
   }
 }
 console.log('saved',hit,'off',bad.length,bad[0],bad.at(-1),'max hit',hi,'min out',lo)
}
