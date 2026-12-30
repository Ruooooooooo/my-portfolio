const fs=require('node:fs')
process.chdir(__dirname)
for(let [id,page] of [["186","送灯罩"]]){
 let html=fs.readFileSync(page+'.html','utf8'),a=html.indexOf('<script>'),b=html.lastIndexOf('</script>')
 let rules=fs.readFileSync(id+'/Rules.cjs','utf8'),ui=fs.readFileSync(id+'/Panel.js','utf8')
 if(a<0||b<=a||/<\/script/i.test(rules+ui))throw Error('检查页面或脚本内容')
 const js=[rules,fs.readFileSync(id+'/Board.js','utf8'),ui].join('\n')
 new Function(js)
 let name=page+'-Local.html'
 fs.writeFileSync(name,html.slice(0,a+8)+'\n'+js+'\n'+html.slice(b),'utf8')
 console.log(name)
}
