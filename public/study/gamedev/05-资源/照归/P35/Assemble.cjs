// 在当前目录执行 node Assemble.cjs 输出到自己的新目录。无 npm 依赖。
const fs=require('node:fs'),p=require('node:path')
const file=s=>fs.readFileSync(p.join(__dirname,s),'utf8').trimEnd()
let dir=process.argv[2]||'Output'
fs.mkdirSync(dir,{recursive:true})
let shaders=Object.fromEntries(Object.entries({vs:'Stage.vert',fs:'Stage.frag',sky:'Sky.frag',full:'Screen.vert',beam:'Beam.vert',gold:'Beam.frag',post:'Finish.frag'}).map(([k,n])=>[k,file('GLSL/'+n)]))
let engine=[file('River.js'),'const MoonShader='+JSON.stringify(shaders),file('Azure.js'),file('Canal.js')]
for(let [name,output,tail] of [['Game','照归',['Journey','Sound','Chart','Util','Play']],['Study','对帧',['Util','Timer','Journey','Study']]]){
 let body=file(name+'.tpl'),code=[...engine,...tail.map(x=>file(x+'.js'))].join('\n')
 const text=body.replace('/*LINK*/',()=>code.replace(/<\/script/gi,'<\\/script'))
 const path=p.join(dir,output+'.html')
 fs.writeFileSync(path,text,'utf8');console.log(path)
}
