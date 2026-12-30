const fs=require('node:fs')
if(!process.argv[2])throw Error('node Summary.cjs P25-signals.json')
const file=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
for(let version of ['A','B']){
 let rows=file.record.filter(r=>r.version===version),skip=rows.filter(r=>r.aborted).length
 let ok=rows.filter(r=>!r.aborted),t=ok.filter(r=>!r.blur).map(r=>r.ms).sort((a,b)=>a-b),k=Math.floor(t.length/2)
 console.log({version,completed:ok.length,aborted:skip,
  evidence:ok.filter(r=>r.evidenceOK).length,action:ok.filter(r=>r.actionOK).length,
  uncertain:ok.filter(r=>r.answer===6).length,
  falseStart:ok.filter(r=>r.action===0&&r.expectedAction!==0).length,
  uninterrupted:t.length,medianMs:t.length?(t.length%2?t[k]:(t[k-1]+t[k])/2):null})
}
