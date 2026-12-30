// 可运行。把总帧数除以总时间。
const ms=[10,30]
const bad=ms.reduce((a,v)=>a+1000/v,0)/ms.length
const rate=1000*ms.length/ms.reduce((a,v)=>a+v,0)
console.log('直接平均瞬时 FPS',bad.toFixed(2),'按总用时计算',rate)
console.assert(rate===50)
