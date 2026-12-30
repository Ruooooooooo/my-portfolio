// node Check.cjs   默认只读，在 --record 时写入本目录新文件 Witness.json。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {aperture,eval7}=require('./Slats.cjs')
function direct(scene,x,w,n){
 // 逐个斜率，从纸面向上试射，不查区间，也不读深度图。
 let hits=0
 rays:for(let i=0;i<n;i++){
    const s=(2*(i+.5)/n-1)*w
    for(let k=0;k<scene.beams.length;k++){
       let beam=scene.beams[k],u=x+beam[2]*s
       if(u>=beam[0]&&u<=beam[1])continue rays
    }
    hits++
 }
 return hits/n
}
function fromLight(scene,x,w,n){
 // 从灯向下按实际遮挡层求第一次相交，使用深度而非高度。
 let count=0,m=0,q=0,zsum=0
 for(let i=0;i<n;i++){
   const u=x+(2*(i+.5)/n-1)*w*2.5
   let z=4
   for(let j=0;j<scene.beams.length;j++){
      const [a,b,h]=scene.beams[j]
      if(u>=a&&u<=b)z=Math.min(z,4-h)
   }
   if(z<4){count++;zsum+=4-z}
   m+=z;q+=z*z
 }
 m/=n;q/=n
 const v=Math.max(0,q-m*m)
 return {box:1-count/n,vsm:m>=4?1:v/(v+(4-m)*(4-m)),height:count>0?zsum/count:0}
}
function run(){
 let sol={cases:0,slantsPerCase:4096,fromLightCases:0,verticalPerCase:32768,maxIntervalError:0,maxBoundUnder:0,pcssError:0,pcssWhere:null,examples:[]}
 for(let w of [.01,.12,.25,.40,.65])for(let h of [.04,.4,.625,.80,1.4,2.45]){
    let a=aperture(false,h),b=aperture(true,h)
    assert.deepEqual(a.single,b.single)
    for(let j=-300;j<=300;j++){
       let x=j/100,u=eval7(a,x,w),v=eval7(b,x,w)
       for(let k of ['hard','box','pcss','pcf','vsm','radius'])assert.equal(u[k],v[k])
       assert.ok(u.exact<=v.exact+1e-12)
       for(let [scene,s] of [[a,u],[b,v]]){
         let gap=Math.abs(s.exact-direct(scene,x,w,sol.slantsPerCase))
         sol.maxIntervalError=Math.max(sol.maxIntervalError,gap);sol.cases++
         // 每段从一个遮挡区间切去，中点采样最多为每根木条引入一个样本的差。
         assert.ok(gap<=scene.beams.length/sol.slantsPerCase+1e-10)
         sol.maxBoundUnder=Math.max(sol.maxBoundUnder,s.box-s.vsm)
         assert.ok(s.box<=s.vsm+1e-12)
         let delta=Math.abs(s.exact-s.pcss)
         if(delta>sol.pcssError){sol.pcssError=delta;sol.pcssWhere={x,w,h,remove:scene===b}}
       }
    }
 }
 for(let x of [0,.7,-.63,1.38,-2.31,-1.62])for(let off of [false,true]){
    let scene=aperture(off),s=eval7(scene,x,.4),check=fromLight(scene,x,.4,sol.verticalPerCase)
    sol.fromLightCases++
    assert.ok(Math.abs(check.box-s.box)<.0002&&Math.abs(check.vsm-s.vsm)<.0002)
    assert.ok(Math.abs(check.height-s.search.height)<.0003)
    sol.examples.push({x,off,full:s,check})
 }
 assert.equal(sol.examples[0].full.pcss,.5)
 assert.equal(sol.examples[0].full.exact,0)
 assert.ok(Math.abs(sol.examples[1].full.exact-.5)<1e-14)
 return sol
}
const proof=run(),dest=path.join(__dirname,'Witness.json')
if(process.argv.includes('--record'))fs.writeFileSync(dest,JSON.stringify(proof,null,2)+'\n',{flag:'wx'})
else{
  const before=JSON.parse(fs.readFileSync(dest,'utf8'))
  assert.equal(proof.cases,before.cases)
  for(let [i,v] of proof.examples.entries())for(let k of ['exact','pcf','pcss','box','vsm'])
    assert.ok(Math.abs(v.full[k]-before.examples[i].full[k])<1e-9)
}
console.log(JSON.stringify({...proof,examples:undefined}))
