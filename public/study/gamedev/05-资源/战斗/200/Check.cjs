const F=require('./Rules.cjs'),a=require('node:assert/strict')
let n=0
for(let d=220;d<=505;d++)for(let k of ['J','K']){
 let b=F.trace('0'+k,{wave:F.wave('O'),dist:d,chi:2},35)
 let first=b.find(x=>x.hit)
 let reach=d<=(k==='J'?354:401)
 a.equal(!!first,reach)
 if(reach){a.equal(first.t,k==='J'?6:14);a.equal(b.filter(x=>x.hit).length,1)}
 n++
}
for(let kind of ['H','S'])for(let at=14;at<=60;at++)for(let t=0;t<=at+2;t++)for(let k of ['I','L']){
 let w=F.wave(kind,0,at),s=F.trace(t+k,{wave:w},at+9)
 let safe=k==='L'?kind==='H'&&t>=at-9&&t<=at-2:t>=at+F.foe[kind].live-1-12&&t<=at-3
 a.equal(s.at(-1).hp===4,safe)
 a.ok(s.filter(z=>z.loss).length<=1)
 n++
}
for(let keep=0;keep<=10;keep++)for(let t=1;t<=17;t++)for(let dist of [330,354,355])for(let cancel of [true,false]){
 let v=F.trace('0J '+t+'K',{keep,dist,chi:2,cancel,wave:F.wave('O')})
 let init=v.find(z=>z.k==='K')
 let exp=dist<=354&&cancel&&t<=12&&t+keep>=9?Math.max(t,9):t+keep>=18?18:undefined
 a.equal(init?.t,exp)
 n++
}
a.equal(F.trace('24J')[30].events.length,2)
a.equal(F.trace('0J 5K',{chi:1,wave:F.wave('C')})[9].k,'J')
a.equal(F.trace('0-11<').at(-1).hp,4)
a.throws(()=>F.trace('1K 1J'))
a.throws(()=>F.trace('0-99>'))
console.log('OK',n)
