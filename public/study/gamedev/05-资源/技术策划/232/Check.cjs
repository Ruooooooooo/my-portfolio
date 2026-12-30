const path=require('node:path'),fs=require('node:fs'),A=require('./Rules.cjs'),a=require("node:assert/strict")
let input=process.argv[2]?fs.readFileSync(process.argv[2]):null,ix=0,j=0,b=JSON.parse(fs.readFileSync(path.resolve(__dirname,'Spring.json'),'utf8'))
a.deepEqual(A.classic,b)
for(let i=0;i<19683;i++){
 let z=A.start(b),bits=3,streak=0,opened=0
 for(let k=0,t=i;k<9;k++,t=Math.floor(t/3)){
  let code=t%3,c='ab.'[code],q=A.step(z,c,false)
  bits^=[1,2,0][code]
  streak=bits?0:Math.min(3,streak+1)
  let just=!opened&&streak===3?1:0
  opened|=just
  let expected=[bits,Number(!bits),streak,opened,just,bits&1?4:bits===2?10:12,0],got=[q.mask,q.lit,q.n,+q.open,+q.raised,q.steps,q.loops]
  for(let b=0;b<7;b++){
   if(got[b]!==expected[b]||input&&input[ix]!==got[b])throw Error('mismatch at '+i+'/'+k+'/'+b)
   ix++
  }
  j++
 }
 a.ok(z.count<=1)
}
let z=A.run(b,'ab.')
a.equal(A.step(A.load(b,A.save(z)),'.').raised,true)
a.throws(()=>A.load({...b,rev:2},A.save(z)))
a.throws(()=>A.step(z,'z'))
a.equal(z.seq,'ab.')
if(input)a.equal(input.length,ix)
console.log(j,'step records',ix,'values verified against hand table'+(input?' and C#':''))
