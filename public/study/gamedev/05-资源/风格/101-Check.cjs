const sim=require('./101-Wash.cjs'),assert=require('node:assert')
const m=sim(3,1)
Object.assign(m.options,{flow:.125,evap:0,bind:0,edge:0,grain:0,mix:0})
m.dab(1,0,1,1,.6);m.step()
assert.deepStrictEqual([...m.water],[.125,.75,.125]);console.log([...m.a],m.stats().error)
const write=require('../海岸/png.cjs'),path=require('node:path')
for(let j=0;j<=4;j++){
 let u=sim(300,200);u.setup(Math.min(3,j))
 if(j===4){u.options.flow=.7;u.options.tilt=.8;u.options.edge=0}
 let stats=[]
 for(let k=0;k<=300;k++){
   if([0,15,65,180,300].includes(k)){
    let s=u.stats()
    assert(s.error<1e-9&&s.floor>=-1e-10)
    stats.push([k,...[s.wet,s.mobile,s.fixed,s.error].map(x=>Number(x.toPrecision(5)))])
    if(j<4)for(let z of k===65?[0,1,2,3,4]:[0]){
      write(path.join(__dirname,'../Shader/图/101-w'+j+'-'+k+'-'+z+'.png'),900,600,(x,y)=>
        u.pixel(Math.floor(x/3)+300*(199-Math.floor(y/3)),z,j>=2).map(Math.round))
    }
   }
   u.step()
 }
 console.log('case',j,JSON.stringify(stats))
}
