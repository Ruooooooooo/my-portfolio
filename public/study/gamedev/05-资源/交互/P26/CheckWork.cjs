const fs=require('node:fs'),assert=require('node:assert/strict'),{resolve}=require('node:path')
const G=require('./178/Rules.cjs')
const tasks={
 A:r=>{for(let x of r)if(!x.lock)x.threshold+=5},
 B:r=>{for(let x of r)if(!x.lock&&G.order(x).includes('band'))x.threshold+=5},
 C:r=>{r[1].band='rim';r[1].paint='band';r[1].feather=6},
 D:r=>{r[0].threshold=36;r[0].invert='height';r[0].paint='invert'}
}
function compare(name,rows){
 if(!Object.hasOwn(tasks,name))throw Error('任务为 A、B、C 或 D')
 G.check(rows);let expected=G.start();tasks[name](expected)
 let wrong=[]
 for(let i=0;i<6;i++)for(let key of Object.keys(expected[i])){
  let got=rows[i][key],want=expected[i][key]
  if(got!==want)wrong.push({id:rows[i].id,key,want,got})
 }
 return wrong
}
if(process.argv[2]==='selftest'){
 for(let [k,v] of Object.entries(tasks)){
  let r=G.start()
  assert.ok(compare(k,r).length)
  v(r);assert.deepEqual(compare(k,r),[])
 }
 let r=G.start();tasks.A(r)
 assert.deepEqual(compare('B',r),[{id:'M02',key:'threshold',want:47,got:52}])
 console.log('四套目标及一处隐藏改动已复核。')
}else{
 if(!process.argv[3])throw Error('用法 node CheckWork.cjs A 文件.json')
 let work=JSON.parse(fs.readFileSync(resolve(process.argv[3]),'utf8').replace(/^\uFEFF/,''))
 let q=compare(process.argv[2],work.rows)
 if(q.length){console.table(q);process.exitCode=1}
 else console.log('数据符合委托。仍需检查耗时、返工、焦点和恢复。')
}
