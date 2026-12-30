const fs=require('node:fs'),assert=require('node:assert/strict'),S=require('./Paper.cjs')
process.chdir(__dirname)
const grades=Array.from({length:243},(_,i)=>Array.from({length:5},(_,k)=>Math.floor(i/3**(4-k))%3))
let paths=new Set(),moves=new Set(),exact=new Set(),naive=new Set(),all=new Set(),tsv=['小票\t台上\t乘客 x0\ty0\tx50\ty50\tx100\ty100']
for(let a of grades){
 let code=S.code(a)
 let v=S.parse(code)
 assert.deepEqual(v.t,a)
 all.add(code)
 let s=S.stage(a),line=[]
 for(let i=0;i<=100;i+=5){
   let row=s.parts.map(p=>S.pose(p,i/100))
   for(let z of row){
      assert.ok(z.x>=0&&z.x<=1080&&z.y>=0&&z.y<=624)
   }
   line.push(row.flatMap(z=>[z.x,z.y,z.r]))
 }
 paths.add(JSON.stringify(line))
 naive.add(JSON.stringify(line.map(a=>a.map((x,i)=>x-line[0][i]))))
 moves.add(JSON.stringify(line.map(a=>a.map((x,i)=>Math.round((x-line[0][i])*1000)))))
 exact.add(JSON.stringify(s.parts.map(p=>[p.dx,p.dy,p.h,p.spin])))
 tsv.push([code,S.str(a),...[0,10,20].flatMap(i=>line[i].slice(3,5))].join('\t'))
}
assert.equal(all.size,243)
assert.equal(paths.size,27)
assert.equal(moves.size,3);assert.equal(exact.size,3)
let a=S.work(),b=S.change(a,3,2,true),f=S.change(b,2,1,true)
assert.equal(S.code(a.t),'11111')
assert.equal(S.code(b.t),'11131')
assert.equal(S.code(f.t),'11231')
assert.deepEqual(f.from,[b.t,a.t])
assert.throws(()=>S.read({...a,t:[3,0,0,0,1]}))
assert.throws(()=>S.parse('03'))
assert.throws(()=>S.read({...b,v:'paper-pull/3'}))
let g=a
for(let k=0;k<26;k++)g=S.change(g,1,(g.t[1]+1)%3,true)
assert.equal(g.from.length,4)
for(let [name,rec] of Object.entries({Lift:a,Fly:b,Balloon:f})) fs.writeFileSync(name+'.json',JSON.stringify(rec,null,1))
fs.writeFileSync('Seats.tsv','\uFEFF'+tsv.join('\r\n'))
console.log(all.size,paths.size,moves.size,exact.size,naive.size)
