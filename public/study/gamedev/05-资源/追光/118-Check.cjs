const lab=require('./118-Study.cjs')(),assert=require('node:assert/strict'),fs=require('node:fs')
const close=(a,b)=>assert(Math.abs(a-b)<1e-10)
close(lab.exact(1,1.5),.04);close(lab.exact(0,1.5),1)
close(lab.exact(.5,1.5),.08918671280221276)
close(lab.approx(.5,1.5),.07)
close(lab.exact(.8,1),0);close(lab.exact(.5,1/1.5),1)
let buf=[]
for(let o of [[1.5,5],[1.5,4],[1.5,6],[1.5,0],[1.5,5,9001,1],[1.5,5,9001,2],[1.5,5,9001,0,60],[1.5,5,19],[1.5,5,91],[1.5,5,901],[1.5,5,90001],[1.05,5],[1.33,5],[2.4,5],[1,5]]){
 let a=lab.study(...o),{rows,...s}=a
 assert(rows.every(v=>v[8]>=0&&v[8]<=1&&v[9]>=0&&v[9]<=1))
 console.log(rows[0].slice(0,5).join('/'),Object.values(s).map(v=>v.toFixed(7)).join(' '))
 if(!buf.length&&process.argv[2])fs.writeFileSync(process.argv[2],lab.csv(a))
 buf.push({settings:rows[0].slice(0,5),...s})
}
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(buf,null,2))
