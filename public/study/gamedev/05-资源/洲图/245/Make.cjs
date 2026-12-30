const fs=require('node:fs'),path=require('node:path')
const {Quay:Q,ClockRiver,FarInk:I,SedgeBend:T}=require('./Rules.cjs'),H=ClockRiver
const DistrictProps=new Function('ClockRiver',fs.readFileSync(path.join(__dirname,'Display.js'),'utf8')+';return DistrictProps')(H)
let scenario=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8').replace(/^\uFEFF/,'')):null
let z=scenario?H.load(scenario):H.play(H.fresh(),['C',-9,'H',-1,-3])
let tide=+z.v.high
let s=Q.make({tide:1})
s.state.tide=tide
for(let f of s.items.find(o=>o.name==='Estuary_Water').faces)for(let i of [1,4,7])f[i]=T.tide[tide]
s.items.push(...DistrictProps.make({tide,base:true}).items,...DistrictProps.make({tide,v:z.v,call:z.call,stamps:z.stamps}).items)
s.count=s.items.reduce((a,b)=>a+b.faces.length,0)
let shots=Object.entries(H.go).map(([k,i])=>[k,...I.eyes(i),...({H:[180,25],M:[169,-8],S:[90,-12],R:[270,-13],C:[242,-17],E:[217,-7],A:[20,3]})[k]||[210,-5]])
shots.push(['Keeper',...I.eyes(H.H),270,-10])
let layout=[...H.land.keys()].map(i=>[String(i),...I.eyes(i)])
let steps=[z.q.origin,...z.history.filter(i=>i>=0)].map(i=>I.eyes(i))
let dest=path.resolve(process.argv[2]||'PaperVillage.json')
fs.writeFileSync(dest,JSON.stringify({items:s.items,state:s.state,board:H.save(z),count:s.count,shots,layout,steps,id:path.basename(dest,'.json')}))
console.log(s.items.length,s.count,z.t,z.bill.who)
