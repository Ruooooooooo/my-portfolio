// Report both angle and pixel statistics. Cosine is a test field, not a simulation.
const lab=require('./118-Study.cjs')(),assert=require('node:assert/strict')
function field(n=1.33,lift=.04,p=5,side=768){
   let over=0,sq=0,peak=-1,sum=0,where=null,N=side*side/2
   for(let y=side/2;y<side;y++)for(let x=0;x<side;x++){
      let u=(x+.5)/side,h=2*(y+.5)/side-1
      let c=Math.min(1,Math.max(0,lift+.48*h+.045*Math.sin(126*h+18*u)+.019*Math.cos(342*h-29*u)))
      let e=Math.abs(lab.exact(c,n)-lab.approx(c,n,p))
      if(e>.04)over++
      if(e>peak){peak=e;where=[x,y,c]}
      sum+=e;sq+=e*e
   }
   return {n,lift,p,N,over,percent:over/N*100,rmse:Math.sqrt(sq/N),mae:sum/N,peak,where}
}
let cases=[[1.33,.04,5],[1.5,.04,5],[1.33,.26,5],[1.33,.04,6],[1.33,.26,6],[1.5,.04,6]]
let records=cases.map(q=>field(...q))
assert(records[0].over>0);assert.equal(records[1].over,0);assert(records[2].over<records[0].over && records[2].over>0)
console.log(JSON.stringify(records,null,2))
if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify(records,null,2))
