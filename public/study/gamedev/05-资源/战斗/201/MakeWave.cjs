const fs=require('node:fs'),path=require('node:path'),Q=require('./Rules.cjs').QuayImpact
for(let [i,k] of ['轻','重','架返','弹刀','换血'].entries()){
 let src=Q.burst(k,48000),b=Buffer.alloc(44+src.length*2)
 b.write('RIFF',0);b.writeUInt32LE(36+src.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
 b.writeUInt32LE(48000,24);b.writeUInt32LE(96000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(src.length*2,40)
 src.forEach((x,j)=>b.writeInt16LE(Math.round(x*32767),44+j*2))
 fs.writeFileSync(path.join(__dirname,'Tap'+i+'.wav'),b)
}
