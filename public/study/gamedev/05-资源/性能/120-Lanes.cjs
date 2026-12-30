// Teaching bounds. Not chip specifications. Registers use a group rounding rule defined below.
function Lanes120(){
 function limits({wave=32,group=128,reg=40,shared=8,maxWaves=64,maxGroups=16,regs=65536,bytes=65536}={}){
    let w=Math.ceil(group/wave),padded=w*wave
    const per=Math.ceil(reg*padded/256)*256,smem=shared*1024
    const caps=[maxGroups,Math.floor(maxWaves/w),per?Math.floor(regs/per):Infinity,smem?Math.floor(bytes/smem):Infinity]
    let resident=Math.min(...caps)
    return {caps,w,padded,per,resident,busy:w*resident/maxWaves,tail:group/padded}
 }
 function touch({wave=32,stride=1,bytes=4,offset=0,sector=32}={}){
    const seen=new Set,addresses=[],blocks=[]
    for(let i=0;i<wave;i++){
       let start=offset+i*bytes*stride
       let a=Math.floor(start/sector),b=Math.floor((start+bytes-1)/sector)
       addresses.push(start);blocks.push([a,b])
       for(let k=a;k<=b;k++)seen.add(k)
    }
    return {addresses,blocks,count:seen.size,demand:wave*bytes,footprint:seen.size*sector,ratio:wave*bytes/(seen.size*sector)}
 }
 function branch(wave=32,group=128,kind=0){
    let cycles=0,units=0,rows=[]
    for(let i=0;i<group;i+=wave){
       let a=0,b=0,marks=[]
       for(let j=0;j<wave;j++){
          let t=i+j,active=t<group,x=kind===0?t<Math.floor(group/2):kind===1?t%2===0:true
          marks.push(active?(x?1:2):0)
          if(active){if(x)a++;else b++}
       }
       let span=(a?8:0)+(b?2:0)
       cycles+=span;units+=a*8+b*2
       rows.push({a,b,marks,span})
    }
    return {rows,cycles,units,util:units/(cycles*wave)}
 }
 return {limits,touch,branch}
}
if(typeof module!=='undefined')module.exports=Lanes120
