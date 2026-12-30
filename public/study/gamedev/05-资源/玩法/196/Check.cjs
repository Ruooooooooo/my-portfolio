const assert=require('node:assert/strict'),{Reed:G,MiniGraphs:A}=require('./Rules.cjs'),fs=require('node:fs')
let n=0
for(let delay=1;delay<=20;delay++)for(let when=0;when<=delay+1;when++)for(let impact of [0,24,90,999]){
 let g=G.copy(A[1]);g.nodes.find(n=>n.id==='cast').arg=delay
 let v=G.boot(g,{guard:when===0,impact})
 assert.equal(G.run(v),'wait')
 assert.equal(G.run(v),'wait')
 while(v.remain){G.tick(v);if(v.clock===when)G.patch(v,'guard',true)}
 assert.equal(G.run(v,new Set(['check'])),'pause')
 assert.equal(G.step(v),'step');G.patch(v,'guard',!v.vars.guard)
 assert.equal(G.run(v),'end')
 assert.equal(v.vars.hp,when<=delay?90:Math.max(0,90-impact))
 n++
}
for(let dry of [false,true])for(let paid of [false,true])for(let coins of [0,996,997,999])for(let amount of [0,3,999]){
 let r=G.serial(A[0],{dry,paid,coins,amount}),earn=dry&&!paid&&coins+amount<=999
 assert.equal(r.vars.coins,coins+(earn?amount:0));assert.equal(r.vars.paid,earn||paid)
 let next=G.serial(A[0],r.vars)
 assert.equal(next.vars.coins,r.vars.coins);n++
}
for(let key of [false,true])for(let plates=0;plates<5;plates++){
 let r=G.serial(A[2],{key,plates})
 assert.equal(r.vars.down,key&&plates>=2)
 assert.equal(r.log[1].inputs.plates, key?plates:undefined);n++
}
let bad=[
 g=>g.wires.pop(),
 g=>g.wires.push(['shield','v','harm','n']),
 g=>g.wires.push(['power','v','harm','n']),
 g=>g.wires.push(['start','go','cast','in']),
 g=>g.nodes.push({id:'x',op:'flag',arg:'key',x:0,y:0}),
 g=>g.nodes[0].op='bad',
 g=>g.nodes[0].x=-1,
 g=>g.nodes[1].arg=0,
 g=>g.wires[1][2]='cast',
 g=>g.nodes[1].id='harm',
 g=>g.wires[0][1]='constructor',
 g=>g.wires[0][2]='unknown',
 g=>g.nodes.push({id:'n',op:'not',x:0,y:0})&&g.wires.push(['n','v','n','a'])
]
for(let make of bad){let g=G.copy(A[1]);make(g);assert.throws(()=>G.compile(g))}
console.log(n,'runs;',bad.length,'bad drafts rejected')
if(process.argv[2]){
 let g=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 console.table(G.serial(g).log.map(x=>({node:x.id,t:x.clock,msg:x.msg,read:JSON.stringify(x.inputs)})))
}
