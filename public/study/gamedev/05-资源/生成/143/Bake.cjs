const n=require('./Rules.cjs'),write=require('./PNG.cjs'),path=require('node:path')
for(let m of [4,5]){
 let size=512
 write(path.join(__dirname,m===4?'Relief.png':'Coast.png'),size,size,(i,j)=>[...n.color((i+.5)/size,1-(j+.5)/size,{foot:1/size},m),255])
}
