const {BridgeKit:B}=require('./Rules.cjs'),a=require('node:assert/strict')
let count=0
function final(i,q={}){let h=B.run(i,q).hist;count++;return [40-h.at(-1).boss,h.at(-1).hp]}
for(let life=1;life<=120;life++){
 a.deepEqual(final(0,{life}),[life>17?8:6,6]);a.deepEqual(final(1,{life}),[life>18?8:6,6])
}
for(let dispel=-1;dispel<=119;dispel++)a.deepEqual(final(0,{dispel}),[dispel>6&&dispel<=23?6:8,6])
for(let cap=1;cap<=3;cap++)for(let extra=0;extra<=8;extra++)for(let counter of ['open','coat','resist']){
 let d=Math.min(cap,2)*extra
 a.deepEqual(final(2,{cap,extra,counter}),[8+(counter==='open'?d:counter==='coat'?0:Math.floor(d/2)),6])
}
for(let iron=1;iron<=160;iron++)for(let bonus=0;bonus<=9;bonus++){
 a.deepEqual(final(3,{iron,bonus}),[5+(iron>26?bonus:0),6])
 a.deepEqual(final(4,{iron,bonus}),[5,iron>13?4:3])
 a.deepEqual(final(5,{iron,bonus}),[5+(iron>26?bonus:0),3])
}
a.deepEqual(final(6),[0,6]);a.deepEqual(final(7,{counter:'coat'}),[14,6])
for(let o of [{life:0},{cap:4},{iron:1.2},{crit:100},{counter:'spell'}])a.throws(()=>B.parse(o))
console.log('OK',count)
