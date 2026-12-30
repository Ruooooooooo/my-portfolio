const q=require('./Rules.cjs'),a=q.run({}),profile=[]
for(let j=0;j<129;j++){
 const row=a.river.slice(j*129,(j+1)*129),peak=Math.max(...row)
 const candidates=Array.from(row.keys()).filter(x=>row[x]===peak)
 let x=candidates[Math.floor(candidates.length/2)],v=q.read(a,x,j)
 profile.push({x,z:j,y:v.h,flow:v.flow,grass:v.grass})
}
let from=0,to=profile.findIndex(p=>p.y<9),steps=profile.slice(0,to+1).slice(1).map((p,i)=>({z:p.z,rise:p.y-profile[i].y}))
console.log('First submerged',to,'uphill steps',steps.filter(d=>d.rise>0).length,'largest',steps.sort((a,b)=>b.rise-a.rise)[0])
console.log(profile.filter(p=>[0,24,48,64,88,104,to].includes(p.z)))
